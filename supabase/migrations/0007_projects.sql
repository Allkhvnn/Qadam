-- "Личный проект": a project the student invents with the AI mentor, split into weeks with reports.

create table public.personal_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  status text not null default 'active' check (status in ('drafting', 'active', 'done', 'paused')),
  interview jsonb, -- what the ideas were built from (survey answers, wishes)
  idea jsonb,      -- the agreed project card
  plan jsonb,      -- extra plan data, e.g. matching events
  created_at timestamptz default now(),
  completed_at timestamptz
);
create index personal_projects_user_id on public.personal_projects (user_id);

create table public.project_weeks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.personal_projects on delete cascade,
  week int not null check (week between 1 and 12),
  task text not null,
  deliverable text not null,
  tip text,
  status text not null default 'todo' check (status in ('todo', 'submitted', 'accepted', 'needs_work')),
  report_text text check (char_length(report_text) <= 2000),
  report_url text check (char_length(report_url) <= 500),
  feedback jsonb,
  submitted_at timestamptz,
  unique (project_id, week)
);

alter table public.personal_projects enable row level security;
alter table public.project_weeks enable row level security;

create policy "own projects" on public.personal_projects for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "weeks of own projects" on public.project_weeks for all to authenticated
  using (exists (select 1 from public.personal_projects p where p.id = project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.personal_projects p where p.id = project_id and p.user_id = auth.uid()));

grant select, insert, update, delete on public.personal_projects, public.project_weeks to authenticated;
grant all on public.personal_projects, public.project_weeks to service_role;
