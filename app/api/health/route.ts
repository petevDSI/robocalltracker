import { db } from "@/lib/server-db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db().query("select 1 from feedback limit 1");
    return Response.json({ ok: true, database: "connected" });
  } catch (error) {
    console.error("health check failed", error);
    return Response.json({ ok: false, database: "unavailable" }, { status: 503 });
  }
}
