"use client";
import Link from "next/link";
import AccountButton from "./AccountButton";
import Icon, { type IconName } from "./Icon";
import Logo from "./Logo";
import "../app/report/report.css";
import "../app/calls/calls.css";
import "../app/add/add.css";

/** The dark header and single column used by the redesigned pages. */
export default function Shell({ title, sub, back, icon, children }: { icon?: IconName; title: string; sub?: React.ReactNode; back?: boolean; children?: React.ReactNode }) {
  return (
    <div className="rpt">
      <header className="rpt-hero call-hero">
        <div className="rpt-col">
          <div className="top-row">
            <Link className="top-logo" href="/" aria-label="RoboCall Tracker front page"><Logo onDark /></Link>
            <AccountButton />
          </div>
          {back && <Link className="call-back" href="/calls">‹ All calls</Link>}
          {icon && <span className="hero-ic"><Icon name={icon} /></span>}
          <h1 className="calls-count">{title}</h1>
          {sub && <p className="rpt-when">{sub}</p>}
        </div>
      </header>
      <main id="content" tabIndex={-1} className="rpt-col add"><section>{children}</section></main>
    </div>
  );
}
