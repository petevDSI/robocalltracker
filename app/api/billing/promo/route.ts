import { sameOrigin, signedInEmail } from "@/lib/guard";
import { LOCKS } from "@/lib/paid";
import { validCode } from "@/lib/promo";
import { startTrial } from "@/lib/stripe";

/** Starts a free trial from a promo code. No card is asked for and nothing is ever charged. */
export async function POST(request: Request) {
  if (!LOCKS || !sameOrigin(request)) return Response.json({ error: "Not allowed." }, { status: 403 });
  const email = await signedInEmail();
  if (!email) return Response.json({ error: "Sign in first. Tap Sign in at the top right." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const code = validCode(body?.code, Date.now() / 1000);
  if (!code) return Response.json({ error: "That code isn't valid, or it has expired." }, { status: 400 });
  try {
    if (!(await startTrial(email, code)))
      return Response.json({ error: "Free trials are for new accounts. This email has already had a plan or a trial." }, { status: 409 });
    return Response.json({ started: true });
  } catch (error) {
    console.error("trial start failed", error);
    return Response.json({ error: "The trial didn't start. Try again in a few minutes." }, { status: 502 });
  }
}
