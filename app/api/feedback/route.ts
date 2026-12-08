import { findSensitiveNumber } from "@/lib/rules";
import { TEST_COPY } from "@/lib/paid";
import { db } from "@/lib/server-db";

const DAILY_LIMIT = 200; // protects the free database from being filled by a script

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const wouldPay = ["yes", "no", "maybe"].includes(body?.wouldPay) ? body.wouldPay : null;
  if (message.length < 3 || message.length > 2000)
    return Response.json({ error: "Write between 3 and 2000 characters." }, { status: 400 });
  if (findSensitiveNumber(message))
    return Response.json({ error: "Remove card or Social Security numbers first." }, { status: 400 });
  if (TEST_COPY) return Response.json({ error: "This is a test copy, so feedback isn't saved here." }, { status: 503 });
  try {
    const result = await db().query(
      `insert into feedback (message, would_pay)
       select $1, $2 where (select count(*) from feedback where created_at > now() - interval '1 day') < $3
       returning id`,
      [message, wouldPay, DAILY_LIMIT],
    );
    if (!result.rowCount) return Response.json({ error: "Too much feedback today. Try tomorrow." }, { status: 429 });
    return Response.json({ ok: true, id: Number(result.rows[0].id) }, { status: 201 });
  } catch (error) {
    console.error("feedback insert failed", error);
    return Response.json({ error: "Could not save. Try again." }, { status: 503 });
  }
}
