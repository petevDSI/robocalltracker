import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Art, Cta, JsonLd, Shell } from "@/components/Article";
import { PUBLISHED, SITE, day } from "@/lib/articles";
import { GUIDES, VIDEOS, guideBySlug, guidePath } from "@/lib/guides";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return {
    title: `${g.seo_title} · RoboCall Tracker`,
    description: g.description,
    alternates: { canonical: guidePath(g) },
    openGraph: { title: g.seo_title, description: g.description, url: guidePath(g), siteName: "RoboCall Tracker", type: "article", publishedTime: PUBLISHED, modifiedTime: g.checked, images: ["/share-card.png"] },
  };
}

export default async function Guide({ params }: Props) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const org = { "@type": "Organization", name: "RoboCall Tracker", url: SITE };
  const more = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 4);
  return (
    <Shell
      trail={[["Home", "/"], ["Resources", "/resources"], [g.title, guidePath(g)]]}
      kicker={`Guide · Sources checked ${day(g.checked)}`}
      title={g.title}
      lead={g.lead}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, datePublished: PUBLISHED, dateModified: g.checked, author: org, publisher: org, mainEntityOfPage: SITE + guidePath(g) }} />
      <Art file={`${g.slug}.webp`} alt={g.title} />
      {VIDEOS[g.slug] && (
        <video controls playsInline preload="none" poster={`/videos/${VIDEOS[g.slug]}.webp`} src={`/videos/${VIDEOS[g.slug]}.mp4`}
          aria-label={`Video: ${g.title}`} width={720} height={1280} style={{ display: "block", width: "100%", maxWidth: 340, height: "auto", margin: "0 auto 32px", borderRadius: 12 }} />
      )}
      <article className="art-prose" dangerouslySetInnerHTML={{ __html: g.html }} />
      <Cta />
      <h2>More guides</h2>
      <div className="art-chips">
        {more.map((x) => <Link key={x.slug} href={guidePath(x)}>{x.title.length > 48 ? x.seo_title : x.title}</Link>)}
        <Link href="/resources">All guides</Link>
        <Link href="/articles/robocall-laws">State laws</Link>
      </div>
    </Shell>
  );
}
