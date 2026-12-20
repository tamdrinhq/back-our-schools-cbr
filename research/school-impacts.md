# What each school has said about the 2027 cuts (research notes)

Searched 8 December 2026 for all 23 schools on the site. Sources tried:
- news: The Canberra Times, Region Canberra, ABC News, Canberra Daily
- the schools' own websites and newsletters (www.<school>.act.edu.au)
- P&C websites
- Legislative Assembly papers

Only items that a public source attributes to a named school go into `site/impacts.js`. Each item shows on that school's card with its source.

## Found
**Majura Primary** (shown on the card)
- LSAs 17 → 10 full-time in 2027, 7 in 2028. Fewer executive teacher and relief positions. English language (EAL/D) support at the minimum. One fewer front-office position. Kitchen Garden program has no 2027 funding. Source: Majura P&C guide (S39).
- Preschool LSAs moved to the main campus; casual LSAs no longer given shifts. Source: The Canberra Times, 23 Sep 2026 (S15).
- Corroborated 12 Dec 2026 by Region Canberra (news page): 10 LSAs in 2027 dropping to 7 in 2028 (leaving 2 for 29 mainstream classes), and two Kitchen Garden learning assistant positions losing funding.

## Nothing public found (8 Dec 2026)
Ainslie Primary, Turner School, Campbell High, Palmerston District Primary, Throsby, Harrison, Neville Bonner, Margaret Hendry, Ngunnawal, Shirley Smith High, and the schools getting more funding.

Most discussion seems to happen in closed P&C channels (Facebook groups, emails to families). Cards for cut schools without public reports say so, and point parents to the questions to ask their principal.

## Schools outside the site's area (not shown, for context)
- Mount Rogers Primary: 27 of 30 LSAs let go (The Canberra Times, S15).
- Macquarie Primary: 3 support assistants reported cut (The Canberra Times, 12 Dec 2026, news page).
- A college principal considered cutting a whole subject program (The Canberra Times, 17 Nov 2026; college not named).
- Kingsford Smith, Caroline Chisholm, Theodore: figures in The Canberra Times (leaked data, before publication).

## How to add a school
1. Find a public source that names the school: a P&C page, a newsletter, a news report or Hansard.
2. Add the source to the list in `site/index.html` (next free S number) and to `research/SOURCES.md`.
3. Add the items to `site/impacts.js` under the school's id, each with `src`.
4. Run `npm run qa`. It checks every chip has a source and every source is cited.
