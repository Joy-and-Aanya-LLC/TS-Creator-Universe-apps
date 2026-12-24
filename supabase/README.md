# Tiny Star Creator Universe: accounts and passports (Supabase)

Decisions (Nov 27, 2026): Supabase for logins, database and files; the **parent** signs in and each child is a young author in the family; passport pages are public and live on GitHub Pages for now.

## One-time setup
1. Create a free project at supabase.com (organization: Tiny Star).
2. SQL Editor > New query > paste `schema.sql` > Run. It also creates the three storage buckets.
3. Project Settings > API: copy the Project URL and the `anon public` key into `docs/passport/config.js`. Never commit the `service_role` key.

## Public passport page
`docs/passport/index.html` — `/passport/?kid=<slug>`. With no Supabase settings (or `?kid=sample`) it shows a sample passport. It only reads the `public_passports` view: first name + last initial, age, favourite thing, self-portrait and approved books.

## Next
- Creator Studio saves each book (paper, audio, animation) into the child's account.
- Tiny Star review screen to approve books.
- Private Author Dashboard (readers, income, payment history) from `my_book_totals` and `royalty_entries`.

## Storage plan (decided Nov 27, 2026: keep storage small and cheap)
- **Supabase Storage** holds only web-sized files: page images (compressed JPEG, about 4–12 MB a book), self-portraits and covers (under 1 MB), audiobooks as **MP3** (about 2–3 MB a book; the app's WAV must be converted before upload). About 10–15 MB a book, so the Pro plan's 100 GB holds roughly 7,000–10,000 books; extra storage is $0.0213/GB/month.
- **Print PDFs** stay in Google Drive / KDP, not in Supabase.
- **Animation videos** go to a video service (e.g. Bunny Stream or Cloudflare Stream), billed by storage and minutes watched, not to Supabase.
- If the library grows far past 10,000 books, move all large files to cheaper object storage (e.g. Cloudflare R2) and keep Supabase for logins and the database only. File paths are stored as text, so this move needs no database redesign.

## Parent Log In & Sign Up (`docs/new-website/account.html`)
Passwordless: a parent types an email and gets a sign-in link (Supabase Auth magic link). No passwords are asked for or stored.
After signing in, the parent adds each young author (first name, age 6 to 10, optional author-page name; never the school),
answers the publishing and passport consents for each child, and can turn text messages on or off.

### Setup
1. **Database.** In the SQL Editor run, in order, any of these not yet run: `003_missions.sql`, `004_passport_adventure.sql`,
   `005_parent_signup.sql`. All are additive and safe to run again.
2. **Keys.** The site reads `docs/passport/config.js`: the project URL and the **publishable (anon)** key. That key is public by design;
   Row Level Security decides what each parent can see. The `service_role` key must never be in the repo, the browser or any web page.
   If a build step is added later, move both values into GitHub Secrets / environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).
3. **Auth settings** (Supabase > Authentication):
   - Sign In / Providers > Email: on. "Confirm email" can stay on; the magic link confirms it.
   - URL Configuration > Site URL: the production site, e.g. `https://thetinystar.com` (to confirm).
   - URL Configuration > Redirect URLs: add every address of the account page, e.g.
     `https://thetinystar.com/account.html`, `https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/new-website/account.html`
     and, for testing on a laptop, `http://localhost:8000/new-website/account.html`.
   - Emails > SMTP: Supabase's built-in email sends only a few emails an hour. Add the chosen email service's SMTP before launch.
   - Email template "Magic Link": keep it short and warm; it must not name a child.
4. **Interim switch.** `docs/new-website/site-config.js`: set `accountsLive: false` and `familyFormUrl` to the Google Form to send the
   "Create Family Account" button to the form instead.
5. **Consent wording** lives in `docs/new-website/consent-text.js`. Change `version` whenever the wording changes; every answer is saved
   in `consents` with that version, the date, yes/no (`granted`) and the text.

### How the data is protected
- `families.id` is the parent's login id; every table is limited to `auth.uid()` by Row Level Security.
- Consents are add-only: changing an answer adds a new row; the newest row counts (`my_consents` view).
- `children.passport_public` can't be switched on from the browser; it follows the newest passport consent.
- A phone number can be saved only after the SMS consent is "yes", and it is cleared when the parent says "no".
- The newsletter list (`newsletter_signups`) can only be added to, through `newsletter_subscribe()`; it can't be read through the API.
- The pages never write emails, phone numbers or children's names to the console or analytics.

### Test checklist
- [ ] Sign up as a new parent: Sign Up > email > "Check your email" shows; the email arrives and names no child.
- [ ] Open the link: you land on the account page, signed in, with a new row in `families`.
- [ ] Log In with an email that has no account: a friendly "use Sign Up" message, no new account.
- [ ] Add a child (first name, age, optional author-page name, both consents ticked): a row in `children` (no school) and two rows in `consents` with the version and date.
- [ ] Untick the passport consent: a new `consents` row with `granted = false`, and `passport_public` turns off; the passport link disappears.
- [ ] Tick text messages without a number: blocked. With a number: saved. Untick: the number is cleared.
- [ ] RLS: sign in as a second parent in another browser. They see none of the first family. A REST call with their token for the first family's child id returns nothing, and inserting a consent for that child is refused.
- [ ] Sign out, then reload: signed out.
- [ ] Newsletter on the home page: a valid email shows "Thank you"; the same email again shows "Thank you" with no duplicate row.
- [ ] Open the browser console during all of the above: no email, phone number or child name appears.

## Website family account and Creator Studio v7 (Dec 23, 2026)
`008_website_accounts.sql` (applied): reading record (`reading_log`), My creations (`creations`, only an admin approves),
a PRIVATE `creations` bucket (`<family id>/<book id>/…`), one-time "Scan to Create" codes (`studio_links`, 10 minutes, used once),
birth year and month on the young author, age at upload, and minutes creating (`studio_time`).
Edge functions: `studio-link` (code -> sign-in on the phone, no email sent) and `delete-account` (deletes the family's files and login).

Joy clicks (Supabase > Authentication > URL Configuration): Site URL `https://tiny-star-website.web.app` (later `https://thetinystar.com`),
and Redirect URLs `https://tiny-star-website.web.app/**` and `https://thetinystar.com/**`.
