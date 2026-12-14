-- Tests for the consulting leads migration. Run with scripts/test-business-db.sh (throwaway database, never a real one).
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = warning;

create schema t; grant usage on schema t to public;
create function t.ok(label text, pass boolean) returns void language plpgsql as $$
begin if pass is not true then raise exception 'FAILED: %', label; end if; raise warning 'ok   %', label; end $$;
-- Runs a statement and returns its error code ('' when it succeeds).
create function t.code(q text) returns text language plpgsql as $$ begin execute q; return ''; exception when others then return sqlstate; end $$;
create function t.req(o jsonb default '{}') returns jsonb language sql volatile as $$
  select jsonb_build_object('submission_id', gen_random_uuid(), 'first_name', 'Pat', 'last_name', 'Example', 'company', 'Example Cleaning',
    'email', 'pat@example.com', 'industry', 'commercial-cleaning', 'challenges', jsonb_build_array('ai-integration', 'nonsense'),
    'privacy_version', '2026-12-01') || o $$;
grant execute on all functions in schema t to public;

-- Access ---------------------------------------------------------------------------------------------------------
do $$
declare r text; f text; tb text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    execute format('set local role %I', r);
    foreach tb in array array['consulting_leads', 'consulting_lead_activities', 'consulting_attempts'] loop
      perform t.ok(r || ' cannot read ' || tb, t.code('select 1 from marketing.' || tb) = '42501');
      perform t.ok(r || ' cannot delete from ' || tb, t.code('delete from marketing.' || tb) = '42501');
    end loop;
    perform t.ok(r || ' cannot submit directly', t.code('select public.marketing_consulting_submit(t.req())') = '42501');
    perform t.ok(r || ' cannot write notifications', t.code('select public.marketing_consulting_notified(gen_random_uuid(), ''{}'')') = '42501');
    reset role;
  end loop;
  foreach f in array array['public.marketing_admin_consulting_leads()', 'public.marketing_admin_consulting_lead(gen_random_uuid())'] loop
    set local role anon;
    perform t.ok('anon cannot call ' || f, t.code('select ' || f) = '42501');
    set local role authenticated;
    perform set_config('test.store_role', '', true);
    perform t.ok('a signed-in stranger cannot call ' || f, t.code('select ' || f) = '42501');
    perform set_config('test.store_role', 'admin', true);
    perform t.ok('a non-owner admin cannot call ' || f, t.code('select ' || f) = '42501');
    perform set_config('test.store_role', 'owner', true);
    perform t.ok('the owner can call ' || f, t.code('select ' || f) = '');
    reset role;
  end loop;
  perform t.ok('row level security is on everywhere', (select bool_and(relrowsecurity) and count(*) = 3 from pg_class c
     join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'marketing' and c.relkind = 'r' and c.relname like 'consulting_%'));
end $$;

-- Saving requests ------------------------------------------------------------------------------------------------
set role service_role;
do $$
declare a jsonb; b jsonb; c jsonb; one jsonb := t.req('{"email":"one@example.com"}');
begin
  a := public.marketing_consulting_submit(one, 'c1');
  perform t.ok('a first request creates a lead', a ->> 'result' = 'created');
  perform t.ok('unknown challenges are dropped', (select challenges from marketing.consulting_leads where id = (a ->> 'id')::uuid) = '{ai-integration}');
  perform t.ok('inquiry type defaults to project', (select inquiry_type from marketing.consulting_leads where id = (a ->> 'id')::uuid) = 'project');
  b := public.marketing_consulting_submit(one, 'c1');
  perform t.ok('the same form sent twice is a duplicate', b ->> 'result' = 'duplicate' and b ->> 'id' = a ->> 'id');
  perform t.ok('a duplicate is not counted as an attempt', (select count(*) from marketing.consulting_attempts where client_hash = 'c1') = 1);
  c := public.marketing_consulting_submit(t.req('{"email":"one@example.com","company":"Hijacked Inc","phone":"555 000 0000"}'), 'c1');
  perform t.ok('the same address is added to its open lead', c ->> 'result' = 'repeated' and c ->> 'id' = a ->> 'id');
  perform t.ok('a repeat never overwrites the lead', (select company = 'Example Cleaning' and phone is null and submissions = 2 from marketing.consulting_leads where id = (a ->> 'id')::uuid));
  perform t.ok('but the repeat is kept in full in the history', (select count(*) = 1 from marketing.consulting_lead_activities where lead_id = (a ->> 'id')::uuid and detail ->> 'company' = 'Hijacked Inc'));
  update marketing.consulting_leads set status = 'closed_lost' where id = (a ->> 'id')::uuid;
  c := public.marketing_consulting_submit(t.req('{"email":"one@example.com"}'), 'c2');
  perform t.ok('a closed prospect who returns is a new lead', c ->> 'result' = 'created' and c ->> 'id' <> a ->> 'id');

  a := public.marketing_consulting_submit(t.req('{"email":"tz@example.com","preferred_date":"2027-01-12","preferred_time":"10:00","time_zone":"America/New_York"}'), 'c3');
  perform t.ok('10:00 in New York in winter is 15:00 UTC', (select preferred_at = '2027-01-12 15:00+00' from marketing.consulting_leads where id = (a ->> 'id')::uuid));
  a := public.marketing_consulting_submit(t.req('{"email":"dst@example.com","preferred_date":"2027-07-12","preferred_time":"10:00","time_zone":"America/New_York"}'), 'c3');
  perform t.ok('and 14:00 UTC in summer (daylight saving)', (select preferred_at = '2027-07-12 14:00+00' from marketing.consulting_leads where id = (a ->> 'id')::uuid));

  perform public.marketing_consulting_notified((a ->> 'id')::uuid, '{"internal":"sent","customer":"off","email":"leak@example.com"}');
  perform t.ok('a notification record keeps only its two outcomes', (select detail = '{"internal":"sent","customer":"off"}' from marketing.consulting_lead_activities where kind = 'notification'));
end $$;

-- Refusals -------------------------------------------------------------------------------------------------------
do $$
declare bad jsonb; saved jsonb; n int := (select count(*) from marketing.consulting_leads);
begin
  foreach bad in array array[
    '{"email":"nope"}', '{"first_name":" "}', '{"company":""}', '{"industry":"mining"}', '{"industry":null}', '{"challenges":[]}',
    '{"challenges":"ai-integration"}', '{"challenges":["scheduling"]}', '{"inquiry_type":"spam"}', '{"timeline":"never"}', '{"challenges":["nonsense"]}', '{"privacy_version":""}', '{"submission_id":"x"}', '{"submission_id":null}',
    '{"budget":"lots"}', '{"employees":"many"}', '{"website":"javascript:alert(1)"}', '{"interest":"<b>"}', '{"preferred_date":"2027-02-30"}',
    '{"preferred_time":"25:99"}', '{"preferred_time":"10:00"}', '{"time_zone":"Mars/Olympus"}']::jsonb[] loop
    perform t.ok('refuses ' || bad::text, t.code(format('select public.marketing_consulting_submit(t.req(%L), null)', bad::text)) = 'P0001');
  end loop;
  perform t.ok('refuses a message that is too long', t.code(format('select public.marketing_consulting_submit(t.req(%L))', jsonb_build_object('message', repeat('x', 2001)))) = 'P0001');
  perform t.ok('SQL in a field is only text', public.marketing_consulting_submit(t.req('{"email":"sql@example.com","company":"x''); drop table marketing.consulting_leads;--"}')) ->> 'result' = 'created');
  saved := public.marketing_consulting_submit(t.req('{"email":"agency@example.com","inquiry_type":"agency","timeline":"1-3-months","budget":"monthly-2000","industry":"digital-agency"}'));
  perform t.ok('saves an agency inquiry with its timeline', (select l.inquiry_type || '/' || l.timeline || '/' || l.budget from marketing.consulting_leads l
    where l.id = (saved ->> 'id')::uuid) = 'agency/1-3-months/monthly-2000');
  perform t.ok('refused requests save nothing', (select count(*) from marketing.consulting_leads) = n + 2);
end $$;

-- Rate limits ----------------------------------------------------------------------------------------------------
do $$
declare i int;
begin
  for i in 1..5 loop perform public.marketing_consulting_submit(t.req(jsonb_build_object('email', 'caller' || i || '@example.com')), 'busy'); end loop;
  perform t.ok('a sixth request from one caller in an hour is refused', t.code($q$select public.marketing_consulting_submit(t.req('{"email":"caller6@example.com"}'), 'busy')$q$) = 'P0001');
  for i in 1..3 loop perform public.marketing_consulting_submit(t.req('{"email":"same@example.com"}'), 'x' || i); end loop;
  perform t.ok('a fourth request for one address in an hour is refused', t.code($q$select public.marketing_consulting_submit(t.req('{"email":"same@example.com"}'), 'x9')$q$) = 'P0001');
  update marketing.consulting_attempts set created_at = now() - interval '61 minutes';
  perform t.ok('both limits reset after an hour', t.code($q$select public.marketing_consulting_submit(t.req('{"email":"same@example.com"}'), 'busy')$q$) = '');
  insert into marketing.consulting_attempts (email_key) select 'k' || g from generate_series(1, 500) g;
  perform t.ok('the daily limit holds', t.code($q$select public.marketing_consulting_submit(t.req('{"email":"late@example.com"}'), 'new')$q$) = 'P0001');
  update marketing.consulting_attempts set created_at = now() - interval '3 days';
  perform public.marketing_consulting_submit(t.req('{"email":"fresh@example.com"}'), 'new');
  perform t.ok('old attempts are pruned', (select count(*) from marketing.consulting_attempts) = 1);
end $$;
reset role;

-- What the owner sees --------------------------------------------------------------------------------------------
do $$
declare l jsonb; d jsonb;
begin
  set local role authenticated;
  perform set_config('test.store_role', 'owner', true);
  l := public.marketing_admin_consulting_leads(2, 0);
  perform t.ok('the list is paged and counts every lead', jsonb_array_length(l -> 'leads') = 2 and (l ->> 'total')::int > 2);
  d := public.marketing_admin_consulting_lead((l -> 'leads' -> 0 ->> 'id')::uuid);
  perform t.ok('a lead comes with its history', jsonb_array_length(d -> 'activities') >= 1 and d ->> 'email' = l -> 'leads' -> 0 ->> 'email');
  perform t.ok('an unknown lead is null', public.marketing_admin_consulting_lead(gen_random_uuid()) is null);
end $$;
