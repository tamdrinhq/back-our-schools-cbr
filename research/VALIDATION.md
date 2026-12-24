# Validation record

The latest full check only. Earlier reports are in the change history (`git log -p research/VALIDATION.md`).

## 25 December 2026 (v1.11.0)

### Figures

| What | Checked against | Result |
|---|---|---|
| 2027 budget and enrolments, all 92 schools | S1, live page, compared by SHA-256 | Identical |
| 2026 enrolments, projected spending, budget and one-off adjustment, all 92 schools | S2, live page, compared by SHA-256 | Identical |
| Every column for our 23 schools, 2023 to 2027 | S1 and S2, live pages, compared by SHA-256 | Identical |
| Changes, per-student figures and both ACT-wide ranks | Recalculated by a new, separate script (`tools/build-data.js`) | Every value equal to the old scripts', including the reduction ranks, which had been typed by hand |
| Funding standard amounts | S41, live page | Unchanged. Final indexation is expected in August 2027 |
| Petition | S43, live page | 1,249 signatures. Title, sponsor, dates and all four requests match |
| News, The Canberra Times | All 24 links opened in a browser, which earlier checks couldn't do | Every headline and date matches |
| News, new stories | Searches of the outlets and the web | None on this topic after 18 December. Two from 23 September had been missed and are added (55 in all) |

### Defects found and fixed

- **Out of date:** the petition page said the 2027 sitting dates weren't out. The Assembly published them on 21 December and first sits on 2 February.
- **Wrong:** "Its signatures are read out." The Assembly reads out the petition's request and the *number* of signatures (S28).
- **Misleading chart:** on phones, the five-year chart's 2027 bar floated above the others because its label wrapped, so $193.4m looked taller than $203.6m.
- **Wrong recipients:** families at the 12 Gungahlin schools were given an email to the members for Kurrajong. They now get Yerrabi's five members.
- **Shared style by accident:** the news page's filter buttons and the school card's reported changes used the same class name, so the reported changes had borders and a hand cursor, as if they could be pressed.
- **Dead button without JavaScript:** "Write the email" went nowhere. It is now a plain email link to the five Kurrajong members.
- **Phones and tablets:** page tabs wrapped to two lines; the news chart opened on its oldest, emptiest weeks; the three pictures stacked in a tall column on tablets; some links were a pixel or two short of the 24 px touch minimum.
- **Share pages** gave search engines an address ending in `#school`, which they ignore. They now point to the school's own page.

### Checks

- `npm run qa` passes. New checks: the whole site is rebuilt in a temporary copy and compared with what is in the repository; bar baselines and order; touch sizes; tabs on one line; the calendar file; each school's electorate; nothing jumps when scripts arrive late.
- Pages looked at by eye at 390, 768, 1280 and 1920 px, and measured at 12 widths from 320 to 2560 px: no sideways scrolling and no cut-off text.
- Image cards redrawn by the rewritten script: identical to the old ones, pixel for pixel, so the files are unchanged.

### Not tested

- Real phones, printers, Safari and Firefox.
- The Gmail and Outlook buttons, which need a signed-in account.
- S3, S39, S40, S42 and S46 were not opened again; their last reading dates are in `SOURCES.md`.
