# RoboCall Tracker

Log unwanted calls, keep the original recordings, and export one packet for a complaint or an attorney.

- Next.js on Vercel. Neon Postgres holds feedback and call statistics (no user ID).
- Call records, files and phone details stay in the browser (IndexedDB) until sign-in is built. See `lib/stats.ts` for the only call facts sent to the server.
- This repository must never contain real call data, recordings, phone numbers or keys.

```
npm install
cp .env.example .env.local   # add DATABASE_URL
psql "$DATABASE_URL" -f db/schema.sql
npm run dev
npm test
```
