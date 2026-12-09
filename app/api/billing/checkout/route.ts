import { sameOrigin, signedInEmail } from "@/lib/guard";
import { LOCKS } from "@/lib/paid";
import { checkoutUrl, planFor } from "@/lib/stripe";

export async function POST(request: Request) {
  const origin = sameOrigin(request);
  if (!LOCKS || !origin) return Response.json({ error: "Not allowed." }, { status: 403 });
  const email = await signedInEmail();
  if (!email) return Response.json({ error: "Sign in first. Tap Sign in at the top right." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (body?.agreed !== true || (body.interval !== "month" && body.interval !== "year"))
    return Response.json({ error: "Tick the box to agree before continuing." }, { status: 400 });
  try {
    const plan = await planFor(email);
    if (plan.paid) return Response.json({ error: "You already have the paid plan. See your Account page." }, { status: 409 });
    return Response.json({ url: await checkoutUrl(email, body.interval, origin, plan.customer?.id) });
  } catch (error) {
    console.error("checkout failed", error);
    return Response.json({ error: "Checkout didn't open. Nothing was charged. Try again later." }, { status: 502 });
  }
}
