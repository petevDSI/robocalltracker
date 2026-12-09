"use client";
import Link from "next/link";
import { useState } from "react";
import AccountButton from "@/components/AccountButton";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import { Locked, usePlan } from "@/components/Paid";
import { useData } from "@/components/ui";
import { LOCKS } from "@/lib/paid";
import { buildPacket } from "@/lib/packet";
import { callRows, csv } from "@/lib/report";
import { warnings } from "@/lib/rules";
import "../report/report.css";
import "../calls/calls.css";
import "./packet.css";
import { track } from "@/lib/track";

const CONTENTS = [
  ["Summary (PDF)", "Your phone details and a timeline, in five sections, ready to print."],
  ["Call log spreadsheet", "Every field, every version of your notes, and the flags."],
  ["Original files", "Unchanged, each with its fingerprint."],
  ["How to check the files", "Steps to confirm nothing was altered."],
];

export default function Packet() {
  const { data, error } = useData();
  const [status, setStatus] = useState("");
  const canDownload = usePlan()?.packet;
  const flags = data ? data.calls.reduce((n, c) => n + warnings(c, data.calls, data.phone).length, 0) : 0;
  const none = !data?.calls.length;

  function save(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const today = () => new Date().toISOString().slice(0, 10);
  function downloadList() {
    if (!data) return;
    save(new Blob([csv(callRows(data.calls, data.files, data.phone, data.lookups, data.managers))], { type: "text/csv" }), `robocall-list-${today()}.csv`);
    track("export_downloaded", { kind: "list" });
  }
  async function download() {
    if (!data) return;
    setStatus("Building…");
    try {
      save(await buildPacket(data), `robocall-packet-${today()}.zip`);
      track("export_downloaded", { kind: "packet" });
      setStatus("Downloaded. Keep a copy somewhere safe.");
    } catch {
      setStatus("Could not build the packet. Try on a computer if the recordings are large.");
    }
  }

  return (
    <div className="rpt">
      <header className="rpt-hero call-hero">
        <div className="rpt-col">
          <div className="top-row">
            <Link className="top-logo" href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
            <AccountButton />
          </div>
          <span className="hero-ic"><Icon name="box" /></span>
          <h1 className="calls-count">Evidence packet</h1>
          <p className="rpt-when">{data ? `${data.calls.length} ${data.calls.length === 1 ? "call" : "calls"} and ${data.files.length} ${data.files.length === 1 ? "file" : "files"}, in one download for a lawyer to review.` : "Loading…"}</p>
          <div className="calls-actions">
            {canDownload ? (
              <button type="button" className="rpt-pill solid" onClick={download} disabled={none}>Download packet (ZIP)</button>
            ) : (
              <Locked feature="The evidence packet" className="rpt-pill solid">Download packet (ZIP)</Locked>
            )}
          </div>
          {status && <p className="rpt-when" role="status">{status}</p>}
        </div>
      </header>

      <main id="content" tabIndex={-1} className="rpt-col">
        {error && <div className="note">{error}</div>}
        {data && !data.phone.dncProofId && (
          <Link className="calls-todo" href="/phone"><Icon name="shield" /><span>Do Not Call proof is missing. You can still download.</span><b aria-hidden="true">›</b></Link>
        )}
        {flags > 0 && <div className="note">{flags} {flags === 1 ? "item is" : "items are"} flagged inside the packet so an attorney can check.</div>}
        <section>
          <h2>What&apos;s inside</h2>
          <ul className="rpt-rows">{CONTENTS.map(([a, b]) => <li key={a}><div><b>{a}</b><span>{b}</span></div></li>)}</ul>
        </section>
        <section>
          <h2>Free</h2>
          <ul className="rpt-rows"><li><div><b>Call list</b><span>A spreadsheet of your calls.</span></div><button type="button" className="rpt-pill" onClick={downloadList} disabled={none}>Download</button></li></ul>
          <p className="rpt-fine">Your records and files are saved in this browser. Clearing browser data erases them. Download a backup from My phone often.{!LOCKS && " Free while we test."}</p>
        </section>
      </main>
    </div>
  );
}
