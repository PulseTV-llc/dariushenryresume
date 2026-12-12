-- Rollback of 20261212090000_development_inquiries.sql: re-apply 20261201090000_consulting_leads.sql afterwards to
-- restore its version of public.marketing_consulting_submit. Keeps every request; only the two new columns' values are lost.
alter table marketing.consulting_leads drop constraint if exists consulting_leads_inquiry_type_check;
alter table marketing.consulting_leads drop constraint if exists consulting_leads_timeline_check;
alter table marketing.consulting_leads drop column if exists inquiry_type;
alter table marketing.consulting_leads drop column if exists timeline;
-- The widened industry and budget checks are left in place: narrowing them could reject rows saved since.
notify pgrst, 'reload schema';
