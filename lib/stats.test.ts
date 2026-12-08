import { describe, expect, it } from "vitest";
import { parseStat, toStat } from "./stats";
import { EMPTY_PHONE, type Call } from "./types";

const call = {
  when: "2026-12-04T21:18", shown: "+1 (870) 555-0132", callback: "833-555-0147", voice: "AI voice",
  company: "Acme", pitch: "warranty", notes: [{ text: "private", at: "" }],
} as unknown as Call;
const phone = { ...EMPTY_PHONE, number: "(704) 555-0100", state: "NC" };

describe("toStat", () => {
  it("keeps only the six listed facts", () => {
    expect(toStat(call, phone)).toEqual({ shown: "8705550132", callback: "8335550147", date: "2026-12-04", hour: 21, voice: "AI voice", state: "NC" });
  });
  it("never sends the user's own number, even when a caller spoofs it", () => {
    const s = toStat({ ...call, shown: "704-555-0100", callback: "1 704 555 0100" }, phone);
    expect([s.shown, s.callback]).toEqual(["", ""]);
  });
  it("drops anything that is not a 10-digit number", () => {
    const s = toStat({ ...call, shown: "Mom", callback: "4111 1111 1111 1111" }, phone);
    expect([s.shown, s.callback]).toEqual(["", ""]);
  });
  it("works for phone details saved before the state field existed", () => {
    expect(toStat(call, EMPTY_PHONE).state).toBe("");
  });
});

describe("parseStat", () => {
  const good = toStat(call, phone);
  const today = new Date("2026-12-07T12:00:00Z");
  it("ignores extra fields", () => {
    expect(parseStat({ ...good, name: "Pete", email: "a@b.c" }, today)).toEqual(good);
  });
  it.each([
    null, "x", {},
    { ...good, date: "2026-02-31" }, { ...good, date: "2030-01-01" }, { ...good, date: "1999-01-01" },
    { ...good, hour: 24 }, { ...good, hour: "9" },
    { ...good, voice: "robot" }, { ...good, state: "North Carolina" }, { ...good, shown: "call me" },
  ])("rejects %j", (bad) => expect(parseStat(bad, today)).toBeNull());
});
