// Builds a shareable image card for every school, plus a share page per school whose link preview shows the card.
//   site/cards/<id>-square.png  1080x1080, for Facebook / Instagram / P&C group posts
//   site/cards/<id>-wide.png    1200x630, the link preview (Open Graph) image
//   site/s/<id>.html            share page: shows the card in link previews, then opens the site at that school
// Run:  npm install (once), then  npm run cards   (finds Chrome or Edge; or: npm run cards -- "path\\to\\chrome.exe")
// Finds Chrome or Edge on Windows, macOS or Linux, unless a path is given on the command line.
function findBrowser(arg) {
  if (arg) return arg;
  const env = process.env, cands = process.platform === 'win32' ? [
    `${env['PROGRAMFILES']}\\Google\\Chrome\\Application\\chrome.exe`, `${env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`, `${env['PROGRAMFILES(X86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${env['PROGRAMFILES']}\\Microsoft\\Edge\\Application\\msedge.exe`]
    : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  const hit = cands.find(p => { try { return require('fs').existsSync(p); } catch (e) { return false; } });
  if (!hit) { console.error('Could not find Chrome or Edge. Pass its path, for example: npm run cards -- "C:\\path\\to\\chrome.exe"'); process.exit(1); }
  return hit;
}

const fs = require('fs'), path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); }
catch (e) { console.error('Missing tools. In the project folder run:  npm install   then try again.'); process.exit(1); }
const ROOT = path.resolve(__dirname, '..'), SITE = path.join(ROOT, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-config.json'), 'utf8'));
const src = fs.readFileSync(path.join(SITE, 'data.js'), 'utf8');
const S = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
const font = f => 'data:font/' + (f.endsWith('.woff2') ? 'woff2' : 'woff') + ';base64,' + fs.readFileSync(path.join(SITE, 'fonts', f)).toString('base64');
const DI = font('jost-latin-wght.woff2'), IN = font('atkinson-hyperlegible-next-latin-wght.woff2');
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
    less, p: pct(p), col: less ? '#9C3D20' : '#23594F', bar: less ? '#B24A2B' : '#2D6A63',
    line: `${mill(d)} ${less ? 'less' : 'more'} than it expects to spend in 2026`,
    per: `About ${money(per)} ${less ? 'less' : 'more'} per student`,
    rank: less ? `${c.actRankOf92_byPctCut === 1 ? 'The largest reduction' : 'The ' + ord(c.actRankOf92_byPctCut) + ' largest reduction'} of 92 ACT public schools` : `One of the ACT public schools getting more`,
    a: s.budgets['2026'].projActual, b: s.budgets['2027'].total,
  };
}
// Card colours and type follow site/styles.css (see DESIGN.md).
// The site's mark, as in the header of site/index.html, and the two forms of it in the row (site/app.js).
const MARK = '<svg viewBox="0 0 30 30"><path fill="#15304B" fill-rule="evenodd" d="M14.2 2h1.6v8.2L23 14.5V16h5.5v12h-27V16H7v-1.5l7.2-4.3zM3.8 19h3v3.5h-3zM8 19h2.7v3.5H8zM19.3 19H22v3.5h-2.7zM23.2 19h3v3.5h-3z"/><path fill="#DDA32B" d="M15.8 2.5H23v5h-7.2zM12.5 28v-7h5v7z"/></svg>';
const SOLID = '<svg viewBox="0 0 30 30"><path fill-rule="evenodd" d="M14.2 2h1.6v8.2L23 14.5V16h5.5v12h-27V16H7v-1.5l7.2-4.3zM3.8 19h3v3.5h-3zM8 19h2.7v3.5H8zM19.3 19H22v3.5h-2.7zM23.2 19h3v3.5h-3zM15.8 2.5H23v5h-7.2z"/></svg>';
const OUTLINE = '<svg viewBox="0 0 30 30"><path d="M15 3v8M15 3.5h7V8h-7M7.5 16v-1l7.5-4.5 7.5 4.5v1M2.5 17h25v10h-25zM13 27v-5.5h4V27"/></svg>';
function html(s, W, H) {
  const f = facts(s), sq = W === H, max = Math.max(f.a, f.b);
  const k = sq ? 1 : 0.72;
  return `<!doctype html><meta charset="utf-8"><style>
  @font-face{font-family:D;src:url(${DI});font-weight:100 900}@font-face{font-family:I;src:url(${IN});font-weight:200 800}
  *{box-sizing:border-box}html,body{margin:0}
  body{width:${W}px;height:${H}px;background:#F8F8F4;font-family:I,sans-serif;color:#34475C;position:relative;overflow:hidden}
  .edge{position:absolute;left:0;right:0;top:0;height:${20 * k}px;background:#15304B}
  .in{position:absolute;inset:${80 * k}px ${80 * k}px ${60 * k}px;display:flex;flex-direction:column}
  .kick{font:500 ${27 * k}px D;color:#52616F}
  h1{font:400 ${(s.name.length > 26 ? 62 : 74) * k}px/1.1 D;color:#15304B;margin:${16 * k}px 0 0;max-width:${sq ? 900 : 1040}px;text-wrap:balance}
  .big{font:300 ${sq ? 230 : 158}px/1 D;color:${f.col};letter-spacing:-.02em;margin:${sq ? 44 : 6}px 0 ${10 * k}px}
  .line{font:700 ${36 * k}px/1.3 I;color:#15304B;max-width:${sq ? 900 : 940}px}.per{font:400 ${31 * k}px/1.35 I;margin-top:${8 * k}px}
  .bars{margin-top:${sq ? 40 : 22}px;display:grid;gap:${14 * k}px;max-width:${sq ? 'none' : '780px'}}
  .row{display:grid;grid-template-columns:${240 * k}px 1fr ${150 * k}px;align-items:center;gap:${16 * k}px;font:400 ${26 * k}px D;color:#15304B}
  .tr{height:${34 * k}px;background:#E1E4D8;overflow:hidden}.tr i{display:block;height:100%}
  .row span:last-child{text-align:right;font-variant-numeric:tabular-nums;font-weight:500}
  .foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:${30 * k}px;border-top:${3 * k}px solid #15304B;padding-top:${22 * k}px}
  .src{font:400 ${19 * k}px/1.45 I;color:#52616F;max-width:${sq ? 540 : 640}px}
  .brand{text-align:right;font:500 ${28 * k}px D;color:#15304B;white-space:nowrap}.brand small{display:block;font:400 ${19 * k}px I;color:#52616F;margin-top:6px}
  .brand svg{display:inline-block;width:${30 * k}px;height:${30 * k}px;margin-right:${10 * k}px;vertical-align:${-4 * k}px}
  </style><body><div class="edge"></div><div class="in">
  <div class="kick">2027 ACT public school budget</div>
  <h1>${esc(s.name)}</h1>
  <div class="big">${f.p}</div>
  <div class="line">${esc(f.line)}</div>
  <div class="per">${esc(f.per)}. ${esc(f.rank)}.</div>
  <div class="bars">
    <div class="row"><span>2026 spending</span><span class="tr"><i style="width:${(f.a / max) * 100}%;background:#8495A8"></i></span><span>${mill(f.a)}</span></div>
    <div class="row"><span>2027 budget</span><span class="tr"><i style="width:${(f.b / max) * 100}%;background:${f.bar}"></i></span><span>${mill(f.b)}</span></div>
  </div>
  <div class="foot"><div class="src">Source: ACT Government, ACT public school budgets (2027 projected) and past school budgets (2026 projected spending), accessed ${esc(cfg.accessed)}. 2027 figures are projections until the February 2027 census.</div>
  <div class="brand">${MARK}${esc(cfg.siteName)}<small>${esc(host)}</small></div></div>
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
  h = h.replace(re, meta)
    .replace(/(<a id="repoLink" href=")[^"]*/, '$1' + esc(cfg.repoUrl))
    .replace(/(<a id="footRepoLink" href=")[^"]*/, '$1' + esc(cfg.repoUrl));
  fs.writeFileSync(file, h);
}
if (!/^https:\/\/.+\/$/.test(cfg.siteUrl)) throw new Error('siteUrl in data/site-config.json must start with https:// and end with /');
updateIndex();

(async () => {
  fs.mkdirSync(path.join(SITE, 'cards'), { recursive: true }); fs.mkdirSync(path.join(SITE, 's'), { recursive: true });
  const b = await puppeteer.launch({ executablePath: findBrowser(process.argv[2]), args: ['--no-sandbox'] });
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
  await p.setContent(html({ name: `${cuts.length} of ${IN.length} inner north public schools have less funding in 2027`, overview: true,
    change: { 'vs2026ProjectedActual_$': total, vs2026ProjectedActual_pct: 0, perStudent2027: 0, perStudent2026ProjActual: 0, actRankOf92_byPctCut: 0 },
    budgets: { 2026: { projActual: 0 }, 2027: { total: 0 } } }, 1200, 630), { waitUntil: 'load' });
  await p.evaluate(async t => { await document.fonts.ready; document.querySelector('.big').textContent = t;
    document.querySelector('.line').textContent = 'Less in total at those schools, 2027 budget vs 2026 spending';
    document.querySelector('.per').textContent = 'See every school on the map, with sources, and what you can do.';
    document.querySelector('.bars').remove(); }, '−' + mill(total));
  await p.addStyleTag({ content: '.houses{display:flex;gap:10px;margin:22px 0 4px}.houses svg{width:44px;height:44px;fill:none;stroke:#15304B;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}.houses .cut svg{fill:#B24A2B;stroke:none}.big{font-size:112px;margin-top:8px}' });
  await p.evaluate((solid, outline, n, cut) => document.querySelector('h1').insertAdjacentHTML('afterend',
    `<div class="houses">${Array.from({ length: n }, (_, i) => `<span class="${i < cut ? 'cut' : ''}">${i < cut ? solid : outline}</span>`).join('')}</div>`), SOLID, OUTLINE, IN.length, cuts.length);
  const spill = await p.evaluate(() => document.querySelector('.foot').getBoundingClientRect().bottom > innerHeight);
  if (spill) console.warn('overflow overview-wide');
  await p.screenshot({ path: path.join(SITE, 'cards', 'overview-wide.png') });
  await b.close(); console.log('built', S.length, 'schools + overview');
})();
