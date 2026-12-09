import Link from "next/link";

/** One-line notice for pages that hide the long footer (see .lite in globals.css). */
export default function ShortLegal() {
  return (
    <p className="lite">
      We are not lawyers and this is not legal advice. <Link href="/about">Contact us</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
    </p>
  );
}
