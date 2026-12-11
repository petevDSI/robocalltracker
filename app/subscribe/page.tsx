"use client";
import Link from "next/link";
import { useState } from "react";
import { usePlan } from "@/components/Paid";
import Icon from "@/components/Icon";
import PromoCode from "@/components/PromoCode";
import { Page } from "@/components/ui";
import { LOCKS, PAID_FEATURES, TEST_COPY } from "@/lib/paid";
import { track } from "@/lib/track";

export default function Subscribe() {
  const plan = usePlan();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interval, agreed }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      track("checkout_started", { plan: interval });
      location.assign(body.url);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Checkout didn't open. Try again.");
      setBusy(false);
    }
  }

  return (
    <Page title="Paid plan" sub="$2.99/month or $29.99/year. Renews automatically. Cancel online anytime.">
      {LOCKS && plan && !plan.paid && plan.on !== false && <PromoCode signedIn={!!plan.signedIn} />}
      <div className="card">
        <h2 className="perks-h">What you get</h2>
        <ul className="perks">{PAID_FEATURES.map((f) => <li key={f}><span className="tick"><Icon name="check" /></span>{f}</li>)}</ul>
        <p className="free"><b>Always free:</b> logging calls, playing your files, FCC and FTC forms by hand, copied summaries, your call list.</p>
        <p className="mute">Calls stay in the browser you use. They don&apos;t move between devices yet.</p>
      </div>
      {TEST_COPY && <div className="note">Test copy. Use card 4242 4242 4242 4242, any future date and any 3 digits. No money moves.</div>}
      {LOCKS && plan && (
        <div className="card">
          {plan.trialEnds ? <p>Your free trial runs until {new Date(plan.trialEnds * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. No card, no charge. You can subscribe after it ends. <Link href="/account">Your account</Link></p>
            : plan.paid ? <p>You have the paid plan. <Link href="/account">Manage it</Link></p>
            : plan.on === false ? <p>Checkout isn&apos;t set up on this copy yet.</p>
            : !plan.signedIn ? <p><Link className="btn" href="/account">Sign in to subscribe</Link></p>
            : (
              <form onSubmit={checkout}>
                <div className="tiers" role="radiogroup" aria-label="Billing">
                  <label><input type="radio" name="interval" checked={interval === "month"} onChange={() => setInterval("month")} /><span><b>$2.99</b><i>per month</i></span></label>
                  <label><input type="radio" name="interval" checked={interval === "year"} onChange={() => setInterval("year")} /><span><b>$29.99</b><i>per year</i><em>Save 16%</em></span></label>
                </div>
                <p><label><input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> I agree that my card is charged {interval === "year" ? "$29.99 every year" : "$2.99 every month"} until I cancel. I can cancel online anytime on the Account page, and I accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</label></p>
                {error && <p className="error" role="alert">{error}</p>}
                <button className="btn" disabled={busy || !agreed}>{busy ? "One moment…" : "Continue to payment"}</button>
              </form>
            )}
        </div>
      )}
    </Page>
  );
}
