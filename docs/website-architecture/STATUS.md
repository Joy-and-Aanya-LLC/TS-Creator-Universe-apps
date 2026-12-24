# Status — Tiny Star Creator Universe (save point, Dec 24 2026)

Read this first in a new chat. Everything below is pushed to GitHub (repo Joy-and-Aanya-LLC/TS-Creator-Universe-apps).

## Branches (all pushed, none merged to main)
| Branch | Head | What it holds |
|---|---|---|
| claude/creator-studio-v9-entry | a77184f | Start shows Ready / Help (Help plays Prepare Your Pages video); Publish and Save PDF moved to their own Publish screen |
| claude/creator-studio-v9-scan | f3160a0 | Copy of the v9 entry app + colour band and page counter on each scan page (front cover yellow, title blue, dedication pink, story mint, author orange, back cover cream — no purple) |
| claude/website-architecture | ff18f58 | Architecture doc, six static creator pages (restyled to the site palette), copy/link-check script, review notes of team suggestions pages 11–50 |

## Done
- Website architecture v1 (site map, journeys, planned pages, data model): docs/website-architecture/ARCHITECTURE.md
- Six static pages in new-website-src/static (copied to docs/new-website): creator-start, help-video, my-creations, publish-book, publish-drawing, child-profile. Palette: deep blue base, pale yellow cards, gold and orange buttons.
- Team suggestions pages 11–50 read and noted: docs/website-architecture/SUGGESTIONS-PAGES-11-50.md
- Creator Studio V9: Ready/Help start, Publish split, scan colour band.

## Not done
- Scan example pages; remove Info and Adventure entries (V9 remainder)
- Connect works and publishing to the website Supabase account (needs Joy's OK for any migration; 008_artworks.sql is still a draft, not applied)
- Merge claude/creator-studio-v9-entry to main (needs Joy's OK) — until then Ready does not reach the scan page on the live site
- Homepage preview (claude.ai artifact): the "Create" button in the UFO points to /create; should point to creator-start.html (needs Joy's OK; the artifact is on claude.ai)
- Browser testing of every page (not possible from the sandbox; needs a real browser check)

## Open decisions for Joy
1. Merge the v9 entry branch to main now?
2. Change the homepage "Create" link to creator-start.html?
3. Show readers' comment counts on the public book page (document suggests yes, anonymous)?
4. Open collaboration first in the members-only community (document suggests yes, COPPA)?
5. Back cover colour: cream (used now) or another non-purple colour?

## Joy's standing rules (keep)
- Copy an app before changing it; leave the original untouched.
- Do not publish, share or send anything without explicit permission.
- No live tokens in chat or files. Do not apply SQL to the live project without permission.
- Check each screen before handing over; report only what is actually done.
- Save each finished block to GitHub and say where.

## Newest plan file (7 pages, uploaded Dec 24): "Tiny Star 平台最终改进方案"
- Three parts: Reader (free reading, Poki-style), Creator (public profile page, YouTube-style), Creator Studio (scan, record, animate, publish; web app that can sit on a phone home screen).
- One account and one database for website and tool. Phone first, desktop too.
- Parents do all management: permissions, publishing, sharing, earnings.
- Privacy first: no real names, photos, school, address or birth year public; no DMs or free comments.
- Ads and parent-account revenue share only after COPPA review (Stage 4).
- Stages: 0 fix mobile reading now; 1 (V9–V10) simplify Studio, home and guided steps, six-colour scan, installable web app; 2 (V11) one account, cloud saving, parent area, bookshelf; 3 (V12–V13) daily missions, stars, friends, fan mail, collaboration, Creator Match with parent approval; 4 ads, revenue, native apps (after COPPA).
- Stages 0 and 1 can run in parallel.

## Joy's decisions (Dec 24, by voice)
- Put the new Creator Studio on the official site: built app copied to docs/creator-studio-v9-entry/ (index.html + media/prepare-your-pages.mp4) on branch claude/official-site-entry; PR to main for Joy to merge. Ready/Help point there.
- "Create" button (homepage): goes to the login page first; creating needs sign-in.
- Collaboration (I Write You Draw, Take Turns, Creator Match) opens to the members-only community first (Joy confirmed).
- Invites: a child invites a friend. No parent approval on the inviting side. The friend's own parent signs the friend up to join the community. Once joined, the friend is a member. People outside the community cannot see or receive the invite (Joy confirmed).
- Interaction: children can only send preset encouraging sentences. No free text, no direct messages. Collaboration creation is the only other interaction (Joy confirmed).
- Moderation: the website keeps its own review permission over uploaded work, so the team can check and remove inappropriate content, e.g. anything posted by someone pretending to be a parent (Joy said this on the call). Any work can be taken down at any time, including when someone reports it (Joy said this on the call).
- Review before publishing: every uploaded work is reviewed before it goes public. An AI reviews first; if the AI sees a problem, it goes to human review (Joy confirmed).
- Review checks: the review specifically looks for sexual content, violent content, advertising, and works that include contact details. Doubtful cases go to human review (Joy approved on the call).
- Ads: advertising is Tiny Star's own revenue model. Tiny Star sells and places the ads itself. Outside advertisers cannot place ads on the site (Joy said this on the call). Review must also catch ads disguised as books or other works (Joy said this on the call).
- Scan tips (text only, no example pages): 1) lay the paper flat, parallel to the table, not tilted; 2) no shadows on the page. The scanner already crops and cleans the page (Joy said this on the call). Scan changes are not to be resubmitted for now.
- Back cover: no colour at all, it is the child's own original. Scan screen back-cover band is plain white (Joy confirmed).
- Reader comments/counts ARE shown on the public book page, anonymous, preset sentences only, to encourage children (Joy confirmed). Author sees them in their profile.
