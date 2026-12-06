# Tiny Star flipbooks

Self-hosted flipbooks for the Tiny Star website (no Heyzine).

- `site/` is the public part: viewer (`flipbook.html`, `assets/`), a demo shelf (`index.html`) and `books/<id>/` with `book.json`, `cover.webp` and `preview/page-01..12.webp` only.
- Full page sets (page 13 and on) are never in this repo or any public folder. They are kept privately and wait for log-in and payment (Supabase) before a paid reader can serve them.
- `tools/build_book.py` turns a print PDF into the preview set and the private full set.
- Folders use the 9-digit Tiny Star No. Books still waiting for a number use a short name until Joy confirms one.

Nothing here is live. Publishing to thetinystar.com or the website waits for Joy's yes.
