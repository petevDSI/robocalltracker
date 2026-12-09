"use client";
import { Analytics } from "@vercel/analytics/next";
import { TEST_COPY } from "@/lib/paid";
import { scrubUrl } from "@/lib/track";

/** Page views for public pages and app screens. Off on the test copy. Addresses are scrubbed of call IDs first. */
export default function PageViews() {
  if (TEST_COPY) return null;
  return <Analytics beforeSend={(event) => ({ ...event, url: scrubUrl(event.url) })} />;
}
