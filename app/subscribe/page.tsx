"use client";
import { useEffect, useState } from "react";
import { Page } from "@/components/ui";
import { PRETEND, PRICE, TEST_COPY } from "@/lib/paid";

const FEATURES = [
  "Access across your phone, laptop and tablet (still being built)",
  "Voicemail transcripts and automatic fill-in",
  "Call log screenshot reading",
  "Carrier lookups",
  "The filled-in FCC form",
  "The evidence packet for a lawyer",
];

export default function Subscribe() {
  const [pretend, setPretend] = useState(false);
  useEffect(() => setPretend(localStorage.getItem(PRETEND) === "1"), []);
  return (
    <Page title="Paid plan" sub="Not for sale yet. Checkout is still being built.">
      <div className="card">
        <p><b>{PRICE}</b></p>
        <ul>{FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="mute">Logging calls, playing your files, the FCC and FTC forms, copied summaries and your call list stay free.</p>
      </div>
      {TEST_COPY && (
        <div className="card">
          <p className="mute">{pretend ? "This browser is pretending to have paid. No money has moved." : "Test copy only. Opens the paid features in this browser so you can try them."}</p>
          <button type="button" className="btn" onClick={() => { if (pretend) localStorage.removeItem(PRETEND); else localStorage.setItem(PRETEND, "1"); document.cookie = `${PRETEND}=1; path=/; samesite=lax; max-age=${pretend ? 0 : 31536000}`; setPretend(!pretend); }}>
            {pretend ? "Lock them again" : "Test copy only: pretend I paid"}
          </button>
        </div>
      )}
    </Page>
  );
}
