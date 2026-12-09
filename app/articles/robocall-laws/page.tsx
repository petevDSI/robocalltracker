import type { Metadata } from "next";
import Link from "next/link";
import { Cta, JsonLd, Shell } from "@/components/Article";
import { PUBLISHED, SITE, STATES, day, path } from "@/lib/articles";
import StateFilter from "./StateFilter";

const title = "Robocall Laws by State: Penalties in All 50 States (2026)";
const description = "Compare robocall and telemarketing penalties in all 50 states, see who receives the money, and learn what to record before you report a call.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: "/articles/robocall-laws" },
  openGraph: { title, description, url: "/articles/robocall-laws", siteName: "RoboCall Tracker", type: "article", images: ["/share-card.png"] },
};

const FAQ = [
  ["How much can I get for a robocall?", "Under federal law, a qualifying prerecorded or autodialed call can support $500 or your actual loss, whichever is greater, and a court may award up to three times that for a knowing or willful violation. State amounts differ. Not every unwanted call qualifies and collecting is not guaranteed."],
  ["Does a government fine go to the person who was called?", "Generally no. A civil penalty is paid to the government. Money for you usually needs your own claim or a case that includes you."],
  ["What should I save after a robocall?", "The original voicemail, the date and time, the number shown, any different callback number, the business the caller claimed to be, your Do Not Call registration and any request to stop."],
  ["Where do I report a robocall?", "To the FTC at DoNotCall.gov, to the FCC, and to your state attorney general or utility commission. A report is not a lawsuit."],
];

export default function Laws() {
  return (
    <Shell
      trail={[["Home", "/"], ["Articles", "/articles"], ["Robocall laws by state", "/articles/robocall-laws"]]}
      kicker={`50-state guide · Sources checked ${day(PUBLISHED)}`}
      title="Robocall laws by state"
      lead="Federal law applies everywhere, and your state can add its own rules. Find your state to see the penalties, who they are paid to and what to write down."
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Robocall laws by state", itemListElement: STATES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: `${s.name} robocall laws`, url: SITE + path(s) })) }} />
      <div className="art-answer">
        <h2>The short answer</h2>
        <p>For a qualifying illegal robocall, federal law allows <b>$500 or your actual loss per call</b>, and a court may award <b>up to three times that</b> if the violation was knowing or willful. Many states add their own fines or claims. See <a href="https://www.law.cornell.edu/uscode/text/47/227">47 U.S.C. 227</a>.</p>
      </div>
      <Cta compact />
      <StateFilter />
      <table className="art-table">
        <thead><tr><th>State</th><th>Main penalty or remedy</th><th>Also</th></tr></thead>
        <tbody>
          {STATES.map((s) => (
            <tr key={s.slug} data-state={s.name.toLowerCase()}>
              <th scope="row"><Link href={path(s)}>{s.name}</Link></th>
              {s.rows.slice(0, 2).map((r) => <td key={r.route}><b>{r.amount}</b><span>{r.route}</span></td>)}
              {s.rows.length < 2 && <td />}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="art-note">Maximums and fixed amounts have conditions. Open a state for them and for the sources.</p>
      <h2>Common questions</h2>
      {FAQ.map(([q, a]) => <section key={q}><h3>{q}</h3><p>{a}</p></section>)}
      <Cta />
    </Shell>
  );
}
