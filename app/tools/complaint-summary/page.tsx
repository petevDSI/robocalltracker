import type { Metadata } from "next";
import Link from "next/link";
import { Art, Cta, JsonLd, Shell } from "@/components/Article";
import ComplaintTool from "@/components/ComplaintTool";
import { PUBLISHED, SITE } from "@/lib/articles";

const path = "/tools/complaint-summary";
const title = "Free Robocall Complaint Summary Generator";
const description = "Turn your notes about an unwanted call into a plain summary you can paste into a report. Unknown details stay unknown. Nothing is sent anywhere.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "RoboCall Tracker", type: "website", images: [{ url: "/art/articles/tool-complaint-summary-share.png", width: 1200, height: 630, alt: "Messy notes become an orderly form of blank rows, with a question-mark chip preserving one unknown detail." }] },
};

export default function Page() {
  const org = { "@type": "Organization", name: "RoboCall Tracker", url: SITE };
  return (
    <Shell
      trail={[["Home", "/"], ["Resources", "/resources"], [title, path]]}
      kicker="Free tool"
      title={title}
      lead="Fill in what you know about one call. You get a plain-text summary to paste into a report form. Anything you leave blank says unknown. The tool writes it down and does not decide anything."
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url: SITE + path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: org, dateModified: PUBLISHED }} />
      <Art file="tool-complaint-summary.webp" alt="Messy notes become an orderly form of blank rows, with a question-mark chip preserving one unknown detail." />
      <ComplaintTool />
      <article className="art-prose">
        <h2>Where do I use the summary?</h2>
        <p>Paste it into the report form at <a href="https://www.donotcall.gov/report.html" rel="noopener" target="_blank">DoNotCall.gov</a>, the <a href="https://consumercomplaints.fcc.gov/hc/en-us/requests/new?ticket_form_id=39744" rel="noopener" target="_blank">FCC complaint form</a>, or a message to your state attorney general. The <a href="https://consumer.ftc.gov/articles/national-do-not-call-registry-faqs#report" rel="noopener" target="_blank">FTC asks</a> for the receiving number, displayed number, callback number, and date and time when you have them. This tool does not submit anything for you.</p>
        <h2>What does this tool not do?</h2>
        <p>It does not identify who called, look up a number, or say whether a law was broken. The displayed number can be faked, so the summary labels it &quot;displayed.&quot; Reporting does not promise any result. See <Link href="/resources/caller-id-spoofing">caller ID spoofing</Link> and <Link href="/resources/report-robocalls-ftc-fcc-state-carrier">where to report</Link>.</p>
        <h2>Is my information sent anywhere?</h2>
        <p>No. The summary is built in your browser and disappears when you close the page. Copy it before you leave. To keep dated records with voicemails and screenshots, <Link href="/add">add the call</Link>.</p>
        <p>General information, not legal advice. Related: <Link href="/resources/robocall-evidence-checklist">robocall evidence checklist</Link>.</p>
      </article>
      <Cta />
    </Shell>
  );
}
