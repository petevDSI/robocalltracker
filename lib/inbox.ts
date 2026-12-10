// Emailed-in evidence. Each paying user has a private address; Resend receives the mail and keeps it 30 days.
import { createHmac } from "node:crypto";

export type Attachment = { id: string; filename: string | null; content_type: string; content_disposition?: string | null; size: number };
export type Received = { id: string; to: string[]; received_for?: string[]; created_at: string; attachments: Attachment[] };
export type InboxFile = { key: string; email: string; id: string; name: string; type: string; size: number; received: string };

export const MAX_BYTES = 25_000_000;
const MIN_PICTURE = 10_000; // smaller pictures are signature logos, not screenshots
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o or 1/l/i, so it can be typed by hand

/** The same email always gets the same address, so nothing has to be stored. Changing the secret changes every address. */
export function addressFor(email: string, secret: string, domain: string): string {
  const bytes = createHmac("sha256", secret).update(`inbox:${email.trim().toLowerCase()}`).digest();
  const code = [...bytes.subarray(0, 12)].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  return `calls-${code}@${domain.toLowerCase()}`;
}

/** The type to serve a file as, or null for anything that is not a recording or a screenshot. */
export function kindOf(a: Attachment): string | null {
  const type = a.content_type.toLowerCase().split(";")[0].trim();
  const name = (a.filename ?? "").toLowerCase();
  if (a.size > MAX_BYTES) return null;
  if (type.startsWith("audio/") || /\.(m4a|mp3|wav|amr|aac|caf|ogg)$/.test(name)) return type.startsWith("audio/") ? type : "audio/mp4";
  const picture = /^image\/(png|jpeg|heic|heif|webp)$/.test(type) ? type : /\.(png|jpe?g)$/.test(name) ? (name.endsWith("png") ? "image/png" : "image/jpeg") : null;
  return picture && a.size >= MIN_PICTURE ? picture : null;
}

export const sentTo = (mail: Received, address: string) => [...mail.to, ...(mail.received_for ?? [])].some((a) => a.toLowerCase().includes(address));

export function inboxFiles(mails: Received[], address: string): InboxFile[] {
  return mails.filter((m) => sentTo(m, address)).flatMap((m) =>
    m.attachments.flatMap((a) => {
      const type = kindOf(a);
      return type ? [{ key: `${m.id}:${a.id}`, email: m.id, id: a.id, name: a.filename || (type.startsWith("audio/") ? "voicemail.m4a" : "screenshot.png"), type, size: a.size, received: m.created_at }] : [];
    }),
  );
}
