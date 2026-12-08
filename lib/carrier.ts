import { AGENCIES, CARRIERS } from "./links";
import { digits } from "./rules";

/** A dated fact about a phone number. It says nothing about who placed a call. */
export type Lookup = { carrier: string; lineType: string; ocn: string; provider: string; at: string };

export const isTollFree = (n: string) => /^(800|833|844|855|866|877|888)\d{7}$/.test(digits(n));

const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 120) : "");

/** Why Telnyx refused, for the server log. `detail` is left out because it can repeat the number. */
export function telnyxReason(body: unknown): string {
  const e = (body as { errors?: { code?: unknown; title?: unknown }[] } | null)?.errors?.[0];
  return [str(e?.code), str(e?.title)].filter(Boolean).join(" ");
}

export function parseTelnyx(body: unknown, at: string): Lookup {
  const data = (body as { data?: Record<string, Record<string, unknown> | null> } | null)?.data;
  const now = data?.portability;
  const block = data?.carrier;
  return {
    carrier: str(now?.spid_carrier_name) || str(block?.name),
    lineType: str(now?.line_type) || str(block?.type),
    ocn: str(now?.ocn),
    provider: "Telnyx",
    at,
  };
}

// Where to send a report when we have no checked page for the carrier. AGENCIES is [url, name].
export const FCC_PAGE: [string, string] = ["the FCC", AGENCIES[1][0]];

// Same order as CARRIERS in links.ts.
const ALIASES = [/at&t|cingular/i, /verizon|cellco/i, /t-mobile/i, /bandwidth/i, /twilio/i, /telnyx/i, /sinch|inteliquent|onvoy/i];

export const reportPage = (carrier: string): [string, string] | undefined => CARRIERS[ALIASES.findIndex((a) => a.test(carrier))];

export const describeLookup = (l?: Lookup) =>
  l ? `${[l.carrier || "No carrier returned", l.lineType, l.ocn && `code ${l.ocn}`].filter(Boolean).join(", ")} (${l.provider} lookup ${l.at.slice(0, 10)})` : "";
