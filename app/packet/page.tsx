"use client";
import { useState } from "react";
import { Page, Task, useData } from "@/components/ui";
import { buildPacket } from "@/lib/packet";
import { warnings } from "@/lib/rules";

const CONTENTS = [
  ["Summary", "Your phone details and a timeline, in five sections"],
  ["Call log spreadsheet", "Every field, every version of your notes, and the flags"],
  ["Original files", "Unchanged, each with its fingerprint"],
  ["How to check the files", "Steps to confirm nothing was altered"],
];

export default function Packet() {
  const { data, error } = useData();
  const [status, setStatus] = useState("");
  const flags = data ? data.calls.reduce((n, c) => n + warnings(c, data.calls, data.phone).length, 0) : 0;

  async function download() {
    if (!data) return;
    setStatus("Building…");
    try {
      const url = URL.createObjectURL(await buildPacket(data));
      const a = Object.assign(document.createElement("a"), { href: url, download: `robocall-packet-${new Date().toISOString().slice(0, 10)}.zip` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus("Downloaded. Keep a copy somewhere safe.");
    } catch {
      setStatus("Could not build the packet. Try on a computer if the recordings are large.");
    }
  }

  return (
    <Page title="Attorney packet" sub="Everything in one download, ready for a lawyer to review.">
      {error && <div className="note">{error}</div>}
      {data && !data.phone.dncProofId && <Task href="/phone" icon="shield" tone="warn" title="Do Not Call proof is missing" sub="You can still download without it" />}
      {flags > 0 && <div className="note">{flags} {flags === 1 ? "item is" : "items are"} flagged inside the packet so an attorney can check.</div>}
      <div className="cols">
        <div>{CONTENTS.map(([a, b]) => <div className="card" key={a}><b>{a}</b><br /><span className="mute">{b}</span></div>)}</div>
        <div className="card">
          <p className="mute">Your records and files are saved in this browser. Clearing browser data erases them, so download often. Free while we test.</p>
          <button className="btn" onClick={download} disabled={!data?.calls.length}>Download packet (ZIP)</button>
          {status && <p className="mute" role="status">{status}</p>}
        </div>
      </div>
    </Page>
  );
}
