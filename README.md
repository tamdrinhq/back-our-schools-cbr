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
| **Petition** | Its own page for the Assembly e-petition (ACT residents, closes 28 January 2027): what it asks, the signature count with the date it was read, a milestone bar, and what happens next in the Assembly. A short version sits on the main page. The buttons hide themselves after it closes. |
| **A page for each school** | One page for each of the 23 schools (`site/school/`): its change, funding per student, and place against the funding standard, with a QR code to the full guide. It prints on one A4 sheet, for a P&C noticeboard, and works without JavaScript. |
| **Tables and downloads** | Every chart has a "View as a table" box and a CSV of the same numbers (`site/data/`). Under a school's card, a link goes to ACT Parents' School Funding Explorer for the budget year by year. |
| **Every figure sourced** | Every number has a small link (S1, S12…) to the official page or news report it comes from. |
| **Shareable image cards** | Each school has a square and a wide image, ready for Facebook, Instagram or a P&C group. The wide image is also the preview when someone shares a link. |
| **What it means for students** | Shows what the cuts can mean in class: fewer learning support assistants, bigger classes, support that moves. Includes Majura's reported LSA numbers, what the evidence says, the government's view and questions to ask your school. |
| **Funding per student** | Each school's budget per student in 2026 and 2027, with its rank among all 92 ACT public schools, as a chart and in the table. |
| **What each school reports** | Where a school community has said publicly what the cut means (for example fewer learning support assistants), it shows on that school's card with its source. |
| **What you can do** | Sign the petition. Write to all five local MLAs with your school's figures filled in, from Gmail, Outlook.com, your email app, or by copy and paste. Also: share your school's image card, and copy a motion for your P&C. |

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
  A["ACT Government<br/>school budget pages<br/>(S1, S2)"] -->|copied from a browser| B["data/<br/>JSON, CSV, GeoJSON"]
  B --> C["site/data.js"]
  C --> D["site/index.html<br/>the website"]
  E["data/site-config.json<br/>site address"] --> F["tools/build-cards.js"]
  C --> F
  F --> G["site/cards/<br/>image cards"]
  F --> H["site/s/<br/>share pages"]
  F --> D
  C --> J["tools/build-schools.js<br/>build-petition.js<br/>build-funding.js<br/>build-news.js"]
  J --> K["school/, petition.html,<br/>funding.html, news.html"]
  D --> I["tools/qa.js<br/>automated checks"]
  K --> I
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

Then rebuild the cards and share pages. The same command also updates the link-preview tags in `site/index.html`.

**One-off setup for the tools.** Install [Node.js](https://nodejs.org), then in the project folder run:

```bash
npm install
```

This installs what the tools need (`puppeteer-core`, `axe-core`, `qrcode` and the two font packages) into `node_modules/`, which git ignores. `package-lock.json` is committed so the publishing workflow installs the same versions. The tools find Chrome or Edge by themselves on Windows, macOS and Linux.

```bash
npm run cards       # rebuild the image cards and share pages
npm run news        # rebuild the news page and its coverage table from data/news.csv
npm run funding     # rebuild the funding page, its tables and CSVs from the data files in data/
npm run petition    # rebuild the petition page, the main page's petition summary and the funding page's source list from data/site-config.json
npm run schools     # rebuild the 23 school pages and the school list shown without JavaScript
npm run sitefiles   # rebuild sitemap.xml, 404.html and robots.txt
npm run qa          # run the checks
```

If your browser is somewhere unusual, pass its path, for example `npm run qa -- "C:\Program Files\Google\Chrome\Application\chrome.exe"`.

The checks cover 4 screen sizes, accessibility (axe-core, at desktop, tablet and phone widths), citations, the school picker, sharing, the emails, the image pop-up, the funding standard figures, the petition's closing date and signature count, the news page, each school page (its figures against the card, its QR code, one printed A4 sheet), the tables and CSVs, the sitemap and 404 page, the room kept for the card while the page loads, the publishing workflow, icons, link previews, and that generated files match their sources. Each check prints `PASS` or `FAIL`, and the run exits with 1 if anything fails.

**Update the figures.**
1. The ACT budget pages ([S1](https://www.act.gov.au/education-and-training/supporting-education-in-the-act/act-public-school-budgets), [S2](https://www.act.gov.au/education-and-training/supporting-education-in-the-act/act-public-school-budgets/past-school-budgets)) block automated downloads, so copy their tables from a browser.
2. Update the figures in `data/build_data.py`, and the every-school table in `data/act-2027-all-schools.csv` (used for the ACT-wide ranks).
3. Regenerate, then check:

   ```bash
   python3 data/build_data.py .
   python3 data/add_per_student_rank.py   # also writes site/data.js and both CSV copies
   python3 data/build_srs.py
   npm run cards
   npm run qa
   ```
4. Record the check in [`research/VALIDATION.md`](research/VALIDATION.md).

**Add a news story.** Add a row to [`data/news.csv`](data/news.csv), set `newsChecked` in [`data/site-config.json`](data/site-config.json) to the date you checked the links, then run `npm run news`. It needs no other tools.

**Update the funding page.** The page is generated, so edit the figures in `data/act-2027-all-schools.csv` (S1), `data/act-2026-school-budgets.csv` (S2's 2026 table) and `data/act-budget-2026-27.json` (Budget Statement F, S46), or the wording in `tools/build-funding.js`, then run `npm run funding` and `npm run qa`. The generator stops with a message if the two budget tables stop matching school for school, or if a source it cites is missing from `site/index.html`.

**Update the petition count.** Change `petition.count` and `petition.read` in [`data/site-config.json`](data/site-config.json) and run `npm run petition`: it rewrites the petition page, the summary on the main page and the count in S43. Then update the `"passed N signatures"` floor in the countdown (`#countdown` in `site/index.html`) when a new hundred is crossed, and the check dates in the footer, and run `npm run qa`.

**Add or change a school page.** School pages are generated from `site/data.js` and `site/srs.js` by `npm run schools`, which also rewrites the school list that shows when JavaScript is off. Run `npm run sitefiles` afterwards so `sitemap.xml` lists every page.

**Update the funding standard figures.** Change the two base amounts in `data/build_srs.py` (or the year levels in `data/act-2026-census-by-level.csv`), then run `python3 data/build_srs.py`.

## What's in the folder

```
site/                 the website (this folder is what gets published)
  index.html          page structure and wording
  news.html           the news page        (generated from data/news.csv)
  news.js             the news filters     (the page works without it)
  funding.html        the funding page     (generated by tools/build-funding.js)
  petition.html       the petition page    (generated by tools/build-petition.js)
  petition.js         petition open/closed, steps and share button (used by the main page and petition page)
  school/             one page for each school, printable on A4 (generated by tools/build-schools.js)
  sitemap.xml  robots.txt  404.html   (generated by tools/build-sitefiles.js)
  google6a6a436cd477c19d.html   Google Search Console's ownership check; keep it as is (npm run qa checks it)
  styles.css          design (one section per component)
  app.js              map, school picker, funding standard note, sharing, pop-up
  data.js             school data          (generated from data/)
  impacts.js          school-reported impacts (see research/school-impacts.md)
  srs.js              funding standard     (generated by data/build_srs.py)
  logos.js            school crest crops   (a copy of data/school-logos.json)
  data/               downloadable CSVs: the budgets table (matches data/inner-north-school-budgets.csv) and one for each chart (generated with the funding and news pages)
  cards/  s/          image cards and share pages (generated by tools/build-cards.js)
  fonts/ icons/ brand/
data/                 budget data, census levels, news list, method, site address, build scripts
tools/                build-cards.js, build-news.js, build-funding.js, build-petition.js, build-schools.js, build-sitefiles.js, qa.js (npm run cards / news / funding / petition / schools / sitefiles / qa); page-shell.js (header, footer, sources, tables and CSVs shared by the generated pages) and csv.js are shared
package.json          the tools' packages, and the font packages the site's fonts come from
research/             SOURCES.md, VALIDATION.md, school-impacts.md, DESIGN-RESEARCH.md (ideas backlog)
docs/                 screenshots for this README
.github/workflows/    publishes site/ to GitHub Pages
DESIGN.md             design system
TODO.md               open items and parked content
LICENSE               copyright and the terms of the material that isn't ours
.gitattributes        keeps line endings the same on Windows and Linux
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
