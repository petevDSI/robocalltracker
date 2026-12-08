import { describe, expect, it } from "vitest";
import { daysAfterStop, digits, dncCovered, findSensitiveNumber, isOffHours, sameCallbackCount, warnings } from "./rules";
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
