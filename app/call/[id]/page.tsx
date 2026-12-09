"use client";
import Icon, { type IconName } from "@/components/Icon";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import AccountButton from "@/components/AccountButton";
import CarrierLookup from "@/components/CarrierLookup";
import FilePreview from "@/components/FilePreview";
import Logo from "@/components/Logo";
import { usePaid } from "@/components/Paid";
import { CopyButton, useData } from "@/components/ui";
import { fccLink } from "@/lib/fcc";
import { full } from "@/lib/format";
import { CARRIERS } from "@/lib/links";
import { facts } from "@/lib/report";
import { autoFilledText, digits, dncCovered, findSensitiveNumber, missing, nameLabel, stopText, warnings } from "@/lib/rules";
import { deleteCall, saveCall } from "@/lib/store";
import type { EvidenceFile } from "@/lib/types";
import "../../report/report.css";
import "./call.css";

function Evidence({ file }: { file: EvidenceFile }) {
  return (
    <div className="call-file">
      <b>{file.name}</b>
      <FilePreview blob={file.blob} name={file.name} type={file.type} />
      <div className="prints" aria-hidden="true">
        {[...file.sha256.slice(0, 40)].map((x, i) => <i key={i} style={{ height: `${18 + parseInt(x, 16) * 5.4}%` }} />)}
      </div>
      <p className="rpt-fine">File fingerprint {file.sha256.slice(0, 16)}. It would change if the file did.</p>
    </div>
  );
}

function Hero({ icon = "phone", children }: { icon?: IconName; children: React.ReactNode }) {
  return (
    <header className="rpt-hero call-hero">
      <div className="rpt-col">
        <div className="top-row">
          <Link className="top-logo" href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
          <AccountButton />
        </div>
        <Link className="call-back" href="/calls">‹ All calls</Link>
        <span className="hero-ic"><Icon name={icon} /></span>
        {children}
      </div>
    </header>
  );
}

export default function CallDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, reload } = useData();
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const call = data?.calls.find((c) => c.id === id);
  const paid = usePaid();
  const fccUrl = data && call && paid ? fccLink(call, data.phone.number, data.managers) : undefined;

  if (!data || !call)
    return (
      <div className="rpt">
        <Hero>
          <h1 className="call-number">{data ? "Call not found" : "Loading…"}</h1>
          <p className="rpt-when">{error || (data ? "It may have been saved on a different device." : "")}</p>
        </Hero>
      </div>
    );

  const files = data.files.filter((f) => call.fileIds.includes(f.id));
  const gaps = missing(call, files.map((f) => f.type));
  // The unconfirmed date has its own button at the top.
  const flags = warnings({ ...call, timeConfirmed: true }, data.calls, data.phone);
  const rows = ([
    ["Who called", `${call.company || "Not identified yet"}${call.company ? ` (${nameLabel(call).toLowerCase()})` : ""}`],
    ["What happened", call.outcome], ["Speaker", call.voice], ["Call back", call.callback], ["Length", call.duration],
    ["Caller ID name", call.cnam], ["Product pitched", call.pitch], ["Website or code", call.web], ["Name learned", call.nameSource], ["Read automatically from your files", autoFilledText(call)],
    ["Asked to stop", stopText(call)], ["Stop method", call.stopMethod], ["Stop request sent to", call.stopRecipient ?? ""], ["Dialer signs", call.signs.join(", ")],
    ["Asked for", call.askedFor.join(", ")], ["Money", call.money === "No" ? "" : call.money], ["Disruption", call.disruption.join(", ")],
    ["On Do Not Call 31+ days", dncCovered(data.phone.dncDate, call.when) ? "Yes" : ""],
  ] as [string, string][]).filter(([, v]) => v);
  const latest = call.notes.at(-1);
  const label = (i: number) => (i ? `Correction ${i}` : call.notes[i].source ? "Machine transcript, kept as is" : "First version, kept as is");

  async function addNote(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("fix") ?? "").trim();
    if (!text || text === call!.notes.at(-1)?.text) return setMessage("Change the text first.");
    if (findSensitiveNumber(text)) return setMessage("Remove card or Social Security numbers first.");
    await saveCall({ ...call!, notes: [...call!.notes, { text, at: new Date().toISOString() }] });
    setMessage("Saved. Earlier versions are kept.");
    await reload();
  }

  return (
    <div className="rpt">
      <Hero icon={call.outcome === "Voicemail" ? "mic" : "phone"}>
        <h1 className="call-number">{call.shown}</h1>
        <p className="rpt-when">{full(call.when)}</p>
        <p className="call-actions"><Link className="rpt-pill" href={`/report?call=${call.id}`}>Report this call</Link></p>
        {!call.timeConfirmed && (
          <div className="rpt-check">
            <span>Check this date and time against your phone&apos;s call log.</span>
            <button type="button" onClick={async () => { await saveCall({ ...call, timeConfirmed: true }); await reload(); }}>They&apos;re right</button>
          </div>
        )}
      </Hero>

      <main id="content" tabIndex={-1} className="rpt-col">
        {flags.length > 0 && <ul className="call-flags">{flags.map((w) => <li key={w}>{w}</li>)}</ul>}

        <section>
          <h2>Evidence</h2>
          {files.length ? files.map((f) => <Evidence key={f.id} file={f} />) : <p className="rpt-fine">No file attached. You entered this call by hand.</p>}
          {gaps.length > 0 && <p className="rpt-fine">Still missing: {gaps.join(", ")}.</p>}
        </section>

        <section>
          <h2>What they said</h2>
          {latest && (
            <blockquote className="call-quote">
              <p>{latest.text}</p>
              <cite>{label(call.notes.length - 1)}</cite>
            </blockquote>
          )}
          {call.notes.length > 1 && (
            <details className="rpt-more">
              <summary>Earlier versions</summary>
              {call.notes.slice(0, -1).map((n, i) => <blockquote className="call-quote" key={n.at + i}><p>{n.text}</p><cite>{label(i)}</cite></blockquote>)}
            </details>
          )}
          <details className="rpt-more">
            <summary>{latest ? "Fix a mistake" : "Add what was said"}</summary>
            <form onSubmit={addNote}>
              <textarea key={call.notes.length} name="fix" aria-label="What was said" rows={5} maxLength={4000} defaultValue={latest?.text} />
              <button className="btn">Save</button>
            </form>
          </details>
          {message && <p className="rpt-fine" role="status">{message}</p>}
        </section>

        <section>
          <h2>Details</h2>
          <dl className="call-details">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>

        <section>
          <details className="rpt-more">
            <summary>Trace the carrier</summary>
            <p className="rpt-fine">A lookup shows who provides a number now, not who placed the call.</p>
            {call.callback && <CarrierLookup key={`back-${call.id}`} title="Callback number" note="The line they want you to call. Usually the strongest lead, not proof this carrier placed the call." number={call.callback} saved={data.lookups[digits(call.callback)]} manager={data.managers[digits(call.callback)]} fccUrl={fccUrl} onSaved={reload} />}
            {digits(call.shown) !== digits(call.callback) && <CarrierLookup key={`shown-${call.id}`} title="Number shown" note="Caller ID can be faked. Do not assume this carrier placed the call." number={call.shown} saved={data.lookups[digits(call.shown)]} manager={data.managers[digits(call.shown)]} fccUrl={fccUrl} onSaved={reload} />}
            <p className="rpt-fine">Copy the facts, then paste them into the carrier&apos;s own form.</p>
            <CopyButton text={facts(call, data.phone, data.managers)} label="Copy facts for this report" />
            <ul className="rpt-carriers">{CARRIERS.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a></li>)}</ul>
          </details>
          <button className="link call-delete" onClick={async () => { if (!confirmDelete) return setConfirmDelete(true); await deleteCall(call); router.push("/calls"); }}>
            {confirmDelete ? "Tap again to delete this call and its files for good" : "Delete this call"}
          </button>
        </section>
      </main>
    </div>
  );
}
