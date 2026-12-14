# Back Our Schools CBR: design system (v1.3)

The look: a calm, trustworthy civic data site in the tradition of a good newspaper graphics desk.
The finding comes first, the map is the picture, and every number has a source.
It must read as non-partisan, so it avoids party colours (Labor red, Liberal blue, Greens green, independent teal).

## 1. Typography (v1.1)
Two families, clearly different jobs. Both are self-hosted from `site/fonts/` (SIL Open Font License), and copied from the Fontsource packages (`npm install` then `node_modules/@fontsource-variable/`).

| Role | Font | Weight | Size (desktop → phone) |
|---|---|---|---|
| Headline (h1) | Newsreader (optical sizes) | 300 | 64 → 38px |
| Section title (h2) | Newsreader | 300 | 46 → 31px |
| Big figures (key figures, school change, countdown, pictures) | Newsreader, tabular | 300 | 76–28px |
| Card and step titles (h3) | Atkinson Hyperlegible Next | 600 | 19px |
| Body | Atkinson Hyperlegible Next | 400 | 17px, line height 1.65 |
| UI, labels, buttons | Atkinson Hyperlegible Next | 450–500 | 14.5–15px |
| Small | Atkinson Hyperlegible Next | 400 | 14px, never under 13px |

- Newsreader is a serif from Production Type, made for reading on screens. Its optical-size axis sharpens the large numbers and headlines. It's used only where attention is wanted.
- Atkinson Hyperlegible Next is from the Braille Institute and is designed for readers with low vision. It carries everything people read and use. Its zero is slashed on purpose, so it can't be confused with O.
- No all-caps labels and no eyebrow labels above headings. No arrows on links. No middle dots between pieces of meta information. Citation chips are separated by commas.
- Earlier fonts (Fraunces, DM Sans, Inter) were removed on 8 Dec 2026.

## 2. Colour palette (v1.1: coral and teal)
| Token | Hex | Use |
|---|---|---|
| `--paper` | #FBFAF8 | Page background |
| `--mist` | #F1EEEA | Alternate section background |
| `--ink` | #1F2A30 | Headings, primary buttons, the "What you can do" band, the logo tile |
| `--ink-2` | #44525A | Body text |
| `--muted` | #5C676C | Captions and secondary text (AA on every background) |
| `--line` / `--line-2` | #E7E2DC / #D6CFC7 | Hairlines and borders |
| `--coral` / `--coral-text` | #E0533D / #C0392B | **Fewer funds**: marks and bars / reduction figures as text |
| `--coral-soft` / `--coral-light` | #FCEBE6 / #F4A492 | Countdown band and callouts / accents on the dark band |
| `--teal` / `--teal-text` | #13827A / #0F6F68 | **More funds**: marks and bars / increase figures as text. Teal text is also used for links, labels and focus |
| `--teal-soft` / `--teal-light` | #E3F2EF / #7FCBC3 | Tags / exceptions funding in the breakdown chart |

- Fewer funds is coral and more funds is teal. Figures always carry a − or + sign, and the legend uses words, so colour is never the only signal.
- Shape: 24px radius for big panels (map, story, breakdown, table, action cards), 16px for smaller boxes, pills for buttons. One soft lift shadow, used only on the map and story panels.

## Wording (v1.3)
- Say **funds** or **funding**, not "money".
- Keep the tone calm: prefer "reduction", "fewer funds" and what it means for students over "cut". News headlines and the petition's own title are quoted as published.
- Funding standard (SRS): compare a **school's budget** with the SRS **base amount**. Never write that a school's students are funded below the SRS. The ACT funds its system as a whole above it (S1, S3), and no school-by-school SRS figure has been found.

## 3. Imagery
- **No photos of children.** No stock photos.
- The picture types:
  1. the map, which is the hero picture
  2. custom SVG data graphics, such as the budget breakdown and the diverging bars
  3. pictograms in "What it means for students", built from one child symbol (`#kid`) on the same grid, so all three pictures share a scale. Dark slate highlights, coral shows what is added or lost, teal shows LSAs, dashed outlines show positions that go.
  4. a small set of line icons (inline SVG, 24px, 1.7px stroke, `currentColor`)
  5. school crests, shown small (22 to 44px) in a white circle on the map, in the school picker and in the bars. They are loaded from each school's own website and cropped with CSS (`data/school-logos.json`). If a crest can't load, the school's initials show instead.
- Map: MapLibre GL with OpenFreeMap "positron" vector tiles. These are free, need no API key and require OpenStreetMap attribution. If tiles or WebGL fail, the page draws its own SVG dot map instead. The map container is `role="region"`, because it holds clickable school markers.

## 4. Page sections (in order)
1. **Header:** wordmark, section links, a link to the News page and a "Take action" button. At 1040px or less the links don't fit, so a second row shows two page tabs, "School budgets" and "In the news". The draft badge hides at 1180px or less. Check the header still fits on one line before adding a link (`npm run qa` does).
2. **Hero, above the fold:** the finding as the headline and one supporting line; under a one-line subject label (the only one on the page), the school picker with crests (a custom accessible listbox, because a native select can't show images); the chosen school's card; three key figures; the map with crest markers (ring colour = fewer or more funds, size = budget). On desktop the card sits under the map. At 900px or less it sits straight under the picker, so the answer is next to the question (`app.js` moves it between `#cardSlot` and the map panel). Tapping a school on the map or in the bars scrolls its card into view on phones.
3. **School card:** name and meta with two round icon buttons (image card, share); the change beside one plain sentence; the change against the 2026 budget as a second line (the figure P&Cs and earlier news use); four facts (2027 budget, 2026 spending, per student, ACT rank); then **what the school community reports**: compact chips with an icon, a bold label, a short detail and a source each (`site/impacts.js`). A cut school with no public reports says so and links to the questions to ask a principal. One line compares the budget with the SRS base amount, and a "Why it changes" link ends the card. On desktop the map keeps a steady height and the card grows below it.
4. **Census countdown band:** days until 1 February 2027, counted in Canberra calendar days in the browser (on load, at Canberra midnight and when a tab comes back), so it never needs editing. "Now" during February; hidden from 1 March 2027.
5. **What's changing, in four steps** (one sentence or two per step): on desktop, the steps scroll beside a sticky picture (a map that zooms from Canberra to the chosen school, and a funding bar). At 900px or less the picture sits on top and the steps are cards you swipe sideways, with previous and next buttons, dots and "Step 1 of 4". The story map hides if its tiles haven't loaded after 8 seconds. A breakdown graphic for the chosen school follows.
6. **The national funding standard (`#srs`):** a panel for the chosen school (percentage above or below the base amount, one paragraph, two bars); three short explainers (what the SRS is, the extras, where the ACT stands); a box with what the comparison shows, what it doesn't show and a question to copy; and a closed details box comparing every school. Specialist schools aren't compared.
7. **Every school:** a switch between **Budget change** (diverging bars, with ACT rank; on phones each name sits above its bar) and **Funding per student** (a dumbbell chart for all 23 schools, highest first: an open dot for 2026 spending per student, a filled dot for the 2027 budget per student, the gap coloured coral or teal, with the rank, the 2027 figure and the change). The scale is set by mainstream schools; Black Mountain (specialist) runs off the end with a break.
8. **What it means for students:** three pictograms with one number and one line each, one line on the Directorate's risk assessment, and a details box (closed by default) with the evidence, the government's view and questions to ask your school. Rule: a figure only goes in if it is sourced and adds up. Majura's staffing figures are school-reported (S39), because the government doesn't publish staffing by school.
9. **What you can do** (dark slate band): first a light panel for the Assembly e-petition, then three one-tap actions, each with a time badge. *Email your five MLAs* opens an email to all five Members for Kurrajong (addresses from S33, S34), filled in with the chosen school's figures and any reported changes. *Share your school's card* shows the card and opens the image pop-up. *Take a motion to your P&C* copies the motion. Ideas for more actions are in `TODO.md`. The petition is also the primary button in the countdown band and one line in the timeline. Elements marked `data-petition-open` hide after 28 January 2027 and `data-petition-closed` shows instead.
10. **Timeline.**
11. **All the numbers:** table plus CSV download. On phones it shows 2026, 2027 and change, and the school column stays fixed.
12. **Sources and method.**
13. **Footer:** site name, a short line and links; then the check date and "Made with ❤️ by" the Tamdrin logo (its alt text is "Tamdrin").

**In the news (`news.html`)** is a separate page generated from `data/news.csv`: date, the publisher's headline linking out, outlet, and a small type label (News, Opinion, Editorial, Letters, Government statement), grouped by month.

## 5. Components and spacing
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 56, 72, 112px. Section padding is 112px on desktop, 80px at 900px or less and 64px on phones.
- Radius: 24px for big panels, 16px for smaller boxes and the picker, 999px for buttons and pills.
- One soft lift shadow, on the map and story panels only.
- Buttons are at least 44px tall. The primary button is ink with white text; the secondary is outlined.
- Content is at most 1200px wide. Coloured bands run full width.
- Breakpoints: 1180px (draft badge), 1080px (timeline turns vertical), 1040px (header links), 900px (layout stacks; card under the picker; swipeable steps) and 600px (phone).
- Motion: a fade when the chosen school changes, and the story map's camera moves. Both are turned off under `prefers-reduced-motion`.
- `styles.css` has one rule set per component. Change a component in its own section instead of adding overrides at the end.

## 6. Image cards
- Every school has two cards, built by `npm run cards` (`tools/build-cards.js`) from the same data: 1080×1080 (`site/cards/<id>-square.png`, for posts) and 1200×630 (`<id>-wide.png`, the link preview). There's also a site-wide card, `overview-wide.png`.
- Each card shows: the school name (Newsreader), the change in large type in the cut or increase colour, one plain sentence, per-student change and ACT rank, 2026 vs 2027 bars, the source line with its access date (`accessed` in `data/site-config.json`) and the site name.
- Each school also has a share page, `site/s/<id>.html`, so links shared on Facebook show that school's card. The site address comes from `data/site-config.json`.
- The image pop-up is a `<dialog>` with a Square/Wide switch, a preview, Download, and Share where the phone can share files.

## 7. Citation pattern
Every figure is followed by a small source chip (`S1`, `S2`, `calc`). The chip links to its entry under Sources, which links to the original page. The sources list shows each ID as its marker. `npm run qa` fails if a figure has no chip, a chip points nowhere, or a listed source is never cited.

## Changelog
- **v0.5 to v0.7 (7 Dec 2026):** image cards and share pages, story scroll, countdown, quieter citations, trimmed "What you can do", icons.
- **v0.8 (8 Dec):** phone layout (card under the picker, swipeable steps), countdown in Canberra days.
- **v0.9 (8 Dec):** "What it means for students" section; second comparison on the school card; review report (S3) linked.
- **v1.0 (8 Dec):** full redesign; stylesheet rewritten; students section cut to three pictures.
- **v1.1 (8 Dec):** coral and teal palette; Newsreader and Atkinson Hyperlegible Next; map container made `role="region"`.
- **v1.1 validation (8 Dec):** every cited claim re-checked against its live source. Corrections: the timeline's final-budget step now says Term 1 2027 (S1, S38) instead of an unsourced "March to April"; the 43 → 13 figure is attributed to the teachers' union (S11) and the Directorate review (S19); ACT Parents is no longer called the peak body (S13 doesn't say so); S17's listing describes the article instead of an unconfirmed headline. Accessibility scans now also run at 390px and 768px.
- **v1.2 (8 Dec):** funding per student (card fact, table column, ranked dumbbell chart); school-reported changes on the cards; one-tap email to the Kurrajong MLAs; shorter steps.
- **v1.3 (14 Dec):** petition, funding standard section, news page, "funds" wording and a calmer tone.
