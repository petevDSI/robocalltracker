import { strToU8, zipSync, type Zippable } from "fflate";
import { callRows, csv, summary } from "./report";
import type { Data } from "./store";
import { NOT_LEGAL } from "./notice";
import { sha256 } from "./store";
import { summaryHtml } from "./packetHtml";

const safe = (name: string) => name.replace(/[^\w.\- ]+/g, "_").replace(/^\.+/, "_").slice(-80);

export async function buildPacket({ calls, files, filings, phone, lookups, managers }: Data) {
  const zip: Zippable = {};
  const prints: { name: string; path: string; sha: string; match: boolean }[] = [];
  const manifest = [["File in packet", "Original name", "Bytes", "SHA-256 when added", "SHA-256 at export", "Match", "Added (UTC)"]];
  for (const f of files) {
    const path = `originals/${f.id.slice(0, 8)}-${safe(f.name)}`;
    const now = await sha256(f.blob);
    zip[path] = [new Uint8Array(await f.blob.arrayBuffer()), { level: 0 }];
    prints.push({ name: f.name, path, sha: now, match: now === f.sha256 });
    manifest.push([path, f.name, String(f.size), f.sha256, now, now === f.sha256 ? "Yes" : "NO", f.addedAt]);
  }
  zip["summary.html"] = strToU8(summaryHtml({ calls, files, filings, phone, lookups, managers }, prints));
  zip["summary.txt"] = strToU8(`RoboCall Tracker evidence summary\nExported ${new Date().toISOString()}\n${NOT_LEGAL}\n\n${summary(calls, files, filings, phone, managers)}\n`);
  zip["calls.csv"] = strToU8(csv(callRows(calls, files, phone, lookups, managers)));
  zip["filings.csv"] = strToU8(csv([["Sent to", "Confirmation or ticket", "Date"], ...filings.map((f) => [f.where, f.ref, f.date])]));
  zip["file-fingerprints.csv"] = strToU8(csv(manifest));
  zip["how-to-check-files.txt"] = strToU8(
    "Each file in the originals folder has a SHA-256 fingerprint in file-fingerprints.csv.\nMac:     shasum -a 256 FILE\nWindows: certutil -hashfile FILE SHA256\nIf the result matches, the file is the same as when it was added.\nThe fingerprint does not prove when the call happened or who made it.\n",
  );
  return new Blob([new Uint8Array(zipSync(zip))], { type: "application/zip" });
}
