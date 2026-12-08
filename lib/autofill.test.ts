import { describe, expect, it } from "vitest";
import { cleanSuggestions, notesFor, redact } from "./autofill";

describe("redact", () => {
  it("removes Social Security and card numbers but keeps phone numbers", () => {
    expect(redact("SSN 123-45-6789 card 4111 1111 1111 1111 call 833-555-0100")).toBe(
      "SSN [number removed] card [number removed] call 833-555-0100",
    );
  });
});

describe("cleanSuggestions", () => {
  it("formats phone numbers and keeps stated facts", () => {
    expect(
      cleanSuggestions({ shown: "+1 (844) 555-0100", callback: "8335550101", company: " Example Lending ", pitch: "Loan" }),
    ).toEqual({ shown: "844-555-0100", callback: "833-555-0101", company: "Example Lending", pitch: "Loan" });
  });

  it("drops anything that is not a full phone number", () => {
    expect(cleanSuggestions({ shown: "Unknown", callback: "555" })).toEqual({});
  });

  it("accepts a call time only with a full date and time", () => {
    expect(cleanSuggestions({ when: "2026-12-04T14:05" })).toEqual({ when: "2026-12-04T14:05" });
    expect(cleanSuggestions({ when: "Friday 2:05 PM" })).toEqual({});
    expect(cleanSuggestions({ when: "2026-13-45T99:99" })).toEqual({});
  });

  it("keeps only the listed kinds of information asked for", () => {
    expect(cleanSuggestions({ askedFor: ["Bank account", "Password"] })).toEqual({ askedFor: ["Bank account"] });
  });

  it("ignores empty and wrong-typed values", () => {
    expect(cleanSuggestions({ company: null, pitch: "", web: 7, askedFor: "Gift card" })).toEqual({});
    expect(cleanSuggestions(null)).toEqual({});
  });

  it("redacts sensitive numbers inside text fields", () => {
    expect(cleanSuggestions({ web: "ref 123-45-6789" })).toEqual({ web: "ref [number removed]" });
  });
});

describe("notesFor", () => {
  const at = "2026-12-07T00:00:00.000Z";
  it("keeps the machine transcript as the first version", () => {
    expect(notesFor("Hello", "Hello", at)).toEqual([{ text: "Hello", at, source: "machine" }]);
  });
  it("adds the user's correction as a second version", () => {
    expect(notesFor("Hello there", "Hello their", at)).toEqual([
      { text: "Hello their", at, source: "machine" },
      { text: "Hello there", at },
    ]);
  });
  it("keeps the transcript even if the user clears the box", () => {
    expect(notesFor("", "Hello", at)).toEqual([{ text: "Hello", at, source: "machine" }]);
  });
  it("saves typed notes as before when nothing was transcribed", () => {
    expect(notesFor("Typed", "", at)).toEqual([{ text: "Typed", at }]);
    expect(notesFor("", "", at)).toEqual([]);
  });
});
