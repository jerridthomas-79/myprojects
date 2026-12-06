-- Dad App: run this once in Supabase (project "Scrambo") > SQL Editor > New query > Run.
create table if not exists public.chores_days (
  kid text not null check (kid in ('wesley','bryce')),
  day date not null,
  homework boolean not null default false,
  dishes boolean not null default false,
  room boolean not null default false,
  band boolean not null default false,
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (kid, day)
);

alter table public.chores_days enable row level security;

drop policy if exists chores_read on public.chores_days;
drop policy if exists chores_insert on public.chores_days;
drop policy if exists chores_update on public.chores_days;

-- Anyone with the app can read (Dad's view and reports).
create policy chores_read on public.chores_days for select to anon using (true);
-- Kids can only write today's card (yesterday/tomorrow allowed for time-zone slack), so old days can't be changed later.
create policy chores_insert on public.chores_days for insert to anon
  with check (day between current_date - 1 and current_date + 1);
create policy chores_update on public.chores_days for update to anon
  using (day between current_date - 1 and current_date + 1)
  with check (day between current_date - 1 and current_date + 1);

grant select, insert, update on public.chores_days to anon;
