import { findSensitiveNumber } from "./rules";

export const TOPICS = ["Using the app", "Billing", "My data", "Press", "An idea"] as const;

export type Contact = { name: string; email: string; message: string; topic?: (typeof TOPICS)[number] };

/** The cleaned fields, or what to tell the person. */
export function readContact(body: unknown): Contact | { error: string } {
  const field = (key: string) => String((body as Record<string, unknown> | null)?.[key] ?? "").trim();
  const name = field("name").replace(/\s+/g, " ");
  const email = field("email");
  const message = field("message");
  if (!name || name.length > 100) return { error: "Add your name." };
  if (email.length > 200 || !/^[^\s@<>",]+@[^\s@<>",]+\.[^\s@<>",]+$/.test(email)) return { error: "Check your email address." };
  if (message.length < 3 || message.length > 4000) return { error: "Write between 3 and 4000 characters." };
  if (findSensitiveNumber(message)) return { error: "Remove card or Social Security numbers first." };
  const topic = TOPICS.find((t) => t === field("topic")); // anything else is dropped
  return { name, email, message, ...(topic && { topic }) };
}
