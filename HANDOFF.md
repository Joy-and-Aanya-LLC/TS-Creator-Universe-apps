# Handoff (Dec 25, 2026). Read this first in a new chat

Opening line for a new chat: "Read HANDOFF.md in Joy-and-Aanya-LLC/TS-Creator-Universe-apps on main, then continue."

## The path (Joy, Dec 25)
Log in (`docs/new-website/account.html`) -> the child's own page (`docs/new-website/my-page.html`: books read, reading time, made, creating time, My Creator Studio, My creations) ->
- **Publish my book (23+ pages)**: Maya's video plays with a big Skip button; Skip or the end of the video -> `docs/creator-studio-v9-ready/`, straight on scanning, one page at a time, one colour per page type. After the last page: look at the book, Publish, type the title -> saved to the account and shown in My creations.
- **Publish my drawing (1 page)**: `docs/creator-studio-draw/` (a copy of creator-studio-v5 joined to the account). Scan -> shown in My creations.
On the new homepage the account icon, Create and the corner avatar slide the child's panel in over the page (like Poki; the homepage never goes away): `index.html` opens `book.html#me-panel` in a frame. In this preview the panel's numbers come from the device, not the account, until the new homepage lives on the same site as the log-in.
The child can change two things on the panel and on `my-page.html`: the colour (yellow, pink, green, orange, sky blue) and the bunny (22; on `my-page.html` the bunny is saved to the account). Keep it this simple (Joy, Dec 25).
Nobody types the parent's details again: a one-time code from the website signs the app in (`TSAcct.studioUrl`, edge function `studio-link`).

## Which page is which
| Page | Where | Code |
|---|---|---|
| New homepage (Poki style). **Joy's main one.** Private preview, not the live site yet. The old `docs/new-website/index.html` is not to be used | https://claude.ai/artifact/KibHeNyLqUmtF9dpzHcLVr | `previews/homepage-dec25/` (page code only; images and music are only in the artifact) |
| Log in | https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/new-website/account.html | `docs/new-website/` |
| The child's page | https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/new-website/my-page.html | `docs/new-website/my-page.html`, `js/ts-account.js` |

## Colour rule for backgrounds (Joy, Dec 25)
- Website pages: bright, glossy warm yellow (#FFD23F with light highlights, never flat). Only the rectangle behind the open flipbook is starry blue.
- Reading page: a random page colour each time a book opens (yellow, pink, green, orange, lemon), never the same twice in a row.
- The Creator Studio app: starry blue.

## Tested
- Whole path in local Chrome, computer and phone size, with a pretend account: log in, video, 23 pages, title, publish, drawing, both in My creations.
- Not tested: a real log-in email, a real phone camera, saving to the real database.

## Open
- The parent's mobile is not asked. The database keeps a number only with a yes to text messages; Joy decides.
- Recording a voice asks a grown-up to tick once (the account's consent does not cover voice).
- Music: one track may not be used (Joy will say which).
- `new-website-src/` is older than `docs/new-website/`: do not rebuild over it.

## Joy's rules
- Call her Joy. Copy an app before changing it. Report only what was checked.
- Do not publish, share or send anything without her clear yes. Send nothing to Maya.
- Children use preset sentences only: no direct messages, no free text.
- Few words, big pictures. Colours: navy #16236B, yellow #F3D15D, orange. No purple.


## Three separate books (Joy, Dec 25, by voice)
- Order: scan the WHOLE book first (one day's work). The audiobook and the animated book are separate jobs for another day, each with its own button, never chained. After scanning, the Studio shows "Great work today! Next time, you can make:" with the two buttons.
- Flipping book and print book are the same book.
- `docs/new-website/my-page.html` shows "Working on now": cover plus three bars (Flipping book / Audiobook / Animated book, n of 23). Each bar opens that job: Studio with `?b=<book id | - | new>&to=book|audio|anim`. Tapping a book in My creations shows its bars.
- The bars are counted from the Studio's IndexedDB (`tinystar-scanner`) on the same device. A book scanned on another device shows only what the account knows. Pages, voices and moves are not synced between devices yet.
- Audiobook and animated book stay locked until every page is scanned. The animated bar counts pages with a moving character, and is full once the film is made.
- `docs/creator-studio-v9-ready/index.html` is now edited directly (no generator script).
- The private homepage preview's panel does not have this card yet.


## Publish -> Drive -> Claude on Website 2.0 (branch publish-fix-2027-01-01, NOT LIVE)
- Ported from `thetinystarnewwebsite`, branch `publish-to-claude-2026-12-30`, onto the Dec 31 site. The Dec 31 letters, buttons and backgrounds were kept.
- Publish: 1) cover and inside PDFs, information sheet and a log row go to Joy's Drive; 2) the book is saved to the child's page as submitted; 3) `book-submitted` is called. If Drive fails, nothing is marked submitted and the child gets Try again.
- Also here: the author's age counts the birth month; the review buttons stay in view; the town and school kept with the book are not overwritten.
- Needs, after Joy's yes: `supabase/009_book_review.sql` (first compare `admin_members()` with the live one), function `book-submitted`, secrets CLAUDE_FIRE_URL and CLAUDE_FIRE_TOKEN.
- Tested on a stand-in backend (the repo's SQL in a local Postgres) at 390 and 1288 px. Not tested: real email link, phone camera, real Drive, live database.
- Clean scan (Jan 1, 2027): keeps grey, pale and large colouring, paper pure white; a page is cleaned once only and Original prints as it is. Tested on 12 made-up photos, not yet on real phone photos. Books already made are not changed.
- Open: copyright page still has the old golden bunny, "2026" and an empty ISBN line; Send back has no note and sends no email.
