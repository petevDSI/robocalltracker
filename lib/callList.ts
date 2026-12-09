import { digits, sameCallbackCount } from "./rules";
import type { Call } from "./types";

export type CallFilter = "all" | "check" | "repeat";

/** What the Calls page shows for a search and a filter. */
export function filterCalls(calls: Call[], query: string, filter: CallFilter) {
  const q = query.trim().toLowerCase();
  const number = /^[\d\s().+-]+$/.test(q) ? q.replace(/\D/g, "") : "";
  return calls.filter(
    (c) =>
      (filter === "all" || (filter === "check" ? !c.timeConfirmed : sameCallbackCount(c, calls) > 0)) &&
      (!q || (number ? [c.shown, c.callback].some((n) => digits(n).includes(number)) : `${c.company} ${c.pitch}`.toLowerCase().includes(q))),
  );
}
