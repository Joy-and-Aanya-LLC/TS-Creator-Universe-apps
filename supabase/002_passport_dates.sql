-- Passport update (run once in Supabase: SQL Editor > New query > paste > Run)
-- Adds the publish date under each stamp and the "Creator since" year.
-- Safe to run more than once. Shows nothing new that is private.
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
