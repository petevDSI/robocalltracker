import type { Metadata } from "next";
import ShortLegal from "@/components/ShortLegal";
import { Page } from "@/components/ui";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact us · RoboCall Tracker",
  description: "Questions about RoboCall Tracker, your saved calls or your plan? Quick answers and a contact form.",
  alternates: { canonical: "/about" },
};

const ANSWERS: [string, string][] = [
  ["Do I need an account?", "No. Free tracking needs no account. Sign in only to subscribe or manage your plan."],
  ["How do I cancel?", "Tap the button at the top right to open your account, then Card, receipts and cancel."],
  ["Where are my calls saved?", "In this browser, on this device. Signing in does not upload them."],
  ["Do I have a case?", "We can't say. We are not lawyers. The evidence packet is there to hand to one."],
  ["How do I delete my account?", "Tap the button at the top right to open your account, then Delete my account. Cancel a paid plan first."],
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
