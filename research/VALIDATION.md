# Validation record

The latest full check. Earlier reports are in the change history.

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
