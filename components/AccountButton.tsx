import Link from "next/link";
import Icon from "./Icon";

/** Top right of every page. */
export default function AccountButton() {
  return (
    <Link className="account-btn" href="/account" aria-label="Account">
      <Icon name="user" /> <span>Account</span>
    </Link>
  );
}
