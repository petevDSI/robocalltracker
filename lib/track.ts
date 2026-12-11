import { track as send } from "@vercel/analytics";

/**
 * The only things ever sent to analytics. Names and coarse yes/no or fixed-choice values, never a phone number,
 * call, file, note or ID. Vercel's Pro plan allows 2 properties per event.
 */
export type Events = {
  start_from_content: { where: "slim" | "full" };
  call_saved: { first: boolean; file: boolean };
  trial_started: Record<string, never>;
  export_downloaded: { kind: "backup" | "packet" | "list" };
  filing_logged: { to: "FTC DoNotCall.gov" | "FTC ReportFraud" | "FCC" | "State Attorney General" | "Carrier abuse report" | "other" };
  checkout_started: { plan: "month" | "year" };
};

const DESTINATIONS = ["FTC DoNotCall.gov", "FTC ReportFraud", "FCC", "State Attorney General", "Carrier abuse report"] as const;
export const destination = (where: string): Events["filing_logged"]["to"] => DESTINATIONS.find((d) => d === where) ?? "other";

/** Fire and forget: analytics must never affect saving a call, a download or a purchase. */
export function track<K extends keyof Events>(name: K, props: Events[K]) {
  try {
    send(name, props);
  } catch {}
}

/** Page addresses sent to analytics: no query string or fragment, and no per-call ID (a call's address is /call/<id>, and Report uses ?call=<id>). */
export function scrubUrl(url: string): string {
  try {
    const u = new URL(url);
    u.search = "";
    u.hash = "";
    u.pathname = u.pathname.replace(/^\/call\/[^/]+/, "/call/id");
    return u.toString();
  } catch {
    return url.split(/[?#]/)[0];
  }
}
