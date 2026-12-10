import { describe, expect, it } from "vitest";
import { isTheBook, mayDownload, SESSION_ID } from "./book";

const paid = { id: "cs_test_abcdefghij", payment_status: "paid", metadata: { product: "unwanted-pdf" } };

describe("book sales", () => {
  it("lets a paid buyer download", () => expect(mayDownload(paid)).toBe(true));
  it("refuses unpaid, refunded and other purchases", () => {
    expect(mayDownload({ ...paid, payment_status: "unpaid" })).toBe(false);
    expect(mayDownload({ ...paid, payment_status: "no_payment_required" })).toBe(false);
    expect(mayDownload({ ...paid, metadata: {} })).toBe(false);
    expect(mayDownload({ ...paid, payment_intent: { latest_charge: { refunded: true } } })).toBe(false);
  });
  it("only takes Stripe checkout ids", () => {
    expect(SESSION_ID.test(paid.id)).toBe(true);
    expect(SESSION_ID.test("cs_test_abc/../x")).toBe(false);
  });
  it("stores no other file", () => expect(isTheBook(new TextEncoder().encode("%PDF-1.7 something else"))).toBe(false));
});
