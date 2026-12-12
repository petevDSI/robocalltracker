import type { Metadata } from "next";
import Link from "next/link";
import { Art, Cta, JsonLd, Shell } from "@/components/Article";
import FingerprintTool from "@/components/FingerprintTool";
import { PUBLISHED, SITE } from "@/lib/articles";

const path = "/tools/file-fingerprint-checker";
const title = "Free SHA-256 File Fingerprint Checker";
const description = "Get the SHA-256 fingerprint of a voicemail, screenshot or other file in your browser, and check that it still matches. Nothing is uploaded.";

export const metadata: Metadata = {
  title: `${title} · RoboCall Tracker`,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "RoboCall Tracker", type: "website", images: [{ url: "/art/articles/tool-file-fingerprint-share.png", width: 1200, height: 630, alt: "A voicemail file card passes through a small funnel to two matching rows of blank code bars, with a checkmark between them." }] },
};

export default function Page() {
  const org = { "@type": "Organization", name: "RoboCall Tracker", url: SITE };
  return (
    <Shell
      trail={[["Home", "/"], ["Resources", "/resources"], [title, path]]}
      kicker="Free tool"
      title={title}
      lead="A SHA-256 fingerprint is a 64-character code worked out from a file's contents. If the file changes by even one byte, the code changes. Use it to show that the copy you hold is the copy you saved."
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: title, description, url: SITE + path, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, author: org, dateModified: PUBLISHED }} />
      <Art file="tool-file-fingerprint.webp" alt="A voicemail file card passes through a small funnel to two matching rows of blank code bars, with a checkmark between them." />
      <FingerprintTool />
      <article className="art-prose">
        <h2>What does a fingerprint show?</h2>
        <p>It shows that two files have the same contents. If you record the fingerprint when you save a voicemail, you can check the file again before you share it and see that it has not changed.</p>
        <p>It does not prove when the call happened or who made it. It says nothing about the caller. It also does not prove the recording is complete. It only describes the file you give it.</p>
        <h2>Does the file leave my device?</h2>
        <p>No. Your browser works out the fingerprint on your device. No file is sent to RoboCall Tracker or anyone else.</p>
        <h2>How do I get the same fingerprint without this page?</h2>
        <p>Two built-in commands give the same result. The code should match this tool&apos;s output exactly.</p>
        <ul>
          <li><strong>Mac:</strong> <code>shasum -a 256 FILE</code></li>
          <li><strong>Windows:</strong> <code>certutil -hashfile FILE SHA256</code></li>
        </ul>
        <h2>Why would a fingerprint not match?</h2>
        <p>Any change to the bytes will do it. Converting a voicemail to another format, trimming it, re-saving a screenshot or opening and saving a document can all change the fingerprint. Editing is not the only cause, and a mismatch does not say who changed the file. Keep the original, as exported, and work on copies.</p>
        <p>RoboCall Tracker records a fingerprint when you add a file to a call and re-checks it when you export a packet. See the <Link href="/packet">evidence packet</Link> and the <Link href="/resources/sample-robocall-evidence-packet">sample packet guide</Link>. Related: <Link href="/resources/robocall-evidence-checklist">robocall evidence checklist</Link>, <Link href="/resources/save-iphone-voicemail">save an iPhone voicemail</Link>.</p>
      </article>
      <Cta />
    </Shell>
  );
}
