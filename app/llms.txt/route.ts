import { GUIDES, guidePath } from "@/lib/guides";
import { PUBLISHED, SITE, STATES, path, summary } from "@/lib/articles";
import { NOT_LEGAL } from "@/lib/notice";
import { PRICE } from "@/lib/paid";

export const dynamic = "force-static";

export function GET() {
  const text = `# RoboCall Tracker

> A web app for people in the U.S. to log unwanted sales calls and robocalls, keep the voicemails and screenshots, and prepare reports. ${NOT_LEGAL}

- [Start logging calls](${SITE}/calls): free, no account or card.
- [Paid plan](${SITE}/subscribe): transcripts, screenshot reading, carrier lookups, filled-in FCC form and evidence packet. ${PRICE}

- [FAQ](${SITE}/faq): price, privacy, where records are kept, the evidence packet and reporting.

## Free tools

- [SHA-256 file fingerprint checker](${SITE}/tools/file-fingerprint-checker): works out a file's fingerprint in your browser. Nothing is uploaded.
- [Complaint summary generator](${SITE}/tools/complaint-summary): turns your notes about a call into a plain summary. Nothing is sent.
- [Call time converter](${SITE}/tools/call-time-converter): converts a call time to your time zone and shows whether it fell outside 8 AM to 9 PM. Nothing is sent.
- [Stop request timeline](${SITE}/tools/stop-request-timeline): counts the days between a stop request and each later call and copies the timeline as text. Nothing is sent.

## How-to guides

- [All guides](${SITE}/resources)
${GUIDES.map((g) => `- [${g.title}](${SITE}${guidePath(g)}): ${g.description}`).join("\n")}

## Robocall laws by state (sources checked ${PUBLISHED})

- [All 50 states compared](${SITE}/articles/robocall-laws)
${STATES.map((s) => `- [${s.name}](${SITE}${path(s)}): ${summary(s)}`).join("\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
