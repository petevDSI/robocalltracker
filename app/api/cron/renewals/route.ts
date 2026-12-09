import { billingOn, activeSubscriptions, markRenewalNotice } from "@/lib/stripe";
import { noticeDue, renewalEmail } from "@/lib/renewal";
import { TEST_COPY } from "@/lib/paid";

// Runs once a day from Vercel Cron (see vercel.json). Emails yearly-plan customers about 30 days before an
// automatic renewal (N.C. G.S. 75-41 allows 15 to 45 days). Stripe is the record, so the "already told"
// mark is kept on the subscription itself. Needs CRON_SECRET, RESEND_API_KEY and STRIPE_SECRET_KEY.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "Not set up." }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "Not allowed." }, { status: 401 });
  if (TEST_COPY || !billingOn()) return Response.json({ skipped: "billing off or test copy" });
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ error: "Email is not set up." }, { status: 503 });

  const dry = new URL(request.url).searchParams.get("dry") === "1";
  const now = Date.now() / 1000;
  const result = { checked: 0, due: 0, sent: 0, failed: 0, dry };
  try {
    for (const sub of await activeSubscriptions()) {
      result.checked++;
      const end = noticeDue(sub, now);
      if (!end) continue;
      result.due++;
      if (dry) continue;
      if (!sub.email) { result.failed++; console.error("renewal notice: no email on customer for", sub.id); continue; }
      try {
        const { subject, text } = renewalEmail(sub, end, "https://robocalltracker.com/account");
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `renewal-${sub.id}-${end}` },
          body: JSON.stringify({ from: "RoboCall Tracker <billing@robocalltracker.com>", to: [sub.email], reply_to: "support@robocalltracker.com", subject, text }),
          signal: AbortSignal.timeout(10_000),
        });
        if (!res.ok) throw new Error(`Resend answered ${res.status}`);
        await markRenewalNotice(sub.id, end, new Date().toISOString());
        result.sent++;
      } catch (error) {
        result.failed++;
        console.error("renewal notice failed for", sub.id, error);
      }
    }
    return Response.json(result);
  } catch (error) {
    console.error("renewal run failed", error);
    return Response.json({ error: "Run failed.", ...result }, { status: 502 });
  }
}
