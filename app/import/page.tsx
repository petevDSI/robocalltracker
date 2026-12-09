"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FilePreview from "@/components/FilePreview";
import Working from "@/components/Working";
import { Locked, usePaid } from "@/components/Paid";
import UploadHelp from "@/components/UploadHelp";
import Link from "next/link";
import Shell from "@/components/Shell";
import { useData } from "@/components/ui";
import { notesFor, type Suggestions } from "@/lib/autofill";
import { dateOnly, timeZone } from "@/lib/format";
import { findCalls, suggestMatches, type Found, type Row } from "@/lib/match";
import { digits } from "@/lib/rules";
import { shrink } from "@/lib/shrink";
import { toStat } from "@/lib/stats";
import { addFile, loadShareStats, saveCall, saveShareStats, sendStat } from "@/lib/store";
import type { Call } from "@/lib/types";

const CONSENT = "autofill-ok"; // the same choice as on Add a call

type Draft = Found & { save: boolean; outcome: string; manual?: boolean };
type Recording = { file: File; seconds: number; words: string; fields: Suggestions; call: string; suggested: boolean; confirmed: boolean };

const lengthOf = (file: File) =>
  new Promise<number>((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (n: number) => { clearTimeout(timer); URL.revokeObjectURL(url); resolve(Number.isFinite(n) ? n : 0); };
    const timer = setTimeout(() => done(0), 5000);
    audio.onloadedmetadata = () => done(audio.duration);
    audio.onerror = () => done(0);
    audio.src = url;
  });

async function post(url: string, name: string, file: Blob, filename: string) {
  const body = new FormData();
  body.append(name, file, filename);
  const res = await fetch(url, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function Import() {
  const router = useRouter();
  const { data } = useData();
  const [shots, setShots] = useState<File[]>([]);
  const [audio, setAudio] = useState<File[]>([]);
  const [calls, setCalls] = useState<Draft[] | null>(null);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(0);
  const paid = usePaid();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [share, setShare] = useState<boolean | null>(null);
  useEffect(() => { loadShareStats().then(setShare, () => setShare(false)); }, []);

  async function read() {
    localStorage.setItem(CONSENT, "yes");
    setBusy(true);
    setError("");
    setDone(0);
    const failed: string[] = [];
    const rows: Row[] = [];
    for (const [i, file] of shots.entries()) {
      setStatus(`Reading picture ${i + 1} of ${shots.length}…`);
      try {
        const found = await post("/api/read-log", "screenshot", await shrink(file), "screenshot.jpg");
        rows.push(...(found.rows as Row[]).map((r) => ({ ...r, shot: i })));
      } catch {
        failed.push(file.name);
      }
      setDone((n) => n + 1);
    }
    const heard: Recording[] = [];
    for (const [i, file] of audio.entries()) {
      setStatus(`Listening to voicemail ${i + 1} of ${audio.length}…`);
      const rec: Recording = { file, seconds: await lengthOf(file), words: "", fields: {}, call: "", suggested: false, confirmed: false };
      try {
        const result = await post("/api/autofill", "recording", file, file.name);
        rec.words = result.transcript;
        rec.fields = result.fields;
      } catch {
        failed.push(file.name);
      }
      heard.push(rec);
      setDone((n) => n + 1);
    }
    const found = findCalls(rows);
    const picks = suggestMatches(heard, found);
    setRecordings(heard.map((r, i) => ({ ...r, call: picks[i], suggested: !!picks[i] })));
    setCalls(found.map((c) => ({ ...c, save: false, outcome: c.voicemail ? "Voicemail" : "Missed call" })));
    setStatus("");
    if (failed.length) setError(`Could not read: ${failed.join(", ")}. Add those calls one at a time.`);
    setBusy(false);
  }

  const editCall = (key: string, change: Partial<Draft>) => setCalls((all) => all!.map((c) => (c.key === key ? { ...c, ...change } : c)));
  const editRec = (i: number, change: Partial<Recording>) => setRecordings((all) => all.map((r, n) => (n === i ? { ...r, ...change } : r)));
  /** Link a recording to a call, or to a new one the pictures did not show. */
  function pick(i: number, value: string) {
    let key = value;
    if (value === "new") {
      key = `new-${crypto.randomUUID()}`;
      const added: Draft = { key, manual: true, number: "", date: "", time: "", dateGuessed: false, seconds: Math.round(recordings[i].seconds), words: "", voicemail: true, shots: [], save: false, outcome: "Voicemail" };
      setCalls((all) => [...all!, added]);
    }
    // An entry the user opened and never typed in is thrown away.
    const old = recordings[i].call;
    setCalls((all) => all!.filter((c) => !(c.key === old && old !== key && c.manual && !c.number && !c.date && !c.time)));
    editRec(i, { call: key, suggested: false, confirmed: false });
  }
  /** The same fields appear on the voicemail card and in the call list. */
  const fields = (c: Draft, id: string) => (
    <>
      {c.manual && <div className="field"><label htmlFor={`${id}-number`}>Number that called</label><input id={`${id}-number`} inputMode="tel" autoComplete="off" maxLength={40} value={c.number} onChange={(e) => editCall(c.key, { number: e.target.value })} /></div>}
      <div className="field"><label htmlFor={`${id}-date`}>Date of the call</label><input id={`${id}-date`} type="date" value={c.date} onChange={(e) => editCall(c.key, { date: e.target.value, dateGuessed: false })} /></div>
      {c.dateGuessed && <p className="mute">Date worked out from the weekday on another screenshot. Check it.</p>}
      <div className="field"><label htmlFor={`${id}-time`}>Time of the call</label><input id={`${id}-time`} type="time" value={c.time} onChange={(e) => editCall(c.key, { time: e.target.value })} /></div>
      {!c.time && <p className="mute">Not filled in. Open the call on your phone to see it.</p>}
    </>
  );
  const name = (c: Draft) => `${c.number || "New call"}, ${c.date ? dateOnly(c.date) : "no date"}${c.time ? ` ${c.time}` : ""}`;
  const saved = (c: Draft) => !!data?.calls.some((x) => digits(x.shown) === digits(c.number) && x.when.startsWith(`${c.date}T${c.time}`) && c.date !== "");
  const chosen = calls?.filter((c) => c.save) ?? [];

  async function save() {
    if (chosen.some((c) => digits(c.number).length !== 10)) return setError("Enter the 10-digit number for each ticked call.");
    const gap = chosen.find((c) => !c.date || !c.time);
    if (gap) return setError(`Enter the date and time for ${gap.number}, or untick it.`);
    const unsure = recordings.find((r) => !r.confirmed && chosen.some((c) => c.key === r.call));
    if (unsure) return setError(`Listen to ${unsure.file.name} and tick the box, or set it to "Not sure".`);
    setBusy(true);
    setError("");
    try {
      const pictureIds = new Map<number, string>(); // one stored copy per picture, shared by its calls
      for (const c of chosen) {
        const fileIds: string[] = [];
        const mine = recordings.filter((r) => r.call === c.key && r.confirmed);
        for (const r of mine) fileIds.push((await addFile(r.file)).id);
        for (const i of c.shots) {
          if (!pictureIds.has(i)) pictureIds.set(i, (await addFile(shots[i])).id);
          fileIds.push(pictureIds.get(i)!);
        }
        const heard = mine[0];
        const f = heard?.fields ?? {};
        const at = new Date().toISOString();
        const call: Call = {
          id: crypto.randomUUID(), when: `${c.date}T${c.time}`, timeZone: timeZone(), timeConfirmed: false,
          shown: c.number, callback: f.callback ?? "", cnam: "", duration: c.seconds ? `${c.seconds} sec` : "",
          outcome: mine.length ? "Voicemail" : c.outcome, voice: "Not sure", askedStop: false, stopMethod: "", signs: [],
          company: f.company ?? "", nameSource: f.company ? "Stated on the call" : "", pitch: f.pitch ?? "", web: f.web ?? "",
          askedFor: f.askedFor ?? [], money: "No", disruption: [], notes: notesFor("", heard?.words ?? "", at), fileIds, createdAt: at,
        };
        await saveCall(call);
        if (share && data) sendStat(toStat(call, data.phone));
      }
      router.push("/calls");
    } catch {
      setError("Could not save everything. Check your call list before trying again.");
      setBusy(false);
    }
  }

  return (
    <Shell back icon="plus" title="Add several at once" sub="Beta. Add your screenshots and voicemails, then check what was found.">
      {!calls && (
        <div className="drops">
          <p className="mute">Only one call? <Link href="/add">Add it on its own</Link>. That is the usual way.</p>
          <label className="drop">
            <input type="file" id="shots" accept="image/*" multiple onChange={(e) => setShots([...(e.target.files ?? [])].slice(0, 10))} />
            <b>{shots.length ? `${shots.length} screenshot(s) chosen` : "Choose screenshots"}</b>
            <div className="mute">Call history, voicemail list or a voicemail&apos;s screen. Up to 10.</div>
          </label>
          <UploadHelp kind="screenshot" />
          <label className="drop">
            <input type="file" id="audio" accept="audio/*,.m4a,.mp3,.wav,.amr,.caf" multiple onChange={(e) => setAudio([...(e.target.files ?? [])].slice(0, 10))} />
            <b>{audio.length ? `${audio.length} voicemail(s) chosen` : "Choose voicemails"}</b>
            <div className="mute">Optional. Up to 10.</div>
          </label>
          <UploadHelp kind="voicemail" />
          <div className="card">
            <p className="mute">To read them, your pictures and voicemails are sent through Vercel to OpenAI and Google. Anything visible in a picture is sent, including contact names. This app does not keep a copy.</p>
            {paid ? (
              <button type="button" className="btn" disabled={busy || !shots.length} onClick={read}>{busy ? "Reading…" : "Send and find calls"}</button>
            ) : (
              <Locked feature="Screenshot reading">Send and find calls</Locked>
            )}
            {busy && <Working label={status || "Starting…"} done={done} total={shots.length + audio.length} />}
          </div>
        </div>
      )}

      {calls && (
        <>
          {recordings.length > 0 && <h2>Match your voicemails</h2>}
          {recordings.map((r, i) => (
            <div className="card" key={i}>
              <b>{r.file.name}</b>
              <FilePreview blob={r.file} name={r.file.name} type={r.file.type} />
              {r.words && <p className="mute">Heard: {r.words.slice(0, 160)}{r.words.length > 160 && "…"}</p>}
              <div className="field">
                <label htmlFor={`rec-${i}`}>{r.suggested ? "Suggested call (check it)" : "Which call is this?"}</label>
                <select id={`rec-${i}`} value={r.call} onChange={(e) => pick(i, e.target.value)}>
                  <option value="">Not sure</option>
                  {calls.map((c) => <option key={c.key} value={c.key}>{name(c)}</option>)}
                  <option value="new">Not listed: enter this call</option>
                </select>
              </div>
              {calls.filter((c) => c.key === r.call).map((c) => <div key={c.key}>{fields(c, `r${i}`)}</div>)}
              {r.call && <label className="check"><input type="checkbox" checked={r.confirmed} onChange={(e) => { editRec(i, { confirmed: e.target.checked }); if (e.target.checked) editCall(r.call, { save: true }); }} /> I listened. This is the right call.</label>}
            </div>
          ))}

          <h2>Calls found: {calls.length}</h2>
          <p className="mute">Tick only the unwanted calls. Leave out friends and coworkers.</p>
          {calls.map((c) => (
            <div className="card" key={c.key}>
              <label className="check"><input type="checkbox" checked={c.save} onChange={(e) => editCall(c.key, { save: e.target.checked })} /> <b className="num">{c.number || "New call"}</b></label>
              <p className="mute">{[c.voicemail ? "Voicemail" : "No voicemail shown", c.seconds && `${c.seconds} sec`, c.words && `"${c.words.slice(0, 90)}…"`].filter(Boolean).join(", ")}</p>
              {saved(c) && <p className="error">Already in your record.</p>}
              {fields(c, `c-${c.key}`)}
            </div>
          ))}
          {!calls.length && <div className="card">No calls with a phone number were found. Add calls one at a time instead.</div>}
          <label className="check"><input type="checkbox" checked={share ?? false} disabled={share === null} onChange={(e) => { setShare(e.target.checked); void saveShareStats(e.target.checked); }} /> Add these calls to our statistics</label>
          <p className="mute">Sends us the caller&apos;s numbers, date and hour, type of voice and your state if you set it. Once sent, it can&apos;t be removed.</p>
          <button type="button" className="btn" disabled={busy || !chosen.length} onClick={save}>{busy ? "Saving…" : `Save ${chosen.length} call(s)`}</button>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </Shell>
  );
}
