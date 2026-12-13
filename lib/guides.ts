import data from "../content/guides.json";

export type Guide = { slug: string; title: string; seo_title: string; description: string; lead: string; html: string; checked: string };
export const GUIDES = data as Guide[];
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const guidePath = (g: { slug: string }) => `/resources/${g.slug}`;

/** Hub order and headings. */
export const GROUPS: [string, string[]][] = [
  ["Save the evidence", ["robocall-evidence-checklist", "save-iphone-voicemail", "save-android-voicemail", "spam-call-screenshots", "calls-after-stop-request", "how-to-block-spam-calls-iphone", "back-up-records-before-clearing-browser-data"]],
  ["Understand the information", ["how-did-they-get-my-number", "unknown-caller-vs-no-caller-id", "potential-spam-call-label", "caller-id-spoofing", "phone-carrier-lookup", "is-this-number-a-scam", "do-not-call-registry-guide"]],
  ["Compare robocall trackers", ["best-free-robocall-tracker"]],
  ["Prepare your next step", ["can-you-sue-for-spam-calls", "sue-telemarketer-for-harassment", "report-robocalls-ftc-fcc-state-carrier", "sample-robocall-evidence-packet", "robocall-lawyer-consultation"]],
];

/** Short vertical how-to videos in public/videos (mp4 plus a webp poster of the same name). */
export const VIDEOS: Record<string, string> = {
  "save-iphone-voicemail": "save-a-voicemail",
  "save-android-voicemail": "save-a-voicemail",
  "spam-call-screenshots": "screenshot-after-spam-call",
  "caller-id-spoofing": "caller-id-and-callback",
};
