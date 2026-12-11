import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy policy · RoboCall Tracker",
  description: "What RoboCall Tracker keeps on your device, what is sent out and when, and how to erase your records.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS: [string, string[]][] = [
  ["What stays on your device", [
    `Your call records, recordings, screenshots, notes, filing records, phone number, carrier and Do Not Call details are saved in your browser. We do not keep copies of them, except as listed under Reading files and looking up numbers${process.env.NEXT_PUBLIC_INBOX ? " and Emailing files in" : ""}.`,
    "You can erase them under My phone. Clearing your browser data also erases them.",
  ]],
  ["Reading files and looking up numbers", [
    "If you turn on automatic fill-in, the voicemail and screenshots you attach are sent through Vercel to OpenAI and Google to be read. This app does not keep a copy.",
    "Carrier lookup is part of the paid plan. If you tap Look up carrier, that phone number is sent to Telnyx.",
  ]],
  ...(process.env.NEXT_PUBLIC_INBOX ? [["Emailing files in", [
    "If you email files to your private address, the whole message and its attachments are received and held by Resend for up to 30 days. We cannot delete a single message sooner. Your devices copy the files from there when you open Emailed files while signed in.",
    "Anyone who has your address can send to it, so keep it to yourself. Do not email card, bank or Social Security numbers.",
  ]] as [string, string[]]] : []),
  ["Call statistics", [
    "Unless you turn this off, each new call you save sends us: the caller's number and callback number, the date and hour, the type of voice, and your state if you set it.",
    "It does not include your name, email, phone number, a user or device ID, recordings or notes. We do not link it to your account.",
    "Turn it off on the Add call screen or under My phone. Because it is not linked to you, we cannot find and remove what was already sent. We keep it for as long as we run the statistics.",
  ]],
  ["Visit counts", [
    "We use Vercel Web Analytics to count visits to our pages and a few actions: opening the tracker from an article, saving a call, downloading a backup, list or packet, logging a filing, and starting checkout. For each action we get only its name and a yes/no or fixed choice, such as whether it was your first call or whether a file was attached.",
    "We never send a phone number, call details, notes, file names or call IDs. Page addresses are stripped of call IDs and query strings before they are sent.",
  ]],
  ["Your account (paid plan only)", [
    "If you sign in, we keep your email address and sign-in records, which can include your IP address and browser type. Cookies keep you signed in.",
    "Signing in does not upload your calls. You can delete your account on the Account page.",
  ]],
  ["Paying", [
    "Payments are handled by Stripe on its own pages. Your card number never reaches this app.",
    "If you start a free trial with a promo code, Stripe keeps your email address and the code, with no card.",
    "Stripe keeps your email address, card details, charges and the time you agreed to automatic renewal. We can see your email, plan, payment history and how many carrier lookups you used this month.",
    "If you buy the book's PDF, Stripe collects your email address and payment, and we email your download link to that address through Resend.",
    "Deleting your account does not erase Stripe's payment records, which are kept as tax and accounting rules require.",
  ]],
  ["Contacting us", ["If you use the contact form, your name, email address and message are emailed to us through Resend. We use them to answer you. Leave out card, bank and Social Security numbers."]],
  ["Companies that help run the service", [
    "Vercel hosts the site. Neon stores the database and handles sign-in. Resend delivers our email. Stripe takes payments. Google serves the fonts. OpenAI and Google read files for fill-in, and Telnyx looks up carriers.",
    "Like any website, these services receive technical information such as your IP address and browser type when your browser connects.",
  ]],
  ["Selling and sharing", [
    "We do not sell your information, and we do not use advertising or tracking cookies.",
    "We do not send your records to law firms or Attorneys General. If we offer that later, we will ask you first and update this policy.",
    "We may disclose information we hold if the law requires it.",
  ]],
  ["Who we are and who this is for", ["RoboCall Tracker is run by RoboCall Tracker. It is meant for adults in the United States."]],
  ["Changes", ["If we change this policy, we will update this page and its date. We will not apply a major change to information already collected without asking."]],
];

export default function Privacy() {
  return (
    <Page title="Privacy policy" sub="Dated December 11, 2026.">
      {SECTIONS.map(([title, paragraphs]) => (
        <div className="card" key={title}>
          <h3>{title}</h3>
          {paragraphs.map((p) => <p className="mute" key={p}>{p}</p>)}
        </div>
      ))}
      <div className="card"><h3>Questions</h3><p className="mute">Use the <Link href="/about">contact form</Link>.</p></div>
    </Page>
  );
}
