# Tiny Star Creator Studio app version 7

**Test link (version 7):**
https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v7/

Version 7 is a copy of version 6 (Dec 23, 2026) that works with the new Tiny Star website and the family account.
Version 6 itself is not changed.

**What is new in version 7:**
- **Two ways in.** The app opens with "My pages are ready" (skip the lessons, scan the book page by page with the Book Map, then publish) or "I don't know what to write yet" (Star Bunny's 8 lessons, as in v6).
- **No Adventure tab.** The bottom bar has 5 tabs: Lessons, Info, Paper Book, Audio Book, Animation.
- **A way out on every screen.** A round Back button (to the screen before; on the first screen, to the website) and a yellow house button back to the Tiny Star website.
- **The grown-up step asks less:** author name = first name + last-name initial, or a pen name; birth year and month. No age box, favourite colour, town, state, school or country. "I agree" stays.
- **Signed in from the website.** "Publish your book" on the website opens v7 with a one-time code (`?link=`, 10 minutes, used once; on a computer it is a QR for the grown-up's phone). The app signs in to the same family account, fills in the author from the account and does not ask for the grown-up's email again.
- **Saved to My creations.** "Publish my paper book" still sends the book to Tiny Star as before, and also saves the pages (web-size JPEGs) to the family's private folder and the book to My creations on the website, marked "Waiting for Tiny Star". Only Tiny Star can approve it.
- **Minutes creating.** While signed in, the minutes the app is in use (scanning, reading aloud, animating, lessons) go to the account for the profile page. Time drawing on paper at home can't be counted.
- **Website look:** Joy's "blue night" picture is the background (`blue-night.webp`).

Code: `src/patch_v7.py` (runs last in `build.py`) and `src/account.js`. Back end: `supabase/008_website_accounts.sql`, `supabase/functions/studio-link`, `supabase/functions/delete-account`.

Build: `cd creator-studio-v7/src && python3 build.py ../../docs/creator-studio-v7/index.html` (also copies `blue-night.webp`). The other files in `docs/creator-studio-v7/` (audio, bunny, lessons pictures, jsPDF) are the same as v6's.

---
Below: the version 6 notes this app started from.


**Test link (version 6):**
https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v6/

Version 6 is its own app, made Dec 16, 2026 for the Tiny Star 8-Lesson Creator Journey. It starts from version 4
(`creator-studio-v4`, which Joy calls V5) and keeps its step-by-step scanning, recording and animation.
Version 4 itself is not changed.

**What is new in version 6:**
- No cover screen. The app opens straight on **Lessons**.
- **Lessons** tab with Joy's 8 coloured Lesson buttons (Lesson 4 stays purple) and Star Bunny, on TheTinyStar.com pale yellow `#FFF2AC` with navy `#202F5A` text.
- Lesson 1: bunny Welcome, Story Map (on the child's own paper), then **Grown-up sign up**: the Info form is the parent's step and needs a tick on
  **"I agree. I'm this child's parent or guardian. My child may record their voice in this app, and Tiny Star may keep the pages and recordings to make this book."**
  The tick is saved with the book (`meta.pagree`: date and wording version `2026-12-16`).
- Lesson 8 ends with the author talk ("... Read my book!") and a portrait photo with Star Bunny, saved on this device only. No author video.
- Book ids use the browser's secure random numbers, and jsPDF is served from this folder (`jspdf.umd.min.js`, version 2.5.1 from npm) with an integrity hash, instead of from a CDN.
- The app asks the browser to keep its saved books (`navigator.storage.persist()`), which helps Safari not clear a half-finished book.
- Saving books to the child's account (so a book moves to a new phone) is not built yet: it needs Joy's Supabase project. See `supabase/006_book_drafts.sql` (not applied).

---
Below: the version 4 notes this app started from.


Version 4 is a copy of version 3 that makes the animation book *more animated*: each character on a page can move on its own.

The app is in three steps (tabs at the bottom):
1. **Paper Book**: scan the pages, then Publish (and Save PDF).
2. **Audio Book**: read each page aloud, make the audiobook (one WAV file), save it or Publish it to Tiny Star.
3. **Animation**: choose moving characters, make the animation book, save it or share it. The same pass also makes a **50-second sample** (the first 47 seconds plus a 3-second "Watch the whole book!" card, voice fading out) for the Tiny Star YouTube channel; the full book is for the Tiny Star Creator Universe website. Publish sends both to Tiny Star; Share buttons share the sample. Books under 52 seconds have no separate sample.

**Opening and publishing (Dec 2026):**
- (Version 6: the cover screen is removed.)
- The sign-up form asks for **My favorite color** from a list (no typing).
- While a book is being published, a big **WAIT! Don't leave yet!** screen covers the app (the phone screen stays on and the browser warns before closing). When everything is sent it changes to **DONE! Now you can leave.** If something did not send, it shows **Oops! Not finished yet** with a **Try again** button.

**Lessons (Dec 16, 2026):** the first tab, and the screen the app opens on. It follows the Tiny Star 8-Lesson Creator Journey with Joy's 8 coloured Lesson buttons and Star Bunny.
- Lesson 1: Welcome, Story Map (on paper: WHO, WHEN, WHERE, WHAT ARE THEY DOING?, PROBLEM, TRY 1-3), Sign up (opens Info, then comes back).
- Lessons 2-7: that lesson's pages (story pages 1-3, then dedication + 4-6, title page + 7-9, front cover + 10-12, About the Author + 13-15, back cover + 16-18), then Scan, Record, Animate. Ticks come from the book itself: pages scanned, pages read aloud, at least one moving character.
- Lesson 8: Review my book, Check audio & animation, Publish, Practice my author talk, and last a Photo with Star Bunny: the camera opens tall (portrait) with Star Bunny in the top corner and a dashed box showing where to hold the hand-drawn pages, the child poses with their pages, and Save puts the photo on this device only (share sheet or download). Nothing is uploaded. No author video.
- Book progress shows as 📖 x/23 (front cover, title page, dedication, 18 story pages, About the Author, back cover); the lesson goals are 0, 3, 7, 11, 15, 19, 23, 23.
- Lesson ticks are saved on the device with the book (`lessons`). Code: `src/lessons.js`, `src/lessons.css`, `src/lessons/` (buttons and bunny art), `src/patch_lessons.py`.

**Make characters move** (button on the book screen and in Read aloud):
1. On a page, the child draws a loop around a character with a finger.
2. The app lifts that character's lines and colours off the page and fills the paper behind it. Lines that run out of the loop in another colour (like the ground) stay on the page.
3. The child picks a move: Hop, Jump, Sway, Dance, Walk, Fly, Float, Shiver, Grow or Spin. It plays right away.
4. Up to 6 characters per page. They start one after another, so they don't all move at once.
5. The animation book video uses the same moves.

Everything runs on the phone: no AI, no server, $0 per book. The moves are saved on the device with the book (`mv:<page>`).

It saves to the same Drive folders and Publishing Log as versions 2 and 3 (same Apps Script link).

**Parent details and Book ID (Dec 4, 2026):**
- The Info form asks for the **parent email** (required), a **parent mobile** (optional) and a tick box to agree to **text messages** about the book.
- Each book gets a permanent **Book ID**. Every Publish sends the Book ID, the part (Paper book, Audiobook, Animation book) and the parent details to the Publishing Log, for the Tiny Star review page (`review-app/`).
- Code: `src/patch_review.py`.

**Frozen, do not change:**
- Version 2 (parents and students): `docs/creator-studio/`
- Version 3 (phone-size video + share): `docs/creator-studio-v3/`

## Build
`src/` has `lessons.js` (Lessons tab), `extra.js` (WAIT/DONE screen), `patch_v6.py` (version 6 changes), `jspdf.umd.min.js`, `orig.html` (scanner base), `module.js` (Creator Studio v3 features), `motion.js` (v4 moving characters), `stages.js` (v4 three steps), `shim.html` (web bridge to Apps Script) and `build.py`.

```
cd creator-studio-v7/src && python3 build.py ../../docs/creator-studio-v7/index.html
cp jspdf.umd.min.js ../../docs/creator-studio-v6/
```
