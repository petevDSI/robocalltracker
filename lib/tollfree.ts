import { isTollFree } from "./carrier";
import { digits } from "./rules";
import type { Call } from "./types";

export const SOMOS_SEARCH = "https://www.somos.com/our-solutions/power-trusted-connections/modern-day-value-toll-free/find-toll-free-number";

/** Who manages a toll-free number on the day it was checked. It says nothing about who placed a call. */
export type Manager = { company: string; phone: string; at: string };
export type Managers = Record<string, Manager>; // keyed by the number's digits

const SOMOS_HELP = "8444397666";
const PHONE = /(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/g;

/** Suggests values from pasted text. The user checks them before saving. Empty is better than a guess. */
export function parseSomos(text: string, searched: string) {
  const found = (text.match(PHONE) ?? []).map(digits).find((d) => d !== digits(searched) && d !== SOMOS_HELP);
  const named =
    /(?:reserved|managed)\s+by\s*:?\s*([^\n]+)/i.exec(text) ??
    /(?:resp\s*org(?:anization)?|service provider|company)(?:\s+name)?\s*:\s*([^\n]+)/i.exec(text);
  const company = (named?.[1] ?? "")
    .split(/\.\s+(?=[A-Z])|\bplease\b|\breferral\b|\bphone\b|\bat\s+(?=[(+\d])|(?=\(?\d{3}\)?[\s.-]*\d{3})/i)[0]
    .replace(/(?<!\b(?:inc|corp|co|ltd))\.\s*$/i, "")
    .replace(/[\s,;:-]+$/, "")
    .trim()
    .slice(0, 80);
  return { company, phone: found ? `${found.slice(0, 3)}-${found.slice(3, 6)}-${found.slice(6)}` : "" };
}

export const describeManager = (m?: Manager) =>
  m
    ? `${[m.company, m.phone && `referral phone ${m.phone}`].filter(Boolean).join(", ")} (Somos search, checked ${m.at.slice(0, 10)}). Manages this toll-free number, not necessarily the caller.`
    : "";

/** One line for each toll-free number on this call that has been checked. */
export const managerLines = (c: Call, managers: Managers = {}) =>
  [...new Map([c.callback, c.shown].map((n) => [digits(n), n])).entries()]
    .filter(([d, n]) => isTollFree(n) && managers[d])
    .map(([d, n]) => `Toll-free number ${n}: ${describeManager(managers[d])}`);
