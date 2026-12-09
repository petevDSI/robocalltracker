import { describe, expect, it } from "vitest";
import { AGENCIES } from "./links";
import { summary } from "./report";
import { EMPTY_PHONE, type Call } from "./types";

const call: Call = {
  id: "1", when: "2026-12-04T11:03", timeZone: "America/New_York", timeConfirmed: true, shown: "308-555-0182", callback: "", cnam: "",
  duration: "", outcome: "Voicemail", voice: "Not sure", askedStop: false, stopMethod: "", signs: [], company: "", nameSource: "", pitch: "",
  web: "", askedFor: [], money: "No", disruption: [], notes: [], fileIds: [], createdAt: "2026-12-04T16:03:00Z",
};

describe("summary", () => {
  it("leaves out blanks and empty sections, and numbers what is left in order", () => {
    const text = summary([call], [], [], EMPTY_PHONE);
    expect(text).not.toMatch(/not entered|nothing recorded|no filings|WHO MAY|HARM/i);
    expect(text).toContain("Phone called: Wireless");
    expect(text.match(/^\d\. /gm)).toEqual(["1. ", "2. ", "3. "]);
  });
  it("keeps entered details, and a filing without a confirmation number", () => {
    const text = summary([{ ...call, pitch: "loans" }], [], [{ id: "f", where: "FTC", ref: "", date: "2026-12-05" }], { ...EMPTY_PHONE, number: "704-555-0100", dncDate: "2026-01-02" });
    expect(text).toContain("Phone called: 704-555-0100, Wireless");
    expect(text).toContain("On Do Not Call since: January 2, 2026.");
    expect(text).toContain("selling loans");
    expect(text).toContain("- Filed: FTC, December 5, 2026");
  });
});

describe("FTC link", () => {
  it("sends unwanted calls to the Do Not Call report page", () => {
    expect(AGENCIES[0][0]).toBe("https://www.donotcall.gov/report.html");
  });
});
