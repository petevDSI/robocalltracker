import { existsSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import Logo from "@/components/Logo";
import TrackLink from "@/components/TrackLink";
import { NOT_LEGAL } from "@/lib/notice";
import { PAID_FEATURES, PRICE } from "@/lib/paid";
import { SITE } from "@/lib/articles";
import "@/app/articles/articles.css";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const crumbs = (trail: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })),
});

/** Shows a picture from public/art/articles once that file has been added. */
export function Art({ file, alt, className = "art-pic" }: { file: string; alt: string; className?: string }) {
  if (!existsSync(join(process.cwd(), "public/art/articles", file))) return null;
  return <img className={className} src={`/art/articles/${file}`} alt={alt} width={1600} height={900} />;
}

export function Shell({ trail, title, lead, kicker, aside, children }: {
  trail: [string, string][]; title: string; lead: string; kicker: string; aside?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="art">
      <JsonLd data={crumbs(trail)} />
      <div className="art-hero">
        <header className="art-in art-bar">
          <Link href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
          <div>
            <Link className="hide" href="/articles">Articles</Link>
            <Link href="/articles/robocall-laws">State laws</Link>
            <Link className="open" href="/calls">Start free</Link>
          </div>
        </header>
        <div className={`art-in art-head${aside ? " split" : ""}`}>
          <div>
            <div className="crumbs" role="navigation" aria-label="Breadcrumb">
              {trail.map(([name, url], i) => (i < trail.length - 1 ? <Link key={url} href={url}>{name}</Link> : <span key={url} aria-current="page">{name}</span>))}
            </div>
            <p className="kicker">{kicker}</p>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
          </div>
          {aside}
        </div>
      </div>
      <main id="content" tabIndex={-1} className="art-in">{children}</main>
      <footer className="art-in art-foot">
        <Logo />
        <p>
          General information, not legal advice. {NOT_LEGAL} We do not promise any payment.{" "}
          <Link href="/about">Contact and press</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms of Service</Link>
        </p>
      </footer>
    </div>
  );
}

export function Cta({ state, compact = false }: { state?: string; compact?: boolean }) {
  const where = state ? ` in ${state}` : "";
  if (compact)
    return (
      <aside className="cta-slim">
        <p><b>Got one of these calls{where}?</b> Save it while you still have the voicemail.</p>
        <TrackLink where="slim" className="art-btn" href="/calls">Start tracking free</TrackLink>
      </aside>
    );
  return (
    <aside className="cta-full">
      <h2>Turn that call{where} into a record you can use</h2>
      <p>Log each call with its voicemail and screenshot. Logging is free and needs no account or card.</p>
      <p><b>The paid plan adds:</b></p>
      <ul>{PAID_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
      <div className="cta-buttons">
        <Link className="art-btn" href="/subscribe">Get the paid plan</Link>
        <TrackLink where="full" className="art-ghost" href="/calls">Start tracking free</TrackLink>
      </div>
      <small>{PRICE} We can&apos;t promise any payment from a call.</small>
    </aside>
  );
}
