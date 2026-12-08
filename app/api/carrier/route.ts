import { isTollFree, parseTelnyx, telnyxReason } from "@/lib/carrier";
import { digits } from "@/lib/rules";

// BETA: no sign-in or paywall yet. Put both in front of this route before the site is opened to the public,
// because every request costs money. The number is sent to Telnyx; this app does not store it here.
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host"))
    return Response.json({ error: "Not allowed." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const number = digits(String(body?.number ?? ""));
  // US and Canada numbers only, and never pay for a toll-free one: no carrier is available for it.
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(number) || isTollFree(number))
    return Response.json({ error: "That number can't be looked up." }, { status: 400 });

  const key = process.env.TELNYX_API_KEY;
  if (!key) return Response.json({ error: "Carrier lookup isn't set up yet." }, { status: 503 });

  try {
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
