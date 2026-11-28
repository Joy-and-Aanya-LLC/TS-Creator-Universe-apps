-- Tiny Star Creator Universe: accounts, creator passports, books and the royalty ledger
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
--
-- Who is who:
--   family   = one parent login (Supabase Auth user). The parent signs in, never the child.
--   child    = a young author inside the family. Public passport page = /passport/?kid=<slug>
--   book     = one book by a child, with up to three formats: paper, audio, animation
--   consent  = every yes a parent gives, saved forever (who, what, when, which wording)
--   royalty_entries = the ledger: one row per amount earned or paid. Balances are sums of rows.
--
-- Privacy: only first name + last initial, age, favourite thing, self-portrait and approved
-- books are ever public. School, town, full name, email and money never leave the family.

create extension if not exists "pgcrypto";

-- ---------- tables ----------
create table if not exists families (
  id uuid primary key references auth.users(id) on delete cascade,  -- the parent's login
  parent_name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists children (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  first_name text not null,
  last_name text not null,                 -- private: printed on the book, never on the passport
  age smallint check (age between 3 and 17),
  favorite_thing text,
  town text, school text, state text,      -- private
  portrait_path text,                      -- the scanned self-portrait in storage bucket 'portraits'
  slug text not null unique,               -- e.g. 'mira-c-7f3a': used in the passport web address
  passport_public boolean not null default false,  -- turned on only after the parent's consent
  created_at timestamptz not null default now()
);

create table if not exists books (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references children(id) on delete cascade,
  title text not null,
  cover_path text,                         -- bucket 'covers'
  banner_color text,                       -- taken from the cover, e.g. '#F6C443'
  status text not null default 'draft' check (status in ('draft','submitted','approved','rejected')),
  approved_at timestamptz,                 -- set by Tiny Star after review
  created_at timestamptz not null default now()
);

create table if not exists book_formats (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references books(id) on delete cascade,
  kind text not null check (kind in ('paper','audio','animation')),
  file_path text,                          -- bucket 'book-files'
  published boolean not null default false,
  published_at timestamptz,
  unique (book_id, kind)
);

create table if not exists consents (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  child_id uuid references children(id) on delete cascade,
  kind text not null check (kind in ('coppa','publish','public_passport','payout','allocation')),
  wording_version text not null,           -- which consent text the parent saw
  details jsonb,                           -- e.g. the split: {"parent":30,"investor_practice":70}
  created_at timestamptz not null default now()
);

create table if not exists royalty_entries (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references children(id) on delete restrict,
  book_id uuid references books(id) on delete restrict,
  kind text check (kind in ('paper','audio','animation')),
  entry_type text not null check (entry_type in ('earned','adjustment','paid_to_parent','to_investor_practice','to_custodial')),
  amount_cents integer not null,           -- earned is positive, paid out is negative
  period text,                             -- sales month, e.g. '2026-11'
  source text,                             -- 'kdp', 'tinystar_site', 'payout:zelle', ...
  note text,
  created_at timestamptz not null default now()
);

-- Stickers a teacher or Tiny Star gives: a golden star for each finished manuscript page,
-- a red flower for each presentation, a hand for each piece of feedback the child gives.
create table if not exists sticker_awards (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references children(id) on delete cascade,
  kind text not null check (kind in ('star','flower','hand')),
  book_id uuid references books(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists reader_counts (
  book_id uuid not null references books(id) on delete cascade,
  kind text not null check (kind in ('paper','audio','animation')),
  period text not null,
  readers integer not null default 0,
  primary key (book_id, kind, period)
);

-- ---------- who may reach which table through the API ----------
-- (the project was created with "grant API access to new tables automatically" turned off,
--  so nothing is reachable unless granted here; row level security below then limits rows)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on families, children, books, book_formats to authenticated;
grant select, insert on consents to authenticated;
grant select on royalty_entries, reader_counts, sticker_awards to authenticated;

-- ---------- privacy rules (row level security) ----------
alter table families enable row level security;
alter table children enable row level security;
alter table books enable row level security;
alter table book_formats enable row level security;
alter table consents enable row level security;
alter table royalty_entries enable row level security;
alter table reader_counts enable row level security;
alter table sticker_awards enable row level security;

-- A parent sees and edits only their own family.
create policy "parent owns family" on families for all using (id = auth.uid()) with check (id = auth.uid());
create policy "parent owns children" on children for all using (family_id = auth.uid()) with check (family_id = auth.uid());
create policy "parent owns books" on books for all
  using (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()))
  with check (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()) and status in ('draft','submitted'));
create policy "parent owns formats" on book_formats for all
  using (exists (select 1 from books b join children c on c.id = b.child_id where b.id = book_id and c.family_id = auth.uid()))
  with check (exists (select 1 from books b join children c on c.id = b.child_id where b.id = book_id and c.family_id = auth.uid()));
-- Consents can be added and read by the parent, never changed or deleted.
create policy "parent adds consent" on consents for insert with check (family_id = auth.uid());
create policy "parent reads consent" on consents for select using (family_id = auth.uid());
-- Money and reader numbers: the parent can read; only Tiny Star (service role) writes.
create policy "parent reads ledger" on royalty_entries for select
  using (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
create policy "parent reads stickers" on sticker_awards for select
  using (exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
create policy "parent reads readers" on reader_counts for select
  using (exists (select 1 from books b join children c on c.id = b.child_id where b.id = book_id and c.family_id = auth.uid()));

-- ---------- the public passport: only safe fields, only approved books ----------
create or replace view public_passports with (security_invoker = false) as
select c.slug, c.first_name, upper(left(c.last_name, 1)) as last_initial, c.age, c.favorite_thing, c.portrait_path,
  json_build_object(
    'star',   (select count(*) from sticker_awards s where s.child_id = c.id and s.kind = 'star'),
    'flower', (select count(*) from sticker_awards s where s.child_id = c.id and s.kind = 'flower'),
    'hand',   (select count(*) from sticker_awards s where s.child_id = c.id and s.kind = 'hand')) as stickers,
  coalesce((select json_agg(json_build_object(
      'title', b.title, 'cover_path', b.cover_path, 'banner_color', b.banner_color, 'approved_at', b.approved_at,
      'formats', (select coalesce(json_agg(json_build_object('kind', f.kind, 'file_path', f.file_path, 'published_at', f.published_at) order by f.kind), '[]')
                  from book_formats f where f.book_id = b.id and f.published))
    order by b.approved_at asc)
    from books b where b.child_id = c.id and b.status = 'approved'), '[]') as books,
  extract(year from c.created_at)::int as creator_since
from children c
where c.passport_public;

grant select on public_passports to anon, authenticated;

-- ---------- the private dashboard numbers (parent only, through RLS on the base tables) ----------
create or replace view my_book_totals with (security_invoker = true) as
select b.id as book_id, b.child_id, b.title,
  coalesce((select sum(readers) from reader_counts r where r.book_id = b.id), 0) as readers,
  coalesce((select sum(amount_cents) from royalty_entries e where e.book_id = b.id and e.entry_type = 'earned'), 0) as income_cents
from books b;
grant select on my_book_totals to authenticated;

-- ---------- file storage ----------
-- Three public buckets: 'portraits', 'covers', 'book-files' (created here).
-- Files are named <child_id>/<file>. Parents may upload only into their own children's folders:
insert into storage.buckets (id, name, public) values
  ('portraits','portraits',true), ('covers','covers',true), ('book-files','book-files',true)
on conflict (id) do nothing;
create policy "parent uploads own files" on storage.objects for insert to authenticated
  with check (bucket_id in ('portraits','covers','book-files')
    and exists (select 1 from children c where c.id::text = (storage.foldername(name))[1] and c.family_id = auth.uid()));
create policy "parent replaces own files" on storage.objects for update to authenticated
  using (bucket_id in ('portraits','covers','book-files')
    and exists (select 1 from children c where c.id::text = (storage.foldername(name))[1] and c.family_id = auth.uid()));
