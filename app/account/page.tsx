import { Page } from "@/components/ui";
import { getAuth } from "@/lib/auth-server";
import Account from "./Account";

export const dynamic = "force-dynamic"; // whether sign-in is on is read at request time

export default function AccountPage() {
  return (
    <Page title="Your account" sub="Optional. The tracker works without one.">
      {getAuth() ? <Account /> : <div className="note">Sign-in isn&apos;t turned on yet.</div>}
    </Page>
  );
}
