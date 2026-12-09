-- New event categories (already added in the dashboard; safe to run again).
alter type public.event_category add value if not exists 'competition';
alter type public.event_category add value if not exists 'program';
