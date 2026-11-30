# Salinan database NEMPO Garut

File `nempo-database.sql` is a complete copy of the site's database, taken from the
database that is running now. It carries everything the site needs to work on a new
host: the 24 tables, their keys and indexes, the two helper functions, row-level
security turned on for every table, all 46 access rules, the access rights for
visitors / signed-in users / the site's own service, the MusiComedy Night event row,
and the trigger that hands admin access to allowlisted emails.

## What is not inside

- **Accounts.** The database currently has 0 accounts, so no login was carried over.
  After the copy is installed, sign up through the CMS page, then put that email in
  `public.admin_allowlist` — the trigger in section 11 makes it an admin once the
  email is confirmed.
- **Storage files.** Photos uploaded to the private "yearbook-moments" bucket are
  files, not database rows, so they are not in this copy.
- **Any data added after this copy was taken.** Every table except `events` was
  empty when the copy was made.

## Pushing to GitHub

The repository is connected from the Lovable side, not from here:

1. Open **Project settings → Git** and connect a GitHub account. This creates a new
   private repository and syncs this project's code into it, `database/` included.
2. Pushes to the synced branch carry the code only — the database itself never rides
   along, which is why this file exists.

## Installing the copy on a new host

1. Create an empty database (a new Supabase project, or an empty PostgreSQL).
2. Run `nempo-database.sql` in it, top to bottom, in one pass (SQL Editor or `psql`).
3. Point the app at the new database by setting `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_PROJECT_ID`, then build again.
4. Check the site: `/api/events` should answer with MusiComedy Night, `/program`
   should still open both proposals, and the CMS should open for an allowlisted admin.

## Notes worth knowing

- Section 11 (`CREATE TRIGGER on_auth_user_confirmed_grant_admin`) is **not present in
  the running database right now** — the function it calls is there, the trigger is
  not. Running that section on the current database restores automatic admin granting;
  running it on a fresh install is what makes the CMS usable.
- Anonymous visitors can read the public content tables and submit the community
  application and partnership proposal forms. `berita`, `media_archive`,
  `site_settings`, `admin_allowlist`, `user_roles` and `yearbook_photo_submissions`
  are not readable without signing in.
- `docs/schema-baseline/` keeps the older step-by-step version of the same schema;
  this file is the single-file, verified copy of what the database actually holds.

## Restore after remix

A remix copies the code and the schema but starts with an empty database and no
accounts. The project now carries `drizzle/migrations/0000_nempo_baseline.sql`,
which inserts the built-in public content (11 banners, 7 partners, 12 portfolio
events, MusiComedy Night, Tour and Travel text, the admin allowlist entry, and the
media archive record) without overwriting existing admin edits. The manual restore
below remains the fallback for a remix that copies the schema without running the
content seed. New accounts, form submissions, and admin-uploaded files are not
carried by a remix; restore those from a backup.

To bring the site's content and logins back, in this order:

1. **Accounts** — create them through the auth API (never by inserting rows into
   `auth.users` directly; manual rows do not produce a working login):
   - `nempoteam@nempo.id` — the domain has no mail server, so temporarily turn on
     auto-confirm (`supabase--configure_auth` with `auto_confirm_email: true`),
     sign up, then turn it off again. Password: the one the owner gave for
     `nempoteam` (never stored in this repo).
   - `nempogarut+admin@gmail.com` — sign up normally, then confirm the email with
     `update auth.users set email_confirmed_at = now() where email = 'nempogarut+admin@gmail.com';`
     The allowlist trigger then grants the admin role by itself. Password: the one
     the owner gave for `nempoadmin` (never stored in this repo).
2. **Content and rules** — run `database/restore-after-remix.sql` with the database
   query tool. It recreates the admin auto-grant function and trigger, the
   allowlist row, the Beranda banner slides, the brand partners, the Nempo event
   portfolio, the MusiComedy Night ticketed event, the media archive record, and
   the team workspace rows for `nempoteam` (looked up by email, so the fresh uid
   is fine). Every statement is insert-if-missing, so it is safe to run twice.
3. **Check** — `/api/banners` should answer 11 rows and `/api/partners` 7; the
   home page should show "Pasar Seni Garut"; signing in at `/team` as `nempoteam`
   should open the workspace and `nempoadmin` should land on `/admin`.

Tour and Travel's initial CMS content can be restored with `database/tour-travel-content.sql`; it preserves an existing page's saved edits.

The 15 built-in activity base-price rows are preserved in `database/team-base-prices-content.sql`, including empty prices and per-person-per-day TL pay. Apply this data-only file with the database tool after a remix; it does not replace existing matching rows. Custom category changes remain database data, not an automatically updated code snapshot.

For a complete copy including account password hashes, the owner exports through More → Database → Manage → Settings → Export data. Storage files must be downloaded separately through More → Storage; neither remix nor the database export carries storage files. Never embed credentials or personal records in public source code, and never promise that a new Cloud backend automatically imports this export.
