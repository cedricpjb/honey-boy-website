# Group requests and Honey Club

## Concept setup

Apply the forms migration under `supabase/migrations` to the demo project. On the server set `SUPABASE_URL` to its project origin and `SUPABASE_SERVICE_ROLE_KEY` to its service key. Set a unique, strong `GROUP_REQUESTS_PASSWORD` and a separate random `HONEY_CLUB_UNSUBSCRIBE_SECRET` of at least 32 characters. Keep the signing secret stable across deployments so existing links work. Keep deployment protection on. Use sample details only.

Open `/admin/requests` and enter the demo password to view the latest 100 requests. The server checks each load. Hide requests when finished. The viewer is disabled in live mode. Group requests only write to the database. Ask Cedric for the email provider and recipients before adding delivery or launching.

The local PostgreSQL tests exercise the migration, privileges, row security and rate limits without connecting to Supabase. Each endpoint accepts five attempts per ten minutes per Vercel client IP. Local runs share one bucket per endpoint. Expired hashed buckets are deleted on the next attempt.

## Mailing list

Supply the server environment above and use the approved site origin and a new private file outside the repo. Example with a placeholder site and destination.

```sh
npx tsx scripts/export-honey-club.ts https://example.org ../members.csv
```

Keep exports private and use a fresh export before each mailing. Import phone numbers as text. A leading apostrophe protects spreadsheet cells that begin with a formula character. Only contacts with SMS consent have numbers in the export. Bump `consentVersion` when the wording changes.

Use the individual unsubscribe URL unchanged, including the fragment. A link visit alone makes no change. Confirmation opts out of both channels and preserves the original consent record. Duplicate signups never change existing preferences. Include the shop address in emails. Confirm the privacy wording, retention, SMS provider and STOP handling before sending anything.
