<p align="center">
  <img src="site/cards/overview-wide.png" alt="Back Our Schools CBR: the 2027 budget changes for Canberra's inner north public schools" width="720">
</p>

<h1 align="center">Back Our Schools CBR</h1>

<p align="center">
  <b>See what the 2027 ACT public school budgets mean for your school.</b><br>
  A map of Canberra's inner north public schools, explained in plain English, with every figure linked to its source.
</p>

<p align="center">
  <a href="https://tamdrinhq.github.io/back-our-schools-cbr/">View the site</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#run-it-yourself">Run it yourself</a> ·
  <a href="research/SOURCES.md">Sources</a>
</p>

---

## What it does

<p align="center">
  <img src="docs/screenshot-desktop.png" alt="The site on a laptop: headline, school picker, map of schools and the school's budget card" width="860">
</p>

| Feature | What it does |
|---|---|
| 🗺️ **Map of every school** | Shows the 11 inner north public schools. The Gungahlin schools that feed them are a layer you can switch on. |
| 🏫 **Your school, explained** | Pick a school to see its 2027 budget against what it expects to spend in 2026. It also shows the change per student and where the school ranks among all 92 ACT public schools. |
| 📖 **How the money works** | Four short steps explain where the money comes from and what changes. A small map and a bar change as you scroll through them. |
| 🔗 **Every figure sourced** | Every number has a small link (S1, S12…) to the official page or news report it comes from. |
| 🖼️ **Shareable image cards** | Each school has a square and a wide image, ready for Facebook, Instagram or a P&C group. The wide image is also the preview when someone shares a link. |
| 🎒 **What it means for students** | Shows what the cuts can mean in class: fewer learning support assistants, bigger classes, support that moves. Includes Majura's reported LSA numbers, what the evidence says, the government's view and questions to ask your school. |
| 💲 **Funding per student** | Each school's budget per student in 2026 and 2027, ranked across all 23 schools, as a chart and in the table. |
| 📋 **What each school reports** | Where a school community has said publicly what the cut means (for example fewer learning support assistants), it shows on that school's card with its source. |
| ✉️ **What you can do** | One tap opens an email to all five local MLAs with your school's figures filled in. Also: share your school's image card, and copy a motion for your P&C. |

<p align="center">
  <img src="docs/screenshot-phone.png" alt="The site on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshot-phone-card.png" alt="The image card pop-up on a phone, with a Download button" width="260">
</p>

<p align="center">
  <img src="docs/screenshot-every-school.png" alt="Every school side by side: a bar for each school's budget change" width="860">
</p>

<sub>These screenshots were taken offline, so the map shows its simplified fallback and school crests show as initials. The live site loads the full map and the crests.</sub>

## How it works

```mermaid
flowchart LR
  A["ACT Government<br/>school budget pages<br/>(S1, S2)"] -->|copied from a browser| B["data/<br/>JSON · CSV · GeoJSON"]
  B --> C["site/data.js"]
  C --> D["site/index.html<br/>the website"]
  E["data/site-config.json<br/>site address"] --> F["tools/build-cards.js"]
  C --> F
  F --> G["site/cards/<br/>image cards"]
  F --> H["site/s/<br/>share pages"]
  F --> D
  D --> I["tools/qa.js<br/>automated checks"]
```

- **A plain static site.** It's only HTML, CSS and JavaScript, with no server and nothing to compile. It runs free on GitHub Pages.
- **The map** uses [MapLibre](https://maplibre.org) with free [OpenFreeMap](https://openfreemap.org) tiles (no API key). If the tiles can't load, it draws a simplified map instead.
- **The measure** is the ACT Government's own comparison: the projected 2027 budget against projected 2026 spending. See [`data/METHODOLOGY.md`](data/METHODOLOGY.md).
- **Fonts** are Newsreader (headlines and big numbers) and Atkinson Hyperlegible Next (everything else), self-hosted from `site/fonts/`. The design system is in [`DESIGN.md`](DESIGN.md).

## Run it yourself

**Preview.** Download or clone the repository and double-click `site/index.html`. Nothing else is needed.

**Publish on GitHub Pages.** The repository includes a workflow, [`.github/workflows/pages.yml`](.github/workflows/pages.yml), that publishes the `site/` folder on every push to `main`.
1. Make sure the workflow file is at `.github/workflows/pages.yml`. If it's missing, copy [`tools/pages-workflow.yml`](tools/pages-workflow.yml) there. Then push to `main`.
2. In the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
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

This installs the two packages the tools need (`puppeteer-core` and `axe-core`) into `node_modules/`, which git ignores. The tools find Chrome or Edge by themselves on Windows, macOS and Linux.

```bash
npm run cards     # rebuild the image cards and share pages
npm run qa        # run the checks
```

If your browser is somewhere unusual, pass its path, for example `npm run qa -- "C:\Program Files\Google\Chrome\Application\chrome.exe"`.

The checks cover 4 screen sizes, accessibility (axe-core, at desktop, tablet and phone widths), citations, the school picker, sharing, the image pop-up, icons and link previews. Each check prints `PASS` or `FAIL`, and the run exits with 1 if anything fails.

**Update the figures.**
1. The ACT budget pages ([S1](https://www.act.gov.au/education-and-training/supporting-education-in-the-act/act-public-school-budgets), [S2](https://www.act.gov.au/education-and-training/supporting-education-in-the-act/act-public-school-budgets/past-school-budgets)) block automated downloads, so copy their tables from a browser.
2. Update `data/build_data.py` and regenerate the data files.
3. Re-run both tools.
4. Record the check in [`research/VALIDATION.md`](research/VALIDATION.md).

## What's in the folder

```
site/                 the website (this folder is what gets published)
  index.html          page structure and wording
  styles.css          design (one section per component)
  app.js              map, school picker, story, sharing, pop-up
  data.js             school data          (generated from data/)
  logos.js            school crest crops   (generated from data/school-logos.json)
  cards/  s/          image cards and share pages (generated by tools/build-cards.js)
  fonts/ icons/ brand/ vendor/
data/                 budget data, method, site address
tools/                build-cards.js, qa.js (run with npm run cards / npm run qa)
package.json          the two tools' packages, and the font packages the site's fonts come from
research/             SOURCES.md, VALIDATION.md, notes
docs/                 screenshots for this README
.github/workflows/    publishes site/ to GitHub Pages
DESIGN.md             design system
TODO.md               open items and parked content
```

## Principles

- **Every figure is cited.** If we can't source it, it doesn't go on the site.
- **Firm but fair.** The site is about the ACT Government's budget decisions, not about principals or teachers.
- **Plain English.** If a parent can't follow it in a minute, we rewrite it.
- **Accessible.** It works with a keyboard, on a phone and with a screen reader, and the accessibility scan finds no violations.
- **Independent and non-partisan.** Open data, open source.

## Credits and licence

| What | Licence |
|---|---|
| Code (`site/*.html`, `*.css`, `*.js`, `tools/`, `data/*.py`) | [MIT](LICENSE), © 2026 Tamdrin |
| Our wording, data, calculations, image cards and screenshots | [CC BY 4.0](LICENSE-CONTENT.md), © 2026 Tamdrin |
| ACT Government budget data (S1, S2) | © Australian Capital Territory, [CC BY 4.0](https://www.act.gov.au/copyright). We selected, combined and calculated from it. The ACT Government doesn't endorse this site. |
| School crests | Belong to each school. **Not licensed for reuse.** |
| Tamdrin name and logo | Tamdrin trademarks. **Not licensed for reuse.** |
| Map data | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL). Tiles by [OpenFreeMap](https://openfreemap.org). |
| Fonts | [Newsreader](https://github.com/productiontype/Newsreader) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), SIL Open Font License |
| MapLibre GL JS | 3-Clause BSD |

News sources are listed in [`research/SOURCES.md`](research/SOURCES.md). They stay the publishers' copyright. The full details are in [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).

<p align="center"><br>Made with ❤️ by <a href="https://tamdrin.com.au"><b>Tamdrin</b></a></p>
