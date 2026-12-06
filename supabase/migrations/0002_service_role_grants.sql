-- Edge Functions use the service role. New Supabase projects do not grant table access automatically.
grant select on public.events to service_role;
grant select, insert, update on public.score_cache to service_role;
