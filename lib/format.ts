export const day = (w: string) => new Date(w).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
export const time = (w: string) => new Date(w).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export const full = (w: string) =>
  new Date(w).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + ", " + time(w);
export const dateOnly = (d: string) =>
  d ? new Date(d + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "Not entered";
export const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
export const localNow = () => {
  const n = new Date();
  return new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
