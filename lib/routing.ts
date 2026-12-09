import type { Call } from "./types";

/** Which federal report fits: the FTC sends calls where no money was lost to DoNotCall.gov, and scams or callers it can identify to ReportFraud. */
export type Route = "calls" | "fraud";
export type Dest = "dnc" | "fraud" | "fcc" | "state";

export const defaultRoute = (c?: Call): Route =>
  c && ((c.money && c.money !== "No") || c.askedFor.length > 0) ? "fraud" : "calls";

export const order = (r: Route): Dest[] => (r === "fraud" ? ["fraud", "dnc", "fcc", "state"] : ["dnc", "fcc", "state", "fraud"]);

export const ROUTES: [Route, string][] = [
  ["calls", "Unwanted call, no money lost"],
  ["fraud", "Lost money, or they asked for payment or private details"],
];

export const ROUTE_NOTE: Record<Route, string> = {
  calls: "The FTC asks people who did not lose money to use the short form at DoNotCall.gov. The FCC and your state attorney general take reports too.",
  fraud: "The FTC asks people who lost money, or who have details about the company or scammer, to use ReportFraud. You can also send the call to DoNotCall.gov, the FCC and your state attorney general.",
};
