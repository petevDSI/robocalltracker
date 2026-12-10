/** A copy that is not the live site. Set by next.config from Vercel's environment. */
export const TEST_COPY = process.env.NEXT_PUBLIC_TEST_COPY === "1";

/** Paid features are locked and the paid plan is on sale. */
export const LOCKS = true;

export const PRICE = "$2.99/month or $29.99/year. Renews automatically until you cancel. Cancel online anytime.";

/** Only what works today. Add cross-device access here when it is built. */
export const PAID_FEATURES = [
  "Voicemail transcripts and automatic fill-in",
  "Call log screenshot reading",
  "Carrier lookups (up to 100 a month)",
  "The filled-in FCC form",
  "The evidence packet for a lawyer",
  "Share voicemails and screenshots straight to the app (Android)",
  ...(process.env.NEXT_PUBLIC_INBOX ? ["Email voicemails and screenshots to your private address"] : []),
];
