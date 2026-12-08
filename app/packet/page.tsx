"use client";
import { useState } from "react";
import { Page, Task, useData } from "@/components/ui";
import { buildPacket } from "@/lib/packet";
import { warnings } from "@/lib/rules";
import { Locked, usePlan } from "@/components/Paid";
import { LOCKS } from "@/lib/paid";
import { callRows, csv } from "@/lib/report";

const CONTENTS = [
  ["Summary", "Your phone details and a timeline, in five sections"],
  ["Call log spreadsheet", "Every field, every version of your notes, and the flags"],
  ["Original files", "Unchanged, each with its fingerprint"],
  ["How to check the files", "Steps to confirm nothing was altered"],
];

export default function Packet() {
  const { data, error } = useData();
  const [status, setStatus] = useState("");
  const canDownload = usePlan()?.packet;
  const flags = data ? data.calls.reduce((n, c) => n + warnings(c, data.calls, data.phone).length, 0) : 0;

  function save(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const today = () => new Date().toISOString().slice(0, 10);
  function downloadList() {
    if (!data) return;
    save(new Blob([csv(callRows(data.calls, data.files, data.phone, data.lookups, data.managers))], { type: "text/csv" }), `robocall-list-${today()}.csv`);
  }

  async function download() {
    if (!data) return;
    setStatus("Building…");
    try {
      save(await buildPacket(data), `robocall-packet-${today()}.zip`);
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
          <p className="mute">Your records and files are saved in this browser. Clearing browser data erases them, so download often.{!LOCKS && " Free while we test."}</p>
          {canDownload ? (
            <button className="btn" onClick={download} disabled={!data?.calls.length}>Download packet (ZIP)</button>
          ) : (
            <Locked feature="The evidence packet">Download packet (ZIP)</Locked>
          )}
          <p><button type="button" className="link" onClick={downloadList} disabled={!data?.calls.length}>Download call list (spreadsheet, free)</button></p>
          {status && <p className="mute" role="status">{status}</p>}
        </div>
      </div>
    </Page>
  );
}
