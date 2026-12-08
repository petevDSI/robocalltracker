import Link from "next/link";
import FeedbackForm from "./FeedbackForm";

export default function About() {
  return (
    <>
      <header className="top"><div className="wrap"><Link className="back" href="/calls">‹ All calls</Link><h1>About, pricing and feedback</h1><p>An early test version.</p></div></header>
      <main className="wrap page">
        <div className="cols">
          <div>
            <div className="card"><h3>Your privacy</h3><p className="mute">Calls, recordings and your phone details are saved in this browser. If you turn on automatic fill-in, the voicemail and screenshot you attach are sent through Vercel to OpenAI and Google to be read; this app does not keep a copy. The only thing stored on our server is feedback you choose to send. The page loads its fonts from Google.</p></div>
            <div className="card"><h3>Planned pricing</h3><p className="mute">Logging calls is free. A paid plan is planned at $2.99 a month or $29.99 a year, renewing automatically until cancelled. Nothing is for sale yet and no payment is taken.</p></div>
          </div>
          <FeedbackForm />
        </div>
      </main>
    </>
  );
}
