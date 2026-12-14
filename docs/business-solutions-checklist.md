# Business Solutions: launch checklist

Target launch: December 7, 2026. Do these in order. The full explanation is in `business-solutions-launch.md`.

**Do not merge to `main` before steps 1 to 3 are done.** Merging may start a production deployment. Until the database
and its key are in place, the form cannot save requests. It shows visitors an error and the support email address.

## Owner decisions

- [ ] Approve the pages and prices (screenshots, or run it locally).
- [ ] Review `/privacy`, ideally with a lawyer. It is a first draft based on what the code does. Consultation requests are kept for two years after the last contact (decided). **The legal business name is still needed.** The page says "VexaOs" for now.
- [x] FORMYQ is an "Affiliated business" (confirmed).
- [ ] Confirm that the FORMYQ screenshot and the VoyaKin logo may be used.
- [x] The brand is spelled "VexaOs" (confirmed).
- [ ] Service agreement: a lawyer must review the draft (kept privately, outside this public repository), and every [bracketed] item must be settled, before you sign a client.
- [x] Inbox and sending address: `support@vexaos.io`. Calls: 9 AM to 4 PM ET.
- [ ] **BLOCKER: make `support@vexaos.io` able to receive email.** On 2026-12-01 `vexaos.io` had no MX records. Set up a mailbox, then send it a message from another provider and check that it arrives.
- [ ] **BLOCKER: the owner gives the final "go live".**

## Setup (each step changes production and needs the owner's approval)

1. [ ] **Database.** Back it up. Copy the migration and its rollback from `db/business-solutions/` into the IoT repository, and apply the migration from there.
2. [ ] **Database key.** In Vercel (project `portfolio-site`, Production only), add `SUPABASE_SERVICE_ROLE_KEY` as a sensitive variable. Before adding it, read "Side effects" in the launch document.
3. [ ] **Email.** Verify `vexaos.io` in Resend, create a key that can only send, then add `RESEND_API_KEY`, `CONSULTATION_EMAIL_FROM` and `CONSULTATION_NOTIFY_EMAIL` (Production only). Without this, requests are saved but nobody is told: check the inbox every day. Check that your expected volume fits the free plan.
4. [ ] Leave `CONSULTATION_CONFIRMATION_EMAIL` unset. Customer confirmations stay off for now (owner's decision).
5. [ ] Optional: add both Turnstile keys.
6. [x] Next.js upgraded to 15.5.29 and live.
   [ ] **URGENT:** publish the tested Firebase rules. Until then, demo requests are exposed.

## Launch

7. [ ] Approve and merge to `main`. Check the `portfolio-site` deployment in Vercel. On 2026-12-01 the `dariushenryresume` project was no longer connected to this repository.
8. [ ] Send one test request, using `support@vexaos.io` as its email address. Never use a prospect's.
9. [ ] Check that the notification arrives, its link opens the record after you sign in, and the time is right in both time zones.
10. [ ] Check that no customer confirmation was sent. The lead's history should say `off`.
11. [ ] Open the inbox in a private window: it must ask you to sign in and show no leads.
12. [ ] On a phone, check the home page, Business Solutions, commercial cleaning and the form. Then check one Industrial IoT page, "Book a demo" and one translated page.
13. [ ] In Vercel Analytics, check that page views and custom events appear.
14. [ ] Submit `https://www.vexaos.io/sitemap.xml` in Google Search Console.
15. [ ] Delete the test request (see "Deleting a request" in the launch document).

## Every three months

- [ ] Check for requests that have passed the two-year limit (see the launch document).

## Every day after launch

- [ ] Check the inbox, even if no email arrived: `https://admin.vexaos.io/admin/business-solutions/leads`
