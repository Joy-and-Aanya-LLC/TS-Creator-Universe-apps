-- Dec 30, 2026. NOT YET RUN on the live database.
-- 1) The admin page counted books in the old "books" table, but the Studio saves them in "creations",
--    so a submitted book was never shown. Now both are listed.
-- 2) notified_at: when Claude was told about a submitted book (used by the function book-submitted).
alter table creations add column if not exists notified_at timestamptz;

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
      'books_submitted', (select count(*) from books where status = 'submitted') + (select count(*) from creations where kind = 'book' and status = 'submitted'),
      'books_approved', (select count(*) from books where status = 'approved') + (select count(*) from creations where kind = 'book' and status = 'approved')),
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
               (select count(*) from books b where b.child_id = c.id) + (select count(*) from creations b where b.child_id = c.id and b.kind = 'book') as books
        from children c join families f on f.id = c.family_id order by c.created_at desc limit 300) x),
    'newsletter', (select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) from (
        select n.email, n.created_at from newsletter_signups n order by n.created_at desc limit 300) x),
    'books', (select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) from (
        select null::uuid as id, null::text as kind, null::int as page_count, null::text as cover_path, null::jsonb as files,
               b.title, b.status, b.created_at, c.first_name, left(coalesce(c.last_name, ''), 1) as last_initial
        from books b join children c on c.id = b.child_id
        union all
        select r.id, r.kind, r.page_count::int, r.cover_path, r.files,
               coalesce(r.title, 'My Book'), r.status, r.created_at, coalesce(c.display_name, c.first_name), left(coalesce(c.last_name, ''), 1)
        from creations r join children c on c.id = r.child_id where r.kind = 'book' and r.status <> 'private'
        order by created_at desc limit 100) x)
  );
end $$;
