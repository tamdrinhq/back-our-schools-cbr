# Back Our Schools CBR: design system (v0.5)

The look: a calm, trustworthy civic data site in the tradition of a good newspaper graphics desk.
The finding comes first, the map is the picture, and every number has a source.
It must read as non-partisan, so it avoids party colours (Labor red, Liberal blue, Greens green, independent teal).

## 1. Typography
Fraunces for headlines, Inter for everything else. Both are self-hosted from `site/fonts/` (variable woff2, Latin subset, SIL Open Font License), so the site makes no requests to Google Fonts.

| Role | Font | Weight | Size (desktop → mobile) | Line height |
|---|---|---|---|---|
| Display (hero headline) | Fraunces | 600 | 52 → 34px (clamp) | 1.05 |
| Section title (H2) | Fraunces | 600 | 36 → 28px | 1.15 |
| Card title (H3) | Fraunces | 600 | 20px | 1.25 |
| Big figure (KPI, school change) | Fraunces | 600, tabular | 40 → 32px | 1 |
| Body | Inter | 400 | 17px | 1.6 |
| UI / labels / buttons | Inter | 500 | 15px | 1.4 |
| Small / captions | Inter | 400 | 14px (never under 13px) | 1.5 |

- Fraunces brings warmth and a "civic newspaper" voice to headlines; Inter keeps figures, tables and controls crisp.
- Fraunces uses optical sizing (`font-optical-sizing: auto`), so large headlines get finer detail automatically.
- Only three weights: 400, 500 and 600. No all-caps body text (small group labels in the school picker are the one exception).
- All figures use tabular numbers (`font-variant-numeric: tabular-nums`).
- Line length is at most 68 characters.
- Fallbacks: Georgia for Fraunces, system UI for Inter.

## 2. Colour palette (v0.5: warmer)
| Token | Hex | Use |
|---|---|---|
| `--ink` | #14213D | Headings, primary buttons, the action band (navy) |
| `--ink-2` | #363F52 | Body text |
| `--muted` | #5A5F6B | Captions, secondary text |
| `--line` | #E6DFD3 | Borders, dividers |
| `--surface` | #FFFDF9 | Page background (paper white) |
| `--canvas` | #F5F0E7 | Alternate section background |
| `--card` | #FFFFFF | Cards, map, picker |
| `--gum` / `--gum-soft` | #3E6B5E / #E4EEE8 | Eucalyptus accent: step icons, link underlines. Never used for data. |
| `--navy-2` / `--navy-3` | #1F2D4D / #34425F | Cards and chips on the navy action band |
| `--cut` | #D4460B | Budget cut: marks and bars |
| `--cut-text` | #B23A08 | Cut figures as text (AA) |
| `--cut-soft` | #FDEEE6 | Cut tints, countdown band |
| `--up` | #4F46E5 | Budget increase: marks and bars |
| `--up-text` | #4338CA | Increase figures as text (AA) |
| `--up-soft` | #EEF0FF | Increase tints |
| `--wattle` | #F2B705 | Focus ring and Tamdrin underline only |

- Orange and indigo are a colour-blind-safe diverging pair, and neither is a party colour.
- The eucalyptus accent is a muted grey-green, used sparingly and never for data, so it doesn't read as a party colour.
- Colour is never the only signal. Figures always carry a − or + sign, and the legend uses words.

## 3. Imagery
- **No photos of children.** No stock photos.
- The three picture types:
  1. the map, which is the hero picture
  2. custom SVG data graphics, such as the budget breakdown
  3. a small set of line icons (inline SVG, 24px, 1.75px stroke, `currentColor`)
  4. school crests, shown small (24 to 44px) in a white circle on the map, in the school picker and in the bars. They are loaded from each school's own website and cropped with CSS (`data/school-logos.json`). If a crest can't load, the school's initials show instead.
- School voices appear as quote cards with a link to the public post, never screenshots.
- Map: MapLibre GL with OpenFreeMap "positron" vector tiles. These are free, need no API key and require OpenStreetMap attribution. If tiles or WebGL fail, the page draws its own SVG dot map instead.

## 4. Page sections (in order)
1. **Header:** wordmark, section links and a "Take action" button.
2. **Hero, above the fold:**
   - the finding as the headline and one supporting line
   - a school picker with crests (a custom accessible listbox; a native select can't show images)
   - three key figures
   - the map, with crest markers (ring colour = less or more money, size = budget) and a card for the chosen school
3. **Census countdown band (v0.5):** days until February (the census month), with "Write to your MLAs" and "Get your school's image". Hidden after February 2027.
4. **What's changing (story scroll, v0.5):** four plain-English steps on the left; a sticky picture on the right (a map that zooms from Canberra to the chosen school, and a money bar that shows formula funding, then the one-off top-up, then the 2027 budget against an outline of 2026 spending). On phones the picture sits above the steps. Motion is turned off under reduced-motion. A breakdown graphic for the chosen school follows.
4. **Every school:** diverging bars, with ACT rank.
5. **Voices from our schools:** quotes from public posts. Content pending.
6. **What you can do:** trimmed in v0.4 to two cards, "Write to your local MLAs" and "Raise it at your P&C". The full section is parked in `TODO.md`. The header "Take action" button still links here.
7. **Timeline.**
8. **All the numbers:** table plus CSV download.
9. **Sources and method.**
10. **Footer:** "Made with ❤️ by" followed by the Tamdrin wordmark logo (the logo is the name, so the word is not repeated; its alt text is "Tamdrin").

## 5. Components and spacing
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 72, 96px. Section padding is 72px on desktop and 48px on mobile.
- Radius: 16px for cards, 12px for inputs and buttons, 999px for pills.
- Shadow: one soft shadow (`0 1px 2px rgba(16,24,40,.06), 0 8px 24px -8px rgba(16,24,40,.12)`).
- Buttons are at least 44px tall. The primary button is ink with white text; the secondary is outlined.
- Content is at most 1200px wide. Coloured bands run full width.
- Breakpoints: 900px (hero and grids stack) and 600px (phone).
- Motion: one fade-in when the selected school changes. It is turned off under `prefers-reduced-motion`.

## 6. Image cards (v0.5)
- Every school has two cards, built by `tools/build-cards.js` from the same data: 1080×1080 (`site/cards/<id>-square.png`, for posts) and 1200×630 (`<id>-wide.png`, the link preview). There's also a site-wide card, `overview-wide.png`.
- Each card shows: the school name (Fraunces), the change in large type in the cut or increase colour, one plain sentence, per-student change and ACT rank, 2026 vs 2027 bars, the source line and the site name.
- Each school also has a share page, `site/s/<id>.html`, so links shared on Facebook show that school's card. The site address comes from `data/site-config.json`.

## 7. Citation pattern
Every figure is followed by a small source chip (`S1`, `S2`, `calc`). The chip links to its entry under Sources, which links to the original page.

## v0.6 refinements (7 Dec 2026)
- **Citations** are quiet superscripts (S1 · S2) in warm grey, with no boxes. Every figure still links to its source.
- **Section heads** are stacked: an optional small uppercase eyebrow in eucalyptus, then the heading, then the lead paragraph. Max width is 760px.
- **School card** layout, top to bottom: name and meta with two round icon buttons (image card, share); the big percentage beside the plain-English sentence; three facts separated by hairlines; a "Why it changes →" link with a wattle underline.
- **Image card pop-up** is a `<dialog>` with a Square/Wide switch, a preview, Download, and Share where the phone can share files. People never leave the page.
- **What you can do** sits on a navy band. The cards are translucent, with an icon, a 01/02 number, MLAs in a ruled list and a suggested P&C motion in a quote block.
- **Table** sits in a white card with a toolbar (units note, Download CSV). Past years are muted and the 2027 column is bold. On phones it shows only 2026, 2027 and change, and the school column stays fixed.
- **Footer** has two tiers: the site name, a short line and links on top; below a hairline, the check date and "Made with ❤️ by" the Tamdrin logo, which links to tamdrin.com.au.
- **Icons**: favicon.ico (32), icons/icon.svg, apple-touch-icon (180), 192/512 and maskable icons in site.webmanifest.

## v0.7 refinements (7 Dec 2026)
- The sources list shows each source's ID (S1, S12…) in eucalyptus as its marker, matching the citation links.
- On phones, each school name in "Every school" sits on its own line above its bar. Short names are used in bars and tables.
- styles.css has one rule set per component. Change a component in its own section rather than adding overrides at the end.
