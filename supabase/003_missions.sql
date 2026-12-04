-- Young Author Adventure: the 58 badges on the 11 missions
-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.
--
-- One row per child per badge. The primary key means a badge can never be given twice.
--   steps  = which of the badge's 3 steps are ticked (1 = first, 2 = second, 4 = third; 7 = all three)
--   status = 'working' (some steps ticked), 'pending' (waiting for a grown-up), 'done' (badge earned)
-- Taking a badge back sets it to 'working' again.

create table if not exists badge_progress (
  child_id uuid not null references children(id) on delete cascade,
  badge smallint not null check (badge between 1 and 58),
  steps smallint not null default 0 check (steps between 0 and 7),
  status text not null default 'working' check (status in ('working','pending','done')),
  updated_at timestamptz not null default now(),
  primary key (child_id, badge)
);

grant select, insert, update, delete on badge_progress to authenticated;
alter table badge_progress enable row level security;

-- A parent sees and changes only their own children's badges.
drop policy if exists "parent owns badge progress" on badge_progress;
create policy "parent owns badge progress" on badge_progress for all
  using (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()))
  with check (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
