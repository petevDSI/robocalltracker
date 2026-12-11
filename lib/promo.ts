/** Promo codes for a free trial with no card. No network here, so it can be tested.
 *  A code is printed publicly (Product Hunt), so it is not a secret. */
export const TRIAL_DAYS = 30;

/** `until` is the last moment a code can be redeemed. The trial it starts still runs its full 30 days. */
const CODES: Record<string, { until: number }> = {
  PRODUCTHUNT: { until: Date.UTC(2027, 0, 11, 5) / 1000 }, // through January 10, 2027, Eastern time
};

/** Where the browser keeps a typed code while the person signs in. */
export const PROMO_KEY = "rct-promo";

export const cleanCode = (typed: unknown) => String(typed ?? "").replace(/\s+/g, "").toUpperCase().slice(0, 30);

/** The code if it can be redeemed now, or null. */
export function validCode(typed: unknown, now: number): string | null {
  const code = cleanCode(typed);
  return Object.hasOwn(CODES, code) && now < CODES[code].until ? code : null;
}
