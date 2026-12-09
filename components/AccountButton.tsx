"use client";
import Link from "next/link";
import Icon from "./Icon";
import { usePlan } from "./Paid";

/** Top right of every page. Says "Account" until we know, or if the check fails. */
export default function AccountButton() {
  const signedIn = usePlan()?.signedIn;
  return (
    <Link className="account-btn" href="/account">
      <Icon name="user" /> <span>{signedIn === undefined ? "Account" : signedIn ? "Signed in ✓" : "Sign in"}</span>
    </Link>
  );
}
