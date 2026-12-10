import type { Metadata } from "next";
import Link from "next/link";
import { AMAZON, PDF_PRICE } from "@/lib/book";
import "./unwanted.css";

const TITLE = "Unwanted: A Short History of Spam, by Pete Volk";
const DESCRIPTION = "The story of the unwanted sales pitch, from handbills and junk mail to robocalls, email and texts.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/unwanted" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/unwanted", type: "book", images: [{ url: "/art/unwanted-cover.webp", width: 900, height: 1350, alt: "Cover of Unwanted: A Short History of Spam" }] },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION, images: ["/art/unwanted-cover.webp"] },
};

const STOPS: [string, string, string][] = [
  ["1864", "The telegram from the dentists", "A Londoner comes home to a telegram that turns out to be two Harley Street dentists announcing their office hours. He complains to The Times."],
  ["1921", "The letter from Madrid", "A Queensland hotel licensee hears from an imprisoned stranger with a teenage daughter and money he cannot reach. All it asks at first is whether you are willing to help."],
  ["1978", "The mass email", "A marketer at Digital Equipment Corporation sends a computer announcement to a network directory. The recipients start objecting, in writing, to everyone."],
];

const CHAPTERS = [
  "Before the Inbox", "Dear Householder", "Cures by Return Mail", "Urgent Business", "And Now a Word",
  "When the Telephone Became a Sales Machine", "How Spam Got Its Name", "You’ve Got Mail, and So Does Everyone Else",
  "Inside the Spam Business", "A Letter from Madrid", "An Excellent Article on Whatever This Is", "One Last Time",
  "A Number You Don’t Know", "Do Not Call", "The Next Unwanted Message",
];

const EXCERPT = [
  "In 1864, a Londoner came home late to find that somebody had thought it necessary to reach him by telegram.",
  "The news concerned a dental practice.",
  "Messrs. Gabriel, dentists of Harley Street, wished him to know that, until October, their professional attendance would be from ten until five.",
  "He had never dealt with them. He wrote to The Times asking what right they had to disturb him through an advertisement delivered as a telegram. His letter called it an “intolerable nuisance.” More than a century before the spam folder, someone had already composed an exceptionally recognizable customer review.",
  "One does not expect the history of intrusive advertising to begin with a pair of dentists. Yet there they were, advertising by telegram. The irony was not lost on me. I work in the dental industry.",
  "The resemblance got awkward when I looked at what was arriving on my own phone.",
  "One recent voicemail offered me a personal loan of $54,000. The caller said her team had been trying to reach me, and she had bet them she could do it with a single message. “Help me win this bet and help yourself while you’re at it,” she said.",
  "The first time she called, I was boarding a plane in Charlotte, bound for our corporate headquarters in Oregon. I read the voicemail, wondered why on earth I was getting this, and deleted it. While I was in the air, they called twice more.",
  "I had never applied for a loan. I did not need one. Now, apparently, my failure to borrow money was interfering with an office competition.",
];

const QUESTIONS: [string, string][] = [
  ["What do I get with the PDF?", "The whole book, including the cover and pictures, as a file you can read on a phone, tablet or computer. If the download gives you trouble, email support@robocalltracker.com."],
  ["Is this about the canned meat?", "Partly. Chapter 7 covers how a food name came to mean unwanted messages. The rest of the book is about the messages."],
  ["Will it stop my phone from ringing?", "No. It is a history. A short appendix, A Short Guide to Fighting Back, covers practical steps at home and at work, how to keep a record, and where to report."],
  ["Is it legal advice?", "No. It is history and general information. Legal discussions describe selected U.S. rules as of late 2026. Talk to a lawyer about your own situation."],
  ["Do I need to be technical?", "No. It is written for anyone who has deleted a voicemail and wondered who on earth answers these things."],
  ["What does it have to do with RoboCall Tracker?", "The author built RoboCall Tracker, and building it is what led to the book. The appendix mentions it in one clearly labeled plug."],
];

/** The PDF is sold here; a plain form, so it works before any script loads. */
function Buy() {
  return (
    <form action="/api/book/checkout" method="post">
      <button className="bk-buy" type="submit">Buy the PDF · {PDF_PRICE}</button>
    </form>
  );
}

function Options() {
  return (
    <>
      <div className="bk-options">
        <Buy />
        {AMAZON.map(([name, url]) =>
          url ? <a key={name} className="bk-store" href={url}>{name} on Amazon</a>
              : <span key={name} className="bk-store bk-soon">{name}: coming soon to Amazon</span>
        )}
      </div>
      <p className="bk-note">The PDF is a download: the full book with its cover and pictures. You get the link after payment and by email.</p>
    </>
  );
}

const FORMAT = "PDF and Kindle available now. Paperback and hardcover coming to Amazon.";

export default async function Unwanted({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const unavailable = (await searchParams).checkout === "unavailable";
  return (
    <div className="bk">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&display=swap" precedence="default" />
      <main id="content" tabIndex={-1}>
        <header className="bk-hero">
          <div className="bk-wide bk-hero-row">
            <div className="bk-hero-text">
              <p className="bk-kicker">{TITLE}</p>
              <h1>Why won’t they leave us alone?</h1>
              <p className="bk-lead">The story of the unwanted sales pitch, from handbills and junk mail to robocalls, email and texts, told by a man who got one voicemail too many.</p>
              <div className="bk-actions"><Buy /><a className="bk-read" href="#buy">All formats</a><a className="bk-read" href="#excerpt">Read the opening free</a></div>
              <p className="bk-format">{FORMAT}</p>
            </div>
            <img className="bk-cover" src="/art/unwanted-cover.webp" width={900} height={1350} alt="Cover of Unwanted: A Short History of Spam by Pete Volk, showing sales slogans spilling out of an open can" />
          </div>
        </header>

        <section>
          <div className="bk-narrow">
            <h2>Every new way to reach people becomes a way to overwhelm them.</h2>
            <p>You can throw away a letter, delete an email or decline a call. Each demand seems too minor to fuss over. Collect enough of them and you begin to organize your life around avoiding people who want something from you.</p>
            <p><em>Unwanted</em> follows that pitch from the printed handbill to the phone in your pocket, by way of mail-order catalogs, cures sent by return mail, a promising letter from Madrid, a flood of AOL disks and the call that rings with nobody on the line.</p>
            <p>Underneath the irritation sit three questions. Who answers these things? Why does it keep paying to send them? And what can you do when your phone rings again?</p>
          </div>
        </section>

        <section className="bk-navy">
          <div className="bk-wide">
            <h2>Three stops along the way</h2>
            <div className="bk-stops">
              {STOPS.map(([year, title, text]) => (
                <div key={year}><b>{year}</b><h3>{title}</h3><p>{text}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="buy" className="bk-tan">
          <div className="bk-narrow">
            <h2>Get the book</h2>
            {unavailable && <p role="alert"><strong>Checkout didn’t open and nothing was charged.</strong> Try again later.</p>}
            <Options />
          </div>
        </section>

        <section id="excerpt" className="bk-paper">
          <div className="bk-narrow">
            <p className="bk-label">From the introduction</p>
            <h2>Why Won’t They Leave Us Alone?</h2>
            {EXCERPT.map((p) => <p key={p}>{p}</p>)}
            <div className="bk-actions"><Buy /></div>
          </div>
        </section>

        <section>
          <div className="bk-wide">
            <h2>What’s inside</h2>
            <ol className="bk-chapters">{CHAPTERS.map((c, i) => <li key={c}><b>{i + 1}</b><span>{c}</span></li>)}</ol>
            <p>Plus an introduction, an afterword, a short guide to fighting back, notes and sources, illustrations and an index.</p>
          </div>
        </section>

        <section className="bk-tan">
          <div className="bk-narrow">
            <h2>About the author</h2>
            <div className="bk-about">
            <img className="bk-author" src="/art/pete-volk.webp" width={520} height={650} alt="Pete Volk in a brown hat and corduroy jacket, looking out a train window" />
            <p>Pete Volk has spent twenty-five years in the dental industry. He grew up in the mountains of North Carolina and went on to live in Indiana, Chicago, Charlotte, Folly Beach, South Carolina, and Canton, Georgia, before finding his way back to Charlotte. He now splits his time between Belmont and Lake Lure.</p>
            <p>When he has the chance, Pete can be found hiking, watching the Carolina Panthers, or complaining about trivial injustices. Readers may take this book as evidence&nbsp;of&nbsp;the&nbsp;last.</p>
            </div>
          </div>
        </section>

        <section>
          <div className="bk-narrow">
            <h2>Questions</h2>
            {QUESTIONS.map(([q, a]) => <div className="bk-faq" key={q}><h3>{q}</h3><p>{a}</p></div>)}
          </div>
        </section>

        <section className="bk-navy bk-end">
          <div className="bk-narrow">
            <h2>Find out why the phone keeps ringing.</h2>
            <p>{FORMAT}</p>
            <Buy />
          </div>
        </section>
      </main>
      <footer className="bk-foot">
        Copyright © 2026 Pete Volk. SPAM is a registered trademark of Hormel Foods. This book is not affiliated with or endorsed by Hormel.<br />
        <Link href="/">RoboCall Tracker</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms of Service</Link>
      </footer>
    </div>
  );
}
