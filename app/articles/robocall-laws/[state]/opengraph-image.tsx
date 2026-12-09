import { ImageResponse } from "next/og";
import { STATES, guide } from "@/lib/articles";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "RoboCall Tracker state law guide";
export const generateStaticParams = () => STATES.map((s) => ({ state: s.slug }));

export default async function Image({ params }: { params: Promise<{ state: string }> }) {
  const s = guide((await params).state)!;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0d1b45", color: "#fff", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 34, color: "#0ABFDC" }}>RoboCall Tracker</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: s.name.length > 12 ? 82 : 100, fontWeight: 700 }}>{s.name}</div>
          <div style={{ display: "flex", fontSize: 64, color: "#ff8a63" }}>robocall laws and penalties</div>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#ffc94a" }}>Log the call. Keep the proof.</div>
      </div>
    ),
    size,
  );
}
