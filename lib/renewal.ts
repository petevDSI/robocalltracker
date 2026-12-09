/** Yearly-plan renewal notices (N.C. G.S. 75-41: written notice 15 to 45 days before an automatic renewal). No network here, so it can be tested. */
export type RenewSub = {
  id: string;
  status: string;
  cancel_at?: number | null;
  cancel_at_period_end?: boolean;
  current_period_end?: number;
  metadata?: Record<string, string>;
  items?: { data: { current_period_end?: number; price?: { unit_amount?: number | null; currency?: string; recurring?: { interval?: string } | null } }[] };
};

const DAY = 86400;
/** Aim for about 30 days ahead. A daily run that sees a plan 20 to 40 days out sends it, which stays inside the 15-to-45-day window even if a run is missed. */
export const NOTICE_FROM = 20 * DAY;
export const NOTICE_TO = 40 * DAY;

export const periodEnd = (s: RenewSub) => s.items?.data[0]?.current_period_end ?? s.current_period_end;

/** The renewal date to warn about, or null when no notice is due (not yearly, ending anyway, too early, already sent). */
export function noticeDue(s: RenewSub, now: number): number | null {
  if (s.status !== "active") return null;
  if (s.cancel_at || s.cancel_at_period_end) return null; // it will not renew
  if (s.items?.data[0]?.price?.recurring?.interval !== "year") return null;
  const end = periodEnd(s);
  if (!end) return null;
  const ahead = end - now;
  if (ahead < NOTICE_FROM || ahead > NOTICE_TO) return null;
  if (s.metadata?.renewal_notice_for === String(end)) return null; // this renewal was already told
  return end;
}

const money = (cents: number, currency = "usd") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
const day = (secs: number) => new Date(secs * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });

export function renewalEmail(s: RenewSub, end: number, accountUrl: string): { subject: string; text: string } {
  const price = s.items?.data[0]?.price;
  const amount = price?.unit_amount != null ? money(price.unit_amount, price.currency) : "the yearly price";
  const date = day(end);
  return {
    subject: `Your RoboCall Tracker yearly plan renews on ${date}`,
    text: [
      `Your RoboCall Tracker yearly plan renews automatically on ${date}. We will charge ${amount} to the card on file for another year.`,
      ``,
      `You do not need to do anything to keep your plan.`,
      ``,
      `To cancel, sign in at ${accountUrl}, choose Manage billing, and cancel. Cancel before ${date} and you will not be charged. Your plan stays active until the end of the paid year.`,
      ``,
      `Your saved calls are stored in your own browser and are not affected by renewing or cancelling.`,
      ``,
      `Questions? Reply to this email or write support@robocalltracker.com.`,
      ``,
      `RoboCall Tracker`,
    ].join("\n"),
  };
}
