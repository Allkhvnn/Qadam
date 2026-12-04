-- Qadam: initial schema. Paste into Supabase Dashboard -> SQL Editor and run once.

create type event_category as enum ('olympiad','hackathon','volunteering','summer','research','internship');
create type event_level as enum ('school','city','national','international');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text, grade int check (grade between 7 and 12),
  target text check (target in ('usa','europe','asia','unknown')),
  interests text[] default '{}', parent_consent boolean default false,
  created_at timestamptz default now()
);

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null, organizer text not null, description text,
  category event_category not null, level event_level not null,
  participation text[] default '{}',      -- 'participant','volunteer','organizer'
  city text, is_online boolean default false, grades int[] default '{9,10,11}',
  deadline date, event_date date, date_tbd boolean default false,
  registration_url text not null,
  value int not null check (value between 1 and 5),
  highlights text[] default '{}',
  is_featured boolean default false, verified_at date not null,
  created_at timestamptz default now()
);

create table signups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  event_id uuid not null references events on delete cascade,
  status text default 'interested' check (status in ('interested','registered','attended')),
  created_at timestamptz default now(), unique (user_id, event_id)
);

create table activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  event_id uuid references events,
  title text not null, category event_category, role text,
  hours_per_week numeric, weeks int, result text,
  score jsonb,
  total int check (total between 0 and 10),
  common_app_text text check (char_length(common_app_text) <= 150),
  created_at timestamptz default now()
);

create table score_cache (
  input_hash text primary key, result jsonb not null, created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table events enable row level security;
alter table signups enable row level security;
alter table activities enable row level security;
alter table score_cache enable row level security; -- no policies: only Edge Functions (service role) can access

create policy "events readable by all signed-in" on events for select to authenticated using (true);
create policy "own profile" on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own signups" on signups for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own activities" on activities for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Table privileges for signed-in users (incl. anonymous). RLS policies above still limit rows.
-- New Supabase projects do not grant these automatically. score_cache stays service-role only.
grant select on public.events to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.signups to authenticated;
grant select, insert, update, delete on public.activities to authenticated;
