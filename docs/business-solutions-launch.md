# VexaOs Business Solutions: implementation and launch

Release 1 (customer acquisition website), built on `feature/business-solutions`. Rebased on 2026-12-01 onto `main` at `9b4071b` (Next.js 15.5.29, React 19).
**It is not deployed, and the database migration has not been applied to any hosted database.**
The launch steps are in `business-solutions-checklist.md`.

This repository is **public**. Keep revenue targets, client details and secrets out of it.

## Status

| | |
|---|---|
| **Built and tested locally** | Both divisions in the navigation, home page, About page and footer; Business Solutions landing page; industries page; commercial cleaning page; partnership and project pricing; portfolio; consultation form, storage and confirmation page; privacy notice; first-party attribution; funnel events; SEO; read-only leads inbox (owner only) |
| **Built, not yet used for real** | The two emails. The message content and every outcome are tested against a simulated Resend; no real email has been sent. Turnstile refusals are tested; the real widget has not been used. |
| **Not built (later releases)** | Pipeline stages, editing leads, manual prospects, notes, follow-ups, assignment, CSV export, scheduling, growth dashboard, clients, contracts, revenue, hours, staff roles. The `status` column already allows every planned pipeline status, but nothing changes it yet. |

## Architecture

The site uses Next.js 15 (App Router), React 19, Tailwind, Supabase and Vercel, with a five-language setup. Release 1 adds
**no dependencies** and reuses the store's Supabase client, owner allowlist and admin sign-in, and the launch list's
Turnstile check. The older demo form (`/api/contact`, Firebase) is unchanged.

```
/consultation  ->  POST /api/consultation  ->  marketing_consulting_submit (server only)  ->  Postgres
                   checks source, bots, input   validates again, limits, ignores duplicates
                          |
                          +-> Resend (production only)  ->  outcome saved in the lead's history
```

- **Server-only writes.** Only the service role can call the submit function, not the public key. Its answer says whether
  a prospect already exists, which visitors must never learn. Every accepted request gets `{"ok":true}`.
- **Safe repeats.** Each form has an ID, so a double click or a retry is saved once. If a known address writes again, the
  request is added to the open lead's history and never overwrites the lead, because anyone can type someone else's address.
- **English only.** `ENGLISH_ONLY` in `lib/i18n/config.ts` covers these pages. The middleware never moves visitors off
  them, `/th/consultation` goes to `/consultation`, and they have no hreflang. Other languages keep the navigation they
  had, plus one link to Business Solutions. The desktop menu now starts at 1280px in every language (it was 1024px);
  below that, the menu button is used.
- **Store link.** When the store is open, its link is in the Industrial IoT menu in English. In other languages it stays where it was.

## Routes

| Route | Purpose |
|---|---|
| `/business-solutions` | Main landing page |
| `/business-solutions/industries` | All industries |
| `/business-solutions/industries/commercial-cleaning` | Commercial cleaning page |
| `/our-work` | Portfolio |
| `/consultation` | Request form (`?industry=` preselects the industry; `?interest=` is saved with the request) |
| `/consultation/thank-you` | Confirmation (noindex) |
| `/privacy` | Privacy notice |
| `POST /api/consultation` | Receives requests |
| `/admin/business-solutions/leads` | Leads inbox, owner only (`?lead=<id>` opens one record) |

## Code

| Where | What |
|---|---|
| `lib/business/config.ts` | **Every price and limit.** Change them here; the pages, FAQ and structured data follow. A test checks the agreed values, so update it too. |
| `lib/business/content.ts` | Copy, FAQ, industries and portfolio |
| `lib/business/consultation.ts` | Form choices, validation and time zones. If you change a choice, change the database's list too. |
| `lib/business/{email,attribution,seo,nav,routes}.ts` | Emails, attribution, metadata and structured data, English navigation, paths |
| `components/business/` | Page sections, form, illustration and analytics |
| `components/business-admin/LeadsInbox.tsx` | Leads inbox |
| `db/business-solutions/` | Migration, rollback and database tests |
| `public/work/` | Portfolio images |

Changed existing files: `middleware.ts`; `.env.example`; `app/[locale]/{layout,page}.tsx`; `app/[locale]/about/page.tsx`;
`app/sitemaps/[file]/route.ts`; `components/site/{SiteNav,SiteFooter,PageView,LocaleSwitcher,LocaleSuggest}.tsx`;
`components/store-admin/StoreAdmin.tsx` (shares its sign-in and adds a Leads link for the owner);
`lib/analytics.ts`; `lib/i18n/{config,sitemap}.ts`.

## Database

`20261201090000_consulting_leads.sql` only adds things. It can be applied twice safely. It adds to the `marketing` schema:

- `consulting_leads`: one row per prospect. The preferred date, time and zone are kept as entered, plus the exact moment (`preferred_at`) when all three are given.
- `consulting_lead_activities`: every request as received (after cleaning), and email outcomes.
- `consulting_attempts`: hashed callers and addresses for rate limits. Rows more than two days old are deleted when the next request is processed.

Row Level Security is on with no policies, and visitors and signed-in users have no table access. Two functions are for
the server only. The two admin functions call `store.require_admin(true)`, so only the store **owner** can read leads;
other store admins cannot.

**Checked on 2026-12-01:** all 62 platform migrations were already live, and a dry run listed only this one. Always run
the dry run first: `supabase db push` applies *every* pending migration, including features that have not been released.
Pushing to the IoT repository's `main` can also deploy the IoT production dashboard, so get the owner's approval first.

**To apply it:** back up the database, copy both files into the IoT repository (`supabase/migrations/` and
`supabase/rollback/`) and apply the migration through its usual process. If newer migrations already exist there, give
both files a later timestamp. **Do not run `supabase db push` from this repository**: it does not have the migration history.

### Deleting a request

There is no delete button yet. The owner can do it in the Supabase SQL editor. This cannot be undone. Run the `select`
first and check that it is the right record. Deleting the lead also deletes its history:

```sql
select id, company, email, created_at from marketing.consulting_leads where email = 'person@example.com';
delete from marketing.consulting_leads where id = '<the id from above>';
```

Also delete that person's emails from your inbox, and from Resend if needed. Backups keep a copy until they expire.

### Keeping requests for two years

The privacy notice says consultation requests are kept for up to two years after our last contact. **Nothing is deleted
automatically.** The database records only requests, not your calls or emails, so someone must check each one. Every
three months, the owner should run this in the Supabase SQL editor. Keep the records of anyone you contacted more
recently, clients, and anything the law requires. Delete the rest one at a time, as described above.

```sql
select id, company, email, status, last_submitted_at from marketing.consulting_leads
 where last_submitted_at < now() - interval '2 years' order by last_submitted_at;
```

## Environment variables

Set these in Vercel for `portfolio-site`, **Production only**, then redeploy.

| Name | Needed? | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Already set in Production (2026-11-30) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes, missing** (2026-11-30) | Secret with full database access. Server only: never give it a `NEXT_PUBLIC_` name. Mark it sensitive. |
| `RESEND_API_KEY` | For emails | Secret. Sending access only. |
| `CONSULTATION_EMAIL_FROM` | For emails | `VexaOs Business Solutions <support@vexaos.io>`. The domain must be verified in Resend. |
| `CONSULTATION_NOTIFY_EMAIL` | For emails | `support@vexaos.io`, the owner's choice. **On 2026-12-01 this domain could not receive email** (see below). |
| `CONSULTATION_CONFIRMATION_EMAIL` | No | `on` sends the customer confirmation. Anything else keeps it off. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | No | Set both or neither. They also switch on Turnstile for the Mobile Gateway form. |

**Side effects of `SUPABASE_SERVICE_ROLE_KEY`.** Other features in this project check for it. It lets the fleet
admin's release verification run. It is also one of the four settings store checkout needs; checkout stays off until the
three Stripe settings are added too. Check that you are happy with both before adding the key.

## Email, calendar and analytics

- **Email:** the platform already uses Resend. DNS setup is in the IoT repository (`docs/EMAIL_SETUP.md`), but the
  website needs its own variables in Vercel. Only the production deployment sends email (`VERCEL_ENV=production`). A
  failed email never loses the request. There are no automatic retries: the lead's history shows `failed`. A customer
  gets at most one confirmation per new lead, and it contains nothing they typed. Nobody is added to a marketing list.
- **`support@vexaos.io` could not receive email on 2026-12-01.** `vexaos.io` had no MX records, according to Google,
  Cloudflare and its own GoDaddy name server. Resend's `send.vexaos.io` records are only for sending. Set up a mailbox
  and its MX records, and check that mail arrives, before using this address for notifications. The site already shows
  it to visitors. If you set up a mail provider, keep the existing `send`, `resend._domainkey` and `_dmarc` records.
- **Call hours:** 9 AM to 4 PM ET (`CALL_HOURS` in `lib/business/config.ts`). The form offers half-hour start times, the
  last at 3:30 PM ET, shown in the visitor's time zone for the chosen date. The server checks that a preferred time is
  valid, but not that it is within these hours, because it is only a preference. Days of the week are not limited.
- **Calendar:** there was no calendar to reuse, so the form collects a preference. Every page and email says it is not a
  booking. The inbox shows the time in both the prospect's time zone and yours.
- **Analytics:** events go to Vercel Web Analytics: `business_page_view`, `industry_page_view`, `service_engaged`,
  `pricing_viewed`, `portfolio_link_click`, `division_click`, `consultation_cta_click`, `consultation_form_started` and
  `consultation_form_submitted`. The details we add only say where something happened, never what was typed. Vercel also
  records its usual page and visitor data. Check that the plan includes custom events. Scheduled, qualified, proposal and
  client events will come with the sales pipeline, in our own database.
- **Attribution:** UTM tags, the referring page (without its query) and the first page are kept in the visitor's browser
  for up to 90 days, and sent to our server only with a consultation request. A later visit with UTM tags replaces the
  earlier one. If the browser sends Global Privacy Control, they are not kept. UTM values are saved as they are, so never
  put personal information in campaign links.

## Security

- **Request checks:** JSON only, 20 kB maximum. Browser requests must come from this site. Input is validated in the
  browser, on the server and in the database, and the database functions use parameters, not SQL built from text.
- **Spam:** hidden field; limits of 5 an hour per caller, 3 an hour per address and 500 a day in total; optional
  Turnstile. Callers are recognised by a keyed hash of their IP address. The IP address is not saved with the request.
- **Output:** React escapes everything in the inbox, emails are plain text, and subjects are a single line. Only
  `http` and `https` websites become links.
- **Privacy:** the consultation API does not log what visitors type. Admin pages are noindex and blocked in `robots.txt`.
  The admin page itself contains no leads: the database checks access before returning any.

### Already on the live site, not changed here

- **Next.js: upgraded.** On 2026-12-01 production moved from 14.2.33 to 15.5.29. Next.js itself has no critical or high
  advisories left. One moderate one remains, and its suggested fix is Next.js 16. Other packages still have advisories:
  2 critical (`protobufjs` and `websocket-driver`, which other packages bring in) and 17 high. npm lists fixes that do
  not need a major upgrade for both critical ones. These have not been assessed or changed. Plan that as separate work.
- **`firestore.rules`: OPEN as of 2026-12-01.** The live rules let *any* signed-in user read, change or delete demo
  requests, and anyone can create an account. A tested fix is on the local branch `hotfix/firestore-inquiries-rules`.
  Its deployment was refused, because the Firebase login on the Mac does not have access to the project.
- **`/api/contact`** logs names and email addresses and stores IP addresses. Its rate limit is kept in memory, so it is
  not shared between server instances.

## Run it locally

Use Node 22.12 or newer (or 20.19 or newer in version 20).

```bash
npm ci --workspaces=false
```

```bash
npm run dev
```

Open http://localhost:3000/business-solutions. The `--workspaces=false` option is needed when this folder is inside the
`dariusHenry` workspace. Every page works without a database, but the form cannot save and the inbox cannot load. **Do
not add production keys to `.env.local` for testing**: the form would save to the live database.

The tests do not need a real database, key or email account. `test-business-db.sh` starts its own temporary PostgreSQL 15
and stops it when it finishes:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

```bash
scripts/test-business-db.sh
```

## Test results after the Next.js 15 upgrade and launch changes (2026-12-01)

| Check | Result |
|---|---|
| Type check, lint and production build | Pass |
| Unit and API tests | 170 pass |
| End-to-end, Business Solutions | 58 of 58 pass, including the call hours and time zones |
| Existing site: 90 pages in 5 languages, store, and store and fleet admin | 24 of 24 pass |
| Database used for both browser tests | Local PostgreSQL 15 with all 62 platform migrations, then this one. Supabase's API and sign-in were simulated. |

Lighthouse was not run again on these pages after the upgrade. The scores below are from Next.js 14. On the existing
pages measured before and after, Next.js 15 scored the same or better.

## First test results (2026-12-01, Next.js 14, local production build, macOS, Node 22.11)

| Check | Result |
|---|---|
| Type check, lint and production build | Pass |
| Unit and API tests | 165 pass: the 137 that were already there and 28 new ones |
| Translation check (`npm run i18n:check`) | Pass (no problems; existing translations unchanged) |
| Database tests (PostgreSQL 15) | 66 pass; applying twice and rolling back also work |
| With the platform's real store and launch-list migrations | Applies; a stranger is refused; the real owner check works; rollback leaves the launch list in place. This used a local copy with Supabase's own parts (accounts, storage) simulated. |
| End-to-end in Chrome | 54 of 54 pass. The site and Postgres were real; Supabase's API and sign-in were simulated. |

Vitest's platform package was installed by hand (the exact locked version, with its hash checked), because npm skips it
on Node 22.11. The end-to-end script was a one-off and is not in the repository. It covered:

- **Form:** invalid input, saving, triple click, lost connection and retry, bots, other origins and rate limits
- **Access:** no public access to leads, owner-only inbox, and visitor-typed HTML shown as plain text
- **Time zones, attribution and the events sent to analytics**
- **Layout:** 11 pages at 320, 390, 768, 1024 and 1440px, keyboard and phone menus, and reduced motion
- **Languages and SEO:** Thai browser behaviour, metadata, headings, sitemaps, and all 69 internal links and their anchors

**Lighthouse 12** (one run per page, local; Performance / Accessibility / Best practices / SEO):

| Page | Phone | Desktop |
|---|---|---|
| Business Solutions | 92 / 100 / 96 / 100 | 100 / 100 / 96 / 100 |
| Commercial cleaning | 94 / 100 / 96 / 100 | 100 / 100 / 96 / 100 |
| Our Work | 91 / 100 / 96 / 100 | 100 / 100 / 96 / 100 |
| Consultation | 94 / 100 / 96 / 100 | 100 / 100 / 96 / 100 |
| Home | 88 / 97 / 96 / 100 | 100 / 96 / 96 / 100 |

Layout shift was 0 on every page. On phones, the largest content took 3.2 to 4.0 seconds to appear, above Google's
2.5-second target. Best practices is 96 because Vercel's analytics script exists only on Vercel. The home page's
accessibility points are for two existing captions that the live site also has. Because its phone score was 88, we ran
the home page three more times against `main` on the same computer: `main` scored 92, 90 and 92, and this branch 93, 92
and 92, so it is not slower. Lighthouse does not prove WCAG 2.2 AA compliance. No screen reader or real phone was used.

## Portfolio checks (2026-12-01)

These were checked in source code (VoyaKin, ShyftGrid and FORMYQ) or against this site's product pages (Industrial IoT).
Except for the links below, nothing was tested live. "Built" means the code exists and is connected to a real backend.
It says nothing about customers or usage.

- **VoyaKin:** the website and Google Play page open. The owner says iOS is in TestFlight or App Store review, so the page says it has not been released. Update this when it is. The page uses the logo, because the licence for the website's photo was not confirmed.
- **FORMYQ:** formyq.com opens. Its own documentation says its live sign-in, storage, email, payments and shipping were not tested end to end, so the page only describes what was built. The owner needs to confirm "Affiliated business".
- **ShyftGrid:** there is no link, because shyftgrid.com did not respond. Overtime detection, reporting and alerts are built. Overtime *fairness* was not in the local copy of the main branch, so it is marked as in development. The employees in the screenshot come from ShyftGrid's demo data.

## Deploying and rolling back

**Deploying.** Follow the checklist, and deploy to production only from `main` with the owner's approval. One Vercel
project (`portfolio-site`) is connected to this repository, and pushing a branch may start a build. The team is on the Pro plan, so builds may
be charged to usage. The Business Solutions branch has not been pushed or deployed. Previews have no Supabase settings, so the form cannot save
there. Keep it that way, unless you connect previews to a separate test database.

**Rolling back.** Roll back the website first, using Vercel's Instant Rollback or by reverting the merge. Leave the
database as it is: the tables do no harm, and they hold your leads. The `.down.sql` file **permanently deletes every
request**. Use it only to remove the feature, after exporting the data, and with the owner's approval.

## Known limits

- The inbox is read-only. Until the sales pipeline is built, keep track of follow-ups elsewhere.
- If email is not set up, new requests appear only in the inbox.
- If a retry follows a lost connection and the first attempt was saved, any changes made before the retry are not saved.
- People on the same network, such as an office, share the hourly limit. The daily limit protects the database, but a
  large attack could block real requests until older ones drop out of the 24-hour window. Turnstile helps with this.
- Business Solutions is a long page on a phone. Check how many visitors reach the pricing (`pricing_viewed`).

## Next

1. Launch release 1.
2. Sales management: manual prospects, pipeline stages, notes, follow-ups, scheduling and reporting.
3. Clients, contracts, hours and manually recorded revenue. Keep targets in the database, not in this repository.
