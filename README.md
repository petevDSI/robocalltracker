# RoboCall Tracker

Log unwanted calls, keep the original recordings, and export one packet for a complaint or an attorney.

- Next.js on Vercel. Neon Postgres holds anonymous feedback only.
- Calls, files and phone details stay in the browser (IndexedDB) until sign-in is built.
- Optional automatic fill-in (beta) sends attached files to `/api/autofill`, which uses Vercel AI Gateway. It has no sign-in yet.
- This repository must never contain real call data, recordings, phone numbers or keys.

```
npm install
cp .env.example .env.local   # add DATABASE_URL
psql "$DATABASE_URL" -f db/schema.sql
npm run dev
npm test
```
