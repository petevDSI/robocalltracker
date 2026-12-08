import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { buildPacket } from "./packet";
import { csv } from "./report";
import { sha256 } from "./store";
import { EMPTY_PHONE } from "./types";

describe("attorney packet", () => {
  it("keeps original bytes and records a matching fingerprint", async () => {
    const blob = new Blob(["fake audio bytes"]);
    const file = { id: "abcdef12-0000", name: "../vm 1.m4a", type: "audio/mp4", size: blob.size, sha256: await sha256(blob), lastModified: 0, addedAt: "2026-12-07T00:00:00Z", blob };
    const zip = unzipSync(new Uint8Array(await (await buildPacket({ calls: [], files: [file], filings: [], phone: EMPTY_PHONE, lookups: {}, managers: {} })).arrayBuffer()));
    const path = Object.keys(zip).find((p) => p.startsWith("originals/"))!;
    expect(path).not.toContain("..\/");
    expect(strFromU8(zip[path])).toBe("fake audio bytes");
    expect(strFromU8(zip["file-fingerprints.csv"])).toContain('"Yes"');
    expect(Object.keys(zip)).toContain("summary.txt");
  });
  it("neutralizes spreadsheet formulas", () => {
    expect(csv([["=HYPERLINK(1)", 'say "hi"']])).toBe('"\'=HYPERLINK(1)","say ""hi"""');
  });
});
