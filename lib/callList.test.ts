import { describe, expect, it } from "vitest";
import { filterCalls } from "./callList";
import type { Call } from "./types";

const base = { shown: "", callback: "", company: "", pitch: "", timeConfirmed: true } as Call;
const calls: Call[] = [
  { ...base, id: "a", shown: "(308) 555-0182", callback: "833-555-0147", pitch: "Loan approval" },
  { ...base, id: "b", shown: "870-555-0132", callback: "1-833-555-0147", timeConfirmed: false },
  { ...base, id: "c", shown: "704-555-0100", company: "Example Roofing" },
];
const ids = (q: string, f: Parameters<typeof filterCalls>[2] = "all") => filterCalls(calls, q, f).map((c) => c.id);

describe("filterCalls", () => {
  it("shows everything with no search", () => expect(ids(" ")).toEqual(["a", "b", "c"]));
  it("finds a number however it is typed", () => expect(ids("308.555")).toEqual(["a"]));
  it("finds by company or pitch, ignoring capitals", () => {
    expect(ids("roofing")).toEqual(["c"]);
    expect(ids("LOAN")).toEqual(["a"]);
  });
  it("narrows to calls with an unconfirmed time, or a shared callback number", () => {
    expect(ids("", "check")).toEqual(["b"]);
    expect(ids("", "repeat")).toEqual(["a", "b"]);
  });
});
