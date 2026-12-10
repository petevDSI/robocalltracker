import { describe, expect, it } from "vitest";
import { addressFor, inboxFiles, kindOf, type Received } from "./inbox";

const a = (over = {}) => ({ id: "a1", filename: "vm.m4a", content_type: "audio/x-m4a", size: 50_000, ...over });

describe("private address", () => {
  it("is stable, ignores capitals, and differs by person and secret", () => {
    const one = addressFor("Sam@Example.com", "s1", "in.example.com");
    expect(one).toMatch(/^calls-[a-z2-9]{12}@in\.example\.com$/);
    expect(addressFor(" sam@example.com", "s1", "in.example.com")).toBe(one);
    expect(addressFor("pat@example.com", "s1", "in.example.com")).not.toBe(one);
    expect(addressFor("sam@example.com", "s2", "in.example.com")).not.toBe(one);
  });
});

describe("which attachments count", () => {
  it("takes recordings and screenshots", () => {
    expect(kindOf(a())).toBe("audio/x-m4a");
    expect(kindOf(a({ content_type: "application/octet-stream" }))).toBe("audio/mp4");
    expect(kindOf(a({ filename: "s.png", content_type: "image/png" }))).toBe("image/png");
  });
  it("leaves out logos, web pages, vector pictures and huge files", () => {
    expect(kindOf(a({ filename: "logo.png", content_type: "image/png", size: 2000 }))).toBeNull();
    expect(kindOf(a({ filename: "x.html", content_type: "text/html" }))).toBeNull();
    expect(kindOf(a({ filename: "x.svg", content_type: "image/svg+xml" }))).toBeNull();
    expect(kindOf(a({ size: 30_000_000 }))).toBeNull();
  });
});

describe("a person's list", () => {
  const mail = (id: string, to: string): Received => ({ id, to: [to], created_at: "2026-12-10T20:00:00Z", attachments: [a()] });
  it("holds only mail sent to their address", () => {
    const files = inboxFiles([mail("m1", "RoboCall <calls-mine@in.example.com>"), mail("m2", "calls-theirs@in.example.com")], "calls-mine@in.example.com");
    expect(files.map((f) => f.key)).toEqual(["m1:a1"]);
  });
});
