# Design research and prioritised backlog

Written 21 December 2026 after the full validation run (recorded in `VALIDATION.md` at the time; now in the change history). It compares the site with similar campaign and school-funding sites, and with current guidance on plain language, accessibility and data storytelling. Status: ideas 1, 2, 3, 5, 6, 7, 8, 9 and 15 were built in v1.10 (21 December 2026); ideas 4 (partly: the petition count now lives in one place), 10 to 14 were not selected. See `VALIDATION.md` for what was measured afterwards. Each idea is scored for its value to parents, its effort and its risk. The site's rules still apply to every item: calm and non-partisan, "funding" not "money", the national-standard wording in `data/METHODOLOGY.md`, no photos of children, motion sparingly, and no change that breaks the desktop layout.

Scale: Impact is the value to a parent who is not technical (High, Medium, Low). Effort is S (under an hour), M (half a day) or L (days, or other people needed). Risk is the chance of breaking something or of harm to the site's standing.

## What similar sites do

| Site | What it does well | What it means here |
|---|---|---|
| School Cuts (UK, run by the education unions with Parentkind's support) | Search by school or postcode; published methodology; localised leaflets and a lobby flyer | Printable per-school page (idea 7). Publish the method next to the numbers. The UK government called the site scaremongering, so never overclaim; our rule on the national standard already does this |
| ACT Parents, School Funding Explorer (actparents.org.au) | School budgets and enrolments 2023 to 2027; per-student toggle; compare similar schools by enrolments or ICSEA; text "accessible data views"; says plainly it does not judge whether a school is over- or underfunded | The nearest neighbour, and a trusted peak body. It covers the five-year history and peer comparison, so link to it (idea 3) instead of building the same. Ours adds the national-standard comparison, the petition, the news and a story order |
| Save Our Schools, AEU "Every School. Every Child." | National-standard campaigning and papers | Confirms the national standard is the right frame; they argue at system level, we stay school by school |
| EdBuild, Urban Institute (US) | Layer funding sources one at a time; interactive maps | Our five-year view and bridge already do this |
| The Pudding, EU data visualisation guide, VizChitra 2026 | Summary first; every chart makes sense when saved and shared alone; steppers over heavy scroll effects on phones | We already share per-school cards. Keep the first screen to one message. Skip scroll-driven effects |
| Australian Style Manual, GOV.UK, NHS Scotland, WCAG 2.2 | Year 7 reading level; text description plus data table for each chart; never rely on colour alone; tooltips must work by keyboard and touch | Our text already reads at about grade 5 (below). Add table and CSV views |
| Nielsen Norman Group on accordions | Hidden content is found less often; labels must say what is inside | Keep caveats in closed boxes but label each one clearly (idea 7) |

## Measured on our own pages (21 December)

- Reading level (Flesch-Kincaid, visible text): main page grade 4.8, about 9.7 words a sentence; funding page grade 4.5, about 11.4 words a sentence. Both are well under the Style Manual's Year 7 target. Nine sentences on the funding page run to 25 words or more.
- Lighthouse on a phone profile: funding and news 100 for performance and accessibility. Main page performance 78 with layout shift (CLS) 0.58 (good is under 0.1), all from the school card filling in after load.
- Without JavaScript the main page shows text but an empty school picker and map.
- Already in place and checked: canonical link and social preview tags on all three pages; 23 share pages with a visible fallback link and meta refresh; crest images blocked from sending a referrer and loaded lazily; one print rule in the stylesheet.
- Missing: `robots.txt`, `sitemap.xml`, `404.html`; README screenshots still show the v1.4 navigation; no automatic check before publishing.
- Languages at home in the ACT (2021 Census): 71.3% English only; after English, Mandarin 3.2%, Nepali 1.3%, Vietnamese 1.1%, Punjabi 1.1%, Hindi 1.0%.
- 98% of Australian adults use at least one messaging or social platform; private messaging is the most valued feature (ACMA 2025; QUT). Sharing by message matters more than posting.

## Prioritised backlog

Built in v1.10: 1 (room kept for the card and note, layout shift 0.58 to 0), 2 (school list without scripts), 3 (ACT Parents link), 5 (publishing workflow runs the checks first), 6 (sitemap, robots.txt, 404, screenshots; robots.txt only works at a domain's root), 7 (long sentences split, each box labelled), 8 (a page for each school, one A4 sheet, QR code), 9 (a table and CSV for each chart; no Dataset markup yet), 15 (own petition page).

### Do next: small, safe, visible

| # | Idea | Why (evidence) | Impact | Effort | Risk |
|---|---|---|---|---|---|
| 1 | Stop the first screen jumping: render the default school card when the page is built, or reserve its height | CLS 0.58 on phones, all from the school card; this is the first thing parents see | High | S | Low (check all three widths) |
| 2 | Add a no-JavaScript fallback: one plain line, plus a list of the 23 school links | Picker and map are empty without scripts (in-app browsers, old phones) | Medium | S | Low |
| 3 | Link to the ACT Parents School Funding Explorer from the school card and the funding page, with one line on what each tool shows | It already shows 2023 to 2027 and similar schools; linking is better than copying and builds trust with the P&C network. **Needs Arun's OK** to link to another organisation | High | S | Low |
| 4 | Show "checked on" beside every count, and update the petition count, bar, label and S43 with one command | Count changed 1,177, 1,186, 1,192 in two days and lives in four places | Medium | S | Low. A scheduled fetch is not promised: the petition page could not be read by the automated fetch tool |
| 5 | Run `npm run qa` in the publishing workflow before it deploys | 155 checks (numbers, wording, accessibility, links) never gate a publish today | Medium | S | Low to medium (start as a non-blocking step, then make it blocking) |
| 6 | Add `robots.txt`, `sitemap.xml` (three pages) and a friendly `404.html`; refresh the README screenshots | Missing; screenshots show the old navigation | Low to medium | S | Low |
| 7 | Plain-language pass on the funding page: split the nine long sentences; give each closed box a label that says what is inside | Style Manual average of about 15 words; accordion guidance on discoverability | Medium | S | Low |

### Worth planning: more work, high value

| # | Idea | Why (evidence) | Impact | Effort | Risk |
|---|---|---|---|---|---|
| 8 | One-page A4 per school (print layout) with a QR code to its share link, for P&C noticeboards and newsletters | School Cuts' leaflets; only one basic print rule exists today | High | M | Low |
| 9 | "View as table" under each chart and a CSV download; mark the data as a dataset | GOV.UK and NHS Scotland guidance; ACT Parents has "accessible data views"; helps journalists and Google Dataset Search | Medium | M | Low |
| 10 | "What to ask" cards for the school council and P&C (three questions per school), linking ACT Parents' template letters | Turns the numbers into action; their letters already exist | Medium | M | Low. Keep neutral |
| 11 | Calendar reminders (.ics) for fixed dates: modelling due 15 January, petition closes 28 January | Dates are sourced; census date is not yet published, so leave it out | Low to medium | S to M | Low |

### Needs people or a decision

| # | Idea | Why (evidence) | Impact | Effort | Risk |
|---|---|---|---|---|---|
| 12 | One-page summaries in Mandarin, Nepali, Vietnamese, Punjabi and Hindi; an Easy Read version | Languages at home (2021 Census) | High for those families | L | Medium: needs native review and the same neutral tone |
| 13 | Decide on school crests: keep, load only after a school is picked, or use initials | 23 school websites see the visitor's IP address when a crest loads; images can vanish; schools have not been asked (already in `TODO.md`) | Low to medium | S | Medium (permission, look) |
| 14 | "Write to your MLAs" helper listing every party's members for the school's electorate | Fits "what you can do"; must be complete and sourced from the Assembly | Medium | M | Medium (non-partisan balance) |
| 15 | Give the petition its own page | The petition band is still the heaviest block (about 370 words) | Medium | M | Low |

### Skip for now

- Scroll-driven storytelling libraries: the Pudding's own notes favour simple steps on phones; the site loads in about 1.3 seconds and has no build step to carry one.
- Cross-document page transitions (CSS only): work in Chrome, Edge and Safari 18.2 but not Firefox, and the design rule is motion sparingly.
- A second "compare schools" tool or suburb search: ACT Parents already compares similar schools (idea 3).
- Minifying CSS and JavaScript: saves about 18 KB; funding and news already score 100.
- Real-terms (CPI) adjustment: stays in `TODO.md` until the method is agreed.

## Sources

- School Cuts: https://schoolcuts.org.uk and Outlandish's case study
- ACT Parents, School Funding Explorer: https://www.actparents.org.au/images/school-funding-explorer/index.html (read 21 December 2026; data checked by them on 26 November 2026)
- Region Canberra, 21 December coverage that points to the explorer: https://region.com.au/the-biggest-school-budget-losers-revealed-as-minister-relents/1018885/
- Australian Government Style Manual, plain language and accessibility pages
- GOV.UK service manual and blog on text descriptions for data visualisations; NHS Scotland Turas chart accessibility; W3C WCAG 2.2
- Nielsen Norman Group, accordions on desktop; European Commission accordion guidance
- Chrome for Developers, cross-document view transitions (Chrome 126, Safari 18.2, Firefox not supported); web.dev Baseline notes
- Google Search Central, Dataset structured data
- ABS 2021 Census language snapshot for the ACT (profile.id); ACMA 2025 communications survey; QUT media uses report
- ACARA My School finance notes (per-student income and its limits), for the My School check still open in `TODO.md`
