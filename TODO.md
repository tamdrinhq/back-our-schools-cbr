# TODO

Open items only. Finished work is in the change history and `DESIGN.md`.

## Dates to act on
- After 15 January 2027: read the funding modelling the Assembly ordered. Check it for staffing figures by school.
- Each time the petition page is re-read: change `petition.count` and `petition.read` in `data/site-config.json` and run `npm run petition` (it rebuilds the petition page, the main page's summary and the funding page's source list), then update S43 in `research/SOURCES.md`. The countdown's "passed 1,200 signatures" wording (in `site/index.html`) is a floor: raise it by hand when the count passes the next round hundred. `npm run qa` fails if that wording claims more than the count, or if any page shows a different count.
- After 28 January 2027: put the final signature count in `data/site-config.json` and run `npm run petition`, move the milestone bar's scale if it passes 2,000, and add the minister's reply (S28, S47: in writing within three months of tabling). The "What happens next" steps tick themselves off by date, but the undated steps (presentation, reply, committee) need updating by hand when they happen. Once the 2027 sitting dates are published (S49), put the date in the presentation step.
- February 2027 census: check the exact date and, if it is published, count down to it instead of 1 February.
- March–April 2027: re-check all figures against the final school budgets (S1, S45).
- Update the two SRS base amounts when the final 2027 indexation rate is published.

## Ask someone
- Government or Education Directorate: each school's 2027 SRS figure and how much of it reaches the school. If published, replace the base-amount comparison.
- P&Cs at the other schools with less funding: will they publish what the change means? Add it to `site/impacts.js` (see `research/school-impacts.md`).
- Majura P&C: confirm the LSA numbers (17 → 10 in 2027, 7 in 2028, S39). The Canberra Times (27 Nov) appears to report a different count. (S42 shows 87 preschool + 661 K–6 = 748 total, and Region Canberra on 12 Dec clarifies the "almost 650 students" figure refers to the 29 mainstream K–6 classes after excluding preschool and the Small Group Program.)
- Schools or the Directorate: are they happy for their crests to be shown? (They are hotlinked from school websites. Throsby's website no longer shows a logo, so Throsby appears with initials; add its crest back to `data/school-logos.json` and `site/logos.js` if one returns.)

## Check by hand
- Open the Cloudflare Web Analytics dashboard and confirm page views arrive for `tamdrinhq.github.io`. Your own visits count too; Cloudflare lets you exclude them in the site's settings.
- Canberra Times and ABC News: checked through 22 December 2026 (no new stories after 18 December). The Canberra Times links can't be read by the tools used, so open a few by hand. Re-check after the 15 January 2027 modelling documents are released and add any new stories to `data/news.csv`.
- The Canberra Times article on Majura's learning support assistants is paywalled and hasn't been read: https://www.canberratimes.com.au/story/9398660/majura-primary-school-budget-cuts-hit-learning-support-staff/
- Majura's figure on My School (ACARA), which counts funding differently, before quoting the SRS comparison to media.
- Minister quotes "over-resourced" and budgets "aren't set in stone" appear in the Majura P&C guide. Use them only if found in Hansard or a news report.

## Ideas
- Left over from the 21 December design research (`research/DESIGN-RESEARCH.md`): "what to ask" cards for school councils, calendar reminders for the fixed dates, translated summaries and an Easy Read version, a decision on school crests, an MLA helper. Also: Dataset markup for the downloadable CSVs.
- Search Console: once the verification file is live, click Verify for the URL-prefix property `https://tamdrinhq.github.io/back-our-schools-cbr/`, then submit `sitemap.xml` under Sitemaps. Then add the site to Bing Webmaster Tools by importing it from Search Console. (`robots.txt` isn't read on github.io, so the sitemap must be submitted.)
- The funding page's "everything else" slice ($596.4 million) is unexplained. If the Directorate publishes central costs by type, split the bar.
- Narrative text on the funding page is a neutral draft: rewrite it in your own voice in `tools/build-funding.js` (the `chapters` list), then `npm run funding`. Keep the text budget in `DESIGN.md` (a heading, one line of about 25 words, a picture, details folded).
- A second email button for the Yerrabi MLAs, for the Gungahlin feeder schools.
- More actions under "What you can do": ask your principal, write a letter to the editor, enrol early so your child is counted.
- "Voices from our schools": short quote cards with the school, date and a link to a public post. Only posts the P&C is happy to have quoted, never private posts, no photos of children.
- Real-terms change: adjust for Canberra CPI and the teacher pay rise (see `data/METHODOLOGY.md`).

## Adding a news story
Add a row to `data/news.csv`, set `newsChecked` in `data/site-config.json` to today's date, then run `npm run news`.
