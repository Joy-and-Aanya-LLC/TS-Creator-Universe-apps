-- Each book has its own Young Author Adventure (Book 1, Book 2 …)
-- Run once in Supabase AFTER 003_missions.sql: SQL Editor > New query > paste > Run. Safe to run again.
-- Replaces 004 (you can skip 004).

-- 1) badges are saved per book: book_no 1 = the child's first book
alter table badge_progress add column if not exists book_no smallint not null default 1 check (book_no between 1 and 50);
alter table badge_progress drop constraint if exists badge_progress_pkey;
alter table badge_progress add primary key (child_id, book_no, badge);

-- 2) the public passport: each approved book carries its own badges and stickers
create or replace view public_passports with (security_invoker = false) as
select c.slug, c.first_name, upper(left(c.last_name, 1)) as last_initial, c.age, c.favorite_thing, c.portrait_path,
  json_build_object(
    'star',   (select count(*) from sticker_awards s where s.child_id = c.id and s.kind = 'star'),
    'flower', (select count(*) from sticker_awards s where s.child_id = c.id and s.kind = 'flower'),
    'hand',   (select count(*) from sticker_awards s where s.child_id = c.id and s.kind = 'hand')) as stickers,
  coalesce((select json_agg(json_build_object(
      'title', bb.title, 'cover_path', bb.cover_path, 'banner_color', bb.banner_color, 'approved_at', bb.approved_at,
      'formats', (select coalesce(json_agg(json_build_object('kind', f.kind, 'file_path', f.file_path, 'published_at', f.published_at) order by f.kind), '[]')
                  from book_formats f where f.book_id = bb.id and f.published),
      'stickers', json_build_object(
        'star',   (select count(*) from sticker_awards s where s.book_id = bb.id and s.kind = 'star'),
        'flower', (select count(*) from sticker_awards s where s.book_id = bb.id and s.kind = 'flower'),
        'hand',   (select count(*) from sticker_awards s where s.book_id = bb.id and s.kind = 'hand')),
      'adventure_badges', coalesce((select json_agg(p.badge order by p.updated_at desc) from badge_progress p
                  where p.child_id = c.id and p.book_no = bb.n and p.status = 'done'), '[]'))
    order by bb.n)
    from (select b.*, row_number() over (order by b.approved_at asc, b.created_at asc) as n
          from books b where b.child_id = c.id and b.status = 'approved') bb), '[]') as books,
  extract(year from c.created_at)::int as creator_since,
  coalesce((select json_agg(p.badge order by p.updated_at desc) from badge_progress p
            where p.child_id = c.id and p.book_no = 1 and p.status = 'done'), '[]') as adventure_badges
from children c
where c.passport_public;

grant select on public_passports to anon, authenticated;
