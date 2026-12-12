import { describe, expect, it } from "vitest";
import { BLANK, complaintSummary } from "./complaintSummary";
import { cleanFingerprint } from "./hash";

describe("complaintSummary", () => {
  it("says unknown for every blank field and guesses nothing", () => {
    const t = complaintSummary(BLANK);
    expect(t).toContain("Number that received the call: unknown");
    expect(t).toContain("Date and time: unknown");
    expect(t).toContain("Did I ask them to stop: not recorded");
    expect(t).not.toMatch(/undefined|null/);
  });
  it("writes the details it was given", () => {
    const t = complaintSummary({ ...BLANK, receiving: "555-0100", shown: "555-0101", date: "2026-12-01", time: "14:05", zone: "ET", kind: "voicemail", stop: "yes", stopWhen: "Nov 20 by text" });
    expect(t).toContain("Date and time: 2026-12-01 14:05 ET");
    expect(t).toContain("What happened: Voicemail left");
    expect(t).toContain("Yes (Nov 20 by text)");
  });
  it("does not promise outcomes or name the caller", () => {
    expect(complaintSummary(BLANK)).toMatch(/not identified who made it/);
  });
});

describe("cleanFingerprint", () => {
  const h = "a".repeat(64);
  it("accepts a bare fingerprint or one pasted with a file name", () => {
    expect(cleanFingerprint(h.toUpperCase())).toBe(h);
    expect(cleanFingerprint(`${h}  voicemail.m4a`)).toBe(h);
  });
  it("refuses short or ambiguous input", () => {
    expect(cleanFingerprint("abc")).toBe("");
    expect(cleanFingerprint(`${h} ${"b".repeat(64)}`)).toBe("");
  });
});
