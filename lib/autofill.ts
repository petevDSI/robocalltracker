import { digits, findSensitiveNumber } from "./rules";
import type { Note } from "./types";

export const ASKED_FOR = ["Bank account", "Credit card", "Gift card", "Medicare", "Social Security"];

export type Suggestions = {
  shown?: string;
  when?: string;
  cnam?: string;
  duration?: string;
  callback?: string;
  company?: string;
  pitch?: string;
  web?: string;
  askedFor?: string[];
};

/** Card and Social Security numbers are never kept, even when a recording says one. */
export const redact = (text: string) =>
  text.replace(/\b\d{3}-\d{2}-\d{4}\b|\b(?:\d[ -]?){12,18}\d\b/g, (m) => (findSensitiveNumber(m) ? "[number removed]" : m));

const phone = (v: unknown) => {
  const d = typeof v === "string" ? digits(v) : "";
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : "";
};

const text = (v: unknown, max: number) => (typeof v === "string" ? redact(v.trim()).slice(0, max) : "");

const dateTime = (v: unknown) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : "";

/** The AI's answer is only a suggestion. Anything not in the expected shape is dropped. */
export function cleanSuggestions(raw: unknown): Suggestions {
  const r = (raw ?? {}) as Record<string, unknown>;
  const asked = Array.isArray(r.askedFor) ? ASKED_FOR.filter((a) => (r.askedFor as unknown[]).includes(a)) : [];
  const all: Suggestions = {
    shown: phone(r.shown),
    when: dateTime(r.when),
    cnam: text(r.cnam, 80),
    duration: text(r.duration, 40),
    callback: phone(r.callback),
    company: text(r.company, 120),
    pitch: text(r.pitch, 200),
    web: text(r.web, 200),
    askedFor: asked,
  };
  return Object.fromEntries(Object.entries(all).filter(([, v]) => v.length)) as Suggestions;
}

/** The machine transcript is always version 1; anything the user changed is added after it. */
export function notesFor(said: string, machine: string, at: string): Note[] {
  if (!machine) return said ? [{ text: said, at }] : [];
  const first: Note = { text: machine, at, source: "machine" };
  return said && said !== machine ? [first, { text: said, at }] : [first];
}
