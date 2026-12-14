# Validation record

The latest full check. Earlier reports are in the change history.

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
