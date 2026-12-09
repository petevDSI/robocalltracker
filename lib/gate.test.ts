import { describe, expect, it } from "vitest";
import { refusal } from "./gate";

describe("refusal", () => {
  it("allows everything while locks are off", () => {
    expect(refusal({ locked: false, signInOn: false, email: null, paid: false })).toBeNull();
  });
  it("refuses when sign-in is not set up", () => {
    expect(refusal({ locked: true, signInOn: false, email: null, paid: true })?.status).toBe(503);
  });
  it("refuses a signed-out user, even one who says they paid, and points to Sign in", () => {
    const no = refusal({ locked: true, signInOn: true, email: null, paid: true });
    expect(no?.status).toBe(401);
    expect(no?.error).toContain("Tap Sign in");
  });
  it("refuses a signed-in user who has not paid", () => {
    expect(refusal({ locked: true, signInOn: true, email: "a@example.com", paid: false })?.status).toBe(402);
  });
  it("allows a signed-in user who has paid", () => {
    expect(refusal({ locked: true, signInOn: true, email: "a@example.com", paid: true })).toBeNull();
  });
});
