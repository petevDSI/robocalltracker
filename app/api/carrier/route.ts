import { isTollFree, parseTelnyx, telnyxReason } from "@/lib/carrier";
import { digits } from "@/lib/rules";
import { checkPaid } from "@/lib/guard";
import { lookupsAfter, LOOKUP_CAP } from "@/lib/billing";
import { saveCustomer } from "@/lib/stripe";

// Every request costs money, so it is for paying users once locks are on (lib/guard.ts).
// The number is sent to Telnyx; this app does not store it here.
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host"))
    return Response.json({ error: "Not allowed." }, { status: 403 });
  const checked = await checkPaid();
  if (checked.no) return checked.no;

  const body = await request.json().catch(() => null);
  const number = digits(String(body?.number ?? ""));
  // US and Canada numbers only, and never pay for a toll-free one: no carrier is available for it.
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(number) || isTollFree(number))
    return Response.json({ error: "That number can't be looked up." }, { status: 400 });

  const key = process.env.TELNYX_API_KEY;
  if (!key) return Response.json({ error: "Carrier lookup isn't set up yet." }, { status: 503 });

  // Paid accounts get a set number of lookups a month, kept on their Stripe customer record.
  const next = checked.customer && lookupsAfter(checked.customer.metadata, new Date().toISOString().slice(0, 7));
  if (checked.customer && !next)
    return Response.json({ error: `You've used all ${LOOKUP_CAP} carrier lookups for this month.` }, { status: 429 });

  try {
    if (checked.customer && next) await saveCustomer(checked.customer.id, next); // counted before the lookup is paid for
    const res = await fetch(`https://api.telnyx.com/v2/number_lookup/+1${number}?type=carrier`, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Telnyx answered ${res.status} ${telnyxReason(await res.json().catch(() => null))}`);
    return Response.json(parseTelnyx(await res.json(), new Date().toISOString()));
  } catch (error) {
    console.error("carrier lookup failed", error);
    return Response.json({ error: "The lookup didn't work. Try again later." }, { status: 502 });
  }
}
