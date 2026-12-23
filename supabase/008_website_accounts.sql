-- New website accounts: reading record, My creations, phone hand-off, real delete (Dec 23, 2026)
-- Applied to Supabase on 2026-12-23 (migrations 008_website_accounts, 008b, 008c, 008d).
-- Run AFTER 007_admin.sql. Additive only: no table, row or rule is dropped or changed. Safe to run again.
--
-- What it adds
--   children.avatar / children.nickname   the bunny picture and the bunny name a young author picked on the website
--   reading_log      one row per young author per book: seconds read, last page, finished, last read time
--   creations        My creations: books from Creator Studio v7 and drawings. Private to the family until
--                    Tiny Star approves a book; only an admin can approve or reject
--   storage 'creations'  PRIVATE bucket for the pages and drawings. Files: <family_id>/<book id>/<name>.jpg
--   studio_links     one-time codes behind the "Scan to Create" QR: the parent's phone opens Creator Studio v7
--                    signed in to the same family and young author. 10 minutes, used once. Not readable through the API
--   studio_link_create(child)  the website asks for a code (signed-in parent only)
--   admin_creations()          the admin's list of young authors' books and drawings
-- The edge functions studio-link (swaps a code for a sign-in) and delete-account (deletes the family
-- and all its files) are in supabase/functions/.

-- ---------- bunny profile on the young author ----------
alter table children add column if not exists avatar smallint check (avatar is null or avatar between 1 and 60);
alter table children add column if not exists nickname text
  check (nickname is null or (char_length(nickname) between 1 and 40 and nickname ~ '^[A-Za-z0-9 ]+$'));
grant insert (avatar, nickname) on children to authenticated;
grant update (avatar, nickname) on children to authenticated;

-- ---------- reading record ----------
create table if not exists reading_log (
  child_id     uuid not null references children(id) on delete cascade,
  family_id    uuid not null references families(id) on delete cascade,
  book         text not null check (book ~ '^[A-Za-z0-9_-]{1,80}$'),   -- the book's web address name, e.g. the-new-member
  seconds      integer not null default 0 check (seconds between 0 and 10000000),
  last_page    smallint not null default 0 check (last_page between 0 and 500),
  finished     boolean not null default false,
  last_read_at timestamptz not null default now(),
  primary key (child_id, book)
);
alter table reading_log enable row level security;
revoke all on reading_log from anon;
grant select, insert, update, delete on reading_log to authenticated;
drop policy if exists "family reads own reading" on reading_log;
create policy "family reads own reading" on reading_log for select to authenticated using (family_id = auth.uid());
drop policy if exists "family adds own reading" on reading_log;
create policy "family adds own reading" on reading_log for insert to authenticated
  with check (family_id = auth.uid() and exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
drop policy if exists "family changes own reading" on reading_log;
create policy "family changes own reading" on reading_log for update to authenticated
  using (family_id = auth.uid())
  with check (family_id = auth.uid() and exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
drop policy if exists "family removes own reading" on reading_log;
create policy "family removes own reading" on reading_log for delete to authenticated using (family_id = auth.uid());

-- ---------- My creations ----------
create table if not exists creations (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references families(id) on delete cascade,
  child_id    uuid not null references children(id) on delete cascade,
  kind        text not null check (kind in ('book','drawing')),
  source_id   text check (source_id is null or source_id ~ '^[A-Za-z0-9_-]{4,64}$'),  -- the app's Book ID: publishing again updates the same row
  title       text check (title is null or char_length(title) <= 80),
  page_count  smallint not null default 0 check (page_count between 0 and 200),
  cover_path  text check (cover_path is null or char_length(cover_path) <= 300),
  files       jsonb not null default '[]'::jsonb,       -- file names in the 'creations' bucket, in page order
  status      text not null default 'private' check (status in ('private','submitted','approved','rejected')),
  reviewed_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (family_id, source_id)
);
create index if not exists creations_child on creations (child_id, updated_at desc);
drop trigger if exists creations_touch on creations;
create trigger creations_touch before update on creations for each row execute function touch_updated_at();

-- A family can keep a creation private or send it to Tiny Star; only an admin approves or rejects.
create or replace function creation_status_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if is_admin() then
    if new.status in ('approved','rejected') and (tg_op = 'INSERT' or new.status is distinct from old.status) then
      new.reviewed_at := now();
    end if;
    return new;
  end if;
  if new.status in ('private','submitted') then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.status = old.status then
    -- a changed approved or rejected book goes back to Tiny Star for a new look
    if new.files is distinct from old.files or new.title is distinct from old.title then
      new.status := 'submitted';
    end if;
    return new;
  end if;
  raise exception 'Only Tiny Star can approve a book.';
end $$;
revoke all on function creation_status_guard() from public, anon, authenticated;
drop trigger if exists creation_status_guard on creations;
create trigger creation_status_guard before insert or update on creations
  for each row execute function creation_status_guard();

alter table creations enable row level security;
revoke all on creations from anon;
revoke all on creations from authenticated;   -- Supabase gives every column by default; keep only these
grant select, delete on creations to authenticated;
grant insert (family_id, child_id, kind, source_id, title, page_count, cover_path, files, status) on creations to authenticated;
grant update (title, page_count, cover_path, files, status) on creations to authenticated;
drop policy if exists "family reads own creations" on creations;
create policy "family reads own creations" on creations for select to authenticated using (family_id = auth.uid() or is_admin());
drop policy if exists "family adds own creations" on creations;
create policy "family adds own creations" on creations for insert to authenticated
  with check (family_id = auth.uid() and exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid()));
drop policy if exists "family changes own creations" on creations;
create policy "family changes own creations" on creations for update to authenticated
  using (family_id = auth.uid() or is_admin()) with check (family_id = auth.uid() or is_admin());
drop policy if exists "family removes own creations" on creations;
create policy "family removes own creations" on creations for delete to authenticated using (family_id = auth.uid());

-- ---------- private files for creations ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('creations', 'creations', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "family reads own creation files" on storage.objects;
create policy "family reads own creation files" on storage.objects for select to authenticated
  using (bucket_id = 'creations' and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));
drop policy if exists "family uploads own creation files" on storage.objects;
create policy "family uploads own creation files" on storage.objects for insert to authenticated
  with check (bucket_id = 'creations' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "family replaces own creation files" on storage.objects;
create policy "family replaces own creation files" on storage.objects for update to authenticated
  using (bucket_id = 'creations' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "family removes own creation files" on storage.objects;
create policy "family removes own creation files" on storage.objects for delete to authenticated
  using (bucket_id = 'creations' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- "Scan to Create": one-time codes for the parent's phone ----------
create table if not exists studio_links (
  code_hash  text primary key,                 -- sha-256 of the code; the code itself is never stored
  family_id  uuid not null references families(id) on delete cascade,
  child_id   uuid references children(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at    timestamptz
);
alter table studio_links enable row level security;     -- no policies: only the edge function reads it
revoke all on studio_links from anon, authenticated;

create or replace function studio_link_create(p_child uuid) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare code text;
begin
  if auth.uid() is null then raise exception 'Please sign in again.'; end if;
  if p_child is not null and not exists (select 1 from children c where c.id = p_child and c.family_id = auth.uid()) then
    raise exception 'That young author is not in your family.';
  end if;
  if not exists (select 1 from families f where f.id = auth.uid()) then raise exception 'Please sign in again.'; end if;
  delete from studio_links where family_id = auth.uid() and (used_at is not null or expires_at < now());
  if (select count(*) from studio_links where family_id = auth.uid()) >= 10 then
    raise exception 'Too many codes just now. Please wait a few minutes.';
  end if;
  code := encode(gen_random_bytes(18), 'hex');
  insert into studio_links (code_hash, family_id, child_id, expires_at)
  values (encode(digest(code, 'sha256'), 'hex'), auth.uid(), p_child, now() + interval '10 minutes');
  return code;
end $$;
revoke all on function studio_link_create(uuid) from public, anon;
grant execute on function studio_link_create(uuid) to authenticated;

-- ---------- admin: young authors' books and drawings ----------
create or replace function admin_creations() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(x order by x.updated_at desc), '[]'::jsonb) from (
    select k.id, k.kind, k.title, k.page_count, k.cover_path, k.files, k.status, k.created_at, k.updated_at,
           c.first_name, left(coalesce(c.last_name, ''), 1) as last_initial, c.age, f.email as family_email,
           (select g.granted from consents g where g.child_id = c.id and g.kind = 'publish'
             order by g.created_at desc limit 1) as publish_ok
    from creations k join children c on c.id = k.child_id join families f on f.id = k.family_id
    order by k.updated_at desc limit 300) x);
end $$;
revoke all on function admin_creations() from public, anon;
grant execute on function admin_creations() to authenticated;


-- ---------- 008b (Joy, Dec 23): name or pen name + birth year and month; age when each creation is uploaded ----------
-- A young author's profile is first name + last-name initial (last_name keeps one letter) OR a pen name
-- (display_name), and birth year + month. No school, town, state or grade.
alter table children add column if not exists birth_year smallint
  check (birth_year is null or birth_year between 1990 and 2100);
alter table children add column if not exists birth_month smallint
  check (birth_month is null or birth_month between 1 and 12);
grant insert (birth_year, birth_month) on children to authenticated;
grant update (birth_year, birth_month) on children to authenticated;

alter table creations add column if not exists age_at_upload smallint
  check (age_at_upload is null or age_at_upload between 2 and 25);

create or replace function creation_age() returns trigger
language plpgsql security definer set search_path = public as $$
declare yy smallint; mm smallint; today date := (now() at time zone 'America/New_York')::date; a int;
begin
  if tg_op = 'INSERT' or new.files is distinct from old.files then
    select birth_year, birth_month into yy, mm from children where id = new.child_id;
    if yy is not null then
      a := extract(year from today)::int - yy;
      if mm is not null and extract(month from today)::int < mm then a := a - 1; end if;
      new.age_at_upload := case when a between 2 and 25 then a else null end;
    end if;
  end if;
  return new;
end $$;
revoke all on function creation_age() from public, anon, authenticated;
drop trigger if exists creation_age on creations;
create trigger creation_age before insert or update on creations
  for each row execute function creation_age();

-- ---------- 008d (Joy, Dec 23): minutes creating in Creator Studio, per young author per day ----------
create table if not exists studio_time (
  child_id  uuid not null references children(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  day       date not null,
  seconds   integer not null default 0 check (seconds between 0 and 86400),
  primary key (child_id, day)
);
alter table studio_time enable row level security;
revoke all on studio_time from anon, authenticated;
grant select on studio_time to authenticated;
drop policy if exists "family reads own studio time" on studio_time;
create policy "family reads own studio time" on studio_time for select to authenticated using (family_id = auth.uid());

create or replace function add_studio_time(p_child uuid, p_seconds int) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null or p_seconds is null or p_seconds <= 0 then return; end if;
  if not exists (select 1 from children c where c.id = p_child and c.family_id = auth.uid()) then return; end if;
  insert into studio_time (child_id, family_id, day, seconds)
  values (p_child, auth.uid(), ts_today(), least(p_seconds, 600))
  on conflict (child_id, day) do update set seconds = least(86400, studio_time.seconds + least(excluded.seconds, 600));
end $$;
revoke all on function add_studio_time(uuid, int) from public, anon;
grant execute on function add_studio_time(uuid, int) to authenticated;
