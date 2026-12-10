import { inboxFiles, type Received } from "@/lib/inbox";
import { myAddress, resend } from "@/lib/inbox-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await myAddress();
  if (me.no) return me.no;
  try {
    // The newest 100 messages to this address. Resend drops them after 30 days.
    const list = await resend<{ data: Received[] }>(`?${new URLSearchParams({ to: me.address, limit: "100" })}`);
    return Response.json({ address: me.address, files: inboxFiles(list.data, me.address) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("inbox list failed", error);
    return Response.json({ address: me.address, error: "Couldn't check for new mail. Try again in a minute." }, { status: 502 });
  }
}
