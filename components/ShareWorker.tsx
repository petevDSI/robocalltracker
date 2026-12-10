"use client";
import { useEffect } from "react";

export default function ShareWorker() {
  useEffect(() => { void navigator.serviceWorker?.register("/sw.js").catch(() => {}); }, []);
  return null;
}
