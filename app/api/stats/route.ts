import { TEST_COPY } from "@/lib/paid";
import { db } from "@/lib/server-db";
import { parseStat } from "@/lib/stats";

const DAILY_LIMIT = 2000; // protects the free database from being filled by a script

export async function POST(request: Request) {
  const stat = parseStat(await request.json().catch(() => null));
  if (!stat) return Response.json({ error: "Not accepted." }, { status: 400 });
  if (TEST_COPY) return new Response(null, { status: 204 }); // test saves must not count as real
  try {
    // Nothing from the request itself (IP address, browser) is saved.
    const result = await db().query(
      `insert into call_stats (shown, callback, call_date, call_hour, voice, state)
       select $1, $2, $3, $4, $5, $6
       where (select count(*) from call_stats where received_on = current_date) < $7`,
      [stat.shown, stat.callback, stat.date, stat.hour, stat.voice, stat.state, DAILY_LIMIT],
    );
    return new Response(null, { status: result.rowCount ? 204 : 429 });
  } catch (error) {
    console.error("stat insert failed", error);
    return Response.json({ error: "Not saved." }, { status: 503 });
  }
}
