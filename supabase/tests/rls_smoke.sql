-- RLS smoke test. Runs against a plain PostgreSQL with a stub of Supabase's auth schema:
--   psql -f supabase/tests/auth_stub.sql -f supabase/migrations/0001_init.sql -f supabase/tests/rls_smoke.sql
\set ON_ERROR_STOP 0
grant usage on schema public, auth to authenticated; grant all on all tables in schema public to authenticated; grant execute on all functions in schema auth to authenticated;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'),('00000000-0000-0000-0000-00000000000b'),('00000000-0000-0000-0000-00000000000c'),('00000000-0000-0000-0000-00000000000d');
insert into profiles(id,full_name,role) values ('00000000-0000-0000-0000-00000000000a','Tourist','tourist'),('00000000-0000-0000-0000-00000000000b','Owner A','entrepreneur'),('00000000-0000-0000-0000-00000000000c','Owner B','entrepreneur'),('00000000-0000-0000-0000-00000000000d','Admin','admin');
insert into regions(id,slug,name) values ('10000000-0000-0000-0000-000000000001','naryn','{"en":"Naryn"}');
insert into business_categories(id,type,name) values ('20000000-0000-0000-0000-000000000001','hotel','{"en":"Hotel"}');
set role authenticated;
\echo '--- tourist tries to create a business (expect RLS error)'
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into businesses(owner_id,category_id,region_id,name,description) values ('00000000-0000-0000-0000-00000000000a','20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','X','{}');
\echo '--- owner A creates a pending business (expect OK)'
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into businesses(id,owner_id,category_id,region_id,name,description) values ('30000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000b','20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A Hotel','{}');
\echo '--- owner A tries to self-approve (status must stay pending)'
update businesses set status='approved' where id='30000000-0000-0000-0000-000000000001';
select status from businesses where id='30000000-0000-0000-0000-000000000001';
\echo '--- owner A adds a verified price, then changes the amount (expect pending_confirmation, next = +90d)'
insert into business_prices(id,business_id,label,price_amount,price_type,verification_status,last_verified_at,verified_by) values ('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','{}',3000,'per_night','verified',now() - interval '10 days','owner');
select verification_status, (next_verification_at - last_verified_at) as period from business_prices;
update business_prices set price_amount = 3500;
select verification_status from business_prices;
\echo '--- owner B tries to edit A business and price (expect 0 rows)'
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
update businesses set name='hacked' where id='30000000-0000-0000-0000-000000000001';
update business_prices set price_amount = 1;
\echo '--- tourist cannot see the pending business (expect 0)'
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select count(*) from businesses;
\echo '--- tourist tries to become admin (expect error)'
update profiles set role='admin' where id='00000000-0000-0000-0000-00000000000a';
\echo '--- admin approves (expect approved), then tourist sees it (expect 1)'
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
update businesses set status='approved' where id='30000000-0000-0000-0000-000000000001';
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select name, status from businesses;
reset role;
select enqueue_price_notifications() as notifications_created;
