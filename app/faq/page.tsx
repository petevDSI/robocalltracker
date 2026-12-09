import type { Metadata } from "next";
import Link from "next/link";
import { Cta, JsonLd, Shell } from "@/components/Article";
import { FAQ, FAQ_CHECKED, plainText } from "@/lib/faq";
import { SITE, day } from "@/lib/articles";

const title = "RoboCall Tracker FAQ: Price, Privacy, Evidence and Reports";
const description = "Answers about free call logging, the paid plan, where your records are kept, voicemail files, the evidence packet and reporting unwanted calls.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: "/faq" },
  openGraph: { title, description, url: "/faq", siteName: "RoboCall Tracker", type: "website", images: ["/share-card.png"] },
};

function Answer({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <p>
      {parts.map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : p;
      })}
    </p>
  );
}

export default function Faq() {
  const items = FAQ.flatMap((g) => g.items);
  return (
    <Shell
      trail={[["Home", "/"], ["FAQ", "/faq"]]}
      kicker={`Product details checked ${day(FAQ_CHECKED)}`}
      title="Frequently asked questions"
      lead="RoboCall Tracker helps people in the U.S. organize unwanted-call records, keep the voicemails and screenshots, and prepare a report or a packet for a lawyer. It does not block calls, decide whether a law was broken or promise any payment."
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", url: `${SITE}/faq`, mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plainText(f.a) } })) }} />
      {FAQ.map((g) => (
        <section key={g.group}>
          <h2>{g.group}</h2>
          {g.items.map((f) => (
            <div key={f.q}>
              <h3>{f.q}</h3>
              <Answer text={f.a} />
            </div>
          ))}
        </section>
      ))}
      <Cta />
    </Shell>
  );
}
