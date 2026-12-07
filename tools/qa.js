// Automated checks for the site. Prints PASS/FAIL per check and exits 1 if anything fails.
// Run from the repository root:
//   NODE_PATH=<folder with puppeteer-core and axe-core> node tools/qa.js [path-to-chrome]
// It opens site/index.html from disk, so map tiles and school crests (hotlinked) may not load: that is expected,
// and the page must still work (simplified map, initials instead of crests).
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'site/index.html');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-config.json'), 'utf8'));
const chrome = process.argv[2] || '/usr/bin/google-chrome';
const wait = ms => new Promise(r => setTimeout(r, ms));

let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? '  ->  ' + detail : ''}`); };

async function open(b, w, h) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource|openfreemap|CORS|preload/i.test(m.text())) errs.push(m.text()); });
  await p.goto(URL, { waitUntil: 'load' }); await wait(2000);
  return { p, errs };
}
const axe = async p => { await p.addScriptTag({ content: axeSrc }); return p.evaluate(async sel => (await window.axe.run(sel ? document.querySelector(sel) : document)).violations.map(v => `${v.id} (${v.nodes.length})`), null); };

(async () => {
  const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--allow-file-access-from-files'] });

  // 1. Every screen size: no script errors, no sideways scrolling, headline and picker above the fold.
  for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [360, 740]]) {
    const { p, errs } = await open(b, w, h);
    const r = await p.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      fold: document.querySelector('h1').getBoundingClientRect().bottom < innerHeight && document.querySelector('#schoolBtn').getBoundingClientRect().top < innerHeight,
    }));
    check(`${w}px: no script errors`, !errs.length, errs.join(' | '));
    check(`${w}px: no sideways scrolling`, r.overflow <= 0, r.overflow + 'px');
    check(`${w}px: headline and school picker visible without scrolling`, r.fold);
    await p.close();
  }

  const { p, errs } = await open(b, 1440, 900);

  // 2. Accessibility (axe-core, WCAG 2 A/AA rules) on the page.
  const v = await axe(p); check('accessibility scan of the page: 0 violations', !v.length, v.join(', '));

  // 3. Citations: every citation link points at a source that exists, and every figure in the text has a citation.
  const c = await p.evaluate(() => {
    const ids = [...document.querySelectorAll('sup.src a')].map(a => a.getAttribute('href').slice(1));
    const missing = [...new Set(ids)].filter(i => !document.getElementById(i));
    const uncited = [...document.querySelectorAll('main p, main li, main .kpi, main h1, main dd')]
      .filter(el => !el.closest('#sources,.timeline time,#numbers,.combo-list,.mlas,.motion'))
      .filter(el => /\$\d|\d%|\d{2,}|\bbillion\b/.test(el.textContent.replace(/20(2[3-7])|\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*/g, '')))
      .filter(el => !el.querySelector('sup.src'))
      .map(el => el.textContent.trim().slice(0, 70));
    const unused = [...document.querySelectorAll('#sources li[id]')].map(li => li.id)
      .filter(id => !ids.includes(id) && !document.getElementById('M').textContent.includes(id) && !['S20', 'S31'].includes(id));
    return { n: ids.length, missing, uncited, unused };
  });
  check(`citation links (${c.n}) all point at a listed source`, !c.missing.length, c.missing.join(', '));
  check('every figure in the text has a citation', !c.uncited.length, c.uncited.join(' | '));
  check('every listed source is cited somewhere', !c.unused.length, c.unused.join(', '));

  // 4. School picker: mouse and keyboard.
  await p.click('#schoolBtn'); await wait(150);
  await p.click('#opt-palmerston-primary'); await wait(300);
  let s = await p.evaluate(() => ({ card: document.querySelector('#card h2').textContent, hash: location.hash, feeder: document.getElementById('feederToggle').checked }));
  check('picking a Gungahlin school by mouse updates the card, the link and the feeder layer', s.card.startsWith('Palmerston') && s.hash === '#palmerston-primary' && s.feeder, JSON.stringify(s));
  await p.focus('#schoolBtn'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Home'); await p.keyboard.press('Enter'); await wait(300);
  s = await p.evaluate(() => ({ card: document.querySelector('#card h2').textContent, focus: document.activeElement.id }));
  check('keyboard: Home then Enter picks the first school and returns focus to the button', s.card === 'Ainslie Primary School' && s.focus === 'schoolBtn', JSON.stringify(s));

  // 5. A school link pasted while the page is open (hash change) selects that school.
  await p.evaluate(() => { location.hash = 'turner-school'; }); await wait(300);
  s = await p.evaluate(() => document.querySelector('#card h2').textContent);
  check('changing the link to #turner-school selects Turner School', s === 'Turner School', s);

  // 6. Share on a file opened from disk: copies, or shows the link to copy. Never fails silently.
  await p.click('#shareSchool'); await wait(400);
  s = await p.evaluate(() => ({ toast: document.getElementById('toast').classList.contains('show'), dlg: document.getElementById('shareDlg').open }));
  check('share button copies the link or shows it', s.toast || s.dlg, JSON.stringify(s));
  await p.evaluate(() => document.getElementById('shareDlg').open && document.getElementById('shareDlg').close());

  // 7. Image card pop-up: opens on the chosen school, switches shape, closes on the backdrop but NOT on its own padding.
  await p.click('#cardImg'); await wait(500);
  s = await p.evaluate(() => ({ open: document.getElementById('imgDlg').open, href: document.getElementById('imgDl').getAttribute('href'), focus: document.activeElement.getAttribute('aria-label'), img: document.getElementById('imgPrev').naturalWidth }));
  check('image pop-up opens with the chosen school\'s square card and focus on Close', s.open && s.href === 'cards/turner-school-square.png' && s.focus === 'Close' && s.img === 1080, JSON.stringify(s));
  const va = await axe(p); check('accessibility scan with the pop-up open: 0 violations', !va.length, va.join(', '));
  await p.click('#imgDlg .seg button[data-shape=wide]'); await wait(300);
  s = await p.evaluate(() => document.getElementById('imgDl').getAttribute('href'));
  check('Wide switch offers the wide card', s === 'cards/turner-school-wide.png', s);
  const box = await p.evaluate(() => { const r = document.getElementById('imgDlg').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await p.mouse.click(box.x + 6, box.y + box.h / 2); await wait(200); // inside the dialog's padding
  check('clicking the pop-up\'s own padding keeps it open', await p.evaluate(() => document.getElementById('imgDlg').open));
  await p.mouse.click(5, 5); await wait(200); // the backdrop
  check('clicking the backdrop closes the pop-up', await p.evaluate(() => !document.getElementById('imgDlg').open));
  for (const f of ['square', 'wide']) check(`card image exists: cards/turner-school-${f}.png`, fs.existsSync(path.join(ROOT, `site/cards/turner-school-${f}.png`)));

  // 8. Social previews and icons: the address in index.html matches data/site-config.json.
  s = await p.evaluate(() => ({
    ogUrl: document.querySelector('meta[property="og:url"]').content, ogImg: document.querySelector('meta[property="og:image"]').content,
    tw: document.querySelector('meta[name="twitter:image"]').content, repo: document.getElementById('repoLink').href,
    icons: [...document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon],link[rel=manifest]')].map(l => l.getAttribute('href')),
  }));
  check('social-preview tags use the site address from data/site-config.json', s.ogUrl === cfg.siteUrl && s.ogImg === cfg.siteUrl + 'cards/overview-wide.png' && s.tw === s.ogImg, JSON.stringify(s));
  check('repository link matches data/site-config.json', s.repo === cfg.repoUrl, s.repo);
  const missingIcons = s.icons.filter(h => !fs.existsSync(path.join(ROOT, 'site', h)));
  check(`icon files exist (${s.icons.length})`, s.icons.length >= 4 && !missingIcons.length, missingIcons.join(', '));
  const share = fs.readFileSync(path.join(ROOT, 'site/s/majura-primary.html'), 'utf8');
  check('share page uses the configured address for its preview image', share.includes(`content="${cfg.siteUrl}cards/majura-primary-wide.png"`));

  // 9. Footer: Tamdrin logo links to tamdrin.com.au.
  s = await p.evaluate(() => { const a = document.querySelector('footer .made a'); return { href: a.href, alt: a.querySelector('img').alt }; });
  check('footer Tamdrin logo links to tamdrin.com.au', /^https:\/\/tamdrin\.com\.au\/?$/.test(s.href) && s.alt === 'Tamdrin', JSON.stringify(s));

  check('no script errors during the interaction checks', !errs.length, errs.join(' | '));
  await b.close();
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})();
