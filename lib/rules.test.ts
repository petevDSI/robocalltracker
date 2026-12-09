import { describe, expect, it } from "vitest";
import { daysAfterStop, digits, dncCovered, findSensitiveNumber, isOffHours, sameCallbackCount, autoFilledText, stopStatus, stopText, warnings } from "./rules";
import { EMPTY_PHONE, type Call } from "./types";

const call = (o: Partial<Call>): Call => ({
  id: "a", when: "2026-12-04T10:00", timeZone: "America/New_York", timeConfirmed: true, shown: "(870) 555-0132",
  callback: "", cnam: "", duration: "", outcome: "Voicemail", voice: "Recorded message", askedStop: false, stopMethod: "",
  signs: [], company: "", nameSource: "", pitch: "", web: "", askedFor: [], money: "No", disruption: [], notes: [],
  fileIds: [], createdAt: "", ...o,
});

describe("call rules", () => {
  it("normalizes phone numbers", () => {
    expect(digits("+1 (870) 555-0132")).toBe("8705550132");
  });
  it("flags only calls before 8:00 AM or after 9:00 PM", () => {
    expect(isOffHours("2026-12-04T07:59")).toBe(true);
    expect(isOffHours("2026-12-04T08:00")).toBe(false);
    expect(isOffHours("2026-12-04T21:00")).toBe(false);
    expect(isOffHours("2026-12-04T21:01")).toBe(true);
  });
  it("needs 31 full days on Do Not Call", () => {
    expect(dncCovered("2026-11-03", "2026-12-04T10:00")).toBe(true);
    expect(dncCovered("2026-11-04", "2026-12-04T10:00")).toBe(false);
    expect(dncCovered("", "2026-12-04T10:00")).toBe(false);
  });
  it("counts days since the first stop request to the same number", () => {
    const first = call({ id: "1", when: "2026-12-01T09:00", askedStop: true });
    const later = call({ id: "2", when: "2026-12-04T08:00" });
    const other = call({ id: "3", when: "2026-12-04T08:00", shown: "(308) 555-0188" });
    expect(daysAfterStop(later, [first, later, other])).toBe(3);
    expect(daysAfterStop(other, [first, later, other])).toBeNull();
    expect(daysAfterStop(first, [first, later])).toBeNull();
  });
  it("tells a dated stop request from a memory and from no information", () => {
    expect(stopStatus(call({ askedStop: false }))).toBe("unrecorded");
    expect(stopStatus(call({ askedStop: true }))).toBe("yes");
    expect(stopStatus(call({ stopStatus: "no" }))).toBe("no");
    expect(stopStatus(call({ stopStatus: "unsure" }))).toBe("unsure");
    expect(stopText(call({ askedStop: true, stopStatus: "yes", stopDate: "2026-12-01T09:00", stopMethod: "Replied STOP" }))).toMatch(/Yes.*Dec 1, 2026/);
    expect(stopText(call({ askedStop: true, stopStatus: "yes" }))).toContain("date not recorded");
    expect(stopText(call({ stopStatus: "unsure" }))).toBe("Not sure");
    expect(stopText(call({}))).toBe("");
  });
  it("counts from the date of the stop request, not the call it was entered on", () => {
    const first = call({ id: "1", when: "2026-12-05T09:00", askedStop: true, stopStatus: "yes", stopDate: "2026-12-01T09:00" });
    const later = call({ id: "2", when: "2026-12-04T08:00" });
    expect(daysAfterStop(later, [first, later])).toBe(3);
    expect(daysAfterStop(first, [first, later])).toBe(4);
  });
  it("ignores a stop request that is unsure, denied or dated after the call", () => {
    const unsure = call({ id: "1", when: "2026-12-01T09:00", stopStatus: "unsure" });
    const after = call({ id: "2", when: "2026-12-01T09:00", askedStop: true, stopStatus: "yes", stopDate: "2026-12-06T09:00" });
    const later = call({ id: "3", when: "2026-12-04T08:00" });
    expect(daysAfterStop(later, [unsure, after, later])).toBeNull();
  });
  it("lists what automatic reading filled in, in plain words", () => {
    expect(autoFilledText(call({}))).toBe("");
    expect(autoFilledText(call({ autoFilled: [] }))).toBe("");
    expect(autoFilledText(call({ autoFilled: ["shown", "when", "said", "bogus"] }))).toBe("number shown, date and time, what was said");
  });
  it("groups calls that share a callback number", () => {
    const a = call({ id: "1", callback: "833-555-0147" });
    const b = call({ id: "2", callback: "(833) 555-0147" });
    expect(sameCallbackCount(a, [a, b])).toBe(1);
  });
  it("warns about unproven Do Not Call and unconfirmed time", () => {
    const c = call({ timeConfirmed: false });
    const w = warnings(c, [c], { ...EMPTY_PHONE, dncDate: "2020-01-01" }).join(" ");
    expect(w).toContain("no proof");
    expect(w).toContain("not confirmed");
  });
  it("catches card and Social Security numbers but not phone numbers", () => {
    expect(findSensitiveNumber("my ssn 123-45-6789")).toBe(true);
    expect(findSensitiveNumber("card 4111 1111 1111 1111")).toBe(true);
    expect(findSensitiveNumber("call 1-833-555-0147 ref 99812")).toBe(false);
  });
});
