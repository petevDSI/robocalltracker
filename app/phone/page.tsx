"use client";
import { useEffect, useState } from "react";
import { Page, useData } from "@/components/ui";
import { STATES } from "@/lib/stats";
import { addFile, eraseEverything, loadShareStats, savePhone, saveShareStats } from "@/lib/store";
import type { Phone } from "@/lib/types";
import { Locked, usePaid } from "@/components/Paid";
import { LOCKS } from "@/lib/paid";

export default function MyPhone() {
  const { data, error, reload } = useData();
  const [message, setMessage] = useState("");
  const paid = usePaid();
  const [confirmErase, setConfirmErase] = useState(false);
  const [share, setShare] = useState<boolean | null>(null);
  useEffect(() => { loadShareStats().then(setShare, () => setShare(false)); }, []);
  if (!data) return <Page title="My phone" sub={error || "Loading…"} />;
  const phone = data.phone;
  const proof = data.files.find((f) => f.id === phone.dncProofId);

  async function update(change: Partial<Phone>) {
    await savePhone({ ...phone, ...change });
    setMessage("Saved.");
    await reload();
  }

  return (
    <Page title="My phone" sub="The details that go on every complaint.">
      <div className="cols">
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
          {LOCKS && (
            <>
              <h2>All your devices</h2>
              <div className="card">
                {paid ? <p className="mute">Still being built. Your records are only in this browser for now.</p> : <Locked feature="Access across your devices">Use on all your devices</Locked>}
              </div>
            </>
          )}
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
    </Page>
  );
}
