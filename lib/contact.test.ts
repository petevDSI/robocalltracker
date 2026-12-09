import { describe, expect, it } from "vitest";
import { readContact } from "./contact";

const good = { name: "Pat Example", email: "pat@example.com", message: "How do I add a voicemail?" };

describe("readContact", () => {
  it("accepts a normal message and trims it", () => {
    expect(readContact({ ...good, name: "  Pat\nExample " })).toEqual(good);
  });
  it("keeps a listed topic and drops anything else", () => {
    expect(readContact({ ...good, topic: "Billing" })).toEqual({ ...good, topic: "Billing" });
    expect(readContact({ ...good, topic: "Urgent!\r\nBcc: x" })).toEqual(good);
  });
  it("asks for a name, a usable email and a message", () => {
    expect(readContact({ ...good, name: " " })).toHaveProperty("error");
    expect(readContact({ ...good, email: "pat@example" })).toHaveProperty("error");
    expect(readContact({ ...good, email: "a@example.com, b@example.com" })).toHaveProperty("error");
    expect(readContact({ ...good, message: "" })).toHaveProperty("error");
    expect(readContact(null)).toHaveProperty("error");
  });
});
