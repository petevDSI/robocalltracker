import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { GROUPS, GUIDES, VIDEOS } from "./guides";

describe("guides", () => {
  it("lists every guide in the hub once", () => {
    const listed = GROUPS.flatMap(([, slugs]) => slugs).sort();
    expect(listed).toEqual(GUIDES.map((g) => g.slug).sort());
  });
  it("has unique titles and short descriptions", () => {
    expect(new Set(GUIDES.map((g) => g.seo_title)).size).toBe(GUIDES.length);
    for (const g of GUIDES) expect(g.description.length, g.slug).toBeLessThanOrEqual(160);
  });
  it("only links to pages that exist", () => {
    const ok = /^(https:\/\/|\/add$|\/packet$|\/report$|\/phone$|\/calls$|\/subscribe$|\/about$|\/privacy$|\/terms$|\/downloads\/[a-z-]+\.pdf$|\/articles\/robocall-laws\/north-carolina$|\/tools\/[a-z-]+$|\/resources\/)/;
    for (const g of GUIDES) for (const m of g.html.matchAll(/href="([^"]+)"/g)) expect(m[1], g.slug).toMatch(ok);
  });
  it("carries no draft wording", () => {
    expect(JSON.stringify(GUIDES)).not.toMatch(/status: "draft"|publication note|editorial note/i);
  });
  it("has a guide, a video file and a poster for every video", () => {
    for (const [slug, name] of Object.entries(VIDEOS)) {
      expect(GUIDES.some((g) => g.slug === slug), slug).toBe(true);
      for (const ext of ["mp4", "webp"]) expect(existsSync(`public/videos/${name}.${ext}`), name).toBe(true);
    }
  });
});
