import { sameOrigin, signedInEmail } from "@/lib/guard";
import { planFor, portalUrl } from "@/lib/stripe";

export async function POST(request: Request) {
  const origin = sameOrigin(request);
  if (!origin) return Response.json({ error: "Not allowed." }, { status: 403 });
  const email = await signedInEmail();
  if (!email) return Response.json({ error: "Sign in first." }, { status: 401 });
  try {
    const { customer } = await planFor(email);
    if (!customer) return Response.json({ error: "There is no billing record for this account yet." }, { status: 404 });
    return Response.json({ url: await portalUrl(customer.id, origin) });
  } catch (error) {
    console.error("billing page failed", error);
    return Response.json({ error: "The billing page didn't open. Try again later." }, { status: 502 });
  }
}
