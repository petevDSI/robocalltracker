import type { Metadata } from "next";
import Link from "next/link";
import { Art, Cta, JsonLd, Shell } from "@/components/Article";
import StopTimelineTool from "@/components/StopTimelineTool";
import { PUBLISHED, SITE } from "@/lib/articles";

const path = "/tools/stop-request-timeline";
const title = "Free Stop Request Timeline: Count the Days Before Each Later Call";
const description = "Enter the date you asked a caller to stop and the calls that came after. See each call on a timeline with days elapsed, then copy it as text. Runs in your browser. Nothing is sent.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "RoboCall Tracker", type: "website", images: [{ url: "/art/articles/tool-stop-request-timeline-share.png", width: 1200, height: 630, alt: "A phone with a stop hand on a message, followed by later calls on a dated timeline." }] },
};

export default function Page() {
  const org = { "@type": "Organization", name: "RoboCall Tracker", url: SITE };
  return (
    <Shell
      trail={[["Home", "/"], ["Resources", "/resources"], [title, path]]}
      kicker="Free tool"
      title="Stop Request Timeline"
      lead="If calls keep coming after you asked the caller to stop, the order and spacing of dates is the first thing a reviewer looks for. Enter the request and each later call to see how many days passed."
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url: SITE + path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: org, dateModified: PUBLISHED }} />
      <Art file="tool-stop-request-timeline.webp" alt="A phone with a stop hand on a message, followed by later calls on a dated timeline." />
      <StopTimelineTool />
      <article className="art-prose">
        <h2>What does this tool count?</h2>
        <p>It counts calendar days from the date of your stop request to the date of each later call, and the weekdays (Monday to Friday) in that span. The request date is day 0, so a call on the next day is 1 day later. Holidays are not removed from the weekday count, so check the exact days yourself if a holiday falls in the span.</p>
        <h2>Does a later call mean a rule was broken?</h2>
        <p>No. This tool does not decide that. Callers may be given a set number of days to honor a request, the number depends on the rule and the kind of call, and some calls are not covered at all. A later call can also come from a different source than the one you asked, because displayed numbers can be spoofed. Treat the result as a list of dates, and ask a lawyer how the rules apply to your calls. Read more in <Link href="/resources/calls-after-stop-request">what to save when calls continue after a stop request</Link>.</p>
        <h2>What if I only remember the date?</h2>
        <p>Choose &quot;My memory&quot; as the source. The copied text says the date came from memory, so nobody reads it as a record. Do not backdate a note or invent a recording. If you are unsure of the exact day, use the day you believe is closest, and say in your notes that it is an estimate.</p>
        <h2>Which date should I use for each call?</h2>
        <p>Use the day you received the call in your own time zone. A voicemail or server timestamp may be in UTC and can land on the next calendar day, so <Link href="/tools/call-time-converter">convert it first</Link>. If a call and the request were on the same day, add the times so the tool can tell which came first.</p>
        <h2>Is my information sent anywhere?</h2>
        <p>No. The math runs in your browser and disappears when you close the page. To keep dated records with voicemails and screenshots, <Link href="/add">add the call</Link>. RoboCall Tracker also shows days elapsed since a stop request in your reports.</p>
        <p>General information, not legal advice. Related: <Link href="/resources/robocall-evidence-checklist">robocall evidence checklist</Link>, <Link href="/tools/complaint-summary">complaint summary generator</Link>, <Link href="/tools/call-time-converter">call time converter</Link>.</p>
      </article>
      <Cta />
    </Shell>
  );
}
