"use client";
import { useEffect, useState } from "react";

/** Plays a recording or shows a picture straight from the file on this device. Nothing is uploaded. */
export default function FilePreview({ blob, name, type }: { blob: Blob; name: string; type: string }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setUrl(next);
    setFailed(false);
    return () => URL.revokeObjectURL(next);
  }, [blob]);

  const audio = type.startsWith("audio/") || /\.(m4a|mp3|wav|amr|aac|caf|ogg)$/i.test(name);
  const image = !audio && (type.startsWith("image/") || /\.(png|jpe?g|heic|webp|gif)$/i.test(name));
  if (!url || (!audio && !image)) return null;
  if (failed) return <p className="mute">This browser can&apos;t {audio ? "play" : "show"} {name}. The original file is still kept.</p>;
  if (audio) return <audio controls preload="metadata" src={url} aria-label={name} onError={() => setFailed(true)} style={{ width: "100%", marginTop: 8 }} />;
  return (
    <a href={url} target="_blank" rel="noopener" title="Open full size">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={name} onError={() => setFailed(true)} style={{ display: "block", maxWidth: "100%", maxHeight: 420, margin: "8px auto 0", borderRadius: 12 }} />
    </a>
  );
}
