import { PAID_FEATURES, PRICE } from "./paid";

/** Answers are checked against the live app (December 8, 2026). [text](/path) makes a link. */
export const FAQ_CHECKED = "2026-12-08";

export const FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: "The basics",
    items: [
      { q: "What is RoboCall Tracker?", a: "A free web app for people in the U.S. to keep a record of unwanted calls. You log each call, attach the voicemail and a screenshot, and later copy a summary, fill in a report or hand a packet to a lawyer. You can start with just a number and a time." },
      { q: "Does RoboCall Tracker block unwanted calls?", a: "No. It organizes records. Your carrier or a separate blocking service may offer blocking. Logging a call does not stop the next one." },
      { q: "Does the app record my phone conversations?", a: "No. You attach files you already have, such as a voicemail exported from your phone. If you are thinking about recording a live call, first check the recording rules where you and the caller are." },
      { q: "Do I have a case?", a: "We can't say. We are not lawyers and RoboCall Tracker is not a law firm. Nothing here is legal advice. A lawyer can look at your facts, the law that applies and the deadlines." },
    ],
  },
  {
    group: "Price and accounts",
    items: [
      { q: "Is RoboCall Tracker free?", a: "Logging calls is free. That includes attaching and playing files, filling in the FCC and FTC forms by hand, copying summaries and downloading your call list as a spreadsheet. No account or card is needed." },
      { q: "What does the paid plan add, and what does it cost?", a: `${PRICE} The paid plan adds: ${PAID_FEATURES.map((f) => f.charAt(0).toLowerCase() + f.slice(1)).join("; ")}. See the [paid plan](/subscribe).` },
      { q: "Do I need an account?", a: "Not to log calls. You sign in only to subscribe or manage a paid plan. Signing in does not upload your calls." },
      { q: "How do I cancel or delete my account?", a: "Open your account from the button at the top right of the app. You can cancel online there at any time, and delete your account after cancelling." },
    ],
  },
  {
    group: "Where your records are kept",
    items: [
      { q: "Where are my call records stored?", a: "In the browser you use, on your own device. We do not keep copies, except for the optional steps described in the [privacy policy](/privacy), such as automatic fill-in and carrier lookups." },
      { q: "What if I clear my browser data or lose my device?", a: "Your records and files can be erased, and we can't recover them. On My phone, choose Download a backup to save your calls and original files in one file, and restore it later on any browser. Back up after adding new calls. Keep the original voicemail in your phone or carrier mailbox, and keep another copy outside the app." },
      { q: "Do my records sync between devices?", a: "Not yet. Records stay in the browser where you entered them. Another phone, computer or browser shows a different record." },
      { q: "When are my files sent anywhere?", a: "Only if you use an optional paid feature. Automatic fill-in sends the voicemail and screenshots you attach, through Vercel, to OpenAI and Google to be read. The app does not keep a copy. Look up carrier sends that one phone number to Telnyx. " + (process.env.NEXT_PUBLIC_INBOX ? "Files you email to your private address are held by our email service for up to 30 days. " : "") + "Anything visible or audible in a file can be included, so check it first." },
      { q: "What do the call statistics collect, and can I turn them off?", a: "Unless you turn it off, each new saved call sends the caller's number and callback number, the date and hour, the type of voice and your state if you set it. It does not include your name, email, phone number, a device ID, recordings or notes. Turn it off on the Add a call screen or under My phone. Because it isn't tied to you, what was already sent can't be pulled back." },
      { q: "Will you send my records to a lawyer or attorney general?", a: "No. We do not send your records to law firms or attorneys general. You choose what to export and where to send it." },
    ],
  },
  {
    group: "Logging calls and keeping proof",
    items: [
      { q: "Can I log a call without a voicemail?", a: "Yes. Start with the displayed number and the date and time. Mark anything you don't know as unknown rather than guessing." },
      { q: "What should I save for each call?", a: "The displayed number, the date, time and time zone, any callback number, the voicemail, a screenshot of the call details, and a short factual note. Also keep any stop request, your Do Not Call confirmation and any report confirmation. The [evidence checklist](/resources/robocall-evidence-checklist) has the full list." },
      { q: "Can I add many calls at once?", a: "Yes. Add several at once (beta) reads screenshots and voicemails for you. It is part of the paid plan. Reading can misread numbers, dates and names, so check each call against the original before you save." },
      { q: "Can I correct something I entered?", a: "Yes. A corrected note is saved as a new version, and the earlier versions are kept. Your packet includes every version. Original voicemails and screenshots are never edited." },
      { q: "What is a file fingerprint, and what does it prove?", a: "When you add a file, the app records a SHA-256 fingerprint of it. The packet lists each fingerprint next to a fresh one taken at export, so you can see whether the file is unchanged. It does not prove who made the call, when it happened or whether a court will accept the file." },
    ],
  },
  {
    group: "Reporting and the packet",
    items: [
      { q: "Does RoboCall Tracker file complaints for me?", a: "No. The Report page prepares a summary and opens the official FTC, FCC and other reporting sites. You review and submit it yourself. Saving a record or downloading a packet does not mean any agency has received it." },
      { q: "Where should I report an unwanted call?", a: "It depends on what happened. The FTC takes unwanted-call reports at DoNotCall.gov and scam reports at ReportFraud.ftc.gov. The FCC, your state attorney general and your carrier may also be right. See [where to report robocalls](/resources/report-robocalls-ftc-fcc-state-carrier)." },
      { q: "How do I record that I made a report?", a: "On the Report page, note where you sent it, the date and any confirmation or ticket number. If there is no number, keep your own dated note." },
      { q: "What is in the evidence packet?", a: "One ZIP file with a summary (PDF and text), a spreadsheet of your calls, a list of your reports, the original files you attached, and a fingerprint list with instructions for checking them. Download one and look it over before you rely on it. A [sample](/resources/sample-robocall-evidence-packet) shows the idea. The packet is part of the paid plan; the call list spreadsheet is free." },
      { q: "Is the packet a legal filing?", a: "No. It is your own organized records. It is not a pleading, an affidavit, a sworn statement or a finding that a law was broken. Ask the lawyer or agency what format they want." },
      { q: "Does the app fill in the FCC form for me?", a: "With the paid plan it can open the FCC form with your call details filled in. Without it, you type the details yourself. Either way you submit the form." },
    ],
  },
  {
    group: "The law and your expectations",
    items: [
      { q: "Is every robocall illegal?", a: "No. It can depend on the type of call, who made it, why, whether you gave consent, any exemptions and your state. A school alert is treated differently from a prerecorded sales pitch. The app's flags are prompts to look closer, not legal findings." },
      { q: "Am I owed money because I logged a call?", a: "No. A record only shows what you entered. Government penalties, private claims and money actually collected are different things, and we can't promise any payment. See [robocall laws by state](/articles/robocall-laws) for the rules in each state." },
      { q: "Does a carrier lookup tell me who called?", a: "Not by itself. It shows information tied to the number, such as the carrier and line type. Caller ID can be faked, so treat a result as a lead. See [what a carrier lookup can tell you](/resources/phone-carrier-lookup). Lookups are part of the paid plan, up to 100 a month." },
    ],
  },
  {
    group: "Help",
    items: [
      { q: "How do I get help with the app?", a: "Use the [contact form](/about) or email support@robocalltracker.com. We reply within 1 business day. Describe what happened and leave out passwords, card, bank and Social Security numbers." },
    ],
  },
];

export const plainText = (a: string) => a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
