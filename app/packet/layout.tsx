import type { Metadata } from "next";

// Personal workspace page: keep it out of search results. Crawlers must still be able to read this tag, so robots.txt does not block it.
export const metadata: Metadata = { title: "Evidence packet · RoboCall Tracker", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
