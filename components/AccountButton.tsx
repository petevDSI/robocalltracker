import Link from "next/link";
import { TEST_COPY } from "@/lib/paid";
import Icon from "./Icon";

/** Top right of every page. Test copies only until checkout launches. */
export default function AccountButton() {
  if (!TEST_COPY) return null;
  return (
    <Link className="account-btn" href="/account" aria-label="Account">
      <Icon name="user" /> <span>Account</span>
    </Link>
  );
}
