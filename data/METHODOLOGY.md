# Methodology

## Which schools count as "inner north"
The 11 ACT public schools located in the North Canberra district suburbs (Ainslie, Braddon, Campbell, Dickson,
Downer, Hackett, Lyneham, O'Connor, Reid, Turner, Watson). Public preschools in the ACT are run by primary
schools, so preschool funding sits inside the primary school's budget (S1).
Ainslie Primary School (Braddon), North Ainslie Primary (Ainslie), Campbell Primary, Campbell High, Majura Primary (Watson),
Lyneham Primary, Lyneham High, Turner School, O'Connor Cooperative School, Dickson College, Black Mountain School (specialist, O'Connor).
**Open question for the maintainer:** confirm this boundary (e.g. add Gungahlin or Belconnen schools that feed inner north high schools?).

## How a "cut" is measured
Primary measure (same as the ACT Government, ABC and Region Canberra): **projected 2027 total budget (S1) compared with
2026 projected actual expenditure (S2)**. Our numbers reproduce the published ones exactly
(Majura −$1,230,524 / −13.4%; Black Mountain +$1,165,328 / +11.34%; ACT-wide 18 schools cut by more than 5% and 5 by more than 10%).
Re-checked against the live S1 and S2 pages on 7 Dec 2026: every figure for all 23 schools matches, and so do all 23 ACT ranks.

Secondary measures shown for honesty:
- vs 2026 total budget (S2) — larger cuts for schools whose 2026 one-off adjustment was big.
- vs 2025 total budget (S2) — almost every school is *higher* than 2025 (S12). Most 2026 budgets included a one-off
  adjustment (S2); 2027 budgets don't.

## ACT-wide ranking
All 92 schools with both a 2026 and 2027 figure were ranked by % change (Whitlam School excluded: no 2027 figure).
Rank 1 = largest proportional cut. Majura Primary ranks 1 of 92.

## Caveats the site must state (from S1, S2)
- 2027 figures are **projections** based on Feb 2026 enrolments; final budgets come after the Feb 2027 census (March-April 2027).
- Government says budgets are not like-for-like across years or schools and differ from My School finance data.
- Per-student figures are our calculation (budget ÷ enrolments shown in the same table).
- Nominal dollars. Not yet adjusted for inflation or the teacher pay rise. **TODO:** add Canberra CPI (ABS) and the agreed
  teacher pay outcome to show "real terms" change.

## Reproducing
`inner-north-schools.json` is generated from the S1/S2 tables (captured 7 Dec 2026). Re-capture when the
final 2027 budgets are published.
