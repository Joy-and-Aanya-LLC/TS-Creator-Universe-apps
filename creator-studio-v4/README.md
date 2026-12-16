# Tiny Star Creator Studio app version 4

**Test link (version 4, in progress):**
https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v4/

Version 4 is a copy of version 3 that makes the animation book *more animated*: each character on a page can move on its own.

The app is in three steps (tabs at the bottom):
1. **Paper Book**: scan the pages, then Publish (and Save PDF).
2. **Audio Book**: read each page aloud, make the audiobook (one WAV file), save it or Publish it to Tiny Star.
3. **Animation**: choose moving characters, make the animation book, save it or share it. The same pass also makes a **50-second sample** (the first 47 seconds plus a 3-second "Watch the whole book!" card, voice fading out) for the Tiny Star YouTube channel; the full book is for the Tiny Star Creator Universe website. Publish sends both to Tiny Star; Share buttons share the sample. Books under 52 seconds have no separate sample.

**Opening and publishing (Dec 2026):**
- The app opens on the Tiny Star Creator Studio cover (`src/cover.jpg`); tap **Start** to go in.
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
`src/` has `lessons.js` (Lessons tab), `extra.js` (cover, WAIT/DONE screen), `cover.jpg`, `orig.html` (scanner base), `module.js` (Creator Studio v3 features), `motion.js` (v4 moving characters), `stages.js` (v4 three steps), `shim.html` (web bridge to Apps Script) and `build.py`.

```
cd creator-studio-v4/src && python3 build.py ../../docs/creator-studio-v4/index.html
```
