import { createHash } from "node:crypto";
import { PDF_CENTS, type BookSession } from "./book";
import { keyAllowed, planFrom, type Plan, type Sub } from "./billing";
import type { RenewSub } from "./renewal";
import { TRIAL_DAYS } from "./promo";
import { TEST_COPY } from "./paid";

// Server only. Stripe is the record of who has paid; this app keeps no copy.
// STRIPE_API_BASE points a test copy at a stand-in service; the live site ignores it.
const BASE = (TEST_COPY && process.env.STRIPE_API_BASE) || "https://api.stripe.com";

export const billingOn = () => keyAllowed(process.env.STRIPE_SECRET_KEY, TEST_COPY);

async function stripe<T>(method: "GET" | "POST", path: string, params: Record<string, string> = {}, once?: string): Promise<T> {
  if (!billingOn()) throw new Error("Stripe key missing or wrong kind for this site");
  const form = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}/v1/${path}${method === "GET" && form ? `?${form}` : ""}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(once ? { "Idempotency-Key": once } : {}),
    },
    body: method === "POST" ? form : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Stripe answered ${res.status} ${body?.error?.code ?? body?.error?.type ?? ""} on ${path.split("/")[0]}`);
  return body as T;
}

type Customer = { id: string; metadata: Record<string, string> };

const customersFor = async (email: string) =>
  (await stripe<{ data: Customer[] }>("GET", "customers", { email: email.toLowerCase(), limit: "10" })).data;

/** The plan for a verified email, with the Stripe customer it belongs to. */
export async function planFor(email: string): Promise<Plan & { customer?: Customer }> {
  const customers = await customersFor(email);
  const found: { customer: Customer; plan: Plan }[] = [];
  for (const customer of customers) {
    const subs = await stripe<{ data: Sub[] }>("GET", "subscriptions", { customer: customer.id, status: "all", limit: "20" });
    found.push({ customer, plan: planFrom(subs.data, Date.now() / 1000) });
  }
  const best = found.find((f) => f.plan.paid) ?? found.find((f) => f.plan.packet) ?? found[0];
  return best ? { ...best.plan, customer: best.customer } : { paid: false, packet: false };
}

const hash = (text: string) => createHash("sha256").update(text).digest("hex");

async function priceFor(lookup: "rct_monthly" | "rct_yearly") {
  const price = (await stripe<{ data: { id: string }[] }>("GET", "prices", { "lookup_keys[0]": lookup, active: "true" })).data[0];
  if (!price) throw new Error(`No Stripe price named ${lookup}`);
  return price;
}

const newCustomer = async (email: string) =>
  (await stripe<Customer>("POST", "customers", { email: email.toLowerCase() }, `rct-customer-${hash(email.toLowerCase())}`)).id;

/** A free trial with no card: Stripe cancels it when the days run out. False if this email ever had a plan or trial. */
export async function startTrial(email: string, code: string): Promise<boolean> {
  const customers = await customersFor(email);
  for (const customer of customers) {
    const subs = await stripe<{ data: Sub[] }>("GET", "subscriptions", { customer: customer.id, status: "all", limit: "1" });
    if (subs.data.length) return false;
  }
  const price = await priceFor("rct_monthly");
  const id = customers[0]?.id ?? (await newCustomer(email));
  await stripe(
    "POST",
    "subscriptions",
    {
      customer: id,
      "items[0][price]": price.id,
      trial_period_days: String(TRIAL_DAYS),
      "trial_settings[end_behavior][missing_payment_method]": "cancel",
      "metadata[promo]": code,
    },
    `rct-trial-${hash(email.toLowerCase())}`, // two taps make one trial
  );
  return true;
}

export async function checkoutUrl(email: string, interval: "month" | "year", origin: string, customer?: string): Promise<string> {
  const price = await priceFor(interval === "year" ? "rct_yearly" : "rct_monthly");
  const id = customer ?? (await newCustomer(email));
  const session = await stripe<{ url: string }>("POST", "checkout/sessions", {
    mode: "subscription",
    customer: id,
    "line_items[0][price]": price.id,
    "line_items[0][quantity]": "1",
    success_url: `${origin}/account?paid=1`,
    cancel_url: `${origin}/subscribe`,
    "subscription_data[metadata][agreed_to_auto_renew]": new Date().toISOString(),
    "custom_text[submit][message]": `Renews automatically every ${interval} until you cancel. Cancel online anytime from your Account page.`,
  });
  return session.url;
}

/** A one-time purchase of the book's PDF. The price lives in lib/book.ts. */
export async function bookCheckoutUrl(origin: string): Promise<string> {
  const session = await stripe<{ url: string }>("POST", "checkout/sessions", {
    mode: "payment",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(PDF_CENTS),
    "line_items[0][price_data][product_data][name]": "Unwanted: A Short History of Spam (PDF)",
    "line_items[0][quantity]": "1",
    "metadata[product]": "unwanted-pdf",
    success_url: `${origin}/unwanted/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/unwanted#buy`,
    "custom_text[submit][message]": "Digital download. Your link appears after payment and is emailed to you.",
  });
  return session.url;
}

export const bookSession = (id: string) =>
  stripe<BookSession>("GET", `checkout/sessions/${id}`, { "expand[0]": "payment_intent.latest_charge" });

/** Stripe's own page for the card, receipts and cancelling. */
export const portalUrl = async (customer: string, origin: string) =>
  (await stripe<{ url: string }>("POST", "billing_portal/sessions", { customer, return_url: `${origin}/account` })).url;

export const saveCustomer = (customer: string, metadata: Record<string, string>) =>
  stripe("POST", `customers/${customer}`, Object.fromEntries(Object.entries(metadata).map(([k, v]) => [`metadata[${k}]`, v])));

/** Active subscriptions with their customer email, for the renewal notices. Up to 500. */
export async function activeSubscriptions(): Promise<(RenewSub & { email?: string })[]> {
  const out: (RenewSub & { email?: string })[] = [];
  let after: string | undefined;
  for (let page = 0; page < 5; page++) {
    const res = await stripe<{ data: (RenewSub & { customer?: { email?: string | null } | string })[]; has_more: boolean }>("GET", "subscriptions", {
      status: "active",
      limit: "100",
      "expand[0]": "data.customer",
      ...(after ? { starting_after: after } : {}),
    });
    for (const s of res.data) out.push({ ...s, email: typeof s.customer === "object" ? (s.customer?.email ?? undefined) : undefined });
    if (!res.has_more || !res.data.length) break;
    after = res.data[res.data.length - 1].id;
  }
  return out;
}

/** Remember on the subscription that this renewal has been told, so the next daily run skips it. */
export const markRenewalNotice = (subscription: string, periodEnd: number, sentAt: string) =>
  stripe("POST", `subscriptions/${subscription}`, { "metadata[renewal_notice_for]": String(periodEnd), "metadata[renewal_notice_sent]": sentAt });
