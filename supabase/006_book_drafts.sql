-- DRAFT, NOT APPLIED. Saving a half-finished book to the family's account (Creator Studio v6).
-- Run once in Supabase AFTER 005_parent_signup.sql, only when Joy decides to: SQL Editor > New query > paste > Run.
-- Additive only: no table or row is dropped. Safe to run again.
--
-- What changes
--   consents.kind      now also allows 'save_book' (the grown-up's "I agree" in Creator Studio v6 Lesson 1)
--   book_drafts        new: one row per book in progress (the app's Book ID), with its lesson ticks and page list
--   storage 'drafts'   new PRIVATE bucket for the pages and voice recordings of books in progress.
--                      Files are named <family_id>/<book_id>/<key>. Only that family can read or write them.
--                      (The existing buckets 'portraits', 'covers', 'book-files' are public, so drafts must not go there.)
--
-- Also needed in Supabase (Joy): Authentication > URL Configuration > Redirect URLs, add
--   https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v6/

-- ---------- consents ----------
alter table consents drop constraint if exists consents_kind_check;
alter table consents add constraint consents_kind_check
  check (kind in ('coppa','publish','public_passport','payout','allocation','sms','save_book'));

-- ---------- book drafts ----------
create table if not exists book_drafts (
  book_id     text primary key check (char_length(book_id) between 8 and 64),
  family_id   uuid not null references families(id) on delete cascade,
  child_id    uuid references children(id) on delete set null,
  title       text check (title is null or char_length(title) <= 80),
  meta        jsonb not null default '{}'::jsonb,   -- name, age, lesson ticks, page list, moves
  updated_at  timestamptz not null default now()
);
alter table book_drafts enable row level security;
drop policy if exists "family reads own drafts" on book_drafts;
create policy "family reads own drafts" on book_drafts for select to authenticated using (family_id = auth.uid());
drop policy if exists "family adds own drafts" on book_drafts;
create policy "family adds own drafts" on book_drafts for insert to authenticated with check (family_id = auth.uid());
drop policy if exists "family changes own drafts" on book_drafts;
create policy "family changes own drafts" on book_drafts for update to authenticated
  using (family_id = auth.uid()) with check (family_id = auth.uid());
drop policy if exists "family removes own drafts" on book_drafts;
create policy "family removes own drafts" on book_drafts for delete to authenticated using (family_id = auth.uid());

-- ---------- private files for drafts ----------
insert into storage.buckets (id, name, public) values ('drafts','drafts',false)
on conflict (id) do update set public = false;
drop policy if exists "family reads own draft files" on storage.objects;
create policy "family reads own draft files" on storage.objects for select to authenticated
  using (bucket_id = 'drafts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "family uploads own draft files" on storage.objects;
create policy "family uploads own draft files" on storage.objects for insert to authenticated
  with check (bucket_id = 'drafts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "family replaces own draft files" on storage.objects;
create policy "family replaces own draft files" on storage.objects for update to authenticated
  using (bucket_id = 'drafts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "family removes own draft files" on storage.objects;
create policy "family removes own draft files" on storage.objects for delete to authenticated
  using (bucket_id = 'drafts' and (storage.foldername(name))[1] = auth.uid()::text);
