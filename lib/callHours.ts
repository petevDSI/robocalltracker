/** Zones offered in the call-time converter. IANA names handle daylight saving time. */
export const ZONES = [
  { id: "America/New_York", label: "Eastern (ET)" },
  { id: "America/Chicago", label: "Central (CT)" },
  { id: "America/Denver", label: "Mountain (MT)" },
  { id: "America/Phoenix", label: "Arizona (no daylight saving)" },
  { id: "America/Los_Angeles", label: "Pacific (PT)" },
  { id: "America/Anchorage", label: "Alaska (AKT)" },
  { id: "Pacific/Honolulu", label: "Hawaii (HT)" },
  { id: "UTC", label: "UTC (often used in voicemail and server timestamps)" },
] as const;

export type ConvertInput = { date: string; time: string; fromZone: string; toZone: string };
export type ConvertResult =
  | { ok: false; reason: string }
  | { ok: true; localDate: string; localTime: string; label: string; dayShift: number; offHours: boolean; sameMoment: string };

const label = (id: string) => ZONES.find((z) => z.id === id)?.label ?? id;

const parts = (ms: number, zone: string) => {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  const o: Record<string, number> = {};
  for (const p of f.formatToParts(new Date(ms))) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o;
};
const wallMs = (ms: number, zone: string) => {
  const p = parts(ms, zone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
};

/** Instant (ms) for a wall-clock time in a zone, or null if that wall time does not exist (spring-forward gap). */
export function instantFor(date: string, time: string, zone: string): number | null {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  let guess = wall;
  for (let i = 0; i < 3; i++) guess = wall - (wallMs(guess, zone) - guess);
  return wallMs(guess, zone) === wall ? guess : null;
}

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (h: number, m: number) => `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;

/** Outside 8:00 AM to 9:00 PM local time. 8:00 AM and 9:00 PM sharp are inside the window. */
export const outsideWindow = (h: number, m: number) => h * 60 + m < 8 * 60 || h * 60 + m > 21 * 60;

export function convertCallTime(i: ConvertInput): ConvertResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.date) || !/^\d{2}:\d{2}$/.test(i.time)) return { ok: false, reason: "Enter the date and time." };
  if (!ZONES.some((z) => z.id === i.fromZone) || !ZONES.some((z) => z.id === i.toZone)) return { ok: false, reason: "Choose both time zones." };
  const at = instantFor(i.date, i.time, i.fromZone);
  if (at === null) return { ok: false, reason: "That time does not exist in that zone on that date (clocks skipped ahead). Check the date and time." };
  const p = parts(at, i.toZone);
  const localDate = `${p.year}-${pad(p.month)}-${pad(p.day)}`;
  const dayShift = Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.parse(i.date + "T00:00:00Z")) / 86_400_000);
  return {
    ok: true,
    localDate,
    localTime: clock(p.hour, p.minute),
    label: label(i.toZone),
    dayShift,
    offHours: outsideWindow(p.hour, p.minute),
    sameMoment: new Date(at).toISOString().slice(0, 16).replace("T", " ") + " UTC",
  };
}
