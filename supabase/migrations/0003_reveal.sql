-- Qadam: no more scores; journal categories, strengths, event selection.
-- Paste into Supabase Dashboard -> SQL Editor and run once. Journal entries are kept, old scores are deleted.
begin;

create type activity_category as enum (
  'academics','technology','volunteering','leadership','debate','entrepreneurship',
  'art','sport','media','work','family','other'
);

alter table activities
  alter column category type activity_category using (
    case category::text
      when 'olympiad' then 'academics'
      when 'research' then 'academics'
      when 'hackathon' then 'technology'
      when 'volunteering' then 'volunteering'
      when 'internship' then 'work'
      when 'summer' then 'other'
    end
  )::activity_category,
  drop column score,
  drop column total,
  add column strengths text[] not null default '{}';

drop table score_cache;

-- true: competitive selection, false: open to everyone, null: unknown (not shown in the app)
alter table events add column has_selection boolean;

commit;
