# Impresos de Puerto Rico — website

Bilingual (ES default / EN) website for a print shop in San Juan: services, quote requests with private artwork upload, work gallery, contact/location, and a staff admin.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Resend (email, optional).

> Business details came from a supplied listing and are **unconfirmed**. See [`LAUNCH_CHECKLIST.md`](./LAUNCH_CHECKLIST.md).

## Run locally

```bash
npm install
cp .env.example .env.local      # then set APP_SECRET and ADMIN_DEMO_PASSWORD
npm run dev                     # http://localhost:3000  → redirects to /es
npm run build && npm start      # production preview
```

Admin: `http://localhost:3000/admin` (demo mode: password = `ADMIN_DEMO_PASSWORD`).

## Modes: demo vs live

| | `NEXT_PUBLIC_SITE_MODE=demo` (default) | `NEXT_PUBLIC_SITE_MODE=live` |
|---|---|---|
| Services | Proposed + confirmed, proposed ones labeled "Por confirmar" | **Confirmed only** |
| Address / phone / hours | Shown with a "Por confirmar" tag if unconfirmed | Shown **only if confirmed** |
| Banner | Blue "demo mode" banner | none |
| Search engines | `noindex`, robots `Disallow: /` | indexable only if `SITE_INDEXABLE=true` **and** production deployment |

**Data separation.** Storage backend is chosen by credentials, independently of the mode:

- **No Supabase credentials →** local demo store in `.data/` (`/tmp/impresos-demo` on Vercel, which is ephemeral). Demo requests and artwork never touch live data. `.data/` is git-ignored and is never served publicly.
- **Supabase credentials set →** live database and private storage.

Use a separate Supabase project for previews if you want preview submissions kept apart from production.

## Supabase setup (live data)

1. Create a Supabase project. In **SQL editor**, run `supabase/migrations/0001_init.sql`. It creates tables with RLS enabled (no public policies), a **private** `artwork` bucket (PDF/PNG/JPG, 25 MB) and a public `portfolio` bucket.
2. **Auth → Users → Add user** for each staff member (email + password). Disable public sign-ups (Auth → Providers → Email → disable "Allow new users to sign up").
3. Authorize them for the admin:
   ```sql
   insert into public.staff (user_id, email)
   select id, email from auth.users where email = 'owner@example.com';
   ```
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose).
5. If you change `UPLOAD_MAX_FILE_MB`, update the bucket `file_size_limit` too.

The first admin save copies the default content into `site_content`; until then the site shows the defaults in `src/lib/content/defaults.ts`.

## Email notifications (Resend)

Set `RESEND_API_KEY`, `EMAIL_FROM` (a verified domain sender) and `NOTIFY_EMAIL` (comma-separated). Optional customer confirmation email: `SEND_CUSTOMER_CONFIRMATION=true`.
Without these, requests are **still stored** and appear in the admin; the confirmation screen and admin both state that no email was sent. Artwork is never attached to emails — staff open it from the admin.

## Deploy (Vercel)

1. Import the repo; framework preset Next.js.
2. Environment variables: everything in `.env.example`. **`APP_SECRET` is required** (`openssl rand -base64 48`).
3. Preview deployments stay `noindex` automatically (`VERCEL_ENV !== production`). Production stays `noindex` until `NEXT_PUBLIC_SITE_MODE=live` and `SITE_INDEXABLE=true`.
4. Set `NEXT_PUBLIC_SITE_URL` to the final domain (used for canonicals, hreflang, sitemap, JSON-LD).

Upload bodies don't pass through Vercel functions in live mode (browser → Supabase signed upload URL), so the 4.5 MB function limit doesn't cap artwork size.

## How things work

**URLs.** Spanish slugs are rewritten to internal English routes (`next.config.ts`): `/es/servicios`, `/es/cotizacion`, `/es/trabajos`, `/es/nosotros`, `/es/contacto`, `/es/privacidad` ↔ `/en/services`, `/en/quote`, `/en/work`, `/en/about`, `/en/contact`, `/en/privacy`. Service pages use localized slugs. `/es/services` 308-redirects to `/es/servicios`. Every page has canonical + `es-PR` / `en-US` / `x-default` alternates. The ES/EN switch maps to the equivalent page.

**Quote flow** (`src/components/forms/QuoteForm.tsx` → `src/app/api/*`):
1. Client validation (shared zod schema, translated messages); entered data is kept on errors and in `sessionStorage` while the tab is open.
2. For each file: `POST /api/uploads` validates name/extension/MIME/size and returns a signed, expiring upload ticket + private upload target. The browser uploads with progress.
3. `POST /api/requests` re-validates everything, verifies each ticket's HMAC, checks the stored object's real size and **magic bytes** (PDF/PNG/JPEG), moves files to `requests/<id>/`, stores the request, then tries email.
4. The reference number (e.g. `IPR-261209-83XN`) is shown **only after the server confirms it was stored**.
Also: honeypot field, per-IP rate limits (per instance), requested date validated as not in the past (PR time) and labeled "subject to confirmation".

**Artwork privacy.** Private bucket / private folder; never in `public/`. Staff downloads go through `/api/admin/files/...`, which checks the staff session server-side and returns a 60-second signed URL (live) or streams it as an attachment (demo). Anonymous → 401.

**Admin** (`/admin`, Spanish): requests list/filter, detail with secure downloads, status, internal notes; business details & per-field "confirmed" flags, hours, WhatsApp (can only be enabled once confirmed), pickup, About story (draft until published), owner FAQs; services (proposed/confirmed/hidden, owner specs); portfolio (real photos require a "real work + permission" confirmation). A launch-readiness checklist is on the dashboard. Every page, server action and admin API route calls `requireStaff()` server-side; Supabase users must also be in `public.staff`.

**SEO.** Unique titles/descriptions per page and language, semantic headings, sitemap with hreflang, robots, `LocalBusiness` JSON-LD built **only from confirmed fields** (omitted entirely until the name is confirmed), `Service` JSON-LD only for confirmed services, FAQ content limited to how the site/process works plus owner-supplied policies. No reviews, ratings, service areas or location pages are generated.

**Imagery.** No photos were supplied, so the site uses SVG illustrations of printed pieces (`src/components/art/PrintArt.tsx`), always labeled "Ilustración de muestra / Sample illustration — not customer work". Replace with real photography via Admin → Trabajos.

**Logo.** Typographic wordmark (`src/components/site/Wordmark.tsx`). To use a real logo, add it to `public/brand/` and set it in `src/config/brand.ts`.

## Verified

- Production build; ESLint + TypeScript clean.
- All public routes in both languages (200), localized redirects, 404s, noindex headers/meta, robots, sitemap, hreflang/canonicals.
- Upload rules: rejected `.exe`/`.svg`, oversize declared size, body larger than declared (413), PNG disguised as `.pdf` (`file_invalid`, file deleted), tampered or reused tickets.
- Quote submission success (2 files), validation errors with codes, honeypot, rate limit, contact form.
- Mobile (iPhone 13 emulation): service → preselected quote form, validation focus + preserved data, upload, confirmation with reference; language switch on service pages; menu.
- Admin: login (wrong password rejected), list, detail, authorized download (200) vs anonymous (401), status update, notes, settings save → JSON-LD includes only confirmed fields, unconfirmed WhatsApp stays hidden, service confirmation + specs published.
- axe-core (WCAG 2.1 AA rules) on 10 public pages: no violations after fixes.

## Known limitations / next steps

- Live (Supabase) mode is implemented but **not yet exercised against a real project** — run one end-to-end quote after connecting credentials.
- Rate limiting is in-memory per server instance; add an edge/WAF rule (e.g. Vercel Firewall) for stronger protection.
- Abandoned uploads remain under `artwork/pending/`; add a scheduled cleanup (e.g. Supabase cron deleting pending objects older than 24 h).
- No Content-Security-Policy header yet.
- Admin UI is Spanish-only.
- Demo mode on Vercel stores data in `/tmp` (lost between instances) — use Supabase for any shared preview.
