/** Plan rules. No network here, so they can be tested. */
export type Sub = {
  status: string;
  ended_at?: number | null;
  cancel_at?: number | null;
  cancel_at_period_end?: boolean;
  current_period_end?: number;
  trial_end?: number | null;
  metadata?: Record<string, string>;
  items?: { data: { current_period_end?: number }[] };
};

export type Plan = {
  paid: boolean;
  /** May download the evidence packet: paying, or within 60 days of the plan ending. */
  packet: boolean;
  /** Seconds since 1970. Set when a running plan has been cancelled. */
  ends?: number;
  /** Set during a promo-code trial: no card, so it ends by itself. */
  trialEnds?: number;
  packetUntil?: number;
};

const RUNNING = ["active", "trialing", "past_due"]; // past_due: Stripe is still retrying the card
const GRACE = 60 * 86400;

export function planFrom(subs: Sub[], now: number): Plan {
  const running = subs.find((s) => RUNNING.includes(s.status));
  if (running) {
    if (running.status === "trialing" && running.metadata?.promo && running.trial_end) return { paid: true, packet: true, trialEnds: running.trial_end };
    const ends = running.cancel_at ?? (running.cancel_at_period_end ? (running.items?.data[0]?.current_period_end ?? running.current_period_end) : undefined);
    return { paid: true, packet: true, ...(ends ? { ends } : {}) };
  }
  const ended = Math.max(0, ...subs.filter((s) => s.status === "canceled").map((s) => s.ended_at ?? 0));
  return ended && now < ended + GRACE ? { paid: false, packet: true, packetUntil: ended + GRACE } : { paid: false, packet: false };
}

/** A test copy may only use a test key, and the live site only a live key. */
export const keyAllowed = (key: string | undefined, testCopy: boolean) =>
  !!key && (testCopy ? /^(sk|rk)_test_/ : /^(sk|rk)_live_/).test(key);

export const LOOKUP_CAP = 100;

/** The new monthly carrier-lookup count to save, or null when the month's limit is used up. */
export function lookupsAfter(saved: Record<string, string>, month: string): { lookup_month: string; lookup_count: string } | null {
  const used = saved.lookup_month === month ? Number(saved.lookup_count) || 0 : 0;
  return used >= LOOKUP_CAP ? null : { lookup_month: month, lookup_count: String(used + 1) };
}
