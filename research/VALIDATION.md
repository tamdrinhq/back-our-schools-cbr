# Validation report: v0.5 (7 Dec 2026, evening AEDT)

What changed: image cards and share pages for every school, the story scroll, the warmer palette and the census countdown. Data is unchanged.

## Breaking-change tests (headless Chrome, 1440 / 768 / 390 / 360px): PASS
- 0 JavaScript errors, 0 horizontal overflow at any width. The fold is unchanged from v0.4.
- All v0.4 checks re-run and passing: picker (mouse, keyboard, type-ahead, Escape), deep links, share (copy, message and fallback dialog), the two action cards, footer, fonts.
- **Story scroll:** scrolling to each step switches the picture: 1 "$1.2 billion" (S1), 2 the school's formula funding (S2), 3 the one-off top-up that ends (S2), 4 the 2027 change against an outline of 2026 spending (S1, S2, calc). Tested at 1440 and 390px. The mini map is skipped if map tiles can't load, leaving the caption and bar.
- **Countdown:** shows 56 days on 7 Dec 2026, counting to 1 February 2027, and hides after February.
- **Image cards:** 23 × 2 cards plus a site-wide card were built. Each school card's "Get the image" button points to a file that exists. Share pages have the right og:image and send people on to the school on the main page. The card figures come from the same data file as the site.

## Citations: PASS
- 47 source chips, 0 broken anchors, 0 uncited figures.

## Accessibility: PASS (axe-core 4)
- 0 violations, including colour contrast with the new palette. One issue was found and fixed: faded (inactive) story steps failed contrast, so steps now stay fully visible and the current step is outlined instead.

## Not yet checked
- The real map tiles, crest markers and story map in a browser on the maintainer's computer. The test machine can't reach map tiles or school websites.
- The site address on the cards is a placeholder until the GitHub repository exists.

---

# Validation report: v0.4 (7 Dec 2026, evening AEDT)

What changed in v0.4: school crests (map, picker, bars), a new accessible school picker, the share fix, the trimmed "What you can do" section, the footer fix, and self-hosted Fraunces + Inter. Figures and data are unchanged from v0.3, so section 1 of the v0.3 report below still applies.

## Breaking-change tests (headless Chrome, 1440 / 768 / 390 / 360px): PASS
- **No JavaScript errors** at any width. (Opening the file straight from disk logs harmless "CORS" notices for the font preloads. They don't happen on a web server such as GitHub Pages, and the fonts still load.)
- **No horizontal overflow** at any width. Key figures (KPIs, card facts, picker) were checked at 1440, 1280, 1100, 1024, 900, 768, 390 and 360px, and nothing is clipped. The KPI size was reduced slightly because Fraunces numerals are wider.
- **Above the fold:** headline, picker and map at 1440, 768 and 390px. At 360px the map starts just below the fold (same as v0.3).
- **School picker:**
  - mouse: opens, lists all 23 schools with crests; picking Palmerston updates the card, breakdown, bars and URL (#palmerston-primary) and switches on the Gungahlin layer
  - keyboard: Down opens, Home/Up/Down move, Enter picks, Escape closes and returns focus, typing "m" jumps to Majura
- **Deep links** (#school-id) still open that school.
- **Share this school:**
  - live site (http/https): opens the phone or Windows share sheet; if cancelled nothing else happens; if it fails it copies instead
  - opened from disk: copies the text and link and shows a message (no silent failure, which was the v0.3 bug)
  - copying blocked by the browser: a dialog shows the link, already selected, to copy by hand (tested by blocking the clipboard)
- **What you can do:** exactly two cards (Write to your local MLAs, Raise it at your P&C). The header "Take action" button still goes there. The removed share button and Minister letter are guarded in the code, so nothing breaks. The content is parked in TODO.md.
- **Footer:** "Made with ❤️ by" plus the Tamdrin logo (alt text "Tamdrin", 99 × 20px). "Tamdrin" now appears once. If the logo can't load, the word appears instead.
- **Fonts:** Fraunces (headings) and Inter (body) load from site/fonts/. No requests go to Google Fonts.
- **Crest fallback:** where crests can't load (as on the test machine, which can't reach school websites), each crest shows the school's initials instead of a broken image.

## Citations: PASS
- 44 source chips, 0 broken anchors, 0 uncited figures. There are fewer chips than in v0.3 because the trimmed actions section had 9.
- New source S31: school crests, from each school's website.

## Accessibility: PASS (axe-core 4)
- 0 violations. One was found and fixed during testing: the picker button's accessible name didn't start with its visible text (label-content-name-mismatch).

## School crests: 23 of 23 found
- Each crest was taken from the header logo on the school's official website and cropped to the crest. The crop boxes are in data/school-logos.json.
- Wide logos (Harrison, Ngunnawal, North Ainslie, O'Connor) include the school name, so they read smaller in the circle.
- **Still to do:** a live check that all 23 crests load and crop correctly on the real map in a browser.

---

# Validation report: v0.3 (7 Dec 2026, about 16:30 AEDT)

## 1. Figures vs official sources: PASS
- **Values:** 517 values re-captured live from S1 (2027 projected budgets) and S2 (2023 to 2026 budgets). This covers 23 schools: 11 in the inner north and 12 Gungahlin feeder schools. **0 mismatches** with `data/inner-north-schools.json`.
- **Internal sums:** base + equity + one-off (2026) and base + equity + exceptions (2027) equal the published totals for every school.
- **ACT-wide counts:** recomputed live across all 92 schools.
  - 42 cut, 18 cut by more than 5%, 5 cut by more than 10%.
  - These match the government's "18 schools over 5%" (S11) and ABC's "5 over 10%" (S12).
  - ABC reports "41 of 91" because it left out Evelyn Scott School. Its figure was pending, and the government revised it on 7 Dec.
- **Ranks:** all 23 ACT ranks re-checked live. Each school's rank matches the site.
- **Published examples:** our figures reproduce them exactly. Majura is −$1,230,524 (−13.4%) and Palmerston −$976,087 (−9.97%) (S13). Black Mountain is +$1,165,328 (S13).
- **Exceptions funding:** 13 schools are listed (S1), which matches the glossary.

## 2. Citations: PASS
- 53 source chips. Each one links to an existing entry under Sources (0 broken anchors).
- An automated scan for any text block with a $, a % or a number (other than dates) and no source chip found 0 uncited figures.

## 3. Links: PASS
- All 18 external links were checked and open. One button was renamed: the Assembly "Find a member" page lists MLAs by electorate but no contact details on that page, so the button now says "Find your MLAs".
- github.com/Tamdrin exists.

## 4. Map: PASS
- MapLibre GL 5.24.1 (bundled with the site, BSD licence) with OpenFreeMap "positron" vector tiles. It needs **no API key and no account**, and is free.
- Tested live in a browser on the maintainer's computer: tiles, labels and fonts load with 0 errors.
- If tiles or WebGL are unavailable (offline, or a blocked network), the page draws a simplified SVG map instead of a blank box.
- Attribution to OpenStreetMap and OpenFreeMap is shown on the map and in Sources.

## 5. Accessibility: PASS (axe-core 4, WCAG 2.x rules)
- 0 violations after fixes. Fixed during validation:
  - heading order (the school card title is now an h2)
  - bar button names (now match the visible text)
  - source-chip contrast (darker grey)
- Keyboard: the school picker is a native select. Bars are buttons. The map has a text alternative (the picker and table carry the same data).
- Colour is never the only signal: every change has a − or + sign and a word legend.

## 6. Layout and responsiveness: PASS
- No horizontal scroll at 1440, 768, 390 or 360px.
- Above the fold:
  - 1440×900: headline, school picker, 3 key figures, map and the chosen school's card.
  - 768 and 390: headline, picker and map.
  - 360×740: headline and picker. The map starts just below the fold.
- 0 JavaScript errors at any width.

## 7. Known limits and to-dos
- The figures are 2027 **projections**. Re-capture after final budgets (March to April 2027) and after the modelling release (15 Jan 2027).
- Previewing: open `site/index.html` from the folder (double-click), or publish to GitHub Pages. Opening the file from the chat attachment shows the page without its map and scripts.
- "Voices from our schools" is a placeholder until the Facebook post links arrive.
- Tamdrin logo: add `site/brand/tamdrin-logo.svg`.
- `site/vendor/leaflet/` is no longer used and can be deleted from the folder.

## v0.6 checks (7 Dec 2026)
- Screen widths 360, 390, 768 and 1440px: no JavaScript errors and no sideways overflow.
- axe-core on the page: 0 violations, after fixing the contrast of citations and past-year columns and a duplicate landmark. axe-core on the open image pop-up: 0 violations. Focus moves to Close, and Escape closes it.
- Citations: 48 links, none missing, no uncited figures.
- The picker, keyboard use, the Gungahlin toggle, sharing (with its copy fallback), the image pop-up (square and wide, download links) and the motion copy button all work.
- Share pages now carry twitter:image and favicons. Cards were rebuilt (47 images).
- Not checked: live map tiles and school crests in a real browser. They are hotlinked, and the container can't reach those servers.

## v0.7 full validation (7 Dec 2026)
**Facts.** S1 and S2 were re-read live in a browser.
- All 23 schools' 2027 figures (enrolments, total, base, equity, exceptions) match the site exactly.
- All 2023 to 2026 figures match, compared school by school with a checksum.
- ACT ranks were recomputed across all 92 schools, and all 23 match.
- The headline claims hold:
  - 4 of 11 inner north schools are cut, by a combined −$2,120,290.
  - Majura has the largest cut (−13.40%).
  - 3 of the 15 largest cuts are inner north schools.
  - 18 schools face cuts of more than 5%.
- News claims were checked against S11, S12, S13, S15, S19 and S26.

**Fixes to wording and sources:**
- "Majura largest cut" now cites S12 and our calculation, not S13, whose body contradicts its own lead.
- "May 2026 review" now cites the new S32. S11 gives no month.
- Step 3 no longer says the top-up ran "while a review ran" or that schools "go back to the formula". The new model is new.
- The breakdown note now attributes 7.3% to the 2026-27 Budget, as S1 does.
- The step 4 savings list now matches S13 ("may", "some schools").
- The headline says "are set to get less", because the 2027 figures are projections.
- The sources list shows S-numbers, so they match the citations; it used to show 1, 2, 3.
- S28 is removed because nothing cites it.

**Code:**
- Clicking the image pop-up's own padding closed it. Fixed, with a regression check.
- School links changed while the page is open (hash change) are now followed.
- The simplified map redraws when the window is resized.
- Dead letter and share-top code is removed and parked in TODO.md.
- Duplicate and superseded CSS is merged into one rule per component. Computed styles of every element were compared before and after at 3 widths. The only intended changes are the MLA list spacing and the last table row's border.
- Bars show short names, and on phones the name sits on its own line, so it isn't cut off.

**Site address:** `data/site-config.json` is now the single place for it. `tools/build-cards.js` writes it into the cards, the share pages and `index.html`.

**Automated checks:** the new `tools/qa.js` runs 33 checks and all pass:
- 4 widths
- axe-core on the page and on the open pop-up
- citations (48 links)
- picker by mouse and keyboard
- following the link
- share fallback
- image pop-up
- social tags, icons and share pages
- footer link

**Not checked here:** live map tiles and school crests in a real browser. Both are hotlinked, and this test machine can't reach those servers.
