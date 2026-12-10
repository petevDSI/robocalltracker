"use client";
// A user's calls and files are kept in this browser (IndexedDB). The one thing sent out is sendStat, below.
import type { Plan } from "./backup";
import type { Lookup } from "./carrier";
import type { Stat } from "./stats";
import type { Manager, Managers } from "./tollfree";
import { EMPTY_PHONE, type Call, type EvidenceFile, type Filing, type Phone } from "./types";

type Stores = "calls" | "files" | "filings" | "settings";
let opening: Promise<IDBDatabase> | undefined;

function open() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("robocalltracker", 1);
    req.onupgradeneeded = () => {
      for (const name of ["calls", "files", "filings"]) req.result.createObjectStore(name, { keyPath: "id" });
      req.result.createObjectStore("settings");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return opening;
}

async function run<T>(store: Stores, mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const database = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = database.transaction(store, mode);
    const req = op(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export type Data = { calls: Call[]; files: EvidenceFile[]; filings: Filing[]; phone: Phone; lookups: Record<string, Lookup>; managers: Managers };

export async function loadData(): Promise<Data> {
  const [calls, files, filings, phone] = await Promise.all([
    run<Call[]>("calls", "readonly", (s) => s.getAll()),
    run<EvidenceFile[]>("files", "readonly", (s) => s.getAll()),
    run<Filing[]>("filings", "readonly", (s) => s.getAll()),
    run<Phone | undefined>("settings", "readonly", (s) => s.get("phone")),
  ]);
  const lookups = (await run<Record<string, Lookup> | undefined>("settings", "readonly", (s) => s.get("lookups"))) ?? {};
  const managers = (await run<Managers | undefined>("settings", "readonly", (s) => s.get("managers"))) ?? {};
  calls.sort((a, b) => b.when.localeCompare(a.when));
  return { calls, files, filings, phone: phone ?? EMPTY_PHONE, lookups, managers };
}

export async function saveLookup(number: string, lookup: Lookup) {
  const all = (await run<Record<string, Lookup> | undefined>("settings", "readonly", (s) => s.get("lookups"))) ?? {};
  await run("settings", "readwrite", (s) => s.put({ ...all, [number]: lookup }, "lookups"));
}

export async function saveManager(number: string, manager: Manager) {
  const all = (await run<Managers | undefined>("settings", "readonly", (s) => s.get("managers"))) ?? {};
  await run("settings", "readwrite", (s) => s.put({ ...all, [number]: manager }, "managers"));
}

export const countCalls = () => run<number>("calls", "readonly", (s) => s.count());
export const saveCall = (call: Call) => run("calls", "readwrite", (s) => s.put(call));
export const saveFiling = (filing: Filing) => run("filings", "readwrite", (s) => s.put(filing));
export const savePhone = (phone: Phone) => run("settings", "readwrite", (s) => s.put(phone, "phone"));

/** On unless the user has turned it off. */
export const loadShareStats = async () => (await run<boolean | undefined>("settings", "readonly", (s) => s.get("shareStats"))) ?? true;
export const saveShareStats = (on: boolean) => run("settings", "readwrite", (s) => s.put(on, "shareStats"));

/** Best effort: a failure here must never affect the saved call. */
export const sendStat = (stat: Stat) =>
  void fetch("/api/stats", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(stat), keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {});

export async function deleteCall(call: Call) {
  const others = (await run<Call[]>("calls", "readonly", (s) => s.getAll())).filter((c) => c.id !== call.id);
  for (const id of call.fileIds) if (!others.some((c) => c.fileIds.includes(id))) await run("files", "readwrite", (s) => s.delete(id));
  await run("calls", "readwrite", (s) => s.delete(call.id));
}

export const sha256 = async (blob: Blob) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

/** Stores the original bytes plus their fingerprint. Files are added, never rewritten. */
export async function addFile(file: File): Promise<EvidenceFile> {
  const record: EvidenceFile = {
    id: crypto.randomUUID(),
    name: file.name,
    type: file.type || guessType(file.name),
    size: file.size,
    sha256: await sha256(file),
    lastModified: file.lastModified,
    addedAt: new Date().toISOString(),
    blob: file,
  };
  await run("files", "readwrite", (s) => s.add(record));
  await navigator.storage?.persist?.().catch(() => false);
  return record;
}

const guessType = (name: string) =>
  /\.(m4a|mp3|wav|amr|aac|caf|ogg)$/i.test(name) ? "audio/unknown" : /\.(png|jpe?g|heic|webp)$/i.test(name) ? "image/unknown" : "application/octet-stream";

/** When the person last downloaded a backup on this device (ISO time), or "" if never. */
export const loadLastBackup = async () => (await run<string | undefined>("settings", "readonly", (s) => s.get("lastBackup"))) ?? "";
export const saveLastBackup = (iso: string) => run("settings", "readwrite", (s) => s.put(iso, "lastBackup"));

/** Files waiting to be added to a call: shared from another app, or picked from the emailed list.
 *  public/sw.js writes the same record, so change both together. */
export type Pending = { files: File[]; keys: string[] };
export const loadPending = async () => (await run<Pending | undefined>("settings", "readonly", (s) => s.get("pending"))) ?? { files: [], keys: [] };
export const savePending = (pending: Pending) => run("settings", "readwrite", (s) => s.put(pending, "pending"));
export const clearPending = () => run("settings", "readwrite", (s) => s.delete("pending"));

/** Emailed files already saved to a call on this device, so they are not offered as new again. */
export const loadTaken = async () => (await run<string[] | undefined>("settings", "readonly", (s) => s.get("taken"))) ?? [];
export const markTaken = async (keys: string[]) => {
  const all = [...new Set([...(await loadTaken()), ...keys])];
  await run("settings", "readwrite", (s) => s.put(all, "taken"));
};

/** Adds what a backup holds that this device lacks. Nothing already here is changed. */
export async function applyRestore(plan: Plan) {
  for (const f of plan.files) await run("files", "readwrite", (s) => s.add(f));
  for (const c of plan.calls) await run("calls", "readwrite", (s) => s.add(c));
  for (const f of plan.filings) await run("filings", "readwrite", (s) => s.add(f));
  if (plan.phone) await savePhone(plan.phone);
  const lookups = (await run<Record<string, Lookup> | undefined>("settings", "readonly", (s) => s.get("lookups"))) ?? {};
  await run("settings", "readwrite", (s) => s.put({ ...plan.lookups, ...lookups }, "lookups"));
  const managers = (await run<Managers | undefined>("settings", "readonly", (s) => s.get("managers"))) ?? {};
  await run("settings", "readwrite", (s) => s.put({ ...plan.managers, ...managers }, "managers"));
  await navigator.storage?.persist?.().catch(() => false);
}

export async function eraseEverything() {
  const shareStats = await loadShareStats();
  for (const store of ["calls", "files", "filings", "settings"] as const) await run(store, "readwrite", (s) => s.clear());
  await saveShareStats(shareStats); // erasing data must not switch statistics back on
}
