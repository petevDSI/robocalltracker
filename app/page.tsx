import Link from "next/link";
import "./landing.css";

const BARS = "9f2c41d8a07be3b5c6a19d4e7f20b8ac53d1";

const STEPS = [
  ["1. Save the call", "Enter the number and time, then attach the original voicemail and a screenshot of your call log.", "About a minute"],
  ["2. See what matters", "The app flags late-night calls, calls after you said stop, and callers sharing one callback number.", "Flags, not verdicts"],
  ["3. Report it", "Copy a ready summary into the FTC, FCC or North Carolina Attorney General form, and record your confirmation number.", "You review and send"],
  ["4. Hand it to a lawyer", "Download one packet: timeline, spreadsheet and your original files, each with a fingerprint.", "One ZIP file"],
];

const FAQ = [
  ["Will this stop the calls?", "No app can promise that. Reports give agencies and phone companies the details they use to trace and block callers, and your record shows what happened if a caller keeps going."],
  ["Will I get money?", "We can't promise any payment. Federal and state laws let people take action over some illegal calls, but not every call qualifies and collecting is not guaranteed. A lawyer can tell you what applies to you."],
  ["Does the app record my calls?", "No. You attach voicemails or recordings you already have. Laws on recording calls differ by state."],
  ["Where is my information kept?", "In the browser you use, on your own device. It does not sync between devices yet, and clearing browser data erases it, so download your packet often and keep your original voicemails."],
  ["Is this legal advice?", "No. RoboCall Tracker organizes your records. It is not a law firm."],
];

export default function Front() {
  return (
    <div className="lp">
      <div className="lp-hero">
        <header className="in lp-bar">
          <b>RoboCall Tracker</b>
          <div>
            <a className="hide" href="#how">How it works</a>
            <a className="hide" href="#pricing">Pricing</a>
            <a className="hide" href="#questions">Questions</a>
            <Link className="open" href="/calls">Open my tracker</Link>
          </div>
        </header>
        <div className="in lp-grid">
          <div>
            <h1>Don&apos;t just delete it. <span>Document it.</span></h1>
            <p>RoboCall Tracker turns unwanted sales calls into an organized record you can report to the government or take to a lawyer.</p>
            <ul>
              <li><b>Keep the proof.</b> Original voicemails and screenshots, saved unchanged.</li>
              <li><b>Spot the pattern.</b> Repeat callers and shared callback numbers stand out.</li>
              <li><b>Report with less typing.</b> Your summary is ready to paste.</li>
            </ul>
            <div className="lp-actions">
              <Link className="go-btn" href="/calls">Start tracking free</Link>
              <a className="ghost" href="#how">See how it works</a>
            </div>
          </div>
          <figure className="lp-record" aria-label="Example of a saved call record, with made-up details">
            <header><span>Example record, made-up details</span><span>Voicemail</span></header>
            <strong>(870) 555-0132</strong>
            <div className="wave" aria-hidden="true">{[...BARS].map((x, i) => <i key={i} style={{ height: `${18 + parseInt(x, 16) * 5.4}%` }} />)}</div>
            <header><span>Original file fingerprint {BARS.slice(0, 16)}</span></header>
            <dl>
              <dt>When</dt><dd>Dec 4, 9:18 PM</dd>
              <dt>Call back</dt><dd>(833) 555-0147</dd>
              <dt>Asked to stop</dt><dd>Yes, 3 days earlier</dd>
            </dl>
            <div className="flag">Came after 9:00 PM and after a stop request</div>
          </figure>
        </div>
      </div>

      <div className="in">
        <div className="lp-proof">
          <div><b>2,618,077</b><p>Do Not Call complaints filed with the FTC in one year</p></div>
          <div><b>1,601,611</b><p>of them were about robocalls</p></div>
          <small>Fiscal year 2025. Source: <a href="https://www.ftc.gov/system/files/ftc_gov/pdf/DNC-Data-Book-2025.pdf" target="_blank" rel="noopener noreferrer">FTC National Do Not Call Registry Data Book</a>.</small>
        </div>
      </div>

      <section>
        <div className="in">
          <h2>The details disappear faster than the calls do</h2>
          <p className="lead">Call logs roll over, voicemails get deleted, and a week later nobody remembers what the voice said or which number it asked you to call. Writing it down the same day, with the original file attached, gives your complaint something solid to stand on.</p>
        </div>
      </section>

      <section id="how" style={{ paddingTop: 0 }}>
        <div className="in">
          <h2>From ringing phone to finished report</h2>
          <p className="lead">Four steps, on your phone or computer.</p>
          <ol className="lp-steps">
            {STEPS.map(([title, text, note]) => <li key={title}><h3>{title}</h3><p>{text}</p><em>{note}</em></li>)}
          </ol>
        </div>
      </section>

      <section className="lp-dark">
        <div className="in">
          <h2>Careful with your evidence and your privacy</h2>
          <p className="lead">A record is only useful if it is honest.</p>
          <div className="lp-three">
            <div><h3>Your calls stay with you</h3><p>Call details and recordings are saved on your device and are not sent to us.</p></div>
            <div><h3>Changes can be checked</h3><p>Each file gets a fingerprint. Corrections to your notes are added alongside the first version, which stays.</p></div>
            <div><h3>No guessing at names</h3><p>A company you only heard or looked up is marked as not verified.</p></div>
          </div>
        </div>
      </section>

      <section id="pricing">
        <div className="in">
          <h2>Free to start</h2>
          <p className="lead">Everything in this test version is free, and no card is asked for.</p>
          <div className="lp-price">
            <div><h3>Today</h3><b>$0</b><p>Log calls, attach files, copy summaries and download your packet.</p></div>
            <div><h3>Paid plan, planned</h3><b>$2.99/mo</b><p>Or $29.99 a year, renewing automatically until cancelled. Meant for transcripts, carrier lookups and more. Not for sale yet.</p></div>
          </div>
        </div>
      </section>

      <section id="questions" className="lp-faq" style={{ paddingTop: 0 }}>
        <div className="in">
          <h2>Straight answers</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <section className="lp-welcome">
        <div className="in">
          <h2>Welcome in. Start with the last call you got.</h2>
          <p>Have the number and the time handy. That is enough to begin.</p>
          <Link className="go-btn" href="/add">Log my first call</Link>
        </div>
      </section>

      <footer className="in lp-foot">
        RoboCall Tracker organizes your records. It is not a law firm, does not give legal advice and does not promise any payment. <Link href="/about">About and feedback</Link>
      </footer>
    </div>
  );
}
