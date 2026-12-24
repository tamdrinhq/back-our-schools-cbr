<p align="center">
  <img src="site/cards/overview-wide.png" alt="Back Our Schools CBR: the 2027 budget changes for Canberra's inner north public schools" width="720">
</p>

<h1 align="center">Back Our Schools CBR</h1>

<p align="center">
  <b>See what the 2027 ACT public school budgets mean for your school.</b><br>
  A map of Canberra's inner north public schools, explained in plain English, with every figure linked to its source.
</p>

<p align="center">
  <a href="https://tamdrinhq.github.io/back-our-schools-cbr/">View the site</a> |
  <a href="#how-it-works">How it works</a> |
  <a href="#run-it-yourself">Run it yourself</a> |
  <a href="research/SOURCES.md">Sources</a>
</p>

---

## What it does

<p align="center">
  <img src="docs/screenshot-desktop.png" alt="The site on a laptop: the headline, a row of school icons, the school picker and a map of schools by distance from the City Centre" width="860">
</p>

| Feature | What it does |
|---|---|
| **Map of every school** | Shows the 11 inner north public schools by distance from the City Centre. The Gungahlin schools that feed them are a layer you can switch on. |
| **Your school, explained** | Pick a school to see its 2027 budget against what it expects to spend in 2026. It also shows the change per student and where the school ranks among all 92 ACT public schools. |
| **Where the funding goes** | A second page that tells the story with pictures, each with its details and sources folded under it: where the $1.2 billion goes, how funding reaches a school, five years of budgets, the 2027 reshuffle as a waterfall, and where schools sit against the national standard. On the main page, a bar shows where the chosen school's change comes from. |
| **The national funding standard** | For each school, its budget per student beside the Schooling Resource Standard (SRS) base amount, with what that does and doesn't show and a question to ask. A short note under the school picker gives the answer for the chosen school. |
| **In the news** | A separate page listing news and opinion about the 2027 budgets, newest first, with a link to each publisher. Filter by type (news, opinion, editorial, letters, government statement) and by access (free or subscription). |
| **Petition** | Its own page for the Assembly e-petition (ACT residents, closes 28 January 2027): what it asks, the signature count with the date it was read, a milestone bar, what happens next in the Assembly, and the key dates as a calendar file. A short version sits on the main page. The buttons hide themselves after it closes. |
| **A page for each school** | One page for each of the 23 schools (`site/school/`): its change, funding per student, and place against the funding standard, with a QR code to the full guide. It prints on one A4 sheet, for a P&C noticeboard, and works without JavaScript. |
| **Tables and downloads** | Every chart has a "View as a table" box and a CSV of the same numbers (`site/data/`). Under a school's card, a link goes to ACT Parents' School Funding Explorer for the budget year by year. |
| **Every figure sourced** | Every number has a small link (S1, S12…) to the official page or news report it comes from. |
| **Shareable image cards** | Each school has a square and a wide image, ready for Facebook, Instagram or a P&C group. The wide image is also the preview when someone shares a link. |
| **What it means for students** | Shows what the cuts can mean in class: fewer learning support assistants, bigger classes, support that moves. Includes Majura's reported LSA numbers, what the evidence says, the government's view and questions to ask your school. |
| **Funding per student** | Each school's budget per student in 2026 and 2027, with its rank among all 92 ACT public schools, as a chart and in the table. |
| **What each school reports** | Where a school community has said publicly what the cut means (for example fewer learning support assistants), it shows on that school's card with its source. |
| **What you can do** | Sign the petition. Write to the five MLAs for your school's electorate (Kurrajong or Yerrabi) with its figures filled in, from Gmail, Outlook.com, your email app, or by copy and paste. Also: share your school's image card, and copy a motion for your P&C. |

<p align="center">
  <img src="docs/screenshot-phone.png" alt="The site on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshot-phone-card.png" alt="The image card pop-up on a phone, with a Download button" width="260">
</p>

<p align="center">
  <img src="docs/screenshot-every-school.png" alt="Every school side by side: a bar for each school's budget change" width="860">
</p>

<sub>These screenshots were taken offline, so school crests show as initials. The live site loads the crests.</sub>

## How it works

```mermaid
flowchart LR
  A["ACT Government tables<br/>(S1, S2, S42)"] -->|copied from a browser| B["data/*.csv"]
  B -->|npm run data| C["site/data.js<br/>changes, per-student<br/>figures and ranks"]
  D["data/site-config.json<br/>addresses, petition count,<br/>checked dates"] --> E
  C --> E["npm run build<br/>tools/build-*.js"]
  E --> F["site/<br/>every page"]
  C -->|npm run cards| G["site/cards/<br/>image cards"]
  F --> H["npm run qa<br/>automated checks"]
  G --> H
  H -->|only if all pass| I["GitHub Pages"]
```

- **A plain static site.** It's only HTML, CSS and JavaScript, with no server and nothing to compile. It runs free on GitHub Pages.
- **The map** is drawn by the page itself, as SVG, from each school's location. It shows distance from the City Centre rather than streets, and needs no map library or tiles.
- **The measure** is the ACT Government's own comparison: the projected 2027 budget against projected 2026 spending. See [`data/METHODOLOGY.md`](data/METHODOLOGY.md).
- **Fonts** are Jost (headlines, numbers and buttons) and Atkinson Hyperlegible Next (text), self-hosted from `site/fonts/`. The design system is in [`DESIGN.md`](DESIGN.md).

## Run it yourself

**Preview.** Download or clone the repository and double-click `site/index.html`. Nothing else is needed.

**Publish on GitHub Pages.** The repository includes a workflow, [`.github/workflows/pages.yml`](.github/workflows/pages.yml), that runs `npm run qa` on every push to `main` and, only if every check passes, publishes the `site/` folder. If a check fails, nothing is published and the live site stays as it was; open the run under the **Actions** tab to see which check failed.
1. In the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
2. Push to `main`.
3. Check the **Actions** tab. When the run turns green, the site is live at the address it shows.

**Set the site address (one place only).** Edit [`data/site-config.json`](data/site-config.json):

```json
{
  "siteUrl": "https://tamdrinhq.github.io/back-our-schools-cbr/",
  "repoUrl": "https://github.com/tamdrinhq/back-our-schools-cbr"
}
```

Then run `npm run build` and `npm run cards` (the address is printed on the image cards).

**One-off setup for the tools.** Install [Node.js](https://nodejs.org), then in the project folder run:

```bash
npm install
```

This installs what the tools need (`puppeteer-core`, `axe-core` and `qrcode`) into `node_modules/`, which git ignores. `package-lock.json` is committed so the publishing workflow installs the same versions. The tools find Chrome or Edge by themselves on Windows, macOS and Linux.

```bash
npm run build       # after any change in data/ or to the wording: rebuild every page
npm run qa          # run the checks
npm run cards       # redraw the image cards: only if a budget figure, a school's name or the site address changes
```

`npm run build` runs these in order, and each works by itself: `data` (every sum), the shared parts of `site/index.html`, `petition`, `funding`, `news`, `schools` and `sitefiles`.

If your browser is somewhere unusual, pass its path, for example `npm run qa -- "C:\Program Files\Google\Chrome\Application\chrome.exe"`.

The checks cover the figures against the data files, every citation, accessibility (axe-core, on desktop, tablet and phone), layout at up to nine widths, touch sizes, the school picker, sharing, the emails, the petition's dates, each school page (one printed A4 sheet), tables, CSVs and the publishing workflow. They also rebuild the whole site in a temporary copy and fail if any page differs from its source. Each check prints `PASS` or `FAIL`, and the run exits with 1 if anything fails. The list is at the top of `tools/qa.js`.

### Common updates

After each one, run `npm run build` and `npm run qa`.

| To change | Edit |
|---|---|
| **The petition count** | `petition.count` and `petition.read` in [`data/site-config.json`](data/site-config.json). When it passes a new hundred, also raise "passed N signatures" in the countdown in `site/index.html` |
| **News** | Add a row to [`data/news.csv`](data/news.csv), and set `newsChecked` in the config |
| **A budget figure** | `data/inner-north-school-budgets.csv` for our 23 schools and `data/act-all-schools.csv` for all 92. The build stops if the two disagree. Then run `npm run cards` too. The government pages block automated downloads, so copy their tables from a browser |
| **The funding standard's amounts** | The two numbers at the top of `tools/build-data.js` |
| **When the figures were last checked** | `checked` in the config. It updates every page |
| **What a school reports** | [`site/impacts.js`](site/impacts.js), after reading [`research/school-impacts.md`](research/school-impacts.md) |
| **An MLA** | `MEMBERS` in `site/app.js`, and the list and email link under "Email your five MLAs" in `site/index.html` |
| **Words on the main page** | `site/index.html`, outside the blocks marked "generated" |
| **Words on another page** | Its generator: `tools/build-funding.js`, `build-petition.js`, `build-schools.js` or `build-news.js` |
| **A source** | The list in `site/index.html` (the other pages copy from it) and [`research/SOURCES.md`](research/SOURCES.md) |

Record each full check in [`research/VALIDATION.md`](research/VALIDATION.md).

## What's in the folder

```
site/                 the website (this folder is what gets published)
  index.html          the main page: written by hand, except the blocks marked "generated"
  funding.html  petition.html  news.html  404.html      generated
  school/  s/         a page and a share page for each school     generated
  data.js  data/      the schools, and the CSV downloads          generated
  key-dates.ics  sitemap.xml  robots.txt                          generated
  cards/              image cards (npm run cards)                 generated
  styles.css          the design, one set of rules for each component
  common.js           formats, the funding standard sum, copying and sharing (also used by tools/)
  card.js             the school card and the first screen (also used by tools/)
  app.js              the main page: picker, map, charts, email
  petition.js  news.js   petition dates and sharing; news filters
  impacts.js  logos.js   what schools report; school crests
  google6a6a436cd477c19d.html   Google Search Console's ownership check; keep it as is
  fonts/  icons/  brand/
data/                 the figures as published, the news list, the settings, and METHODOLOGY.md
tools/                build-*.js write the pages, qa.js checks them; shared.js, page-shell.js and csv.js are helpers
research/             SOURCES.md, VALIDATION.md (the last full check), school-impacts.md, DESIGN-RESEARCH.md (open ideas)
docs/                 screenshots for this README
.github/workflows/    checks and publishes the site
DESIGN.md             design system
TODO.md               open items
LICENSE               copyright, and the terms of the material that isn't ours
```

## Principles

- **Every figure is cited.** If we can't source it, it doesn't go on the site.
- **Firm but fair.** The site is about the ACT Government's budget decisions, not about principals or teachers.
- **Plain English.** If a parent can't follow it in a minute, we rewrite it.
- **Accessible.** It works with a keyboard, on a phone and with a screen reader, and the accessibility scan finds no violations.
- **Independent and non-partisan.** Code and data are public to read.
- **No tracking of people.** The site sets no cookies and stores nothing in your browser. Visits are counted with Cloudflare Web Analytics, which uses no cookies or local storage and doesn't follow individual visitors (the snippet is in `site/index.html`, and the generated pages copy it). We don't record which school anyone picks or which buttons they press. `npm run qa` checks the snippet is on every page and that test runs don't send visits to it.

## Copyright and credits

| What | Terms |
|---|---|
| Code, wording, data, calculations, image cards and screenshots (not the crests or headlines shown in them, and not the government figures or map locations inside the data) | © 2026 Tamdrin. All rights reserved. See [LICENSE](LICENSE). |
| ACT Government budget, census and Budget paper figures (S1, S2, S42, S46) | © Australian Capital Territory, [CC BY 4.0](https://www.act.gov.au/copyright). We selected, combined and calculated from it. The ACT Government doesn't endorse this site. |
| Schooling Resource Standard amounts (S41) | © Commonwealth of Australia (Department of Education), [CC BY 4.0](https://www.education.gov.au/using-site/copyright). The Australian Government doesn't endorse this site. |
| School crests | Belong to each school. **Not licensed for reuse.** |
| Tamdrin name and logo | © 2026 Tamdrin. All rights reserved. |
| School locations | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) |
| Fonts | [Jost](https://github.com/indestructible-type/Jost) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), SIL Open Font License |

The site credits the government figures on every page that uses them. News sources are listed in [`research/SOURCES.md`](research/SOURCES.md). They stay the publishers' copyright. The full details are in [`LICENSE`](LICENSE).

<p align="center"><br>Made with ❤️ by <a href="https://tamdrin.com.au"><b>Tamdrin</b></a></p>
