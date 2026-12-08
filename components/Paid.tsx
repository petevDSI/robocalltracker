"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LOCKS, PRETEND, PRICE } from "@/lib/paid";
import Icon from "./Icon";

// These locks only hide buttons. The server routes check for themselves (lib/guard.ts).
export function usePaid() {
  const [paid, setPaid] = useState(!LOCKS);
  useEffect(() => { if (LOCKS) setPaid(localStorage.getItem(PRETEND) === "1"); }, []);
  return paid;
}

/** Stands where a paid button would be, and explains the plan when tapped. */
export function Locked({ feature, children, className = "btn" }: { feature: string; children: React.ReactNode; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`${className} locked`} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Icon name="lock" /> {children}
      </button>
      <dialog ref={dialog} className="plan" aria-label="Paid plan">
        <h2><Icon name="lock" /> Paid plan</h2>
        <p><b>{feature}</b> is part of the paid plan.</p>
        <p>{PRICE}</p>
        <p className="mute">Not for sale yet. Checkout is still being built.</p>
        <p><Link className="btn" href="/subscribe">See the paid plan</Link></p>
        <button type="button" className="link" onClick={() => dialog.current?.close()}>Not now</button>
      </dialog>
    </>
  );
}
