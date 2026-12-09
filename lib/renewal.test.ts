import { describe, expect, it } from "vitest";
import { noticeDue, renewalEmail, type RenewSub } from "./renewal";

const NOW = 1_800_000_000;
const DAY = 86400;
const sub = (over: Partial<RenewSub> = {}, daysAhead = 30): RenewSub => ({
  id: "sub_1",
  status: "active",
  items: { data: [{ current_period_end: NOW + daysAhead * DAY, price: { unit_amount: 2999, currency: "usd", recurring: { interval: "year" } } }] },
  ...over,
});

describe("renewal notice timing", () => {
  it("is due about 30 days ahead", () => expect(noticeDue(sub(), NOW)).toBe(NOW + 30 * DAY));
  it("stays inside the 15-to-45-day rule at both edges of the window", () => {
    expect(noticeDue(sub({}, 40), NOW)).toBe(NOW + 40 * DAY);
    expect(noticeDue(sub({}, 20), NOW)).toBe(NOW + 20 * DAY);
  });
  it("waits when too early and never sends under 15 days", () => {
    expect(noticeDue(sub({}, 41), NOW)).toBeNull();
    expect(noticeDue(sub({}, 19), NOW)).toBeNull();
    expect(noticeDue(sub({}, 10), NOW)).toBeNull();
  });
  it("skips monthly plans, cancelled plans and plans that are not active", () => {
    const monthly = sub();
    monthly.items!.data[0].price!.recurring!.interval = "month";
    expect(noticeDue(monthly, NOW)).toBeNull();
    expect(noticeDue(sub({ cancel_at_period_end: true }), NOW)).toBeNull();
    expect(noticeDue(sub({ cancel_at: NOW + 30 * DAY }), NOW)).toBeNull();
    expect(noticeDue(sub({ status: "past_due" }), NOW)).toBeNull();
  });
  it("does not tell the same renewal twice, but does tell the next year's", () => {
    const end = NOW + 30 * DAY;
    expect(noticeDue(sub({ metadata: { renewal_notice_for: String(end) } }), NOW)).toBeNull();
    expect(noticeDue(sub({ metadata: { renewal_notice_for: String(end - 365 * DAY) } }), NOW)).toBe(end);
  });
});

describe("renewal email", () => {
  it("states the date, the charge, that it renews automatically and how to cancel", () => {
    const end = NOW + 30 * DAY;
    const { subject, text } = renewalEmail(sub(), end, "https://robocalltracker.com/account");
    expect(subject).toContain("renews on");
    expect(text).toContain("renews automatically");
    expect(text).toContain("$29.99");
    expect(text).toContain("https://robocalltracker.com/account");
    expect(text).toMatch(/cancel before/i);
  });
});
