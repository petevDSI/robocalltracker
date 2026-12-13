/**
 * Stop-request timeline: counts the days between a request to stop and each later call.
 * Pure date math on calendar dates (no time zones, nothing sent anywhere). It draws no legal
 * conclusion: callers may have a set number of days to comply, and that depends on the rule
 * and the kind of call, so the tool only reports elapsed time.
 */

export const METHODS = [
  { id: "live", label: "Told a live person on a call" },
  { id: "key", label: "Pressed a key or used an automated option" },
  { id: "text", label: "Replied STOP (or similar) to a text" },
  { id: "written", label: "Wrote or emailed the company" },
  { id: "other", label: "Another way" },
  { id: "unsure", label: "Not sure" },
] as const;

export const SOURCES = [
  { id: "record", label: "A record (call log, message, email, recording)" },
  { id: "memory", label: "My memory" },
] as const;

export type StopInput = { date: string; time: string; method: string; source: string };
export type CallInput = { date: string; time: string };

export type Entry = {
  kind: "call";
  date: string;
  time: string;
  /** Calendar days after the stop request date. Negative if before it. */
  days: number;
  /** Monday-to-Friday days after the request date up to and including the call date. Federal holidays are not removed. */
  businessDays: number;
  position: "before" | "same-day-earlier" | "same-day-unknown" | "after";
};

export type TimelineResult =
  | { ok: false; reason: string }
  | {
      ok: true;
      stop: { date: string; time: string; methodLabel: string; fromMemory: boolean };
      after: Entry[];
      before: Entry[];
      summary: { callsAfter: number; first: Entry | null; last: Entry | null; sameDayUnknown: number };
      text: string;
    };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const DAY = 86_400_000;

const utc = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, day);
  const back = new Date(ms);
  // Reject dates like 2026-02-31 that roll over.
  return back.getUTCFullYear() === y && back.getUTCMonth() === m - 1 && back.getUTCDate() === day ? ms : null;
};

export const validDate = (d: string) => DATE.test(d) && utc(d) !== null;
export const validTime = (t: string) => TIME.test(t) && Number(t.slice(0, 2)) < 24 && Number(t.slice(3)) < 60;

/** Whole calendar days from a to b (b minus a). */
export function daysBetween(a: string, b: string): number {
  return Math.round(((utc(b) as number) - (utc(a) as number)) / DAY);
}

/**
 * Weekdays (Mon to Fri) after `from` up to and including `to`. The request date itself is day 0.
 * Returns a negative count when `to` is before `from`. Holidays are not removed.
 */
export function businessDaysBetween(from: string, to: string): number {
  const span = daysBetween(from, to);
  if (span === 0) return 0;
  const sign = span < 0 ? -1 : 1;
  const start = utc(sign > 0 ? from : to) as number;
  let n = 0;
  for (let i = 1; i <= Math.abs(span); i++) {
    const dow = new Date(start + i * DAY).getUTCDay();
    if (dow !== 0 && dow !== 6) n++;
  }
  return sign * n;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Wed, Dec 2, 2026" */
export function longDate(d: string): string {
  const ms = utc(d) as number;
  const x = new Date(ms);
  return `${WEEKDAYS[x.getUTCDay()]}, ${MONTHS[x.getUTCMonth()]} ${x.getUTCDate()}, ${x.getUTCFullYear()}`;
}

/** "9:42 PM" from "21:42" */
export function clock(t: string): string {
  const h = Number(t.slice(0, 2));
  return `${h % 12 === 0 ? 12 : h % 12}:${t.slice(3)} ${h < 12 ? "AM" : "PM"}`;
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

export function describe(e: Entry): string {
  if (e.position === "before") return `${plural(-e.days, "day")} before the stop request. Not counted as a later call.`;
  if (e.position === "same-day-earlier") return "Same day as the stop request, earlier than the request. Not counted as a later call.";
  if (e.position === "same-day-unknown") return "Same day as the stop request. Add the times to show which came first.";
  return `${plural(e.days, "calendar day")} after the request (${plural(e.businessDays, "weekday")}).`;
}

export function buildTimeline(stop: StopInput, calls: CallInput[]): TimelineResult {
  if (!validDate(stop.date)) return { ok: false, reason: "Enter the date you asked them to stop." };
  if (stop.time && !validTime(stop.time)) return { ok: false, reason: "Check the time of the stop request." };
  const filled = calls.filter((c) => c.date || c.time);
  if (filled.length === 0) return { ok: false, reason: "Add at least one later call." };
  for (const c of filled) {
    if (!validDate(c.date)) return { ok: false, reason: "Each call needs a valid date. Check the rows with a blank or incomplete date." };
    if (c.time && !validTime(c.time)) return { ok: false, reason: "Check the time on each call, or leave it blank." };
  }

  const entries: Entry[] = filled.map((c) => {
    const days = daysBetween(stop.date, c.date);
    let position: Entry["position"] = days > 0 ? "after" : "before";
    if (days === 0) {
      if (stop.time && c.time) position = c.time >= stop.time ? "after" : "same-day-earlier";
      else position = "same-day-unknown";
    }
    return { kind: "call", date: c.date, time: c.time, days, businessDays: businessDaysBetween(stop.date, c.date), position };
  });
  const byTime = (a: Entry, b: Entry) => (a.date + (a.time || "00:00")).localeCompare(b.date + (b.time || "00:00"));
  entries.sort(byTime);

  const after = entries.filter((e) => e.position === "after" || e.position === "same-day-unknown");
  const before = entries.filter((e) => e.position === "before" || e.position === "same-day-earlier");
  const counted = after.filter((e) => e.position === "after");
  const method = METHODS.find((m) => m.id === stop.method)?.label ?? "Not stated";
  const fromMemory = stop.source === "memory";
  const sameDayUnknown = after.length - counted.length;

  const lines: string[] = [];
  lines.push(`Stop request: ${longDate(stop.date)}${stop.time ? " at " + clock(stop.time) : ""}. Method: ${method}. Date taken from ${fromMemory ? "my memory" : "a record"}.`);
  lines.push("");
  if (after.length) {
    lines.push("Calls on or after that date:");
    for (const e of after) {
      lines.push(`- ${longDate(e.date)}${e.time ? " at " + clock(e.time) : ""}: ${e.position === "same-day-unknown" ? "same day as the request, order not known" : `${plural(e.days, "calendar day")} after the request (${plural(e.businessDays, "weekday")})`}`);
    }
  } else {
    lines.push("No calls on or after the stop request date.");
  }
  if (before.length) {
    lines.push("");
    lines.push("Calls before the request (not counted as later calls):");
    for (const e of before) lines.push(`- ${longDate(e.date)}${e.time ? " at " + clock(e.time) : ""}`);
  }
  lines.push("");
  lines.push("Days are counted from the date of the request. Weekdays are Monday to Friday and do not remove holidays. This is a record of dates, not a finding that any rule was broken.");

  return {
    ok: true,
    stop: { date: stop.date, time: stop.time, methodLabel: method, fromMemory },
    after,
    before,
    summary: { callsAfter: counted.length, first: after[0] ?? null, last: after[after.length - 1] ?? null, sameDayUnknown },
    text: lines.join("\n"),
  };
}
