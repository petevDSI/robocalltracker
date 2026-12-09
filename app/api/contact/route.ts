import { readContact } from "@/lib/contact";
import { sameOrigin } from "@/lib/guard";
import { TEST_COPY } from "@/lib/paid";

// Sends the message to the owner's inbox through Resend. The address and key are Vercel settings,
// not code, because the repo is public.
const HOURLY = 20; // per running server; slows a script that fills the inbox
let sent: number[] = [];

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Not allowed." }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (body?.website) return Response.json({ ok: true }); // a hidden box only scripts fill in
  const contact = readContact(body);
  if ("error" in contact) return Response.json(contact, { status: 400 });

  const { RESEND_API_KEY: key, CONTACT_TO: to } = process.env;
  if (!key || !to) return Response.json({ error: "The contact form isn't set up yet." }, { status: 503 });
  sent = sent.filter((t) => t > Date.now() - 3_600_000);
  if (sent.length >= HOURLY) return Response.json({ error: "Too many messages right now. Try again in an hour." }, { status: 429 });
  sent.push(Date.now());

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "RoboCall Tracker <contact@robocalltracker.com>",
        to: [to],
        reply_to: contact.email,
        subject: `${TEST_COPY ? "[Test copy] " : ""}Contact form${contact.topic ? ` (${contact.topic})` : ""}: ${contact.name}`,
        text: `From: ${contact.name} <${contact.email}>\n\n${contact.message}\n`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("contact send failed", error);
    return Response.json({ error: "Your message didn't send. Try again later." }, { status: 502 });
  }
}
