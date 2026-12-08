"use client";
import { createAuthClient } from "@neon/auth/next";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePaid } from "@/components/Paid";

const authClient = createAuthClient();

/** The client may throw or return { error }; treat both as failure. */
async function call<T extends { error?: unknown }>(request: Promise<T>): Promise<T> {
  const result = await request;
  if (result?.error) throw result.error;
  return result;
}

/** Card and cancel go to Stripe's own billing page once payments are added. */
function Plan() {
  const paid = usePaid();
  return (
    <>
      <h3 className="plan-h">Your plan</h3>
      <p>{paid ? "Paid plan (pretend, for testing). No money has moved." : "Free."} <Link href="/subscribe">See the paid plan</Link></p>
      <button type="button" className="btn" disabled>Card and billing</button>
      <button type="button" className="btn" disabled>Cancel subscription</button>
      <p className="mute">These two start working when payments are added.</p>
    </>
  );
}

export default function Account() {
  const [user, setUser] = useState<string | null>(); // undefined while loading
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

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

  const reset = () => { setSent(false); setCode(""); setConfirmDelete(false); };

  if (user === undefined) return <p className="mute">Loading…</p>;

  if (user)
    return (
      <div className="card">
        <p>Signed in as <b>{user}</b></p>
        <p className="mute">Signing in does not upload your calls. They stay in this browser.</p>
        <Plan />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy} onClick={() => run(async () => { await call(authClient.signOut()); reset(); await refresh(); }, "Could not sign out. Try again.")}>Sign out</button>
        <button className="link" disabled={busy} onClick={() => {
          if (!confirmDelete) return setConfirmDelete(true);
          void run(async () => {
            await call(authClient.deleteUser());
            // Signing out clears the short-lived session cookie, which otherwise still shows the old account.
            await authClient.signOut().catch(() => {});
            reset();
            setUser(null);
          }, "Could not delete the account. Sign out, sign in again and retry, or tell us through feedback.");
        }}>
          {confirmDelete ? "Tap again to delete your account for good" : "Delete my account"}
        </button>
      </div>
    );

  return (
    <form className="card" onSubmit={(e) => {
      e.preventDefault();
      void run(async () => {
        if (!sent) {
          await call(authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" }));
          setSent(true);
        } else {
          await call(authClient.signIn.emailOtp({ email, otp: code.trim() }));
          await refresh();
        }
      }, sent ? "That code didn't work. Check it, or ask for a new one." : "Could not send the code. Wait a minute and try again.");
    }}>
      <div className="field">
        <label htmlFor="email">Your email</label>
        <input id="email" type="email" required autoComplete="email" maxLength={200} value={email} readOnly={sent} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {sent && (
        <div className="field">
          <label htmlFor="code">Code from the email</label>
          <input id="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={12} value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
      )}
      <p className="mute">No password. We email you a code. See the <Link href="/privacy">privacy policy</Link>.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "One moment…" : sent ? "Sign in" : "Email me a code"}</button>
      {sent && <button type="button" className="link" onClick={() => { reset(); setError(""); }}>Use a different email or send again</button>}
    </form>
  );
}
