# Tiny Star Creator Studio (version 2, frozen)

> Version 2 is frozen for parent testing. New work happens in **Tiny Star Creator Studio app version 3** (`creator-studio-v3/`, link: https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v3/).

**Live link for students (web version, records with the microphone):**
https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio/

**Google Apps Script link (backup; saves for the web version too):**
https://script.google.com/macros/s/AKfycbz-e5nYTUxwmUMlufNmFEyDCV3ONTisI2Y6hBP4RkLBG9g7x2wVrVkm75tHeO6QUfF9/exec
(Apps Script project "Tiny Star Creator Studio", deployment "Tiny Star Creator Studio v2", version 4 has the doPost API. Update it with Manage deployments, never New deployment, so this link and its QR code keep working.)

A copy of **Tiny Star Publishing** (the Tiny Star Book Scanner, version 1.0) with three new things:

- **Read aloud:** on the **Publish** tab, the student taps **Read aloud** and records each page in their own voice
  (one short recording per page; "Listen" and "Record again" on every page).
- **Animation book:** **Make my animation book** turns the scanned pages into a video on the phone:
  gentle zooms, page turns with a soft swoosh, the student's voice on each page, and a "The End" card.
  No AI and no server are used; it takes about as long as the book takes to read.
- **Audiobook:** the same step also makes an audio file of the student's voice.

Students can save it with **Save Animation Book to my device** on the Publish tab (iPhone/iPad: the share sheet, where they choose Save Video, Files and so on; computer: a Save As window to pick the folder), and the video and audiobook are sent
automatically to the same Drive folder as the scanner (Town › School › Author), with a row in the Publishing Log.
Students and parents only see "Sent to Tiny Star!" (no Drive folders or links).

## Files

| File | What it is |
|---|---|
| `app/Tiny Star Creator Studio - app.html` | The whole app (one page). Upload it to **administration sheets › Tiny Star Creator Studio app** in Drive, with exactly this name. |
| `apps-script/Code.gs` | Same as the scanner's Code.gs, except it loads `Tiny Star Creator Studio - app.html` (from the "Tiny Star Creator Studio app" folder) and its title is "Tiny Star Creator Studio". |

The scanner (TS-Scan-Submit-Save-app) is not changed and keeps its own link and QR code.

## One-time setup (signed in as drmeng4u@gmail.com)

1. Upload `app/Tiny Star Creator Studio - app.html` into **Tiny Star Scanner App - Saved PDF and Publishing Sheets › administration sheets › Tiny Star Creator Studio app**.
   (Keep **Tiny Star Publishing Log** and **Tiny Star Scanner - app.html** directly in "administration sheets": the apps look for them there.)
2. script.google.com › **New project**, name it **Tiny Star Creator Studio**.
3. Delete everything in `Code.gs`, paste in `apps-script/Code.gs`, click **Save**.
4. Choose `setupCheck` in the function menu, click **Run**, and allow the permissions.
5. **Deploy › New deployment › Web app**. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy**.
6. Copy the **Web app URL**: that is the Creator Studio link (make a new QR code for it).

## Notes

- Google's web app frame blocks the microphone (Permissions Policy; Google Issue Tracker 486623612 / 489159857).
  The app detects this and turns the red button into **record with the camera** on phones and tablets
  (the student films themselves reading; only the voice is kept, as a small WAV). On computers it becomes
  **choose a recording** (a voice memo or video). If the microphone is ever allowed, it records directly.
- Keep the screen on while the animation book is being made.
- Videos over 40 MB are not sent to Drive (the student can still save them to the device).

## Web version (records with the microphone)

Google's Apps Script frame blocks the microphone, and iPhones cannot record sound-only through a file picker.
So the same app is also published as a normal web page from `docs/creator-studio/index.html` (GitHub Pages),
where the microphone works and the student sees the page while recording.

- The web page saves to Drive by calling the Apps Script web app (`doPost` in `apps-script/Code.gs`,
  only these actions: tsStart, tsSaveFile, tsSavePiece, tsFinishFile, tsSaveSheet, tsLog).
- The address of the Apps Script web app is `window.TS_API` near the top of `docs/creator-studio/index.html`.
- Turn on GitHub Pages: repo Settings › Pages › Deploy from a branch › `main` / `/docs`.
- Books saved in one version (Google link or web page) are not visible in the other, because each web address
  keeps its own storage on the device. Students should use one link for a whole book.
