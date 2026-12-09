"use client";
import { useState } from "react";
import { describeLookup, FCC_PAGE, isTollFree, reportPage, type Lookup } from "@/lib/carrier";
import { digits } from "@/lib/rules";
import { saveLookup } from "@/lib/store";
import type { Manager } from "@/lib/tollfree";
import TollFreeManager from "./TollFreeManager";
import { Locked, usePaid } from "./Paid";

const link = ([name, url]: [string, string], filled?: string) => (
  <p><a href={filled ?? url} target="_blank" rel="noopener noreferrer">Report to {name}{filled ? " (call details filled in)" : ""}</a></p>
);

/** One number. A saved result is reused, so the same number is not paid for twice. */
export default function CarrierLookup({ title, note, number, saved, manager, fccUrl, onSaved }: { title: string; note: string; number: string; saved?: Lookup; manager?: Manager; fccUrl?: string; onSaved: () => unknown }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const paid = usePaid();

  async function run() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/carrier", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      await saveLookup(digits(number), data as Lookup);
      await onSaved();
    } catch (e) {
      setError((e as Error).message || "The lookup didn't work. Try again later.");
    }
    setBusy(false);
  }

  const page = saved && reportPage(saved.carrier);
  return (
    <div className="card">
      <b>{title}: <span className="num">{number}</span></b>
      <p className="mute">{note}</p>
      {isTollFree(number) ? (
        <>
          <p>Toll-free number. The carrier is not available from a lookup, but you can record who manages it.</p>
          <TollFreeManager number={number} saved={manager} onSaved={onSaved} />
          {link(FCC_PAGE, fccUrl)}
        </>
      ) : saved ? (
        <>
          <p>{describeLookup(saved)}</p>
          {link(page ?? FCC_PAGE, page ? undefined : fccUrl)}
        </>
      ) : !paid ? (
        <Locked feature="Carrier lookup">Look up carrier</Locked>
      ) : (
        <button type="button" className="btn" disabled={busy} onClick={run}>{busy ? "Looking up…" : "Look up carrier"}</button>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
