import data from "../content/guides.json";

export type Guide = { slug: string; title: string; seo_title: string; description: string; lead: string; html: string; checked: string };
export const GUIDES = data as Guide[];
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const guidePath = (g: { slug: string }) => `/resources/${g.slug}`;

/** Hub order and headings. */
export const GROUPS: [string, string[]][] = [
  ["Save the evidence", ["robocall-evidence-checklist", "save-iphone-voicemail", "save-android-voicemail", "spam-call-screenshots", "calls-after-stop-request"]],
  ["Understand the information", ["caller-id-spoofing", "phone-carrier-lookup", "do-not-call-registry-guide"]],
  ["Choose a tool", ["best-free-robocall-tracker"]],
  ["Prepare your next step", ["can-you-sue-for-spam-calls", "report-robocalls-ftc-fcc-state-carrier", "sample-robocall-evidence-packet", "robocall-lawyer-consultation"]],
];
