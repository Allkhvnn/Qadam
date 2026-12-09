-- Onboarding survey and the plan built from it (by the build-plan function), stored in the student's own profile.
alter table public.profiles
  add column city text check (char_length(city) <= 80),
  add column survey jsonb,
  add column plan jsonb;
