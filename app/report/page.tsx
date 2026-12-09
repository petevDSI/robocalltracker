"use client";
import Icon from "@/components/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import AccountButton from "@/components/AccountButton";
import Logo from "@/components/Logo";
import { Locked, usePaid } from "@/components/Paid";
import { useData } from "@/components/ui";
import { fccLink } from "@/lib/fcc";
import { dateOnly, full, localNow, time } from "@/lib/format";
import { AGENCIES, CARRIERS, FCC_FORM, FTC_FRAUD } from "@/lib/links";
import { defaultRoute, order, ROUTE_NOTE, ROUTES, type Dest, type Route } from "@/lib/routing";
import { facts, summary } from "@/lib/report";
import { saveCall, saveFiling } from "@/lib/store";
import { destination, track } from "@/lib/track";
import "./report.css";

function Copy({ text, label = "Copy", what }: { text: string; label?: string; what: string }) {
  const [state, setState] = useState("");
  return (
    <button
      type="button"
      className="rpt-pill"
      aria-label={state || `${label} ${what}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("Copied");
        } catch {
          setState("Copy blocked");
        }
        setTimeout(() => setState(""), 2000);
      }}
    >
      {state || label}
    </button>
  );
}

const Out = ({ href, children = "Open", onOpen }: { href: string; children?: React.ReactNode; onOpen?: () => void }) => (
  <a className="rpt-pill solid" href={href} target="_blank" rel="noopener noreferrer" onClick={onOpen}>{children}</a>
);

export default function Report() {
  const { data, error, reload } = useData();
  const paid = usePaid();
  const [picked, setPicked] = useState("");
  const [sentTo, setSentTo] = useState("FTC DoNotCall.gov");
  const [chosen, setChosen] = useState<Route | null>(null);
  const [message, setMessage] = useState("");
  const [fccOpened, setFccOpened] = useState(false);
  // "Report this call" on a call's page arrives as /report?call=<id>.
  useEffect(() => setPicked(new URLSearchParams(location.search).get("call") ?? ""), []);
  const call = data?.calls.find((c) => c.id === picked) ?? data?.calls[0];
  // The suggestion follows the call until the person picks one themselves.
  const route = chosen ?? defaultRoute(call);

  async function record(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const where = get("where") + (get("carrier") ? ` (${get("carrier")})` : "");
    await saveFiling({ id: crypto.randomUUID(), where, ref: get("ref"), date: get("date") });
    track("filing_logged", { to: destination(get("where")) });
    form.reset();
    setSentTo("FTC DoNotCall.gov");
    setMessage("Saved.");
    await reload();
  }

  const note = call?.notes.at(-1)?.text;
  const details: [string, string][] = call
    ? ([
        ["Number that called", call.shown],
        ["Date", dateOnly(call.when.slice(0, 10))],
        ["Time", time(call.when)],
        ["Callback number", call.callback],
        ["Your number", data!.phone.number],
        ["What they said", note ?? ""],
      ] as [string, string][]).filter(([, v]) => v)
    : [];

  return (
    <div className="rpt">
      <header className="rpt-hero">
        <div className="rpt-col">
          <div className="top-row">
            <Link className="top-logo" href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
            <AccountButton />
          </div>
          <span className="hero-ic"><Icon name="msg" /></span>
          <h1>Report a call</h1>
          {call ? (
            <>
              <p className="rpt-number">{call.shown}</p>
              <p className="rpt-when">{full(call.when)}{call.pitch ? `, selling ${call.pitch}` : ""}</p>
              {data!.calls.length > 1 && (
                <label className="rpt-pick">
                  <span>Choose another call</span>
                  <select value={call.id} onChange={(e) => setPicked(e.target.value)}>
                    {data!.calls.map((c) => <option key={c.id} value={c.id}>{full(c.when)}, {c.shown}</option>)}
                  </select>
                </label>
              )}
              {!call.timeConfirmed && (
                <div className="rpt-check">
                  <span>Check this date and time against your phone&apos;s call log.</span>
                  <button type="button" onClick={async () => { await saveCall({ ...call, timeConfirmed: true }); await reload(); }}>They&apos;re right</button>
                  <Link href={`/call/${call.id}`}>View call</Link>
                </div>
              )}
            </>
          ) : (
            <p className="rpt-when">{error || (data ? "No calls saved yet." : "Loading…")}</p>
          )}
          {data && !call && <p><Link className="rpt-pill solid" href="/add">Add a call</Link></p>}
        </div>
      </header>

      {call && (
        <main id="content" tabIndex={-1} className="rpt-col">
          <section>
            <h2><i>1</i>Copy the details</h2>
            <dl className="rpt-rows">
              {details.map(([label, value]) => (
                <div key={label} className={label === "What they said" ? "long" : ""}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                  <Copy text={value} what={label.toLowerCase()} />
                </div>
              ))}
            </dl>
            {!data!.phone.number && <p className="rpt-fine"><Link href="/phone">Add your phone number</Link> so it&apos;s ready to copy too.</p>}
          </section>

          <section>
            <h2><i>2</i>Send it</h2>
            <p className="rpt-fine">You review and send every report yourself.</p>
            <fieldset className="rpt-route">
              <legend>What fits best?</legend>
              {ROUTES.map(([key, label]) => (
                <button key={key} type="button" className={`rpt-pill${route === key ? " solid" : ""}`} aria-pressed={route === key} onClick={() => setChosen(key)}>{label}</button>
              ))}
            </fieldset>
            <p className="rpt-fine">{ROUTE_NOTE[route]}</p>
            <ul className="rpt-rows">
              {order(route).map((d, i) => {
                const best = i === 0;
                const tag = best ? <span className="rpt-best">Best fit</span> : null;
                const items: Record<Dest, React.ReactNode> = {
                  dnc: <><div><b>FTC: DoNotCall.gov</b>{tag}<span>Short form for unwanted calls</span></div><Out href={AGENCIES[0][0]} /></>,
                  fraud: <><div><b>FTC: ReportFraud</b>{tag}<span>If you lost money or know who called</span></div><Out href={FTC_FRAUD} /></>,
                  fcc: (
                    <>
                      <div>
                        <b>Federal Communications Commission</b>{tag}
                        <span>{paid ? "We fill in the call details. Add the date and your contact details. The FCC says your information will most likely be shared with the provider you select." : "Type it in yourself for free, or let us fill in the call details."}</span>
                        {!paid && <span className="rpt-lock"><Locked feature="The filled-in FCC form" className="link">Fill it in for me</Locked></span>}
                      </div>
                      <Out href={paid ? fccLink(call, data!.phone.number, data!.managers) : FCC_FORM} onOpen={() => setFccOpened(true)}>{paid ? "Open filled in" : "Open"}</Out>
                    </>
                  ),
                  state: <><div><b>Your state attorney general</b>{tag}<span>Pick your state</span></div><Out href={AGENCIES[2][0]} /></>,
                };
                return <li key={d}>{items[d]}</li>;
              })}
            </ul>
            {fccOpened && (
              <div className="rpt-next" role="status">
                <b>On the FCC page, you still add:</b>
                <ol>
                  <li>The date of the call: <span className="num">{dateOnly(call.when.slice(0, 10))}</span>. Check that the date box matches.</li>
                  <li>Your name, address and email.</li>
                  <li>Then submit. The FCC shows a confirmation number. Copy it.</li>
                </ol>
                <p>
                  <Copy text={dateOnly(call.when.slice(0, 10))} label="Copy date" what="call date" />{" "}
                  <button type="button" className="rpt-pill solid" onClick={() => {
                    setSentTo("FCC");
                    const box = document.getElementById("filing");
                    box?.setAttribute("open", "");
                    box?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}>I filed it: save my confirmation</button>
                </p>
              </div>
            )}
          </section>

          <section>
            <h2><i>3</i>Save your confirmation</h2>
            {data!.filings.length > 0 && (
              <ul className="rpt-rows">
                {data!.filings.map((f) => <li key={f.id}><div><b>{f.where}</b><span>{[f.ref, dateOnly(f.date)].filter(Boolean).join(", ")}</span></div></li>)}
              </ul>
            )}
            <details className="rpt-more" id="filing">
              <summary>Add a report you sent</summary>
              <form onSubmit={record}>
                <div className="field"><label htmlFor="where">Sent to</label><select id="where" name="where" value={sentTo} onChange={(e) => setSentTo(e.target.value)}><option>FTC DoNotCall.gov</option><option>FTC ReportFraud</option><option>FCC</option><option>State Attorney General</option><option>Carrier abuse report</option></select></div>
                {sentTo === "Carrier abuse report" && <div className="field"><label htmlFor="carrier">Carrier name</label><input id="carrier" name="carrier" maxLength={60} /></div>}
                <div className="field"><label htmlFor="ref">Confirmation number, if you got one</label><input id="ref" name="ref" maxLength={80} /></div>
                <div className="field"><label htmlFor="date">Date sent</label><input id="date" name="date" type="date" required defaultValue={localNow().slice(0, 10)} /></div>
                <button className="btn">Save</button>
              </form>
            </details>
            {message && <p className="ok" role="status">{message}</p>}
          </section>

          <section className="rpt-extra">
            <details className="rpt-more">
              <summary>Full summary of all calls</summary>
              <p className="rpt-fine">For a lawyer or your attorney general.</p>
              <pre>{summary(data!.calls, data!.files, data!.filings, data!.phone, data!.managers)}</pre>
              <Copy text={summary(data!.calls, data!.files, data!.filings, data!.phone, data!.managers)} label="Copy" what="full summary" />
            </details>
            <details className="rpt-more">
              <summary>Report to a phone carrier</summary>
              <p className="rpt-fine">Copy the facts for the call above, then paste them into the carrier&apos;s own form.</p>
              <Copy text={facts(call, data!.phone, data!.managers)} label="Copy facts" what="for a carrier report" />
              <ul className="rpt-carriers">{CARRIERS.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a></li>)}</ul>
            </details>
          </section>
        </main>
      )}
    </div>
  );
}
