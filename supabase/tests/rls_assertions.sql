-- RLS assertions: fails (non-zero exit) if any access rule regresses. Runs in CI on plain PostgreSQL 16:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/auth_stub.sql -f supabase/migrations/0001_init.sql -f supabase/tests/rls_assertions.sql
-- Do not run on a real Supabase project.
\set ON_ERROR_STOP 1
grant usage on schema public, auth to authenticated; grant all on all tables in schema public to authenticated; grant execute on all functions in schema auth to authenticated;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'),('00000000-0000-0000-0000-00000000000b'),('00000000-0000-0000-0000-00000000000c'),('00000000-0000-0000-0000-00000000000d');
insert into profiles(id,full_name,role) values ('00000000-0000-0000-0000-00000000000a','Tourist','tourist'),('00000000-0000-0000-0000-00000000000b','Owner A','entrepreneur'),('00000000-0000-0000-0000-00000000000c','Owner B','entrepreneur'),('00000000-0000-0000-0000-00000000000d','Admin','admin');
insert into regions(id,slug,name) values ('10000000-0000-0000-0000-000000000001','naryn','{"en":"Naryn"}');
insert into business_categories(id,type,name) values ('20000000-0000-0000-0000-000000000001','hotel','{"en":"Hotel"}');

create function pg_temp.as_user(uid text) returns void language sql as $$ select set_config('request.jwt.claim.sub', uid, false) $$;
create function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'RLS assertion failed: %', msg; end if; raise notice 'ok: %', msg; end $$;

set role authenticated;

-- 1. A tourist cannot create a business.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  insert into businesses(owner_id,category_id,region_id,name,description) values ('00000000-0000-0000-0000-00000000000a','20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','X','{}');
  raise exception 'RLS assertion failed: tourist created a business';
exception when insufficient_privilege then raise notice 'ok: tourist cannot create a business';
end $$;

-- 2. Owner A creates a business; it starts pending and A cannot approve it.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
insert into businesses(id,owner_id,category_id,region_id,name,description) values ('30000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000b','20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A Hotel','{}');
do $$ begin
  begin update businesses set status='approved' where id='30000000-0000-0000-0000-000000000001'; exception when others then null; end;
  perform pg_temp.check((select status from businesses where id='30000000-0000-0000-0000-000000000001') = 'pending', 'owner cannot self-approve');
end $$;

-- 3. Price rules: next check = +90 days; changing the amount is not a verification.
insert into business_prices(id,business_id,label,price_amount,price_type,verification_status,last_verified_at,verified_by) values ('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','{}',3000,'per_night','verified',now() - interval '10 days','owner');
select pg_temp.check((select next_verification_at - last_verified_at = interval '90 days' from business_prices), 'next_verification_at = last_verified_at + 90 days');
update business_prices set price_amount = 3500;
select pg_temp.check((select verification_status = 'pending_confirmation' from business_prices), 'changed price waits for confirmation');

-- 4. Owner B cannot touch A's business or prices.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
update businesses set name='hacked' where id='30000000-0000-0000-0000-000000000001';
update business_prices set price_amount = 1;

-- 5. A tourist cannot see a pending business and cannot become admin.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.check((select count(*) from businesses) = 0, 'pending business is hidden from tourists');
do $$ begin
  begin update profiles set role='admin' where id='00000000-0000-0000-0000-00000000000a'; exception when others then null; end;
  perform pg_temp.check((select role from profiles where id='00000000-0000-0000-0000-00000000000a') = 'tourist', 'tourist cannot promote self to admin');
end $$;

-- 6. Admin approves; the tourist then sees it.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
update businesses set status='approved' where id='30000000-0000-0000-0000-000000000001';
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.check((select count(*) from businesses where status='approved') = 1, 'approved business is public');

reset role;
select pg_temp.check((select name from businesses) = 'A Hotel', 'other owner could not rename the business');
select pg_temp.check((select price_amount from business_prices) = 3500, 'other owner could not change the price');
select pg_temp.check(enqueue_price_notifications() >= 1, 'unconfirmed price creates a notification');
