"use client";
import { useEffect, useRef, useState } from "react";
import type { Suggestions } from "@/lib/autofill";

const CONSENT = "autofill-ok";

/** Screenshots are shrunk before sending. The original file is what gets saved. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.85));
}

/** Puts suggestions only into empty fields, and takes back its own earlier ones first. */
function fill(form: HTMLFormElement, s: Suggestions, transcript: string, mine: Map<string, string>) {
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | null;
  for (const [name, value] of mine) {
    const el = field(name);
    if (el && el.value === value) el.value = "";
  }
  mine.clear();
  let count = 0;
  const put = (name: string, value?: string) => {
    const el = field(name);
    if (!el || !value || el.value) return;
    el.value = value;
    mine.set(name, el.value);
    el.closest("details")?.setAttribute("open", "");
    count++;
  };
  for (const name of ["shown", "when", "cnam", "duration", "callback", "pitch", "web"] as const) put(name, s[name]);
  const hadCompany = !!field("company")?.value;
  put("company", s.company);
  if (!hadCompany && s.company) (form.elements.namedItem("nameSource") as HTMLSelectElement).value = "Stated on the call";
  put("said", transcript);
  for (const box of form.querySelectorAll<HTMLInputElement>('input[name="askedFor"]')) {
    if (s.askedFor?.includes(box.value) && !box.checked) {
      box.checked = true;
      box.closest("details")?.setAttribute("open", "");
      count++;
    }
  }
  return count;
}

export default function AutoFill({
  form,
  recording,
  screenshots,
  onTranscript,
  onBusy,
}: {
  form: React.RefObject<HTMLFormElement | null>;
  recording?: File;
  screenshots: File[];
  onTranscript: (text: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [agreed, setAgreed] = useState(false);
  const [status, setStatus] = useState("");
  const mine = useRef(new Map<string, string>());
  const hasFiles = !!recording || screenshots.length > 0;
  const heard = useRef<File | undefined>(undefined);

  useEffect(() => setAgreed(localStorage.getItem(CONSENT) === "yes"), []);

  useEffect(() => {
    // A different recording means the earlier transcript no longer belongs to this call.
    if (heard.current !== recording) onTranscript("");
    heard.current = recording;
    if (!agreed || !hasFiles || !form.current) return;
    const abort = new AbortController();
    onBusy(true);
    setStatus("Reading your files…");
    (async () => {
      const body = new FormData();
      if (recording) body.append("recording", recording);
      for (const file of screenshots.slice(0, 2)) body.append("screenshot", await shrink(file), "screenshot.jpg");
      const res = await fetch("/api/autofill", { method: "POST", body, signal: abort.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      if (abort.signal.aborted || !form.current) return;
      const count = fill(form.current, data.fields, data.transcript, mine.current);
      if (data.transcript) onTranscript(data.transcript);
      const needed = ["shown", "when"].filter((n) => !(form.current!.elements.namedItem(n) as HTMLInputElement).value);
      setStatus(
        (count ? "Filled in. Check every field before you save; it can mishear." : "Nothing new to fill in.") +
          (needed.length ? ` Still needed from your call log: ${needed.map((n) => (n === "shown" ? "the number" : "the date and time")).join(" and ")}.` : ""),
      );
      onBusy(false);
    })().catch((error) => {
      if (abort.signal.aborted) return;
      setStatus(error.message || "Could not read the files. Type the details instead; the files still save.");
      onBusy(false);
    });
    return () => {
      abort.abort();
      onBusy(false);
    };
  }, [agreed, recording, screenshots]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hasFiles) return null;
  return (
    <div className="card">
      <b>Fill in the form for me (beta)</b>
      {agreed ? (
        <>
          <p role="status">{status}</p>
          <button type="button" className="link" onClick={() => { localStorage.removeItem(CONSENT); setAgreed(false); }}>Turn off automatic fill-in</button>
        </>
      ) : (
        <>
          <p className="mute">To do this, your voicemail and screenshot are sent through Vercel to OpenAI and Google to be read. Your saved calls stay on this device. This stays on until you turn it off.</p>
          <button type="button" className="btn" onClick={() => { localStorage.setItem(CONSENT, "yes"); setAgreed(true); }}>Send and fill in</button>
        </>
      )}
    </div>
  );
}
