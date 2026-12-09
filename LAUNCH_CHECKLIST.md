# Launch checklist — Impresos de Puerto Rico

Everything below is either unconfirmed (from the supplied listing) or not yet provided. Nothing here was invented on the site; unknowns are editable in **/admin** and hidden in live mode until confirmed. The admin dashboard shows the same checklist live.

## Confirm with the owner (Admin → Negocio y horario)

- [ ] **Business name**: "Impresos de Puerto Rico" (exact spelling/branding).
- [ ] **Address**: 621 Calle del Parque, San Juan, PR, plus **ZIP code**. Confirm map pins land correctly in Google Maps, Apple Maps and Waze.
- [ ] **Phone**: 787-727-0680, used for tap-to-call everywhere.
- [ ] **Business hours** (no hours are shown until confirmed).
- [ ] **Public email** (optional).
- [ ] **WhatsApp**: does the shop use a number for WhatsApp? Leave it off unless confirmed.
- [ ] **Pickup instructions** (parking, entrance, what to bring, reference number).
- [ ] **About**: owner's story/history, if they want one. Don't add a founder, years in business or "family-owned" unless the owner supplies them.
- [ ] **Policies for FAQs**: payment methods, deposits, proof/approval process, turnaround and rush policy, file requirements. Publish only real ones.
- [ ] **Social links** (Instagram/Facebook), if any.
- [ ] Make sure nothing implies a relationship with Naya Sanctuary or Hera Printing.

## Services (Admin → Servicios)

For each proposed category, mark **Confirmed** or **Hidden**: business cards, flyers & brochures, posters, menus, stickers & labels, business stationery, invitations, signs & banners. Add any services that are missing.
- [ ] Owner-supplied **specifications** per confirmed service (sizes, papers/materials, finishes, sides, quantities). Don't publish materials, minimums, prices or turnaround times unless the owner gives them.
- [ ] Review the plain-language descriptions and typical uses.

## Assets

- [ ] **Logo** (SVG preferred). The site currently uses a typographic wordmark (`src/config/brand.ts`).
- [ ] **Real work photos** with written permission to show them (Admin → Trabajos). Until then the gallery shows labeled sample illustrations.
- [ ] Optional: storefront/interior photo for Contact/About.
- [ ] Social share image (1200×630) once a logo/photos exist.
- [ ] Owner approval of the **privacy notice** (draft at /es/privacidad).

## Credentials and configuration

- [ ] **Domain**; set `NEXT_PUBLIC_SITE_URL`.
- [ ] **Supabase** project: run the migration, add the staff user(s) and `public.staff` rows, set the URL, anon key and service-role key.
- [ ] **Resend** (or another provider): API key, verified sending domain, `EMAIL_FROM`, `NOTIFY_EMAIL` (who receives quote alerts), and whether customers get a confirmation email.
- [ ] `APP_SECRET` (32+ random characters) in every environment.
- [ ] Hosting (e.g. Vercel) with the env vars from `.env.example`.
- [ ] Upload limits (default 25 MB per file, 5 files). Keep the bucket limit in sync.
- [ ] Payments: **none on the site**. Only add checkout once pricing and a payment setup exist.

## Go-live switch

1. Do one real end-to-end quote with a PDF on the live backend. Confirm the email arrives and the file downloads from the admin.
2. Set `NEXT_PUBLIC_SITE_MODE=live` and redeploy. Proposed services and unconfirmed details disappear.
3. When all of the above is confirmed, set `SITE_INDEXABLE=true` on **production only**.
4. Create or claim the Google Business Profile and Bing Places with the **same** name, address and phone (NAP), then submit `/sitemap.xml` in Search Console.
