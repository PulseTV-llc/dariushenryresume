-- VexaOs Business Solutions: consultation requests from www.vexaos.io/consultation (release 1).
--
-- HOW TO APPLY: the database's migrations live in the IoT platform repository. Copy this file to its
-- supabase/migrations/ and the rollback to its supabase/rollback/, and apply it from there.
-- Do NOT run `supabase db push` from this website repository: it does not hold the migration history.
--
-- ADDITIVE ONLY. Creates three tables in the existing "marketing" schema and four functions. No existing table is read
-- or changed. The admin functions reuse store.require_admin (the store's allowlist decides who the owner is).
--   marketing.consulting_leads            one row per prospect (the contact and their first request)
--   marketing.consulting_lead_activities  history: every website request exactly as sent, and what happened to its emails
--   marketing.consulting_attempts         hashed caller and address, only for rate limits; pruned after two days
-- No direct access: RLS is on with no policies, and the schema is not exposed to the API. The only ways in:
--   public.marketing_consulting_submit(p, p_client)          the website's SERVER only (service_role)
--   public.marketing_consulting_notified(p_lead, p_detail)   the website's SERVER only (service_role)
--   public.marketing_admin_consulting_leads(...)             the store OWNER only
--   public.marketing_admin_consulting_lead(p_id)             the store OWNER only
-- Unlike the launch list, the public key cannot call submit. Its answer says whether a prospect already existed, which
-- visitors must never learn, and this way nobody can bypass the website's bot checks.
-- Rollback: 20261201090000_consulting_leads.down.sql (it deletes the leads: export them first)

create schema if not exists marketing;
revoke all on schema marketing from public, anon, authenticated;
grant usage on schema marketing to service_role;

create table if not exists marketing.consulting_leads (
  id                uuid primary key default gen_random_uuid(),
  source            text not null default 'website' check (source in ('website', 'manual')),
  status            text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'consultation_requested',
                      'consultation_scheduled', 'consultation_completed', 'proposal_sent', 'negotiation', 'closed_won',
                      'closed_lost', 'nurture', 'archived')),
  first_name        text not null check (length(btrim(first_name)) between 1 and 80),
  last_name         text not null check (length(btrim(last_name)) between 1 and 80),
  company           text not null check (length(btrim(company)) between 1 and 160),
  email             text not null check (email = lower(btrim(email)) and length(email) <= 254 and email like '%_@_%._%'),
  phone             text check (length(phone) <= 40),
  website           text check (length(website) <= 200 and website ~ '^https?://'),
  industry          text not null check (industry in ('commercial-cleaning', 'property-management', 'manufacturing', 'staffing',
                      'hospitality', 'professional-services', 'other')),
  employees         text check (employees in ('1-9', '10-25', '26-50', '51-100', '101-250', '250+')),
  budget            text check (budget in ('under-1000', '1000-2500', '2500-5000', '5000-10000', '10000+', 'unsure')),
  challenges        text[] not null default '{}' check (cardinality(challenges) <= 10),
  message           text check (length(message) <= 2000),
  interest          text check (interest ~ '^[a-z0-9-]{1,60}$'),
  -- What the prospect PREFERS. Nothing here is a booked meeting.
  preferred_date    date,
  preferred_time    time,
  time_zone         text check (length(time_zone) <= 64),
  preferred_at      timestamptz,       -- the exact moment, when date, time and zone were all given
  attribution       jsonb not null default '{}' check (jsonb_typeof(attribution) = 'object' and length(attribution::text) <= 4000),
  privacy_version   text check (length(privacy_version) between 1 and 40),
  privacy_ack_at    timestamptz,
  submissions       int not null default 1,
  last_submitted_at timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (source <> 'website' or (privacy_version is not null and privacy_ack_at is not null and cardinality(challenges) > 0))
);
create index if not exists consulting_leads_recent_idx on marketing.consulting_leads (last_submitted_at desc);
create index if not exists consulting_leads_email_idx on marketing.consulting_leads (email);

create table if not exists marketing.consulting_lead_activities (
  id            bigint generated always as identity primary key,
  lead_id       uuid not null references marketing.consulting_leads(id) on delete cascade,
  kind          text not null check (kind ~ '^[a-z_]{1,40}$'),     -- website_request, notification
  detail        jsonb not null default '{}',
  submission_id uuid unique,                                        -- set on website_request: one form, one request
  created_at    timestamptz not null default now()
);
create index if not exists consulting_lead_activities_idx on marketing.consulting_lead_activities (lead_id, created_at desc);

create table if not exists marketing.consulting_attempts (
  id          bigint generated always as identity primary key,
  client_hash text,
  email_key   text not null,
  created_at  timestamptz not null default now()
);
create index if not exists consulting_attempts_idx on marketing.consulting_attempts (created_at desc);

do $$
declare t text;
begin
  foreach t in array array['consulting_leads', 'consulting_lead_activities', 'consulting_attempts'] loop
    execute format('alter table marketing.%I enable row level security', t);
    execute format('revoke all on marketing.%I from public, anon, authenticated', t);
    execute format('grant all on marketing.%I to service_role', t);
  end loop;
end $$;

-- Save one request. Answers {ok, id, result} to the website's server only:
--   created    a new prospect
--   repeated   this address already has an open lead: the new request is added to its history, and nothing already on
--              the lead is overwritten (anyone can type someone else's address into the form)
--   duplicate  this exact form was already received (a double click or a retry): nothing is saved again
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
  if jsonb_typeof(p -> 'challenges') is distinct from 'array' then raise exception 'Choose a business challenge.' using errcode = 'P0001'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_challenges from jsonb_array_elements_text(p -> 'challenges') x
   where x in ('manual-admin', 'scheduling', 'customer-management', 'reporting', 'disconnected-systems', 'custom-software',
               'ai-automation', 'ongoing-support', 'industrial-iot', 'other');
  if cardinality(v_challenges) = 0 then raise exception 'Choose a business challenge.' using errcode = 'P0001'; end if;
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
      insert into marketing.consulting_leads (first_name, last_name, company, email, phone, website, industry, employees, budget, challenges,
                                              message, interest, preferred_date, preferred_time, time_zone, preferred_at, attribution,
                                              privacy_version, privacy_ack_at)
      values (v_first, v_last, v_company, v_email, nullif(p ->> 'phone', ''), nullif(p ->> 'website', ''), coalesce(p ->> 'industry', ''),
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

-- What happened to the emails about a request (sent, or why not). Holds no addresses and no message text.
create or replace function public.marketing_consulting_notified(p_lead uuid, p_detail jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into marketing.consulting_lead_activities (lead_id, kind, detail)
  select l.id, 'notification', jsonb_build_object('internal', left(p_detail ->> 'internal', 80), 'customer', left(p_detail ->> 'customer', 80))
    from marketing.consulting_leads l where l.id = p_lead
$$;

-- For the store owner: leads, most recently heard from first.
create or replace function public.marketing_admin_consulting_leads(p_limit int default 50, p_offset int default 0) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform store.require_admin(true);
  return jsonb_build_object(
    'total', (select count(*) from marketing.consulting_leads),
    'leads', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'status', l.status, 'first_name', l.first_name, 'last_name', l.last_name,
        'company', l.company, 'email', l.email, 'industry', l.industry, 'submissions', l.submissions,
        'last_submitted_at', l.last_submitted_at, 'created_at', l.created_at) order by l.last_submitted_at desc, l.id)
      from (select * from marketing.consulting_leads order by last_submitted_at desc, id
             limit least(greatest(coalesce(p_limit, 50), 1), 200) offset greatest(coalesce(p_offset, 0), 0)) l), '[]'::jsonb));
end $$;

-- For the store owner: one lead with its history, newest first. Null when there is no such lead.
create or replace function public.marketing_admin_consulting_lead(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform store.require_admin(true);
  return (select to_jsonb(l) || jsonb_build_object('activities', coalesce((
            select jsonb_agg(jsonb_build_object('id', a.id, 'kind', a.kind, 'detail', a.detail, 'created_at', a.created_at) order by a.id desc)
              from marketing.consulting_lead_activities a where a.lead_id = l.id), '[]'::jsonb))
            from marketing.consulting_leads l where l.id = p_id);
end $$;

-- Supabase grants new public functions to every API role by default, so each one is revoked by name first.
revoke all on function public.marketing_consulting_submit(jsonb, text) from public, anon, authenticated;
grant execute on function public.marketing_consulting_submit(jsonb, text) to service_role;
revoke all on function public.marketing_consulting_notified(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.marketing_consulting_notified(uuid, jsonb) to service_role;
revoke all on function public.marketing_admin_consulting_leads(int, int) from public, anon;
grant execute on function public.marketing_admin_consulting_leads(int, int) to authenticated, service_role;
revoke all on function public.marketing_admin_consulting_lead(uuid) from public, anon;
grant execute on function public.marketing_admin_consulting_lead(uuid) to authenticated, service_role;
notify pgrst, 'reload schema';
