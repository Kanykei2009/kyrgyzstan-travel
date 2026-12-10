-- KYRGYZSTAN TRAVEL — initial schema for Supabase (PostgreSQL 15+).
-- Apply with:  supabase db push   (or psql -f).  Not applied in DEMO MODE.
-- Conventions: uuid PKs, created_at/updated_at on every table, RLS enabled everywhere.

create extension if not exists pgcrypto;

-- ───────────────────────── enums ─────────────────────────
create type user_role           as enum ('tourist', 'entrepreneur', 'admin');
create type business_type       as enum ('hotel','hostel','guesthouse','restaurant','cafe','recreation','yurt-camp','tour-company','excursion');
create type season              as enum ('spring','summer','autumn','winter');
create type price_type          as enum ('per_night','per_person','avg_check','per_tour','per_day');
create type price_verification  as enum ('demo','verified','pending_confirmation');
create type verifier            as enum ('owner','moderator','demo');
create type moderation_status   as enum ('pending','approved','rejected','needs_changes');
create type coord_status        as enum ('verified','approximate');

-- ───────────────────────── helpers ─────────────────────────
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ───────────────────────── users ─────────────────────────
-- Auth lives in auth.users (Supabase Auth). Passwords are never stored here.
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 2 and 120),
  country     char(2),
  role        user_role not null default 'tourist',
  locale      text not null default 'en',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- SECURITY DEFINER avoids RLS recursion when policies need the caller's role.
create or replace function current_role_is(r user_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = r)
$$;

-- Users may not promote themselves: role changes other than tourist<->entrepreneur need an admin.
create or replace function guard_profile_role() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not current_role_is('admin') and new.role = 'admin' then
    raise exception 'only admins can grant the admin role';
  end if;
  return new;
end $$;

-- ───────────────────────── geography & content ─────────────────────────
create table regions (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        jsonb not null,               -- {"en": "...", "ru": "...", "ky": "..."}
  admin_center text,
  area_km2    numeric,
  boundary    jsonb,                        -- GeoJSON geometry (or use PostGIS geography)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table cities (
  id          uuid primary key default gen_random_uuid(),
  region_id   uuid not null references regions(id) on delete restrict,
  name        jsonb not null,
  lat         double precision check (lat between 39 and 43.5),
  lng         double precision check (lng between 69 and 80.5),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on cities(region_id);

create table destination_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table destinations (
  id             uuid primary key default gen_random_uuid(),
  slug           text unique not null,
  region_id      uuid not null references regions(id) on delete restrict,
  city_id        uuid references cities(id) on delete set null,
  name           jsonb not null,
  description    jsonb not null,
  lat            double precision check (lat between 39 and 43.5),
  lng            double precision check (lng between 69 and 80.5),
  coord_status   coord_status not null default 'approximate',
  best_seasons   season[] not null default '{}',
  entry_fee      text,                       -- null = "Information not available"
  opening_hours  text,
  how_to_get     jsonb,
  is_hidden_gem  boolean not null default false,
  editorial_verified boolean not null default false,   -- history/culture text checked against sources
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on destinations(region_id);

create table destination_category_links (
  destination_id uuid references destinations(id) on delete cascade,
  category_id    uuid references destination_categories(id) on delete cascade,
  primary key (destination_id, category_id)
);

create table seasonal_recommendations (
  id             uuid primary key default gen_random_uuid(),
  season         season not null,
  region_id      uuid references regions(id) on delete cascade,
  destination_id uuid references destinations(id) on delete cascade,
  content        jsonb not null,             -- budget, duration, difficulty, clothing, warnings per locale
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on seasonal_recommendations(season);

-- Generic UI/content translations (optional — UI strings live in messages/*.json).
create table translations (
  id          uuid primary key default gen_random_uuid(),
  entity      text not null,                 -- e.g. 'destination'
  entity_id   uuid not null,
  field       text not null,
  locale      text not null,
  value       text not null,
  is_machine  boolean not null default false,
  reviewed_by uuid references profiles(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (entity, entity_id, field, locale)
);

-- ───────────────────────── businesses ─────────────────────────
create table business_categories (
  id          uuid primary key default gen_random_uuid(),
  type        business_type unique not null,
  name        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table businesses (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references profiles(id) on delete restrict,
  category_id     uuid not null references business_categories(id),
  region_id       uuid not null references regions(id),
  city_id         uuid references cities(id),
  name            text not null,
  description     jsonb not null,
  address         text,
  lat             double precision check (lat between 39 and 43.5),
  lng             double precision check (lng between 69 and 80.5),
  phone           text,
  email           text,
  website         text check (website is null or website ~ '^https://'),
  social          text,
  opening_hours   text,
  services        text[] not null default '{}',
  seasons         season[] not null default '{}',
  accessible      boolean not null default false,
  family_friendly boolean not null default false,
  status          moderation_status not null default 'pending',
  is_demo         boolean not null default false,
  views           integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on businesses(owner_id);
create index on businesses(region_id, status);
create index on businesses(category_id);

create table business_photos (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses(id) on delete cascade,
  storage_path text not null,               -- Supabase Storage object path
  caption      text,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on business_photos(business_id);

-- 90-day price verification lives here.
create table business_prices (
  id                     uuid primary key default gen_random_uuid(),
  business_id            uuid not null references businesses(id) on delete cascade,
  label                  jsonb not null,
  price_amount           numeric(12,2) not null check (price_amount >= 0),
  currency               char(3) not null default 'KGS',
  price_type             price_type not null,
  verification_status    price_verification not null default 'pending_confirmation',
  last_verified_at       timestamptz,
  next_verification_at   timestamptz,     -- always last_verified_at + 90 days (set by trigger)
  verified_by            verifier,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  check (last_verified_at is null or last_verified_at <= now() + interval '1 minute')
);
create index on business_prices(business_id);
create index on business_prices(next_verification_at) where verification_status = 'verified';

-- Changing an amount never counts as verification: it resets status to pending_confirmation.
create or replace function price_change_requires_confirmation() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.price_amount is distinct from old.price_amount
     and new.last_verified_at is not distinct from old.last_verified_at then
    new.verification_status = 'pending_confirmation';
  end if;
  new.next_verification_at = new.last_verified_at + interval '90 days';
  return new;
end $$;

create table price_verification_history (
  id            uuid primary key default gen_random_uuid(),
  price_id      uuid not null references business_prices(id) on delete cascade,
  action        text not null check (action in ('created','changed','confirmed','expired')),
  old_amount    numeric(12,2),
  new_amount    numeric(12,2),
  actor_id      uuid references profiles(id),
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on price_verification_history(price_id, created_at desc);

-- ───────────────────────── reviews ─────────────────────────
create table reviews (
  id             uuid primary key default gen_random_uuid(),
  author_id      uuid not null references profiles(id) on delete cascade,
  business_id    uuid references businesses(id) on delete cascade,
  destination_id uuid references destinations(id) on delete cascade,
  rating         smallint not null check (rating between 1 and 5),
  body           text not null check (char_length(body) between 10 and 4000),
  owner_reply    text,
  status         moderation_status not null default 'pending',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (num_nonnulls(business_id, destination_id) = 1)
);
create index on reviews(business_id);
create index on reviews(destination_id);

create table review_photos (
  id           uuid primary key default gen_random_uuid(),
  review_id    uuid not null references reviews(id) on delete cascade,
  storage_path text not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ───────────────────────── tourist data ─────────────────────────
create table favorites (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references profiles(id) on delete cascade,
  business_id    uuid references businesses(id) on delete cascade,
  destination_id uuid references destinations(id) on delete cascade,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (num_nonnulls(business_id, destination_id) = 1),
  unique (user_id, business_id, destination_id)
);

create table saved_trips (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  title       text not null,
  start_date  date,
  end_date    date check (end_date is null or start_date is null or end_date >= start_date),
  travelers   smallint check (travelers > 0),
  budget_kgs  numeric(12,2),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on saved_trips(user_id);

create table trip_routes (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references saved_trips(id) on delete cascade,
  day_number  smallint not null check (day_number > 0),
  title       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (trip_id, day_number)
);

create table trip_route_stops (
  id             uuid primary key default gen_random_uuid(),
  route_id       uuid not null references trip_routes(id) on delete cascade,
  sort_order     smallint not null default 0,
  destination_id uuid references destinations(id) on delete set null,
  business_id    uuid references businesses(id) on delete set null,
  note           text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ───────────────────────── moderation & notifications ─────────────────────────
create table moderation_requests (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses(id) on delete cascade,
  submitted_by uuid not null references profiles(id),
  status       moderation_status not null default 'pending',
  reviewer_id  uuid references profiles(id),
  comment      text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on moderation_requests(status, created_at);

create table notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  kind        text not null check (kind in ('price_expired','price_due_soon','price_unconfirmed','moderation','review','message')),
  payload     jsonb not null default '{}',
  read_at     timestamptz,
  emailed_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on notifications(user_id) where read_at is null;

-- ───────────────────────── triggers ─────────────────────────
do $$ declare t text; begin
  foreach t in array array['profiles','regions','cities','destination_categories','destinations','seasonal_recommendations',
    'translations','business_categories','businesses','business_photos','business_prices','price_verification_history',
    'reviews','review_photos','favorites','saved_trips','trip_routes','trip_route_stops','moderation_requests','notifications']
  loop execute format('create trigger %1$s_updated_at before update on %1$s for each row execute function set_updated_at()', t);
  end loop;
end $$;
create trigger profiles_role_guard before update on profiles for each row execute function guard_profile_role();
create trigger prices_change_guard before insert or update on business_prices for each row execute function price_change_requires_confirmation();

-- ───────────────────────── row level security ─────────────────────────
alter table profiles                  enable row level security;
alter table regions                   enable row level security;
alter table cities                    enable row level security;
alter table destination_categories    enable row level security;
alter table destinations              enable row level security;
alter table destination_category_links enable row level security;
alter table seasonal_recommendations  enable row level security;
alter table translations              enable row level security;
alter table business_categories       enable row level security;
alter table businesses                enable row level security;
alter table business_photos           enable row level security;
alter table business_prices           enable row level security;
alter table price_verification_history enable row level security;
alter table reviews                   enable row level security;
alter table review_photos             enable row level security;
alter table favorites                 enable row level security;
alter table saved_trips               enable row level security;
alter table trip_routes               enable row level security;
alter table trip_route_stops          enable row level security;
alter table moderation_requests       enable row level security;
alter table notifications             enable row level security;

-- Profiles: everyone reads own; admins read all; users edit only themselves.
create policy profiles_self_read   on profiles for select using (id = auth.uid() or current_role_is('admin'));
create policy profiles_self_insert on profiles for insert with check (id = auth.uid() and role <> 'admin');
create policy profiles_self_update on profiles for update using (id = auth.uid() or current_role_is('admin'));

-- Public reference content: read for all, write for admins only.
do $$ declare t text; begin
  foreach t in array array['regions','cities','destination_categories','destinations','destination_category_links',
    'seasonal_recommendations','translations','business_categories']
  loop
    execute format('create policy %1$s_read on %1$s for select using (true)', t);
    execute format('create policy %1$s_admin_write on %1$s for all using (current_role_is(''admin'')) with check (current_role_is(''admin''))', t);
  end loop;
end $$;

-- Businesses: public sees approved; owners manage only their own; tourists cannot create; only admins moderate.
create policy businesses_public_read on businesses for select
  using (status = 'approved' or owner_id = auth.uid() or current_role_is('admin'));
create policy businesses_owner_insert on businesses for insert
  with check (owner_id = auth.uid() and current_role_is('entrepreneur') and status = 'pending');
create policy businesses_owner_update on businesses for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and status in ('pending','needs_changes','approved'));
create policy businesses_owner_delete on businesses for delete using (owner_id = auth.uid());
create policy businesses_admin_all on businesses for all using (current_role_is('admin')) with check (current_role_is('admin'));
-- Owners must not self-approve: status changes by non-admins are reset to pending.
create or replace function guard_business_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not current_role_is('admin') and new.status is distinct from old.status then new.status = 'pending'; end if;
  return new;
end $$;
create trigger businesses_status_guard before update on businesses for each row execute function guard_business_status();

-- Child tables of a business: readable when the business is visible, writable by its owner or admins.
create or replace function can_manage_business(b uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from businesses where id = b and owner_id = auth.uid()) or current_role_is('admin')
$$;
create or replace function can_see_business(b uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from businesses where id = b and (status = 'approved' or owner_id = auth.uid())) or current_role_is('admin')
$$;
create policy photos_read  on business_photos for select using (can_see_business(business_id));
create policy photos_write on business_photos for all using (can_manage_business(business_id)) with check (can_manage_business(business_id));
create policy prices_read  on business_prices for select using (can_see_business(business_id));
create policy prices_write on business_prices for all using (can_manage_business(business_id)) with check (can_manage_business(business_id));
create policy price_hist_read on price_verification_history for select
  using (can_manage_business((select business_id from business_prices p where p.id = price_id)));
create policy price_hist_insert on price_verification_history for insert
  with check (actor_id = auth.uid() and can_manage_business((select business_id from business_prices p where p.id = price_id)));

-- Reviews: published ones are public; authors manage their own; owners may only add a reply (via RPC in production).
create policy reviews_read   on reviews for select using (status = 'approved' or author_id = auth.uid() or current_role_is('admin'));
create policy reviews_insert on reviews for insert with check (author_id = auth.uid() and status = 'pending');
create policy reviews_update on reviews for update using (author_id = auth.uid() or current_role_is('admin'));
create policy reviews_delete on reviews for delete using (author_id = auth.uid() or current_role_is('admin'));
create policy review_photos_read  on review_photos for select using (true);
create policy review_photos_write on review_photos for all
  using (exists (select 1 from reviews r where r.id = review_id and r.author_id = auth.uid()))
  with check (exists (select 1 from reviews r where r.id = review_id and r.author_id = auth.uid()));

-- Private tourist data: only the owner.
create policy favorites_own   on favorites   for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy trips_own       on saved_trips for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy routes_own      on trip_routes for all
  using (exists (select 1 from saved_trips t where t.id = trip_id and t.user_id = auth.uid()))
  with check (exists (select 1 from saved_trips t where t.id = trip_id and t.user_id = auth.uid()));
create policy stops_own       on trip_route_stops for all
  using (exists (select 1 from trip_routes r join saved_trips t on t.id = r.trip_id where r.id = route_id and t.user_id = auth.uid()))
  with check (exists (select 1 from trip_routes r join saved_trips t on t.id = r.trip_id where r.id = route_id and t.user_id = auth.uid()));

-- Moderation: submitters see their requests; only admins decide.
create policy moderation_read   on moderation_requests for select using (submitted_by = auth.uid() or current_role_is('admin'));
create policy moderation_submit on moderation_requests for insert with check (submitted_by = auth.uid() and status = 'pending');
create policy moderation_decide on moderation_requests for update using (current_role_is('admin')) with check (current_role_is('admin'));

-- Notifications: users read/mark their own; rows are created by the service role (scheduled job).
create policy notifications_own_read   on notifications for select using (user_id = auth.uid());
create policy notifications_own_update on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── scheduled price check (production) ─────────────────────────
-- Run daily with pg_cron (service role). Mirrors src/lib/prices/notifications.ts.
create or replace function enqueue_price_notifications() returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  insert into notifications (user_id, kind, payload)
  select b.owner_id,
         case when p.verification_status = 'pending_confirmation' then 'price_unconfirmed'
              when p.next_verification_at < now() then 'price_expired'
              else 'price_due_soon' end,
         jsonb_build_object('business_id', b.id, 'price_id', p.id, 'next_verification_at', p.next_verification_at)
  from business_prices p join businesses b on b.id = p.business_id
  where p.verification_status <> 'demo'
    and (p.verification_status = 'pending_confirmation' or p.next_verification_at < now() + interval '14 days')
    and not exists (select 1 from notifications x where x.payload->>'price_id' = p.id::text and x.created_at > now() - interval '7 days');
  get diagnostics n = row_count;
  return n;
end $$;
-- select cron.schedule('price-verification', '0 6 * * *', $$select enqueue_price_notifications()$$);
