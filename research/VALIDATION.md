# Validation record

The latest full check. Earlier reports are in the change history.

## 23 December 2026, evening (v1.10.5: two defects reported by Arun)

- **Funding per student overlapped on desktop (fixed).** From 1024 px up, the "Gungahlin" tag sat on top of long names (Aunty Agnes Shea High, Palmerston Primary, Neville Bonner Primary and others) and was cut to "Gunga...". Cause: the rule meant to shorten a long name with "..." targeted the last item in the name cell, which is the tag when a school has one, in a column capped at 220 px. Now the name has its own trimmable span, the tag never shrinks, the column is 300 px, and below 900 px the tag may wrap under the name. A new check at nine widths (1440 to 360 px) fails if any name or tag is cut or they overlap; it failed on the old layout at 1440, 1280, 1100, 1024 and 360 px and passes now.
- **"Write the email" did nothing for many people (fixed).** It was a bare `mailto:` link, which hands off to the computer's registered email app; with none set up, or with mail in a browser tab, Windows or the browser asks which app to use and then nothing opens. It now opens a pop-up: Gmail (`mail.google.com/mail/?view=cm`), Outlook.com (`outlook.live.com/mail/0/deeplink/compose`), the device's email app (`mailto:`), and buttons to copy the addresses, subject and message, with a select-and-copy box if the browser blocks copying. Without JavaScript the button is still a plain `mailto:` link. Three new checks: the pop-up opens instead of the link; each option carries all five addresses, the school's subject and the same message; copying works. Accessibility scan of the open pop-up: no issues. Looked at on desktop and phone.
- **Copying inside pop-ups:** the copy fallback put its temporary text box at the end of the page, which can't take focus while a pop-up is open; it now goes inside the open pop-up.
- **Not testable here:** the Gmail and Outlook links need you signed in to those services. Microsoft's compose link has been reported to garble spaces when you are signed out, which is why the copy buttons are there.
- `npm run qa`: 202 checks, all passing. Generated pages unchanged; HTML validation as before (four script-filled spots on the main page).

## 23 December 2026 (v1.10.3: re-validation after the licence change)

No figure, source or wording changed.

- **Live site:** all 75 published files (pages, scripts, styles, fonts, CSVs, share pages, sitemap; not the card and icon images) match the repository by SHA-256; a missing page returns 404. GitHub Actions run #12 for v1.10.2 passed its check and build.
- **Licences:** every mention across the repository and the pages agrees with `LICENSE` ("© 2026 Tamdrin. All rights reserved." for Tamdrin's own work; CC BY 4.0 for the ACT and Australian Government figures; ODbL for the school locations; the SIL Open Font License for the fonts). No page or document still calls the project open source, MIT or CC BY. `package.json` says `UNLICENSED`. The CC BY credit is on all 25 pages that use the figures.
- **Line endings (defect fixed):** after the push, the 42 files written in v1.10.2 showed as changed on the computer although only their line endings differed (Windows CRLF). Git on Windows and the Linux tools here disagreed about endings, so a commit from the wrong side could have rewritten every line. A new `.gitattributes` stores text with LF in the repository whatever the computer uses, and leaves CSV files as written (Python writes them with CRLF). After it, the folder shows no false changes and nothing stored in the repository changed.
- **HTML (defect fixed):** the two "close" buttons in the main page's dialogs now say `type="submit"`, which is what they do inside a `method="dialog"` form. The validator's remaining four messages on the main page are the places scripts fill in (an empty picker button and heading, two images without `src` until a school is picked). All other pages are clean.
- **Generators:** the news, funding, petition, school-page and sitemap generators and `data/build_data.py` reproduce every file byte for byte.
- **Checks:** `npm run qa` 189 passed.
- **Leftovers:** none found. No untracked files apart from `node_modules`; no lock files in `.git`.
- **Publishing workflow (fixed later the same night, `b904c61`):** the actions now run on Node.js 24 (`setup-node` v7, `configure-pages` v6, `upload-pages-artifact` v5, `deploy-pages` v5) and the checks run on Node.js 24, where all 189 checks pass and the generators give identical output. Run #14 passed with no warnings.
- **Search Console (v1.10.4):** Google's verification file is in `site/`, byte for byte as downloaded, kept out of the sitemap, and guarded by a new check (190 in all).



No budget figure changed. The petition count moved from 1,193 to 1,203 (read 22 December, posted 14 December, closes 28 January 2027).

### Licences
- **Change of terms (made by Arun on 22 December, while this check ran):** Tamdrin's own code, wording, data, calculations, cards and screenshots are now "© 2026 Tamdrin. All rights reserved." `LICENSE` replaces both the MIT licence and `LICENSE-CONTENT.md` (deleted). The README, the main page's note and the footer ("Code and data are public to read") follow it. The generated pages copy the footer from the main page, so all 28 were rebuilt from it. `package.json` says `UNLICENSED`, npm's word for "no licence granted".
- **What the reservation can't cover:** the ACT and Australian Government figures stay CC BY 4.0 and the school locations stay ODbL wherever they appear, including inside our data files. CC BY doesn't allow extra terms that restrict them, and the ODbL requires a database derived from OpenStreetMap that is used in public to stay under the ODbL. `LICENSE` now says this in one sentence.
- **ACT Government figures:** `act.gov.au/copyright` still licenses its content under CC BY 4.0, with the credit "© Australian Capital Territory", a link to the licence, a note of changes and no suggestion of endorsement. The main page said this; the funding page and the 23 school pages use the same figures and said nothing. They now carry the credit. The Budget paper (S46) is now named in it.
- **Funding standard amounts (S41):** the Department of Education's copyright page licenses its content under CC BY 4.0 as "© Commonwealth of Australia", except the Coat of Arms, logos, trade marks and images. The site used the amounts without that credit anywhere. Added to every page that uses them, to `LICENSE` and to the README.
- **Assembly material:** the petition, its rules and the sitting calendar are linked and summarised; `LICENSE` now says the notice doesn't cover them.
- **Unchanged and correct:** fonts under the SIL Open Font License with their texts in `site/fonts/` and no reserved font names; OpenStreetMap credit on the map; crests excluded. Development tools (axe-core, Puppeteer, qrcode, Fontsource) are not published with the site.
- **Worth knowing:** on a public GitHub repository, GitHub's terms still let any GitHub user view and fork it within GitHub. "All rights reserved" stops reuse elsewhere, not reading.

### Leftovers
- **Your folder:** no untracked or ignored files apart from `node_modules`. 13 empty lock files left in `.git` by earlier commits from this tool.
- **Data pipeline:** `data/build_data.py`, `data/add_per_student_rank.py` and `data/build_srs.py` were rerun from scratch and reproduced every data file and `site/data.js` and `site/srs.js` byte for byte, so none of them is dead. Every tracked file is used by a page, a build step or the README.
- **Docs:** this record kept nine older reports although its header says earlier ones live in the change history; they were removed (git keeps them). A duplicate S43 row in `research/SOURCES.md` was merged into the main one.

### Refresh
- **Petition:** 1,203 signatures. The countdown's floor wording moves to "passed 1,200 signatures".
- **Sources re-read:** S1 (last updated 7 December, Majura $7,955,895 and 748 students), S2 (last updated 26 November, Majura 2026 projected spending $9,186,419) and S41 (last modified 14 December, $14,973 primary and $18,816 secondary) all match the site.
- **News:** searched again; nothing new after 18 December, so `data/news.csv` is unchanged at 53 stories. News checked date moved to 22 December.

### Checks
- `npm run qa`: 189 checks, all passing. New: every page that uses government figures (main page, funding page, 23 school pages) names both owners and links to the licence. With the credit removed from one school page it failed, then passed once the page was regenerated.
- The 23 school pages still print on one A4 sheet with the longer credit line.

## 21 December 2026 (v1.10.1: audit and clean-up)

A full audit of everything built since v1.8, asked for after v1.10 went live. No budget figure, source or link changed; the petition count moved from 1,192 to 1,193 (read 21 December).

### What was checked
- **Computer against repository:** the repository on the computer matched `origin/main` (`178e441`, tree clean) and every tracked file but the icons and README screenshots matched the working copy byte for byte. A sample of 28 live files (all main pages, scripts, CSVs, sitemap, robots, three school pages, two share pages) matched the local files by SHA-256 when fetched in a browser.
- **Publishing:** GitHub Actions run #10 passed with the new `check` job (2 min 38 s); the live site serves v1.10; the live 404 page returns status 404 with four links; layout shift on the live main page is 0.
- **Generated pages:** the news, funding, petition, school-page and sitemap generators reproduce `site/` and `data/` byte for byte.
- **Lighthouse (mobile, local server):** main page 99 / 100 / 96 / 100 (shift 0, largest paint 1.8 s); funding, news, petition and two school pages 100 / 100 / 96 / 100, shift 0. The one best-practices miss is the console error from school crests that the test machine could not fetch.
- **HTML validation:** only the six places filled in by script on the main page (an empty button and heading, two images without `src` until the script runs, two dialog buttons); every other page, including all 23 school pages and 23 share pages, is clean.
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
- **Licence note:** the content licence file (since replaced by `LICENSE`) said the school map is drawn from the GeoJSON file; it is drawn from `site/data.js`, which uses the same OpenStreetMap locations. Wording corrected.
- **README, TODO and sources:** emoji and middle dots removed from the README table; petition update steps, the crest note and the sitemap note in TODO brought up to date; `research/SOURCES.md` records 1,193 and the Throsby check.
- **One unused style rule removed.**

### Checks added
- `npm run qa` is now 188 checks, all passing. New: every page that lists source S43 gives the same count as `data/site-config.json`. The funding page width check now also fails if any text in the stacked bar is crossed by the standard line or the bar's key splits. Each was tried against the fault it guards (a stale count; the label put back) and failed, then passed once the page was regenerated.

### What to know
- The 23 school pages have titles of 62 to 84 characters once the site name is added, so a search engine will cut the end. The school's name and percentage come first, so the cut falls on the site name. Left as it is because the share pages carry the same wording.
- Not tested: real phones, printers, Safari, Firefox. External source and news links were read earlier on 21 December, not each one again. Card images in `site/cards` were not regenerated.
- School crests are loaded from each school's own website, so a visit to a school page also contacts that website.
- The straight apostrophes in page text are a pre-existing choice and were left alone.
