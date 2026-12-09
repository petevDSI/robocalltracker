/** Who may use a feature that costs money. Anything unknown is a no. */
export function refusal(who: { locked: boolean; signInOn: boolean; email: string | null; paid: boolean }): { status: number; error: string } | null {
  if (!who.locked) return null;
  if (!who.signInOn) return { status: 503, error: "Sign-in isn't turned on yet, so paid features are off." };
  if (!who.email) return { status: 401, error: "Sign in first. Tap Sign in at the top right." };
  if (!who.paid) return { status: 402, error: "That is part of the paid plan." };
  return null;
}
