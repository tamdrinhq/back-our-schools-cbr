// Builds a shareable image card for every school, plus a share page per school whose link preview shows the card.
//   site/cards/<id>-square.png  1080x1080, for Facebook / Instagram / P&C group posts
//   site/cards/<id>-wide.png    1200x630, the link preview (Open Graph) image
//   site/s/<id>.html            share page: shows the card in link previews, then opens the site at that school
// Run:  NODE_PATH=<dir with puppeteer-core> node tools/build-cards.js [path-to-chrome]
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..'), SITE = path.join(ROOT, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-config.json'), 'utf8'));
const src = fs.readFileSync(path.join(SITE, 'data.js'), 'utf8');
const S = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(SITE, 'fonts', f)).toString('base64');
const FR = font('fraunces-latin-opsz.woff2'), IN = font('inter-latin-wght.woff2');
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mill = n => '$' + (Math.abs(n) / 1e6).toFixed(2) + 'm';
const money = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-AU');
const pct = p => (p < 0 ? '−' : '+') + Math.abs(p).toFixed(1) + '%';
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const host = cfg.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

function facts(s) {
  const c = s.change, d = c['vs2026ProjectedActual_$'], p = c.vs2026ProjectedActual_pct, less = d < 0;
  const per = c.perStudent2027 - c.perStudent2026ProjActual;
  return {
    less, p: pct(p), col: less ? '#B23A08' : '#4338CA', bar: less ? '#D4460B' : '#4F46E5',
    line: `${mill(d)} ${less ? 'less' : 'more'} than it expects to spend in 2026`,
    per: `About ${money(per)} ${less ? 'less' : 'more'} per student`,
    rank: less ? `${c.actRankOf92_byPctCut === 1 ? 'The biggest cut' : 'The ' + ord(c.actRankOf92_byPctCut) + ' biggest cut'} of 92 ACT public schools` : `One of the ACT public schools getting more`,
    a: s.budgets['2026'].projActual, b: s.budgets['2027'].total,
  };
}
function html(s, W, H) {
  const f = facts(s), sq = W === H, max = Math.max(f.a, f.b);
  const k = sq ? 1 : 0.72;
  return `<!doctype html><meta charset="utf-8"><style>
  @font-face{font-family:F;src:url(${FR});font-weight:300 900}@font-face{font-family:I;src:url(${IN});font-weight:100 900}
  *{box-sizing:border-box}html,body{margin:0}
  body{width:${W}px;height:${H}px;background:#fff;font-family:I,sans-serif;color:#344054;position:relative;overflow:hidden}
  .edge{position:absolute;left:0;top:0;bottom:0;width:${18 * k}px;background:${f.bar}}
  .in{position:absolute;inset:${72 * k}px ${80 * k}px ${64 * k}px ${96 * k}px;display:flex;flex-direction:column}
  .kick{font:500 ${26 * k}px I;color:#5D6677;letter-spacing:.01em}
  .kick b{display:inline-block;width:${14 * k}px;height:${14 * k}px;border-radius:50%;background:${f.bar};margin-right:${12 * k}px;vertical-align:1px}
  h1{font:600 ${(s.name.length > 26 ? 64 : 76) * k}px/1.04 F;font-variation-settings:'opsz' 72;color:#101828;margin:${22 * k}px 0 0;letter-spacing:-.02em;max-width:${sq ? 880 : 1000}px}
  .big{font:600 ${(sq ? 210 : 150)}px/1 F;font-variation-settings:'opsz' 40;color:${f.col};letter-spacing:-.03em;margin:${sq ? 54 : 10}px 0 ${10 * k}px;font-variant-numeric:tabular-nums}
  .line{font:600 ${36 * k}px/1.3 I;color:#101828;max-width:880px}.per{font:400 ${32 * k}px/1.35 I;margin-top:${8 * k}px}
  .bars{margin-top:${sq ? 40 : 26}px;display:grid;gap:${14 * k}px;max-width:${sq ? 'none' : '760px'}}
  .row{display:grid;grid-template-columns:${240 * k}px 1fr ${150 * k}px;align-items:center;gap:${16 * k}px;font:500 ${24 * k}px I}
  .tr{height:${34 * k}px;background:#F2F4F7;border-radius:8px;overflow:hidden}.tr i{display:block;height:100%;border-radius:8px}
  .row span:last-child{text-align:right;font-variant-numeric:tabular-nums;color:#101828;font-weight:600}
  .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:${30 * k}px;border-top:2px solid #E4E7EC;padding-top:${24 * k}px}
  .src{font:400 ${19 * k}px/1.4 I;color:#5D6677;max-width:${sq ? 560 : 640}px}
  .brand{text-align:right;font:600 ${28 * k}px F;color:#101828;white-space:nowrap}.brand small{display:block;font:500 ${20 * k}px I;color:#5D6677;margin-top:4px}
  </style><body><div class="edge"></div><div class="in">
  <div class="kick"><b></b>2027 ACT public school budget</div>
  <h1>${esc(s.name)}</h1>
  <div class="big">${f.p}</div>
  <div class="line">${esc(f.line)}</div>
  <div class="per">${esc(f.per)}. ${esc(f.rank)}.</div>
  <div class="bars">
    <div class="row"><span>2026 spending</span><span class="tr"><i style="width:${(f.a / max) * 100}%;background:#98A2B3"></i></span><span>${mill(f.a)}</span></div>
    <div class="row"><span>2027 budget</span><span class="tr"><i style="width:${(f.b / max) * 100}%;background:${f.bar}"></i></span><span>${mill(f.b)}</span></div>
  </div>
  <div class="foot"><div class="src">Source: ACT Government, ACT public school budgets (2027 projected) and past school budgets (2026 projected spending), accessed ${esc(cfg.accessed)}. 2027 figures are projections until the February 2027 census.</div>
  <div class="brand">${esc(cfg.siteName)}<small>${esc(host)}</small></div></div>
  </div></body>`;
}
function sharePage(s) {
  const f = facts(s), url = cfg.siteUrl + 's/' + s.id + '.html', img = cfg.siteUrl + 'cards/' + s.id + '-wide.png';
  const title = `${s.name}: ${f.p} in its 2027 budget`, desc = `${f.line}. ${f.per}. See every inner north school, with sources.`;
  return `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(cfg.siteName)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(cfg.siteUrl)}#${esc(s.id)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(cfg.siteName)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}. ${esc(f.line)}.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(img)}">
<link rel="icon" href="../favicon.ico" sizes="32x32"><link rel="icon" href="../icons/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png">
<meta http-equiv="refresh" content="0; url=../#${esc(s.id)}">
</head><body><p><a href="../#${esc(s.id)}">${esc(title)}. Open ${esc(cfg.siteName)}</a></p>
<script>location.replace('../#${esc(s.id)}')</script></body></html>
`;
}
// Writes the site address into index.html's social-preview tags and the repository link, so the
// address lives only in data/site-config.json.
function updateIndex() {
  const file = path.join(SITE, 'index.html'), u = cfg.siteUrl;
  let h = fs.readFileSync(file, 'utf8');
  const meta = `<!-- site-meta:start (generated by tools/build-cards.js from data/site-config.json; edit the config, not this block) -->
<meta property="og:title" content="${esc(cfg.siteName)}">
<meta property="og:description" content="See what the 2027 ACT budget changes mean for your school, and what you can do about it.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(cfg.siteName)}">
<meta property="og:url" content="${esc(u)}">
<meta property="og:image" content="${esc(u)}cards/overview-wide.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(cfg.siteName)}: 2027 budget changes for Canberra's inner north public schools">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(u)}cards/overview-wide.png">
<link rel="canonical" href="${esc(u)}">
<!-- site-meta:end -->`;
  const re = /<!-- site-meta:start[\s\S]*?<!-- site-meta:end -->/;
  if (!re.test(h)) throw new Error('index.html is missing the site-meta markers');
  h = h.replace(re, meta).replace(/(<a id="repoLink" href=")[^"]*/, '$1' + esc(cfg.repoUrl));
  fs.writeFileSync(file, h);
}
if (!/^https:\/\/.+\/$/.test(cfg.siteUrl)) throw new Error('siteUrl in data/site-config.json must start with https:// and end with /');
updateIndex();

(async () => {
  fs.mkdirSync(path.join(SITE, 'cards'), { recursive: true }); fs.mkdirSync(path.join(SITE, 's'), { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.argv[2] || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  for (const s of S) {
    for (const [W, H, name] of [[1080, 1080, 'square'], [1200, 630, 'wide']]) {
      await p.setViewport({ width: W, height: H });
      await p.setContent(html(s, W, H), { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      const over = await p.evaluate(() => [...document.querySelectorAll('h1,.line,.per,.src,.brand,.big')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().bottom > innerHeight).map(e => e.className || e.tagName));
      if (over.length) console.warn('overflow', s.id, name, over);
      await p.screenshot({ path: path.join(SITE, 'cards', `${s.id}-${name}.png`) });
    }
    fs.writeFileSync(path.join(SITE, 's', s.id + '.html'), sharePage(s));
  }
  // Site-wide link preview card for the home page
  const IN = S.filter(s => s.group === 'inner-north'), cuts = IN.filter(s => s.change['vs2026ProjectedActual_$'] < 0);
  const total = cuts.reduce((t, s) => t + s.change['vs2026ProjectedActual_$'], 0);
  await p.setViewport({ width: 1200, height: 630 });
  await p.setContent(html({ name: `${cuts.length} of ${IN.length} inner north public schools get less money in 2027`, overview: true,
    change: { 'vs2026ProjectedActual_$': total, vs2026ProjectedActual_pct: 0, perStudent2027: 0, perStudent2026ProjActual: 0, actRankOf92_byPctCut: 0 },
    budgets: { 2026: { projActual: 0 }, 2027: { total: 0 } } }, 1200, 630), { waitUntil: 'load' });
  await p.evaluate(async t => { await document.fonts.ready; document.querySelector('.big').textContent = t;
    document.querySelector('.line').textContent = 'Combined cut at those schools, 2027 budget vs 2026 spending';
    document.querySelector('.per').textContent = 'See every school on the map, with sources, and what you can do.'; document.querySelector('.bars').remove(); }, '−' + mill(total));
  await p.screenshot({ path: path.join(SITE, 'cards', 'overview-wide.png') });
  await b.close(); console.log('built', S.length, 'schools + overview');
})();
