"use client";
import Link from "next/link";
import { useState } from "react";
import AccountButton from "@/components/AccountButton";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import { useData } from "@/components/ui";
import { filterCalls, type CallFilter } from "@/lib/callList";
import { time } from "@/lib/format";
import { nameLabel, sameCallbackCount } from "@/lib/rules";
import "../report/report.css";
import "./calls.css";

const month = (when: string) => new Date(when).toLocaleDateString("en-US", { month: "long", year: "numeric" });
const shortDay = (when: string) => new Date(when).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export default function Calls() {
  const { data, error } = useData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CallFilter>("all");
  const calls = data?.calls ?? [];
  const recorded = new Set(data?.files.filter((f) => f.type.startsWith("audio/")).map((f) => f.id));
  const withRecording = calls.filter((c) => c.fileIds.some((id) => recorded.has(id))).length;
  const shown = filterCalls(calls, query, filter);
  // Offer a filter only when it would narrow the list.
  const filters = ([["all", "All"], ["check", "Check date"], ["repeat", "Repeat callers"]] as [CallFilter, string][])
    .map(([key, label]) => [key, label, filterCalls(calls, "", key).length] as const)
    .filter(([key, , n]) => key === "all" || (n > 0 && n < calls.length));

  return (
    <div className="rpt">
      <header className="rpt-hero">
        <div className="rpt-col">
          <div className="top-row">
            <Link className="top-logo" href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
            <AccountButton />
          </div>
          <span className="hero-ic"><Icon name="home" /></span>
          <h1 className="calls-count">{data ? `${calls.length} ${calls.length === 1 ? "call" : "calls"}` : "Your calls"}</h1>
          <p className="rpt-when">{withRecording ? `${withRecording} with a recording. ` : ""}Saved in this browser. <Link href="/phone#backup" style={{ color: "inherit", textDecoration: "underline" }}>Back up</Link></p>
          {data && (
            <p className="calls-actions">
              <Link className="rpt-pill solid" href="/add">Add a call</Link>
              {calls.length > 0 && <Link className="rpt-pill ghost" href="/report">Report a call</Link>}
            </p>
          )}
        </div>
      </header>

      <main id="content" tabIndex={-1} className="rpt-col calls">
        {error && <div className="note">{error}</div>}
        {data && !data.phone.dncProofId && (
          <Link className="calls-todo" href="/phone">
            <Icon name="shield" />
            <span>Add your Do Not Call proof</span>
            <b aria-hidden="true">›</b>
          </Link>
        )}
        {data && !calls.length && <p className="rpt-fine calls-empty">Log your first call. Only the number and time are required. Calls are saved in this browser only, and clearing browser data erases them, so download your list often.</p>}
        {calls.length > 1 && (
          <div className="calls-find">
            <input type="search" aria-label="Search calls" placeholder="Search number, company or pitch" value={query} onChange={(e) => setQuery(e.target.value)} />
            {filters.length > 1 && (
              <div className="calls-filters" role="group" aria-label="Show">
                {filters.map(([key, label, n]) => (
                  <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <span>{n}</span></button>
                ))}
              </div>
            )}
          </div>
        )}
        {calls.length > 0 && !shown.length && <p className="rpt-fine calls-empty">No calls match. <button type="button" className="link" onClick={() => { setQuery(""); setFilter("all"); }}>Show all calls</button></p>}
        {shown.map((c, i) => {
          const heading = month(c.when);
          const same = sameCallbackCount(c, calls);
          const about = [c.company && `${c.company} (${nameLabel(c).toLowerCase()})`, c.pitch].filter(Boolean).join(", ") || `${c.outcome}, ${c.voice.toLowerCase()}`;
          return (
            <div key={c.id}>
              {(i === 0 || month(shown[i - 1].when) !== heading) && <h2 className="calls-month">{heading}</h2>}
              <Link className="calls-row" href={`/call/${c.id}`}>
                <b className="num">{c.shown}</b>
                <time dateTime={c.when}>{shortDay(c.when)}, {time(c.when)}</time>
                <span className="calls-about">{about}</span>
                {(c.fileIds.some((id) => recorded.has(id)) || same > 0 || !c.timeConfirmed) && (
                  <span className="calls-tags">
                    {c.fileIds.some((id) => recorded.has(id)) && <em><Icon name="mic" small />Recording</em>}
                    {same > 0 && <em>Same callback as {same} {same === 1 ? "other" : "others"}</em>}
                    {!c.timeConfirmed && <em className="warn">Check date</em>}
                  </span>
                )}
              </Link>
            </div>
          );
        })}
      </main>
    </div>
  );
}
