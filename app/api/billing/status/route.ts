import { signedInEmail } from "@/lib/guard";
import { billingOn, planFor } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await signedInEmail();
  const headers = { "Cache-Control": "no-store" };
  if (!billingOn()) return Response.json({ on: false, signedIn: !!email, paid: false, packet: false }, { headers });
  if (!email) return Response.json({ on: true, signedIn: false, paid: false, packet: false }, { headers });
  try {
    const { customer, ...plan } = await planFor(email);
    return Response.json({ on: true, signedIn: true, customer: !!customer, ...plan }, { headers });
  } catch (error) {
    console.error("plan check failed", error);
    return Response.json({ error: "We couldn't check your plan." }, { status: 503, headers });
  }
}
