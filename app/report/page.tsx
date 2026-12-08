"use client";
import { useState } from "react";
import { CopyButton, Page, Task, useData } from "@/components/ui";
import { dateOnly } from "@/lib/format";
import { AGENCIES, CARRIERS } from "@/lib/links";
import { summary } from "@/lib/report";
import { saveFiling } from "@/lib/store";

export default function Report() {
  const { data, error, reload } = useData();
  const [message, setMessage] = useState("");
  const text = data ? summary(data.calls, data.files, data.filings, data.phone, data.managers) : "";

  async function record(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const where = get("where") + (get("carrier") ? ` (${get("carrier")})` : "");
    await saveFiling({ id: crypto.randomUUID(), where, ref: get("ref"), date: get("date") });
    form.reset();
    setMessage("Record saved.");
    await reload();
  }

  return (
    <Page title="Report these calls" sub="Copy your summary, paste it into an official form, then review and send it yourself.">
      {error && <div className="note">{error}</div>}
      <div className="cols">
        <div className="card"><pre>{text}</pre><CopyButton text={text} label="Copy summary" /></div>
        <div>
          <h2>Where to send it</h2>
          {AGENCIES.map(([u, n]) => <Task key={u} href={u} icon="msg" title={n} sub="Opens their website" />)}
          <h2>What you&apos;ve filed</h2>
          <div className="card">
            {data?.filings.length ? data.filings.map((f) => <p key={f.id}><b>{f.where}</b><br /><span className="mute">{f.ref}, {dateOnly(f.date)}</span></p>) : <p className="mute">Nothing recorded yet.</p>}
            <form onSubmit={record}>
              <div className="field"><label htmlFor="where">Sent to</label><select id="where" name="where"><option>FTC</option><option>FCC</option><option>State Attorney General</option><option>Carrier abuse report</option></select></div>
              <div className="field"><label htmlFor="carrier">Carrier name, if a carrier</label><input id="carrier" name="carrier" maxLength={60} /></div>
              <div className="field"><label htmlFor="ref">Confirmation or ticket number</label><input id="ref" name="ref" required maxLength={80} /></div>
              <div className="field"><label htmlFor="date">Date sent</label><input id="date" name="date" type="date" required /></div>
              <button className="btn">Save record</button>
              {message && <p className="ok" role="status">{message}</p>}
            </form>
          </div>
          <h2>Carrier report pages</h2>
          <div className="card">{CARRIERS.map(([n, u]) => <p key={n}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a></p>)}</div>
        </div>
      </div>
    </Page>
  );
}
