-- Tiny Star website admin (后台): seasonal banners, page edits, visit counts, member overview
-- Applied to Supabase on 2026-12-16 (migrations 007_admin, 007b). Safe to run again: SQL Editor > New query > paste > Run.
-- Additive only: no existing table, row or rule is changed. Safe to run again.
--
-- What it adds
--   admins            who may use admin.html (email). Not readable through the API.
--   is_admin()        true only for a signed-in user with a confirmed email listed in admins.
--   site_banners      seasonal banners / announcements. Visitors see only switched-on ones inside their dates.
--   site_overrides    page edits made in the admin: change a text, swap a picture, hide a block.
--   page_view_daily   visit counts per day, page, where visitors came from (site name only) and device type.
--                     No cookies, no IP address, no name or email: nothing that identifies a visitor.
--   track_view()      the one way the website adds a visit.
--   admin_members()   member overview for the admin only (families, young authors, newsletter, books).
--   site-media        public storage bucket for banner pictures and swapped pictures (admin uploads only).

-- ---------- who is an admin ----------
create table if not exists admins (
  email text primary key check (email = lower(email) and char_length(email) <= 254),
  added_at timestamptz not null default now()
);
alter table admins enable row level security;            -- no policies: not readable through the API
revoke all on admins from anon, authenticated;
insert into admins (email) values ('joy@thetinystar.com') on conflict (email) do nothing;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from auth.users u join admins a on a.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null);
$$;
revoke all on function is_admin() from public;
grant execute on function is_admin() to anon, authenticated;

-- "today" for Tiny Star is Boston time
create or replace function ts_today() returns date
language sql stable set search_path = public as $$
  select (now() at time zone 'America/New_York')::date;
$$;
grant execute on function ts_today() to anon, authenticated;

create or replace function touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

-- ---------- seasonal banners ----------
create table if not exists site_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),          -- name in the admin only
  message text not null default '' check (char_length(message) <= 300),
  link_url text check (link_url is null or (char_length(link_url) <= 500
                 and (link_url ~ '^https://[^\s]+$' or link_url ~ '^[a-z0-9-]+\.html(#[A-Za-z0-9_-]+)?$'))),
  link_label text check (link_label is null or char_length(link_label) <= 40),
  image_url text check (image_url is null or (char_length(image_url) <= 500 and image_url ~ '^https://[^\s]+$')),
  style text not null default 'orange' check (style in ('orange','blue')),
  placement text not null default 'top' check (placement in ('top','card')),
  pages text[] not null default '{*}',
  starts_on date,
  ends_on date,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
drop trigger if exists site_banners_touch on site_banners;
create trigger site_banners_touch before update on site_banners for each row execute function touch_updated_at();
alter table site_banners enable row level security;
grant select on site_banners to anon, authenticated;
grant insert, update, delete on site_banners to authenticated;
drop policy if exists "visitors see live banners" on site_banners;
create policy "visitors see live banners" on site_banners for select to anon, authenticated
  using (active and (starts_on is null or starts_on <= ts_today()) and (ends_on is null or ends_on >= ts_today()));
drop policy if exists "admin manages banners" on site_banners;
create policy "admin manages banners" on site_banners for all to authenticated
  using (is_admin()) with check (is_admin());

-- ---------- page edits ----------
create table if not exists site_overrides (
  id uuid primary key default gen_random_uuid(),
  page text not null check (page ~ '^(\*|[a-z0-9-]+\.html)$'),   -- '*' = every page
  kind text not null check (kind in ('text','image','hide')),
  match text not null check (char_length(match) between 1 and 500),  -- original text / picture file / block signature
  value text not null default '' check (char_length(value) <= 2000),
  label text check (label is null or char_length(label) <= 120),     -- short description for the admin list
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page, kind, match),
  check (kind <> 'image' or value ~ '^https://[^\s]+$')
);
drop trigger if exists site_overrides_touch on site_overrides;
create trigger site_overrides_touch before update on site_overrides for each row execute function touch_updated_at();
alter table site_overrides enable row level security;
grant select on site_overrides to anon, authenticated;
grant insert, update, delete on site_overrides to authenticated;
drop policy if exists "visitors see page edits" on site_overrides;
create policy "visitors see page edits" on site_overrides for select to anon, authenticated using (active);
drop policy if exists "admin manages page edits" on site_overrides;
create policy "admin manages page edits" on site_overrides for all to authenticated
  using (is_admin()) with check (is_admin());

-- ---------- visit counts ----------
create table if not exists page_view_daily (
  day date not null,
  path text not null,
  referrer text not null default '',
  device text not null check (device in ('phone','tablet','computer')),
  views integer not null default 0,
  visitors integer not null default 0,
  primary key (day, path, referrer, device)
);
alter table page_view_daily enable row level security;
revoke all on page_view_daily from anon, authenticated;
grant select on page_view_daily to authenticated;
drop policy if exists "admin reads visits" on page_view_daily;
create policy "admin reads visits" on page_view_daily for select to authenticated using (is_admin());

create or replace function track_view(p_path text, p_ref text, p_device text, p_new boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  pth text := lower(left(coalesce(p_path, ''), 100));
  ref text := lower(left(coalesce(p_ref, ''), 100));
  dev text := case when p_device in ('phone','tablet','computer') then p_device else 'computer' end;
begin
  if pth = '' then pth := 'index.html'; end if;
  if pth !~ '^[a-z0-9-]+\.html$' then return; end if;
  if ref !~ '^[a-z0-9.-]*$' then ref := ''; end if;
  insert into page_view_daily (day, path, referrer, device, views, visitors)
  values (ts_today(), pth, ref, dev, 1, case when p_new then 1 else 0 end)
  on conflict (day, path, referrer, device)
  do update set views = page_view_daily.views + 1, visitors = page_view_daily.visitors + excluded.visitors;
end $$;
revoke all on function track_view(text, text, text, boolean) from public;
grant execute on function track_view(text, text, text, boolean) to anon, authenticated;

-- ---------- member overview (admin only) ----------
create or replace function admin_members() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t date := ts_today();
begin
  if not is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'totals', jsonb_build_object(
      'families', (select count(*) from families),
      'families_7d', (select count(*) from families where created_at >= now() - interval '7 days'),
      'children', (select count(*) from children),
      'children_7d', (select count(*) from children where created_at >= now() - interval '7 days'),
      'newsletter', (select count(*) from newsletter_signups),
      'newsletter_7d', (select count(*) from newsletter_signups where created_at >= now() - interval '7 days'),
      'sms_on', (select count(*) from families where phone is not null),
      'passports_public', (select count(*) from children where passport_public),
      'books_submitted', (select count(*) from books where status = 'submitted'),
      'books_approved', (select count(*) from books where status = 'approved')),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d.day,
                'families', (select count(*) from families f where (f.created_at at time zone 'America/New_York')::date = d.day),
                'children', (select count(*) from children c where (c.created_at at time zone 'America/New_York')::date = d.day),
                'newsletter', (select count(*) from newsletter_signups n where (n.created_at at time zone 'America/New_York')::date = d.day))
              order by d.day), '[]'::jsonb)
              from (select generate_series(t - 59, t, interval '1 day')::date as day) d),
    'families', (select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) from (
        select f.parent_name, f.email, f.created_at, (f.phone is not null) as sms,
               (select count(*) from children c where c.family_id = f.id) as children
        from families f order by f.created_at desc limit 200) x),
    'children', (select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) from (
        select c.first_name, left(coalesce(c.last_name, ''), 1) as last_initial, c.display_name, c.age,
               c.passport_public, c.created_at, f.email as family_email,
               (select k.granted from consents k where k.child_id = c.id and k.kind = 'publish'
                 order by k.created_at desc limit 1) as publish_ok,
               (select count(*) from books b where b.child_id = c.id) as books
        from children c join families f on f.id = c.family_id order by c.created_at desc limit 300) x),
    'newsletter', (select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) from (
        select n.email, n.created_at from newsletter_signups n order by n.created_at desc limit 300) x),
    'books', (select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) from (
        select b.title, b.status, b.created_at, c.first_name, left(coalesce(c.last_name, ''), 1) as last_initial
        from books b join children c on c.id = b.child_id order by b.created_at desc limit 100) x)
  );
end $$;
revoke all on function admin_members() from public, anon;
grant execute on function admin_members() to authenticated;

-- ---------- pictures for banners and page edits ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;
drop policy if exists "admin uploads site media" on storage.objects;
create policy "admin uploads site media" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and is_admin());
drop policy if exists "admin replaces site media" on storage.objects;
create policy "admin replaces site media" on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and is_admin());
drop policy if exists "admin removes site media" on storage.objects;
create policy "admin removes site media" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and is_admin());
