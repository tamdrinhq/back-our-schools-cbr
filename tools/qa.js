// Automated checks for the site. Prints PASS/FAIL per check and exits 1 if anything fails.
// Run from the repository root:
//   npm install        (once)
//   npm run qa         (finds Chrome or Edge; or: npm run qa -- "path\\to\\chrome.exe")
// It opens site/index.html from disk, so map tiles and school crests (hotlinked) may not load: that is expected,
// and the page must still work (simplified map, initials instead of crests).
const fs = require('fs'), path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); }
catch (e) { console.error('Missing tools. In the project folder run:  npm install   then try again.'); process.exit(1); }
const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'site/index.html');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-config.json'), 'utf8'));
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
  if (!hit) { console.error('Could not find Chrome or Edge. Pass its path, for example: npm run qa -- "C:\\path\\to\\chrome.exe"'); process.exit(1); }
  return hit;
}
const chrome = findBrowser(process.argv[2]);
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
    // v0.8 layout: on phones and narrow screens the school card sits straight under the picker and the four steps are a
    // swipeable row with step buttons; on desktop the card sits under the map and the steps scroll with a sticky picture.
    const narrow = w <= 900;
    const l = await p.evaluate(() => ({
      cardUnderPicker: !!document.querySelector('#cardSlot #card'), cardUnderMap: !!document.querySelector('.mapwrap #card'),
      nav: getComputedStyle(document.getElementById('storyNav')).display !== 'none',
      days: document.getElementById('cdDays').textContent,
    }));
    check(`${w}px: school card is ${narrow ? 'under the picker' : 'under the map'}`, narrow ? l.cardUnderPicker : l.cardUnderMap, JSON.stringify(l));
    check(`${w}px: step buttons ${narrow ? 'shown' : 'hidden'}`, l.nav === narrow);
    if (narrow) {
      await p.click('#stNext'); await wait(700);
      const st = await p.evaluate(() => [document.getElementById('stCount').textContent, document.querySelector('.story-steps li.on').dataset.stage]);
      check(`${w}px: Next step button moves to step 2`, st[0] === 'Step 2 of 4' && st[1] === '2', st.join(' / '));
    }
    check(`${w}px: census countdown shows a number of days (or "Now")`, /^(\d+|Now)$/.test(l.days) || new Date() >= new Date(2027, 2, 1), l.days);
    await p.close();
  }

  // 1b. Accessibility (axe-core) on the phone layout too: it has its own controls (swipeable steps, the card under the picker).
  for (const [w, h] of [[390, 844], [768, 1024]]) {
    const { p } = await open(b, w, h);
    await p.evaluate(() => { const d = document.querySelector('.stu-more'); if (d) d.open = true; });
    const v = await axe(p); check(`${w}px: accessibility scan: 0 violations`, !v.length, v.join(', '));
    await p.close();
  }

  const { p, errs } = await open(b, 1440, 900);

  // 2. Accessibility (axe-core, WCAG 2 A/AA rules) on the page.
  const v = await axe(p); check('accessibility scan of the page: 0 violations', !v.length, v.join(', '));

  // 2b. The map holds clickable school markers once tiles load, so it must not be labelled as one picture (axe nested-interactive).
  check('map container is not role="img"', await p.evaluate(() => document.getElementById('map').getAttribute('role') !== 'img'));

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

  // 8b. "What these cuts mean for students" and the second comparison on the school card.
  s = await p.evaluate(() => ({
    section: !!document.getElementById('students'),
    cards: document.querySelectorAll('#students .pic').length,
    vsBudget: (document.querySelector('#card .vs-budget') || {}).textContent || '',
  }));
  check('students section has its three pictures', s.section && s.cards === 3, JSON.stringify(s));
  await p.evaluate(() => { location.hash = 'majura-primary'; }); await wait(300);
  s = await p.evaluate(() => document.querySelector('#card .vs-budget').textContent);
  check('Majura card shows −18.7% against its 2026 budget', s.includes('−18.7%') && s.includes('−$1.83m'), s);
  s = await p.evaluate(() => [...document.querySelectorAll('#students sup.src a')].map(a => a.getAttribute('href').slice(1)).filter(i => !document.getElementById(i)));
  check('every citation in the students section points at a listed source', !s.length, s.join(', '));

  // 8c. Funding per student: all 23 schools, in ACT-wide rank order (out of 92); Majura is 90th. The switch shows and hides the two views.
  await p.click('.view-switch button[data-view=per]'); await wait(200);
  s = await p.evaluate(() => ({ shown: !document.getElementById('viewPer').hidden && document.getElementById('viewChange').hidden,
    ranks: [...document.querySelectorAll('#perList .prow .prk')].map(e => +e.textContent.replace(/\D/g, '')) }));
  check('per-student view lists all 23 schools in ACT rank order, Majura 90th of 92', s.shown && s.ranks.length === 23 && s.ranks.every((r, i) => r >= 1 && r <= 92 && (!i || r > s.ranks[i - 1])) && s.ranks[22] === 90, JSON.stringify(s));
  await p.click('.view-switch button[data-view=change]'); await wait(200);

  // 8d. School-reported changes: Majura shows its six sourced items; a cut school with no public reports says so.
  await p.evaluate(() => { location.hash = 'majura-primary'; }); await wait(300);
  s = await p.evaluate(() => [...document.querySelectorAll('#card .chip')].map(c => c.querySelectorAll('sup.src').length));
  check('Majura card shows 6 reported changes, each with a source', s.length === 6 && s.every(n => n > 0), JSON.stringify(s));
  await p.evaluate(() => { location.hash = 'turner-school'; }); await wait(300);
  s = await p.evaluate(() => !!document.querySelector('#card .c-imp.none'));
  check('a cut school with no public reports says so on its card', s);

  // 8e. One-tap email: goes to all five Members for Kurrajong and names the chosen school.
  s = await p.evaluate(() => decodeURIComponent(document.getElementById('emailMlas').getAttribute('href')));
  check('email link goes to all five Kurrajong MLAs and names the school', s.startsWith('mailto:') && (s.match(/@/g) || []).length === 5 && s.includes('Turner School'), s.slice(0, 120));

  // 9. Footer: Tamdrin logo links to tamdrin.com.au.
  s = await p.evaluate(() => { const a = document.querySelector('footer .made a'); return { href: a.href, alt: a.querySelector('img').alt }; });
  check('footer Tamdrin logo links to tamdrin.com.au', /^https:\/\/tamdrin\.com\.au\/?$/.test(s.href) && s.alt === 'Tamdrin', JSON.stringify(s));

  check('no script errors during the interaction checks', !errs.length, errs.join(' | '));
  await b.close();
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})();
