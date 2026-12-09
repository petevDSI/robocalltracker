import { describe, expect, it } from "vitest";
import { AGENCIES } from "./links";
import { callRows, summary } from "./report";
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

describe("stop requests in the report", () => {
  const sum = (o: Partial<Call>) => summary([{ ...call, ...o }], [], [], EMPTY_PHONE);
  it("states a dated request with its method and recipient", () => {
    const t = sum({ askedStop: true, stopStatus: "yes", stopDate: "2026-12-01T09:00", stopMethod: "Replied STOP", stopRecipient: "the text number" });
    expect(t).toMatch(/asked them to stop \(replied stop, on Dec 1, 2026.*to the text number\)/);
    expect(t).not.toContain("date not recorded");
  });
  it("says the date is missing rather than guessing", () => {
    expect(sum({ askedStop: true, stopStatus: "yes" })).toContain("date not recorded");
  });
  it("keeps an unsure answer apart from No and from nothing entered", () => {
    expect(sum({ stopStatus: "unsure" })).toContain("not sure whether a stop request was made");
    expect(sum({ stopStatus: "no" })).toContain("did not ask them to stop");
    expect(sum({})).not.toMatch(/stop them|ask them to stop|stop request was made/);
  });
  it("labels the spreadsheet column the same way", () => {
    const rows = (o: Partial<Call>) => callRows([{ ...call, ...o }], [], EMPTY_PHONE);
    const col = rows({})[0].indexOf("Asked to stop");
    expect(rows({})[1][col]).toBe("Not recorded");
    expect(rows({ stopStatus: "unsure" })[1][col]).toBe("Not sure");
    expect(rows({ askedStop: true, stopStatus: "yes", stopDate: "2026-12-01T09:00" })[1][rows({})[0].indexOf("Stop request date")]).toBe("2026-12-01 09:00");
  });
});

describe("automatic reading in the report", () => {
  it("names what was read automatically and stays silent otherwise", () => {
    const text = summary([{ ...call, autoFilled: ["shown", "said"] }], [], [], EMPTY_PHONE);
    expect(text).toContain("read automatically from the files and not changed by the person who saved the call: number shown, what was said");
    expect(summary([call], [], [], EMPTY_PHONE)).not.toContain("read automatically");
  });
});

describe("FTC link", () => {
  it("sends unwanted calls to the Do Not Call report page", () => {
    expect(AGENCIES[0][0]).toBe("https://www.donotcall.gov/report.html");
  });
});
