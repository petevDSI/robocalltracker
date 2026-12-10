import { mayDownload, PDF_NAME, SESSION_ID } from "@/lib/book";
import { readBook } from "@/lib/book-file";
import { bookSession } from "@/lib/stripe";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("session") ?? "";
  const refused = () => new Response("We couldn't find a paid purchase for this link. Email support@robocalltracker.com.", { status: 403 });
  if (!SESSION_ID.test(id)) return refused();
  try {
    if (!mayDownload(await bookSession(id))) return refused();
    const file = await readBook();
    if (!file) throw new Error("book file missing");
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${PDF_NAME}"`, "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("book download failed", error);
    return new Response("The download didn't start. Try again in a minute, or email support@robocalltracker.com.", { status: 502 });
  }
}
