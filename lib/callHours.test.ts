import { describe, expect, it } from "vitest";
import { convertCallTime, outsideWindow } from "./callHours";

const run = (date: string, time: string, fromZone: string, toZone: string) => convertCallTime({ date, time, fromZone, toZone });

describe("convertCallTime", () => {
  it("converts UTC to Eastern in winter and flags a call after 9 PM", () => {
    const r = run("2026-12-04", "02:42", "UTC", "America/New_York");
    expect(r).toMatchObject({ ok: true, localDate: "2026-12-03", localTime: "9:42 PM", dayShift: -1, offHours: true });
  });
  it("handles daylight saving time (summer offset is different)", () => {
    expect(run("2026-07-04", "02:42", "UTC", "America/New_York")).toMatchObject({ localTime: "10:42 PM", localDate: "2026-07-03" });
  });
  it("converts Pacific to Eastern", () => {
    expect(run("2026-12-04", "06:30", "America/Los_Angeles", "America/New_York")).toMatchObject({ localTime: "9:30 AM", offHours: false });
  });
  it("treats Arizona as fixed offset", () => {
    expect(run("2026-07-01", "12:00", "America/Phoenix", "America/Los_Angeles")).toMatchObject({ localTime: "12:00 PM" });
    expect(run("2026-12-01", "12:00", "America/Phoenix", "America/Los_Angeles")).toMatchObject({ localTime: "11:00 AM" });
  });
  it("rejects a time skipped by daylight saving and bad input", () => {
    expect(run("2026-03-08", "02:30", "America/New_York", "UTC")).toMatchObject({ ok: false });
    expect(run("", "", "UTC", "UTC")).toMatchObject({ ok: false });
    expect(run("2026-12-04", "10:00", "Mars/Base", "UTC")).toMatchObject({ ok: false });
  });
});

describe("outsideWindow", () => {
  it("treats 8:00 AM and 9:00 PM sharp as inside, matching the app's own flag", () => {
    expect(outsideWindow(8, 0)).toBe(false);
    expect(outsideWindow(21, 0)).toBe(false);
    expect(outsideWindow(21, 1)).toBe(true);
    expect(outsideWindow(7, 59)).toBe(true);
  });
});
