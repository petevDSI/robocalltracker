import { describe, expect, it } from "vitest";
import { cleanRows, findCalls, suggestMatches, type Row } from "./match";

const row = (r: Partial<Row>): Row => ({ number: "308-555-0100", date: "", time: "", weekday: "", seconds: 0, words: "", shot: 0, ...r });

describe("cleanRows", () => {
  it("keeps only rows with a full phone number, so saved contacts shown by name drop out", () => {
    expect(cleanRows({ rows: [{ number: "Pat Example" }, { number: "+1 (308) 555-0100", date: "2026-12-04", time: "11:03", seconds: 56 }] }, 2)).toEqual([
      row({ date: "2026-12-04", time: "11:03", weekday: "Friday", seconds: 56, shot: 2 }),
    ]);
  });
  it("drops dates and times that are not real, and redacts sensitive numbers", () => {
    const [r] = cleanRows({ rows: [{ number: "3085550100", date: "2026-13-40", time: "99:99", seconds: -4, words: "ssn 123-45-6789" }] }, 0);
    expect(r).toMatchObject({ date: "", time: "", seconds: 0, words: "ssn [number removed]" });
  });
});

describe("findCalls", () => {
  it("joins the three kinds of screen into one call per number and day", () => {
    const calls = findCalls([
      row({ weekday: "Friday", shot: 0 }),
      row({ weekday: "Friday", seconds: 55, words: "Loan inquiry follow-up", shot: 1 }),
      row({ date: "2026-12-04", time: "11:03", weekday: "Friday", seconds: 56, words: "This is Jenna following up regarding your loan inquiry", shot: 2 }),
    ]);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ date: "2026-12-04", time: "11:03", seconds: 56, voicemail: true, dateGuessed: false, shots: [0, 1, 2] });
    expect(calls[0].words).toContain("Jenna");
  });
  it("marks a date borrowed from another number's screen as one to check", () => {
    const calls = findCalls([row({ date: "2026-12-04", time: "21:43", weekday: "Friday" }), row({ number: "844-555-0101", weekday: "Friday" })]);
    expect(calls.find((c) => c.number === "844-555-0101")).toMatchObject({ date: "2026-12-04", time: "", dateGuessed: true, voicemail: false });
  });
  it("leaves the date empty when nothing shows it", () => {
    expect(findCalls([row({ weekday: "Thursday" })])[0]).toMatchObject({ date: "", dateGuessed: false });
  });
  it("keeps two calls apart when one number rang at two different times", () => {
    expect(findCalls([row({ date: "2026-12-04", time: "09:00" }), row({ date: "2026-12-04", time: "15:00" })])).toHaveLength(2);
  });
});

describe("suggestMatches", () => {
  const calls = findCalls([
    row({ number: "844-555-0101", date: "2026-12-04", time: "10:00", seconds: 41, words: "impossible to reach you" }),
    row({ number: "888-555-0102", date: "2026-12-04", time: "21:43", seconds: 42, words: "impossible to reach you" }),
    row({ number: "308-555-0100", date: "2026-12-04", time: "11:03", seconds: 56, words: "following up regarding your loan inquiry" }),
  ]);
  const key = (n: string) => calls.find((c) => c.number === n)!.key;

  it("matches a recording by its length and words", () => {
    expect(suggestMatches([{ seconds: 55.6, words: "Hi, following up regarding your loan inquiry." }], calls)).toEqual([key("308-555-0100")]);
  });
  it("suggests nothing when two calls fit about equally", () => {
    expect(suggestMatches([{ seconds: 41.5, words: "The team says it is impossible to reach you" }], calls)).toEqual([""]);
  });
  it("suggests nothing on length alone", () => {
    expect(suggestMatches([{ seconds: 56, words: "" }], calls)).toEqual([""]);
  });
  it("never gives two recordings to one call", () => {
    const same = { seconds: 56, words: "following up regarding your loan inquiry" };
    expect(suggestMatches([same, same], calls)).toEqual(["", ""]);
  });
});
