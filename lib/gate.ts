import { PRETEND } from "./paid";

/** Who may use a feature that costs money. Anything unknown is a no. */
export function refusal(who: { locked: boolean; signInOn: boolean; email: string | null; paid: boolean }): { status: number; error: string } | null {
  if (!who.locked) return null;
  if (!who.signInOn) return { status: 503, error: "Sign-in isn't turned on yet, so paid features are off." };
  if (!who.email) return { status: 401, error: "Sign in first. Tap Account at the top right." };
  if (!who.paid) return { status: 402, error: "That is part of the paid plan." };
  return null;
}

/** Stands in for a real subscription until checkout exists. Never counts on the live site. */
export const pretendPaid = (cookies: string | null, testCopy: boolean) =>
  testCopy && (cookies ?? "").split(";").some((c) => c.trim() === `${PRETEND}=1`);
