import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { addressFor } from "./inbox";

vi.mock("@/lib/inbox", async () => await import("./inbox"));
const resend = vi.fn();
vi.mock("@/lib/inbox-server", () => ({ myAddress: async () => ({ no: null, address: addressFor("me@example.com", "s", "in.example.com") }), resend: (p: string) => resend(p) }));

const EMAIL = "11111111-1111-1111-1111-111111111111";
const FILE = "22222222-2222-2222-2222-222222222222";
const get = async (query: string) => (await import("../app/api/inbox/file/route")).GET(new Request(`https://x.test/api/inbox/file?${query}`));
const mail = (to: string) => ({ id: EMAIL, to: [to], created_at: "", attachments: [{ id: FILE, filename: "vm.m4a", content_type: "audio/x-m4a", size: 5 }] });

beforeEach(() => resend.mockReset());
afterEach(() => vi.unstubAllGlobals());

it("refuses a file from someone else's message and never asks for its download link", async () => {
  resend.mockResolvedValueOnce(mail("calls-someoneelse@in.example.com"));
  expect((await get(`email=${EMAIL}&id=${FILE}`)).status).toBe(404);
  expect(resend).toHaveBeenCalledTimes(1);
});

it("hands over the owner's file as a download", async () => {
  resend.mockResolvedValueOnce(mail(addressFor("me@example.com", "s", "in.example.com"))).mockResolvedValueOnce({ download_url: "https://files.test/1" });
  vi.stubGlobal("fetch", vi.fn(async () => new Response("audio")));
  const res = await get(`email=${EMAIL}&id=${FILE}`);
  expect([res.status, res.headers.get("content-type"), res.headers.get("content-disposition")]).toEqual([200, "audio/x-m4a", "attachment"]);
});

it("rejects IDs that are not IDs", async () => {
  expect((await get(`email=../x&id=${FILE}`)).status).toBe(400);
  expect(resend).not.toHaveBeenCalled();
});
