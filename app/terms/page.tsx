import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/ui";
import { NOT_LEGAL } from "@/lib/notice";

export const metadata: Metadata = {
  title: "Terms of Service · RoboCall Tracker",
  description: "The terms for using RoboCall Tracker, including the free tracker and the paid plan.",
  alternates: { canonical: "/terms" },
};

const SECTIONS: [string, string[]][] = [
  ["What this is", [
    "RoboCall Tracker is run by RoboCall Tracker (\"we\"). It helps you keep records of unwanted calls and prepare reports. By using it you agree to these terms. It is for adults in the United States.",
    NOT_LEGAL,
    "This includes flags, summaries, copied text, the filled-in FCC form and the evidence packet. They are organized notes from what you entered, for you to check. Anything you send or file is your own statement. Flags and summaries are not a finding that any call broke the law. We do not promise that calls will stop or that you will receive money. Deadlines apply to legal claims, so talk to a lawyer in time.",
  ]],
  ["Your records", [
    "Your calls and files are saved in the browser you use. We cannot recover them if the browser data is cleared or the device is lost. Keep your original voicemails and download copies often.",
    "You are responsible for what you enter and send. Check every report before you submit it, and report only what you believe is true.",
    "Automatic reading, transcripts and carrier lookups can be wrong. Caller ID can be faked, so a carrier or name is not proof of who called.",
  ]],
  ["Paid plan and automatic renewal", [
    "The paid plan costs $2.99 a month or $29.99 a year. It renews automatically at the same interval and your card is charged each time until you cancel. For yearly plans we email you about 30 days before each renewal with the date and how to cancel.",
    "Cancel online anytime: open Account, then Card, receipts and cancel. You keep the paid features until the end of the period you paid for.",
    "We do not refund part of a period, unless the law requires it. If you were charged by mistake, tell us and we will look at it.",
    "If the price changes, we will email you before it applies to you, so you can cancel first.",
    "Carrier lookups are limited to 100 a month.",
  ]],
  ["Free trial with a promo code", [
    "A promo code gives a new account 30 days of the paid features with no card. It does not renew and you are not charged. When the 30 days end, the paid features stop unless you choose to subscribe.",
    "One trial per person. The same limits apply as on the paid plan. We may end a code or refuse a trial that is being misused.",
  ]],
  ["After your paid plan ends", [
    "This also applies when a free trial ends. For 60 days you can still sign in and download your evidence packet. Your calls stay in your browser and the free features keep working.",
  ]],
  ["Fair use", [
    "Do not use the service to break the law, harass anyone, look up numbers for reasons unrelated to calls you received, or interfere with how it runs. We may close an account that does.",
  ]],
  ["Limits on our responsibility", [
    "The service is provided as is, without warranties, as far as the law allows.",
    "As far as the law allows, we are not liable for indirect losses, lost evidence or lost claims, and our total liability is limited to what you paid us in the last 12 months.",
  ]],
  ["Changes and law", [
    "If we change these terms, we will update this page and its date, and email paying users about major changes.",
    "North Carolina law applies, except where the law of your state must apply.",
  ]],
];

export default function Terms() {
  return (
    <Page title="Terms of Service" sub="Dated December 11, 2026.">
      {SECTIONS.map(([title, paragraphs]) => (
        <div className="card" key={title}>
          <h3>{title}</h3>
          {paragraphs.map((p) => <p className="mute" key={p}>{p}</p>)}
        </div>
      ))}
      <div className="card"><h3>Questions</h3><p className="mute">Use the <Link href="/about">contact form</Link>. See also the <Link href="/privacy">privacy policy</Link>.</p></div>
    </Page>
  );
}
