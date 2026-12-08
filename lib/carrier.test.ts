import { describe, expect, it } from "vitest";
import { describeLookup, FCC_PAGE, isTollFree, parseTelnyx, reportPage, telnyxReason } from "./carrier";

describe("isTollFree", () => {
  it("knows the toll-free area codes", () => {
    expect(["800-555-0100", "(833) 555-0100", "+1 888 555 0100"].map(isTollFree)).toEqual([true, true, true]);
    expect(isTollFree("321-555-0100")).toBe(false);
    expect(isTollFree("822-555-0100")).toBe(false);
  });
});

describe("parseTelnyx", () => {
  const at = "2026-12-07T00:00:00.000Z";
  it("prefers the current carrier after a number has moved", () => {
    const body = { data: { carrier: { name: "Old Co", type: "voip" }, portability: { spid_carrier_name: "New Co", line_type: "voip", ocn: "073H" } } };
    expect(parseTelnyx(body, at)).toEqual({ carrier: "New Co", lineType: "voip", ocn: "073H", provider: "Telnyx", at });
  });
  it("falls back to the carrier block", () => {
    expect(parseTelnyx({ data: { carrier: { name: "Only Co", type: "mobile" }, portability: null } }, at)).toEqual({ carrier: "Only Co", lineType: "mobile", ocn: "", provider: "Telnyx", at });
  });
  it("records that no carrier came back", () => {
    expect(parseTelnyx({ data: {} }, at)).toMatchObject({ carrier: "", lineType: "" });
    expect(parseTelnyx(null, at)).toMatchObject({ carrier: "" });
  });
});

describe("reportPage", () => {
  it("matches the many names one carrier uses", () => {
    expect(reportPage("Bandwidth.com CLEC LLC")?.[0]).toBe("Bandwidth");
    expect(reportPage("ONVOY, LLC")?.[0]).toBe("Sinch (Inteliquent, Onvoy)");
    expect(reportPage("Cellco Partnership DBA Verizon Wireless")?.[0]).toBe("Verizon");
    expect(reportPage("NEW CINGULAR WIRELESS PCS")?.[0]).toBe("AT&T");
    expect(reportPage("Telnyx/4")?.[0]).toBe("Telnyx");
  });
  it("returns nothing for a carrier we have not checked", () => {
    expect(reportPage("Some Other Telecom")).toBeUndefined();
    expect(reportPage("")).toBeUndefined();
  });
});

describe("describeLookup", () => {
  it("states the source and date, and never claims who called", () => {
    expect(describeLookup({ carrier: "New Co", lineType: "voip", ocn: "073H", provider: "Telnyx", at: "2026-12-07T05:00:00.000Z" })).toBe("New Co, voip, code 073H (Telnyx lookup 2026-12-07)");
    expect(describeLookup(undefined)).toBe("");
  });
});

describe("FCC_PAGE", () => {
  it("shows a name for the link, not a web address", () => {
    expect(FCC_PAGE).toEqual(["the FCC", "https://consumercomplaints.fcc.gov/hc/en-us/requests/new?ticket_form_id=39744"]);
  });
});

describe("telnyxReason", () => {
  it("keeps the code and title, and leaves out detail that could repeat a number", () => {
    expect(telnyxReason({ errors: [{ code: "10000", title: "Not allowed", detail: "+13215550101 refused" }] })).toBe("10000 Not allowed");
    expect(telnyxReason(null)).toBe("");
  });
});
