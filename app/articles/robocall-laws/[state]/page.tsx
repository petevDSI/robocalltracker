import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Art, Cta, JsonLd, Shell } from "@/components/Article";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PUBLISHED, SITE, STATES, day, guide, nearby, path, questions, summary } from "@/lib/articles";

export const dynamicParams = false;
export const generateStaticParams = () => STATES.map((s) => ({ state: s.slug }));

type Props = { params: Promise<{ state: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = guide((await params).state);
  if (!s) return {};
  const title = `${s.name} Robocall Laws and Penalties (2026)`;
  const description = summary(s);
  return {
    title: `${title} · RoboCall Tracker`,
    description,
    alternates: { canonical: path(s) },
    openGraph: { title, description, url: path(s), siteName: "RoboCall Tracker", type: "article", publishedTime: PUBLISHED, modifiedTime: s.checked },
  };
}

const Ref = ({ n }: { n: number }) => <a href={`#source-${n}`}>[{n}]</a>;

export default async function StatePage({ params }: Props) {
  const s = guide((await params).state);
  if (!s) notFound();
  const faq = questions(s);
  // A state shows a picture once public/art/articles/<state>.webp exists.
  const picture = `${s.slug}.webp`;
  const hasPicture = existsSync(join(process.cwd(), "public/art/articles", picture));
  const org = { "@type": "Organization", name: "RoboCall Tracker", url: SITE };
  return (
    <Shell
      trail={[["Home", "/"], ["Articles", "/articles"], ["State laws", "/articles/robocall-laws"], [s.name, path(s)]]}
      kicker={`${s.name} · Sources checked ${day(s.checked)}`}
      title={s.title}
      lead={s.intro}
    >
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Article", headline: s.title, description: summary(s),
        datePublished: PUBLISHED, dateModified: s.checked, author: org, publisher: org, mainEntityOfPage: SITE + path(s),
        about: { "@type": "State", name: s.name }, ...(hasPicture ? { image: `${SITE}/art/articles/${picture}` } : {}), citation: s.sources.map((x) => x.url),
      }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <Art file={picture} alt={`Keeping a record of an unwanted call in ${s.name}`} />

      <div className="art-answer">
        <h2>{s.name} penalties at a glance</h2>
        <ul>{s.rows.map((r) => <li key={r.route}><b>{r.amount}</b> <span>{r.route}</span></li>)}</ul>
        <p>Federal law can apply too: $500 or actual loss for a qualifying robocall, up to three times that if knowing or willful.</p>
      </div>
      <Cta state={s.name} compact />

      <figure className="art-graphic">
        <h2>{s.graphic.title}</h2>
        <ol>{s.graphic.items.map((x) => <li key={x}>{x}</li>)}</ol>
        <figcaption>{s.graphic.note}</figcaption>
      </figure>

      <h2>Penalties and consumer remedies</h2>
      <table className="art-table">
        <thead><tr><th>Legal route</th><th>Amount or consequence</th><th>Conditions and who receives it</th></tr></thead>
        <tbody>
          {s.rows.map((r) => (
            <tr key={r.route}>
              <th scope="row">{r.route}</th>
              <td><b>{r.amount}</b></td>
              <td>{r.conditions} {r.refs.map((n) => <Ref key={n} n={n} />)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {s.sections.map((x, i) => (
        <section key={x.h}>
          <h2>{x.h}</h2>
          <div dangerouslySetInnerHTML={{ __html: x.html }} />
          {i === 0 && s.quote && (
            <blockquote><p>“{s.quote.text}”</p><footer>{s.quote.by} <Ref n={s.quote.ref} /></footer></blockquote>
          )}
        </section>
      ))}

      <Cta state={s.name} />

      <h2>{s.name} robocall questions</h2>
      {faq.slice(0, -1).map((f) => <section key={f.q}><h3>{f.q}</h3><p>{f.a}</p></section>)}
      <section>
        <h3>{faq[faq.length - 1].q}</h3>
        <div dangerouslySetInnerHTML={{ __html: s.report }} />
      </section>

      <h2>Sources</h2>
      <ol className="art-sources">
        {s.sources.map((x, i) => <li key={x.url + i} id={`source-${i + 1}`}><a href={x.url} rel="noopener" target="_blank">{x.title}</a><small>{x.note}</small></li>)}
      </ol>
      <p className="art-note">Coverage, consent, exemptions, proof and court findings affect what applies. A logged call is not a proven violation.</p>

      <h2>Nearby states</h2>
      <div className="art-chips">
        {nearby(s).map((n) => <Link key={n.slug} href={path(n)}>{n.name}</Link>)}
        <Link href="/articles/robocall-laws">All 50 states</Link>
      </div>
    </Shell>
  );
}
