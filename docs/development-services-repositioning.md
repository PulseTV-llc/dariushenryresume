# Development services repositioning (December 2026)

Branch `feature/dev-partner-repositioning`, built on `feature/business-solutions`. **Not deployed.** The database
migration has not been applied to any hosted database.

VexaOs (English site) now leads with custom software development, AI and automation, with recurring development
partnerships as the main offer. Industrial IoT stays: it is one of the eleven services, and every platform, product and
solution page is unchanged and linked from the Services menu. Other languages keep their IoT site.

## Pages (English only, see `ENGLISH_ONLY` in `lib/i18n/config.ts`)

| Route | Purpose |
|---|---|
| `/` | New home page (other languages keep their home page) |
| `/services`, `/services/<slug>` | Services index and eleven service pages (`lib/business/services.ts`) |
| `/development-partnership` | Dedicated Development Partner, $2,000/month, 20 hours, $100/hour extra |
| `/agency-partners` | White-label partnership for agencies, with the agency application form |
| `/portfolio` | Case studies (moved from `/our-work`, which now redirects) |
| `/about`, `/contact` | New English versions. Contact keeps the Industrial IoT demo form in a section below |
| `/consultation` | Inquiry form (`?type=project|partnership|agency`, `?interest=<service slug>`) |

`/business-solutions` redirects to `/services`. The industry pages under `/business-solutions/industries` are kept and
linked from the footer and the services page.

## Prices and copy

- Every price: `lib/business/config.ts` (a test checks the agreed values). Projects have no published prices; each is quoted.
- No onboarding fee and no minimum commitment (decided 2026-12-12). Founder section on About: `FOUNDER` in content.ts.
- Copy, FAQ, case studies, agency content: `lib/business/content.ts`. Services: `lib/business/services.ts`.
- Honesty rules apply: no invented clients, testimonials, results or guarantees; portfolio projects are our own.

## Lead capture

Same pipeline as release 1 (`/api/consultation` → Supabase function → Resend), with: inquiry type (project,
partnership, agency), company type, services of interest, budget, timeline and a required project description.
Spam protection is unchanged: hidden field, optional Turnstile, origin check, database rate limits.

Apply `db/business-solutions/20261212090000_development_inquiries.sql` **after** the release-1 migration (same
procedure). `scripts/test-business-db.sh` runs both; 71 database checks pass.
