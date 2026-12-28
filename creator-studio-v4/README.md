# Tiny Star Creator Studio app version 4

**Test link (version 4, in progress):**
https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v4/

Version 4 is a copy of version 3 that makes the animation book *more animated*: each character on a page can move on its own.

The app is in three steps (tabs at the bottom):
1. **Paper Book**: scan the pages, then Publish (and Save PDF).
2. **Audio Book**: read each page aloud, make the audiobook (one WAV file), save it or Publish it to Tiny Star.
3. **Animation**: choose moving characters, make the animation book, save it or share it. The same pass also makes a **50-second sample** (the first 47 seconds plus a 3-second "Watch the whole book!" card, voice fading out) for the Tiny Star YouTube channel; the full book is for the Tiny Star Creator Universe website. Publish sends both to Tiny Star; Share buttons share the sample. Books under 52 seconds have no separate sample.

**Opening and publishing (Dec 2026):**
- The app opens on the animated Tiny Star Creator Studio cover: a 4-second looping video (`src/cover.mp4`, copied to `docs/creator-studio-v4/cover.mp4` by the build). The bunny looks down at the empty starry sky, waves its magic wand, the children's books appear, it jumps for joy and the title appears. `src/cover.jpg` is the still shown while the video loads (and inside the Google Apps Script version). Tap **Start** to go in.
- The sign-up form asks for **My favorite color** from a list (no typing).
- While a book is being published, a big **WAIT! Don't leave yet!** screen covers the app (the phone screen stays on and the browser warns before closing). When everything is sent it changes to **DONE! Now you can leave.** If something did not send, it shows **Oops! Not finished yet** with a **Try again** button.

**Simpler app (Dec 27, 2026):** the Adventure tab is hidden, and the sign-up form no longer asks for town, state, school or country (`src/patch_dec27.py`, last step of the build). The Adventure page itself is kept in `docs/adventure/`. The version before this change is on the branch `backup/creator-studio-v4-before-dec27`.

**Three-item sign-up (Dec 28, 2026):** sign-up is a "Grown-up step" that asks only for the first name, the birth year and a parent's mobile number, with an "I agree" tick (`src/patch_dec28.py`, last step of the build). This replaces the sign-up described above and in "Parent details and Book ID" below. The book title is asked the first time a book is published, saved as a PDF or made into an audiobook or animation book, and can be changed with **Edit**. The parent email and the text-message tick are gone, so new rows in the Publishing Log have no email and "Text OK" is always No. New books go into `Other town / Other school / <first name> <6 letters of the Book ID>`, so two children with the same first name never share a folder. Books already on a device keep their details and their folder. The date of the "I agree" tick is kept on the device only. The version before this change is on the branch `backup/creator-studio-v4-before-dec28`.

**Back button (Dec 17, 2026):** every screen has a round **Back** button at the top left. It goes back to the screen you were on before (for example Animation → Audio Book → Paper Book). On the first screen it shows the cover again. Full-screen panels (scanner, Make characters move) keep their ✕ close button.

**Book map in 5 coloured parts (Dec 17, 2026):** the Paper Book map is split into 1 · Front pages (front cover, title, copyright, dedication) in light blue, 2 · Story pages in light orange, 3 · Extra pages in yellow, 4 · Author page in green and 5 · Back cover in aqua. The legend no longer shows "To scan".

**Draw-a-loop hint (Dec 17, 2026):** "👆 Draw a loop around a character" is a big yellow, gently glowing box on the Animation step and in Make characters move, so children notice it.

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
`src/` has `extra.js` (cover, WAIT/DONE screen), `cover.jpg`, `orig.html` (scanner base), `module.js` (Creator Studio v3 features), `motion.js` (v4 moving characters), `stages.js` (v4 three steps), `shim.html` (web bridge to Apps Script) and `build.py`.

```
cd creator-studio-v4/src && python3 build.py ../../docs/creator-studio-v4/index.html
```
