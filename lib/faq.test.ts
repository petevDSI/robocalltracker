import { describe, expect, it } from "vitest";
import { FAQ, plainText } from "./faq";
import { PRICE } from "./paid";

const all = FAQ.flatMap((g) => g.items);

describe("faq", () => {
  it("has unique questions", () => expect(new Set(all.map((x) => x.q)).size).toBe(all.length));
  it("quotes the live price", () => expect(all.some((x) => x.a.includes(PRICE))).toBe(true));
  it("never promises money or calls the app free-test", () => {
    expect(all.map((x) => x.a).join(" ")).not.toMatch(/test version|not yet for sale|planned paid/i);
  });
  it("only links to pages that exist", () => {
    for (const x of all) for (const m of x.a.matchAll(/\]\(([^)]+)\)/g)) expect(m[1]).toMatch(/^\/(subscribe|privacy|about|articles\/robocall-laws|resources\/[a-z-]+)$/);
    expect(plainText("a [b](/c) d")).toBe("a b d");
  });
});
