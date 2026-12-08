# Research: learning support assistants (LSAs) and the Majura P&C guide

Researched 8 December 2026 for two requests: what the site can use from the Majura P&C's published parent guide, and what the 2027 cuts mean for LSAs and the students who need them. Nothing here is on the site yet. Every figure needs its source added to the site's source list before it goes live.

## 1. The Majura P&C parent guide

Link: https://docs.google.com/document/d/e/2PACX-1vShbjLBnlTp7BdVTZW-hS9kSZnLv-_rIsszumCftjRZ6gu_3anhqVyaLaOsEIEcQg/pub
Written by the Majura P&C for Majura families, December 2026. It's a live Google Doc that can change.

### Its two numbers differ from ours, and both are explainable
| Comparison | Figure | Where it comes from |
|---|---|---|
| 2027 budget vs **2026 projected spending** (what the site uses, the government's own comparison) | −$1.23m, −13.4% | S1, S2. Matches ABC and Region (S12, S13). |
| 2027 budget vs **2026 total budget** (what the P&C guide uses) | −$1.83m, −18.7% | Same published data: $9,782,700 → $7,955,895. |
| "$2.2 million" (in the P&C guide) | −$2.2m | The Canberra Times figure from 23 Sep 2026 (S15), based on leaked data before budgets were published. It doesn't match the published figures. |

Parents will see 13.4% on our site and 18.7% from their P&C. **Recommendation:** add one line to the school card and method note: "Against its 2026 budget (not spending), the change is −18.7%." The data is already in `data.js` (`vs2026Budget_pct`).

### What the guide adds (school-reported, Majura only)
Cite as "Majura P&C, December 2026" with a link, and say "the P&C reports".
- LSAs fall from 17 FTE (2026) to 10 FTE in 2027 and 7 FTE in 2028. After the Small Group Program, preschool and library are covered, the P&C says about two assistants are left for 29 classes, close to 650 students.
- Fewer executive teacher and relief positions, so less pastoral care and behaviour support.
- EAL/D (English as an additional language) support cut to the minimum.
- One front-office position goes.
- The Kitchen Garden program has no 2027 funding.
- P&C meeting on Wednesday 9 December, 6pm, in the school library. The P&C says the Education Directorate has committed to attend.

### Sources in the guide worth adding to the site
- **Resourcing review, expert panel report (fills the open TODO for S3):** https://www.act.gov.au/__data/assets/pdf_file/0005/2965019/ACT-Public-School-System-Resourcing-Review-Expert-Panel-1.pdf
- One Public Education System, the government's two-year reform: https://www.act.gov.au/__data/assets/pdf_file/0003/3073962/Future-of-Education-One-public-education-system.pdf and the implementation plan: https://www.act.gov.au/__data/assets/pdf_file/0005/3172271/OPES_ImplementationPlan_2026_approved.pdf
- Region, 18 schools face cuts but the government won't name them (17 Nov 2026): https://region.com.au/all-about-equity-18-schools-big-losers-in-2027-budgets-but-government-refuses-to-name-them/1016537/
- Region, Parents ACT demands transparency: https://region.com.au/parents-act-demands-transparency-as-government-refuses-to-name-schools-losing-funding-in-2027/1016701/
- Canberra Times, Majura budget cuts hit learning support staff: https://www.canberratimes.com.au/story/9398660/majura-primary-school-budget-cuts-hit-learning-support-staff/ (paywalled; couldn't be read here, so check it by hand)

### Use with care
- The guide quotes the Minister calling some schools "over-resourced" and saying budgets "aren't set in stone". Don't quote these until they're found in a primary source (Hansard or a news report). The Canberra Times reported the Minister saying 2027 budgets weren't final and would be an "iterative process" with school leaders. That is citable.

## 2. What the cuts mean for LSAs and students

### What is publicly known
**System size and who LSAs help**
- 1,155 LSAs worked in ACT public schools in mid-2025, 410 of them temporary. Temporary staff were not covered by the no-change promise for permanent teaching positions. (Canberra Times: https://www.canberratimes.com.au/story/9059382/act-education-directorate-blamed-for-budget-overspending/)
- 3,085 students accessed disability education programs in August 2025, 6.1% of public school enrolments. These are diagnosis-based programs, so the number of students who get any adjustment is higher. (ACT census, Aug 2025: https://www.act.gov.au/__data/assets/pdf_file/0004/2973334/2025-ACT-public-schools-census-August.PDF)
- LSAs help students with disability, learning difficulties or trauma take part in a mainstream class. They also help teachers manage behaviour and keep students safe. (Canberra Times editorial: https://www.canberratimes.com.au/story/9355080/canberra-times-our-say-transparency-needed-as-act-public-schools-face-budget-cuts/)

**What schools are reported to be doing**
- Mount Rogers Primary (not inner north) is reported to have let go 27 of its 30 LSAs. Majura moved LSAs from its preschool to the main campus and stopped giving shifts to casual LSAs. (Canberra Times, 23 Sep 2026, S15)
- Majura: 17 → 10 FTE in 2027 (−41%), and 7 FTE in 2028 (Majura P&C).
- No figures were found for the other inner north schools with cuts (Ainslie −8.4%, Turner −6.2%, Campbell High −2.2%).
- No system-wide count of LSA losses has been published. The Minister wouldn't say whether LSAs would lose jobs. She said the Directorate was looking at a more mobile LSA workforce, permanent and casual, sent where it's needed. (Region, 17 Nov 2026)
- A senior official said savings would come from filling K–3 classes up to agreed limits (for example a class of 10 becoming 18 to 20), leaders teaching more, more combined classes, and moving LSAs to where they're needed in the system. (Region, 26 Nov 2026, S13)

**Risks the government itself has flagged**
- An internal Directorate risk assessment rated the risk of occupational violence from the cuts as medium. It warned that where student supports are reduced, behaviour may escalate. (Canberra Times: https://www.canberratimes.com.au/story/9355310/act-public-schools-face-violence-risk-after-2027-budget-cuts/)
- Principals' own assessments put 43 schools in the highest-support tier. The Directorate reduced that to 13. The Assembly has ordered the documents behind this released by 15 January 2027. (Region: https://region.com.au/from-43-schools-to-13-act-government-ordered-to-reveal-how-school-funding-decisions-were-made/1020753/ and S19)

**How disability funding changes in 2027**
- The new Adjustments-Based Resourcing Model (ABRM) funds schools by the adjustments students need, measured by the national disability data collection (NCCD), not by medical diagnosis. The government has put $25.5m into the change. (ACT fact sheets: https://www.act.gov.au/__data/assets/pdf_file/0010/3118969/Understanding-the-Student-Resource-Allocation-for-ACT-public-schools-factsheet.pdf and https://www.act.gov.au/__data/assets/pdf_file/0010/3147238/Family-fact-sheet.PDF)
- The government says money now follows a school's overall disability profile, and that schools use it flexibly. That means a named student's LSA hours aren't guaranteed by the funding model. Families should ask the school what adjustments their child will get. (The family fact sheet couldn't be opened here, so check this wording by hand.)

**Parents' and staff concerns (reported)**
- ACT Parents' 2026-27 budget submission asked that LSA funding be kept, so that students with disability get consistent support. (https://www.treasury.act.gov.au/__data/assets/pdf_file/0019/3028060/81.-ACT-Parents.pdf)
- A parent told the Canberra Times her autistic son could only take part in school because an LSA had supported him since preschool. Staff warned about students running out of class without an LSA to follow them. (S15)

### What the research says about LSAs (balance)
For fairness, the section shouldn't claim that more LSAs always means better results. The evidence:
- LSAs have the most academic impact when trained to run targeted small-group or one-to-one work. Placing them in general classroom support has shown little academic benefit, and some students with additional needs have done worse when they spend most of their time with an assistant instead of the teacher. (Education Endowment Foundation: https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/teaching-assistant-interventions)
- The same evidence finds benefits for teacher workload and stress and for students' attitudes.
- Much of what ACT LSAs do is not academic: personal care, safety, behaviour and access to class. Those needs don't go away with funding.

### What we can't say (no public data yet)
- How many LSA jobs will go across the ACT or the inner north.
- How many students at each inner north school need adjustments (NCCD counts by school aren't published).
- Whether the "mobile" LSA workforce will exist by Term 1, or how it will be allocated.
The Assembly's 15 January document release may answer some of these.

## 3. Proposed section: "What these cuts mean for students"

Placement: between "Every school" and "What you can do". Draft copy (plain English, every figure cited):

**What these cuts mean for students**
Most of a school's budget pays for staff, so a smaller budget usually means fewer staff. Learning support assistants are often the first to go.

Three cards:
1. **Fewer learning support assistants.** LSAs help students with disability, learning difficulties or trauma learn in a normal class and stay safe. About 1,155 worked in ACT public schools in 2025, and 410 were on temporary contracts. Some schools are already letting them go: Majura's P&C reports its LSAs falling from 17 to 10 full-time positions in 2027.
2. **Bigger and combined classes.** Officials say schools may fill K–3 classes up to agreed limits, so a class of 10 could become 18 to 20, and combine more classes.
3. **Support that may move.** The government says LSAs will move to where the system needs them, and that new disability funding follows the adjustments students need, not diagnoses. It hasn't said how many LSAs there will be, or how they'll be shared.

Then a "Majura in numbers" panel with the P&C's figures (clearly marked as school-reported), and a "Questions to ask your school" list:
- How many LSA hours will my child's class have in 2027?
- What adjustments will my child receive, and who will provide them?
- Will small group programs continue?
- Has the school asked for extra support for students with high needs?

Finish with the government's position in one sentence, for balance, and the note that figures may change after the February census and the 15 January document release.
