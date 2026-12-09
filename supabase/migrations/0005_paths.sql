-- "Пути поступивших": stories of admitted students and meeting requests.

create table public.admission_paths (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'Анонимно',
  city text,
  university text not null,
  major text,
  admission_year int check (admission_year between 2000 and 2100),
  direction text,
  advice text,
  consent boolean not null,
  created_at timestamptz default now()
);

create table public.path_steps (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.admission_paths on delete cascade,
  grade int not null check (grade in (9, 10, 11)),
  text text not null,
  event_id uuid references public.events on delete set null,
  order_index int not null default 0
);
create index path_steps_path_id on public.path_steps (path_id);

-- contact: Telegram or phone, ideally a parent's. Only the owner and the service role can read it.
create table public.meeting_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  path_id uuid not null references public.admission_paths on delete cascade,
  topic text not null check (char_length(topic) between 1 and 500),
  preferred_times text not null check (char_length(preferred_times) between 1 and 200),
  contact text not null check (char_length(contact) between 3 and 100),
  parent_aware boolean not null check (parent_aware),
  status text not null default 'new' check (status in ('new', 'contacted', 'done', 'cancelled')),
  created_at timestamptz default now()
);

alter table public.admission_paths enable row level security;
alter table public.path_steps enable row level security;
alter table public.meeting_requests enable row level security;

-- Only stories with consent are visible. Writes go through the dashboard / service role.
create policy "consented paths readable" on public.admission_paths
  for select to authenticated using (consent);
create policy "steps of consented paths readable" on public.path_steps
  for select to authenticated
  using (exists (select 1 from public.admission_paths p where p.id = path_id and p.consent));

create policy "insert own meeting requests" on public.meeting_requests
  for insert to authenticated with check (user_id = auth.uid());
create policy "read own meeting requests" on public.meeting_requests
  for select to authenticated using (user_id = auth.uid());

grant select on public.admission_paths, public.path_steps to authenticated;
grant select, insert on public.meeting_requests to authenticated;
grant all on public.admission_paths, public.path_steps, public.meeting_requests to service_role;
