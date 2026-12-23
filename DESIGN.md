# Back Our Schools CBR: design system (v1.9)

The look: a retro, minimalist planning report, like the ones written while Canberra was being laid out.
Flat ink, stone and ochre, a geometric face, square corners, and circles and distance rings instead of decoration.
Beauty, elegance and readability come first. The finding leads, the map is the picture, and every number has a source.
It must read as non-partisan, so it avoids party colours (Labor red, Liberal blue, Greens green, independent teal).

## 1. Typography (v1.4)
Two families, clearly different jobs. Both are self-hosted from `site/fonts/` (SIL Open Font License), and copied from the Fontsource packages (`npm install` then `node_modules/@fontsource-variable/`).

| Role | Font | Weight | Size (desktop → phone) |
|---|---|---|---|
| Headline (h1) | Jost | 400 | 58 → 36px |
| Section title (h2) | Jost | 400 | 42 → 30px |
| Big figures (school change, key figures, countdown, pictures) | Jost | 300 | 112–42px |
| Card and step titles (h3) | Jost | 500 | 21px |
| Buttons, navigation, labels | Jost | 400–500 | 15–16.5px |
| Body | Atkinson Hyperlegible Next | 400 | 17px, line height 1.65 |
| Small | Atkinson Hyperlegible Next | 400 | 14px; 13px floor, except citation chips and map credits |

- Jost is a geometric sans in the tradition of 1920s and 1930s type. It gives the retro feel and stays plain.
- Atkinson Hyperlegible Next is from the Braille Institute and is designed for readers with low vision. It carries everything people read. Its zero is slashed on purpose, so it can't be confused with O.
- Figures line up (tabular digits) in tables and lists. Large standalone figures use proportional digits.
- Jost has no arrow characters, so arrows fall back to Atkinson.
- No all-caps labels and no eyebrow labels above headings. No arrows on links. No middle dots between pieces of meta information. Adjacent citation chips are separated by space.
- Earlier fonts (Newsreader, removed 15 Dec 2026; Fraunces, DM Sans and Inter, removed 8 Dec 2026).

## 2. Colour palette (v1.4: report stock and ink)
| Token | Hex | Use |
|---|---|---|
| `--paper` | #F8F8F4 | Page background |
| `--stone` / `--stone-2` / `--stone-3` | #EBECE4 / #E1E4D8 / #D6DBCB | Alternate sections, the map and its rings, empty bar tracks |
| `--ink` | #15304B | Headings, the hero cover, primary buttons, section rules |
| `--ink-2` / `--muted` | #34475C / #52616F | Body text / secondary text |
| `--line` / `--line-2` | #DADDD2 / #B7BDB0 | Hairlines and borders |
| `--ochre` | #DDA32B | The countdown field, the current-page marker, the school-card edge. Never used for text on paper |
| `--olive` | #465026 | The "What you can do" field |
| `--cut` / `--cut-text` | #B24A2B / #9C3D20 | **Less funding**: marks and bars / figures as text |
| `--cut-light` / `--cut-soft` | #EDA68C / #F3E3DA | Less funding on the ink cover / callouts and icon circles |
| `--up` / `--up-text` | #2D6A63 / #23594F | **More funding**: bars / figures as text |
| `--up-light` | #93BDB4 | Exceptions funding in the breakdown chart |

- Less funding is brick and more funding is eucalypt. Figures always carry a − or + sign, shapes are filled or open, and legends use words, so colour is never the only signal.
- Shape: 3px corners at most. Sections and panels open with a 3px ink rule instead of sitting in rounded boxes. No soft shadows; only pop-ups and the school list lift off the page.

## Wording (v1.3)
- Say **funding**, not "money". "Funds" as a noun is out ("less funding", not "fewer funds"); "funds" as a verb is fine ("the ACT funds its system"). `npm run qa` checks this.
- Keep the tone calm: prefer "reduction", "less funding" and what it means for students over "cut". News headlines and the petition's own title are quoted as published.
- Funding standard (SRS): compare a **school's budget** with the SRS **base amount**. Never write that a school's students are funded below the SRS. The ACT funds its system as a whole above it (S1, S3), and no school-by-school SRS figure has been found.

## 3. Imagery
- **No photos of children.** No stock photos.
- The picture types:
  1. the map, which is the hero picture (see below)
  2. the row of school buildings on the hero cover: one for each inner north school, filled where funding falls, with a dot under the chosen school. It is the headline as a picture, so it must always agree with it
  3. custom SVG data graphics, such as the budget breakdown and the diverging bars
  4. pictograms in "What it means for students", built from one child symbol (`#kid`) on the same grid, so all three pictures share a scale. Ink highlights, brick shows what is added or lost, eucalypt shows LSAs, dashed outlines show positions that go
  5. a small set of line icons (inline SVG, 24px, 1.7px stroke, `currentColor`)
  6. school crests, shown small (22 to 36px) in a white circle in the school picker, bars and tables. They are loaded from each school's own website and cropped with CSS (`data/school-logos.json`). Throsby has no crest because its website no longer shows a logo. If a crest can't load, the school's initials show instead.
- **Map:** drawn as SVG by `drawPlan()` in `app.js`, from each school's latitude and longitude. No library, tiles or network.
  - Distance rings every 2 km around the City Centre (every 4 km when the Gungahlin layer is on).
  - Each school is a circle sized by its 2027 budget: filled brick for less funding, open with an ink edge for more, dashed for a Gungahlin feeder school.
  - Schools very close together are nudged apart by up to 14px, so distances are near but not exact.
  - Labels are placed so they don't overlap; where there is no room, a school has no label (the picker and bars list them all).
  - On the hero each school is a button (mouse, touch and keyboard). The container is `role="region"`.
  - The credit "School locations © OpenStreetMap contributors" sits under the map.

**The mark** is a long school building with a flag, windows and a door. Three drawings of it, used by size:
- **Full** (header, footer, share images, app icons): ink or paper building with an ochre flag and door. Source: the wordmark in `site/index.html`.
- **Row** (under the headline and on the site-wide card): one solid colour with window holes for less funding, outline for more. Source: `SOLID` and `OUTLINE` in `site/app.js`, repeated in `tools/build-cards.js`.
- **Browser tab** (`site/icons/icon.svg`, `site/favicon.ico`): a simpler drawing on a 16px grid with two windows, on an ink tile, so it stays sharp when tiny.
The maskable app icon is drawn smaller so a round crop doesn't cut the building.

## 4. Page sections (in order)
1. **Header:** wordmark, section links, links to the funding and News pages and a "Take action" button. The section links are five plain words, in story order: What it means, Every school, What you can do, Where funding goes, News. At 1040px or less the links don't fit, so a second row shows three page tabs, "Your school", "Where funding goes" and "In the news". Check the header still fits on one line before adding a link (`npm run qa` does).
2. **Hero, above the fold:** an ink cover block beside the map. The cover holds the finding as the headline, the row of school buildings and the school picker with crests (a custom accessible listbox, because a native select can't show images). Under the picker, a short **funding standard note** (`#srsMini`) follows the chosen school: the percentage above or below the SRS base amount, a bar with a tick at the base, the two per-student figures, how many inner north schools are below, and links to the full section and the card. No lead paragraph: the card says it better. At 900px or less the cover sits above the map and the chosen school's card sits after the note. Screens 901px or wider and 820px or less tall get tighter spacing so the note stays above the fold.
3. **School card and key figures:** on desktop the card is a full-width spread under the hero (`app.js` moves it between `.card-band` and `#cardSlot`): name and meta with two round icon buttons (image card, share); then three columns: the change, one plain sentence and the change against the 2026 budget (the figure P&Cs and earlier news use); four facts (2027 budget, 2026 spending, per student, ACT rank); and **what the school community reports** (chips with an icon, a bold label, a short detail and a source each, `site/impacts.js`), ending with "Why it changes". A cut school with no public reports says so and links to the questions to ask a principal. Picking a school from the top picker never moves the page. Picking one further down (bars, per-student chart, or the map on a phone) brings the answer into view. Three key figures follow under one ink rule.
4. **Census countdown band:** days until 1 February 2027, counted in Canberra calendar days in the browser (on load, at Canberra midnight and when a tab comes back), so it never needs editing. "Now" during February; hidden from 1 March 2027.
5. **What it means for students:** three pictograms with one number and one line each, one line on the Directorate's risk assessment, and a details box (closed by default) with the evidence, the government's view and questions to ask your school. Rule: a figure only goes in if it is sourced and adds up. Majura's staffing figures are school-reported (S39), because the government doesn't publish staffing by school.
6. **Every school, side by side:** a switch between **Budget change** (diverging bars, with ACT rank; on phones each name sits above its bar) and **Funding per student** (a dumbbell chart for all 23 schools, highest first: an open dot for 2026 spending per student, a filled dot for the 2027 budget per student, the gap coloured brick or eucalypt, with the rank, the 2027 figure and the change). The scale is set by mainstream schools; Black Mountain (specialist) runs off the end with a break. Long names and the Gungahlin tag must both show in full: if space runs out the name is shortened, never the tag, and on the narrowest phones the tag drops under the name (`npm run qa` checks nine widths).
7. **Why your school's budget changes (`#changing`):** the breakdown for the chosen school (a short paragraph and two stacked bars of base, equity, one-off and exceptions funding) and three linked figure tiles that point into the funding page (school budgets as a share of the cost, schools up and down, schools below the base amount). The four-step explainer was removed: the story now lives on the funding page. `npm run qa` checks that the tile figures are the funding page's figures.
8. **How your school compares with the national standard (`#srs`):** a panel for the chosen school (percentage below or above the base amount, one paragraph, two bars); a link to "What is the standard?" (the sum is drawn on the funding page); a closed details box with what the comparison doesn't show and a question to copy; and a closed details box comparing every school. Specialist schools aren't compared.
9. **What you can do** (olive field): first a paper panel for the Assembly e-petition (with a milestone bar that has one official marker, the Assembly's 500, and our own markers at 1,000, 1,500 and 2,000, each labelled as ours; and a "What happens next" list of five sourced steps that ticks off dated steps by the Canberra date), then three one-tap actions, each with a time badge. *Email your five MLAs* writes an email to all five Members for Kurrajong (addresses from S33, S34), filled in with the chosen school's figures and any reported changes. Its button opens a pop-up with Gmail, Outlook.com, the device's email app, and buttons to copy the addresses, subject and message, because a bare `mailto:` link does nothing on a computer with no email app set up. Without JavaScript the button is a plain `mailto:` link. *Share your school's card* shows the card and opens the image pop-up. *Take a motion to your P&C* copies the motion. Ideas for more actions are in `TODO.md`. The petition panel also shows its signature count (`.pet-count`: a large number under a short ochre rule, with the date it was read). It is a snapshot, so it always carries its date; update the number, date and S43 together. The petition is also the primary button in the countdown band and one line in the timeline. Elements marked `data-petition-open` hide after 28 January 2027 and `data-petition-closed` shows instead.
10. **Timeline.**
11. **All the numbers:** table plus CSV download. On phones it shows 2026, 2027 and change, and the school column stays fixed.
12. **Sources and method:** the check date and licence show; the source list and method are folded in one details box, which opens when a citation chip or a `#` link points inside it, and for printing.
13. **Footer:** a colophon, not a second menu: the header already stays on screen. It says who is behind the site (name, "Independent and non-partisan"), where to check it (Sources and method, GitHub), who made it ("Made with" a drawn heart "by" the Tamdrin logo, whose alt text is "Tamdrin"), how fresh it is and, on a second quiet line, how visits are counted ("Visits are counted with Cloudflare Web Analytics, which sets no cookies.").

**Where the funding goes (`funding.html`)** is a second page, generated by `tools/build-funding.js` from the data files (`npm run funding`). It tells the story in six chapters, each one picture first with one short line under its heading: *Where does the $1.2 billion go?* (one bar drawn to scale, plus two views of the same system: the national standard from above, the 22 schools from below); *How funding gets to a school* (four steps with line icons, and the standard drawn as a sum); *Five years of budgets* (core budget, 2026 one-off adjustment and 2027 exceptions funding stacked, with a small line for each inner north school); *In 2027 the total barely moves* (two waterfall bridges, for all 92 schools and for the 11 inner north schools; the tall bars start part-way up the scale and say so, with a zigzag break); *Where that leaves schools* (one dot per school against the base amount; O'Connor Cooperative is off the scale and drawn at the edge); and eight questions people ask. Caveats, method notes and the source chips for a picture sit in a closed **Details and sources** line under it (one line of chips, not chips scattered through the picture). The full source list, and the method, are one more closed box at the foot. Chapters alternate paper and stone bands. Bars use brick for less funding, eucalypt for more, and hatching for anything that is a projection or not in a school budget. The five-year columns use 2026 projected spending as a marker, not a bar. Add a chapter by adding it to the `chapters` list in the generator; `npm run qa` then checks its citations, figures and layout at eight widths.

**The petition (`petition.html`)** is generated by `tools/build-petition.js` from the `petition` block of `data/site-config.json` (`npm run petition`), which also rewrites the short summary on the main page (a count, a "Read and sign" button and a link to the page) between two comment markers in `site/index.html`, and the count in S43. The page holds the petition's title and four asks, the signature count with its date, the milestone bar and the five "What happens next" steps. `site/petition.js` is shared: it shows the open or closed wording after 28 January 2027 by Canberra's date and ticks the steps off.

**A page for each school (`school/<id>.html`)** is generated by `tools/build-schools.js` from `site/data.js` and `site/srs.js`, using the same sums and wording as the card. Each has the change, two bars, four figures, the funding standard line with a short caveat, three questions to ask the school, a QR code (inline SVG, from the `qrcode` package) to the school's share link and a source line. It works without JavaScript and prints on one A4 sheet: the print styles hide the header and footer, and `npm run qa` checks that every page fits. The same script writes a plain list of the 23 pages into the main page for visitors without scripts.

**Tables and downloads.** Each chart on the funding and news pages has a closed "View as a table" box under it and a CSV of the same numbers in `site/data/` (`tableView()` and `writeCsv()` in `tools/page-shell.js`). The main page's every-school chart links to the table of every number.

**Room for the card.** The school card and the note under the picker are filled in by script, so `styles.css` keeps room for them (`html:not(.ready)`), measured for Majura Primary's card at the widths where its text wraps; `app.js` adds `ready` to `<html>` when the page is filled in. Change both together if the card's content changes: `npm run qa` compares them at fourteen widths.

**In the news (`news.html`)** is a separate page generated from `data/news.csv`: date, the publisher's headline linking out, outlet, a type tag (News, Opinion, Editorial, Letters, Government statement) and an access tag (Free, Subscription), grouped by month. Above the list, a unit chart shows how many stories ran each week, by type, and two rows of buttons filter by type and by access, with a live "Showing N of M stories" count and a way back when nothing matches. Without JavaScript the buttons stay hidden and the whole list shows. "Free" and "Subscription" come from the paywall flag in `data/news.csv`, so they say what the publisher's page asked of us, not what it will ask of you.

## Story order and text budget (v1.9)
The site is read by parents who are busy and often not technical, so it is built picture first.
- **Story order:** *your school* (hero, card, key figures, the census countdown) then *what it means for students* then *every school side by side* then *why your school's budget changes* then *how your school compares with the national standard* then *what you can do* (petition, then three one-tap actions) then the timeline, the numbers and the sources. The broader system, told as a story, is the funding page; the news is its own page.
- **Navigation:** at most five section links, each a plain phrase for the question a parent has ("What it means", "Every school", "What you can do"), never a section's technical name. Page tabs: *Your school*, *Where funding goes*, *In the news*. The funding chapters have their own numbered row at the top.
- **Text budget:** one picture per idea; a heading, then one line of at most about 25 words. A caption is one short sentence. Anything that qualifies a picture (method, what it doesn't show, a long list of sources) goes in a closed details box under it. A reader who opens nothing should still get the story and never see a caveat missing from a figure that could mislead: a short line stays in view where a picture could be misread (for example "This compares budgets with the base amount only").
- **Plain words first:** say "the national standard" and "base amount per student" in the main flow; the name "Schooling Resource Standard" (SRS) appears once on the first mention and in the sources, and "SRS" in a chip or ID. Explain a term in the funding page's chapter on it rather than in every caption.
- **Sources stay quiet:** a chip after each figure on the main page; on the funding page, one "Sources" line per chapter inside Details and sources, with chips only inline in the FAQ answers. `npm run qa` still fails if a chip points nowhere or a listed source is never cited.

## 5. Components and spacing
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 56, 64, 88px. Section padding is 88px on desktop, 72px at 900px or less and 56px on phones.
- Radius: 3px. Circles are kept for dots, icon buttons, crests and timeline points.
- Buttons are at least 44px tall (40px in the header). The primary button is ink with paper text; the secondary is outlined.
- Content is at most 1200px wide. Coloured bands run full width.
- Breakpoints: 1080px (timeline turns vertical), 1040px (header links), 900px (layout stacks; card under the picker; steps in two columns) and 600px (phone).
- Motion: a fade when the chosen school changes, and smooth scrolling. Both are turned off under `prefers-reduced-motion`.
- `styles.css` has one rule set per component. Change a component in its own section instead of adding overrides at the end.

## 6. Image cards
- Every school has two cards, built by `npm run cards` (`tools/build-cards.js`) from the same data: 1080×1080 (`site/cards/<id>-square.png`, for posts) and 1200×630 (`<id>-wide.png`, the link preview). There's also a site-wide card, `overview-wide.png`.
- Each card shows: the school name, the change in large type in the cut or increase colour, one plain sentence, per-student change and ACT rank, 2026 vs 2027 bars, the source line with its access date (`accessed` in `data/site-config.json`) and the site name. The site-wide card shows the row of school buildings.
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
- **v1.4 (15 Dec):** planning report design: Jost, ink, stone, ochre and olive; hero cover with a row of school buildings; drawn distance map replaces the street map; school card as a spread under the hero; a funding standard note under the picker; four steps in a row instead of a scrolling story; sources folded; footer as a colophon; the mark is a school with a flag (was a house).
- **v1.5 (17 Dec):** "funding" replaces the noun "funds" ("less funding", "more funding"); the verb stays.
- **v1.6 (17 Dec):** petition signature count with its date, and the three backing MLAs; six more stories on the news page (38 in all); the news footer date moved into `data/site-config.json`.
- **v1.7 (20–21 Dec):** deep citation audit (replaced dead S19 Wisevoter and S38 archived PDF, re-cited `$25.5m` disability allocation to S14, added S45 for Mar–Apr 2027 final budgets, updated S17/S23 headlines and dates), petition count updated to `1,177`, news page expanded to `53` stories with OG/canonical/preload metadata, plus code and layout fixes (share URL query stripping, O'Connor Cooperative P–2 label, mobile per-student axis alignment, print card and SRS base-box contrast, `rel="noopener"` on source links).
- **v1.8 (21 Dec):** a second page, *How funding works* (the $1.2 billion and where it goes, how funding reaches a school, five years of budgets, the 2027 bridge, schools against the national standard, questions), with new sources S46 to S49; petition milestone bar and parliamentary next steps; news filters, tags and weekly chart; the main page reordered to lead with every school, then what is behind a school's number, then the standard; petition count `1,186`; 31 of 53 news links re-read.
- **v1.9 (21 Dec):** picture-first pass after feedback that the pages were dense. Five plain navigation labels; tabs renamed *Your school*, *Where funding goes*, *In the news*; sections reordered so a parent reaches what it means for students before the comparison tables; funding page renamed *Where the funding goes*, each chapter cut to a heading, one line, a picture and a closed "Details and sources"; the standard is called "the national standard" in the main flow; the petition panel and its steps cut to a few words each; "All the numbers" folded; text budget and story order written down above.
- **v1.9.1 (21 Dec):** visit counting with Cloudflare Web Analytics (no cookies or local storage; the snippet sits at the end of `site/index.html` between two comment markers and `tools/page-shell.js` copies it into the generated pages, so there is one place to change). Share pages (`site/s/*.html`) redirect at once and don't carry it; the visit is counted on the page they lead to. A one-line footer note says so. Counting is page views only: no events, so nothing records which school is picked or which button is pressed. If that changes, say so in the footer and README first.
- **v1.10 (21 Dec):** the petition gets its own page and a short summary on the main page, with the count in one place (`data/site-config.json`); a page for each of the 23 schools that prints on one A4 sheet with a QR code; a list of school pages for visitors without scripts; a link from each school to ACT Parents' School Funding Explorer (S50); a table and CSV under each chart; room kept for the card so the first screen no longer jumps (layout shift 0.58 to 0); plainer funding page (nine long sentences split, each closed box labelled by what is inside); `sitemap.xml`, `robots.txt` and a friendly `404.html`; the publishing workflow runs `npm run qa` first; README screenshots retaken.
- **v1.10.1 (21 Dec):** audit and clean-up, no change to any budget figure. On the funding page's "Seen from the top" bar the dashed standard line ran through the Australian Government's label on wide screens and its key split across lines on phones: the label inside the Australian Government's segment is gone, the key now shows at every width, and each key entry (swatch and words) stays together. The axis minus on the dot chart matches the minus used everywhere else. Throsby School's website dropped its logo, so its crest entry is removed and it shows initials. `npm run petition` now also rebuilds the funding page, because that page's source list repeats the petition count. One unused style rule removed. Petition count 1,193.
- **v1.10.2 (22 Dec):** licence and refresh, no change to any budget figure. Tamdrin's own work moves from MIT and CC BY 4.0 to "© 2026 Tamdrin. All rights reserved." (Arun's decision; `LICENSE` holds the terms, `LICENSE-CONTENT.md` is gone, and the footer says "Code and data are public to read"). The funding page and every school page now credit the ACT Government's figures and the Australian Government's funding standard amounts under CC BY 4.0, as the main page already did for the ACT figures (the funding page copies the main page's note, so there is one place to change it); `npm run qa` checks it. Petition count 1,203, countdown wording "passed 1,200 signatures". The validation record keeps only the latest checks.
- **v1.10.3 (23 Dec):** re-validation, no visible change. `.gitattributes` keeps line endings consistent between Windows and Linux; the dialogs' close buttons say `type="submit"`.
- **v1.10.5 (23 Dec):** two fixes from use. Funding per student: on desktop the Gungahlin tag ran over long school names and was itself cut to "Gunga...", because the trimming rule hit the tag instead of the name; the name column is wider and the name, not the tag, is what gets trimmed. "Write the email": the bare `mailto:` link asked which app to use and then did nothing on computers without an email app, so it now opens a choice of Gmail, Outlook.com, the email app, or copy and paste.
- **v1.10.4 (23 Dec):** Google Search Console verification file (`site/google6a6a436cd477c19d.html`), kept out of the sitemap; `npm run qa` checks it is still there. The publishing workflow moved to current action versions and Node.js 24 (Arun's commit `b904c61`).
