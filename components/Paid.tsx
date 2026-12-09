"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Plan } from "@/lib/billing";
import { LOCKS, PRICE } from "@/lib/paid";
import Icon from "./Icon";

export type Status = Plan & { on?: boolean; signedIn?: boolean; customer?: boolean; error?: string };

let cached: Promise<Status> | undefined;
/** Call after signing in or out, so the next page asks again. */
export const forgetPlan = () => { cached = undefined; window.dispatchEvent(new Event(CHANGED)); };
const CHANGED = "rct-plan-changed";

const ask = (): Promise<Status> =>
  (cached ??= fetch("/api/billing/status", { cache: "no-store" })
    .then((r) => r.json())
    .catch(() => ({ error: "We couldn't check your plan." }))
    .then((s) => { if (s.error) cached = undefined; return { paid: false, packet: false, ...s }; }));

/** Undefined while checking. */
export function usePlan(): Status | undefined {
  const [status, setStatus] = useState<Status | undefined>(LOCKS ? undefined : { paid: true, packet: true });
  useEffect(() => {
    if (!LOCKS) return;
    const check = () => void ask().then(setStatus);
    check();
    window.addEventListener(CHANGED, check);
    return () => window.removeEventListener(CHANGED, check);
  }, []);
  return status;
}

// These locks only hide buttons. The server routes check for themselves (lib/guard.ts).
export const usePaid = () => usePlan()?.paid ?? false;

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
        <p><Link className="btn" href="/subscribe">See the paid plan</Link></p>
        <button type="button" className="link" onClick={() => dialog.current?.close()}>Not now</button>
      </dialog>
    </>
  );
}
