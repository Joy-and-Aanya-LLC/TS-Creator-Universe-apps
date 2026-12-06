-- Parent sign-up: passwordless sign-in, add a young author, consents, newsletter
-- Run once in Supabase AFTER 004_passport_adventure.sql: SQL Editor > New query > paste > Run.
-- Additive only: no table or row is dropped. Safe to run again.
--
-- What changes
--   children.last_name    no longer required (the sign-up form asks only first name and age)
--   children.display_name new, optional: the name shown on the author page
--   families.phone        new, optional: kept only while the SMS consent is "yes"
--   consents.granted      new: true = yes, false = the parent took it back. Rows are never edited;
--                         the newest row for a kind is what counts.
--   consents.kind         now also allows 'sms'
--   consents insert rule  a parent can only add consents for their own children
--   children.passport_public  can no longer be switched on by the browser directly. It follows the
--                         parent's newest 'public_passport' consent for that child (trigger below).
--   newsletter_signups    new: a separate, optional newsletter list (until an email service is chosen).
--                         Anyone can add an email through newsletter_subscribe(); nobody can read the
--                         list through the API.

-- ---------- children ----------
alter table children alter column last_name drop not null;
alter table children add column if not exists display_name text
  check (display_name is null or char_length(display_name) between 1 and 40);

-- ---------- families ----------
alter table families add column if not exists phone text
  check (phone is null or phone ~ '^\+?[0-9 ()-]{7,20}$');

-- ---------- consents ----------
alter table consents add column if not exists granted boolean not null default true;
alter table consents drop constraint if exists consents_kind_check;
alter table consents add constraint consents_kind_check
  check (kind in ('coppa','publish','public_passport','payout','allocation','sms'));

drop policy if exists "parent adds consent" on consents;
create policy "parent adds consent" on consents for insert to authenticated
  with check (family_id = auth.uid()
    and (child_id is null or exists (select 1 from children c where c.id = child_id and c.family_id = auth.uid())));

-- ---------- the browser may change these child columns, and no others ----------
-- passport_public is left out on purpose: it follows the consent (trigger below).
revoke insert, update on children from authenticated;
grant insert (family_id, first_name, last_name, display_name, age, favorite_thing, portrait_path, slug)
  on children to authenticated;
grant update (first_name, last_name, display_name, age, favorite_thing, portrait_path)
  on children to authenticated;
revoke update on families from authenticated;
grant update (parent_name, phone) on families to authenticated;

-- ---------- consent switches: passport and SMS follow the newest answer ----------
create or replace function consent_applied() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'public_passport' and new.child_id is not null then
    update children set passport_public = new.granted
      where id = new.child_id and family_id = new.family_id;
  elsif new.kind = 'sms' and not new.granted then
    update families set phone = null where id = new.family_id;
  end if;
  return new;
end $$;
revoke all on function consent_applied() from public, anon, authenticated;

drop trigger if exists consent_applied on consents;
create trigger consent_applied after insert on consents
  for each row execute function consent_applied();

-- A phone number is kept only when the family's newest SMS answer is "yes".
create or replace function phone_needs_sms_consent() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.phone is not null and (tg_op = 'INSERT' or new.phone is distinct from old.phone) and coalesce((
      select granted from consents where family_id = new.id and kind = 'sms'
      order by created_at desc limit 1), false) = false then
    raise exception 'Please tick the text message box before adding a phone number.';
  end if;
  return new;
end $$;
revoke all on function phone_needs_sms_consent() from public, anon, authenticated;

drop trigger if exists phone_needs_sms_consent on families;
create trigger phone_needs_sms_consent before insert or update on families
  for each row execute function phone_needs_sms_consent();

-- Newest answer per family / child / kind (handy for the account page and for Tiny Star).
create or replace view my_consents with (security_invoker = true) as
select distinct on (family_id, child_id, kind) family_id, child_id, kind, granted, wording_version, created_at
from consents
order by family_id, child_id, kind, created_at desc;
grant select on my_consents to authenticated;

-- ---------- public passport: add the optional display name ----------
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
  extract(year from c.created_at)::int as creator_since,
  coalesce((select json_agg(p.badge order by p.updated_at desc) from badge_progress p
            where p.child_id = c.id and p.status = 'done'), '[]') as adventure_badges,
  c.display_name
from children c
where c.passport_public;

grant select on public_passports to anon, authenticated;

-- ---------- newsletter (separate, optional) ----------
create table if not exists newsletter_signups (
  email text primary key check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  wording_version text not null,
  created_at timestamptz not null default now()
);
alter table newsletter_signups enable row level security;   -- no policies: not readable or writable through the API
revoke all on newsletter_signups from anon, authenticated;

create or replace function newsletter_subscribe(p_email text, p_wording_version text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into newsletter_signups (email, wording_version)
  values (lower(trim(p_email)), left(p_wording_version, 40))
  on conflict (email) do nothing;
end $$;
revoke all on function newsletter_subscribe(text, text) from public;
grant execute on function newsletter_subscribe(text, text) to anon, authenticated;
