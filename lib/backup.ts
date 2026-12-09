import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from "fflate";
import type { Lookup } from "./carrier";
import { sha256 } from "./store";
import type { Data } from "./store";
import type { Managers } from "./tollfree";
import { EMPTY_PHONE, type Call, type EvidenceFile, type Filing, type Phone } from "./types";

/** A backup is one ZIP: backup.json holds the records, files/<id> holds each original byte for byte. */
export const BACKUP_VERSION = 1;

type FileMeta = Omit<EvidenceFile, "blob">;
type Manifest = { app: "robocalltracker"; version: number; createdAt: string; calls: Call[]; filings: Filing[]; phone: Phone; lookups: Record<string, Lookup>; managers: Managers; files: FileMeta[] };

export const backupName = (now = new Date()) => `robocalltracker-backup-${now.toISOString().slice(0, 10)}.zip`;

export async function buildBackup({ calls, files, filings, phone, lookups, managers }: Data, now = new Date()): Promise<Blob> {
  const zip: Zippable = {};
  const meta: FileMeta[] = [];
  for (const { blob, ...m } of files) {
    zip[`files/${m.id}`] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
    meta.push(m);
  }
  const manifest: Manifest = { app: "robocalltracker", version: BACKUP_VERSION, createdAt: now.toISOString(), calls, filings, phone, lookups, managers, files: meta };
  zip["backup.json"] = strToU8(JSON.stringify(manifest));
  zip["README.txt"] = strToU8(
    "RoboCall Tracker backup.\nIt holds your calls, filings, phone details and the original files you added. It can include recordings, screenshots and phone numbers, so keep it private.\nTo restore it, open robocalltracker.com, go to My phone and choose Restore from a backup.\nEach original is kept byte for byte. Its SHA-256 fingerprint from when you added it is in backup.json.\n",
  );
  return new Blob([new Uint8Array(zipSync(zip))], { type: "application/zip" });
}

export type Parsed = { createdAt: string; calls: Call[]; filings: Filing[]; phone: Phone; lookups: Record<string, Lookup>; managers: Managers; files: EvidenceFile[]; changedFiles: string[]; missingFiles: string[] };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown) => typeof v === "string";

/** Reads a backup ZIP and checks each original against the fingerprint recorded when it was added. Throws a message fit to show. */
export async function readBackup(source: Blob): Promise<Parsed> {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(new Uint8Array(await source.arrayBuffer()));
  } catch {
    throw new Error("That file is not a RoboCall Tracker backup.");
  }
  let m: unknown;
  try {
    m = JSON.parse(strFromU8(entries["backup.json"] ?? new Uint8Array()));
  } catch {
    throw new Error("That file is not a RoboCall Tracker backup.");
  }
  if (!isObj(m) || m.app !== "robocalltracker" || !Array.isArray(m.calls) || !Array.isArray(m.files) || !Array.isArray(m.filings)) throw new Error("That file is not a RoboCall Tracker backup.");
  if (typeof m.version !== "number" || m.version > BACKUP_VERSION) throw new Error("This backup was made by a newer version of RoboCall Tracker. Reload the site and try again.");

  const calls = m.calls.filter((c): c is Call => isObj(c) && text(c.id) && text(c.when) && text(c.shown) && Array.isArray(c.fileIds) && Array.isArray(c.notes));
  const filings = m.filings.filter((f): f is Filing => isObj(f) && text(f.id));
  const files: EvidenceFile[] = [];
  const changedFiles: string[] = [];
  const present = new Set<string>();
  for (const f of m.files) {
    if (!isObj(f) || !text(f.id) || !/^[\w-]+$/.test(f.id) || !text(f.sha256)) continue;
    const bytes = entries[`files/${f.id}`];
    if (!bytes) continue;
    const blob = new Blob([bytes as Uint8Array<ArrayBuffer>], { type: text(f.type) ? f.type : "application/octet-stream" });
    present.add(f.id);
    if ((await sha256(blob)) !== f.sha256) changedFiles.push(text(f.name) ? f.name : f.id);
    files.push({ id: f.id, name: text(f.name) ? f.name : f.id, type: blob.type, size: blob.size, sha256: f.sha256, lastModified: Number(f.lastModified) || 0, addedAt: text(f.addedAt) ? f.addedAt : "", blob });
  }
  const missingFiles = [...new Set(calls.flatMap((c) => c.fileIds).filter((id) => !present.has(id)))];
  return {
    createdAt: text(m.createdAt) ? m.createdAt : "",
    calls, filings, files, changedFiles, missingFiles,
    phone: isObj(m.phone) ? { ...EMPTY_PHONE, ...(m.phone as Partial<Phone>) } : EMPTY_PHONE,
    lookups: isObj(m.lookups) ? (m.lookups as Record<string, Lookup>) : {},
    managers: isObj(m.managers) ? (m.managers as Managers) : {},
  };
}

export type Plan = { calls: Call[]; files: EvidenceFile[]; filings: Filing[]; phone?: Phone; lookups: Record<string, Lookup>; managers: Managers; already: number };

const blankPhone = (p: Phone) => !p.number && !p.dncDate && !p.dncProofId;

/** Restoring only adds. Anything already on this device is left exactly as it is. */
export function planRestore(b: Parsed, here: Data): Plan {
  const haveCall = new Set(here.calls.map((c) => c.id));
  const haveFile = new Set(here.files.map((f) => f.id));
  const haveFiling = new Set(here.filings.map((f) => f.id));
  const calls = b.calls.filter((c) => !haveCall.has(c.id));
  return {
    calls,
    files: b.files.filter((f) => !haveFile.has(f.id)),
    filings: b.filings.filter((f) => !haveFiling.has(f.id)),
    phone: blankPhone(here.phone) && !blankPhone(b.phone) ? b.phone : undefined,
    lookups: Object.fromEntries(Object.entries(b.lookups).filter(([k]) => !(k in here.lookups))),
    managers: Object.fromEntries(Object.entries(b.managers).filter(([k]) => !(k in here.managers))),
    already: b.calls.length - calls.length,
  };
}

export const describeRestore = (p: Plan, b: Parsed) => {
  const n = (k: number, one: string, many = one + "s") => `${k} ${k === 1 ? one : many}`;
  const parts = [`Restored ${n(p.calls.length, "call")}, ${n(p.files.length, "file")} and ${n(p.filings.length, "filing")}.`];
  if (p.already) parts.push(`${n(p.already, "call")} ${p.already === 1 ? "was" : "were"} already here and left alone.`);
  if (b.changedFiles.length) parts.push(`${n(b.changedFiles.length, "file")} no longer matched the fingerprint recorded when added (${b.changedFiles.slice(0, 3).join(", ")}${b.changedFiles.length > 3 ? ", …" : ""}). They were restored as they are, and the packet will flag them.`);
  if (b.missingFiles.length) parts.push(`${n(b.missingFiles.length, "file")} named in your calls were missing from the backup.`);
  return parts.join(" ");
};
