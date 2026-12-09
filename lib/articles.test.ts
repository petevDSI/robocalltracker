import { describe, expect, it } from "vitest";
import { STATES, nearby, questions, summary } from "./articles";

describe("state guides", () => {
  it("covers 50 states once each", () => {
    expect(new Set(STATES.map((s) => s.slug)).size).toBe(50);
  });
  it("every footnote points at a listed source", () => {
    for (const s of STATES) {
      const text = s.sections.map((x) => x.html).join("");
      const refs = [...[...text.matchAll(/#source-(\d+)/g)].map((m) => +m[1]), ...s.rows.flatMap((r) => r.refs), ...(s.quote ? [s.quote.ref] : [])];
      expect(refs.every((n) => n >= 1 && n <= s.sources.length), s.name).toBe(true);
    }
  });
  it("has related states, questions and a short description", () => {
    for (const s of STATES) {
      expect(nearby(s).every(Boolean), s.name).toBe(true);
      expect(questions(s).length).toBeGreaterThanOrEqual(3);
      expect(summary(s).length, s.name).toBeLessThanOrEqual(160);
    }
  });
  it("shows the North Carolina $10,000 claim first", () => {
    expect(STATES.find((s) => s.abbr === "NC")!.rows[0].amount).toBe("$10,000 per call");
  });
  it("carries no draft wording", () => {
    expect(JSON.stringify(STATES)).not.toMatch(/publication draft|image production|hero-image/i);
  });
});
