export type ComplaintInput = {
  receiving: string;
  shown: string;
  callback: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  zone: string;
  kind: "" | "voicemail" | "answered" | "missed";
  said: string;
  stop: "" | "yes" | "no" | "unsure";
  stopWhen: string;
  dncDate: string;
  extra: string;
};

export const BLANK: ComplaintInput = { receiving: "", shown: "", callback: "", date: "", time: "", zone: "", kind: "", said: "", stop: "", stopWhen: "", dncDate: "", extra: "" };

const v = (s: string) => s.trim() || "unknown";
const KIND = { voicemail: "Voicemail left", answered: "I answered", missed: "Missed call, no voicemail" } as const;
const STOP = { yes: "Yes", no: "No", unsure: "Not sure" } as const;

/** Plain-text summary for pasting into a report form. Blank fields say "unknown"; nothing is guessed. */
export function complaintSummary(i: ComplaintInput): string {
  const when = i.date ? `${i.date}${i.time ? ` ${i.time}` : ""}${i.zone.trim() ? ` ${i.zone.trim()}` : ""}` : "unknown";
  const lines = [
    "UNWANTED CALL SUMMARY",
    "",
    `Number that received the call: ${v(i.receiving)}`,
    `Number my phone displayed: ${v(i.shown)}`,
    `Callback number given in the call or message: ${v(i.callback)}`,
    `Date and time: ${when}`,
    `What happened: ${i.kind ? KIND[i.kind] : "unknown"}`,
    `What the call or message said, in my words: ${v(i.said)}`,
    `Did I ask them to stop: ${i.stop ? STOP[i.stop] : "not recorded"}${i.stop === "yes" && i.stopWhen.trim() ? ` (${i.stopWhen.trim()})` : ""}`,
    `Date my number was added to the Do Not Call Registry: ${v(i.dncDate)}`,
  ];
  if (i.extra.trim()) lines.push(`Other details: ${i.extra.trim()}`);
  lines.push("", "The displayed number may not be the real source of the call. I have not identified who made it. I kept the original voicemail or screenshot, if any.");
  return lines.join("\n");
}
