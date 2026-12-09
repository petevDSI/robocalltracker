"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { useData } from "@/components/ui";
import { STATES } from "@/lib/stats";
import { backupName, buildBackup, describeRestore, planRestore, readBackup } from "@/lib/backup";
import { full } from "@/lib/format";
import { addFile, applyRestore, eraseEverything, loadLastBackup, loadShareStats, savePhone, saveLastBackup, saveShareStats } from "@/lib/store";
import type { Phone } from "@/lib/types";
import { track } from "@/lib/track";

export default function MyPhone() {
  const { data, error, reload } = useData();
  const [message, setMessage] = useState("");
  const [confirmErase, setConfirmErase] = useState(false);
  const [share, setShare] = useState<boolean | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState("");
  const [working, setWorking] = useState(false);
  useEffect(() => { loadShareStats().then(setShare, () => setShare(false)); loadLastBackup().then(setLast, () => setLast("")); }, []);
  if (!data) return <Shell icon="phone" title="My phone" sub={error || "Loading…"} />;
  const phone = data.phone;
  const proof = data.files.find((f) => f.id === phone.dncProofId);

  async function update(change: Partial<Phone>) {
    await savePhone({ ...phone, ...change });
    setMessage("Saved.");
    await reload();
  }

  async function backUp() {
    setWorking(true);
    setBackupMsg("");
    try {
      const now = new Date();
      const blob = await buildBackup(data!, now);
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: backupName(now) }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      await saveLastBackup(now.toISOString());
      track("export_downloaded", { kind: "backup" });
      setLast(now.toISOString());
      setBackupMsg("Backup downloaded. Keep a copy somewhere other than this phone or computer.");
    } catch {
      setBackupMsg("Could not make the backup. The device may be low on memory. Try again with fewer files, or close other apps.");
    }
    setWorking(false);
  }

  async function restore(file: File) {
    setWorking(true);
    setBackupMsg("");
    try {
      const parsed = await readBackup(file);
      const plan = planRestore(parsed, data!);
      await applyRestore(plan);
      await reload();
      setBackupMsg(describeRestore(plan, parsed));
    } catch (e) {
      setBackupMsg(e instanceof Error && e.message ? e.message : "Could not restore that file. Nothing was changed.");
    }
    setWorking(false);
  }

  const since = last === null ? 0 : data.calls.filter((c) => !last || c.createdAt > last).length;

  return (
    <Shell icon="phone" title="My phone" sub="The details that go on every complaint.">
      <div>
        <div className="card">
          <div className="field"><label htmlFor="number">Your phone number</label><input id="number" inputMode="tel" defaultValue={phone.number} maxLength={40} onBlur={(e) => update({ number: e.target.value.trim() })} /></div>
          <div className="field"><label htmlFor="type">Line type</label><select id="type" value={phone.lineType} onChange={(e) => update({ lineType: e.target.value })}>{["Wireless", "Residential landline", "VoIP (internet phone)"].map((o) => <option key={o}>{o}</option>)}</select></div>
          <div className="field"><label htmlFor="carrier">Your phone carrier</label><input id="carrier" defaultValue={phone.carrier} maxLength={60} onBlur={(e) => update({ carrier: e.target.value.trim() })} /></div>
          <div className="field"><label htmlFor="state">Your state (optional)</label><select id="state" value={phone.state ?? ""} onChange={(e) => update({ state: e.target.value })}><option value="">Not set</option>{STATES.map((o) => <option key={o}>{o}</option>)}</select></div>
          <div className="field"><label htmlFor="dnc">On Do Not Call since</label><input id="dnc" type="date" defaultValue={phone.dncDate} onBlur={(e) => update({ dncDate: e.target.value })} /><a href="https://www.donotcall.gov/" target="_blank" rel="noopener noreferrer">Check or register at donotcall.gov</a></div>
          <div className="field"><label htmlFor="consent">Did you ever give these callers permission?</label><select id="consent" value={phone.consent} onChange={(e) => update({ consent: e.target.value })}>{["None that I know of", "Filled in a web form", "Entered a sweepstakes", "Did business with them", "Not sure"].map((o) => <option key={o}>{o}</option>)}</select></div>
          {message && <p className="ok" role="status">{message}</p>}
        </div>
        <div>
          <h2>Do Not Call proof</h2>
          {proof ? (
            <div className="card"><b>Proof attached</b><br /><span className="mute">{proof.name}</span></div>
          ) : (
            <label className="drop">
              <input type="file" accept="image/*,.pdf" onChange={async (e) => { const f = e.target.files?.[0]; if (f) await update({ dncProofId: (await addFile(f)).id }); }} />
              <b>Attach your confirmation</b><div className="mute">Screenshot or PDF</div>
            </label>
          )}
          <h2 id="backup">Back up your records</h2>
          <div className="card">
            <p className="mute">Your calls and files live only in this browser. Clearing browser data or losing the device erases them. A backup is one file with your calls, filings and original recordings and screenshots.</p>
            <p><b>{last === null ? "Checking…" : last ? `Last backup downloaded ${full(last)}.` : "No backup yet."}</b>{last !== null && since > 0 && <span className="mute"> {since} {since === 1 ? "call" : "calls"} saved since.</span>}</p>
            <button type="button" className="btn" disabled={working || !data.calls.length} onClick={backUp}>{working ? "Working…" : "Download a backup"}</button>
            <label className="drop">
              <input type="file" accept=".zip,application/zip" disabled={working} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) await restore(f); }} />
              <b>Restore from a backup</b><div className="mute">Adds what is missing from this device. Nothing already here is changed.</div>
            </label>
            <p className="mute">A backup can include recordings and phone numbers. Keep it private. Check that it works by restoring it once on a different browser.</p>
            {backupMsg && <p className="ok" role="status">{backupMsg}</p>}
          </div>
          <h2>Call statistics</h2>
          <div className="card">
            <label className="check">
              <input type="checkbox" checked={share ?? false} disabled={share === null} onChange={async (e) => { setShare(e.target.checked); await saveShareStats(e.target.checked); setMessage("Saved."); }} />
              Add new calls to our statistics
            </label>
            <p className="mute">For each new call we get the caller&apos;s numbers, date and hour, type of voice and your state if set. Not your name or number, recordings or notes. Turning this off stops future calls; what was already sent can&apos;t be removed.</p>
          </div>
          <button className="link" onClick={async () => { if (!confirmErase) return setConfirmErase(true); await eraseEverything(); location.assign("/calls"); }}>
            {confirmErase ? "Tap again to erase every call and file on this device" : "Erase everything on this device"}
          </button>
        </div>
      </div>
    </Shell>
  );
}
