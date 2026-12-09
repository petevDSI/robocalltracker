import { describe, expect, it } from "vitest";
import { destination, scrubUrl } from "./track";

describe("analytics address scrubbing", () => {
  it("drops the call ID from a call page and from the Report link", () => {
    expect(scrubUrl("https://robocalltracker.com/call/6f1c2d3e-aaaa-bbbb-cccc-1234567890ab")).toBe("https://robocalltracker.com/call/id");
    expect(scrubUrl("https://robocalltracker.com/report?call=6f1c2d3e-aaaa")).toBe("https://robocalltracker.com/report");
  });
  it("drops fragments and other queries but keeps public paths", () => {
    expect(scrubUrl("https://robocalltracker.com/resources/save-iphone-voicemail?utm=x#top")).toBe("https://robocalltracker.com/resources/save-iphone-voicemail");
    expect(scrubUrl("https://robocalltracker.com/")).toBe("https://robocalltracker.com/");
  });
  it("copes with an address it cannot parse", () => {
    expect(scrubUrl("/call/abc?x=1")).toBe("/call/abc");
  });
});

describe("filing destinations", () => {
  it("passes only the fixed choices, never typed text", () => {
    expect(destination("FTC ReportFraud")).toBe("FTC ReportFraud");
    expect(destination("Carrier abuse report")).toBe("Carrier abuse report");
    expect(destination("Verizon (my own words)")).toBe("other");
  });
});
