// Joins call-log screenshots and voicemail recordings. Everything here is a suggestion the user confirms.
import { redact } from "./autofill";
import { digits } from "./rules";

/** One line read from one screenshot. */
export type Row = { number: string; date: string; time: string; weekday: string; seconds: number; words: string; shot: number };
export type Found = { key: string; number: string; date: string; time: string; dateGuessed: boolean; seconds: number; words: string; voicemail: boolean; shots: number[] };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const realDate = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

/** Rows without a full number are dropped: the phone shows saved contacts by name, and they are not wanted. */
export function cleanRows(raw: unknown, shot: number): Row[] {
  const list = (raw as { rows?: unknown } | null)?.rows;
  if (!Array.isArray(list)) return [];
  return list.slice(0, 40).flatMap((r: Record<string, unknown> | null) => {
    const d = typeof r?.number === "string" ? digits(r.number) : "";
    if (d.length !== 10) return [];
    const date = realDate(r!.date) ? r!.date : "";
    const time = typeof r!.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(r!.time) ? r!.time : "";
    const word = typeof r!.weekday === "string" ? r!.weekday.trim() : "";
    const weekday = date ? DAYS[new Date(date).getUTCDay()] : (DAYS.find((x) => x.toLowerCase() === word.toLowerCase()) ?? "");
    const seconds = typeof r!.seconds === "number" && r!.seconds > 0 && r!.seconds < 3600 ? Math.round(r!.seconds) : 0;
    const words = typeof r!.words === "string" ? redact(r!.words.trim()).slice(0, 2000) : "";
    return [{ number: `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`, date, time, weekday, seconds, words, shot }];
  });
}

/** One entry per call: same number and day, kept apart if the screens show two different times. */
export function findCalls(rows: Row[]): Found[] {
  const known = new Map(rows.filter((r) => r.date).map((r) => [r.weekday, r.date]));
  const ordered = [...rows].sort((a, b) => Number(!a.date) - Number(!b.date) || Number(!a.time) - Number(!b.time));
  const calls: (Found & { weekday: string })[] = [];
  for (const r of ordered) {
    const call = calls.find(
      (c) =>
        c.number === r.number &&
        (r.date ? c.date === r.date : !r.weekday || c.weekday === r.weekday) &&
        (!r.time || !c.time || c.time === r.time),
    );
    if (call) {
      call.time ||= r.time;
      call.seconds ||= r.seconds;
      if (r.words.length > call.words.length) call.words = r.words;
      call.voicemail ||= !!(r.seconds || r.words);
      if (!call.shots.includes(r.shot)) call.shots.push(r.shot);
      continue;
    }
    const date = r.date || known.get(r.weekday) || "";
    calls.push({
      key: String(calls.length), number: r.number, date, time: r.time, weekday: r.weekday, dateGuessed: !r.date && !!date,
      seconds: r.seconds, words: r.words, voicemail: !!(r.seconds || r.words), shots: [r.shot],
    });
  }
  return calls
    .map(({ weekday: _, ...c }) => ({ ...c, shots: c.shots.sort((a, b) => a - b) }))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

const wordSet = (t: string) => new Set(t.toLowerCase().match(/[a-z0-9']{3,}/g) ?? []);

function score(rec: { seconds: number; words: string }, call: Found) {
  if (rec.seconds && call.seconds && Math.abs(rec.seconds - call.seconds) > 2) return 0;
  const a = wordSet(rec.words);
  const b = wordSet(call.words);
  const shared = [...a].filter((w) => b.has(w)).length;
  if (shared < 3) return 0; // length alone is never enough
  return shared / Math.min(a.size, b.size) + (rec.seconds && call.seconds ? 0.5 : 0);
}

/** For each recording, the key of the one call it clearly fits, or "" when unsure. */
export function suggestMatches(recordings: { seconds: number; words: string }[], calls: Found[]): string[] {
  const picks = recordings.map((rec) => {
    const [best, next] = calls.map((c) => ({ key: c.key, s: score(rec, c) })).sort((a, b) => b.s - a.s);
    return best && best.s >= 0.9 && best.s - (next?.s ?? 0) >= 0.25 ? best.key : "";
  });
  return picks.map((k) => (k && picks.indexOf(k) === picks.lastIndexOf(k) ? k : ""));
}
