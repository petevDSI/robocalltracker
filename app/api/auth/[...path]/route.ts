import { getAuth } from "@/lib/auth-server";

type Context = { params: Promise<{ path: string[] }> };

// Only what the account page uses. Password sign-up and the rest are not passed through.
const ALLOWED = new Set(["get-session", "email-otp/send-verification-otp", "sign-in/email-otp", "sign-out", "delete-user"]);

const handle = (method: "GET" | "POST") => async (request: Request, context: Context) => {
  const path = (await context.params).path.join("/");
  if (!ALLOWED.has(path)) return Response.json({ error: "Not found." }, { status: 404 });
  const auth = getAuth();
  if (!auth) return Response.json({ error: "Sign-in is not turned on." }, { status: 503 });
  return auth.handler()[method](request, context);
};

export const GET = handle("GET");
export const POST = handle("POST");
