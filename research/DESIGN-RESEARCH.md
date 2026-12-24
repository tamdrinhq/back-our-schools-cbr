# Design research and open ideas

From a comparison with similar sites and current guidance (21 December 2026). Ideas already built are in the change history. The site's rules apply to every idea: calm and non-partisan, "funding" not "money", and the wording rule for the national standard in `data/METHODOLOGY.md`.

## What similar sites do

| Site | What it does well | What it means here |
|---|---|---|
| School Cuts (UK) | Search by school; published method; printable leaflets | School pages print on A4. Its critics called it scaremongering, so never overclaim |
| ACT Parents, School Funding Explorer | 2023 to 2027 budgets, similar-school comparison | A trusted neighbour: link to it, don't copy it |
| Save Our Schools; AEU "Every School. Every Child." | Campaign on the national standard | The right frame, but they argue at system level. We stay school by school |
| The Pudding; EU data visualisation guide | One message a screen; charts that make sense alone | Keep the first screen to one message. No scroll-driven effects |
| Australian Style Manual, GOV.UK, WCAG 2.2 | Plain words; a table beside each chart; never colour alone | Every chart has a table and CSV. Signs and shapes repeat what colour says |
| Nielsen Norman Group on accordions | Hidden content is found less often | Each closed box says what is inside |

## Open ideas

| Idea | Why | Value | Effort | Needs |
|---|---|---|---|---|
| "What to ask" cards for school councils | Turns the numbers into action | Medium | Half a day | |
| Summaries in Mandarin, Nepali, Vietnamese, Punjabi and Hindi, and Easy Read | 71.3% of Canberrans speak only English at home; Mandarin, Nepali, Vietnamese, Punjabi and Hindi come next (2021 Census) | High for those families | Days | A native speaker to review each |
| Decide on school crests: keep, or use initials | Each crest is loaded from a school's website, which sees the visitor's address; schools haven't been asked | Low | An hour | Arun's decision |
| Dataset markup for the CSVs | Helps researchers find them | Low | An hour | Markup must say "all rights reserved" |

## Decided against

- **Scroll-driven storytelling and page transitions:** motion is used sparingly, and support is uneven.
- **A second tool to compare schools:** ACT Parents has one.
- **Squeezing the CSS and JavaScript:** it saves about 18 KB and makes the public code harder to read.
