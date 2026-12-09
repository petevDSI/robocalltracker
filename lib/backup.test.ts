import { zipSync, strToU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { buildBackup, describeRestore, planRestore, readBackup } from "./backup";
import { sha256, type Data } from "./store";
import { EMPTY_PHONE, type Call, type EvidenceFile } from "./types";

const call = (o: Partial<Call>): Call => ({
  id: "c1", when: "2026-12-04T11:03", timeZone: "America/New_York", timeConfirmed: true, shown: "308-555-0182", callback: "", cnam: "", duration: "",
  outcome: "Voicemail", voice: "Not sure", askedStop: false, stopMethod: "", signs: [], company: "", nameSource: "", pitch: "", web: "", askedFor: [],
  money: "No", disruption: [], notes: [{ text: "hello", at: "2026-12-04T16:03:00Z" }], fileIds: [], createdAt: "2026-12-04T16:03:00Z", ...o,
});
const file = async (id: string, bytes: number[]): Promise<EvidenceFile> => {
  const blob = new Blob([new Uint8Array(bytes)], { type: "audio/mpeg" });
  return { id, name: `${id}.mp3`, type: "audio/mpeg", size: blob.size, sha256: await sha256(blob), lastModified: 1, addedAt: "2026-12-04T16:03:00Z", blob };
};
const data = (o: Partial<Data> = {}): Data => ({ calls: [], files: [], filings: [], phone: EMPTY_PHONE, lookups: {}, managers: {}, ...o });
const bytesOf = async (b: Blob) => [...new Uint8Array(await b.arrayBuffer())];

describe("backup and restore", () => {
  it("brings back calls, filings, files and fingerprints exactly", async () => {
    const f = await file("f1", [1, 2, 3, 250, 0, 7]);
    const src = data({ calls: [call({ fileIds: ["f1"], stopStatus: "yes", stopDate: "2026-12-01T09:00", autoFilled: ["shown"] })], files: [f], filings: [{ id: "g1", where: "FTC DoNotCall.gov", ref: "A1", date: "2026-12-05" }], phone: { ...EMPTY_PHONE, number: "704-555-0100", dncDate: "2020-01-02" } });
    const parsed = await readBackup(await buildBackup(src));
    expect(parsed.changedFiles).toEqual([]);
    expect(parsed.missingFiles).toEqual([]);
    expect(parsed.calls).toEqual(src.calls);
    expect(parsed.filings).toEqual(src.filings);
    expect(parsed.files[0].sha256).toBe(f.sha256);
    expect(await bytesOf(parsed.files[0].blob)).toEqual([1, 2, 3, 250, 0, 7]);
    const plan = planRestore(parsed, data());
    expect(plan.calls).toHaveLength(1);
    expect(plan.files).toHaveLength(1);
    expect(plan.phone?.number).toBe("704-555-0100");
    expect(describeRestore(plan, parsed)).toBe("Restored 1 call, 1 file and 1 filing.");
  });
  it("only adds: records already on this device are left alone", async () => {
    const src = data({ calls: [call({ id: "a" }), call({ id: "b" })], phone: { ...EMPTY_PHONE, number: "111" } });
    const parsed = await readBackup(await buildBackup(src));
    const here = data({ calls: [call({ id: "a", pitch: "edited here" })], phone: { ...EMPTY_PHONE, number: "222" } });
    const plan = planRestore(parsed, here);
    expect(plan.calls.map((c) => c.id)).toEqual(["b"]);
    expect(plan.already).toBe(1);
    expect(plan.phone).toBeUndefined();
    expect(describeRestore(plan, parsed)).toContain("1 call was already here and left alone.");
  });
  it("flags a file whose bytes no longer match the recorded fingerprint, and keeps the recorded one", async () => {
    const f = await file("f1", [9, 9, 9]);
    const good = await buildBackup(data({ calls: [call({ fileIds: ["f1"] })], files: [f] }));
    // Tamper: same manifest, different bytes.
    const { unzipSync } = await import("fflate");
    const entries = unzipSync(new Uint8Array(await good.arrayBuffer()));
    entries["files/f1"] = new Uint8Array([9, 9, 8]);
    const bad = new Blob([new Uint8Array(zipSync(entries))]);
    const parsed = await readBackup(bad);
    expect(parsed.changedFiles).toEqual(["f1.mp3"]);
    expect(parsed.files[0].sha256).toBe(f.sha256);
    expect(describeRestore(planRestore(parsed, data()), parsed)).toContain("no longer matched the fingerprint");
  });
  it("names files missing from the backup", async () => {
    const parsed = await readBackup(await buildBackup(data({ calls: [call({ fileIds: ["gone"] })] })));
    expect(parsed.missingFiles).toEqual(["gone"]);
  });
  it("refuses things that are not backups, in plain words", async () => {
    await expect(readBackup(new Blob(["nope"]))).rejects.toThrow("not a RoboCall Tracker backup");
    await expect(readBackup(new Blob([new Uint8Array(zipSync({ "backup.json": strToU8("{}") }))]))).rejects.toThrow("not a RoboCall Tracker backup");
    const future = JSON.stringify({ app: "robocalltracker", version: 99, calls: [], files: [], filings: [] });
    await expect(readBackup(new Blob([new Uint8Array(zipSync({ "backup.json": strToU8(future) }))]))).rejects.toThrow("newer version");
  });
  it("ignores malformed entries instead of crashing", async () => {
    const m = JSON.stringify({ app: "robocalltracker", version: 1, calls: [{ id: 5 }, call({ id: "ok" })], files: [{ id: "../x", sha256: "a" }], filings: [null] });
    const parsed = await readBackup(new Blob([new Uint8Array(zipSync({ "backup.json": strToU8(m) }))]));
    expect(parsed.calls.map((c) => c.id)).toEqual(["ok"]);
    expect(parsed.files).toEqual([]);
    expect(parsed.filings).toEqual([]);
  });
});
