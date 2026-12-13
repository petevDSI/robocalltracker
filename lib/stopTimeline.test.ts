import { describe, expect, it } from "vitest";
import { buildTimeline, businessDaysBetween, daysBetween, validDate } from "./stopTimeline";

const stop = { date: "2026-12-02", time: "", method: "live", source: "record" };

describe("date math", () => {
  it("counts calendar days across month and year ends", () => {
    expect(daysBetween("2026-12-02", "2026-12-09")).toBe(7);
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(daysBetween("2026-12-09", "2026-12-02")).toBe(-7);
  });
  it("counts weekdays after the request date, request day is day 0", () => {
    // Wed Dec 2 to Wed Dec 9: Thu, Fri, Mon, Tue, Wed = 5
    expect(businessDaysBetween("2026-12-02", "2026-12-09")).toBe(5);
    // Friday to Monday is one weekday
    expect(businessDaysBetween("2026-12-04", "2026-12-07")).toBe(1);
    // A weekend-only gap is zero weekdays
    expect(businessDaysBetween("2026-12-04", "2026-12-06")).toBe(0);
    expect(businessDaysBetween("2026-12-02", "2026-12-02")).toBe(0);
    expect(businessDaysBetween("2026-12-09", "2026-12-02")).toBe(-5);
  });
  it("rejects dates that do not exist", () => {
    expect(validDate("2026-02-31")).toBe(false);
    expect(validDate("2026-12-02")).toBe(true);
    expect(validDate("12/02/2026")).toBe(false);
  });
});

describe("buildTimeline", () => {
  it("lists later calls in order with days elapsed", () => {
    const r = buildTimeline(stop, [{ date: "2026-12-16", time: "" }, { date: "2026-12-09", time: "09:30" }]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.after.map((e) => e.date)).toEqual(["2026-12-09", "2026-12-16"]);
    expect(r.after[0]).toMatchObject({ days: 7, businessDays: 5, position: "after" });
    expect(r.summary.callsAfter).toBe(2);
    expect(r.text).toContain("7 calendar days after the request (5 weekdays)");
    expect(r.text).toContain("Date taken from a record");
  });
  it("separates calls before the request and does not count them", () => {
    const r = buildTimeline(stop, [{ date: "2026-11-30", time: "" }, { date: "2026-12-03", time: "" }]);
    if (!r.ok) throw new Error("expected ok");
    expect(r.before).toHaveLength(1);
    expect(r.summary.callsAfter).toBe(1);
    expect(r.text).toContain("not counted as later calls");
  });
  it("uses times to order a same-day call, and says so when times are missing", () => {
    const withTimes = buildTimeline({ ...stop, time: "10:00" }, [{ date: "2026-12-02", time: "08:15" }, { date: "2026-12-02", time: "15:00" }]);
    if (!withTimes.ok) throw new Error("expected ok");
    expect(withTimes.before).toHaveLength(1);
    expect(withTimes.after[0]).toMatchObject({ position: "after", days: 0 });
    const noTimes = buildTimeline(stop, [{ date: "2026-12-02", time: "" }]);
    if (!noTimes.ok) throw new Error("expected ok");
    expect(noTimes.after[0].position).toBe("same-day-unknown");
    expect(noTimes.summary.callsAfter).toBe(0);
    expect(noTimes.summary.sameDayUnknown).toBe(1);
    expect(noTimes.text).toContain("order not known");
  });
  it("labels a date taken from memory and never states a conclusion", () => {
    const r = buildTimeline({ ...stop, source: "memory" }, [{ date: "2026-12-20", time: "" }]);
    if (!r.ok) throw new Error("expected ok");
    expect(r.stop.fromMemory).toBe(true);
    expect(r.text).toContain("my memory");
    expect(r.text).toContain("not a finding that any rule was broken");
    expect(r.text).not.toMatch(/violat|illegal|owed/i);
  });
  it("handles bad or missing input", () => {
    expect(buildTimeline({ ...stop, date: "" }, [{ date: "2026-12-09", time: "" }])).toMatchObject({ ok: false });
    expect(buildTimeline(stop, [])).toMatchObject({ ok: false });
    expect(buildTimeline(stop, [{ date: "", time: "09:00" }])).toMatchObject({ ok: false });
    expect(buildTimeline(stop, [{ date: "2026-12-09", time: "25:00" }])).toMatchObject({ ok: false });
  });
  it("ignores completely blank rows", () => {
    const r = buildTimeline(stop, [{ date: "", time: "" }, { date: "2026-12-09", time: "" }]);
    expect(r).toMatchObject({ ok: true });
  });
});
