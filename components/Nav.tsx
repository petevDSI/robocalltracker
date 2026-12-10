"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import Icon, { type IconName } from "./Icon";

const ITEMS: [string, IconName, string][] = [
  ["/calls", "home", "Calls"],
  ["/report", "msg", "Report"],
  ["/add", "plus", "Add call"],
  ["/packet", "box", "Packet"],
  ["/phone", "phone", "My phone"],
];

export default function Nav() {
  const path = usePathname();
  if (path === "/" || path.startsWith("/unwanted") || path.startsWith("/articles") || path.startsWith("/resources") || path === "/faq") return null; // these pages have their own header
  return (
    <nav aria-label="Main">
      <div>
        <Link className="brand" href="/" aria-label="RoboCall Tracker front page"><Logo /></Link>
        {ITEMS.map(([href, icon, label]) => (
          <Link key={href} href={href} className={href === "/add" ? "add" : ""} aria-current={path === href || (href === "/calls" && path.startsWith("/call/")) ? "page" : undefined}>
            {href === "/add" ? <span><Icon name={icon} /></span> : <Icon name={icon} />}
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
