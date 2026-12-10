import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { mayDownload, SESSION_ID, type BookSession } from "@/lib/book";
import { TEST_COPY } from "@/lib/paid";
import { bookSession } from "@/lib/stripe";
import "../unwanted.css";

export const metadata: Metadata = { title: "Your copy of Unwanted", robots: { index: false, follow: false } };

/** Mail the buyer their link. Stripe's id doubles as the key, so reloading doesn't send it again. */
async function mailLink(session: BookSession, link: string) {
  const key = process.env.RESEND_API_KEY;
  const to = session.customer_details?.email;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `book-${session.id}` },
      body: JSON.stringify({
        from: "Pete Volk <billing@robocalltracker.com>",
        to: [to],
        reply_to: "support@robocalltracker.com",
        subject: `${TEST_COPY ? "[Test copy] " : ""}Your copy of Unwanted`,
        text: `Thank you for buying Unwanted: A Short History of Spam.\n\nDownload your PDF here:\n${link}\n\nKeep this email so you can download it again. Please don't pass the link on.\n`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok;
  } catch (error) {
    console.error("book email failed", error);
    return false;
  }
}

export default async function Thanks({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const id = (await searchParams).session_id ?? "";
  let session: BookSession | null = null;
  if (SESSION_ID.test(id)) session = await bookSession(id).catch((e) => (console.error("thanks check failed", e), null));
  const paid = !!session && mayDownload(session);
  const path = `/api/book/download?session=${id}`;
  const mailed = paid && (await mailLink(session!, `https://${(await headers()).get("host")}${path}`));

  return (
    <div className="bk">
      <main id="content" tabIndex={-1}>
        <section><div className="bk-narrow">
          {paid ? (
            <>
              <h2>Thank you. Here is your book.</h2>
              <p><a className="bk-buy" href={path}>Download the PDF</a></p>
              <p>{mailed ? "We also emailed you this download link." : "Download it now, and bookmark this page so you can get it again."}</p>
            </>
          ) : (
            <>
              <h2>We couldn’t confirm that purchase.</h2>
              <p>If you were charged, reload this page in a minute or email <a href="mailto:support@robocalltracker.com">support@robocalltracker.com</a>.</p>
            </>
          )}
          <p><Link href="/unwanted">Back to the book</Link></p>
        </div></section>
      </main>
    </div>
  );
}
