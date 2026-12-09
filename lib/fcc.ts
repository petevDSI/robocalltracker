import { redact } from "./autofill";
import { dateOnly } from "./format";
import { FCC_FORM } from "./links";
import { digits, stopStatus } from "./rules";
import { managerLines, type Managers } from "./tollfree";
import type { Call } from "./types";

/** "2026-12-04T14:05" -> "2:05 PM", read from the text so no time zone can shift it. */
export function clock(when: string) {
  const [h, m] = (when.split("T")[1] ?? "").split(":").map(Number);
  return Number.isNaN(h) || m === undefined ? "" : `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * A link that opens the FCC phone complaint form with facts about the call filled in.
 * Anything in a link can end up in browser history and server logs, so the user's own details,
 * notes and transcript are never added. The FCC's field numbers were read from the form on 2026-12-08.
 * The date box is left out: the form shows a pre-filled date one day early.
 */
export function fccLink(call: Call, ownNumber: string, managers: Managers = {}): string {
  const own = digits(ownNumber);
  const safe = (text: string) =>
    redact(text)
      .replace(/\S+@\S+\.\S+/g, "")
      .replace(/\+?1?[\s.(-]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}/g, (m) => (own && digits(m) === own ? "" : m))
      .trim()
      .slice(0, 120);
  const number = (n: string) => (own && digits(n) === own ? "" : n);

  const shown = number(call.shown);
  const callback = number(call.callback);
  const time = clock(call.when);
  const heard = call.nameSource === "Stated on the call" || call.nameSource === "Confirmed by calling back";
  const company = heard ? safe(call.company) : "";
  const pitch = safe(call.pitch);

  const url = new URL(FCC_FORM);
  const put = (key: string, value: string) => value && url.searchParams.set(key, value);
  put("tf_22619354", "telemarketing_phone");
  put("tf_360000167206", "phone_unwanted_calls_all_other_unwanted_calls");
  if (shown) put("tf_22787920", "yes_caller_id_information");
  put("tf_22659864", shown);
  put("tf_22659874", safe(call.cnam));
  put("tf_22659924", callback);
  put("tf_22732340", time);
  if (call.voice === "Live person") put("tf_22787840", "live_voice_type_of_call_telemarketing");
  if (call.voice === "Recorded message" || call.voice === "AI voice") put("tf_22787840", "prerecorded_voice_type_of_call_telemarketing");
  if (company) {
    put("tf_22630454", "yes_advertiser_business_name_provided");
    put("tf_22659904", company);
  }
  put("tf_subject", shown ? `Unwanted call from ${shown}` : "Unwanted call");
  put(
    "tf_description",
    [
      `I received an unwanted call on ${dateOnly(call.when.slice(0, 10))}${time && ` at ${time}`}.`,
      shown && `Number shown: ${shown}.`,
      callback && `Callback number given: ${callback}.`,
      call.voice && call.voice !== "Not sure" && `Voice: ${call.voice}.`,
      company && `Company named on the call (not verified): ${company}.`,
      pitch && `Offer: ${pitch}.`,
      stopStatus(call) === "yes" && `I asked them to stop calling${call.stopDate ? ` on ${dateOnly(call.stopDate.slice(0, 10))}` : ""}.`,
      ...managerLines({ ...call, shown, callback }, managers),
    ]
      .filter(Boolean)
      .join(" "),
  );
  return url.toString();
}
