"use client";
import Link from "next/link";
import Logo from "./Logo";
import AccountButton from "./AccountButton";
import { useCallback, useEffect, useState } from "react";
import { loadData, type Data } from "@/lib/store";
import Icon, { type IconName } from "./Icon";

export function useData() {
  const [data, setData] = useState<Data>();
  const [error, setError] = useState("");
  const reload = useCallback(
    () => loadData().then(setData, () => setError("This browser is blocking storage. Turn off private browsing and reload.")),
    [],
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, error, reload };
}

export function Page({ title, sub, back, head, children }: { title: React.ReactNode; sub?: React.ReactNode; back?: boolean; head?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <div className="wrap">
          <div className="top-row">
            <Link className="top-logo" href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
            <AccountButton />
          </div>
          {back && <Link className="back" href="/calls">‹ All calls</Link>}
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
          {head}
        </div>
      </header>
      <main id="content" tabIndex={-1} className="wrap page">{children}</main>
    </>
  );
}

export function Task({ href, icon, tone = "", title, sub }: { href: string; icon: IconName; tone?: "" | "warn" | "ok"; title: React.ReactNode; sub: React.ReactNode }) {
  const body = (
    <>
      <span className={`ic ${tone}`}><Icon name={icon} /></span>
      <div><b>{title}</b><span className="mute">{sub}</span></div>
      <span className="go" aria-hidden="true">›</span>
    </>
  );
  return href.startsWith("http") ? (
    <a className="card task" href={href} target="_blank" rel="noopener noreferrer">{body}</a>
  ) : (
    <Link className="card task" href={href}>{body}</Link>
  );
}

export function Chips({ name, options, multiple, defaultValue }: { name: string; options: string[]; multiple?: boolean; defaultValue?: string }) {
  return (
    <div className="chips">
      {options.map((o) => (
        <label key={o}>
          <input type={multiple ? "checkbox" : "radio"} name={name} value={o} defaultChecked={o === defaultValue} />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState(label);
  return (
    <button
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("Copied");
        } catch {
          setState("Copy is blocked. Select the text instead.");
        }
        setTimeout(() => setState(label), 2000);
      }}
    >
      {state}
    </button>
  );
}
