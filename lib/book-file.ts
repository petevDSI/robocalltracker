// Server only. The PDF lives in the database, never in the public code.
import { db } from "./server-db";
import { BOOK_SHA256 } from "./book";

const TABLE = "create table if not exists book_files (sha256 text primary key, data bytea not null, added_at timestamptz not null default now())";

export async function saveBook(data: Buffer) {
  await db().query(TABLE);
  await db().query("insert into book_files (sha256, data) values ($1, $2) on conflict (sha256) do nothing", [BOOK_SHA256, data]);
}

export async function hasBook(): Promise<boolean> {
  await db().query(TABLE);
  return !!(await db().query("select 1 from book_files where sha256 = $1", [BOOK_SHA256])).rowCount;
}

export async function readBook(): Promise<Buffer | null> {
  return (await db().query("select data from book_files where sha256 = $1", [BOOK_SHA256])).rows[0]?.data ?? null;
}
