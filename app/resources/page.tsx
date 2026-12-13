import type { Metadata } from "next";
import Link from "next/link";
import { Art, Cta, Shell } from "@/components/Article";
import { GROUPS, guideBySlug, guidePath } from "@/lib/guides";

const title = "Robocall Resources: Save Evidence and Prepare Reports";
const description = "Practical guides to saving voicemails, documenting unwanted calls, choosing reporting destinations and preparing a packet for review.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: "/resources" },
  openGraph: { title, description, url: "/resources", siteName: "RoboCall Tracker", type: "website", images: ["/share-card.png"] },
};

export default function Resources() {
  return (
    <Shell
      trail={[["Home", "/"], ["Resources", "/resources"]]}
      kicker="Guides"
      title="Unwanted call resources"
      lead="Start with the call you have. These guides help you save the details, understand the limits of caller information and prepare a record another person can review."
    >
      <Art file="resources-hub.webp" alt="Guides for saving and reporting unwanted calls" />
      {GROUPS.map(([heading, slugs]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <div className="art-cards">
            {slugs.map((s) => {
              const g = guideBySlug(s)!;
              return <Link key={s} href={guidePath(g)}><b>{g.title}</b><span>{g.description}</span></Link>;
            })}
          </div>
        </section>
      ))}
      <section>
        <h2>Free tools</h2>
        <div className="art-cards">
          <Link href="/tools/file-fingerprint-checker"><b>SHA-256 file fingerprint checker</b><span>Check that a voicemail or screenshot is unchanged. Nothing is uploaded.</span></Link>
          <Link href="/tools/complaint-summary"><b>Complaint summary generator</b><span>Turn your notes about a call into a plain summary to paste into a report.</span></Link>
          <Link href="/tools/call-time-converter"><b>Call time converter</b><span>Convert a call time to your time zone and check it against 8 AM to 9 PM.</span></Link>
          <Link href="/tools/stop-request-timeline"><b>Stop request timeline</b><span>Count the days between a stop request and each later call, then copy the timeline.</span></Link>
        </div>
      </section>
      <section>
        <h2>Know your state&apos;s rules</h2>
        <Link className="art-feature" href="/articles/robocall-laws"><h2>Robocall laws by state</h2><p>Penalties, records to keep and where to report, for all 50 states.</p><span>Find your state →</span></Link>
      </section>
      <Cta />
    </Shell>
  );
}
