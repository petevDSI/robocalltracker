import { describe, expect, it } from "vitest";
import { AGENCIES } from "./links";

describe("AGENCIES", () => {
  it("opens the FCC phone complaint form itself, not the front page", () => {
    expect(AGENCIES.find(([, name]) => name === "Federal Communications Commission")?.[0]).toBe("https://consumercomplaints.fcc.gov/hc/en-us/requests/new?ticket_form_id=39744");
  });
});
