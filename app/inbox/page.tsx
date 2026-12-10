"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Locked, usePlan } from "@/components/Paid";
import Shell from "@/components/Shell";
import type { InboxFile } from "@/lib/inbox";
import { loadTaken, savePending } from "@/lib/store";

const received = (iso: string) => new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const contactCard = (address: string) =>
  `data:text/vcard;charset=utf-8,${encodeURIComponent(`BEGIN:VCARD\r\nVERSION:3.0\r\nFN:RoboCall\r\nN:;RoboCall;;;\r\nEMAIL:${address}\r\nEND:VCARD\r\n`)}`;

export default function Inbox() {
  const router = useRouter();
  const plan = usePlan();
  const [address, setAddress] = useState("");
  const [files, setFiles] = useState<InboxFile[]>();
  const [picked, setPicked] = useState<string[]>([]);
  const [taken, setTaken] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const check = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const data = await (await fetch("/api/inbox", { cache: "no-store" })).json();
      if (data.address) setAddress(data.address);
      if (data.error) setError(data.error);
      else setFiles(data.files);
      setTaken(await loadTaken().catch(() => []));
    } catch {
      setError("Couldn't check for new mail. Check your connection.");
    }
    setBusy(false);
  }, []);
  useEffect(() => { if (plan?.paid) void check(); }, [plan?.paid, check]);

  const fresh = files?.filter((f) => !taken.includes(f.key)) ?? [];

  async function add() {
    setBusy(true);
    setError("");
    try {
      const chosen = fresh.filter((f) => picked.includes(f.key));
      const downloaded = await Promise.all(chosen.map(async (f) => {
        const res = await fetch(`/api/inbox/file?${new URLSearchParams({ email: f.email, id: f.id })}`);
        if (!res.ok) throw new Error();
        return new File([await res.blob()], f.name, { type: f.type });
      }));
      await savePending({ files: downloaded, keys: chosen.map((f) => f.key) });
      router.push("/add?pending=1");
    } catch {
      setError("Couldn't get those files. Try again.");
      setBusy(false);
    }
  }

  return (
    <Shell back icon="plus" title="Emailed files" sub="Share a voicemail or screenshot to your private address, then add it here.">
      {plan && !plan.paid && (
        <div className="card">
          <p>Emailing files in is part of the paid plan.</p>
          <Locked feature="Emailing files in">Get my private address</Locked>
        </div>
      )}
      {plan?.paid && (
        <>
          {address && (
            <div className="card">
              <b>Your private address</b>
              <p className="num" style={{ overflowWrap: "anywhere" }}>{address}</p>
              <button type="button" className="btn" onClick={() => navigator.clipboard.writeText(address).then(() => setNote("Copied."), () => setNote("Press and hold the address to copy it."))}>Copy address</button>
              <p><a href={contactCard(address)} download="RoboCall.vcf">Save it as a contact called RoboCall</a></p>
              <p role="status" className="mute">{note}</p>
              <p className="mute">On your phone, open the voicemail or screenshot, tap Share, then Mail, and send it to RoboCall. Keep this address to yourself. Our email service holds what you send for up to 30 days.</p>
            </div>
          )}
          <h2>Waiting to be added</h2>
          {files && !fresh.length && <p className="mute">Nothing new yet. Mail can take a minute to arrive.</p>}
          {fresh.map((f) => (
            <label className="check card" key={f.key}>
              <input type="checkbox" checked={picked.includes(f.key)} onChange={(e) => setPicked((all) => (e.target.checked ? [...all, f.key] : all.filter((k) => k !== f.key)))} />
              <span><b>{f.type.startsWith("audio/") ? "Voicemail" : "Screenshot"}</b>: {f.name}<br /><span className="mute">Emailed {received(f.received)}</span></span>
            </label>
          ))}
          {fresh.length > 0 && (
            <>
              <p className="mute">Tick the files that belong to one call. The email time is not the call time, so check that on the next screen.</p>
              <button type="button" className="btn" disabled={busy || !picked.length} onClick={add}>{busy ? "Getting files…" : "Add to a call"}</button>
            </>
          )}
          <p><button type="button" className="link" disabled={busy} onClick={check}>{busy ? "Checking…" : "Check again"}</button></p>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </Shell>
  );
}
