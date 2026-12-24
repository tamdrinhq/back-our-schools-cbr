# Methodology

## Which schools count as "inner north"
The 11 ACT public schools located in the North Canberra district suburbs (Ainslie, Braddon, Campbell, Dickson,
Downer, Hackett, Lyneham, O'Connor, Reid, Turner, Watson). Public preschools in the ACT are run by primary
schools, so preschool funding sits inside the primary school's budget (S1).
Ainslie Primary School (Braddon), North Ainslie Primary (Ainslie), Campbell Primary, Campbell High, Majura Primary (Watson),
Lyneham Primary, Lyneham High, Turner School, O'Connor Cooperative School (early childhood, P–2), Dickson College, Black Mountain School (specialist, O'Connor).
Gungahlin schools that feed inner north high schools and colleges are a separate layer that can be switched on (S27).

## How a "cut" is measured
Primary measure (same as the ACT Government, ABC and Region Canberra): **projected 2027 total budget (S1) compared with
2026 projected actual expenditure (S2)**. Our numbers reproduce the published ones exactly
(Majura −$1,230,524 / −13.4%; Black Mountain +$1,165,328 / +11.34%; ACT-wide 18 schools cut by more than 5% and 5 by more than 10%).
Every figure is compared with the live S1 and S2 pages at each check; the last one is in `research/VALIDATION.md`.

Secondary measures shown for honesty:
- vs 2026 total budget (S2) — larger cuts for schools whose 2026 one-off adjustment was big.
- vs 2025 total budget (S2) — almost every school is *higher* than 2025 (S12). Most 2026 budgets included a one-off
  adjustment (S2); 2027 budgets don't.

## ACT-wide ranking
All 92 schools with both a 2026 and 2027 figure were ranked by % change (Whitlam School excluded: no 2027 figure).
Rank 1 = largest proportional cut. Majura Primary ranks 1 of 92. On the site this is the "cut rank", shown only for schools that get less.

## ACT-wide funding per student
`data/act-all-schools.csv` holds the published figures for every school (S1, S2; Whitlam has none yet). The two government tables spell some names differently, so it keeps both.
Budget per student = total ÷ enrolments. All 92 schools are ranked, 1 = the most per student.
Majura Primary ranks 90 of 92 ($10,636); only Narrabundah College ($10,623) and Garran Primary ($10,510) get less per student. The four specialist schools (Black Mountain, The Woden School, Malkara, Cranleigh) rank 1 to 4, at $86,878 to $97,781.

## Caveats the site must state (from S1, S2)
- 2027 figures are **projections** based on Feb 2026 enrolments; final funding is updated using February 2027 census enrolments (S1), and final 2027 budgets are published in March/April 2027 once final enrolments are known (S45).
- Government says budgets are not like-for-like across years or schools and differ from My School finance data.
- Per-student figures are our calculation (budget ÷ enrolments shown in the same table).
- Nominal dollars. Not yet adjusted for inflation or the teacher pay rise. **TODO:** add Canberra CPI (ABS) and the agreed
  teacher pay outcome to show "real terms" change.

## Reproducing
`npm run data` does every sum: changes, per-student figures and both ranks. It reads the published figures from the CSV files in this folder and writes `site/data.js`.
It stops if a school's figures differ between two tables, or if its year levels don't add to its enrolment.

| File | What it holds | Source |
|---|---|---|
| `schools.csv` | The 23 schools: name, type, suburb, electorate, location | S20, S27, S30 |
| `inner-north-school-budgets.csv` | Their budgets for each year from 2023 to 2027 | S1, S2 |
| `act-all-schools.csv` | All 92 ACT public schools, 2026 and 2027 | S1, S2 |
| `act-2026-census-by-level.csv` | Students in preschool, K–6 and Years 7–12 | S42 |
| `act-budget-2026-27.json` | The cost of public school education | S46 |

## Funding standard (SRS) comparison
- **What we compare:** a school's 2027 projected total budget (S1) ÷ its students from Kindergarten to Year 12 at the February 2026 census (S42), against the estimated 2027 SRS **base** amounts (S41): $14,973 per primary student and $18,816 per secondary student, weighted by the school's mix. `npm run data` checks that the census total equals the S1 enrolment for every school. Census totals include Introductory English Centre students (Dickson College, North Ainslie, Franklin), the Ngunnawal Koori preschool, and Year 10 students attending Gungahlin College.
- **Why K–12 only:** the SRS doesn't cover preschool (S3). Preschool funding stays in the school's budget, so the per-student figure is, if anything, on the high side.
- **What it is not:** it is not each school's SRS, which adds loadings (disability, Aboriginal and Torres Strait Islander students, disadvantage, English proficiency, school size, location), and it is not all public funding spent on a school's students, because some is spent centrally (S3). Across the system the ACT funds above the SRS (S1, S3). So the site says a **school's budget** is above or below the base amount, never that its students are funded below the SRS.
- **Context:** 17 of the 22 compared schools on the site (7 of 10 compared in the inner north; Black Mountain is a specialist school and not compared) have 2027 budgets below the base amount, high schools and colleges by the most. A gap on its own is therefore not special to one school.
- **Specialist schools** aren't compared: their funding is mostly for disability, which the base amount leaves out.
- **Sum of school budgets:** all 92 schools in S1's 2027 table add to $699,553,315. S1's $1.2 billion is for the 2026-27 financial year and is not the same measure.
- **Not checked:** My School (ACARA) per-student finance figures, which are calculated differently (S1 warns against comparing them).

## Funding page figures (`npm run funding`)
- **Files:** `data/act-all-schools.csv` (S1, S2), `site/data.js` and `data/act-budget-2026-27.json` (S46).
- **The $1.2 billion:** Controlled Recurrent Payments for Public School Education, $1,206.5 million (S46; S1 rounds it). The total cost is $1,406.9 million. The 2027 projected budgets of the 92 schools add to $699.6 million, 49.7% of that cost; depreciation and amortisation is 7.9%; the remaining $596.4 million (42.4%) is everything else, which the Budget papers don't itemise. It is a rough guide: the Budget year runs July to June, the school year January to December, and S2 warns that budgets, projections and actual spending should only be compared like for like.
- **The bridge:** each school's change is its 2027 projected budget minus its 2026 projected actual expenditure (the government's own comparison, S1). 42 schools fall by $15,348,588 between them (the petition's "$15.3 million", S43) and 50 rise by $18,984,656; the net is +$3,636,068 (+0.52%). Eleven inner north schools: 4 fall by $2.12m, 7 rise by $1.6m. Against 2026 total budgets, which include the one-off adjustment, 2027 school budgets are about 3.1% lower; the page uses the government's comparison and says so.
- **Five years:** the 21 tracked schools with a budget for every year from 2023 to 2027 (Shirley Smith High lacks 2023, Aunty Agnes Shea High lacks 2023 and 2024). Core budget, the 2026 one-off adjustment and 2027 exceptions funding are stacked; 2026 projected spending is a marker. Not adjusted for inflation, pay rises or enrolments, which is why per-student figures are shown too.
- **Against the standard:** the same comparison as the SRS section (budget per K–12 student against the estimated base amount), shown as one dot per school. O'Connor Cooperative (+90.3%) is off the scale and drawn at the right edge. 17 of the 22 mainstream schools are below the base amount.
- **Checked by `tools/qa.js`:** the four outputs add to the total cost and to the payment; the 2026 and 2027 tables cover the same 92 schools and enrolments; the page's school-budget total, share, 42/50 split and $15.3 million come out of the data files; 17 of 22 matches the SRS table.
