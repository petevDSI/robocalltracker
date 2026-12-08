import { createNeonAuth } from "@neon/auth/next/server";

let auth: ReturnType<typeof createNeonAuth> | undefined;

/** Null until both settings exist, so the rest of the app works without sign-in. */
export function getAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret || secret.length < 32) return null;
  return (auth ??= createNeonAuth({ baseUrl, cookies: { secret } }));
}
