"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import AutoFill from "@/components/AutoFill";
import FilePreview from "@/components/FilePreview";
import UploadHelp from "@/components/UploadHelp";
import Icon from "@/components/Icon";
import { Locked, usePlan } from "@/components/Paid";
import Link from "next/link";
import { Chips } from "@/components/ui";
import AccountButton from "@/components/AccountButton";
import Logo from "@/components/Logo";
import "../report/report.css";
import "../calls/calls.css";
import "./add.css";
import { notesFor } from "@/lib/autofill";
import { localNow, timeZone } from "@/lib/format";
import { findSensitiveNumber } from "@/lib/rules";
import { toStat, VOICES } from "@/lib/stats";
import { addFile, clearPending, countCalls, loadData, loadPending, loadShareStats, markTaken, saveCall, saveShareStats, sendStat, type Pending } from "@/lib/store";
import type { Call } from "@/lib/types";
import { track } from "@/lib/track";

function FilePick({ label, hint, accept, name, onPick }: { label: string; hint: string; accept: string; name: string; onPick: (files: File[]) => void }) {
  const [chosen, setChosen] = useState("");
  return (
    <label className="drop">
      <input type="file" name={name} accept={accept} multiple onChange={(e) => { const files = [...(e.target.files ?? [])]; setChosen(files.map((f) => f.name).join(", ")); onPick(files); }} />
      <b>{chosen || label}</b>
      <div className="mute">{chosen ? "Attached. Tap to choose different files." : hint}</div>
    </label>
  );
}

export default function Add() {
  const router = useRouter();
  const plan = usePlan();
  const paid = plan?.paid ?? false;
  // Files shared from another app or picked from the emailed list.
  const [waiting, setWaiting] = useState<Pending>({ files: [], keys: [] });
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("pending")) return;
    setArrived(true);
    loadPending().then(setWaiting, () => {});
  }, []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const when = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [recordings, setRecordings] = useState<File[]>([]);
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [reading, setReading] = useState(false);
  const transcript = useRef("");
  const filled = useRef(new Map<string, string>());
  // null until the saved choice is read, so nothing is sent against the user's wishes.
  const [share, setShare] = useState<boolean | null>(null);
  useEffect(() => { loadShareStats().then(setShare, () => setShare(false)); }, []);

  // Sharing in is a paid feature. A free user still has the originals on their phone.
  // Memoized: automatic fill-in reads again whenever these lists change.
  const mine = useMemo(() => (paid ? waiting.files : []), [paid, waiting]);
  const allRecordings = useMemo(() => [...mine.filter((f) => !f.type.startsWith("image/")), ...recordings], [mine, recordings]);
  const allScreenshots = useMemo(() => [...mine.filter((f) => f.type.startsWith("image/")), ...screenshots], [mine, screenshots]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const all = (k: string) => form.getAll(k).map(String);
    const free = ["shown", "callback", "cnam", "duration", "company", "pitch", "web", "said", "stopRecipient"].map(get).join("\n");
    if (findSensitiveNumber(free)) return setError("Something looks like a card or Social Security number. Remove it; record only the type under Harm.");
    if (get("askedStop") === "Yes" && get("stopDate") > localNow()) return setError("The date you asked them to stop is in the future. Check it.");
    setBusy(true);
    setError("");
    try {
      const fileIds: string[] = [];
      for (const file of [...allRecordings, ...allScreenshots]) {
        if (file.size) fileIds.push((await addFile(file)).id);
      }
      const answer = get("askedStop");
      const askedStop = answer === "Yes";
      const stopStatus = ({ Yes: "yes", No: "no", "Not sure": "unsure" } as const)[answer as "Yes" | "No" | "Not sure"];
      const stopDate = askedStop ? get("stopDate") : "";
      const said = get("said");
      // Only what the reader filled in and the person left as it was counts; anything they typed or changed is theirs.
      const autoFilled = [...filled.current].filter(([name, value]) => value && get(name) === value.trim()).map(([name]) => name);
      const call: Call = {
        id: crypto.randomUUID(),
        when: get("when"),
        timeZone: timeZone(),
        timeConfirmed: form.has("confirmed"),
        shown: get("shown"),
        callback: get("callback"),
        cnam: get("cnam"),
        duration: get("duration"),
        outcome: get("outcome"),
        voice: get("voice"),
        askedStop,
        stopMethod: askedStop ? get("stopMethod") : "",
        ...(stopStatus && { stopStatus }),
        ...(stopDate && { stopDate }),
        ...(askedStop && get("stopRecipient") && { stopRecipient: get("stopRecipient") }),
        signs: all("signs"),
        company: get("company"),
        nameSource: get("company") ? get("nameSource") : "",
        pitch: get("pitch"),
        web: get("web"),
        askedFor: all("askedFor"),
        money: get("money"),
        disruption: all("disruption"),
        notes: notesFor(said, transcript.current, new Date().toISOString()),
        ...(autoFilled.length && { autoFilled }),
        fileIds,
        createdAt: new Date().toISOString(),
      };
      const first = (await countCalls().catch(() => 1)) === 0;
      await saveCall(call);
      if (mine.length) await markTaken(waiting.keys).then(clearPending).catch(() => {});
      track("call_saved", { first, file: fileIds.length > 0 });
      if (share) await loadData().then((d) => sendStat(toStat(call, d.phone)), () => {});
      router.push(`/call/${call.id}`);
    } catch {
      setError("Could not save. Your phone may be out of space, or private browsing is on.");
      setBusy(false);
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
          <span className="hero-ic"><Icon name="plus" /></span>
          <h1 className="calls-count">Add a call</h1>
          <p className="rpt-when">Takes about a minute. Only the number and time are required. Saved in this browser only; clearing browser data erases it.</p>
        </div>
      </header>
      <form ref={formRef} onSubmit={submit} className="rpt-col add">
        <section className="add-files">
          <h2>Attach files <span>optional</span></h2>
          {arrived && plan && !paid && <p className="mute">Sharing files into the app is part of the paid plan. <Locked feature="Sharing files into the app" className="link">What&apos;s included</Locked></p>}
          {mine.length > 0 && <p className="mute">{mine.length} file(s) attached from sharing or email. <button type="button" className="link" onClick={() => { void clearPending(); setWaiting({ files: [], keys: [] }); }}>Remove them</button></p>}
          {process.env.NEXT_PUBLIC_INBOX && <p className="rpt-fine">Emailed it to yourself? <Link href="/inbox">Get your emailed files</Link></p>}
          <FilePick onPick={setRecordings} name="recording" accept="audio/*,.m4a,.mp3,.wav,.amr,.caf" label="Attach the voicemail" hint="Optional. Share the original file; don't re-record it off a speaker." />
          <UploadHelp kind="voicemail" />
          {allRecordings.map((f, i) => <div className="card" key={`${i}-${f.name}`}><b>Listen: {f.name}</b><FilePreview blob={f} name={f.name} type={f.type} /></div>)}
          <FilePick onPick={setScreenshots} name="screenshot" accept="image/*" label="Attach a call-log screenshot" hint="Optional. Shows repeat calls and changing numbers." />
          <UploadHelp kind="screenshot" />
          {allScreenshots.map((f, i) => <div className="card" key={`${i}-${f.name}`}><b>{f.name}</b><FilePreview blob={f} name={f.name} type={f.type} /></div>)}
          <AutoFill form={formRef} recording={allRecordings[0]} screenshots={allScreenshots} onTranscript={(t) => { transcript.current = t; }} onBusy={setReading} onFilled={(m) => { filled.current = m; }} />
          <p className="rpt-fine">Catching up on a lot of calls? <Link href="/import">{!paid && <Icon name="lock" small />} Add several at once (beta)</Link></p>
        </section>
        <section>
          <h2>The call</h2>
          <div className="field"><label htmlFor="shown">Number that called</label><input id="shown" name="shown" required inputMode="tel" autoComplete="off" maxLength={40} placeholder="(555) 555-0123" /></div>
          <div className="field">
            <label htmlFor="when">When did they call?</label>
            <input ref={when} id="when" name="when" type="datetime-local" required />
            <button type="button" className="link" onClick={() => { if (when.current) when.current.value = localNow(); }}>It was just now</button>
          </div>
          <label className="check"><input type="checkbox" name="confirmed" /> I checked this date and time against my phone&apos;s call log</label>
          <fieldset><legend>What happened?</legend><Chips name="outcome" options={["Voicemail", "Answered", "Missed call", "Blocked"]} defaultValue="Voicemail" /></fieldset>
          <fieldset><legend>Who was speaking?</legend><Chips name="voice" options={VOICES} defaultValue="Not sure" /></fieldset>
          <fieldset><legend>Did you ask them to stop?</legend><Chips name="askedStop" options={["Yes", "No", "Not sure"]} /><p className="mute">Leave blank if you would rather not say. If Yes, add the date under &quot;If you asked them to stop&quot; below.</p></fieldset>
          <div className="field"><label htmlFor="callback">Number they asked you to call back</label><input id="callback" name="callback" inputMode="tel" autoComplete="off" maxLength={40} placeholder="Leave blank if none" /></div>
          <p className="rpt-fine">Time zone: {timeZone()}.</p>
        </section>
        <section>
          <h2>More detail <span>optional</span></h2>
          <details className="rpt-more">
            <summary>Call details</summary>
            <div className="field"><label htmlFor="duration">How long was the call?</label><input id="duration" name="duration" maxLength={40} placeholder="Example: 45 sec" /></div>
            <div className="field"><label htmlFor="cnam">Name shown on caller ID</label><input id="cnam" name="cnam" maxLength={80} /></div>
            <div className="field"><label htmlFor="said">What did they say?</label><textarea id="said" name="said" rows={4} maxLength={4000} /></div>
            <fieldset><legend>Signs of an automatic dialer</legend><Chips multiple name="signs" options={["Silence before connecting", "Click or blip", "Same script as before"]} /></fieldset>
          </details>
          <details className="rpt-more">
            <summary>Who was behind it</summary>
            <div className="field"><label htmlFor="company">Company or program name</label><input id="company" name="company" maxLength={120} /></div>
            <div className="field"><label htmlFor="nameSource">How do you know the name?</label><select id="nameSource" name="nameSource"><option>Don&apos;t know</option><option>Stated on the call</option><option>Confirmed by calling back</option><option>Guess from a lookup site</option></select></div>
            <div className="field"><label htmlFor="pitch">What were they selling?</label><input id="pitch" name="pitch" maxLength={200} /></div>
            <div className="field"><label htmlFor="web">Website, email or reference code</label><input id="web" name="web" maxLength={200} /></div>
          </details>
          <details className="rpt-more">
            <summary>If you asked them to stop</summary>
            <div className="field"><label htmlFor="stopDate">When did you ask them to stop?</label><input id="stopDate" name="stopDate" type="datetime-local" /><p className="mute">On this call or earlier. Leave blank if you don&apos;t remember. A dated request is stronger than a remembered one.</p></div>
            <fieldset><legend>How?</legend><Chips name="stopMethod" options={["Pressed a key", "Told a live agent", "Replied STOP", "Other"]} /></fieldset>
            <div className="field"><label htmlFor="stopRecipient">Who or what number did you tell?</label><input id="stopRecipient" name="stopRecipient" maxLength={80} placeholder="Example: the agent, or the number I texted" /></div>
            <p className="mute">Attach any proof, like a screenshot of the STOP text, with the files above.</p>
          </details>
          <details className="rpt-more">
            <summary>Harm</summary>
            <fieldset><legend>Did they ask for any of these?</legend><Chips multiple name="askedFor" options={["Bank account", "Credit card", "Gift card", "Medicare", "Social Security"]} /><p className="mute">Tick the type only. Never type the numbers.</p></fieldset>
            <fieldset><legend>Money lost or payment tried?</legend><Chips name="money" options={["No", "Payment tried", "Money lost"]} defaultValue="No" /></fieldset>
            <fieldset><legend>Disruption</legend><Chips multiple name="disruption" options={["Missed medical call", "Missed work call", "Used battery or minutes", "Woke or disturbed me"]} /></fieldset>
          </details>
        </section>
        <section>
          <label className="check">
            <input type="checkbox" checked={share ?? false} disabled={share === null} onChange={(e) => { setShare(e.target.checked); void saveShareStats(e.target.checked); }} />
            Add this call to our statistics
          </label>
          <p className="rpt-fine">Sends us the caller&apos;s numbers, the date and hour, the type of voice and your state if you set it. Not your name or number, recordings or notes. Once sent, it can&apos;t be removed.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn" disabled={busy || reading}>{reading ? "Reading your files…" : busy ? "Saving…" : "Save call"}</button>
        </section>
      </form>
    </div>
  );
}
