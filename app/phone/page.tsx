"use client";
import { useState } from "react";
import { Page, useData } from "@/components/ui";
import { addFile, eraseEverything, savePhone } from "@/lib/store";
import type { Phone } from "@/lib/types";

export default function MyPhone() {
  const { data, error, reload } = useData();
  const [message, setMessage] = useState("");
  const [confirmErase, setConfirmErase] = useState(false);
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
          <button className="link" onClick={async () => { if (!confirmErase) return setConfirmErase(true); await eraseEverything(); location.assign("/calls"); }}>
            {confirmErase ? "Tap again to erase every call and file on this device" : "Erase everything on this device"}
          </button>
        </div>
      </div>
    </Page>
  );
}
