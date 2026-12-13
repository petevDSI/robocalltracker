"use client";
import { useState } from "react";
import { ZONES, convertCallTime } from "@/lib/callHours";

export default function CallTimeTool() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [fromZone, setFromZone] = useState("UTC");
  const [toZone, setToZone] = useState("America/New_York");
  const [copied, setCopied] = useState(false);
  const r = convertCallTime({ date, time, fromZone, toZone });
  const day = r.ok ? (r.dayShift === 0 ? "that same day" : r.dayShift < 0 ? "the day before the date you entered" : "the day after the date you entered") : "";
  const text = r.ok
    ? `Call time converted to ${r.label}: ${r.localDate} ${r.localTime} (${day}). ${r.offHours ? "This is before 8:00 AM or after 9:00 PM there." : "This is between 8:00 AM and 9:00 PM there."} Entered as ${date} ${time} in ${ZONES.find((z) => z.id === fromZone)?.label}.`
    : "";
  const zoneSelect = (value: string, set: (v: string) => void) => (
    <select value={value} onChange={(e) => { set(e.target.value); setCopied(false); }}>
      {ZONES.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
    </select>
  );
  return (
    <div className="tool">
      <p className="tool-note">Nothing you type leaves this page. The tool only does the clock math.</p>
      <div className="tool-row">
        <label className="tool-field"><b>Date on the record</b><input type="date" value={date} onChange={(e) => { setDate(e.target.value); setCopied(false); }} /></label>
        <label className="tool-field"><b>Time on the record</b><input type="time" value={time} onChange={(e) => { setTime(e.target.value); setCopied(false); }} /></label>
      </div>
      <label className="tool-field"><b>Time zone that time is shown in</b>{zoneSelect(fromZone, setFromZone)}</label>
      <label className="tool-field"><b>Time zone where you were when the call came in</b>{zoneSelect(toZone, setToZone)}</label>
      <h2>Result</h2>
      {r.ok ? (
        <div className="tool-out" role="status">
          <b>{r.localDate} at {r.localTime}</b>
          <span>{r.label}, {day}.</span>
          <b>{r.offHours ? "Outside 8:00 AM to 9:00 PM" : "Inside 8:00 AM to 9:00 PM"}</b>
          <span>Same moment: {r.sameMoment}</span>
        </div>
      ) : (
        <p className="tool-note" role="status">{date || time ? r.reason : "Enter a date and time to see the result."}</p>
      )}
      {r.ok && <button type="button" className="art-btn" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false))}>{copied ? "Copied" : "Copy result"}</button>}
    </div>
  );
}
