"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";

const ITEMS: [string, IconName, string][] = [
  ["/", "home", "Calls"],
  ["/report", "msg", "Report"],
  ["/add", "plus", "Add call"],
  ["/packet", "box", "Packet"],
  ["/phone", "phone", "My phone"],
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      <div>
        <b className="brand">RoboCall Tracker</b>
        {ITEMS.map(([href, icon, label]) => (
          <Link key={href} href={href} className={href === "/add" ? "add" : ""} aria-current={path === href || (href === "/" && path.startsWith("/call/")) ? "page" : undefined}>
            {href === "/add" ? <span><Icon name={icon} /></span> : <Icon name={icon} />}
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
