-- Minimal stand-in for Supabase's auth schema, ONLY for local testing on plain PostgreSQL. Do not run on Supabase.
create schema auth; create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
create role authenticated;
