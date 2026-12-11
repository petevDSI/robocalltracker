import Link from "next/link";
import { NOT_LEGAL } from "@/lib/notice";
import AccountButton from "@/components/AccountButton";
import { LOCKS, PAID_FEATURES, PRICE } from "@/lib/paid";
import Logo from "@/components/Logo";
import type { Metadata } from "next";
import "./landing.css";

export const metadata: Metadata = {
  title: { absolute: "Free Robocall & Spam Call Log | RoboCall Tracker" },
  description: "Log unwanted calls, keep original voicemails and screenshots, and prepare a complaint or attorney packet. Start free with no account.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Free Robocall & Spam Call Log | RoboCall Tracker",
    description: "Log unwanted calls, keep original voicemails and screenshots, and prepare a complaint or attorney packet.",
    url: "/",
    siteName: "RoboCall Tracker",
    type: "website",
    images: [{ url: "/share-card.png", width: 1200, height: 630, alt: "Track robocalls. Report them." }],
  },
};

const Start = () => (
  <>
    <Link className="go-btn" href="/calls">Start tracking free</Link>
    <span className="trust">Free logging needs no account or card. Records are saved in this browser only. Clearing browser data erases them, so download a copy often.</span>
  </>
);

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "RoboCall Tracker",
  description: "Track unwanted sales calls and robocalls and prepare reports. For people in the United States.",
  applicationCategory: "UtilitiesApplication",
  offers: LOCKS
    ? [
        { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
        { "@type": "Offer", name: "Paid plan, monthly", price: "2.99", priceCurrency: "USD" },
        { "@type": "Offer", name: "Paid plan, yearly", price: "29.99", priceCurrency: "USD" },
      ]
    : { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const BARS = "9f2c41d8a07be3b5c6a19d4e7f20b8ac53d1";

const STEPS = [
  ["1. Save the call", "Type the number and time. Add the voicemail and a screenshot. The app does not record calls.", "About a minute"],
  ["2. See what matters", "Late-night calls, calls after you said stop and shared callback numbers get flagged.", "Flags, not verdicts"],
  ["3. Report it", "Pick a call and copy its details into the FTC, FCC or your state attorney general's form.", "You review and send"],
  ["4. Hand it to a lawyer", LOCKS ? "With the paid plan, download one file with your timeline, spreadsheet and original recordings." : "Download one file with your timeline, spreadsheet and original recordings.", "One ZIP file"],
];

const FAQ = [
  ["Will this stop the calls?", "No app can promise that. Reports give agencies and phone companies the details they use to trace and block callers, and your record shows what happened if a caller keeps going."],
  ["Will I get money?", "We can't promise any payment. Federal and state laws let people take action over some illegal calls, but not every call qualifies and collecting is not guaranteed. A lawyer can tell you what applies to you."],
  ["Where is my information kept?", "In the browser you use, on your own device. If you turn on automatic fill-in, the voicemail and screenshot are sent to be read. Carrier lookup is part of the paid plan. If you tap Look up carrier, that phone number is sent to Telnyx. Unless you turn it off, we also get a few facts about each new call for statistics: the caller's numbers, date and hour, type of voice and your state if you set it. Your records do not sync between devices yet, and clearing browser data erases it, so download a backup (free) from My phone often and keep your original voicemails."],
];

export default function Front() {
  return (
    <div className="lp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      <div className="lp-hero">
        <header className="in lp-bar">
          <Logo onDark />
          <div>
            <a className="hide" href="#how">How it works</a>
            <a className="hide" href="#pricing">Pricing</a>
            <a className="hide" href="#questions">Questions</a>
            <Link className="hide" href="/articles">Articles</Link>
            <Link className="open" href="/calls">Start tracking free</Link>
            <AccountButton />
          </div>
        </header>
        <div className="in lp-grid" id="content" tabIndex={-1}>
          <div>
            <h1>Track robocalls. <span>Report them.</span></h1>
            <p>A free tracker for people in the U.S. who get unwanted sales calls. Save the proof, then report it to the government or take it to a lawyer.</p>
            <ul>
              <li><b>Keep your call evidence together.</b> Voicemails and screenshots stay with each call, saved in this browser.</li>
              <li><b>See who keeps calling.</b> Repeat numbers stand out.</li>
              <li><b>File reports faster.</b> Each call&apos;s details are ready to copy.</li>
            </ul>
            <div className="lp-actions">
              <Start />
              <a className="ghost" href="#how">See how it works</a>
            </div>
          </div>
          <figure className="lp-record" aria-label="Sample of a saved call record">
            <header><span>Sample record</span><span>Voicemail</span></header>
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

      <section id="how">
        <div className="in">
          <h2>From ringing phone to finished report</h2>
          <p className="lead">Voicemails get deleted and call logs roll over. Save each call the day it happens.</p>
          <video controls playsInline preload="none" poster="/videos/overview.webp" src="/videos/overview.mp4" width={1280} height={720}
            aria-label="Video: how RoboCall Tracker keeps your call proof in one place" style={{ display: "block", width: "100%", maxWidth: 800, height: "auto", margin: "0 auto 32px", borderRadius: 12 }} />
          <ol className="lp-steps">
            {STEPS.map(([title, text, note]) => <li key={title}><h3>{title}</h3><p>{text}</p><em>{note}</em></li>)}
          </ol>
          <div className="lp-actions lp-again"><Start /></div>
        </div>
      </section>

      <section className="lp-dark">
        <div className="in">
          <h2>Careful with your evidence and your privacy</h2>
          <div className="lp-three">
            <div><h3>Your recordings stay with you</h3><p>Recordings are saved on your device and sent out only if you turn on automatic fill-in. Your own phone number is not sent to us. A few facts about each new call go into our statistics, and you can turn that off.</p></div>
            <div><h3>Changes can be checked</h3><p>Each file gets a fingerprint. Corrections to your notes are added alongside the first version, which stays.</p></div>
            <div><h3>No guessing at names</h3><p>A company you only heard or looked up is marked as not verified.</p></div>
          </div>
        </div>
      </section>

      <section id="pricing">
        <div className="in">
          <h2>Free to start</h2>
          <p className="lead">{LOCKS ? "Logging calls is free and needs no card. Pay only if you want the extra tools." : "Everything in this test version is free, and no card is asked for."}</p>
          <div className="lp-price">
            <div><h3>{LOCKS ? "Free" : "Today"}</h3><b>$0</b><p>{LOCKS ? "Log calls, attach and play files, fill in the FCC and FTC forms yourself, copy summaries, download your call list and back up your records." : "Log calls, attach files, copy summaries and download your packet."}</p></div>
            {LOCKS
              ? <div><h3>Paid plan</h3><b>$2.99/mo</b><p>{PRICE}</p><ul>{PAID_FEATURES.map((x) => <li key={x}>{x}</li>)}</ul><Link className="btn" href="/subscribe">Get the paid plan</Link><p><Link href="/subscribe">Have a promo code?</Link></p></div>
              : <div><h3>Paid plan, planned</h3><b>$2.99/mo</b><p>Or $29.99 a year, renewing automatically until cancelled. Meant for transcripts, carrier lookups and more. Not for sale yet.</p></div>}
          </div>
        </div>
      </section>

      <section id="questions" className="lp-faq" style={{ paddingTop: 0 }}>
        <div className="in">
          <h2>Straight answers</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="in">
          <h2>What does your state say?</h2>
          <p className="lead">Penalties, records to keep and where to report, for all 50 states.</p>
          <Link className="go-btn" href="/articles/robocall-laws">Robocall laws by state</Link>
        </div>
      </section>

      <section className="lp-welcome">
        <div className="in">
          <Logo onDark stacked />
          <h2>Welcome in. Start with your last call.</h2>
          <p>The number and the time are enough to begin.</p>
          <div className="lp-actions"><Start /></div>
        </div>
      </section>

      <footer className="in lp-foot">
        <Logo />
        <p>RoboCall Tracker organizes your records. {NOT_LEGAL} We do not promise any payment.</p>
        <div className="lp-links"><Link href="/articles">Articles</Link><Link href="/resources">Guides</Link><Link href="/faq">FAQ</Link><Link href="/about">Contact and press</Link><Link href="/privacy">Privacy</Link>{LOCKS && <Link href="/terms">Terms of Service</Link>}</div>
      </footer>
    </div>
  );
}
