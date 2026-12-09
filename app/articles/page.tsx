import type { Metadata } from "next";
import Link from "next/link";
import { Cta, Shell } from "@/components/Article";

const title = "Robocall articles and state law guides";
const description = "Plain-English guides to robocall laws in all 50 states: penalties, what to record for each call, and where to report it.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: "/articles" },
  openGraph: { title, description, url: "/articles", siteName: "RoboCall Tracker", type: "website", images: ["/share-card.png"] },
};

const FEATURED = [
  ["north-carolina", "North Carolina", "The new $10,000 claim for knowingly faked caller ID on sales calls."],
  ["texas", "Texas", "Keep the opt-in in its full context."],
  ["florida", "Florida", "Why the STOP reply matters for text claims."],
  ["california", "California", "Permission a caller can actually produce."],
  ["new-york", "New York", "State fines and your own claim are separate."],
  ["pennsylvania", "Pennsylvania", "The 2026 changes to days and hours."],
];

export default function Articles() {
  return (
    <Shell
      trail={[["Home", "/"], ["Articles", "/articles"]]}
      kicker="Articles"
      title="Know the rules. Keep the proof."
      lead={description}
      aside={<div className="art-brackets"><img src="/art/call-caught.webp" alt="A ringing phone with its voicemail, date and screenshot filed into a folder" width={860} height={860} /></div>}
    >
      <Link className="art-feature" href="/articles/robocall-laws">
        <h2>Robocall laws by state</h2>
        <p>All 50 states: penalties, consumer remedies, records to keep and official reporting links.</p>
        <span>Find your state →</span>
      </Link>
      <h2>Start here</h2>
      <div className="art-cards">
        {FEATURED.map(([slug, name, text]) => (
          <Link key={slug} href={`/articles/robocall-laws/${slug}`}><b>{name} robocall laws</b><span>{text}</span></Link>
        ))}
      </div>
      <Link className="art-feature" href="/resources">
        <h2>How-to guides</h2>
        <p>Save a voicemail, choose useful screenshots, pick where to report and get ready for a lawyer.</p>
        <span>Browse the guides →</span>
      </Link>
      <Cta />
    </Shell>
  );
}
