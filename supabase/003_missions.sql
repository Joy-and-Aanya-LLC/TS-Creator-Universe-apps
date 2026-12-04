-- Young Author Adventure: stickers earned on the 11 missions
-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.
--
-- One row = one sticker for one child. The primary key stops the same sticker being given twice.
-- Taking a sticker back deletes its row. status 'pending' = waiting for a grown-up to confirm.

create table if not exists mission_progress (
  child_id uuid not null references children(id) on delete cascade,
  mission smallint not null check (mission between 1 and 11),
  step smallint not null check (step between 0 and 20),
  unit smallint not null check (unit between 1 and 50),     -- 1..10 for "share with 10 readers"
  status text not null default 'done' check (status in ('done','pending')),
  created_at timestamptz not null default now(),
  primary key (child_id, mission, step, unit)
);

grant select, insert, update, delete on mission_progress to authenticated;
alter table mission_progress enable row level security;

-- A parent sees and changes only their own children's stickers.
drop policy if exists "parent owns mission progress" on mission_progress;
create policy "parent owns mission progress" on mission_progress for all
  using (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()))
  with check (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
