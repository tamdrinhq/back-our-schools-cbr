# TODO

Open items only. Finished work is in the change history. How to make each kind of update is in the README ("Common updates").

## Dates to act on
- **Each visit to the petition:** update the count in `data/site-config.json`.
- **15 January 2027:** the funding modelling the Assembly ordered is due. Read it for staffing figures by school, add news stories, and link it from the petition page and the timeline.
- **28 January 2027:** the petition closes. Put the final count in the config. If it passes 2,000, raise `SCALE` in `tools/build-petition.js`.
- **2 to 4 February 2027:** the Assembly's first sitting week. Once the petition is presented, put the date in the "Presented to the Assembly" step, then work out when the minister's reply is due (three months).
- **February 2027:** if the census date is published, count down to it instead of 1 February.
- **March to April 2027:** final 2027 budgets. Re-copy every figure (S1, S45) and redraw the cards.
- **August 2027:** the final 2027 indexation rate for the funding standard (S41). Update the two amounts in `tools/build-data.js`.

## Ask someone
- **Government or Education Directorate:** each school's 2027 funding standard figure, and how much of it reaches the school. If it is published, replace the base-amount comparison.
- **P&Cs at the other schools with less funding:** will they publish what the change means? Add it to `site/impacts.js`.
- **Majura P&C:** confirm the LSA numbers (17 to 10 in 2027, 7 in 2028, S39). The Canberra Times story of 27 November may give a different count; it needs a subscription to read.
- **Schools or the Directorate:** are they happy for their crests to be shown? They load from each school's own website.

## Check by hand
- Real phones, a printer, Safari and Firefox.
- The Gmail and Outlook buttons, while signed in.
- Cloudflare Web Analytics: that views arrive for `tamdrinhq.github.io`, and that your own visits are excluded.
- Google Search Console: verified, and `sitemap.xml` submitted. Then import the site into Bing Webmaster Tools. (`robots.txt` isn't read on github.io, so the sitemap must be submitted.)
- Majura's figure on My School (ACARA), which counts funding differently, before quoting the funding standard comparison to media.

## Ideas
- The text on the funding page is a neutral draft. Rewrite it in your own voice (`story` in `tools/build-funding.js`), within the text budget in `DESIGN.md`.
- "Everything else" on the funding page ($596.4 million) is unexplained. If the Directorate publishes central costs by type, split the bar.
- A real-terms change: adjust for Canberra inflation and the teacher pay rise.
- More actions: ask your principal, write a letter to the editor, enrol early so your child is counted.
- "Voices from our schools": short quotes with the school, date and a link to a public post. Only what the P&C is happy to have quoted, never private posts, and no photos of children.
- Research-based ideas, with reasons: `research/DESIGN-RESEARCH.md`.
