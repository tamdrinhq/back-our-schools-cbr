// Writes, for each of the 23 schools:
//   site/school/<id>.html   its own page: works without JavaScript, prints on one A4 sheet, carries a QR code to its share link
//   site/s/<id>.html        its share page: shows the school's image card in link previews, then opens the main page at that school
// and the list of school pages in site/index.html for visitors who have JavaScript turned off.
// Run:  npm run schools        (needs:  npm install  once)
// The figures come from site/data.js and the formats and sums from site/common.js, the same files the school card uses.
const fs = require('fs'), path = require('path');
const QRCode = require('qrcode');
const { ROOT, config, readSchools, updateIndex, block } = require('./shared');
const { esc, money, mill, pct, gapPct, ord, isSpecialist, againstStandard } = require('../site/common.js');
const { page } = require('./page-shell');
const { SCHOOLS, SRS } = readSchools();
const sup = (...ids) => ids.map(i => `<sup class="src"><a href="index.html#${i}">${i === 'M' ? 'calc' : i}</a></sup>`).join('');

// The words that both of a school's pages use.
function words(s) {
  const c = s.change, word = c.dollars < 0 ? 'less' : 'more', perStudent = money(c.perStudent2027 - c.perStudent2026);
  return { word, perStudent, title: `${s.name}: ${pct(c.percent)} in its 2027 budget`, line: `${mill(c.dollars)} ${word} than it expects to spend in 2026` };
}

const QUESTIONS = ['How much learning support assistant time will my child\'s class have?', 'What adjustments will my child get, and from whom?', 'Will small group programs continue?'];

async function schoolPage(s) {
  const c = s.change, b27 = s.budgets['2027'], b26 = s.budgets['2026'].projActual, less = c.dollars < 0;
  const { word, perStudent, title, line } = words(s);
  const shareUrl = `${config.siteUrl}s/${s.id}.html`;
  const qr = (await QRCode.toString(shareUrl, { type: 'svg', margin: 4, errorCorrectionLevel: 'M', color: { dark: '#15304B', light: '#FFFFFF' } }))
    .replace('<svg ', `<svg class="qr" role="img" aria-label="QR code that opens ${esc(shareUrl.replace('https://', ''))}" `);
  // Two labelled bars drawn to the same scale.
  const bars = (format, ...rows) => {
    const widest = Math.max(...rows.map(([, v]) => v));
    return `<div class="sp-bars">${rows.map(([label, v, cls]) => `<div class="bd-row"><div class="lbl"><span>${label}</span><span>${format(v)}</span></div><div class="bd-bar"><span class="${cls}" style="width:${(v / widest * 100).toFixed(1)}%"></span></div></div>`).join('')}</div>`;
  };

  let standard = `<p class="sp-v">A specialist school, so the funding standard's base amount isn't a useful comparison.${sup('S41')}</p>`;
  if (!isSpecialist(s)) {
    const r = againstStandard(s, SRS), below = r.percent < 0;
    standard = `<p class="sp-v"><b class="${below ? 'cut' : 'up'}">${gapPct(r.percent)}</b> ${below ? 'below' : 'above'} the funding standard's base amount${sup('M')}</p>
      ${bars(money, [`School budget per ${r.who}, 2027`, r.perStudent, below ? 'c-below' : 'c-above'], ['Standard\'s base amount per student, 2027', r.basePerStudent, 'c-base'])}
      <p class="sp-fine">Base amounts are estimates for 2027, before the extras for student need.${r.preschool ? ` The ${r.preschool} preschool children aren't counted.` : ''} This doesn't show that students are funded below the standard: across its whole public school system the ACT funds above it.${sup('S1', 'S3', 'S41', 'S42')}</p>`;
  }

  const main = `<main id="main" class="school-page">
  <div class="wrap sp">
    <p class="sp-crumb"><a href="index.html#${esc(s.id)}">See this school with the map and every other school</a></p>
    <header class="sp-head">
      <h1>${esc(s.name)}${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</h1>
      <p class="sp-meta">${esc(s.type)}, ${esc(s.suburb)}, ${b27.enrol.toLocaleString('en-AU')} students${sup('S1')}</p>
    </header>
    <section class="sp-change" aria-label="2027 budget compared with 2026 spending">
      <div class="sp-lead"><p class="delta ${less ? 'cut' : 'up'}">${pct(c.percent)}</p><p class="sp-sub"><strong>${mill(c.dollars)} ${word}</strong> in 2027 than it expects to spend in 2026, about ${perStudent} ${word} per student.${sup('S1', 'S2', 'M')}</p></div>
      ${bars(mill, ['2026 spending (projected)', b26, 'c-base'], ['2027 budget (projected)', b27.total, less ? 'c-below' : 'c-above'])}
    </section>
    <dl class="sp-facts">
      <div><dt>2027 budget</dt><dd>${mill(b27.total)}${sup('S1')}</dd></div>
      <div><dt>2026 spending</dt><dd>${mill(b26)}${sup('S2')}</dd></div>
      <div><dt>Per student, 2027</dt><dd>${money(c.perStudent2027)}<span class="dd-note">${ord(c.perStudentRank)} of 92${sup('S1', 'M')}</span></dd></div>
      <div><dt>${less ? 'Reduction rank' : 'Across the ACT'}</dt><dd>${less ? ord(c.cutRank) : 'Gets more'}<span class="dd-note">${less ? (c.cutRank === 1 ? 'largest of 92' : 'of 92 schools') : 'than it spends in 2026'}${sup('M')}</span></dd></div>
    </dl>
    <p class="sp-more">This school's budget since 2023, and similar schools side by side: <a href="https://www.actparents.org.au/images/school-funding-explorer/index.html" rel="noopener">ACT Parents' School Funding Explorer</a>.${sup('S50')}</p>
    <section class="sp-standard" aria-labelledby="spStd">
      <h2 id="spStd">Against the national funding standard</h2>
      ${standard}
    </section>
    <section class="sp-do" aria-labelledby="spDo">
      <h2 id="spDo">What you can do</h2>
      <ul>
        <li data-petition-open>Sign the Assembly petition, if you live in the ACT. It is open until 28 January 2027. <a href="petition.html">What it asks</a>${sup('S43')}</li>
        <li>Ask your school:<ul class="sp-q">${QUESTIONS.map(q => `<li>${q}</li>`).join('')}</ul></li>
        <li>Write to the five MLAs for ${s.electorate}. The full guide has the email ready. <a href="index.html#${esc(s.id)}">Open it</a></li>
      </ul>
    </section>
    <aside class="sp-qrbox">
      ${qr}
      <p><strong>Scan to see the full guide.</strong> ${esc(shareUrl.replace('https://', ''))}</p>
      <button class="btn" type="button" id="printBtn" hidden>Print this page</button>
    </aside>
    <p class="sp-src">2027 figures are projections until the February 2027 census, and 2026 spending is a projection too. Sources: ACT Government school budgets${sup('S1')} and past budgets${sup('S2')}, checked ${esc(config.checked)}; Schooling Resource Standard${sup('S41')}; ACT schools census, February 2026${sup('S42')}. ACT figures © Australian Capital Territory and the standard's amounts © Commonwealth of Australia, used under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. The full list and the method are on the <a href="index.html#sources">main page</a>. ${esc(config.siteName)} is independent and non-partisan.</p>
  </div>
</main>`;

  return page({
    title, file: `school/${s.id}.html`, current: 'index.html', main, root: '../', note: 'tools/build-schools.js from site/data.js',
    description: `${line}. About ${perStudent} ${word} per student. The school's 2027 budget, the national funding standard and what you can do.`,
    image: `cards/${s.id}-wide.png`, imageAlt: `${title}. ${line}.`,
    // The print button is hidden until a script can make it work.
    scripts: `\n<script src="common.js"></script>\n<script src="petition.js"></script>\n<script>(b=>{b.hidden=false;b.onclick=()=>print()})(document.getElementById('printBtn'))</script>`
  });
}

// Facebook and others read a link's preview from the page itself and ignore anything after "#", so each school needs a real page
// to carry its image card. Visitors are sent straight on. Search engines are pointed to the school's own page instead.
function sharePage(s) {
  const { word, perStudent, title, line } = words(s), card = `${config.siteUrl}cards/${s.id}-wide.png`;
  const description = `${line}. About ${perStudent} ${word} per student. See every inner north school, with sources.`;
  return `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(config.siteName)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(config.siteUrl)}school/${esc(s.id)}.html">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(config.siteName)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(config.siteUrl)}s/${esc(s.id)}.html"><meta property="og:image" content="${esc(card)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}. ${esc(line)}.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(card)}">
<link rel="icon" href="../favicon.ico" sizes="32x32"><link rel="icon" href="../icons/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png">
<meta http-equiv="refresh" content="0; url=../#${esc(s.id)}">
</head><body><p><a href="../#${esc(s.id)}">${esc(title)}. Open ${esc(config.siteName)}</a></p>
<script>location.replace('../#${esc(s.id)}')</script></body></html>
`;
}

(async () => {
  for (const folder of ['school', 's']) fs.mkdirSync(path.join(ROOT, 'site', folder), { recursive: true });
  for (const s of SCHOOLS) {
    fs.writeFileSync(path.join(ROOT, 'site/school', s.id + '.html'), await schoolPage(s));
    fs.writeFileSync(path.join(ROOT, 'site/s', s.id + '.html'), sharePage(s));
  }

  const list = group => `<ul class="nojs-list">
            ${SCHOOLS.filter(s => s.group === group).map(s => `<li><a href="school/${esc(s.id)}.html">${esc(s.name)}</a> <span>${pct(s.change.percent)}</span></li>`).join('\n            ')}
          </ul>`;
  updateIndex([block('school-links', 'tools/build-schools.js', `      <noscript>
        <div class="nojs">
          <p><strong>The school picker and the map need JavaScript.</strong> Every school has its own page without it. Each shows the 2027 budget change, with sources.</p>
          ${list('inner-north')}
          <p class="nojs-more"><strong>Gungahlin feeder schools</strong></p>
          ${list('feeder')}
        </div>
      </noscript>`)]);
  console.log(`wrote ${SCHOOLS.length} school pages, ${SCHOOLS.length} share pages and the no-script school list in site/index.html`);
})();
