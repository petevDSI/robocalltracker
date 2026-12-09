"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { Page, Task, useData } from "@/components/ui";
import { day, time } from "@/lib/format";
import { nameLabel, sameCallbackCount } from "@/lib/rules";

export default function Calls() {
  const { data, error } = useData();
  const calls = data?.calls ?? [];
  const withRecording = data ? calls.filter((c) => data.files.some((f) => c.fileIds.includes(f.id) && f.type.startsWith("audio/"))).length : 0;
  return (
    <Page
      title="Your call record"
      sub={data?.phone.number ? <>Protecting <span className="num">{data.phone.number}</span></> : undefined}
      head={
        <>
        <p>Calls are saved in this browser, whether or not you&apos;re signed in.</p>
        <div className="stats">
          <div className="stat"><b>{calls.length}</b><small>calls logged</small></div>
          <div className="stat"><b>{withRecording}</b><small>with the recording</small></div>
        </div>
        </>
      }
    >
      {error && <div className="note">{error}</div>}
      {data && !data.phone.dncProofId && <Task href="/phone" icon="shield" tone="warn" title="Add your Do Not Call proof" sub="A screenshot of the confirmation works" />}
      {data && !calls.length && <Task href="/add" icon="plus" title="Log your first call" sub="Only the number and time are required" />}
      {calls.map((c, i) => {
        const heading = day(c.when);
        const same = sameCallbackCount(c, calls);
        return (
          <div key={c.id}>
            {(i === 0 || day(calls[i - 1].when) !== heading) && <div className="day">{heading}</div>}
            <Link className="card task" href={`/call/${c.id}`}>
              <span className="ic"><Icon name={c.fileIds.length ? "mic" : "phone"} /></span>
              <div>
                <b className="num">{c.shown}</b>
                <span className="mute">{time(c.when)}, {c.voice.toLowerCase()}</span>
                <div>
                  {same > 0 && <span className="pill">Same callback as {same} other</span>}
                  {c.company && <span className="pill warn">{nameLabel(c)}</span>}
                </div>
              </div>
              <span className="go" aria-hidden="true">›</span>
            </Link>
          </div>
        );
      })}
    </Page>
  );
}
