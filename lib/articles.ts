import data from "../content/states.json";

export const SITE = "https://robocalltracker.com";
export const PUBLISHED = "2026-12-08";

export type StateGuide = {
  slug: string; name: string; abbr: string; title: string; intro: string; checked: string; report: string;
  graphic: { title: string; items: string[]; note: string };
  rows: { route: string; amount: string; conditions: string; refs: number[] }[];
  quote: { text: string; by: string; ref: number } | null;
  sections: { h: string; html: string }[];
  faq: { q: string; a: string }[];
  sources: { url: string; title: string; note: string }[];
};

export const STATES = data as StateGuide[];
export const guide = (slug: string) => STATES.find((s) => s.slug === slug);
export const path = (s: { slug: string }) => `/articles/robocall-laws/${s.slug}`;
export const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
export const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s*\[\d+\]/g, "").replace(/\s+/g, " ").replace(/ \./g, ".").trim();

export const REGION: Record<string, string> = Object.fromEntries(
  Object.entries({
    northeast: "CT ME MA NH RI VT NJ NY PA",
    midwest: "IL IN MI OH WI IA KS MN MO NE ND SD",
    south: "DE FL GA MD NC SC VA WV AL KY MS TN AR LA OK TX",
    west: "AZ CO ID MT NV NM UT WY AK CA HI OR WA",
  }).flatMap(([region, list]) => list.split(" ").map((a) => [a, region])),
);

const NEAR: Record<string, string> = {
  AL: "FL GA MS TN", AK: "WA OR HI", AZ: "CA NV UT NM", AR: "MO TN MS TX", CA: "OR NV AZ WA", CO: "WY KS NM UT", CT: "NY MA RI NJ", DE: "MD PA NJ VA",
  FL: "GA AL SC", GA: "FL AL SC TN NC", HI: "CA AK WA", ID: "WA OR MT UT", IL: "IN WI MO IA", IN: "IL OH MI KY", IA: "MN IL MO NE", KS: "MO NE OK CO",
  KY: "TN IN OH WV", LA: "TX MS AR", ME: "NH MA VT", MD: "VA PA DE WV", MA: "NH CT RI NY", MI: "OH IN WI", MN: "WI IA ND SD", MS: "AL TN LA AR",
  MO: "IL KS AR IA", MT: "ID WY ND SD", NE: "IA KS SD CO", NV: "CA UT AZ OR", NH: "MA ME VT", NJ: "NY PA DE", NM: "TX AZ CO OK", NY: "NJ PA CT MA",
  NC: "SC VA TN GA", ND: "MN SD MT", OH: "PA MI IN KY", OK: "TX KS AR MO", OR: "WA CA ID NV", PA: "NY NJ OH MD", RI: "MA CT NY", SC: "NC GA VA",
  SD: "ND MN NE IA", TN: "KY NC GA AL", TX: "OK LA AR NM", UT: "NV CO ID AZ", VT: "NH NY MA", VA: "NC MD WV TN", WA: "OR ID CA", WV: "VA OH PA KY",
  WI: "MN IL MI IA", WY: "CO MT UT SD",
};
export const nearby = (s: StateGuide) => NEAR[s.abbr].split(" ").map((a) => STATES.find((x) => x.abbr === a)!);

/** Questions shown on the page. The same text goes into the FAQ markup. */
export const questions = (s: StateGuide) => [
  {
    q: `What is the penalty for an illegal robocall in ${s.name}?`,
    a: `${s.rows.map((r) => `${r.route}: ${r.amount}.`).join(" ")} Each has its own conditions, and no amount is automatic.`,
  },
  ...s.faq,
  { q: `How do I report a robocall in ${s.name}?`, a: plain(s.report) },
];

export const summary = (s: StateGuide) => {
  const text = `${s.name} robocall laws. ${s.rows[0].route}: ${s.rows[0].amount.replace(/\.$/, "")}. What to record and where to report.`;
  return text.length <= 160 ? text : `${s.name} robocall laws and penalties: what state law covers, what to record for each call, and where to report it.`;
};
