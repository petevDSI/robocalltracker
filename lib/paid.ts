/** A copy that is not the live site. Set by next.config from Vercel's environment. */
export const TEST_COPY = process.env.NEXT_PUBLIC_TEST_COPY === "1";

/**
 * Locks show on test copies only. The live site gets them in the same release as checkout,
 * so nobody is locked out with no way to pay.
 */
export const LOCKS = TEST_COPY;

export const PRICE = "$2.99/month or $29.99/year. Renews automatically until you cancel. Cancel online anytime.";

/** Only what works today. Add cross-device access here when it is built. */
export const PAID_FEATURES = [
  "Voicemail transcripts and automatic fill-in",
  "Call log screenshot reading",
  "Carrier lookups (up to 100 a month)",
  "The filled-in FCC form",
  "The evidence packet for a lawyer",
];
