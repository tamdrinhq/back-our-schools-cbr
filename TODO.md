# TODO

Open items only. Finished work is in the change history and `DESIGN.md`.

## Dates to act on
- After 15 January 2027: read the funding modelling the Assembly ordered. Check it for staffing figures by school.
- Each time the petition page is re-read: update the count and its date in the petition panel (`.pet-count`), S43, and the footer date. `npm run qa` fails if "passed N signatures" wording claims more than the count.
- After 28 January 2027: put the final signature count in the panel and add the minister's reply (the explainer, S28, says the minister must reply in writing within three months).
- February 2027 census: check the exact date and, if it is published, count down to it instead of 1 February.
- March–April 2027: re-check all figures against the final school budgets (S1, S45).
- Update the two SRS base amounts when the final 2027 indexation rate is published.

## Ask someone
- Government or Education Directorate: each school's 2027 SRS figure and how much of it reaches the school. If published, replace the base-amount comparison.
- P&Cs at the other schools with less funding: will they publish what the change means? Add it to `site/impacts.js` (see `research/school-impacts.md`).
- Majura P&C: confirm the LSA numbers (17 → 10 in 2027, 7 in 2028, S39). The Canberra Times (27 Nov) appears to report a different count. (S42 shows 87 preschool + 661 K–6 = 748 total, and Region Canberra on 12 Dec clarifies the "almost 650 students" figure refers to the 29 mainstream K–6 classes after excluding preschool and the Small Group Program.)
- Schools or the Directorate: are they happy for their crests to be shown? (They are hotlinked from school websites.)

## Check by hand
- Canberra Times and ABC News: checked through 20 December 2026. Re-check after the 15 January 2027 modelling documents are released and add any new stories to `data/news.csv`.
- The Canberra Times article on Majura's learning support assistants is paywalled and hasn't been read: https://www.canberratimes.com.au/story/9398660/majura-primary-school-budget-cuts-hit-learning-support-staff/
- Majura's figure on My School (ACARA), which counts funding differently, before quoting the SRS comparison to media.
- Minister quotes "over-resourced" and budgets "aren't set in stone" appear in the Majura P&C guide. Use them only if found in Hansard or a news report.

## Ideas
- A second email button for the Yerrabi MLAs, for the Gungahlin feeder schools.
- More actions under "What you can do": ask your principal, write a letter to the editor, enrol early so your child is counted.
- "Voices from our schools": short quote cards with the school, date and a link to a public post. Only posts the P&C is happy to have quoted, never private posts, no photos of children.
- Real-terms change: adjust for Canberra CPI and the teacher pay rise (see `data/METHODOLOGY.md`).

## Adding a news story
Add a row to `data/news.csv`, set `newsChecked` in `data/site-config.json` to today's date, then run `npm run news`.
