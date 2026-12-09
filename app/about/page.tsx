import type { Metadata } from "next";
import ShortLegal from "@/components/ShortLegal";
import { Page } from "@/components/ui";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact and press · RoboCall Tracker",
  description: "Questions about RoboCall Tracker, your saved calls or your plan? A contact form, who makes the app, and a press contact.",
  alternates: { canonical: "/about" },
};

const ANSWERS: [string, string][] = [
  ["Do I need an account?", "No. Free tracking needs no account. Sign in only to subscribe or manage your plan."],
  ["How do I cancel?", "Tap the button at the top right to open your account, then Card, receipts and cancel."],
  ["Where are my calls saved?", "In this browser, on this device. Signing in does not upload them."],
  ["Do I have a case?", "We can't say. We are not lawyers. The evidence packet is there to hand to one."],
  ["How do I delete my account?", "Tap the button at the top right to open your account, then Delete my account. Cancel a paid plan first."],
];

const PRESS_FACTS: string[] = [
  "Free to use: logging calls, attaching voicemails and screenshots, copying details into FTC, FCC and state forms, a call list spreadsheet and backups.",
  "Paid plan: $2.99 a month or $29.99 a year for voicemail fill-in, screenshot reading, carrier lookups, a filled-in FCC form and the evidence packet.",
  "Records stay in the browser the person uses. Nothing is uploaded unless they turn on automatic fill-in.",
  "Not a law firm. Nothing here is legal advice, and we do not promise any payment.",
];

export default function About() {
  return (
    <Page title="How can we help?" sub="Send a message, or check the quick answers first." back>
      <div className="contact">
        <ContactForm />
        <aside>
          <div className="tip">
            <b>Prefer email?</b>
            <a href="mailto:support@robocalltracker.com">support@robocalltracker.com</a>
            <span className="mute">We reply within 1 business day.</span>
          </div>
          <h2 id="who">Who made this</h2>
          <p className="mute">I&rsquo;m Pete Volk. Spam calls hit my phone every day, from 7 in the morning until 10 at night. I got fed up and decided to do something about it, and my anger at the spammers turned into this app. I built it to help other people take action too.</p>
          <p className="mute">The free tools cover keeping your evidence in order. The paid plan covers the computing cost of the AI that reads your voicemails and screenshots and of the carrier lookups, so you can see where a call came from.</p>
          <p className="mute">RoboCall Tracker is an independent project. It is not a law firm and is not connected to any law firm, carrier or government agency.</p>
          <h2 id="press">Press and media</h2>
          <p className="mute">Writing about unwanted calls? Email <a href="mailto:support@robocalltracker.com?subject=Press">support@robocalltracker.com</a> with &ldquo;Press&rdquo; in the subject. Quick facts:</p>
          <ul className="mute press">{PRESS_FACTS.map((f) => <li key={f}>{f}</li>)}</ul>
          <h2>Quick answers</h2>
          {ANSWERS.map(([question, answer]) => (
            <details className="more" key={question}><summary>{question}</summary><p className="mute">{answer}</p></details>
          ))}
        </aside>
      </div>
      <ShortLegal />
    </Page>
  );
}
