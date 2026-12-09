import { describeLookup, type Lookup } from "./carrier";
import { dateOnly, full } from "./format";
import { describeManager, managerLines, type Managers } from "./tollfree";
import { daysAfterStop, digits, isOffHours, autoFilledText, nameLabel, stopLabel, stopStatus, warnings } from "./rules";
import type { Call, EvidenceFile, Filing, Phone } from "./types";

const list = (a: string[]) => a.join(", ");
type Part = string | false | null | undefined;

export function summary(calls: Call[], files: EvidenceFile[], filings: Filing[], phone: Phone, managers: Managers = {}) {
  const ordered = [...calls].sort((a, b) => a.when.localeCompare(b.when));
  const names = (c: Call) => list(files.filter((f) => c.fileIds.includes(f.id)).map((f) => f.name));
  const each = (f: (c: Call) => Part[]) =>
    ordered
      .map((c) => {
        const parts = f(c).filter(Boolean);
        return parts.length ? `- ${full(c.when)} (${c.timeZone}): ${parts.join("; ")}` : "";
      })
      .filter(Boolean)
      .join("\n");

  const called = [phone.number, phone.lineType, phone.carrier && `carrier ${phone.carrier}`].filter(Boolean).join(", ");
  const sections: [string, Part[]][] = [
    ["CALL TRAIL", [
      `Phone called: ${called}`,
      each((c) => [`from ${c.shown}`, c.cnam && `caller ID name ${c.cnam}`, c.callback && `callback ${c.callback}`, c.duration && `length ${c.duration}`, !c.timeConfirmed && "date and time not confirmed", autoFilledText(c) && `read automatically from the files and not changed by the person who saved the call: ${autoFilledText(c)}`]),
    ]],
    ["RECORDINGS AND CALL MECHANICS", [
      each((c) => [`${c.outcome}, ${c.voice.toLowerCase()}`, names(c) && `files ${names(c)}`, list(c.signs), c.notes.length > 0 && `said${c.notes[c.notes.length - 1].source ? " (machine transcript)" : ""}: "${c.notes[c.notes.length - 1].text}"`]),
    ]],
    ["WHO MAY BE BEHIND IT", [
      each((c) => [c.company && `${c.company} (${nameLabel(c)})`, c.pitch && `selling ${c.pitch}`, c.web && `website or code ${c.web}`, ...managerLines(c, managers)]),
    ]],
    ["CONSENT AND STOP REQUESTS", [
      [phone.dncDate && `On Do Not Call since: ${dateOnly(phone.dncDate)}.`, `Permission given: ${phone.consent}.`].filter(Boolean).join(" "),
      each((c) => {
        const n = daysAfterStop(c, calls);
        const s = stopStatus(c);
        const asked = [
          c.stopMethod && c.stopMethod.toLowerCase(),
          c.stopDate && `on ${full(c.stopDate)}`,
          c.stopRecipient && `to ${c.stopRecipient}`,
          !c.stopDate && "date not recorded",
        ].filter(Boolean);
        return [
          s === "yes" && `asked them to stop${asked.length ? ` (${asked.join(", ")})` : ""}`,
          s === "no" && "did not ask them to stop",
          s === "unsure" && "not sure whether a stop request was made",
          n !== null && `call came ${n} day(s) after a stop request`,
        ];
      }),
    ]],
    ["HARM AND FILINGS", [
      each((c) => [c.askedFor.length > 0 && `asked for ${list(c.askedFor)}`, c.money !== "No" && c.money, list(c.disruption), isOffHours(c.when) && "outside 8 AM to 9 PM"]),
      filings.map((f) => `- Filed: ${[f.where, f.ref, dateOnly(f.date)].filter(Boolean).join(", ")}`).join("\n"),
    ]],
  ];

  return sections
    .map(([title, lines]) => [title, lines.filter(Boolean).join("\n")])
    .filter(([, body]) => body)
    .map(([title, body], i) => `${i + 1}. ${title}\n${body}`)
    .join("\n\n");
}

export const facts = (c: Call, phone: Phone, managers: Managers = {}) =>
  `Unwanted call report
Number that called: ${c.shown}
Number called: ${phone.number || "(add your number)"}
Date and time: ${full(c.when)} (${c.timeZone})${c.callback ? `\nCallback number given: ${c.callback}` : ""}
What happened: ${c.outcome}, ${c.voice.toLowerCase()}${managerLines(c, managers).map((l) => `\n${l}`).join("")}
Please investigate and keep your records of this call.`;

/** Quote every cell, and stop spreadsheet apps from running a cell as a formula. */
export const csv = (rows: string[][]) =>
  rows.map((r) => r.map((v) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`).join(",")).join("\r\n");

export function callRows(calls: Call[], files: EvidenceFile[], phone: Phone, lookups: Record<string, Lookup> = {}, managers: Managers = {}) {
  const head = ["Date and time", "Time zone", "Time confirmed", "Number shown", "Callback", "Caller ID name", "Length", "What happened", "Speaker", "Asked to stop", "Stop method", "Stop request date", "Stop request sent to", "Dialer signs", "Company", "Name status", "Name source", "Pitch", "Website or code", "Asked for", "Money", "Disruption", "What was said (all versions)", "Files", "Flags", "Callback carrier lookup", "Number shown carrier lookup", "Callback toll-free manager", "Number shown toll-free manager"];
  return [
    head,
    ...[...calls]
      .sort((a, b) => a.when.localeCompare(b.when))
      .map((c) => [c.when.replace("T", " "), c.timeZone, c.timeConfirmed ? "Yes" : "No", c.shown, c.callback, c.cnam, c.duration, c.outcome, c.voice, stopLabel(c), c.stopMethod, c.stopDate ? c.stopDate.replace("T", " ") : "", c.stopRecipient ?? "", list(c.signs), c.company, nameLabel(c), c.nameSource, c.pitch, c.web, list(c.askedFor), c.money, list(c.disruption), c.notes.map((n, i) => `[v${i + 1}${n.source ? " machine transcript" : ""} ${n.at}] ${n.text}`).join(" | "), list(files.filter((f) => c.fileIds.includes(f.id)).map((f) => f.name)), warnings(c, calls, phone).join(" "), describeLookup(lookups[digits(c.callback)]), describeLookup(lookups[digits(c.shown)]), describeManager(managers[digits(c.callback)]), describeManager(managers[digits(c.shown)])]),
  ];
}
