"use client";
import Link from "next/link";
import { useState } from "react";
import { Chips } from "@/components/ui";
import { TOPICS } from "@/lib/contact";

export default function ContactForm() {
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const body = await res.json();
      if (res.ok) {
        setSentTo(String(new FormData(form).get("email")));
        window.scrollTo({ top: 0 });
      } else setError(body.error);
    } catch {
      setError("Could not send. Check your connection.");
    }
    setBusy(false);
  }

  if (sentTo)
    return (
      <div className="card sent" role="status">
        <img src="/art/message-sent.webp" width={800} height={657} alt="" />
        <h2>Message sent</h2>
        <p className="mute">Thank you. We will reply to <b>{sentTo}</b> within 1 business day.</p>
        <Link className="btn" href="/calls">Back to my calls</Link>
        <button type="button" className="link" onClick={() => setSentTo("")}>Send another message</button>
      </div>
    );

  return (
    <form className="card" onSubmit={send}>
      <fieldset><legend>What is it about?</legend><Chips name="topic" options={[...TOPICS]} defaultValue={TOPICS[0]} /></fieldset>
      <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={100} autoComplete="name" /></div>
      <div className="field"><label htmlFor="email">Your email</label><input id="email" name="email" type="email" required maxLength={200} autoComplete="email" /></div>
      <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" rows={6} required minLength={3} maxLength={4000} /><span className="mute">Leave out card, bank and Social Security numbers.</span></div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
