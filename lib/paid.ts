/** A copy that is not the live site. Set by next.config from Vercel's environment. */
export const TEST_COPY = process.env.NEXT_PUBLIC_TEST_COPY === "1";

/**
 * Locks show on test copies only. The live site gets them in the same release as checkout,
 * so nobody is locked out with no way to pay.
 */
export const LOCKS = TEST_COPY;

/** Test copies only. Stands in for a real subscription until checkout exists. */
export const PRETEND = "pretend-paid";

export const PRICE = "$2.99/month or $29.99/year. Renews automatically until you cancel. Cancel online anytime.";
