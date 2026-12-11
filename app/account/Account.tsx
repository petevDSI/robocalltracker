"use client";
import { createAuthClient } from "@neon/auth/next";
import Link from "next/link";
import { useEffect, useState } from "react";
import { forgetPlan, usePlan, type Status } from "@/components/Paid";
import Logo from "@/components/Logo";
import ShortLegal from "@/components/ShortLegal";
import { Page } from "@/components/ui";
import { PAID_FEATURES } from "@/lib/paid";
import { savedPromo } from "@/components/PromoCode";

const authClient = createAuthClient();
const CODE_LENGTH = 6; // Neon Auth email codes
const SUB = "Free tracking needs no account. Sign in to subscribe or manage your plan.";

/** The client may throw or return { error }; treat both as failure. */
async function call<T extends { error?: unknown }>(request: Promise<T>): Promise<T> {
  const result = await request;
  if (result?.error) throw result.error;
  return result;
}

const date = (seconds: number) => new Date(seconds * 1000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** Card, receipts and cancel are on Stripe's own billing page. */
function PlanBox({ plan }: { plan: Status | undefined }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function billing() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      location.assign(body.url);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "The billing page didn't open.");
      setBusy(false);
    }
  }

  return (
    <>
      <h3 className="plan-h">Your plan</h3>
      {!plan ? <p className="mute">Checking…</p>
        : plan.error ? <p className="error">{plan.error}</p>
        : plan.trialEnds ? <p>Free trial until {date(plan.trialEnds)}. No card is on file: it ends by itself and you won&apos;t be charged. You can subscribe after that if you want to keep the paid features.</p>
        : plan.paid ? <p>Paid plan.{plan.ends ? ` Cancelled: it ends ${date(plan.ends)} and you won't be charged again.` : " Renews automatically until you cancel."}</p>
        : (
          <>
            {plan.packetUntil && <p>You can still download your evidence packet until {date(plan.packetUntil)}.</p>}
            <div className="cta-plan">
              <b>Unlock the full toolkit</b>
              <span>$2.99/month or $29.99/year. Cancel anytime.</span>
              <Link className="btn big" href="/subscribe">Get the paid plan</Link>
            </div>
          </>
        )}
      {plan?.customer && !plan.trialEnds && <button type="button" className="btn" disabled={busy} onClick={billing}>Card, receipts and cancel</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

export default function Account() {
  const plan = usePlan();
  const [user, setUser] = useState<string | null>(); // undefined while loading
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [resent, setResent] = useState(false);

  const refresh = () =>
    call(authClient.getSession()).then(
      (r) => setUser(r.data?.user?.email ?? null),
      () => setUser(null),
    );
  useEffect(() => { void refresh(); }, []);

  async function run(action: () => Promise<unknown>, failure: string) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError(failure);
    }
    setBusy(false);
  }

  const reset = () => { setSent(false); setCode(""); setConfirmDelete(false); setResent(false); };
  const sendCode = () => call(authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" }));

  if (user === undefined) return <Page title="Your account" sub={SUB}><p className="mute">Loading…</p></Page>;

  if (user)
    return (
      <Page title="Your account" sub={SUB}>
      <div className="card">
        <p>Signed in as <b>{user}</b></p>
        <p className="mute">Signing in does not upload your calls. They stay in this browser.</p>
        <PlanBox plan={plan} />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="account-actions">
        <button className="btn small" disabled={busy} onClick={() => run(async () => { await call(authClient.signOut()); forgetPlan(); location.reload(); }, "Could not sign out. Try again.")}>Sign out</button>
        <button className="link" disabled={busy} onClick={() => {
          if (plan?.paid && !plan.ends && !plan.trialEnds) return setError("Cancel your subscription first, so you aren't charged after the account is gone.");
          if (!confirmDelete) return setConfirmDelete(true);
          void run(async () => {
            await call(authClient.deleteUser());
            // Signing out clears the short-lived session cookie, which otherwise still shows the old account.
            await authClient.signOut().catch(() => {});
            forgetPlan();
            reset();
            setUser(null);
          }, "Could not delete the account. Sign out, sign in again and retry, or write to us on the Contact us page.");
        }}>
          {confirmDelete ? "Tap again to delete your account for good" : "Delete my account"}
        </button>
        </div>
      </div>
      </Page>
    );

  return (
    <main id="content" tabIndex={-1} className="signin">
      <div className="signin-art">
        <p>Log the call.<br />Keep the proof.</p>
        <div className="brackets">
          <img src="/art/call-caught.webp" width={862} height={860} alt="An unknown call saved with its voicemail, date and screenshot into one folder" />
        </div>
      </div>
      <div className="signin-side">
        <div className="signin-col">
          <Link className="signin-logo" href="/" aria-label="RoboCall Tracker front page"><Logo /></Link>
          <h1>{sent ? "Check your email" : "Sign in"}</h1>
          <p className="mute">{sent ? <>We sent a {CODE_LENGTH}-digit code to <b>{email}</b></> : `${SUB} No password: we email you a code.`}</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            setResent(false);
            void run(async () => {
              if (!sent) {
                await sendCode();
                setSent(true);
              } else {
                await call(authClient.signIn.emailOtp({ email, otp: code }));
                forgetPlan();
                // Someone who typed a promo code before signing in goes back to use it.
                if (savedPromo()) location.assign("/subscribe");
                else location.reload();
              }
            }, sent ? "That code didn't work. Check it, or send a new one." : "Could not send the code. Wait a minute and try again.");
          }}>
            {!sent ? (
              <div className="field" key="email">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" required autoComplete="email" maxLength={200} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            ) : (
              <div className="field" key="code">
                <label htmlFor="code">Code from the email</label>
                <div className="otp">
                  {Array.from({ length: CODE_LENGTH }, (_, i) => (
                    <span key={i} aria-hidden="true" className={i === Math.min(code.length, CODE_LENGTH - 1) ? "next" : ""}>{code[i]}</span>
                  ))}
                  <input id="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern={`[0-9]{${CODE_LENGTH}}`} title={`The ${CODE_LENGTH} digits from the email`} value={code} onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, CODE_LENGTH))} />
                </div>
              </div>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn" disabled={busy}>{busy ? "One moment…" : sent ? "Sign in" : "Email me a code"}</button>
          </form>

          {!sent ? (
            <>
              <p className="center"><Link className="link" href="/calls">Keep tracking free, no account needed</Link></p>
              <div className="signin-why">
                <h2>The paid plan includes</h2>
                <ul>{PAID_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            </>
          ) : (
            <>
              <p className="tip">Not there? Check your spam or junk folder and search for &quot;robocalltracker&quot;.</p>
              <div className="row">
                <button type="button" className="link" disabled={busy} onClick={() => { setResent(false); setCode(""); void run(async () => { await sendCode(); setResent(true); }, "Could not send the code. Wait a minute and try again."); }}>Send a new code</button>
                <button type="button" className="link" onClick={() => { reset(); setError(""); }}>Change email</button>
              </div>
              {resent && <p className="ok" role="status">New code sent.</p>}
            </>
          )}
          <ShortLegal />
        </div>
      </div>
    </main>
  );
}
