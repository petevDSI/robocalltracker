import { full } from "./format";
import type { Call, Phone } from "./types";

export const digits = (n: string) => {
  const d = n.replace(/\D/g, "");
  return d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
};

export const isOffHours = (when: string) => {
  const [h, m] = when.slice(11, 16).split(":").map(Number);
  const mins = h * 60 + m;
  return mins < 8 * 60 || mins > 21 * 60;
};

const dayNumber = (date: string) => Date.parse(date.slice(0, 10) + "T00:00:00Z") / 86_400_000;

export const dncCovered = (dncDate: string, when: string) => !!dncDate && dayNumber(when) - dayNumber(dncDate) >= 31;

export type StopStatus = "yes" | "no" | "unsure" | "unrecorded";

/** Calls saved before the stop question had three answers only ever recorded Yes, so No there means nothing was entered. */
export const stopStatus = (c: Call): StopStatus => c.stopStatus ?? (c.askedStop ? "yes" : "unrecorded");

/** When the stop request was made. Without a date, the best we have is the call it was entered on. */
export const stopAt = (c: Call) => c.stopDate || c.when;

export const stopText = (c: Call): string => {
  const s = stopStatus(c);
  if (s === "yes") return c.stopDate ? `Yes, on ${full(c.stopDate)}` : "Yes, date not recorded";
  if (s === "no") return "No";
  if (s === "unsure") return "Not sure";
  return "";
};

const AUTO_LABELS: Record<string, string> = {
  shown: "number shown", when: "date and time", callback: "callback number", cnam: "caller ID name", duration: "length",
  company: "company name", pitch: "product pitched", web: "website or code", said: "what was said",
};

/** Fields the app read from the user's files and the user left as read. Empty when nothing was filled automatically. */
export const autoFilledText = (c: Call): string =>
  (c.autoFilled ?? []).filter((n) => n in AUTO_LABELS).map((n) => AUTO_LABELS[n]).join(", ");

/** Short answer for spreadsheet cells. */
export const stopLabel = (c: Call) => ({ yes: "Yes", no: "No", unsure: "Not sure", unrecorded: "Not recorded" })[stopStatus(c)];

export const daysAfterStop = (c: Call, all: Call[]): number | null => {
  const same = (x: Call) => digits(x.shown) === digits(c.shown) || (!!c.callback && digits(x.callback) === digits(c.callback));
  const earlier = all
    .filter((x) => stopStatus(x) === "yes" && stopAt(x) < c.when && (x.id === c.id ? !!x.stopDate : same(x)))
    .sort((a, b) => stopAt(a).localeCompare(stopAt(b)))[0];
  return earlier ? dayNumber(c.when) - dayNumber(stopAt(earlier)) : null;
};

export const sameCallbackCount = (c: Call, all: Call[]) =>
  c.callback ? all.filter((x) => x.id !== c.id && digits(x.callback) === digits(c.callback)).length : 0;

/** A company name is only ever "confirmed" when the user confirmed it by calling back. */
export const nameLabel = (c: Call) => {
  if (!c.company) return "Unknown";
  if (c.nameSource === "Confirmed by calling back") return "Confirmed by calling back";
  if (c.nameSource === "Guess from a lookup site") return "Guess, not verified";
  return "Name not verified";
};

export const warnings = (c: Call, all: Call[], phone: Phone): string[] => {
  const w: string[] = [];
  if (!c.timeConfirmed) w.push("The date and time are not confirmed.");
  if (phone.dncDate && !phone.dncProofId) w.push("Do Not Call registration is entered, but no proof is attached.");
  if (c.callback && digits(c.callback) !== digits(c.shown) && nameLabel(c) !== "Confirmed by calling back")
    w.push("The callback number differs from the number shown, and no company is confirmed. That is a lead, not proof of spoofing.");
  if (isOffHours(c.when)) w.push("This call came before 8:00 AM or after 9:00 PM.");
  const n = daysAfterStop(c, all);
  if (n !== null)
    w.push(`This call came ${n} day${n === 1 ? "" : "s"} after you asked this caller to stop. Callers get some business days to comply, so ask a lawyer what this means.`);
  if (c.notes.length > 1) w.push("The notes of what was said were corrected. Your packet includes every version.");
  return w;
};

export const missing = (c: Call, fileTypes: string[]): string[] => {
  const m: string[] = [];
  if (!c.duration) m.push("call length");
  if (!fileTypes.some((t) => t.startsWith("audio/"))) m.push("original recording");
  if (!fileTypes.some((t) => t.startsWith("image/"))) m.push("call-log screenshot");
  if (!c.company) m.push("who called");
  return m;
};

const luhn = (d: string) => {
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
};

/** True if free text looks like it holds a Social Security or card number. */
export const findSensitiveNumber = (text: string) =>
  /\b\d{3}-\d{2}-\d{4}\b/.test(text) ||
  (text.match(/\b(?:\d[ -]?){13,19}\b/g) ?? []).some((m) => luhn(m.replace(/\D/g, "")));
