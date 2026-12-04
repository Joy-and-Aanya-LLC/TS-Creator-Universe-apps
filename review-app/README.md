# Tiny Star Review (private page for the Tiny Star team)

Where the team checks each new book before it goes on the website.

- Lists the books in the **Tiny Star Publishing Log** whose status is **New** (or all books).
- Shows the **paper book**, **audiobook** and **animation book** straight from Google Drive.
- **Approve**: every row of that book in the Publishing Log (All books tab and the school tab) changes to **Approved**, with the date and the reviewer.
- **Send back**: the rows change to **Sent back** with the note, and the parent gets an **email** and, if they agreed to texts, a **text message** with the note and the Creator Studio link.

The Creator Studio (version 4) now asks for the parent email, an optional mobile number and permission to text, and sends a **Book ID** with every publish, so the paper book, audiobook and animation book of one book are reviewed together. Older rows without a Book ID are grouped by author and title.

## One-time setup (signed in as drmeng4u@gmail.com)

1. **Update the Creator Studio script first** (project "Tiny Star Creator Studio"): paste the new `creator-studio/apps-script/Code.gs`, Save, then Deploy › Manage deployments › edit › New version (never New deployment, so the link stays the same). It adds the columns Book ID, Part, Parent email, Parent mobile, Text OK, Reviewed at, Reviewed by, Note to parent to the Publishing Log the next time a book is published.
2. script.google.com › **New project**, name it **Tiny Star Review**.
3. Project Settings › tick **Show "appsscript.json" manifest file**. Paste in `appsscript.json`, `Code.gs`, and a new HTML file named **Review** with `Review.html`. Save.
4. Project Settings › **Script properties** › add:
   | Property | Value |
   |---|---|
   | `REVIEWERS` | the reviewers' Google emails, separated by commas |
   | `LOG_ID` | the ID in the Publishing Log's web address (`.../spreadsheets/d/<ID>/edit`) |
   | `REPLY_TO` | the email parents should reply to |
   | `STUDIO_URL` | the Creator Studio link parents use |
   | `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` | only when text messages are set up (see below) |
   These stay in Google, never in GitHub.
5. Choose `setupCheck` › **Run** › allow the permissions. The log shows which settings are missing.
6. **Deploy › New deployment › Web app**: Execute as **User accessing the web app**, Who has access **Anyone with a Google account**. Copy the link and give it only to the review team.
7. Each reviewer needs **edit** access to the Publishing Log and **view** access to the "Tiny Star Scanner App - Saved PDF and Publishing Sheets" folder. The first time they open the page, Google asks them to allow it.

Emails are sent from the reviewer's own Google account with the name "Tiny Star" and the `REPLY_TO` address.

## Text messages (optional)

Texts go through Twilio. Before they work in the US: create a Twilio account, register the Tiny Star brand and campaign for **A2P 10DLC** (takes days to weeks), buy a number, then add the three Twilio properties. Until then the page sends email only and says "text messages are not set up yet". Texts are sent only when the parent ticked "Text me about this book" in the Creator Studio, and every text ends with "Reply STOP to stop texts."

## The website library (Approve puts the book on the website)

- **Approve** shares the book's reader PDF, audiobook and animation book as "anyone with the link can view" and adds one row to the **Tiny Star Website Library** sheet: title, first name + last initial, age, and those file IDs. **Send back** removes the row and makes the files private again.
- `setupCheck` creates that sheet next to the Publishing Log, shares it "anyone with the link can view", and prints its ID. Put the ID in `docs/new-website/library-config.js` (`sheetId`). Reviewers need edit access to that sheet too.
- The website page is `docs/new-website/library.html` ("Read" in the menu). With no `sheetId` it shows sample covers.
- Files play through Google Drive's viewer for now; animation videos move to Google Cloud Storage once the Google Cloud credits are confirmed.

## Next

- Approve also puts the book on the website: needs the Creator Studio to save web copies (page pictures, MP3, video on a video service) into Supabase with the same Book ID.
- Families who already gave Tiny Star their mobile number: import them into a contacts tab so older books can be texted too (only with their permission to text).
