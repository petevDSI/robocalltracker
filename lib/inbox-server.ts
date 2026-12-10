import { addressFor } from "./inbox";
import { paidOnly, signedInEmail } from "./guard";

const API = "https://api.resend.com/emails/receiving";

export const resend = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, cache: "no-store" });
  if (!res.ok) throw new Error(`Resend answered ${res.status}`);
  return res.json() as Promise<T>;
};

/** The signed-in paying user's address, or the response that turns them away. */
export async function myAddress(): Promise<{ no: Response } | { no: null; address: string }> {
  const domain = process.env.INBOX_DOMAIN;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!domain || !secret || !process.env.RESEND_API_KEY) return { no: Response.json({ error: "Email-in isn't turned on yet." }, { status: 503 }) };
  const refused = await paidOnly();
  if (refused) return { no: refused };
  const email = await signedInEmail();
  if (!email) return { no: Response.json({ error: "Sign in first. Tap Sign in at the top right." }, { status: 401 }) };
  return { no: null, address: addressFor(email, secret, domain) };
}
