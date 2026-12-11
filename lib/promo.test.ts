import { afterEach, describe, expect, it, vi } from "vitest";
import { planFrom } from "./billing";
import { validCode } from "./promo";

const now = Date.UTC(2026, 11, 11) / 1000;
const day = 86400;

describe("promo codes", () => {
  it("accepts the Product Hunt code however it is typed", () => {
    expect(validCode(" product hunt ", now)).toBe("PRODUCTHUNT");
  });
  it("refuses other codes and the code after January 10, 2027", () => {
    expect(validCode("FREE", now)).toBeNull();
    expect(validCode("constructor", now)).toBeNull();
    expect(validCode(undefined, now)).toBeNull();
    expect(validCode("PRODUCTHUNT", Date.UTC(2027, 0, 12) / 1000)).toBeNull();
  });
  it("shows a trial's end date, and keeps the packet for 60 days after", () => {
    expect(planFrom([{ status: "trialing", metadata: { promo: "PRODUCTHUNT" }, trial_end: now + 30 * day }], now)).toEqual({ paid: true, packet: true, trialEnds: now + 30 * day });
    expect(planFrom([{ status: "canceled", ended_at: now - day }], now)).toMatchObject({ paid: false, packet: true });
  });
});

describe("startTrial", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  /** A stand-in for Stripe that records what was asked. */
  function stripe(customers: { id: string }[], subs: unknown[]) {
    const posts: { path: string; body: URLSearchParams }[] = [];
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_x");
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const path = new URL(url).pathname.slice(4);
      if (init.method === "POST") posts.push({ path, body: new URLSearchParams(String(init.body)) });
      const data = path === "customers" ? customers : path === "subscriptions" ? subs : [{ id: "price_m" }];
      return Response.json(init.method === "POST" ? { id: "cus_new" } : { data });
    });
    return posts;
  }

  it("makes a 30-day trial that cancels itself with no card", async () => {
    const posts = stripe([], []);
    const { startTrial } = await import("./stripe");
    expect(await startTrial("A@Example.com", "PRODUCTHUNT")).toBe(true);
    expect(posts.map((p) => p.path)).toEqual(["customers", "subscriptions"]);
    expect(Object.fromEntries(posts[1].body)).toEqual({
      customer: "cus_new",
      "items[0][price]": "price_m",
      trial_period_days: "30",
      "trial_settings[end_behavior][missing_payment_method]": "cancel",
      "metadata[promo]": "PRODUCTHUNT",
    });
  });

  it("gives no second trial to an email that has had a plan or trial", async () => {
    const posts = stripe([{ id: "cus_1" }], [{ status: "canceled" }]);
    const { startTrial } = await import("./stripe");
    expect(await startTrial("a@example.com", "PRODUCTHUNT")).toBe(false);
    expect(posts).toEqual([]);
  });
});
