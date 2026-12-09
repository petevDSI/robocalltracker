import { dateOnly, full } from "./format";
import { NOT_LEGAL } from "./notice";
import { summary } from "./report";
import type { Data } from "./store";

export type Print = { name: string; sha: string; match: boolean };

// The built-in PDF fonts cover Western characters only, so swap or drop the rest.
const plain = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/[^\n\x20-\x7e\xa0-\xff]/g, "?");

const NAVY: [number, number, number] = [7, 15, 43];
const INK: [number, number, number] = [19, 27, 54];
const MUTE: [number, number, number] = [89, 97, 125];
const LINE: [number, number, number] = [223, 227, 240];
const CYAN: [number, number, number] = [10, 191, 220];

/** A branded PDF copy of the summary: logo, numbered sections, fingerprints and the "not lawyers" notice. */
export async function summaryPdf({ calls, files, filings, phone, managers }: Data, prints: Print[], exportedAt = new Date()): Promise<Uint8Array> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = 612, H = 792, M = 54, TEXT = W - 2 * M;
  let y = 0;

  const color = (c: [number, number, number], kind: "text" | "draw" | "fill" = "text") =>
    kind === "text" ? doc.setTextColor(...c) : kind === "draw" ? doc.setDrawColor(...c) : doc.setFillColor(...c);
  const room = (need: number) => { if (y + need > H - 60) { doc.addPage(); y = M; } };
  const write = (text: string, size: number, c = INK, bold = false, x = M, width = TEXT, lead = 1.4) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    color(c);
    for (const line of doc.splitTextToSize(plain(text), width) as string[]) {
      room(size * lead);
      doc.text(line, x, y + size);
      y += size * lead;
    }
  };

  // Logo, drawn from the same shapes as the site's mark.
  const logo = (x: number, top: number, size: number) => {
    const k = size / 660;
    const P = (a: number, b: number): [number, number] => [x + a * k, top + b * k];
    color([0, 25, 73], "fill");
    doc.roundedRect(x, top, size, size, 135 * k, 135 * k, "F");
    doc.setLineCap("round").setLineJoin("round");
    color(CYAN, "draw");
    doc.setLineWidth(46 * k);
    for (const [a, b, c, d] of [[80, 205, 80, 138], [80, 138, 140, 78], [140, 78, 205, 78], [455, 78, 520, 78], [520, 78, 580, 138], [580, 138, 580, 205], [580, 455, 580, 520], [580, 520, 520, 580], [520, 580, 455, 580], [205, 580, 140, 580], [140, 580, 80, 520], [80, 520, 80, 455]]) doc.line(...P(a, b), ...P(c, d));
    color([255, 255, 255], "draw");
    doc.setLineWidth(124 * k);
    doc.line(...P(221, 212), ...P(228, 264));
    doc.line(...P(398, 429), ...P(448, 436));
    doc.setLineWidth(80 * k);
    const curve = (t: number): [number, number] => { const u = 1 - t; return [u * u * 228 + 2 * u * t * 272 + t * t * 400, u * u * 262 + 2 * u * t * 382 + t * t * 430]; };
    for (let i = 0; i < 12; i++) doc.line(...P(...curve(i / 12)), ...P(...curve((i + 1) / 12)));
    color([255, 92, 2], "fill");
    doc.circle(...P(422, 237), 63 * k, "F");
  };

  // Cover
  color(NAVY, "fill");
  doc.rect(0, 0, W, 250, "F");
  logo(M, 40, 34);
  doc.setFont("helvetica", "bold").setFontSize(16);
  color([255, 255, 255]);
  doc.text("RoboCall", M + 44, 63);
  color(CYAN);
  doc.text("Tracker", M + 44 + doc.getTextWidth("RoboCall "), 63);
  doc.setFontSize(34);
  color([255, 255, 255]);
  doc.text("Evidence summary", M, 140);
  doc.setFont("helvetica", "normal").setFontSize(10.5);
  color([185, 194, 234]);
  doc.text(plain(`Prepared from the owner's own records. Exported ${full(exportedAt.toISOString().slice(0, 16))} UTC.`), M, 162);
  const ordered = [...calls].sort((a, b) => a.when.localeCompare(b.when));
  const stats: [string, string][] = [[String(calls.length), calls.length === 1 ? "call" : "calls"], [String(files.length), files.length === 1 ? "original file" : "original files"]];
  if (ordered.length) stats.push([`${dateOnly(ordered[0].when.slice(0, 10))} to ${dateOnly(ordered.at(-1)!.when.slice(0, 10))}`, "date range"]);
  let sx = M;
  for (const [big, small] of stats) {
    doc.setFont("helvetica", "bold").setFontSize(big.length > 6 ? 13 : 24);
    color([255, 255, 255]);
    doc.text(plain(big), sx, 212);
    doc.setFont("helvetica", "normal").setFontSize(9.5);
    color([185, 194, 234]);
    doc.text(small, sx, 228);
    sx += Math.max(doc.getTextWidth(plain(big)) * (big.length > 6 ? 1 : 1) + 36, 90);
  }
  y = 290;

  // Sections, from the same text the .txt summary uses.
  const heading = (n: number | string, title: string) => {
    room(60);
    y += 14;
    color(INK, "draw");
    doc.setLineWidth(1);
    doc.circle(M + 10, y + 9, 10, "S");
    doc.setFont("helvetica", "bold").setFontSize(10);
    color(INK);
    doc.text(String(n), M + 10, y + 12.5, { align: "center" });
    doc.setFontSize(14);
    doc.text(plain(title), M + 30, y + 14);
    y += 30;
  };
  const rule = () => { color(LINE, "draw"); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 8; };
  const blocks = summary(calls, files, filings, phone, managers).split(/\n\n(?=\d\. )/).filter(Boolean);
  for (const block of blocks) {
    const [head, ...lines] = block.split("\n");
    const [, n, title] = head.match(/^(\d)\. (.*)$/) ?? [];
    heading(n ?? "", (title ?? head).toLowerCase().replace(/^\w/, (c) => c.toUpperCase()));
    for (const l of lines) {
      write(l.startsWith("- ") ? l.slice(2) : l, 10.5, l.startsWith("- ") ? INK : MUTE);
      y += 2;
      rule();
    }
  }

  if (prints.length) {
    heading(blocks.length + 1, "Original files and fingerprints");
    for (const p of prints) {
      room(46);
      write(p.name, 10.5, INK, true);
      write(`SHA-256 ${p.sha}`, 8.5, MUTE);
      write(p.match ? "Unchanged since it was added" : "NO MATCH: this file changed since it was added", 9, p.match ? [18, 113, 74] : [179, 38, 30], true);
      y += 2;
      rule();
    }
    write("Steps to check a file are in how-to-check-files.txt.", 9.5, MUTE);
  }

  // Notice
  y += 18;
  const note = `${NOT_LEGAL} We do not promise any payment. A fingerprint shows a file has not changed since it was added; it does not prove when a call happened or who made it.`;
  doc.setFont("helvetica", "normal").setFontSize(9.5);
  const lines = doc.splitTextToSize(plain(note), TEXT - 28) as string[];
  room(lines.length * 13 + 28);
  color([255, 240, 204], "fill");
  doc.roundedRect(M, y, TEXT, lines.length * 13 + 22, 8, 8, "F");
  color([133, 81, 0]);
  doc.text(lines, M + 14, y + 20);

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(8.5);
    color(MUTE);
    doc.text("RoboCall Tracker - robocalltracker.com - Not legal advice", M, H - 30);
    doc.text(`Page ${i} of ${pages}`, W - M, H - 30, { align: "right" });
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
