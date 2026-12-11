"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { forgetPlan } from "./Paid";
import { cleanCode, PROMO_KEY, TRIAL_DAYS } from "@/lib/promo";
import { track } from "@/lib/track";

// Storage can be blocked; the person can still type the code again.
export const savedPromo = () => { try { return localStorage.getItem(PROMO_KEY) ?? ""; } catch { return ""; } };
const keep = (code: string) => { try { if (code) localStorage.setItem(PROMO_KEY, code); else localStorage.removeItem(PROMO_KEY); } catch {} };

/** The promo code box. A link ending in ?code=XYZ fills it in. */
export default function PromoCode({ signedIn }: { signedIn: boolean }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const linked = cleanCode(new URLSearchParams(location.search).get("code"));
    if (linked) keep(linked);
    setCode(linked || savedPromo());
  }, []);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    keep(code);
    if (!signedIn) return location.assign("/account");
    setBusy(true);
    try {
      const res = await fetch("/api/billing/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const body = await res.json();
      if (res.status === 400 || res.status === 409) keep(""); // it will never work, so stop bringing them back here
      if (!res.ok) throw new Error(body.error);
      keep("");
      track("trial_started", {});
      forgetPlan();
      location.assign("/account");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "The trial didn't start. Try again.");
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={redeem}>
      <div className="field">
        <label htmlFor="promo">Promo code</label>
        <input id="promo" required maxLength={30} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={code} onChange={(e) => setCode(cleanCode(e.target.value))} />
      </div>
      <p className="mute">{TRIAL_DAYS} days of the paid plan, free. No card needed and nothing renews.{signedIn ? "" : " First sign in with your email: we send you a code."}</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy || !code}>{busy ? "One moment…" : signedIn ? "Start my free trial" : "Sign in and use my code"}</button>
      <p className="mute">By starting you accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
    </form>
  );
}
