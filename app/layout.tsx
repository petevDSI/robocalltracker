import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { NOT_LEGAL } from "@/lib/notice";
import Nav from "@/components/Nav";
import ShareWorker from "@/components/ShareWorker";
import PageViews from "@/components/Analytics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://robocalltracker.com"),
  title: "RoboCall Tracker",
  description: "Log unwanted calls, keep the original recordings, and build one packet for a complaint or an attorney.",
  openGraph: { siteName: "RoboCall Tracker", type: "website", images: [{ url: "/share-card.png", width: 1200, height: 630, alt: "Track robocalls. Report them." }] },
  twitter: { card: "summary_large_image" },
  other: { verification: "a2b19c22ebedefa111c36044765f0557" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0d1b45" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Figtree:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        {children}
        <footer className="wrap">
          RoboCall Tracker organizes your records. {NOT_LEGAL} We do not promise any payment.{" "}
          <Link href="/about">Contact and press</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms of Service</Link>
        </footer>
        <Nav />
        <PageViews />
        <ShareWorker />
      </body>
    </html>
  );
}
