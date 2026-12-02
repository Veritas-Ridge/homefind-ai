-- ============================================================================
-- Local happenings (Dec 2, 2026)
-- ----------------------------------------------------------------------------
-- Curated local events for the Happenings page: holiday light displays,
-- weekend events, markets. Anyone (signed in or not) can read published rows;
-- only admins can see drafts or write. Dates are Arizona calendar dates.
-- Seed rows for the 2026 holiday season live in the next migration.
-- ============================================================================

create table if not exists public.local_events (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  category     text not null default 'event'
               check (category in ('holiday_lights','event','market','family','music_arts','food_drink','sports')),
  city         text not null,
  venue_name   text,
  address      text,
  latitude     double precision check (latitude between -90 and 90),
  longitude    double precision check (longitude between -180 and 180),
  start_date   date not null,
  end_date     date,
  hours        text,
  cost         text,
  description  text,
  url          text,
  image_url    text,
  is_featured  boolean not null default false,
  is_published boolean not null default true,
  created_by   uuid references auth.users(id) on delete set null default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint local_events_dates_check check (end_date is null or end_date >= start_date)
);

create index if not exists local_events_dates_idx on public.local_events (start_date, end_date);
create index if not exists local_events_city_idx  on public.local_events (lower(city));

create or replace function public.local_events_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_local_events_touch on public.local_events;
create trigger trg_local_events_touch
  before update on public.local_events
  for each row execute function public.local_events_touch();

revoke execute on function public.local_events_touch() from public, anon, authenticated;

-- ── Access ───────────────────────────────────────────────────────────────────
alter table public.local_events enable row level security;

revoke all on public.local_events from anon, authenticated;
grant select on public.local_events to anon;
grant select, insert, update, delete on public.local_events to authenticated;

drop policy if exists "Public reads published local events" on public.local_events;
create policy "Public reads published local events"
  on public.local_events for select
  to anon, authenticated
  using (is_published);

drop policy if exists "Admins read all local events" on public.local_events;
create policy "Admins read all local events"
  on public.local_events for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins insert local events" on public.local_events;
create policy "Admins insert local events"
  on public.local_events for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins update local events" on public.local_events;
create policy "Admins update local events"
  on public.local_events for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins delete local events" on public.local_events;
create policy "Admins delete local events"
  on public.local_events for delete
  to authenticated
  using (public.is_admin());
