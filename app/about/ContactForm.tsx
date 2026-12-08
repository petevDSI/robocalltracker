"use client";
import { useState } from "react";

export default function ContactForm() {
  const [state, setState] = useState<{ tone: "ok" | "error"; text: string }>();
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setState(undefined);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const body = await res.json();
      if (res.ok) form.reset();
      setState(res.ok ? { tone: "ok", text: "Thank you. Your message was sent." } : { tone: "error", text: body.error });
    } catch {
      setState({ tone: "error", text: "Could not send. Check your connection." });
    }
    setBusy(false);
  }

  return (
    <form className="card" onSubmit={send}>
      <h3>Send us a message</h3>
      <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={100} autoComplete="name" /></div>
      <div className="field"><label htmlFor="email">Your email</label><input id="email" name="email" type="email" required maxLength={200} autoComplete="email" /></div>
      <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" rows={6} required minLength={3} maxLength={4000} /><span className="mute">Don&apos;t include card, bank or Social Security numbers.</span></div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      {state && <p className={state.tone} role="status">{state.text}</p>}
    </form>
  );
}
