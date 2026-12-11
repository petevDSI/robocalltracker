/** The book's sale details. No network here, so they can be tested. */
import { createHash } from "node:crypto";

export const PDF_CENTS = 1299;
export const PDF_PRICE = "$12.99";
export const PDF_NAME = "Unwanted-by-Pete-Volk.pdf";
/** Store links. A button reads "coming soon" until its link is here. */
export const AMAZON: [string, string][] = [["Paperback", "https://www.amazon.com/dp/B0HVL2MVKG"], ["Kindle", "https://www.amazon.com/dp/B0HTK63PLD"], ["Hardcover", "https://www.amazon.com/dp/B0HVNS3VWP"]];

/** Only this exact file can be stored for sale. Change it when the book changes. */
export const BOOK_SHA256 = "d4b395cee2431eaf340c681c97e3211e8d995b84be5e2702cdf8098e0d48e0b4";
export const isTheBook = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex") === BOOK_SHA256;

export type BookSession = {
  id: string;
  payment_status?: string;
  metadata?: Record<string, string> | null;
  customer_details?: { email?: string | null } | null;
  payment_intent?: { latest_charge?: { refunded?: boolean } | null } | null;
};

export const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;

/** Paid for the PDF and not fully refunded. */
export const mayDownload = (s: BookSession) =>
  s.metadata?.product === "unwanted-pdf" && s.payment_status === "paid" && !s.payment_intent?.latest_charge?.refunded;
