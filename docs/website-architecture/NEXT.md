# Next steps (short handoff)

Read STATUS.md for the full picture. This is only what to do next, in order.

## Start a new chat with
"Read docs/website-architecture/NEXT.md and STATUS.md on branch claude/website-architecture in Joy-and-Aanya-LLC/TS-Creator-Universe-apps, then continue."

## Do in order
1. Open pull requests (Joy merges, not Claude): claude/creator-studio-v9-entry, claude/creator-studio-v9-scan, claude/website-architecture.
2. Fix the static pages: move new-website-src/static/*.html into the design source flow (new-website-src/design/), or keep them as static source and state that clearly. Do not hand-edit docs/new-website.
3. Creator Studio V9 remainder, on a copy of creator-studio-v9-scan: add the example pages, remove the Info and Adventure entries. Check each screen at phone size before handing over.
4. Mobile reading fix (plan stage 0): reading mode full screen, pinch zoom, one logo at top, bottom buttons not overlapping.
5. PWA: manifest and icons so the Studio can go on a phone home screen.
6. Maya's work list (8 packages in the plan PDF): send it to her only after Joy says yes.

## Wait for Joy before doing
- Merging any branch to main.
- Any database change (008_artworks.sql is a draft, not applied).
- Changing the claude.ai homepage preview ("Create" button).
- Publishing, sharing or sending anything.

## Rules to keep
- Copy an app before changing it; leave V8 untouched.
- Back cover: no purple (cream is used). Colours: starlight blue, sunshine yellow, orange.
- Call her Joy. Report only what is actually done; say what was not browser-tested.

## Quick reference (added for a fresh chat)

- Opening line: "Read docs/website-architecture/NEXT.md and STATUS.md on branch claude/website-architecture in Joy-and-Aanya-LLC/TS-Creator-Universe-apps, then continue. First say in one sentence which item you are doing."
- Branches to attach: claude/website-architecture, claude/creator-studio-v9-entry, claude/creator-studio-v9-scan. Use add_repo before reading them.
- Colours: base #16236B, cards #FDF3DC, cream #FFFAF0, gold #F6C15A, orange #E0520A, links #1d3fae. No purple (bunny cape excepted). Back cover cream.
- Build checks: `python3 build.py` in creator-studio-v9-scan/src; `node --check` on the changed function; `python3 new-website-src/copy_static.py docs/new-website` must report no broken links.
- Browser testing is not possible from the sandbox. Say "not browser-tested" until Joy or a browser check confirms.
- Known issues: docs/new-website pages were written directly (should come from source); no PRs opened yet; Ready/Help not live until merge; 008_artworks.sql is a draft, not applied; single-page scan app not yet confirmed (candidate: docs/creator-studio-v5/).
- Decisions waiting for Joy: merge v9-entry to main; change homepage "Create" link; show reader comment counts publicly; open collaboration to members first; back cover colour.
