-- VexaOs development services repositioning (2026-12): inquiry type, timeline, new services, company types and budgets.
--
-- Apply AFTER 20261201090000_consulting_leads.sql, the same way (copy to the IoT platform repository's
-- supabase/migrations/). ADDITIVE and safe to apply twice. Older requests stay valid: the first-release choices remain
-- allowed in the table; only the website's form offers the new ones.
-- Rollback: 20261212090000_development_inquiries.down.sql

alter table marketing.consulting_leads add column if not exists inquiry_type text not null default 'project';
alter table marketing.consulting_leads add column if not exists timeline text;
alter table marketing.consulting_leads drop constraint if exists consulting_leads_inquiry_type_check;
alter table marketing.consulting_leads add constraint consulting_leads_inquiry_type_check check (inquiry_type in ('project', 'partnership', 'agency'));
alter table marketing.consulting_leads drop constraint if exists consulting_leads_timeline_check;
alter table marketing.consulting_leads add constraint consulting_leads_timeline_check check (timeline in ('asap', '1-month', '1-3-months', '3-6-months', 'exploring'));
alter table marketing.consulting_leads drop constraint if exists consulting_leads_industry_check;
alter table marketing.consulting_leads add constraint consulting_leads_industry_check check (industry in (
  'digital-agency', 'creative-agency', 'technology-consulting', 'software-company', 'professional-services', 'retail-ecommerce',
  'manufacturing', 'property-management', 'commercial-cleaning', 'hospitality', 'staffing', 'other'));
alter table marketing.consulting_leads drop constraint if exists consulting_leads_budget_check;
alter table marketing.consulting_leads add constraint consulting_leads_budget_check check (budget in (
  'monthly-2000', 'under-5000', '5000-15000', '15000-50000', '50000+',
  'under-1000', '1000-2500', '2500-5000', '5000-10000', '10000+', 'unsure'));

-- A closed or archived prospect who writes again becomes a new lead.
-- Limits: 5 an hour per caller, 3 an hour per address, 500 a day in all. Refusals raise a readable P0001 error.
create or replace function public.marketing_consulting_submit(p jsonb, p_client text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_email      text := lower(btrim(coalesce(p ->> 'email', '')));
  v_first      text := btrim(coalesce(p ->> 'first_name', ''));
  v_last       text := btrim(coalesce(p ->> 'last_name', ''));
  v_company    text := btrim(coalesce(p ->> 'company', ''));
  v_client     text := nullif(left(coalesce(p_client, ''), 64), '');
  v_zone       text := nullif(p ->> 'time_zone', '');
  v_version    text := btrim(coalesce(p ->> 'privacy_version', ''));
  v_key        text := md5(v_email);
  v_submission uuid;
  v_date       date;
  v_time       time;
  v_at         timestamptz;
  v_challenges text[];
  v_id         uuid;
  v_result     text := 'created';
begin
  if length(v_email) > 254 or v_email !~ '^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$' or v_email like '%..%' then
    raise exception 'Enter a valid email address.' using errcode = 'P0001';
  end if;
  if length(v_first) not between 1 and 80 or length(v_last) not between 1 and 80 or length(v_company) not between 1 and 160 then
    raise exception 'Enter your name and business name.' using errcode = 'P0001';
  end if;
  if length(v_version) not between 1 and 40 then raise exception 'Please confirm the privacy notice.' using errcode = 'P0001'; end if;
  if jsonb_typeof(p -> 'challenges') is distinct from 'array' then raise exception 'Choose a service.' using errcode = 'P0001'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_challenges from jsonb_array_elements_text(p -> 'challenges') x
   where x in ('custom-software-development', 'mobile-app-development', 'web-application-development', 'ai-integration',
               'business-process-automation', 'saas-development', 'api-integrations', 'admin-dashboards',
               'database-cloud-infrastructure', 'industrial-iot', 'white-label-development', 'maintenance-support', 'other');
  if cardinality(v_challenges) = 0 then raise exception 'Choose a service.' using errcode = 'P0001'; end if;
  begin
    v_submission := (p ->> 'submission_id')::uuid;
    v_date := nullif(p ->> 'preferred_date', '')::date;
    v_time := nullif(p ->> 'preferred_time', '')::time;
    if v_zone is not null then perform now() at time zone v_zone; end if;
    if v_date is not null and v_time is not null and v_zone is not null then v_at := (v_date + v_time) at time zone v_zone; end if;
  exception when data_exception then
    raise exception 'Check your preferred date, time and time zone.' using errcode = 'P0001';
  end;
  if v_submission is null then raise exception 'Bad request.' using errcode = 'P0001'; end if;
  if v_time is not null and v_zone is null then raise exception 'Choose your time zone.' using errcode = 'P0001'; end if;

  -- One request at a time: double clicks, and the limits below, are counted correctly even when they arrive together.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('marketing.consulting_submit'));
  select a.lead_id into v_id from marketing.consulting_lead_activities a where a.submission_id = v_submission;
  if v_id is not null then return jsonb_build_object('ok', true, 'id', v_id, 'result', 'duplicate'); end if;

  delete from marketing.consulting_attempts where created_at < now() - interval '2 days';
  if (v_client is not null and (select count(*) from marketing.consulting_attempts a where a.client_hash = v_client and a.created_at > now() - interval '1 hour') >= 5)
     or (select count(*) from marketing.consulting_attempts a where a.email_key = v_key and a.created_at > now() - interval '1 hour') >= 3
     or (select count(*) from marketing.consulting_attempts a where a.created_at > now() - interval '1 day') >= 500 then
    raise exception 'Too many requests right now. Please try again later.' using errcode = 'P0001';
  end if;
  insert into marketing.consulting_attempts (client_hash, email_key) values (v_client, v_key);

  select l.id into v_id from marketing.consulting_leads l
   where l.email = v_email and l.status not in ('closed_won', 'closed_lost', 'archived') order by l.created_at desc limit 1;
  if v_id is not null then
    v_result := 'repeated';
    update marketing.consulting_leads set submissions = submissions + 1, last_submitted_at = now(), updated_at = now() where id = v_id;
  else
    begin
      insert into marketing.consulting_leads (inquiry_type, timeline, first_name, last_name, company, email, phone, website, industry, employees,
                                              budget, challenges, message, interest, preferred_date, preferred_time, time_zone, preferred_at,
                                              attribution, privacy_version, privacy_ack_at)
      values (coalesce(nullif(p ->> 'inquiry_type', ''), 'project'), nullif(p ->> 'timeline', ''),
              v_first, v_last, v_company, v_email, nullif(p ->> 'phone', ''), nullif(p ->> 'website', ''), coalesce(p ->> 'industry', ''),
              nullif(p ->> 'employees', ''), nullif(p ->> 'budget', ''), v_challenges, nullif(p ->> 'message', ''), nullif(p ->> 'interest', ''),
              v_date, v_time, v_zone, v_at, case when jsonb_typeof(p -> 'attribution') = 'object' then p -> 'attribution' else '{}'::jsonb end,
              v_version, now())
      returning id into v_id;
    exception when check_violation then
      raise exception 'Check the form and try again.' using errcode = 'P0001';
    end;
  end if;
  insert into marketing.consulting_lead_activities (lead_id, kind, detail, submission_id)
  values (v_id, 'website_request', (p - 'submission_id') || jsonb_build_object('preferred_at', v_at), v_submission);
  return jsonb_build_object('ok', true, 'id', v_id, 'result', v_result);
end $$;

revoke all on function public.marketing_consulting_submit(jsonb, text) from public, anon, authenticated;
grant execute on function public.marketing_consulting_submit(jsonb, text) to service_role;
notify pgrst, 'reload schema';
