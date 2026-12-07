# Design references and principles

## Reference sites (review each before we lock a direction)
| Reference | Why it matters | Link |
|---|---|---|
| EdBuild, *Dividing Lines* / *Fault Lines* | Gold standard for school-funding-on-a-map: one bold map, one number per place, plain-English framing | https://edbuild.org/content/dividing-lines-school-district-borders-in-the-united-states |
| New America, *Redrawing the Lines* explorer | Map + data explorer pattern with per-district drill-down | https://www.newamerica.org/education-policy/reports/redrawing-the-lines-school-system-redistricting-increase-funding-fairness-decrease-segregation/viii-interactive-map-and-data-explorer/ |
| Stamen, #BestSchoolDay | Campaign map that turns data into action (donate/act per school) | https://stamen.com/work/bestschoolday/ |
| ABC News Story Lab, "Rich school, poor school" | Australian visual language for school funding | https://ab.co/2Z6Nl0B |
| Distill, *Communicating with interactive articles* | Research on why interactive explainers work | https://distill.pub/2020/communicating-with-interactive-articles/ |
| Shorthand, scrollytelling and map examples | Pattern library for scroll-driven map stories | https://shorthand.com/the-craft/scrollytelling-examples/index.html |
| The Pudding, ProPublica, NYT Upshot (general) | Annotation-first charts, every number sourced, methodology page | pudding.cool, propublica.org |

## Principles we will hold to
1. **One number per school, said plainly.** "Majura Primary: −$1.23m next year." Detail on demand.
2. **Every figure is a link.** Superscript source chip → opens source panel with URL, date and table name.
3. **Honest framing wins trust.** Show the government's own baseline and its caveats; a methodology page.
4. **Map first, story second, action third.** Hero map → scroll story → "what you can do" (email your MLA, attend P&C, share).
5. **Accessible by default.** WCAG 2.2 AA, colour-blind-safe diverging palette (cut vs increase), never colour alone, keyboard map, table fallback for every chart, reduced-motion support.
6. **Fast and static.** No framework needed; vanilla JS + MapLibre/Leaflet, < 300KB first load, works on a phone at the school gate.
7. **Share-ready.** Per-school URL (#majura-primary) and Open Graph image per school so parents share "our school" in P&C groups.

## Visual direction (proposal)
- Type: a confident serif for headlines (e.g. Fraunces), clean sans for data (Inter / IBM Plex Sans), tabular figures.
- Colour: warm paper background, deep ink text; diverging scale — vermilion for cuts, eucalyptus teal for increases; Canberra-ish accent (wattle gold) for Tamdrin.
- Map: muted vector basemap (Carto Positron / Stadia), circles sized by budget, coloured by % change.
- Footer: "Made with ❤️ by Tamdrin" linking to Tamdrin HQ, plus repo link and data licence.
