// Writes one page per school, site/school/<id>.html, and the school links shown to visitors who have scripts turned off
// (a generated block in site/index.html).
// Each page works without JavaScript, prints on one A4 sheet, and carries a QR code to the school's share link.
// Run:  npm run schools        (needs:  npm install  once)
// The figures come from site/data.js and site/srs.js, the same files app.js reads, and the school card's wording is reused,
// so a school's page and its card on the main page agree (npm run qa checks that for every school).
// The header and footer are copied from site/index.html (tools/page-shell.js), so run it again after editing those.
const fs = require('fs'), path = require('path');
const QRCode = require('qrcode');
const { ROOT, config, esc, page } = require('./page-shell');
const SITE = path.join(ROOT, 'site');
const readSite = f => fs.readFileSync(path.join(SITE, f), 'utf8');
const dataJs = readSite('data.js'), srsJs = readSite('srs.js');
const S = JSON.parse(dataJs.slice(dataJs.indexOf('['), dataJs.lastIndexOf(']') + 1));
const SRS = JSON.parse(srsJs.slice(srsJs.indexOf('{'), srsJs.lastIndexOf('}') + 1));

const mill = n => '$' + (Math.abs(n) / 1e6).toFixed(2) + 'm';
const money = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-AU');
const pct = p => (p < 0 ? '−' : '+') + Math.abs(p).toFixed(1) + '%';
const sgnMill = n => (n < 0 ? '−' : '+') + mill(n);
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const gapPct = p => Math.abs(p).toFixed(1) + '%';
const sup = (...ids) => ids.map(i => `<sup class="src"><a href="index.html#${i === 'M' ? 'M' : i}">${i === 'M' ? 'calc' : i}</a></sup>`).join('');
const specialist = s => /specialist/i.test(s.type);

// The same sums as srs() in site/app.js: base amount for the school's K-6 and 7-12 students, against its 2027 budget.
function srs(s) {
  const [pre, k6, sec] = SRS.levels[s.id], n = k6 + sec, budget = s.budgets['2027'].total;
  const base = k6 * SRS.primary + sec * SRS.secondary;
  const who = k6 && sec ? 'K–10 student' : k6 ? (/P–2/.test(s.type) ? 'K–2 student' : 'K–6 student') : /11–12/.test(s.type) ? 'Year 11–12 student' : 'Year 7–10 student';
  return { pre, k6, sec, n, budget, base, who, per: budget / n, perBase: base / n, pct: (budget / base - 1) * 100 };
}
const IN = S.filter(s => s.group === 'inner-north');

const QUESTIONS = ['How much learning support assistant time will my child\'s class have?', 'What adjustments will my child get, and from whom?', 'Will small group programs continue?'];

async function schoolPage(s) {
  const c = s.change, b27 = s.budgets['2027'], b26 = s.budgets['2026'].projActual;
  const d = c['vs2026ProjectedActual_$'], p = c.vs2026ProjectedActual_pct, less = d < 0;
  const per = c.perStudent2027 - c.perStudent2026ProjActual;
  const shareUrl = `${config.siteUrl}s/${s.id}.html`;
  const qr = (await QRCode.toString(shareUrl, { type: 'svg', margin: 4, errorCorrectionLevel: 'M', color: { dark: '#15304B', light: '#FFFFFF' } }))
    .replace('<svg ', `<svg class="qr" role="img" aria-label="QR code that opens ${esc(shareUrl.replace('https://', ''))}" `);
  const max = Math.max(b26, b27.total);
  const bar = (label, v, cls) => `<div class="bd-row"><div class="lbl"><span>${label}</span><span>${mill(v)}</span></div><div class="bd-bar"><span class="${cls}" style="width:${(v / max * 100).toFixed(1)}%"></span></div></div>`;

  let standard;
  if (specialist(s)) {
    standard = `<p class="sp-v">A specialist school, so the funding standard's base amount isn't a useful comparison.${sup('S41')}</p>`;
  } else {
    const r = srs(s), below = r.pct < 0, mx = Math.max(r.per, r.perBase);
    const row = (label, v, cls) => `<div class="bd-row"><div class="lbl"><span>${label}</span><span>${money(v)}</span></div><div class="bd-bar"><span class="${cls}" style="width:${(v / mx * 100).toFixed(1)}%"></span></div></div>`;
    standard = `<p class="sp-v"><b class="${below ? 'cut' : 'up'}">${gapPct(r.pct)}</b> ${below ? 'below' : 'above'} the funding standard's base amount${sup('M')}</p>
      <div class="sp-bars">${row(`School budget per ${r.who}, 2027`, r.per, below ? 'c-below' : 'c-above')}${row('Standard\'s base amount per student, 2027', r.perBase, 'c-base')}</div>
      <p class="sp-fine">Base amounts are estimates for 2027, before the extras for student need.${r.pre ? ` The ${r.pre} preschool children aren't counted.` : ''} This doesn't show that students are funded below the standard: across its whole public school system the ACT funds above it.${sup('S1', 'S3', 'S41', 'S42')}</p>`;
  }

  const lead = less ? `<strong>${mill(d)} less</strong> in 2027 than it expects to spend in 2026, about ${money(per)} less per student.` :
    `<strong>${mill(d)} more</strong> in 2027 than it expects to spend in 2026, about ${money(per)} more per student.`;
  const title = `${s.name}: ${pct(p)} in its 2027 budget`;
  const desc = `${mill(d)} ${less ? 'less' : 'more'} than it expects to spend in 2026. About ${money(per)} ${less ? 'less' : 'more'} per student. The school's 2027 budget, the national funding standard and what you can do.`;

  const main = `<main id="main" class="school-page">
  <div class="wrap sp">
    <p class="sp-crumb"><a href="index.html#${esc(s.id)}">See this school with the map and every other school</a></p>
    <header class="sp-head">
      <h1>${esc(s.name)}${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</h1>
      <p class="sp-meta">${esc(s.type)}, ${esc(s.suburb)}, ${b27.enrol.toLocaleString('en-AU')} students${sup('S1')}</p>
    </header>
    <section class="sp-change" aria-label="2027 budget compared with 2026 spending">
      <div class="sp-lead"><p class="delta ${less ? 'cut' : 'up'}">${pct(p)}</p><p class="sp-sub">${lead}${sup('S1', 'S2', 'M')}</p></div>
      <div class="sp-bars">${bar('2026 spending (projected)', b26, 'c-base')}${bar('2027 budget (projected)', b27.total, less ? 'c-below' : 'c-above')}</div>
    </section>
    <dl class="sp-facts">
      <div><dt>2027 budget</dt><dd>${mill(b27.total)}${sup('S1')}</dd></div>
      <div><dt>2026 spending</dt><dd>${mill(b26)}${sup('S2')}</dd></div>
      <div><dt>Per student, 2027</dt><dd>${money(c.perStudent2027)}<span class="dd-note">${ord(c.actRankOf92_byPerStudent2027)} of 92${sup('S1', 'M')}</span></dd></div>
      <div><dt>${less ? 'Reduction rank' : 'Across the ACT'}</dt><dd>${less ? ord(c.actRankOf92_byPctCut) : 'Gets more'}<span class="dd-note">${less ? (c.actRankOf92_byPctCut === 1 ? 'largest of 92' : 'of 92 schools') : 'than it spends in 2026'}${sup('M')}</span></dd></div>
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
        <li>Write to your MLAs. The full guide has an email ready with this school's figures. <a href="index.html#${esc(s.id)}">Open it</a></li>
      </ul>
    </section>
    <aside class="sp-qrbox">
      ${qr}
      <p><strong>Scan to see the full guide.</strong> ${esc(shareUrl.replace('https://', ''))}</p>
      <button class="btn" type="button" id="printBtn" hidden>Print this page</button>
    </aside>
    <p class="sp-src">2027 figures are projections until the February 2027 census, and 2026 spending is a projection too. Sources: ACT Government school budgets${sup('S1')} and past budgets${sup('S2')}, accessed ${esc(config.accessed)}; Schooling Resource Standard${sup('S41')}; ACT schools census, February 2026${sup('S42')}. ACT figures © Australian Capital Territory and the standard's amounts © Commonwealth of Australia, used under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. The full list and the method are on the <a href="index.html#sources">main page</a>. ${esc(config.siteName)} is independent and non-partisan.</p>
  </div>
</main>`;

  const scripts = `\n<script src="petition.js"></script>\n<script>(function(){var b=document.getElementById('printBtn');if(b){b.hidden=false;b.onclick=function(){print()}}})()</script>`;
  return page({
    title, file: `school/${s.id}.html`, current: 'school', main, scripts, root: '../', note: 'tools/build-schools.js from site/data.js and site/srs.js',
    description: desc, image: `cards/${s.id}-wide.png`, imageAlt: `${title}. ${mill(d)} ${less ? 'less' : 'more'} than it expects to spend in 2026.`
  });
}

(async () => {
  fs.mkdirSync(path.join(SITE, 'school'), { recursive: true });
  for (const s of S) fs.writeFileSync(path.join(SITE, 'school', s.id + '.html'), await schoolPage(s));

  // The block for visitors without scripts: a plain list of the schools, each linked to its own page.
  const li = s => `<li><a href="school/${esc(s.id)}.html">${esc(s.name)}</a> <span>${pct(s.change.vs2026ProjectedActual_pct)}</span></li>`;
  const block = `<!-- school-links:start (generated by tools/build-schools.js; edit the script, not this block) -->
      <noscript>
        <div class="nojs">
          <p><strong>The school picker and the map need JavaScript.</strong> Every school has its own page without it. Each shows the 2027 budget change, with sources.</p>
          <ul class="nojs-list">
            ${IN.map(li).join('\n            ')}
          </ul>
          <p class="nojs-more"><strong>Gungahlin feeder schools</strong></p>
          <ul class="nojs-list">
            ${S.filter(s => s.group === 'feeder').map(li).join('\n            ')}
          </ul>
        </div>
      </noscript>
      <!-- school-links:end -->`;
  const file = path.join(SITE, 'index.html');
  let h = fs.readFileSync(file, 'utf8');
  const crlf = h.includes('\r\n'); h = h.replace(/\r\n/g, '\n');
  if (!/<!-- school-links:start[\s\S]*?<!-- school-links:end -->/.test(h)) { console.error('site/index.html has no school-links markers.'); process.exit(1); }
  h = h.replace(/<!-- school-links:start[\s\S]*?<!-- school-links:end -->/, () => block);
  fs.writeFileSync(file, crlf ? h.replace(/\n/g, '\r\n') : h);
  console.log(`wrote ${S.length} school pages in site/school/ and the no-script school list in site/index.html`);
})();
