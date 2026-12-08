// The only facts about a call that are ever sent to us for statistics. No user or device ID.
import { digits } from "./rules";
import type { Call, Phone } from "./types";

export const VOICES = ["Recorded message", "AI voice", "Live person", "Silence", "Not sure"];

export const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

export type Stat = { shown: string; callback: string; date: string; hour: number; voice: string; state: string };

export const toStat = (call: Call, phone: Phone): Stat => {
  const own = digits(phone.number);
  const callerNumber = (n: string) => {
    const d = digits(n);
    return d.length === 10 && d !== own ? d : "";
  };
  return {
    shown: callerNumber(call.shown),
    callback: callerNumber(call.callback),
    date: call.when.slice(0, 10),
    hour: Number(call.when.slice(11, 13)),
    voice: VOICES.includes(call.voice) ? call.voice : "Not sure",
    state: phone.state ?? "",
  };
};

const isNumber = (v: unknown): v is string => typeof v === "string" && /^(\d{10})?$/.test(v);

const isRecentDate = (v: unknown, today: Date): v is string => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const time = Date.parse(v + "T00:00:00Z");
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== v) return false;
  return v >= "2020-01-01" && time <= today.getTime() + 86_400_000;
};

/** Checks what arrives at the server and copies only the known fields. */
export const parseStat = (body: unknown, today = new Date()): Stat | null => {
  if (!body || typeof body !== "object") return null;
  const { shown, callback, date, hour, voice, state } = body as Record<string, unknown>;
  if (!isNumber(shown) || !isNumber(callback) || !isRecentDate(date, today)) return null;
  if (typeof hour !== "number" || !Number.isInteger(hour) || hour < 0 || hour > 23) return null;
  if (typeof voice !== "string" || !VOICES.includes(voice)) return null;
  if (typeof state !== "string" || (state !== "" && !STATES.includes(state))) return null;
  return { shown, callback, date, hour, voice, state };
};
