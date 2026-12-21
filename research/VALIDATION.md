# Validation record

The latest full check. Earlier reports are in the change history.

## 21 December 2026 (v1.10.1: audit and clean-up)

A full audit of everything built since v1.8, asked for after v1.10 went live. No budget figure, source or link changed; the petition count moved from 1,192 to 1,193 (read 21 December).

### What was checked
- **Computer against repository:** the repository on the computer matched `origin/main` (`178e441`, tree clean) and every tracked file but the icons and README screenshots matched the working copy byte for byte. A sample of 28 live files (all main pages, scripts, CSVs, sitemap, robots, three school pages, two share pages) matched the local files by SHA-256 when fetched in a browser.
- **Publishing:** GitHub Actions run #10 passed with the new `check` job (2 min 38 s); the live site serves v1.10; the live 404 page returns status 404 with four links; layout shift on the live main page is 0.
- **Generated pages:** the news, funding, petition, school-page and sitemap generators reproduce `site/` and `data/` byte for byte.
- **Lighthouse (mobile, local server):** main page 99 / 100 / 96 / 100 (shift 0, largest paint 1.8 s); funding, news, petition and two school pages 100 / 100 / 96 / 100, shift 0. The one best-practices miss is the console error from school crests that the test machine could not fetch.
- **HTML validation:** only the six places filled in by script on the main page (see v1.10); every other page, including all 23 school pages and 23 share pages, is clean.
- **Dead code:** style coverage at 1440, 900 and 390 px across seven pages, plus a search for unused functions, custom properties and class names. One rule was unused and is removed; the rest are hover, focus, print, no-script and 404 states. No stray files.
- **Wording:** no "money" or noun "funds" on any page, no hyphen standing in for a minus sign, no arrows or middle dots outside sentences and axis labels.
- **Sources and news:** the ACT Government school budgets page still reads "Last updated 7 December 2026" with Majura at 748 enrolments and $7,955,895; ACT Parents' School Funding Explorer loads; a search for new coverage found nothing missing from `data/news.csv`.
- **Petition:** the petition page shows 1,193 signatures, posted 14 December, closing 28 January 2027.
- **Looked at in a browser, phone and desktop widths:** main page, funding page, news, petition and a school page.

### Defects found and fixed
- **Funding page, "Seen from the top":** the dashed standard line ran through the Australian Government's label on wide screens, and on phones the key lost its swatch. The label inside the bar is gone, the key shows at every width, and its two entries each stay on one line.
- **Funding page, dot chart:** the axis low label used a hyphen; it now uses the same minus sign as the rest of the site.
- **Petition count on the funding page:** its source list still said 1,192 while the other pages said 1,193. `npm run petition` now rebuilds the funding page too, so one command updates all four places.
- **Throsby School crest:** its website dropped the header logo, so the crest address failed to load. The entry is removed and the school shows initials like the others.
- **Licence note:** `LICENSE-CONTENT.md` said the school map is drawn from the GeoJSON file; it is drawn from `site/data.js`, which uses the same OpenStreetMap locations. Wording corrected.
- **README, TODO and sources:** emoji and middle dots removed from the README table; petition update steps, the crest note and the sitemap note in TODO brought up to date; `research/SOURCES.md` records 1,193 and the Throsby check.
- **One unused style rule removed.**

### Checks added
- `npm run qa` is now 188 checks, all passing. New: every page that lists source S43 gives the same count as `data/site-config.json`. The funding page width check now also fails if any text in the stacked bar is crossed by the standard line or the bar's key splits. Each was tried against the fault it guards (a stale count; the label put back) and failed, then passed once the page was regenerated.

### What to know
- The 23 school pages have titles of 62 to 84 characters once the site name is added, so a search engine will cut the end. The school's name and percentage come first, so the cut falls on the site name. Left as it is because the share pages carry the same wording.
- Not tested: real phones, printers, Safari, Firefox. External source and news links were read earlier on 21 December, not each one again. Card images in `site/cards` were not regenerated.
- School crests are loaded from each school's own website, so a visit to a school page also contacts that website.
- The straight apostrophes in page text are a pre-existing choice and were left alone.

## 21 December 2026 (v1.10: school pages, petition page, tables, publishing gate)

Built from the research backlog ideas 1, 2, 3, 5, 6, 7, 8, 9 and 15. No budget figure or source changed; the petition count stays at 1,192 (read 21 December).

### Measured after the change
- **Layout shift (Lighthouse mobile, local server):** main page 0 (was 0.58), performance 100 (was 78), accessibility 100, best practices 96, search 100. Petition page and a school page: 100 / 100 / 96 / 100, shift 0. In a browser with the scripts slowed, the shift is 0 on phones and 0.01 to 0.03 at desktop widths (was 0.2 to 0.7). The cause was the school card and note being filled in by script; `styles.css` now keeps room for them, matched to Majura Primary's card at the widths where the text wraps, and `app.js` lifts it once the page is ready.
- **Checks:** `npm run qa` 187 passed (was 155). New checks: the petition page and its count agreeing with the main page and `data/site-config.json`; for all 23 school pages, the same headline figures and funding-standard line as the card, a QR code, no sideways scrolling and one printed A4 sheet (measured as the layout at 186 mm wide, in print styles, must fit within 273 mm); the main page without scripts listing 23 school links; every chart having a table and a CSV whose rows agree with the data files (92 schools, 42 fall, 50 rise, totals); the sitemap, `robots.txt`, `404.html` and publishing workflow; and the room kept for the card at fourteen widths. Three deliberate mistakes (a wrong school figure, a missing sitemap line, a wrong reserved height) were each caught, then undone.
- **Printing:** all 23 school pages print on one A4 sheet (Chrome, `pdfinfo`).
- **HTML validation:** only the places filled in by script (an empty button and heading and two images without `src` until the script runs) on the main page; the funding, news, petition, 404 and school pages are clean.
- **Reading level:** sentences of 25 words or more on the funding page went from nine to two (a source title and a method note full of dollar figures).

### What to know
- `robots.txt` is read by search engines only at the root of a web address (`tamdrinhq.github.io/robots.txt`), which this repository can't serve. The file is correct for a custom domain; for now give `sitemap.xml` to Google Search Console and Bing Webmaster Tools.
- School pages are indexable (each is its own canonical page). To keep them out of search results, pass `robots: 'noindex'` in `tools/build-schools.js` and take them out of `tools/build-sitefiles.js`.
- The publishing workflow now stops if a check fails; it ran on GitHub on 21 December (run #10) with the check passing. `package-lock.json` is committed so `npm ci` works there.
- Not covered: the GitHub Actions run itself, real phones and printers, the live school crests, Safari and Firefox.

## 21 December 2026 (v1.9: picture-first pass, plainer navigation, story order)

Prompted by feedback that the pages were dense, wordy and hard for non-technical parents to move around. No figure, source or link changed; this pass changed words, order and structure only.

### Audit before the change (v1.8, measured in a browser at 1280px)
- Main page: 3,091 words including folded text, 123 source chips, 10,272px tall (about 11 screens); the petition panel alone was 444 words and 32 chips.
- Funding page: 1,840 words plus a 357-word sources footer, 81 chips, 8,194px tall.
- Jargon in the flow: "SRS" seven times, "Schooling Resource Standard", "Controlled Recurrent", "exceptions funding", "loadings", "depreciation", "equity", "base amount" nine to eleven times.
- Navigation labels were "Every school, SRS, For students, What you can do, How funding works, News": two were technical and the story's first question ("what does this mean for my child?") came after the comparison tables.

### What changed
- Navigation is five plain labels in story order; page tabs are "Your school", "Where funding goes", "In the news".
- Order: your school, what it means for students, every school, why your school's budget changes, how it compares with the national standard, what you can do, timeline, numbers, sources.
- Funding page renamed "Where the funding goes". Each chapter is a heading, one line, a picture and a closed "Details and sources"; chips for a picture sit in one quiet line there. Method and the full source list are one closed box at the foot.
- Petition panel, its four asks and five next steps cut to a few words each; the standard's caveats, "All the numbers" table and the sources lead folded or shortened.
- Kept in view where a picture could be misread: "This compares budgets with the base amount only. It doesn't show that any student is funded below the standard."

### After the change
- Main page: 2,902 words including folded text, 119 chips, 9,176px; about 1,370 words are visible without opening anything.
- Funding page: 1,767 words including the folded details and the source list, 19 chips (down from 81), 7,190px; about 780 words visible without opening anything.
- `npm run qa`: 153 checks passed (petition and funding-page checks adjusted for the new wording and the per-chapter source lines; the check that every listed source is cited caught S28 after trimming, and it is cited again on the "presented to the Assembly" step).
- Screenshots reviewed at 390px, 768px and 1280px for the main, funding and news pages; no sideways scrolling, headers fit on one line (or two rows of tabs below 1041px).

### Full validation run (21 December, afternoon)
- **Petition re-read in the built-in browser:** 1,192 signatures (was 1,186 that morning); the bar, label and S43 now say 1,192. Posted 14/12/2026, closes 28/1/2027, sponsor Elizabeth Lee: unchanged.
- **Petition wording corrected against the petition text:** ask 2 is "refer the funding modelling to an Assembly committee or the Auditor-General for review, with findings published" (the shortened v1.8/v1.9 line said "independently reviewed and published", which blurred the committee option and made it sound as if the modelling itself was to be published); ask 4 is a referral of the risk assessments for independent review.
- **Live site:** https://tamdrinhq.github.io/back-our-schools-cbr/ is serving the latest version (new navigation, "Where funding goes", the Cloudflare footer note).
- **Checks:** `npm run qa` 155 passed; `funding.html` and `news.html` regenerate byte for byte; 392 local links and anchors on the three pages resolve; HTML validation finds only the places filled in by script (empty button, heading and image `src` until the script runs).
- **Lighthouse (mobile, local server):** funding and news pages 100 / 100 / 96 / 100 (performance, accessibility, best practices, search). Main page: accessibility 100, search 100, best practices 96, performance 78 because of layout shift (0.58; under 0.1 is good) as the script fills in the school note and card.
- **Gaps found:** no no-script message on the main page (empty picker and map); no `robots.txt`, `sitemap.xml` or 404 page; school crests are loaded from 23 school websites; README screenshots still show the v1.4 navigation.
- **Re-read the same afternoon:** the school budgets page (S1) was last updated 7 December and still carries no staffing numbers; the 2027 Assembly sitting dates are still not published (S49). ACT Parents' School Funding Explorer (2023 to 2027, similar-school comparison, checked by them on 26 November) was found and read; it is not yet linked from this site.
- **Reading level of the visible text (Flesch-Kincaid):** main page grade 4.8, funding page grade 4.5; nine sentences of 25 words or more, all on the funding page.
- **Already in place, checked:** canonical link and social preview tags on all three pages; share pages have a visible link and a meta refresh; crest images send no referrer.
- **Recommendations:** see `research/DESIGN-RESEARCH.md` for the scored backlog.

### Visit counting (added later the same day)
- Cloudflare Web Analytics snippet (token supplied by the maintainer) on the main, funding and news pages; share pages redirect at once and don't carry it. A footer line says visits are counted without cookies.
- `npm run qa` now also checks: the snippet appears once on each page with one shared token and the footer note; the site itself sets no cookies and writes no local or session storage; and every page the test run opens drops requests to the counter, so tests don't add visits. 155 checks passed.
- Not verified here: that data reaches the Cloudflare dashboard. The cloud workspace can't reach the counter, so check the dashboard after the site is pushed, and confirm Cloudflare accepts the `tamdrinhq.github.io` hostname for the site.

### Not done
- The petition and actions band is still the heaviest block on the main page (about 370 words). Moving the petition to its own page is an option if it stays dense.
- The Canberra Times links still can't be read by the tools used here; open a few by hand.
- The push to GitHub is still the maintainer's to run.

## 21 December 2026 (v1.8: funding page, petition milestones, news filters)

### Checked against live pages
- **S43 (petition):** read in the built-in browser: **1,186 signatures**, posted 14/12/2026, closes 28/1/2027, sponsor Elizabeth Lee.
- **S1:** re-read (last updated 7 Dec 2026): $1.2 billion, 7.3% higher, ACT more than 90% of the standard, Commonwealth 22.5% in 2026 and 2027, exceptions $7,000,660 to 13 schools.
- **S2 (2026 table):** all 92 rows transcribed into `data/act-2026-school-budgets.csv`; the sums ($695,917,247 projected actual, $721,667,267 total budget, 49,837 enrolments) match the page. The 42 falling schools add to $15,348,588, which is the petition's $15.3 million.
- **S46 (Budget Statement F):** Table 13 read; the four outputs add to the total cost and to the payment.
- **S47, S48, S49 (petition process, sitting calendar):** read; 2027 sitting dates were not yet published.
- **News page:** 31 of 53 links re-read (every non-Canberra Times story): headlines and dates match. The 22 Canberra Times links can't be opened by the tools used and were not re-read.

### Automated checks
`npm run qa`: **All checks passed** (153), now including the petition milestone bar and its dated steps on three dates, the funding page (figures recomputed from the data files, citations, chapters, accessibility, layout at eight widths, dots not touching, labels not clipped), the teaser on the main page, the news filters at desktop and phone width and with JavaScript off, and the design rules (no all-caps, no arrows on links, no middle dots).

### Faults found and fixed while building
- First join of the 2026 and 2027 tables by row order gave nonsense; now joined by school name with six aliases, and the build stops if anything fails to match.
- Money shown as "$1406.9 million"; now uses thousands separators.
- One school (+90.3%) stretched the comparison scale to +100%; the scale is capped at +20% and that school is drawn at the edge with a note.
- Labels clipped or overlapping on phones (the standard's bar, the $1.2 billion bar, crowded dots); fixed and covered by checks.
- The coverage chart scrolls sideways on phones and wasn't reachable by keyboard; it can now be focused.

### Not covered
Real phones, Safari and Firefox, printing, and the Canberra Times links.

## 21 December 2026 (code and documentation audit)

### Bugs and defects found and fixed
- **Mobile/tablet per-student axis misaligned (`site/styles.css`):** below `900px`, `.per-axis .ax` spanned three grid columns while `.prow .ptrack` sat in column 2, stretching the scale more than double the track width. Fixed grid areas to align exactly across `360px`, `390px`, `768px` and `1280px` (`0px` drift), and hid the middle tick label below `600px` so `$0` and `$24,000` never collide.
- **Print layout hidden card & white-on-white text (`site/styles.css`):** `@media print` hid the picker wrapper (which holds `#card` on narrow screens) and left light text on stripped dark backgrounds (`.sum-base`, `.srs-mini`, buttons). Updated `@media print` to keep `#card` visible, hide UI-only controls, and switch `.sum-base` to dark ink text with a border. Verified `0` light-on-white visible elements at `1200px` and `700px`.
- **O'Connor Cooperative School year range (`data/build_data.py`, `data/inner-north-schools.json`, `data/inner-north-schools.geojson`, `site/data.js`, `site/app.js`):** mislabelled `"Primary (K–6)"` instead of `"Early childhood (P–2)"`. Corrected across all data files and updated `site/app.js` to display `K–2 student` in the SRS comparison.
- **Client-side edge cases (`site/app.js`):** guarded `e.target.parentNode` in the crest `load` listener, stripped `?query` strings (`?fbclid=`, `?utm_*`) when building share URLs, set exact intrinsic dimensions for wide cards (`1200×630` instead of `1080×567`), and checked `res.ok` plus included `-${imgShape}` in the shared PNG filename in `imgShare`.
- **Node & Python build/QA scripts:**
  - `tools/csv.js`: normalized UTF-8 BOM and CRLF/CR line endings.
  - `tools/build-cards.js`: fixed error message (`npm run cards --`) and synced `#footRepoLink` alongside `#repoLink`.
  - `tools/build-news.js`: guarded `cut()` against missing markers, escaped `config.newsChecked`, added canonical/OG/Twitter tags and font preloads, and sourced the GitHub Issues URL from `config.repoUrl`.
  - `tools/qa.js`: expanded year regex to `20(2[3-8])`, fixed hardcoded `2026` in the petition date check (`202[67]`) so checks won't fail on 1 Jan 2027, and added regression checks for `#footRepoLink`, `rel="noopener"` on all external links, `news.html` repo links, and per-student axis alignment at `1440px` and `390px`.
  - `data/build_data.py` & `data/add_per_student_rank.py`: switched to `with open(..., encoding='utf-8')` context managers (prevents Windows `cp1252` corruption of en-dashes) and fixed `add_per_student_rank.py` to refresh existing CSV rank values on re-runs instead of skipping when the column already exists.
- **HTML & documentation:**
  - `site/index.html`: updated `licence-note` to include census data (`S1, S2, S42`), added `rel="noopener"` to all 28 source links, and added `id="footRepoLink"` on the footer GitHub link.
  - `data/site-config.json`, `README.md`, `DESIGN.md`, `data/METHODOLOGY.md`, `research/SOURCES.md`, `TODO.md`, and `research/school-impacts.md`: removed stale `NODE_PATH` instructions, documented `impacts.js` / `site/data/` / `S42` census credit / countdown `"passed N signatures"` update, added `v1.7` changelog entry, clarified O'Connor Cooperative (P–2) and Majura's ~650 K–6 mainstream cohort vs 748 total enrolment, added historical update notes on 8 Dec entries in `SOURCES.md`, and recorded Macquarie Primary (3 support assistants, CT 12 Dec) outside the site's area.

### Verification
- `node tools/build-news.js`: wrote `site/news.html` with `53` stories.
- `node tools/qa.js`: **All checks passed** (exit code `0`), including all new regression checks.
- Targeted Puppeteer check: `tools/csv.js` CRLF+BOM parsing passed; per-student axis aligned with `0px` drift at `360/390/768/1280px`; print mode at `1200px` and `700px` showed `#card` (`560px`/`696px` tall) with `0` light-on-white elements; `#oconnor-cooperative` displayed `Early childhood (P–2)` and `K–2 student`.

## 20 December 2026 (deep citation audit, petition count and news)

### Checked against live pages
- **S43 (petition):** read in the built-in browser. **1,177 signatures** (up from 882 on 17 December), posted 14/12/2026, closes 28/1/2027, sponsor Elizabeth Lee, ACT residents; the four requests match the site.
- **S1 (projected 2027 budgets):** `Last updated: 7 December 2026`. Still 93 rows (92 schools with figures totaling `$699,553,315`, plus Whitlam as N/A/TBC); `$8 million` exceptions fund with `$7,000,660` allocated across 13 schools. Spot-checked Majura Primary, Ainslie Primary, Turner School, Campbell High and Black Mountain School — every column matches. Confirmed that `$25m`/`$25.5m`, `$7m` ATSI, and `$11.2m` specialist school figures do **not** appear on S1 (they appear in S14).
- **S2 (past school budgets):** `Last updated: 26 November 2026`. Unchanged; 92 schools' 2026 projected actual total is `$695,917,247` and 2026 total budget is `$721,667,267`.
- **S41 (funding standard):** `Last modified 14 December 2026`. Base amounts `$14,973` (primary) and `$18,816` (secondary), disability loading range `$6,209`–`$46,716`, six loadings, size thresholds ≤300 primary / ≤700 secondary, and 3.5% indexation still an estimate (final expected August 2027).
- **Other official and reference citations:** verified HTTP 200 for `S3`, `S42`, `S20`, `S25`–`S28`, `S30`, `S33`, `S34` (all five Kurrajong MLAs and email addresses match), `S40`, `S44`, `S11`–`S15`, `S17`, `S23`, `S32`, and `S45`. `S39` (Majura P&C 2027 budget guide) was located publicly via Majura P&C's linktree (`lnk.bio/MajuraPandC`) and matches all 6 Majura items; key staffing figures (17 → 10 → 7 LSAs, Kitchen Garden) are corroborated by Region Canberra's 12 December article.
- **News links:** verified HTTP 200 for all 16 newly added stories, the replaced 17 November `cmtedd.act.gov.au` release, and 14 previously unchecked older stories across Canberra Daily, CityNews and Region Canberra. **53 stories** now in `data/news.csv` / `site/news.html`.

### Faults found and fixed
1. **Broken citation `S19` (Wisevoter):** returned HTTP 410 Gone ("Story removed"). Replaced with Region Canberra's 4 December 2026 report (*From 43 schools to 13: ACT Government ordered to reveal how school funding decisions were made*) in `site/index.html` and `research/SOURCES.md`, and removed Wisevoter from `data/news.csv`.
2. **Broken citation `S38` (archived SRA factsheet PDF):** returned HTTP 404. Replaced with the ACT Government's live *Students with disability* (Adjustments-Based Resourcing Model) page (`last updated 11 Dec 2026`) for disability funding, and added `S45` (official 26 November 2026 media release, *ACT public schools budget update*) for the March/April 2027 final budget publication timeline.
3. **Misattributed / rounded `$25 million` disability figure:** did not appear on `S1`. Updated in `site/index.html` to `$25.5 million` allocated for 2027 and cited to `S14` (Region Canberra, 17 Nov 2026), where it is reported verbatim; cleaned up `S1` and `S14` descriptions in `research/SOURCES.md`.
4. **Mirage News aggregator reprint (17 Nov):** replaced in `data/news.csv` with the primary official ACT Government statement on `cmtedd.act.gov.au` (`ACT public schools statement`).
5. **Headlines & dates for `S17` and `S23`:** updated in `site/index.html` and `research/SOURCES.md` with the verified visible H1 titles and `24 Sep 2026` dates.
6. **Petition count & countdown:** updated from `882` (17 December) to **`1,177`** (20 December) and countdown floor from `800` to `1,100`.
7. **Small documentation clarifications:** updated `#M` to show the teacher growth calculation `(4,009 − 3,968) ÷ 3,968 = +1% (S3)`, clarified `data/METHODOLOGY.md` (`17 of the 22 compared schools` / `7 of 10 compared in the inner north`, March/April 2027 final budgets citing `S45`), and updated `TODO.md`.

### Mathematical verification
Verified programmatically across `data/act-2027-all-schools.csv`, `data/inner-north-schools.json`, and `data/act-2026-census-by-level.csv`:
- All 92 ACT schools in the 2027 table sum to **`$699,553,315`**; top 4 per student are specialist schools (Black Mountain #1 at `$97,781`); bottom 3 are Majura (#90, `$10,636`), Narrabundah College (#91, `$10,623`), Garran Primary (#92, `$10,510`).
- All 23 schools on the site: 2023–2027 component sums match totals; all change dollars, percentages, per-student figures, and 2026 vs 2027 enrolment checks pass with **zero mismatches**.
- Inner north KPIs: 4 of 11 cut totaling **`−$2,120,290`** (`−$2.12m`); Majura #1 cut (`−13.40%` / `−$1,230,524`); 3 of 15 largest ACT reductions (Majura #1, Ainslie #9, Turner #15).
- SRS comparison: all 23 K–12 census rows match S1 enrolments; 7 of 10 compared inner north schools below base (including 3 of 4 with less funding); 17 of 22 compared overall below base (Black Mountain specialist school excluded).
- `data/inner-north-school-budgets.csv` matches `site/data/inner-north-school-budgets.csv`.

### Automated checks
- `node tools/build-news.js`: wrote `site/news.html` with **53 stories** and footer `Links checked 20 December 2026.`
- `node tools/qa.js`: **All checks passed** (exit code 0), including 118 citation links pointing to listed sources, every figure cited, every listed source cited, petition date/source/floor checks, zero `"money"` or noun `"funds"` violations, `news.html` matching `data/news.csv`, zero sideways scrolling at 360/390/768/1440px (including `1,177` in `.pet-count`), and zero axe-core accessibility violations across `index.html` and `news.html`.

## 17 December 2026 (petition count and news)

### Checked against live pages
- **S43 (petition):** read in the built-in browser. 882 signatures, posted 14/12/2026, closes 28/1/2027, sponsor Elizabeth Lee, ACT residents; the four requests match the site. The 500-signature wording follows S28 (terms go to the committee at 500 or more; the minister replies within three months).
- **S44 and the news rows:** headline, outlet and date read from each page: Canberra Daily and 2CC (15 Dec), CityNews (15 Dec Canberra time; its metadata says 14 Dec 23:02 UTC), Region Canberra (12 Dec and 10 Dec), ACT Government media release (26 Nov). 38 stories now. No Canberra Times or ABC story after 14 Dec turned up.
- **S1 and S2:** S1's page says "Last updated: 7 December 2026", so it predates the 14 December check. S2 (last updated 26 November): Majura, Lyneham Primary, Turner and Ainslie Primary match `data/inner-north-school-budgets.csv` for 2023 to 2026 in every column. This was a spot check, not a full re-check, so the footer still says budget figures were checked on 14 December.

### Changed
- A signature count with its date and source in the petition panel; "passed 800 signatures" in the countdown; the committee sentence now says it "has passed 500 signatures"; the petition is "backed by" two more MLAs (S44).
- The news page footer date is read from `data/site-config.json` instead of being typed into `tools/build-news.js`.

### Automated checks
`npm run qa` passed, with one new check: the count has a date and a source, and no "passed N signatures" wording claims more than the count shows. A fault found by looking at the phone layout: the count's number overlapped its caption at 390px. Fixed (the number no longer shrinks). No sideways scrolling at 390, 768 and 1280px on the main page or the news page.

### Not covered
Not re-checked: S11 to S17, S23, S32, S38 to S40 (last checked 8 December). Real phones, Safari and Firefox, and the live school crests.

### Second pass, same day (after the commit)
- **Committed files match the tested files:** the 65 non-image files tracked in the repository have the same combined checksum on the computer's committed copy and in the tested copy. Images differ only by the metadata the file bridge adds, and no image changed.
- **Live pages re-read:** the petition (still 882, closing 28 January 2027) and all five new story pages (headline and date as listed). The ACT Government media release was read the first time only.
- **Layout:** the signature count and its caption don't overlap or leave the panel at 320, 360, 390, 601, 768, 900, 1040, 1280 and 1920px, with no sideways scrolling.
- **Docs fixed:** S44 moved into the news table of `research/SOURCES.md`; the to-do note on the minister's reply no longer says when the three months start (the explainer doesn't say); the README check list and `data/site-config.json` now mention the signature count and `newsChecked`.
- **Not possible from here:** an automatic link check of all 38 news links. The computer's shell and the cloud shell can't reach those sites, so links were checked by reading pages: all 32 older stories on 14 December, the six new ones on 17 December.

## 17 December 2026 (wording)

No figure or source changed. The noun "funds" became "funding" on the page, the share images and the tests ("less funding in 2027", "more funding in 2027", "where funding comes from"). "Funds" as a verb stays. A new check in `npm run qa` fails if the page, its emails or the news page's own words use the noun "funds" again.

## 15 December 2026 (school note, shorter page, new footer, school icon)

No figure or source changed, and no claim was re-checked against its source. New wording is derived from data already on the site: the note under the school picker (percentage, two per-student figures, and "7 of 10 compared inner north schools are below, including 3 of the 4 with fewer funds"). One sentence about how the $700 million is summed was removed. The house mark was replaced with a school with a flag, and the caption under the row now reads "Each building is an inner north school". The share images were rebuilt; only the icons on them changed.

- `npm run qa` passed (103 checks), including new checks: the note matches the data and starts above the fold, picking a school doesn't move the page, the note never says students are funded below the standard, and a citation opens the folded source list.
- No sideways scrolling at 390, 768 and 1280px. The whole note is above the fold at 1280×720; at 901×700 and 360×640 its last lines are just below.

## 15 December 2026 (v1.4, new design)

The design changed; the figures, wording and sources did not, so no claim was re-checked against its source. The only new wording is the map and schoolhouse captions and the OpenStreetMap credit.

- `npm run qa` passed, including new checks: the map and the row of schoolhouses agree with the data and the headline, map labels don't overlap, a school can be picked on the map by mouse and keyboard, and the open school list isn't cut off.
- Looked over in screenshots at 390, 768 and 1280px, with the hero and map also at widths from 320 to 1920px. No sideways scrolling.
- Not covered: real phones, Safari and Firefox, the live school crests, and printing on paper.

## 14 December 2026 (v1.3, after the petition, funding standard and news work)

### Checked against live pages
- **S1 (2027 budgets):** enrolments and totals for all 92 schools match `data/act-2027-all-schools.csv` (sum $699,553,315). Total, base, equity and exceptions match for all 23 schools on the site. The exceptions fund shows $7,000,660 allocated; no figure on the site uses it.
- **S2 (2023 to 2026 budgets):** all 89 school-year rows for the 23 schools match.
- **S42 (February census):** year levels match for all 23 schools. Totals include Introductory English Centre students (Dickson College, North Ainslie, Franklin), the Ngunnawal Koori preschool, and Year 10 students attending Gungahlin College.
- **S41 (funding standard):** base amounts, disability loading range and size loading thresholds match. The 3.5% indexation rate is still an estimate (final expected August 2027).
- **S43 and S28 (petition):** title, requests, sponsor, dates, the three-month reply and the 500-signature referral match.
- **S3:** the ACT is the only jurisdiction funding above the standard (p. 23); preschool is outside it (p. 42); the funding is split between schools and central office (p. 41).
- **News page:** headlines and dates checked for 30 of 32 stories. Two fixed: the Wisevoter headline and date, and one capital letter. The two ABC stories were not reopened. Paywalled stories were not read in full.

### Not re-checked today
S11, S12, S13, S14, S15, S17, S23, S32, S38, S39 and S40 claims (last checked 8 December).

### Faults found and fixed
- The MLA email at a school getting more funds read as if its funding figure belonged to Majura.
- The email lowercased "LSA" and "English".
- The timeline still said the petition "closes on 28 January" after it had closed.
- The downloadable CSV was missing the per-student rank column.

### Automated checks
`npm run qa` covers each fault above, and that generated and copied files match their sources.

### Not covered
- Live map tiles and school crests: they are hotlinked, and the machine running the checks couldn't reach them.
- The share sheet and email app on a real phone.
