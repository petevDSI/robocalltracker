"use client";
import { useState } from "react";
import { METHODS, SOURCES, buildTimeline, clock, describe, longDate } from "@/lib/stopTimeline";

type Row = { id: number; date: string; time: string };

export default function StopTimelineTool() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [method, setMethod] = useState("live");
  const [source, setSource] = useState("record");
  const [rows, setRows] = useState<Row[]>([{ id: 1, date: "", time: "" }]);
  const [next, setNext] = useState(2);
  const [copied, setCopied] = useState(false);

  const r = buildTimeline({ date, time, method, source }, rows);
  const touched = Boolean(date || rows.some((x) => x.date || x.time));
  const edit = (id: number, patch: Partial<Row>) => { setRows((all) => all.map((x) => (x.id === id ? { ...x, ...patch } : x))); setCopied(false); };
  const reset = () => setCopied(false);

  return (
    <div className="tool">
      <p className="tool-note">Nothing you type leaves this page. The tool only counts days between the dates you enter.</p>

      <h2>1. The stop request</h2>
      <div className="tool-row">
        <label className="tool-field"><b>Date you asked them to stop</b><input type="date" value={date} onChange={(e) => { setDate(e.target.value); reset(); }} /></label>
        <label className="tool-field"><b>Time (optional)</b><input type="time" value={time} onChange={(e) => { setTime(e.target.value); reset(); }} /></label>
      </div>
      <label className="tool-field"><b>How you asked</b>
        <select value={method} onChange={(e) => { setMethod(e.target.value); reset(); }}>{METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
      </label>
      <label className="tool-field"><b>Where that date comes from</b>
        <select value={source} onChange={(e) => { setSource(e.target.value); reset(); }}>{SOURCES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
      </label>

      <h2>2. Calls you received afterward</h2>
      <p className="tool-note">Use the date you received each call, in your own time zone. Add the time if you have it. It only matters for calls on the same day as the request.</p>
      {rows.map((row, i) => (
        <div className="tool-row" key={row.id}>
          <label className="tool-field"><b>Call {i + 1} date</b><input type="date" value={row.date} onChange={(e) => edit(row.id, { date: e.target.value })} /></label>
          <label className="tool-field"><b>Call {i + 1} time (optional)</b><input type="time" value={row.time} onChange={(e) => edit(row.id, { time: e.target.value })} /></label>
          {rows.length > 1 && <button type="button" className="art-btn" onClick={() => { setRows((all) => all.filter((x) => x.id !== row.id)); reset(); }} aria-label={`Remove call ${i + 1}`}>Remove</button>}
        </div>
      ))}
      <button type="button" className="art-btn" onClick={() => { setRows((all) => [...all, { id: next, date: "", time: "" }]); setNext(next + 1); }}>Add another call</button>

      <h2>Timeline</h2>
      {r.ok ? (
        <div className="tool-out" role="status">
          <b>{r.summary.callsAfter} later call{r.summary.callsAfter === 1 ? "" : "s"} counted after the request{r.summary.sameDayUnknown ? `, plus ${r.summary.sameDayUnknown} on the same day with no time to order it` : ""}.</b>
          <ol className="tl">
            <li className="tl-stop"><b>Stop request: {longDate(r.stop.date)}{r.stop.time ? ` at ${clock(r.stop.time)}` : ""}</b><span>{r.stop.methodLabel}. Date from {r.stop.fromMemory ? "memory" : "a record"}.</span></li>
            {r.after.map((e, i) => (
              <li key={`a${i}`}><b>{longDate(e.date)}{e.time ? ` at ${clock(e.time)}` : ""}</b><span>{describe(e)}</span></li>
            ))}
          </ol>
          {r.before.length > 0 && (
            <>
              <b>Calls before the request</b>
              <ul className="tl-before">
                {r.before.map((e, i) => <li key={`b${i}`}>{longDate(e.date)}{e.time ? ` at ${clock(e.time)}` : ""}: {describe(e)}</li>)}
              </ul>
            </>
          )}
          <span>Days are counted from the date of the request. Weekdays are Monday to Friday and do not remove holidays. This is a record of dates, not a finding that any rule was broken.</span>
        </div>
      ) : (
        <p className="tool-note" role="status">{touched ? r.reason : "Enter the stop request date and at least one later call to see the timeline."}</p>
      )}
      {r.ok && <button type="button" className="art-btn" onClick={() => navigator.clipboard?.writeText(r.text).then(() => setCopied(true), () => setCopied(false))}>{copied ? "Copied" : "Copy timeline as text"}</button>}
    </div>
  );
}
