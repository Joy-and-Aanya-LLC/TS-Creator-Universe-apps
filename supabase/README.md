# Tiny Star Creator Universe: accounts and passports (Supabase)

Decisions (Nov 27, 2026): Supabase for logins, database and files; the **parent** signs in and each child is a young author in the family; passport pages are public and live on GitHub Pages for now.

## One-time setup
1. Create a free project at supabase.com (organization: Tiny Star).
2. SQL Editor > New query > paste `schema.sql` > Run. (Create the three storage buckets first if you want the last two storage rules: `portraits`, `covers`, `book-files`, all public.)
3. Project Settings > API: copy the Project URL and the `anon public` key into `docs/passport/config.js`. Never commit the `service_role` key.

## Public passport page
`docs/passport/index.html` — `/passport/?kid=<slug>`. With no Supabase settings (or `?kid=sample`) it shows a sample passport. It only reads the `public_passports` view: first name + last initial, age, favourite thing, self-portrait and approved books.

## Next
- Parent sign-up / sign-in page and consent steps.
- Creator Studio saves each book (paper, audio, animation) into the child's account.
- Tiny Star review screen to approve books.
- Private Author Dashboard (readers, income, payment history) from `my_book_totals` and `royalty_entries`.
