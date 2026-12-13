import type { Metadata } from "next";
import Link from "next/link";
import { Art, Cta, JsonLd, Shell } from "@/components/Article";
import CallTimeTool from "@/components/CallTimeTool";
import { PUBLISHED, SITE } from "@/lib/articles";

const path = "/tools/call-time-converter";
const title = "Free Call Time Converter: Was the Call Before 8 AM or After 9 PM?";
const description = "Convert a call time from UTC or another time zone to your local time and see whether it fell outside 8 AM to 9 PM. Runs in your browser. Nothing is sent.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "RoboCall Tracker", type: "website", images: [{ url: "/art/articles/tool-call-time-converter-share.png", width: 1200, height: 630, alt: "A 24-hour dial with a sky-blue daytime scene and a navy night scene; an orange hand and a dashed arrow from a phone point to a night call." }] },
};

export default function Page() {
  const org = { "@type": "Organization", name: "RoboCall Tracker", url: SITE };
  return (
    <Shell
      trail={[["Home", "/"], ["Resources", "/resources"], [title, path]]}
      kicker="Free tool"
      title="Call Time Converter"
      lead="Voicemail and server timestamps are often in UTC. Enter the time on the record and where you were when the call came in. The tool shows your local time and whether it fell outside 8 AM to 9 PM."
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url: SITE + path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: org, dateModified: PUBLISHED }} />
      <Art file="tool-call-time-converter.webp" alt="A 24-hour dial with a sky-blue daytime scene and a navy night scene; an orange hand and a dashed arrow from a phone point to a night call." />
      <CallTimeTool />
      <article className="art-prose">
        <h2>Why does the time of a call matter?</h2>
        <p>Federal telemarketing rules say a telephone solicitation to a residential subscriber may not be made before 8 a.m. or after 9 p.m., local time at the called party&apos;s location. See <a href="https://www.law.cornell.edu/cfr/text/47/64.1200" rel="noopener" target="_blank">47 CFR 64.1200(c)(1)</a>. The same rule says its time limits also apply to telephone solicitations to wireless numbers. The rule covers telephone solicitations only, and the definition leaves out some calls, such as calls made with your permission, calls from a company you have a business relationship with, and calls for tax-exempt nonprofits.</p>
        <h2>What does the result mean?</h2>
        <p>&quot;Outside 8:00 AM to 9:00 PM&quot; is a note about the clock, not a finding that a law was broken. Whether the rule applied depends on what kind of call it was, which this tool cannot tell. A call at exactly 8:00 AM or 9:00 PM counts as inside the window. Use the result as one detail in your record, and ask a lawyer how it fits your situation.</p>
        <h2>Which time zone should I choose?</h2>
        <p>Use the zone where you were when the call came in, because the rule looks at the called party&apos;s location. A number&apos;s area code does not show where you were. If you were traveling, choose the zone of the place you were in. If the voicemail app or a download shows a time with no zone, check how your phone labels it before you rely on it.</p>
        <h2>Is my information sent anywhere?</h2>
        <p>No. The math runs in your browser and disappears when you close the page. To keep dated records with voicemails and screenshots, <Link href="/add">add the call</Link>. RoboCall Tracker flags calls outside 8 AM to 9 PM in your reports.</p>
        <p>General information, not legal advice. Related: <Link href="/resources/robocall-evidence-checklist">robocall evidence checklist</Link>, <Link href="/resources/calls-after-stop-request">calls after a stop request</Link>, <Link href="/tools/complaint-summary">complaint summary generator</Link>.</p>
      </article>
      <Cta />
    </Shell>
  );
}
