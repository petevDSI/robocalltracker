"use client";
import { useState } from "react";
import { Chips } from "@/components/ui";

export default function FeedbackForm() {
  const [state, setState] = useState<{ tone: "ok" | "error"; text: string }>();
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: f.get("message"), wouldPay: f.get("wouldPay") }),
      });
      const body = await res.json();
      if (res.ok) form.reset();
      setState(res.ok ? { tone: "ok", text: "Thank you. Saved." } : { tone: "error", text: body.error });
    } catch {
      setState({ tone: "error", text: "Could not send. Check your connection." });
    }
    setBusy(false);
  }

  return (
    <form className="card" onSubmit={send}>
      <div className="field"><label htmlFor="message">What was confusing or missing?</label><textarea id="message" name="message" rows={5} required minLength={3} maxLength={2000} /><span className="mute">Don&apos;t include names or phone numbers.</span></div>
      <fieldset><legend>Would you pay for the full version?</legend><Chips name="wouldPay" options={["yes", "maybe", "no"]} /></fieldset>
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send feedback"}</button>
      {state && <p className={state.tone} role="status">{state.text}</p>}
    </form>
  );
}
