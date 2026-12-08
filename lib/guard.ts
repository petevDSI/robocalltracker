import { getAuth } from "./auth-server";
import { pretendPaid, refusal } from "./gate";
import { LOCKS, TEST_COPY } from "./paid";

/** Put in front of every route that costs money. Returns the refusal to send, or null to carry on. */
export async function paidOnly(request: Request): Promise<Response | null> {
  if (!LOCKS) return null;
  const auth = getAuth();
  let email: string | null = null;
  if (auth) {
    try {
      email = (await auth.getSession()).data?.user?.email ?? null;
    } catch (error) {
      console.error("session check failed", error); // stays signed out, so the request is refused
    }
  }
  const no = refusal({ locked: LOCKS, signInOn: !!auth, email, paid: pretendPaid(request.headers.get("cookie"), TEST_COPY) });
  return no && Response.json({ error: no.error }, { status: no.status });
}
