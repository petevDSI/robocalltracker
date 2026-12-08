"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import CarrierLookup from "@/components/CarrierLookup";
import FccReport from "@/components/FccReport";
import { CopyButton, Page, useData } from "@/components/ui";
import { full } from "@/lib/format";
import { CARRIERS } from "@/lib/links";
import { facts } from "@/lib/report";
import { digits, dncCovered, findSensitiveNumber, missing, nameLabel, warnings } from "@/lib/rules";
import { deleteCall, saveCall } from "@/lib/store";
import type { EvidenceFile } from "@/lib/types";

function Evidence({ file }: { file: EvidenceFile }) {
  const url = useMemo(() => URL.createObjectURL(file.blob), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <div className="card">
      <b>{file.name}</b>
      {file.type.startsWith("audio/") && <audio controls src={url} style={{ width: "100%", marginTop: 8 }} />}
      {file.type.startsWith("image/") && <a className="link" href={url} target="_blank" rel="noopener">View picture</a>}
      <div className="prints" aria-hidden="true">
        {[...file.sha256.slice(0, 40)].map((x, i) => <i key={i} style={{ height: `${18 + parseInt(x, 16) * 5.4}%` }} />)}
      </div>
      <div className="mute">File fingerprint {file.sha256.slice(0, 16)}. It would change if the file did.</div>
    </div>
  );
}

export default function CallDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, reload } = useData();
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const call = data?.calls.find((c) => c.id === id);

  if (!data || !call) return <Page back title={data ? "Call not found" : "Loading…"} sub={error || (data ? "It may have been saved on a different device." : "")} />;

  const files = data.files.filter((f) => call.fileIds.includes(f.id));
  const gaps = missing(call, files.map((f) => f.type));
  const rows: [string, string][] = [
    ["What happened", call.outcome], ["Speaker", call.voice], ["Asked to stop", call.askedStop ? "Yes" : "No"], ["Call back", call.callback],
    ["Length", call.duration], ["Caller ID name", call.cnam], ["Stop method", call.stopMethod], ["Dialer signs", call.signs.join(", ")],
    ["Product pitched", call.pitch], ["Website or code", call.web], ["Name learned", call.nameSource], ["Asked for", call.askedFor.join(", ")],
    ["Money", call.money], ["Disruption", call.disruption.join(", ")], ["On Do Not Call 31+ days", dncCovered(data.phone.dncDate, call.when) ? "Yes" : "Not shown"],
  ];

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
    <Page back title={<span className="num">{call.shown}</span>} sub={full(call.when)}>
      <div className="cols">
        <div>
          <div className="card"><dl>{rows.filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
          {gaps.length > 0 && <p className="mute">Still missing: {gaps.join(", ")}.</p>}
          {warnings(call, data.calls, data.phone).map((w) => <div className="note" key={w}>{w}</div>)}
          {!call.timeConfirmed && <button className="btn" onClick={async () => { await saveCall({ ...call, timeConfirmed: true }); await reload(); }}>I checked: the date and time are right</button>}
          <h2>Who called</h2>
          <div className="card"><b>{call.company || "Not identified yet"}</b><br /><span className="pill warn">{nameLabel(call)}</span></div>
        </div>
        <div>
          <h2>Evidence</h2>
          {files.length ? files.map((f) => <Evidence key={f.id} file={f} />) : <div className="card">No file attached. You entered this call by hand.</div>}
          <h2>What they said</h2>
          {call.notes.map((n, i) => <div className="quote" key={n.at + i}><div className="mute">{i ? `Correction ${i}` : n.source ? "Machine transcript, kept as is" : "First version, kept as is"}</div>{n.text}</div>)}
          <form onSubmit={addNote} className="card">
            <label htmlFor="fix">{call.notes.length ? "Fix a mistake" : "Add what was said"}</label>
            <textarea key={call.notes.length} id="fix" name="fix" rows={4} maxLength={4000} defaultValue={call.notes.at(-1)?.text} />
            <button className="btn">Save</button>
            {message && <p className="mute" role="status">{message}</p>}
          </form>
          <h2>Report to the FCC</h2>
          <FccReport call={call} ownNumber={data.phone.number} managers={data.managers} />
          <h2>Report to a carrier</h2>
          {call.callback && <CarrierLookup key={`back-${call.id}`} title="Callback number" note="The line they want you to call. Usually the strongest lead, not proof this carrier placed the call." number={call.callback} saved={data.lookups[digits(call.callback)]} manager={data.managers[digits(call.callback)]} onSaved={reload} />}
          {digits(call.shown) !== digits(call.callback) && <CarrierLookup key={`shown-${call.id}`} title="Number shown" note="Caller ID can be faked. Do not assume this carrier placed the call." number={call.shown} saved={data.lookups[digits(call.shown)]} manager={data.managers[digits(call.shown)]} onSaved={reload} />}
          <div className="card">
            <p className="mute">Copy the facts, then paste them into the carrier&apos;s own form. A lookup shows who provides a number now, not who placed the call.</p>
            <CopyButton text={facts(call, data.phone, data.managers)} label="Copy facts for this report" />
            <details className="more"><summary>All carrier report pages, including your own carrier</summary>{CARRIERS.map(([n, u]) => <p key={n}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a></p>)}</details>
          </div>
          <button className="link" onClick={async () => { if (!confirmDelete) return setConfirmDelete(true); await deleteCall(call); router.push("/calls"); }}>
            {confirmDelete ? "Tap again to delete this call and its files for good" : "Delete this call"}
          </button>
        </div>
      </div>
    </Page>
  );
}
