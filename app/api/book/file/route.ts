import { isTheBook } from "@/lib/book";
import { hasBook, saveBook } from "@/lib/book-file";
import { sameOrigin } from "@/lib/guard";

/** Puts the book on sale. No password: it accepts only the one exact file named in lib/book.ts. */
export async function PUT(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Not allowed." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > 4_400_000) return Response.json({ error: "That file is too big to be the book." }, { status: 413 });
  const data = Buffer.from(await request.arrayBuffer());
  if (!isTheBook(data)) return Response.json({ error: "That isn't the book file. Pick Unwanted-by-Pete-Volk.pdf." }, { status: 400 });
  try {
    await saveBook(data);
    return Response.json({ ok: await hasBook() });
  } catch (error) {
    console.error("book upload failed", error);
    return Response.json({ error: "It didn't save. Try again." }, { status: 502 });
  }
}
