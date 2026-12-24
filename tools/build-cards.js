// Draws a shareable image card for every school, and one for the whole site, by taking pictures of a small page in Chrome or Edge.
//   site/cards/<id>-square.png   1080x1080, for Facebook, Instagram and P&C group posts
//   site/cards/<id>-wide.png     1200x630, the picture shown when someone shares a link
//   site/cards/overview-wide.png the same, for the main page
// Run:  npm run cards   (only after a budget figure, a school's name or the site address changes)
// Colours and type follow site/styles.css (see DESIGN.md).
const fs = require('fs'), path = require('path');
const { ROOT, config, readSchools, launchBrowser } = require('./shared');
const { esc, money, mill, signedMill, pct, ord, SCHOOL_SOLID, SCHOOL_OUTLINE } = require('../site/common.js');
const SITE = path.join(ROOT, 'site');
const { SCHOOLS } = readSchools();
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(SITE, 'fonts', f)).toString('base64');
const DISPLAY = font('jost-latin-wght.woff2'), TEXT = font('atkinson-hyperlegible-next-latin-wght.woff2');
const host = config.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

// The mark, as in the header of site/index.html.
const MARK = '<svg viewBox="0 0 30 30"><path fill="#15304B" fill-rule="evenodd" d="M14.2 2h1.6v8.2L23 14.5V16h5.5v12h-27V16H7v-1.5l7.2-4.3zM3.8 19h3v3.5h-3zM8 19h2.7v3.5H8zM19.3 19H22v3.5h-2.7zM23.2 19h3v3.5h-3z"/><path fill="#DDA32B" d="M15.8 2.5H23v5h-7.2zM12.5 28v-7h5v7z"/></svg>';

// What each card says. picture is the drawing under or above the words: two bars for a school, the row of school buildings for the site.
function schoolCard(s) {
  const c = s.change, less = c.dollars < 0, word = less ? 'less' : 'more';
  const spending = s.budgets['2026'].projActual, budget = s.budgets['2027'].total, widest = Math.max(spending, budget);
  const row = (label, value, colour) => `<div class="row"><span>${label}</span><span class="tr"><i style="width:${(value / widest) * 100}%;background:${colour}"></i></span><span>${mill(value)}</span></div>`;
  const rank = !less ? 'One of the ACT public schools getting more'
    : c.cutRank === 1 ? 'The largest reduction of 92 ACT public schools' : `The ${ord(c.cutRank)} largest reduction of 92 ACT public schools`;
  return {
    heading: s.name, figure: pct(c.percent), colour: less ? '#9C3D20' : '#23594F',
    line: `${mill(c.dollars)} ${word} than it expects to spend in 2026`,
    detail: `About ${money(c.perStudent2027 - c.perStudent2026)} ${word} per student. ${rank}.`,
    bars: row('2026 spending', spending, '#8495A8') + row('2027 budget', budget, less ? '#B24A2B' : '#2D6A63')
  };
}
function overviewCard() {
  const inner = SCHOOLS.filter(s => s.group === 'inner-north'), falling = inner.filter(s => s.change.dollars < 0);
  return {
    heading: `${falling.length} of ${inner.length} inner north public schools have less funding in 2027`,
    figure: signedMill(falling.reduce((t, s) => t + s.change.dollars, 0)), colour: '#9C3D20',
    line: 'Less in total at those schools, 2027 budget vs 2026 spending',
    detail: 'See every school on the map, with sources, and what you can do.',
    buildings: inner.map((_, i) => (i < falling.length ? `<span class="cut">${SCHOOL_SOLID}</span>` : `<span>${SCHOOL_OUTLINE}</span>`)).join('')
  };
}

// The page that gets photographed. Sizes are set for the square card; k scales them down for the wide one.
function html(card, width, height) {
  const square = width === height, k = square ? 1 : 0.72;
  return `<!doctype html><meta charset="utf-8"><style>
  @font-face{font-family:D;src:url(${DISPLAY});font-weight:100 900}@font-face{font-family:I;src:url(${TEXT});font-weight:200 800}
  *{box-sizing:border-box}html,body{margin:0}
  body{width:${width}px;height:${height}px;background:#F8F8F4;font-family:I,sans-serif;color:#34475C;position:relative;overflow:hidden}
  .edge{position:absolute;left:0;right:0;top:0;height:${20 * k}px;background:#15304B}
  .in{position:absolute;inset:${80 * k}px ${80 * k}px ${60 * k}px;display:flex;flex-direction:column}
  .kick{font:500 ${27 * k}px D;color:#52616F}
  h1{font:400 ${(card.heading.length > 26 ? 62 : 74) * k}px/1.1 D;color:#15304B;margin:${16 * k}px 0 0;max-width:${square ? 900 : 1040}px;text-wrap:balance}
  .big{font:300 ${square ? 230 : 158}px/1 D;color:${card.colour};letter-spacing:-.02em;margin:${square ? 44 : 6}px 0 ${10 * k}px}
  .line{font:700 ${36 * k}px/1.3 I;color:#15304B;max-width:${square ? 900 : 940}px}.per{font:400 ${31 * k}px/1.35 I;margin-top:${8 * k}px}
  .bars{margin-top:${square ? 40 : 22}px;display:grid;gap:${14 * k}px;max-width:${square ? 'none' : '780px'}}
  .row{display:grid;grid-template-columns:${240 * k}px 1fr ${150 * k}px;align-items:center;gap:${16 * k}px;font:400 ${26 * k}px D;color:#15304B}
  .tr{height:${34 * k}px;background:#E1E4D8;overflow:hidden}.tr i{display:block;height:100%}
  .row span:last-child{text-align:right;font-variant-numeric:tabular-nums;font-weight:500}
  .houses{display:flex;gap:10px;margin:22px 0 4px}.houses~.big{font-size:112px;margin-top:8px}
  .houses svg{width:44px;height:44px;fill:none;stroke:#15304B;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}.houses .cut svg{fill:#B24A2B;stroke:none}
  .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:${30 * k}px;border-top:${3 * k}px solid #15304B;padding-top:${22 * k}px}
  .src{font:400 ${19 * k}px/1.45 I;color:#52616F;max-width:${square ? 540 : 640}px}
  .brand{text-align:right;font:500 ${28 * k}px D;color:#15304B;white-space:nowrap}.brand small{display:block;font:400 ${19 * k}px I;color:#52616F;margin-top:6px}
  .brand svg{display:inline-block;width:${30 * k}px;height:${30 * k}px;margin-right:${10 * k}px;vertical-align:${-4 * k}px}
  </style><body><div class="edge"></div><div class="in">
  <div class="kick">2027 ACT public school budget</div>
  <h1>${esc(card.heading)}</h1>
  ${card.buildings ? `<div class="houses">${card.buildings}</div>` : ''}
  <div class="big">${card.figure}</div>
  <div class="line">${esc(card.line)}</div>
  <div class="per">${esc(card.detail)}</div>
  ${card.bars ? `<div class="bars">${card.bars}</div>` : ''}
  <div class="foot"><div class="src">Source: ACT Government, ACT public school budgets (2027 projected) and past school budgets (2026 projected spending), accessed ${esc(config.cardsAccessed)}. 2027 figures are projections until the February 2027 census.</div>
  <div class="brand">${MARK}${esc(config.siteName)}<small>${esc(host)}</small></div></div>
  </div></body>`;
}

(async () => {
  const folder = path.join(SITE, 'cards');
  fs.mkdirSync(folder, { recursive: true });
  const browser = await launchBrowser(), p = await browser.newPage();
  async function draw(card, width, height, name) {
    await p.setViewport({ width, height });
    await p.setContent(html(card, width, height), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const spills = await p.evaluate(() => [...document.querySelectorAll('h1,.line,.per,.src,.brand,.big')]
      .filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().bottom > innerHeight).map(e => e.className || e.tagName));
    if (spills.length) console.warn(`${name}: text runs out of its box: ${spills.join(', ')}`);
    await p.screenshot({ path: path.join(folder, name) });
  }
  for (const s of SCHOOLS) {
    await draw(schoolCard(s), 1080, 1080, `${s.id}-square.png`);
    await draw(schoolCard(s), 1200, 630, `${s.id}-wide.png`);
  }
  await draw(overviewCard(), 1200, 630, 'overview-wide.png');
  await browser.close();
  console.log(`drew the image cards for ${SCHOOLS.length} schools and the site`);
})();
