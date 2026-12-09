import { dateOnly, full } from "./format";
import { NOT_LEGAL } from "./notice";
import { summary } from "./report";
import type { Data } from "./store";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const LOGO = `<svg viewBox="0 0 660 660" width="44" height="44" aria-hidden="true"><rect width="660" height="660" rx="135" fill="#001949"/><path d="M80 205V138A60 60 0 0 1 140 78h65M455 78h65a60 60 0 0 1 60 60v67M580 455v65a60 60 0 0 1-60 60h-65M205 580h-65a60 60 0 0 1-60-60v-65" fill="none" stroke="#0ABFDC" stroke-width="46" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M221 212l7 52M398 429l50 7" stroke-width="124"/><path d="M228 262Q272 382 400 430" stroke-width="80"/></g><circle cx="422" cy="237" r="63" fill="#FF5C02"/></svg>`;

const CSS = `
*{box-sizing:border-box}body{margin:0;background:#fff;color:#131b36;font:15px/1.6 Figtree,"Helvetica Neue",Arial,sans-serif}
.cover{background:#070f2b;color:#fff;padding:36px 48px 44px}.brand{display:flex;align-items:center;gap:12px;font:700 20px Poppins,Arial,sans-serif}.brand em{font-style:normal;font-weight:500;color:#0ABFDC}
.cover h1{font:600 40px/1.1 Poppins,Arial,sans-serif;letter-spacing:-.02em;margin:48px 0 8px}.cover p{margin:0;color:#b9c2ea}
.facts{display:flex;gap:40px;margin-top:28px}.facts b{display:block;font:600 28px Poppins,Arial,sans-serif;color:#fff}.facts span{font-size:13px;color:#b9c2ea}
main{max-width:760px;margin:0 auto;padding:8px 48px 40px}
h2{font:600 20px Poppins,Arial,sans-serif;letter-spacing:-.01em;margin:36px 0 8px;display:flex;gap:12px;align-items:center}
h2 i{display:grid;place-items:center;width:28px;height:28px;border:1.5px solid #131b36;border-radius:50%;font:600 13px Poppins,Arial,sans-serif;font-style:normal}
ul{list-style:none;margin:0;padding:0}li{padding:10px 0;border-bottom:1px solid #dfe3f0;overflow-wrap:anywhere}p.line{margin:0;padding:10px 0;border-bottom:1px solid #dfe3f0;color:#59617d}
.notice{margin-top:40px;padding:14px 18px;border-radius:12px;background:#fff0cc;color:#855100;font-size:13px}
table{width:100%;border-collapse:collapse;font-size:12px}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #dfe3f0;overflow-wrap:anywhere;vertical-align:top}th{color:#59617d;font-weight:600}
.ok{color:#12714a;font-weight:600}.bad{color:#b3261e;font-weight:700}
footer{max-width:760px;margin:0 auto;padding:0 48px 36px;font-size:12px;color:#59617d}
@media print{.cover{-webkit-print-color-adjust:exact;print-color-adjust:exact}h2{break-after:avoid}li,tr{break-inside:avoid}}
`;

/** A branded, printable copy of the summary. Opens in any browser; print it to make a PDF. */
export function summaryHtml({ calls, files, filings, phone, managers }: Data, fingerprints: { name: string; path: string; sha: string; match: boolean }[], exportedAt = new Date()) {
  const ordered = [...calls].sort((a, b) => a.when.localeCompare(b.when));
  const sections = summary(calls, files, filings, phone, managers).split(/\n\n(?=\d\. )/).filter(Boolean);
  const body = sections
    .map((block) => {
      const [head, ...lines] = block.split("\n");
      const [, n, title] = head.match(/^(\d)\. (.*)$/) ?? [];
      const items = lines.map((l) => (l.startsWith("- ") ? `<li>${esc(l.slice(2))}</li>` : `<p class="line">${esc(l)}</p>`)).join("");
      return `<h2><i>${n}</i>${esc(title ?? head)}</h2><ul>${items}</ul>`;
    })
    .join("");
  const prints = fingerprints.length
    ? `<h2><i>${sections.length + 1}</i>Original files and fingerprints</h2><table><tr><th>File</th><th>SHA-256 fingerprint</th><th>Unchanged</th></tr>${fingerprints
        .map((f) => `<tr><td>${esc(f.name)}</td><td>${esc(f.sha.slice(0, 32))}…</td><td class="${f.match ? "ok" : "bad"}">${f.match ? "Yes" : "NO"}</td></tr>`)
        .join("")}</table><p class="line">Full fingerprints are in file-fingerprints.csv. Steps to check a file are in how-to-check-files.txt.</p>`
    : "";
  const range = ordered.length ? `${dateOnly(ordered[0].when.slice(0, 10))} to ${dateOnly(ordered.at(-1)!.when.slice(0, 10))}` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RoboCall Tracker evidence summary</title><style>${CSS}</style></head><body>
<div class="cover"><div class="brand">${LOGO}<span>RoboCall <em>Tracker</em></span></div>
<h1>Evidence summary</h1><p>Prepared from the owner's own records. Exported ${esc(full(exportedAt.toISOString().slice(0, 16)))} UTC.</p>
<div class="facts"><div><b>${calls.length}</b><span>${calls.length === 1 ? "call" : "calls"}</span></div><div><b>${files.length}</b><span>original ${files.length === 1 ? "file" : "files"}</span></div>${range ? `<div><b>${esc(range)}</b><span>date range</span></div>` : ""}</div></div>
<main>${body}${prints}<div class="notice">${esc(NOT_LEGAL)} We do not promise any payment. A fingerprint shows a file has not changed since it was added; it does not prove when a call happened or who made it.</div></main>
<footer>RoboCall Tracker · robocalltracker.com</footer></body></html>`;
}
