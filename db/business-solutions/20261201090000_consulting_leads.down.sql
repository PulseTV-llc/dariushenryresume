-- Rollback of 20261201090000_consulting_leads.sql. THIS DELETES EVERY CONSULTATION REQUEST: export them first.
-- To stop taking requests without losing any, roll back the website instead. The tables are harmless on their own.
-- The "marketing" schema stays: the Mobile Gateway launch list uses it.
drop function if exists public.marketing_consulting_submit(jsonb, text);
drop function if exists public.marketing_consulting_notified(uuid, jsonb);
drop function if exists public.marketing_admin_consulting_leads(int, int);
drop function if exists public.marketing_admin_consulting_lead(uuid);
drop table if exists marketing.consulting_lead_activities;
drop table if exists marketing.consulting_leads;
drop table if exists marketing.consulting_attempts;
notify pgrst, 'reload schema';
