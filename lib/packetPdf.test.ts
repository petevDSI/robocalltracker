import { describe, expect, it } from "vitest";
import { summaryPdf } from "./packetPdf";
import { EMPTY_PHONE, type Call } from "./types";

const call = { id: "1", when: "2026-12-04T11:03", timeZone: "America/New_York", timeConfirmed: true, shown: "308-555-0182", callback: "", cnam: "", duration: "", outcome: "Voicemail", voice: "Not sure", askedStop: false, stopMethod: "", signs: [], company: "", nameSource: "", pitch: "loans “quoted” 中", web: "", askedFor: [], money: "No", disruption: [], notes: [], fileIds: [], createdAt: "" } as Call;
const data = { calls: [call], files: [], filings: [], phone: EMPTY_PHONE, lookups: {}, managers: {} };

describe("summaryPdf", () => {
  it("makes a PDF even with curly quotes and characters the font lacks", async () => {
    const pdf = await summaryPdf(data, [{ name: "a.m4a", sha: "ab".repeat(32), match: true }]);
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(2000);
  });
  it("handles a long list of calls across pages", async () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ ...call, id: String(i), when: `2026-12-${String(1 + (i % 28)).padStart(2, "0")}T10:00` }));
    expect((await summaryPdf({ ...data, calls: many }, [])).length).toBeGreaterThan(5000);
  });
});
