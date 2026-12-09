"use client";
import Link from "next/link";
import { track, type Events } from "@/lib/track";

/** A link that counts one click. Server pages can use it where a plain Link would be. */
export default function TrackLink({ where, ...rest }: Omit<React.ComponentProps<typeof Link>, "onClick"> & { where: Events["start_from_content"]["where"] }) {
  return <Link {...rest} onClick={() => track("start_from_content", { where })} />;
}
