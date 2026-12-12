"use client";
import { useState } from "react";
import { cleanFingerprint, sha256Hex } from "@/lib/hash";

type Row = { name: string; size: number; modified: string; hash: string };

export default function FingerprintTool() {
  const [rows, setRows] = useState<Row[]>([]);
  const [expected, setExpected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const want = cleanFingerprint(expected);

  async function pick(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    setError("");
    try {
      const out: Row[] = [];
      for (const f of Array.from(list)) out.push({ name: f.name, size: f.size, modified: new Date(f.lastModified).toLocaleString(), hash: await sha256Hex(f) });
      setRows(out);
    } catch {
      setError("This file could not be read. A very large file can run out of memory. Try a smaller one or another browser.");
    }
    setBusy(false);
  }

  return (
    <div className="tool">
      <label className="tool-field">
        <b>Choose a file</b>
        <input type="file" multiple onChange={(e) => pick(e.target.files)} />
      </label>
      <p className="tool-note">The file stays on this device. Nothing is uploaded.</p>
      <label className="tool-field">
        <b>Fingerprint to compare (optional)</b>
        <input type="text" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Paste the 64-character fingerprint from your packet" spellCheck={false} autoComplete="off" />
      </label>
      {expected.trim() && !want && <p role="status">That is not a single 64-character fingerprint yet.</p>}
      {busy && <p role="status">Reading…</p>}
      {error && <p role="alert">{error}</p>}
      {rows.map((r) => (
        <div key={r.name + r.hash} className="tool-out">
          <b>{r.name}</b>
          <span>{r.size.toLocaleString()} bytes · file date {r.modified}</span>
          <code>{r.hash}</code>
          {want && <p role="status"><b>{want === r.hash ? "Match." : "No match."}</b> {want === r.hash ? "This file's bytes are the same as the file that produced that fingerprint." : "This file's bytes differ from the file that produced that fingerprint, or the fingerprint came from a different file."}</p>}
          <button type="button" className="art-btn" onClick={() => navigator.clipboard?.writeText(r.hash).then(() => setCopied(r.hash), () => setCopied(""))}>{copied === r.hash ? "Copied" : "Copy fingerprint"}</button>
        </div>
      ))}
    </div>
  );
}
