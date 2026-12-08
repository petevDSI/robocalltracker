import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { TEST_COPY } from "@/lib/paid";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoboCall Tracker",
  description: "Log unwanted calls, keep the original recordings, and build one packet for a complaint or an attorney.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0d1b45" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Figtree:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        {children}
        <footer className="wrap">
          RoboCall Tracker organizes your records. It is not a law firm, does not give legal advice and does not promise any payment.{" "}
          <Link href="/about">About, pricing and feedback</Link>{TEST_COPY && <> · <Link href="/privacy">Privacy</Link></>}
        </footer>
        <Nav />
      </body>
    </html>
  );
}
