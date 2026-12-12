"use client";
import { useState } from "react";
import { BLANK, complaintSummary, type ComplaintInput } from "@/lib/complaintSummary";

export default function ComplaintTool() {
  const [f, setF] = useState<ComplaintInput>(BLANK);
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof ComplaintInput>(k: K, val: ComplaintInput[K]) => { setF((p) => ({ ...p, [k]: val })); setCopied(false); };
  const text = complaintSummary(f);
  const T = (k: keyof ComplaintInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="tool-field"><b>{label}</b><input value={f[k]} onChange={(e) => set(k, e.target.value as never)} {...props} /></label>
  );
  return (
    <div className="tool">
      <p className="tool-note">Leave anything you do not know blank. It will print as &quot;unknown&quot;. Nothing you type leaves this page.</p>
      {T("receiving", "Number that received the call", { inputMode: "tel", placeholder: "Your number" })}
      {T("shown", "Number your phone displayed", { inputMode: "tel" })}
      {T("callback", "Callback number given in the call or message", { inputMode: "tel" })}
      <div className="tool-row">
        {T("date", "Date", { type: "date" })}
        {T("time", "Time", { type: "time" })}
        {T("zone", "Time zone", { placeholder: "For example ET" })}
      </div>
      <label className="tool-field"><b>What happened</b>
        <select value={f.kind} onChange={(e) => set("kind", e.target.value as ComplaintInput["kind"])}>
          <option value="">Not sure</option><option value="voicemail">Voicemail left</option><option value="answered">I answered</option><option value="missed">Missed call, no voicemail</option>
        </select></label>
      <label className="tool-field"><b>What the call or message said, in your words</b>
        <textarea rows={4} value={f.said} onChange={(e) => set("said", e.target.value)} placeholder="Describe what you heard. Do not guess who it was." /></label>
      <label className="tool-field"><b>Did you ask them to stop?</b>
        <select value={f.stop} onChange={(e) => set("stop", e.target.value as ComplaintInput["stop"])}>
          <option value="">Not recorded</option><option value="yes">Yes</option><option value="no">No</option><option value="unsure">Not sure</option>
        </select></label>
      {f.stop === "yes" && T("stopWhen", "When and how", { placeholder: "For example Nov 20, text reply STOP" })}
      {T("dncDate", "Date your number was added to the Do Not Call Registry", { type: "date" })}
      <label className="tool-field"><b>Other details (optional)</b>
        <textarea rows={2} value={f.extra} onChange={(e) => set("extra", e.target.value)} /></label>
      <h2>Your summary</h2>
      <pre className="tool-pre" aria-label="Summary text">{text}</pre>
      <button type="button" className="art-btn" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false))}>{copied ? "Copied" : "Copy summary"}</button>
    </div>
  );
}
