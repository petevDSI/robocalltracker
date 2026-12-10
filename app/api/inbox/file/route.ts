import { kindOf, sentTo, type Received } from "@/lib/inbox";
import { myAddress, resend } from "@/lib/inbox-server";

export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f-]{36}$/i;
const no = (status: number) => Response.json({ error: "Couldn't get that file." }, { status });

export async function GET(request: Request) {
  const me = await myAddress();
  if (me.no) return me.no;
  const q = new URL(request.url).searchParams;
  const email = q.get("email") ?? "";
  const id = q.get("id") ?? "";
  if (!UUID.test(email) || !UUID.test(id)) return no(400);
  try {
    const mail = await resend<Received>(`/${email}`);
    // Someone else's message is "not found", whatever ID was asked for.
    if (!sentTo(mail, me.address)) return no(404);
    const found = mail.attachments.find((a) => a.id === id);
    const type = found && kindOf(found);
    if (!type) return no(404);
    const { download_url } = await resend<{ download_url: string }>(`/${email}/attachments/${id}`);
    const file = await fetch(download_url, { cache: "no-store" });
    if (!file.ok || !file.body) return no(502);
    return new Response(file.body, { headers: { "Content-Type": type, "Content-Disposition": "attachment", "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("inbox file failed", error);
    return no(502);
  }
}
