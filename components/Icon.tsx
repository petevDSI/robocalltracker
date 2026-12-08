const PATHS = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  msg: "M4 5h16v11H9l-5 4z",
  plus: "M12 5v14M5 12h14",
  box: "M4 7h16v13H4zM3 4h18v3H3zM9 11h6",
  phone: "M9 2h6a2 2 0 012 2v16a2 2 0 01-2 2H9a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  check: "M5 13l4 4L19 7",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c0-3.5 3-6 7-6s7 2.5 7 6",
  lock: "M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z",
  mic: "M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3",
};
export type IconName = keyof typeof PATHS;
export default function Icon({ name, small }: { name: IconName; small?: boolean }) {
  return (
    <svg className={small ? "icon small" : "icon"} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
