import { describe, expect, it } from "vitest";
import { summaryHtml } from "./packetHtml";
import { EMPTY_PHONE, type Call } from "./types";

const call = { id: "1", when: "2026-12-04T11:03", timeZone: "America/New_York", timeConfirmed: true, shown: "308-555-0182", callback: "", cnam: "", duration: "", outcome: "Voicemail", voice: "Not sure", askedStop: false, stopMethod: "", signs: [], company: "", nameSource: "", pitch: "<b>loans</b>", web: "", askedFor: [], money: "No", disruption: [], notes: [], fileIds: [], createdAt: "" } as Call;

describe("summaryHtml", () => {
  const html = summaryHtml({ calls: [call], files: [], filings: [], phone: EMPTY_PHONE, lookups: {}, managers: {} }, [{ name: "a.m4a", path: "originals/a", sha: "ab".repeat(32), match: true }]);
  it("escapes what the user typed", () => { expect(html).toContain("&lt;b&gt;loans"); expect(html).not.toContain("<b>loans"); });
  it("carries the logo, the disclaimer and the fingerprints", () => {
    expect(html).toContain("RoboCall <em>Tracker</em>");
    expect(html).toContain("not a law firm");
    expect(html).toContain("a.m4a");
  });
});
