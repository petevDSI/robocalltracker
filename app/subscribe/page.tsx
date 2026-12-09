"use client";
import Link from "next/link";
import { useState } from "react";
import { usePlan } from "@/components/Paid";
import { Page } from "@/components/ui";
import { LOCKS, PAID_FEATURES, PRICE, TEST_COPY } from "@/lib/paid";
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
    <Page title="Paid plan" sub={PRICE}>
      <div className="card">
        <ul>{PAID_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="mute">Logging calls, playing your files, the FCC and FTC forms typed by hand, copied summaries and your call list stay free.</p>
        <p className="mute">Your calls and files stay in the browser you use. They do not yet move between devices.</p>
      </div>
      {TEST_COPY && <div className="note">Test copy. Use card 4242 4242 4242 4242, any future date and any 3 digits. No money moves.</div>}
      {LOCKS && plan && (
        <div className="card">
          {plan.paid ? <p>You have the paid plan. <Link href="/account">Manage it</Link></p>
            : plan.on === false ? <p>Checkout isn&apos;t set up on this copy yet.</p>
            : !plan.signedIn ? <p><Link className="btn" href="/account">Sign in to subscribe</Link></p>
            : (
              <form onSubmit={checkout}>
                <div className="chips">
                  <label><input type="radio" name="interval" checked={interval === "month"} onChange={() => setInterval("month")} /><span>$2.99 a month</span></label>
                  <label><input type="radio" name="interval" checked={interval === "year"} onChange={() => setInterval("year")} /><span>$29.99 a year</span></label>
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
