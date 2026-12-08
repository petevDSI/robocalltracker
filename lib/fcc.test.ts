import { describe, expect, it } from "vitest";
import { fccLink } from "./fcc";
import type { Call } from "./types";

const call: Call = {
  id: "1", when: "2026-12-04T14:05", timeZone: "America/New_York", timeConfirmed: true,
  shown: "321-555-0100", callback: "833-555-0101", cnam: "TEST CALLER", duration: "", outcome: "Voicemail",
  voice: "AI voice", askedStop: false, stopMethod: "", signs: [], company: "Example Lending", nameSource: "Stated on the call",
  pitch: "Loan offer", web: "", askedFor: [], money: "No", disruption: [],
  notes: [{ text: "SECRET TRANSCRIPT", at: "" }], fileIds: [], createdAt: "",
};
const params = (c: Call, own = "") => new URL(fccLink(c, own)).searchParams;

describe("fccLink", () => {
  it("opens the phone form with the call filled in", () => {
    const p = params(call);
    expect(Object.fromEntries([...p].filter(([k]) => !["tf_subject", "tf_description"].includes(k)))).toEqual({
      ticket_form_id: "39744",
      tf_22619354: "telemarketing_phone",
      tf_360000167206: "phone_unwanted_calls_all_other_unwanted_calls",
      tf_22787920: "yes_caller_id_information",
      tf_22659864: "321-555-0100",
      tf_22659874: "TEST CALLER",
      tf_22659924: "833-555-0101",
      tf_22732340: "2:05 PM",
      tf_22787840: "prerecorded_voice_type_of_call_telemarketing",
      tf_22630454: "yes_advertiser_business_name_provided",
      tf_22659904: "Example Lending",
    });
    expect(p.get("tf_subject")).toBe("Unwanted call from 321-555-0100");
    expect(p.get("tf_description")).toBe("I received an unwanted call on December 4, 2026 at 2:05 PM. Number shown: 321-555-0100. Callback number given: 833-555-0101. Voice: AI voice. Company named on the call (not verified): Example Lending. Offer: Loan offer.");
  });
  it("leaves out the date box, which the FCC page shows a day early", () => {
    expect(params(call).has("tf_22591154")).toBe(false);
  });
  it("never puts the transcript or the user's own number in the link", () => {
    const link = decodeURIComponent(fccLink({ ...call, shown: "704-555-0199", pitch: "Offer for 704-555-0199 me@example.com" }, "(704) 555-0199").replace(/\+/g, " "));
    expect(link).not.toMatch(/SECRET|704-555-0199|7045550199|me@example.com/);
  });
  it("does not offer a company name the user only guessed", () => {
    const p = params({ ...call, nameSource: "Guess from a lookup site" });
    expect(p.has("tf_22659904")).toBe(false);
    expect(p.get("tf_description")).not.toContain("Example Lending");
  });
  it("says nothing about the voice when unsure, and records a stop request", () => {
    const p = params({ ...call, voice: "Not sure", askedStop: true, company: "", callback: "" });
    expect(p.has("tf_22787840")).toBe(false);
    expect(p.has("tf_22659924")).toBe(false);
    expect(p.get("tf_description")).toContain("I asked them to stop calling.");
  });
});
