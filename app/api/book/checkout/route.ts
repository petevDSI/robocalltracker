import { hasBook } from "@/lib/book-file";
import { sameOrigin } from "@/lib/guard";
import { bookCheckoutUrl } from "@/lib/stripe";

/** The Buy button is a plain form, so this answers with a redirect. */
export async function POST(request: Request) {
  const origin = sameOrigin(request);
  if (!origin) return Response.json({ error: "Not allowed." }, { status: 403 });
  try {
    // Never take money for a file that isn't there.
    if (await hasBook()) return Response.redirect(await bookCheckoutUrl(origin), 303);
  } catch (error) {
    console.error("book checkout failed", error);
  }
  return Response.redirect(`${origin}/unwanted?checkout=unavailable#buy`, 303);
}
