# Business Solutions: launch checklist

Target launch: December 7, 2026. Do these in order. The full explanation is in `business-solutions-launch.md`.

**Do not merge to `main` before steps 1 to 3 are done.** Merging may start a production deployment. Until the database
and its key are in place, the form cannot save requests. It shows visitors an error and the support email address.

## Owner decisions

- [ ] Approve the pages and prices (screenshots, or run it locally).
- [ ] Review `/privacy`, ideally with a lawyer. It is a first draft based on what the code does. Confirm the legal business name and how long requests are kept.
- [ ] Confirm the portfolio wording, especially that FORMYQ is an "Affiliated business", and that its screenshot and the VoyaKin logo may be used.
- [ ] Confirm the brand spelling. The pages use "VexaOs", as the rest of the site does. The brief said "VexaOS".
- [ ] Have a service agreement ready. The pages say response times and deliverables are set out in it.
- [ ] Choose the inbox for new requests, the sending address, and the US hours you can take calls.

## Setup (each step changes production and needs the owner's approval)

1. [ ] **Database.** Back it up. Copy the migration and its rollback from `db/business-solutions/` into the IoT repository, and apply the migration from there.
2. [ ] **Database key.** In Vercel (project `portfolio-site`, Production only), add `SUPABASE_SERVICE_ROLE_KEY` as a sensitive variable. Before adding it, read "Side effects" in the launch document.
3. [ ] **Email.** Verify `vexaos.io` in Resend, create a key that can only send, then add `RESEND_API_KEY`, `CONSULTATION_EMAIL_FROM` and `CONSULTATION_NOTIFY_EMAIL` (Production only). Without this, requests are saved but nobody is told: check the inbox every day. Check that your expected volume fits the free plan.
4. [ ] Optional: set `CONSULTATION_CONFIRMATION_EMAIL=on` to send customers a confirmation.
5. [ ] Optional: add both Turnstile keys.
6. [ ] Security: review the Next.js vulnerabilities listed in the launch document.

## Launch

7. [ ] Approve and merge to `main`. Check both Vercel projects connected to this repository before and after (`portfolio-site` and `dariushenryresume`).
8. [ ] Send one test request using **your own** email address. Never use a prospect's.
9. [ ] Check that the notification arrives, its link opens the record after you sign in, and the time is right in both time zones.
10. [ ] Check that the confirmation arrives, if you switched it on.
11. [ ] Open the inbox in a private window: it must ask you to sign in and show no leads.
12. [ ] On a phone, check the home page, Business Solutions, commercial cleaning and the form. Then check one Industrial IoT page, "Book a demo" and one translated page.
13. [ ] In Vercel Analytics, check that page views and custom events appear.
14. [ ] Submit `https://www.vexaos.io/sitemap.xml` in Google Search Console.
15. [ ] Delete the test request (see "Deleting a request" in the launch document).

## Every day after launch

- [ ] Check the inbox, even if no email arrived: `https://admin.vexaos.io/admin/business-solutions/leads`
