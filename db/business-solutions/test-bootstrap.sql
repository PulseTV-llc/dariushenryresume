-- TEST ONLY. The few parts of Supabase and the store that the migration relies on, for a plain PostgreSQL.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
-- Supabase's defaults: new public functions go to every API role, which is exactly what the migration must undo.
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
create schema store;
create function store.require_admin(p_owner boolean default false) returns void language plpgsql stable security definer set search_path = '' as $$
declare r text := current_setting('test.store_role', true);
begin
  if coalesce(r, '') = '' or (p_owner and r <> 'owner') then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;
