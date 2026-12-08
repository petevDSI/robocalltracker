import Link from "next/link";
import AccountButton from "@/components/AccountButton";
import { LOCKS, PRICE } from "@/lib/paid";
import FeedbackForm from "./FeedbackForm";

export default function About() {
  return (
    <>
      <header className="top"><div className="wrap"><div className="top-row"><AccountButton /></div><Link className="back" href="/calls">‹ All calls</Link><h1>About, pricing and feedback</h1><p>An early test version.</p></div></header>
      <main className="wrap page">
        <div className="cols">
          <div>
            <div className="card"><h3>Your privacy</h3><p className="mute">Your call records, recordings, notes and phone number are kept in this browser. If you turn on automatic fill-in, the voicemail and screenshot you attach are sent through Vercel to OpenAI and Google to be read; this app does not keep a copy. Unless you turn it off under My phone or when adding a call, we receive the caller&apos;s numbers, date and hour, type of voice and your state if you set it, for statistics. It carries no name or user ID and can&apos;t be removed once sent. If you tap Look up carrier, that phone number is sent to Telnyx. We also store feedback you choose to send. The page loads its fonts from Google. <Link href="/privacy">Read the privacy policy</Link>.</p></div>
            <div className="card"><h3>{LOCKS ? "Pricing" : "Planned pricing"}</h3><p className="mute">{LOCKS ? <>Logging calls is free. The paid plan is {PRICE} <Link href="/subscribe">See what it includes</Link> and the <Link href="/terms">terms</Link>.</> : "Logging calls is free. A paid plan is planned at $2.99 a month or $29.99 a year, renewing automatically until cancelled. Nothing is for sale yet and no payment is taken."}</p></div>
          </div>
          <FeedbackForm />
        </div>
      </main>
    </>
  );
}
