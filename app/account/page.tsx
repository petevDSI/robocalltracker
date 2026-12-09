import { Page } from "@/components/ui";
import { getAuth } from "@/lib/auth-server";
import Account from "./Account";

export const dynamic = "force-dynamic"; // whether sign-in is on is read at request time

export default function AccountPage() {
  return (
    getAuth() ? <Account /> : <Page title="Your account"><div className="note">Sign-in isn&apos;t turned on yet.</div></Page>
  );
}
