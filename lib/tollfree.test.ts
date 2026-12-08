import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { fccLink } from "./fcc";
import { buildPacket } from "./packet";
import { facts, summary } from "./report";
import { describeManager, parseSomos } from "./tollfree";
import { EMPTY_PHONE, type Call } from "./types";

const manager = { company: "Example Networks, LLC", phone: "800-555-0188", at: "2026-12-08T18:00:00.000Z" };
const line = "Example Networks, LLC, referral phone 800-555-0188 (Somos search, checked 2026-12-08). Manages this toll-free number, not necessarily the caller.";
const call: Call = {
  id: "1", when: "2026-12-04T14:05", timeZone: "America/New_York", timeConfirmed: true,
  shown: "321-555-0100", callback: "844-555-0101", cnam: "", duration: "", outcome: "Voicemail",
  voice: "AI voice", askedStop: false, stopMethod: "", signs: [], company: "", nameSource: "",
  pitch: "", web: "", askedFor: [], money: "No", disruption: [], notes: [], fileIds: [], createdAt: "",
};
const managers = { "8445550101": manager };

describe("parseSomos", () => {
  it("reads the company and referral phone from a 'reserved by' sentence", () => {
    expect(parseSomos("844-555-0101 is reserved by Example Networks, LLC. Please call (800) 555-0188.", "844-555-0101")).toEqual({ company: "Example Networks, LLC", phone: "800-555-0188" });
  });
  it("reads labelled lines", () => {
    expect(parseSomos("Number: 8445550101\nService Provider: Example Telecom Inc.\nReferral Phone: 1-800-555-0188", "844-555-0101")).toEqual({ company: "Example Telecom Inc.", phone: "800-555-0188" });
  });
  it("skips the searched number and the Somos help desk", () => {
    expect(parseSomos("844-555-0101 Somos Help Desk 844-439-7666", "844-555-0101")).toEqual({ company: "", phone: "" });
  });
  it("leaves the company empty instead of guessing", () => {
    expect(parseSomos("Sorry, this number is not available.", "844-555-0101").company).toBe("");
  });
});

describe("toll-free manager in reports", () => {
  it("always says it is not necessarily the caller", () => {
    expect(describeManager(manager)).toBe(line);
    expect(describeManager(undefined)).toBe("");
  });
  it("is added to the copied facts", () => {
    expect(facts(call, EMPTY_PHONE, managers)).toContain(`Toll-free number 844-555-0101: ${line}`);
    expect(facts(call, EMPTY_PHONE)).not.toContain("Toll-free");
  });
  it("is added to the summary and call spreadsheet in the packet", async () => {
    expect(summary([call], [], [], EMPTY_PHONE, managers)).toContain(line);
    const zip = unzipSync(new Uint8Array(await (await buildPacket({ calls: [call], files: [], filings: [], phone: EMPTY_PHONE, lookups: {}, managers })).arrayBuffer()));
    expect(strFromU8(zip["summary.txt"])).toContain(line);
    expect(strFromU8(zip["calls.csv"])).toContain(line);
  });
  it("goes in the FCC description but never in the advertiser box", () => {
    const p = new URL(fccLink(call, "", managers)).searchParams;
    expect(p.get("tf_description")).toContain(`Toll-free number 844-555-0101: ${line}`);
    expect(p.has("tf_22659904")).toBe(false);
  });
});
