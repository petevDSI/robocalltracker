import { describe, expect, it } from "vitest";
import { defaultRoute, order } from "./routing";
import type { Call } from "./types";

const call = (o: Partial<Call>) => ({ money: "No", askedFor: [], ...o }) as Call;

describe("complaint routing", () => {
  it("starts with DoNotCall.gov for a plain unwanted call", () => {
    expect(defaultRoute(call({}))).toBe("calls");
    expect(defaultRoute(undefined)).toBe("calls");
    expect(order("calls")[0]).toBe("dnc");
  });
  it("starts with ReportFraud when money moved or details were requested", () => {
    expect(defaultRoute(call({ money: "Money lost" }))).toBe("fraud");
    expect(defaultRoute(call({ money: "Payment tried" }))).toBe("fraud");
    expect(defaultRoute(call({ askedFor: ["Gift card"] }))).toBe("fraud");
    expect(order("fraud")[0]).toBe("fraud");
  });
  it("always offers every destination", () => {
    expect([...order("calls")].sort()).toEqual([...order("fraud")].sort());
    expect(order("calls")).toHaveLength(4);
  });
});
