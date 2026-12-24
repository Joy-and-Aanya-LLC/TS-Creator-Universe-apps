# Tiny Star Creator Universe — website architecture (draft v1)

Status: planning architecture. No existing page was changed. Pages listed as "planned" do not exist yet.

## 1. Layers

| Layer | What it is | Where it lives |
|---|---|---|
| Design pages | One `*.dc.html` per page, edited in the design tool | `new-website-src/design/` |
| Build | `build_site.py` maps each design page to a site file and rewrites links and images | `new-website-src/build_site.py` (PAGES map) |
| Published site | Plain HTML on GitHub Pages | `docs/new-website/` (generated, do not hand-edit) |
| Creator app | Creator Studio (book scan, audio, animation) | `docs/creator-studio-*`, and the v9 entry work on `claude/creator-studio-v9-entry` |
| Data | Supabase project (accounts, children, books, consent, storage) | `supabase/` migrations |

Rule: edit the design source, run the build, never edit generated pages.

## 2. Three audiences

1. **Reader / parent** — browses books, plans, parent account.
2. **Parent account holder** — signs up and logs in, manages children, consents, permissions.
3. **Creator (child, 6–10)** — publishes their own book or drawing through the Creator Studio app, reached from the website.

Design rule for children: few words, big image-led buttons, one job per screen.

## 3. Site map

### 3a. Existing pages (design source → site file)

| Group | Design page | Site file | Links out to |
|---|---|---|---|
| Home | Explore | index.html | About, Programs, Plans, Parent login/sign up, Creator Studio, author pages |
| Brand | About | about.html | Explore, Programs, Plans, Privacy |
| Programs | Programs | programs.html | Home Program, Online Program, School Program, Creator Studio |
| Programs | HomeProgram / HomeProgramRegister | home-program(.html, -register.html) | Programs, Plans |
| Programs | OnlineProgram / OnlineProgramRegister | online-program(…) | Programs, Plans |
| Programs | SchoolProgram / SchoolProgramRegister | school-program(…) | Programs, Plans |
| Creator | CreatorStudio | creator-studio.html | Creator Studio register |
| Creator | CreatorStudioRegister | creator-studio-register.html | Parent login/sign up |
| Plans | Plans / PlansRegister | plans.html, plans-register.html | Parent login/sign up |
| Authors | AuthorKiaan, AuthorVera, MeetYoungCreators | author-kiaan.html, author-vera.html, meet-young-creators.html | Explore |
| Account | ParentAccount (#login, #signup) | account.html | Parent permissions, privacy notice |
| Account | ParentPermissions | parent-permissions.html | Account |
| Legal | PrivacyPolicy, ParentsPrivacyNotice, PublishingAgreement | privacy-policy.html, parents-privacy-notice.html, publishing-agreement.html | Footer on all pages |

Not built as pages, only as design assets: Artboard-299c, BunnyRain (background art).

### 3b. Planned pages (static v1 built, source in new-website-src/static/)

Built as plain static pages by `new-website-src/copy_static.py` (copies to docs/new-website and checks links). Not yet wired to Supabase, not yet in the design tool, not browser-tested.

| Planned page | Purpose | Depends on |
|---|---|---|
| `my-creations.html` (parent + child) | Lists the child's books and drawings with status (static placeholder) | Supabase `books`, `artworks` |
| `creator-start.html` | Child's start screen: two big buttons, **Ready** and **Help** (built) | Ready points to `../creator-studio-v9/` on main, which does not yet have the v9 entry change (on branch) |
| `help-video.html` | Plays "Prepare Your Pages" video, then goes on to scanning (built) | `docs/creator-studio-v9/prepare-your-pages.mp4` |
| `publish-book.html` | Submit step for a 23+ page book (placeholder, asks a grown-up) | `books`, consent |
| `publish-drawing.html` | Submit step for a drawing (placeholder, asks a grown-up) | `artworks`, consent `publish_artwork` |
| `child-profile.html` | Child's public profile page (placeholder) | `artworks`, `books` |

### 3c. Navigation (planned)

- Global header: Explore · Programs · Plans · Creator Studio · Log in
- Creator Studio button on Explore and Programs opens `creator-start.html` (after parent login if the child has no account yet).
- Ready → Creator Studio app, scan screen. Help → video → Creator Studio app, scan screen.
- After scanning: Paper book → Audio book → Animation book (separate screens, already split in the app).
- Publish is its own screen in the app (done on the v9 branch); it returns the child to `my-creations.html`.

## 4. User journeys

### Creator: publish a book
1. Child opens `creator-start.html` (from the site).
2. Two big buttons: **Ready** (straight to scanning) or **Help** (video, then scanning).
3. Scan pages → Paper book → Audio book → Animation book (separate screens).
4. Publish screen → consent check → book saved to the child's account → `my-creations.html`.

### Parent: consent and login
1. Parent signs up / logs in (`account.html`).
2. Adds a child, reviews permissions, gives consent (`parent-permissions.html`).
3. Only consented items can appear on public pages.

## 5. Data model (Supabase)

Existing (from the repo's migrations): `families`, `children`, `books`, `book_formats`, `consents`, `sticker_awards`, `badge_progress`; storage buckets `portraits`, `covers`, `book-files`.

Draft, NOT applied to the live project: `supabase/008_artworks.sql` (artworks table, consent kind `publish_artwork`, RLS, private `artworks` bucket). Applying it needs Joy's permission.

Child data rules (from the team's standing rules): no real names, ages, schools, birth years, places, free-text comments or open messages on public pages; parental consent before saving child data; the child's own hand-drawn cover only.

## 6. Open items

- Decide hosting path for the Creator Studio app inside the site (the URL the Ready/Help buttons point to).
- Confirm the child login path (parent account first, then child profile).
- Apply or not apply `008_artworks.sql` (needs Joy's permission).
- Read the remaining pages (11–50) of the team's suggestions document before final screen design.
- Run every page in a real browser; the build check here is only syntax and link checks.

## 7. Next build steps (in order)

1. Move the six static pages into the design tool (optional; they work as they are).
2. Merge the v9 entry branch into main so Ready reaches the Ready/Help start, then re-check the links.
3. Connect my-creations and the publish pages to Supabase after Joy approves the migration.
4. Browser-test every page on the live site before calling it done.
