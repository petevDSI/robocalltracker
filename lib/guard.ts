import { getAuth } from "./auth-server";
import { refusal } from "./gate";
import { LOCKS } from "./paid";
import { planFor } from "./stripe";

/** The signed-in email, only if it has been proven by an emailed code. */
export async function signedInEmail(): Promise<string | null> {
  const auth = getAuth();
  if (!auth) return null;
  try {
    const user = (await auth.getSession()).data?.user;
    return user?.emailVerified ? user.email : null;
  } catch (error) {
    console.error("session check failed", error); // stays signed out, so the request is refused
    return null;
  }
}

/** Only requests from this site's own pages. */
export function sameOrigin(request: Request): string | null {
  const origin = request.headers.get("origin");
  return origin && URL.canParse(origin) && new URL(origin).host === request.headers.get("host") ? origin : null;
}

type Checked = { no: Response } | { no: null; customer?: { id: string; metadata: Record<string, string> } };

/** Put in front of every route that costs money. */
export async function checkPaid(): Promise<Checked> {
  if (!LOCKS) return { no: null };
  const email = await signedInEmail();
  let plan: Awaited<ReturnType<typeof planFor>> = { paid: false, packet: false };
  if (email) {
    try {
      plan = await planFor(email);
    } catch (error) {
      console.error("plan check failed", error);
      return { no: Response.json({ error: "We couldn't check your plan. Try again in a minute." }, { status: 503 }) };
    }
  }
  const no = refusal({ locked: LOCKS, signInOn: !!getAuth(), email, paid: plan.paid });
  return no ? { no: Response.json({ error: no.error }, { status: no.status }) } : { no: null, customer: plan.customer };
}

export const paidOnly = async (): Promise<Response | null> => (await checkPaid()).no;
