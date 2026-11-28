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

## Storage plan (decided Nov 27, 2026: keep storage small and cheap)
- **Supabase Storage** holds only web-sized files: page images (compressed JPEG, about 4–12 MB a book), self-portraits and covers (under 1 MB), audiobooks as **MP3** (about 2–3 MB a book; the app's WAV must be converted before upload). About 10–15 MB a book, so the Pro plan's 100 GB holds roughly 7,000–10,000 books; extra storage is $0.0213/GB/month.
- **Print PDFs** stay in Google Drive / KDP, not in Supabase.
- **Animation videos** go to a video service (e.g. Bunny Stream or Cloudflare Stream), billed by storage and minutes watched, not to Supabase.
- If the library grows far past 10,000 books, move all large files to cheaper object storage (e.g. Cloudflare R2) and keep Supabase for logins and the database only. File paths are stored as text, so this move needs no database redesign.
