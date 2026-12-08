import { describe, expect, it } from "vitest";
import { keyAllowed, lookupsAfter, planFrom } from "./billing";

const now = Date.UTC(2027, 0, 31) / 1000;
const day = 86400;

describe("planFrom", () => {
  it("is free with no subscription", () => {
    expect(planFrom([], now)).toEqual({ paid: false, packet: false });
  });
  it("is paid while active, trialing or retrying a failed card", () => {
    for (const status of ["active", "trialing", "past_due"]) expect(planFrom([{ status }], now).paid).toBe(true);
  });
  it("is not paid when the first payment never went through", () => {
    for (const status of ["incomplete", "incomplete_expired", "unpaid", "paused"]) expect(planFrom([{ status }], now).paid).toBe(false);
  });
  it("shows the end date of a cancelled-but-still-running plan, either Stripe shape", () => {
    expect(planFrom([{ status: "active", cancel_at_period_end: true, items: { data: [{ current_period_end: now + day }] } }], now)).toMatchObject({ paid: true, ends: now + day });
    expect(planFrom([{ status: "active", cancel_at: now + 2 * day }], now)).toMatchObject({ ends: now + 2 * day });
  });
  it("keeps the packet download for 60 days after the plan ends, and no longer", () => {
    expect(planFrom([{ status: "canceled", ended_at: now - 59 * day }], now)).toEqual({ paid: false, packet: true, packetUntil: now + day });
    expect(planFrom([{ status: "canceled", ended_at: now - 61 * day }], now)).toEqual({ paid: false, packet: false });
  });
  it("lets a running plan win over an old ended one", () => {
    expect(planFrom([{ status: "canceled", ended_at: now - day }, { status: "active" }], now)).toEqual({ paid: true, packet: true });
  });
});

describe("keyAllowed", () => {
  it("never lets a live key run on a test copy", () => {
    expect(keyAllowed("sk_live_x", true)).toBe(false);
    expect(keyAllowed("sk_test_x", true)).toBe(true);
  });
  it("never lets a test key run on the live site", () => {
    expect(keyAllowed("sk_test_x", false)).toBe(false);
    expect(keyAllowed("sk_live_x", false)).toBe(true);
  });
  it("refuses a missing or publishable key", () => {
    expect(keyAllowed(undefined, true)).toBe(false);
    expect(keyAllowed("pk_test_x", true)).toBe(false);
  });
});

describe("lookupsAfter", () => {
  it("counts up within a month and stops at 100", () => {
    expect(lookupsAfter({ lookup_month: "2027-01", lookup_count: "5" }, "2027-01")).toEqual({ lookup_month: "2027-01", lookup_count: "6" });
    expect(lookupsAfter({ lookup_month: "2027-01", lookup_count: "100" }, "2027-01")).toBeNull();
  });
  it("starts again in a new month", () => {
    expect(lookupsAfter({ lookup_month: "2026-12", lookup_count: "100" }, "2027-01")).toEqual({ lookup_month: "2027-01", lookup_count: "1" });
  });
});
