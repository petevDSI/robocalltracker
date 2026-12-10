"use client";
import { useState } from "react";

export default function Upload() {
  const [note, setNote] = useState("");
  async function send(file?: File) {
    if (!file) return;
    setNote("Uploading…");
    try {
      const res = await fetch("/api/book/file", { method: "PUT", headers: { "Content-Type": "application/pdf" }, body: file });
      const body = await res.json().catch(() => null);
      setNote(res.ok && body?.ok ? "Saved. The PDF is on sale." : (body?.error ?? "It didn't save. Try again."));
    } catch {
      setNote("It didn't save. Check your connection and try again.");
    }
  }
  return (
    <>
      <p><label>Book PDF <input type="file" accept="application/pdf" onChange={(e) => send(e.target.files?.[0])} /></label></p>
      <p role="status">{note}</p>
    </>
  );
}
