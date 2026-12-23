// Automated checks for the site. Prints PASS/FAIL per check and exits 1 if anything fails.
// Run from the repository root:
//   npm install        (once)
//   npm run qa         (finds Chrome or Edge; or: npm run qa -- "path\\to\\chrome.exe")
// It opens site/index.html from disk, so school crests (hotlinked) may not load: that is expected,
// and the page must still work (initials instead of crests).
const fs = require('fs'), path = require('path');
const csv = require('./csv');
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
  p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource|CORS|preload/i.test(m.text())) errs.push(m.text()); });
  await p.goto(URL, { waitUntil: 'load' }); await wait(2000);
  return { p, errs };
}
const axe = async p => { await p.addScriptTag({ content: axeSrc }); return p.evaluate(async sel => (await window.axe.run(sel ? document.querySelector(sel) : document)).violations.map(v => `${v.id} (${v.nodes.length})`), null); };

(async () => {
  const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  // Test runs must not send page views to the real visit counter: every page opened here drops requests to it.
  const openPage = b.newPage.bind(b);
  b.newPage = async () => { const pg = await openPage(); await pg.setRequestInterception(true);
    pg.on('request', r => (/cloudflareinsights\.com/.test(r.url()) ? r.abort() : r.continue())); return pg; };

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
    // On phones and narrow screens the school card sits straight under the picker; on desktop it sits under the cover.
    const narrow = w <= 900;
    const l = await p.evaluate(() => ({
      cardUnderPicker: !!document.querySelector('#cardSlot #card'), cardUnderCover: !!document.querySelector('.card-band #card'),
      note: document.getElementById('srsMini').getBoundingClientRect().top < innerHeight,
      days: document.getElementById('cdDays').textContent,
    }));
    check(`${w}px: school card is ${narrow ? 'under the picker' : 'under the cover'}`, narrow ? l.cardUnderPicker : l.cardUnderCover, JSON.stringify(l));
    check(`${w}px: funding standard note starts above the fold`, l.note);
    check(`${w}px: census countdown shows a number of days (or "Now")`, /^(\d+|Now)$/.test(l.days) || new Date() >= new Date(2027, 2, 1), l.days);
    await p.close();
  }

  // 1b. Accessibility (axe-core) on the phone layout too: it has its own layout (the card under the picker).
  for (const [w, h] of [[390, 844], [768, 1024]]) {
    const { p } = await open(b, w, h);
    await p.evaluate(() => { const d = document.querySelector('.stu-more'); if (d) d.open = true; });
    const v = await axe(p); check(`${w}px: accessibility scan: 0 violations`, !v.length, v.join(', '));
    await p.close();
  }

  const { p, errs } = await open(b, 1440, 900);

  // 2. Accessibility (axe-core, WCAG 2 A/AA rules) on the page.
  const v = await axe(p); check('accessibility scan of the page: 0 violations', !v.length, v.join(', '));

  // 2b. The map holds clickable schools, so it must not be labelled as one picture (axe nested-interactive).
  check('map container is not role="img"', await p.evaluate(() => document.getElementById('map').getAttribute('role') !== 'img'));

  // 2c. The drawn map and the row of school buildings agree with the data: one dot and one building per inner north school,
  //     filled for exactly the schools with less funding, which is also the number in the headline.
  const d = await p.evaluate(() => {
    const IN = window.SCHOOLS.filter(s => s.group === 'inner-north'), cuts = IN.filter(s => s.change['vs2026ProjectedActual_$'] < 0).length;
    const n = q => document.querySelectorAll(q).length;
    return { all: IN.length, cuts, dots: n('#map .pt'), cutDots: n('#map .pt.cut'), houses: n('#houses .house'), cutHouses: n('#houses .house.cut'),
      headline: document.querySelector('h1').textContent, km: [...document.querySelectorAll('#map .ring-l')].map(t => t.textContent) };
  });
  check('map plots every inner north school, filled where funding falls', d.dots === d.all && d.cutDots === d.cuts, JSON.stringify(d));
  check('school buildings match the headline', d.houses === d.all && d.cutHouses === d.cuts && d.headline.startsWith(`${d.cuts} of ${d.all} `), JSON.stringify(d));
  check('map shows distance rings', d.km.includes('2 km'), JSON.stringify(d.km));

  // 2d. No labels on the drawn map sit on top of each other.
  const clash = await p.evaluate(() => {
    const t = [...document.querySelectorAll('#map text')].map(e => [e.textContent, e.getBoundingClientRect()]);
    return t.flatMap(([a, r], i) => t.slice(i + 1).filter(([, q]) => Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 2).map(([b]) => `${a} / ${b}`));
  });
  check('map labels do not overlap', !clash.length, clash.join(', '));

  // 2e. A school can be picked on the map, by mouse and by keyboard, and keeps the keyboard focus.
  await p.click('#map .pt[data-id="campbell-high"] .dot'); await wait(600);
  check('clicking a school on the map shows its card', await p.evaluate(() => document.querySelector('#card h2').textContent.startsWith('Campbell High')));
  await p.evaluate(() => document.querySelector('#map .pt[data-id="ainslie-primary"]').focus()); await p.keyboard.press('Enter'); await wait(600);
  const k = await p.evaluate(() => ({ card: document.querySelector('#card h2').textContent, focus: document.activeElement.getAttribute('data-id') }));
  check('keyboard: Enter on a map school shows its card and keeps focus there', k.card === 'Ainslie Primary School' && k.focus === 'ainslie-primary', JSON.stringify(k));
  await p.evaluate(() => { history.replaceState(null, '', '#'); scrollTo(0, 0); });

  // 2f. The note under the picker follows the chosen school, without scrolling the page away from it.
  // Opening the list may scroll a little to show it; choosing from it must not move the page.
  const pick = async id => { await p.click('#schoolBtn'); await wait(600); const y = await p.evaluate(() => scrollY); await p.click(`#opt-${id}`); await wait(900); return y; };
  await p.evaluate(() => { history.replaceState(null, '', '#'); scrollTo(0, 0); });
  const notes = {};
  for (const id of ['lyneham-high', 'turner-school', 'black-mountain', 'majura-primary']) {
    const before = await pick(id);
    notes[id] = await p.evaluate(() => { const n = document.getElementById('srsMini'), r = n.getBoundingClientRect();
      return { text: n.textContent, seen: r.top > 0 && r.bottom < innerHeight, y: scrollY }; });
    notes[id].moved = Math.abs(notes[id].y - before);
  }
  check('picking a school keeps the page still, with its note in view', Object.values(notes).every(n => n.seen && n.moved < 2), JSON.stringify(Object.values(notes).map(n => [n.seen, n.moved, n.y])));
  check('note: below, above and specialist schools each read correctly',
    notes['lyneham-high'].text.includes('32.1% below') && notes['turner-school'].text.includes('13.4% above') && notes['black-mountain'].text.includes('specialist school') && notes['majura-primary'].text.includes('$12,036'),
    JSON.stringify(Object.fromEntries(Object.entries(notes).map(([k, n]) => [k, n.text.slice(0, 80)]))));
  check('note: inner north count of schools below the base amount', notes['majura-primary'].text.includes('7 of 10 schools compared are below it, including 3 of the 4 with less funding'), notes['majura-primary'].text);
  check('note never says students are funded below the standard', !Object.values(notes).some(n => /students (are|is) funded below/i.test(n.text)));

  // 2g. Sources are folded away, and following a citation opens them on that source.
  check('sources start folded', await p.evaluate(() => !document.getElementById('srcBox').open));
  await p.click('#srsMini sup.src a[href="#S41"]'); await wait(1500);
  const sr = await p.evaluate(() => { const r = document.getElementById('S41').getBoundingClientRect(); return { open: document.getElementById('srcBox').open, seen: r.top > 0 && r.top < innerHeight }; });
  check('following a citation opens the sources at that entry', sr.open && sr.seen, JSON.stringify(sr));
  await p.evaluate(() => { history.replaceState(null, '', '#'); document.getElementById('srcBox').open = false; scrollTo(0, 0); });

  // 3. Citations: every citation link points at a source that exists, and every figure in the text has a citation.
  const c = await p.evaluate(() => {
    const ids = [...document.querySelectorAll('sup.src a')].map(a => a.getAttribute('href').slice(1));
    const missing = [...new Set(ids)].filter(i => !document.getElementById(i));
    const uncited = [...document.querySelectorAll('main p, main li, main .kpi, main h1, main dd')]
      .filter(el => !el.closest('#sources,.timeline time,#numbers,.combo-list,.motion,.fund-teaser'))
      .filter(el => /\$\d|\d%|\d{2,}|\bbillion\b/.test(el.textContent.replace(/20(2[3-8])|\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*/g, '')))
      .filter(el => !el.querySelector('sup.src'))
      .map(el => el.textContent.trim().slice(0, 70));
    const unused = [...document.querySelectorAll('#sources li[id]')].map(li => li.id)
      .filter(id => !ids.includes(id) && !document.getElementById('M').textContent.includes(id) && !['S20', 'S31'].includes(id));
    return { n: ids.length, missing, uncited, unused, listedIds: [...document.querySelectorAll('#sources li[id]')].map(li => li.id) };
  });
  // Sources may be cited on the funding, petition or school pages instead of the main page.
  const otherPages = ['funding.html', 'petition.html', ...fs.readdirSync(path.join(ROOT, 'site/school')).map(f => 'school/' + f)];
  const otherCites = new Set(otherPages.flatMap(f => [...fs.readFileSync(path.join(ROOT, 'site', f), 'utf8').matchAll(/href="(?:\.\.\/)?(?:index\.html)?#(S\d+)"/g)].map(m => m[1])));
  c.unused = c.unused.filter(id => !otherCites.has(id));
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

  // 4b. The open school list sits on top of everything it overlaps, on desktop and on a phone.
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    const { p: q } = await open(b, w, h);
    await q.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    await q.click('#schoolBtn'); await wait(300);
    const clipped = await q.evaluate(() => {
      const l = document.getElementById('schoolList'), r = l.getBoundingClientRect(), y = Math.min(r.bottom, innerHeight) - 8;
      return [r.top + 8, (r.top + y) / 2, y].filter(py => !document.elementFromPoint(r.left + r.width / 2, py)?.closest('.combo-list')).length;
    });
    check(`${w}px: the open school list is not cut off or covered`, clipped === 0, `${clipped} of 3 points hidden`);
    await q.close();
  }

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
    footRepo: document.getElementById('footRepoLink').href,
    noNoopener: [...document.querySelectorAll('a[href^="https://"]')].filter(a => !/\bnoopener\b/.test(a.rel || '')).map(a => a.href),
    icons: [...document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon],link[rel=manifest]')].map(l => l.getAttribute('href')),
  }));
  check('social-preview tags use the site address from data/site-config.json', s.ogUrl === cfg.siteUrl && s.ogImg === cfg.siteUrl + 'cards/overview-wide.png' && s.tw === s.ogImg, JSON.stringify(s));
  check('repository links match data/site-config.json', s.repo === cfg.repoUrl && s.footRepo === cfg.repoUrl, JSON.stringify([s.repo, s.footRepo]));
  check('all external links on the main page use rel="noopener"', !s.noNoopener.length, s.noNoopener.slice(0, 5).join(', '));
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
  s = await p.evaluate(() => {
    const ax = document.querySelector('#perList .per-axis .ax').getBoundingClientRect();
    const tr = document.querySelector('#perList .prow:not(:first-of-type) .ptrack').getBoundingClientRect();
    return {
      shown: !document.getElementById('viewPer').hidden && document.getElementById('viewChange').hidden,
      ranks: [...document.querySelectorAll('#perList .prow .prk')].map(e => +e.textContent.replace(/\D/g, '')),
      aligned: Math.abs(ax.left - tr.left) <= 2 && Math.abs(ax.right - tr.right) <= 2,
      axTr: [Math.round(ax.left), Math.round(ax.right), Math.round(tr.left), Math.round(tr.right)],
    };
  });
  check('per-student view lists all 23 schools in ACT rank order, Majura 90th of 92', s.shown && s.ranks.length === 23 && s.ranks.every((r, i) => r >= 1 && r <= 92 && (!i || r > s.ranks[i - 1])) && s.ranks[22] === 90, JSON.stringify(s));
  check('1440px: per-student axis aligns with the dumbbell tracks', s.aligned, JSON.stringify(s.axTr));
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
  // Every school's email: labels keep their capitals, the budget it quotes is named, and mail apps can open the link.
  const emails = await p.evaluate(async () => {
    const out = {};
    for (const { id } of window.SCHOOLS) {
      location.hash = id; await new Promise(r => setTimeout(r, 30));
      const href = document.getElementById('emailMlas').getAttribute('href');
      out[id] = { len: href.length, body: decodeURIComponent(href.split('&body=')[1]) };
    }
    return out;
  });
  const majura = emails['majura-primary'].body, gaining = emails['north-ainslie-primary'].body; // gets more, yet below the base amount
  check('email keeps the capitals in school-reported changes', majura.includes('- English language support: ') && majura.includes('LSA') && !/\blsa\b|\benglish\b/.test(majura), majura);
  check("email for a school getting more funding says the figure is its own school's", gaining.includes("our school's 2027 budget is $") && !gaining.includes('that budget'), gaining);
  const long = Object.entries(emails).filter(([, e]) => e.len > 2000).map(([id, e]) => `${id} ${e.len}`);
  check('every email link is short enough to open (2000 characters)', !long.length, long.join(', '));

  // "Write the email" opens a choice instead of relying on mailto: alone (which does nothing without an email app set up):
  // Gmail, Outlook.com and the email app each get all five addresses, the school's subject and the same message.
  await p.evaluate(() => { location.hash = 'majura-primary'; }); await wait(300);
  const em = await p.evaluate(async () => {
    const btn = document.getElementById('emailMlas'), ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    btn.dispatchEvent(ev);
    const d = document.getElementById('emailDlg'), q = id => new URL(document.getElementById(id).href);
    const g = q('emGmail'), o = q('emOutlook'), app = document.getElementById('emApp').getAttribute('href');
    const mailBody = decodeURIComponent(app.split('&body=')[1]);
    document.getElementById('emCopyBody').click(); await new Promise(r => setTimeout(r, 150));
    const ta = document.getElementById('emText'), b2 = document.getElementById('emCopyBody').textContent;
    const out = { open: d.open, prevented: ev.defaultPrevented, gTo: g.searchParams.get('to'), gSu: g.searchParams.get('su'), gBody: g.searchParams.get('body') === mailBody, gView: g.searchParams.get('view'),
      oTo: o.searchParams.get('to'), oSu: o.searchParams.get('subject'), oBody: o.searchParams.get('body') === mailBody, app: app.startsWith('mailto:') && app === btn.getAttribute('href'),
      newTab: ['emGmail', 'emOutlook'].every(id => document.getElementById(id).target === '_blank'), copied: b2 === 'Copied' || (!ta.hidden && ta.value === mailBody), school: d.textContent.includes("Majura Primary's") };
    d.close(); return out;
  });
  const five = t => (t || '').split(',').length === 5 && (t || '').split(',').every(a => /@(act\.gov\.au|parliament\.act\.gov\.au)$/.test(a));
  check('"Write the email" opens a choice of Gmail, Outlook.com and the email app instead of only a mailto: link', em.open && em.prevented && em.newTab && em.school, JSON.stringify(em));
  check('Gmail, Outlook.com and the email app each get all five addresses, the school subject and the same message', five(em.gTo) && five(em.oTo) && em.gView === 'cm' && em.gSu === '2027 budget for Majura Primary School' && em.oSu === em.gSu && em.gBody && em.oBody && em.app, JSON.stringify(em));
  check('"Copy message" copies the email, or shows it selected to copy by hand', em.copied, JSON.stringify(em));

  // 8f. Funding standard (SRS): Majura is shown below the base amount, on its card and in the section; wording stays careful.
  await p.evaluate(() => { location.hash = 'majura-primary'; }); await wait(300);
  s = await p.evaluate(() => ({ line: document.getElementById('srsMini').textContent, big: document.getElementById('srsBig').textContent,
    text: document.getElementById('srsText').textContent + document.getElementById('srsBars').textContent, rows: document.querySelectorAll('#srsTbl tbody tr:not(.grp)').length, section: document.getElementById('srs').textContent }));
  check('Majura note shows $12,036 per K–6 student, 19.6% below the SRS base amount', s.line.includes('$12,036') && s.line.includes('19.6% below'), s.line);
  check('SRS section shows the chosen school ($14,973 base, $1.94m less)', s.big.includes('19.6%') && s.text.includes('$14,973') && s.text.includes('$1.94m'), s.big + ' | ' + s.text);
  check('SRS table lists all 23 schools', s.rows === 23, String(s.rows));
  check('SRS section says what the comparison does not show', s.section.includes("What it doesn't show") && s.section.includes('funds above the standard'));
  await p.evaluate(() => { location.hash = 'oconnor-cooperative'; }); await wait(300);
  s = await p.evaluate(() => document.getElementById('srsBig').textContent);
  check('a school above the base amount says "above"', s.includes('above'), s);
  await p.evaluate(() => { location.hash = 'black-mountain'; }); await wait(300);
  s = await p.evaluate(() => ({ big: document.getElementById('srsBig').textContent, line: !!document.querySelector('#srsMini .sm-bar') }));
  check('the specialist school is not compared with the base amount', s.big.includes('Specialist') && !s.line, JSON.stringify(s));

  // 8g. Petition: linked from the countdown and the actions, and it hides itself after it closes (28 January 2027).
  s = await p.evaluate(() => [...document.querySelectorAll('a[href="https://epetitions.parliament.act.gov.au/details/e-pet-112-26"]')].length);
  check('the petition is linked from the countdown, the actions and the sources', s >= 3, String(s));
  // The signature count is a snapshot, so it must carry its date and source. The wording that depends on it ("passed 500",
  // "passed 800") must never claim more than the count shows.
  s = await p.evaluate(() => { const n = document.querySelector('.pet-count'), bar = document.querySelector('.pet-track');
    const count = n ? Number(n.querySelector('b').textContent.replace(/,/g, '')) : 0;
    const claims = [...document.body.textContent.matchAll(/passed ([\d,]+) signatures/g)].map(m => Number(m[1].replace(/,/g, '')));
    return { count, dated: !!n && /\b\d{1,2} \w+ 202[67]/.test(n.textContent), cited: !!n && !!n.querySelector('a[href="#S43"]'),
      says500: !!bar && /500 line has passed/.test(bar.getAttribute('aria-label')), claims }; });
  check('the petition count has a date and a source, and no "passed N signatures" claim exceeds it',
    s.count > 0 && s.dated && s.cited && (s.count >= 500) === s.says500 && s.claims.length >= 1 && s.claims.every(c => c <= s.count), JSON.stringify(s));
  const PURL = URL.replace('index.html', 'petition.html');
  for (const [day, open_, where, dest] of [['2027-01-28T10:00:00+11:00', true, 'main page', URL], ['2027-01-29T10:00:00+11:00', false, 'main page', URL],
    ['2027-01-28T10:00:00+11:00', true, 'petition page', PURL], ['2027-01-29T10:00:00+11:00', false, 'petition page', PURL]]) {
    const q = await b.newPage();
    await q.evaluateOnNewDocument(t => { const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return new R(t).getTime(); } }; }, day);
    await q.goto(dest, { waitUntil: 'load' }); await wait(800);
    // Count both ways, so one element left showing after the close is a failure; also read what a visitor would see.
    const st = await q.evaluate(() => { const all = [...document.querySelectorAll('[data-petition-open]')];
      const nx = document.querySelector('.pet-next-wrap'); if (nx) nx.hidden = true; // the steps keep "Petition closes" as history; only promises elsewhere count
      return { total: all.length, shown: all.filter(e => !e.hidden).length, closedNote: !document.querySelector('[data-petition-closed]').hidden,
        promise: (document.body.innerText.match(/[^.\n]*(petition closes|open until)[^.\n]*/gi) || []) }; });
    check(`petition (${where}) ${open_ ? 'still open on its closing date' : 'shown as closed the day after'}`,
      st.shown === (open_ ? st.total : 0) && st.closedNote !== open_ && !!st.promise.length === open_, JSON.stringify(st));
    await q.close();
  }

  // 8h. Wording: "funding", not "money" or the noun "funds", in the page's own words (news headlines are the publishers' own).
  // "funds" as a verb is fine ("the ACT funds its system"), so only the noun uses are matched.
  // textContent, not innerText, so closed panels and pop-ups are read too.
  const ownWords = () => { const c = document.body.cloneNode(true); c.querySelectorAll('script, style, .news-list a').forEach(e => e.remove()); return c.textContent; };
  const moneyIn = t => t.match(/[^.\n]*\bmoney\b[^.\n]*/gi) || [];
  s = [...moneyIn(await p.evaluate(ownWords)), ...Object.values(emails).flatMap(e => moneyIn(e.body))];
  check('the main page and its emails do not use the word "money"', !s.length, s.join(' | '));
  const np = await b.newPage(); await np.goto(URL.replace('index.html', 'news.html'), { waitUntil: 'load' });
  s = moneyIn(await np.evaluate(ownWords));
  check('the news page\'s own words do not use "money"', !s.length, s.join(' | '));
  const fundsNoun = t => t.match(/[^.\n]*\b(fewer|more|less|the|extra|new|any|no|its|their|our|share|shares|get|gets|getting|have|has|with) funds\b[^.\n]*/gi) || [];
  s = [...fundsNoun(await p.evaluate(ownWords)), ...fundsNoun(await np.evaluate(ownWords)), ...Object.values(emails).flatMap(e => fundsNoun(e.body))];
  check('the page, its emails and the news page say "funding", not the noun "funds"', !s.length, s.join(' | '));

  // 8h-2. Generated and copied files are in step with their sources.
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
  const listed = await np.evaluate(() => [...document.querySelectorAll('.news-list li')].map(li => [li.querySelector('time').getAttribute('datetime'), li.querySelector('a').textContent, li.querySelector('a').getAttribute('href')].join(' | ')));
  const newsRepos = await np.evaluate(() => ({
    issues: document.querySelector('.news-note a[href$="/issues"]').href,
    footRepo: document.getElementById('footRepoLink').href,
  }));
  await np.close();
  check('news.html issues and footer repo links match data/site-config.json', newsRepos.issues === cfg.repoUrl + '/issues' && newsRepos.footRepo === cfg.repoUrl, JSON.stringify(newsRepos));
  const stories = csv(read('data/news.csv')).sort((x, y) => y.date.localeCompare(x.date)).map(r => [r.date, r.title, r.url].join(' | '));
  const stale = stories.filter((x, i) => listed[i] !== x);
  check('news.html matches data/news.csv (if not, run: npm run news)', listed.length === stories.length && !stale.length, stale.slice(0, 3).join(' ;; '));
  check('the site\'s CSV download is the same file as data/inner-north-school-budgets.csv', read('site/data/inner-north-school-budgets.csv') === read('data/inner-north-school-budgets.csv'));
  const copies = await p.evaluate(() => ({ schools: window.SCHOOLS, logos: window.LOGOS }));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  check('site/data.js matches data/inner-north-schools.json', same(copies.schools, JSON.parse(read('data/inner-north-schools.json')).schools));
  check('site/logos.js matches data/school-logos.json', same(copies.logos, JSON.parse(read('data/school-logos.json'))));
  s = await p.evaluate(() => window.SCHOOLS.filter(x => (window.SRS.levels[x.id] || []).reduce((a, n) => a + n, 0) !== x.budgets['2027'].enrol).map(x => x.id));
  check('census year levels add up to each school\'s enrolment', !s.length, s.join(', '));

  // 8i. News page: loads, has no sideways scrolling or accessibility violations, every story link is https and dated newest first.
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: h });
    const qe = []; q.on('pageerror', e => qe.push(e.message));
    await q.goto(URL.replace('index.html', 'news.html'), { waitUntil: 'load' }); await wait(600);
    const n = await q.evaluate(() => ({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      dates: [...document.querySelectorAll('.news-list time')].map(t => t.getAttribute('datetime')),
      links: [...document.querySelectorAll('.news-list a')].map(a => a.getAttribute('href')),
      tab: [...document.querySelectorAll('header [aria-current=page]')].filter(a => a.getClientRects().length).map(a => a.getAttribute('href')) }));
    check(`news ${w}px: stories listed, newest first, https links`, n.links.length >= 20 && n.links.every(l => l.startsWith('https://')) && n.dates.every((d, i) => !i || d <= n.dates[i - 1]), JSON.stringify([n.links.length]));
    check(`news ${w}px: no sideways scrolling or script errors`, n.overflow <= 0 && !qe.length, n.overflow + 'px ' + qe.join(' | '));
    check(`news ${w}px: the News ${w > 1040 ? 'link' : 'tab'} is marked as the current page`, n.tab.length === 1 && n.tab[0] === 'news.html', JSON.stringify(n.tab));
    const nv = await axe(q); check(`news ${w}px: accessibility scan: 0 violations`, !nv.length, nv.join(', '));
    await q.close();
  }
  {
    const q = await b.newPage(); await q.setViewport({ width: 390, height: 844 });
    await q.goto(URL, { waitUntil: 'load' }); await wait(600);
    await q.click('.view-switch button[data-view=per]'); await wait(200);
    const axCheck = await q.evaluate(() => {
      const ax = document.querySelector('#perList .per-axis .ax').getBoundingClientRect();
      const tr = document.querySelector('#perList .prow:not(:first-of-type) .ptrack').getBoundingClientRect();
      const ticks = [...document.querySelectorAll('#perList .per-axis .ax span')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
      const overlap = ticks.some((a, i) => ticks.slice(i + 1).some(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1));
      return { aligned: Math.abs(ax.left - tr.left) <= 2 && Math.abs(ax.right - tr.right) <= 2, overlap, ticks: ticks.length, axTr: [Math.round(ax.left), Math.round(ax.right), Math.round(tr.left), Math.round(tr.right)] };
    });
    check('390px: per-student axis aligns with tracks and ticks do not overlap', axCheck.aligned && !axCheck.overlap, JSON.stringify(axCheck));
    await q.close();
  }

  // 8i2. Funding per student: every school name and every "Gungahlin" tag shows in full, side by side, at every width.
  // (The trimming rule once hit the tag instead of the name, so long names ran under a cut-off tag on desktop.)
  for (const w of [1440, 1280, 1100, 1024, 900, 768, 600, 390, 360]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: 900 });
    await q.goto(URL, { waitUntil: 'load' }); await wait(300);
    await q.evaluate(() => document.querySelector('.view-switch [data-view=per]').click());
    const bad = await q.evaluate(() => [...document.querySelectorAll('.prow')].filter(row => {
      const t = row.querySelector('.nm-t'), g = row.querySelector('.tag'), nm = row.querySelector('.nm').getBoundingClientRect();
      const tr = t.getBoundingClientRect(), cut = t.scrollWidth > t.clientWidth + 1;
      if (!g) return cut;
      const gr = g.getBoundingClientRect();
      const overlap = gr.left < tr.right - 1 && gr.top < tr.bottom - 1 && gr.bottom > tr.top + 1; // the tag may wrap under the name on narrow phones
      return cut || overlap || gr.right > nm.right + 1 || g.scrollWidth > g.clientWidth + 1;
    }).map(row => row.dataset.id));
    check(`${w}px: funding per student shows every school name and Gungahlin tag in full, without overlap`, !bad.length, bad.join(', '));
    await q.close();
  }

  // 8j. Header: the section links fit on one line at every desktop width, and the tabs take over below that.
  for (const w of [1041, 1100, 1181, 1280, 1040, 901, 360]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: 800 });
    await q.goto(URL, { waitUntil: 'load' }); await wait(500);
    const n = await q.evaluate(() => { const row = document.querySelector('.site-head > .wrap'), kids = [...row.children].filter(e => e.getClientRects().length);
      const r = row.getBoundingClientRect(), last = kids[kids.length - 1].getBoundingClientRect(), pad = parseFloat(getComputedStyle(row).paddingRight);
      return { fits: row.scrollWidth <= row.clientWidth && last.right <= r.right - pad + 1, nav: !!document.querySelector('.main-nav').getClientRects().length, tabs: !!document.querySelector('.page-tabs').getClientRects().length }; });
    check(`${w}px: header fits, with ${w > 1040 ? 'section links' : 'page tabs'}`, n.fits && n.nav === w > 1040 && n.tabs === w <= 1040, JSON.stringify(n));
    await q.close();
  }

  // 8k. Petition panel: a milestone bar whose fill matches the count, one official marker (the Assembly's 500), and a sourced next-steps list
  //     whose dated steps tick off by the Canberra date.
  const pq = await b.newPage(); await pq.setViewport({ width: 1280, height: 900 });
  const pe = []; pq.on('pageerror', e => pe.push(e.message));
  await pq.goto(PURL, { waitUntil: 'load' }); await wait(600);
  s = await pq.evaluate(() => { const n = Number(document.querySelector('.pet-count b').textContent.replace(/,/g, '')), t = document.querySelector('.pet-track');
    const ticks = [...t.querySelectorAll('.pet-tick')], steps = [...document.querySelectorAll('.pet-next li')];
    return { n, p: parseFloat(t.style.getPropertyValue('--p')), official: ticks.filter(x => x.classList.contains('official')).map(x => x.style.left), ticks: ticks.length,
      labels: [...document.querySelectorAll('.pet-ticks span')].map(x => x.textContent), legend: document.querySelector('.pet-legend').textContent,
      aria: t.getAttribute('aria-label'), steps: steps.length, citedSteps: steps.filter(li => li.querySelector('sup.src a')).length }; });
  check('petition bar: fill matches the count on a 2,000 scale; only the Assembly\'s 500 is marked official; the rest are labelled as ours',
    Math.abs(s.p - s.n / 2000) < 0.002 && s.official.length === 1 && s.official[0] === '25%' && s.ticks === 3 && s.labels.join() === '500,1,000,1,500,2,000' &&
    /not Assembly thresholds/.test(s.legend) && s.aria.startsWith(s.n.toLocaleString('en-AU')), JSON.stringify(s));
  check('petition next steps: five steps, each with a source', s.steps === 5 && s.citedSteps === 5, JSON.stringify([s.steps, s.citedSteps]));
  for (const [day, want] of [['2027-01-10T10:00:00+11:00', [0, 0, 0, 0, 0]], ['2027-01-16T10:00:00+11:00', [1, 0, 0, 0, 0]], ['2027-01-29T10:00:00+11:00', [1, 1, 0, 0, 0]]]) {
    const q = await b.newPage();
    await q.evaluateOnNewDocument(t => { const R = Date; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return new R(t).getTime(); } }; }, day);
    await q.goto(PURL, { waitUntil: 'load' }); await wait(800);
    const st = await q.evaluate(() => [...document.querySelectorAll('.pet-next li')].map(li => [li.classList.contains('done') ? 1 : 0, li.classList.contains('now') ? 1 : 0]));
    const firstOpen = want.indexOf(0);
    check(`petition steps on ${day.slice(0, 10)}: dated steps done in order, the next one marked`, st.every((x, i) => x[0] === want[i] && x[1] === (i === firstOpen ? 1 : 0)), JSON.stringify(st));
    await q.close();
  }

  // 8l. Main page teaser and the funding page it points to.
  const fq = await b.newPage(); await fq.setViewport({ width: 1440, height: 900 });
  const fe = []; fq.on('pageerror', e => fe.push(e.message));
  await fq.goto(URL.replace('index.html', 'funding.html'), { waitUntil: 'load' }); await wait(600);
  const FT = (await fq.evaluate(() => document.querySelector('main').textContent)).replace(/\s+/g, ' ');
  const fundIds = await fq.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id));
  const tz = await p.evaluate(() => ({ text: document.querySelector('.fund-teaser').textContent.replace(/\s+/g, ' '), hrefs: [...document.querySelectorAll('a[href*="funding.html"]')].map(a => a.getAttribute('href')) }));
  check('every link from the main page to the funding page lands on a real section', tz.hrefs.length >= 4 && tz.hrefs.every(h => !h.includes('#') || fundIds.includes(h.split('#')[1])), tz.hrefs.join(', '));
  // The figures are computed here from the data files, not read back from the page that shows them.
  const S1 = csv(read('data/act-2027-all-schools.csv')), S2 = csv(read('data/act-2026-school-budgets.csv'));
  const sum = (rows, k) => rows.reduce((t, r) => t + Number(r[k]), 0);
  const F = JSON.parse(read('data/act-budget-2026-27.json'));
  const mm = n => `$${(n / 1e6).toFixed(1)} million`;
  check('act-budget-2026-27.json: the four outputs add to the total cost and the payment',
    F.outputs.reduce((t, o) => t + o.totalCostThousand, 0) === F.totalCostThousand && F.outputs.reduce((t, o) => t + o.paymentsThousand, 0) === F.controlledRecurrentPaymentsThousand, JSON.stringify(F.outputs.length));
  const tb27 = sum(S1, 'total_projected_budget_2027'), pa26 = sum(S2, 'projected_actual_expenditure_2026');
  check('the 2026 table covers the same 92 schools and enrolments as the 2027 table', S1.length === 92 && S2.length === 92 && sum(S1, 'enrolments_2026') === sum(S2, 'enrolments_2026'), `${S1.length}/${S2.length}`);
  check('funding page: school budgets and the share of the total cost match the data files',
    FT.includes(mm(tb27)) && FT.includes(mm(F.totalCostThousand * 1e3).replace('1406.9', '1,406.9')) && FT.includes((tb27 / (F.totalCostThousand * 1e3) * 100).toFixed(1) + '%'), mm(tb27));
  check('main page teaser repeats the funding page\'s figures', tz.text.includes(mm(tb27)) && FT.includes(mm(tb27)), tz.text);
  // 42 schools fall, 50 rise, and the falls add to the $15.3 million the petition cites. Names differ between the two tables, so join on enrolments plus order of the sorted school names.
  const key = n => n.toLowerCase().replace(/\b(school|college|primary|high)\b/g, '').replace(/[^a-z]/g, '');
  const m26 = new Map(S2.map(r => [key(r.school), r]));
  const deltas = S1.map(r => { const o = m26.get(key(r.school)); return o ? Number(r.total_projected_budget_2027) - Number(o.projected_actual_expenditure_2026) : null; });
  const known = deltas.filter(d => d !== null);
  if (known.length === 92) {
    const falls = known.filter(d => d < 0), rises = known.filter(d => d > 0);
    check('funding page: 42 schools fall by $15.3 million, 50 rise (computed from the data files)', falls.length === 42 && rises.length === 50 && mm(-falls.reduce((t, d) => t + d, 0)) === '$15.3 million' &&
      FT.includes('50 schools rise') && FT.includes('42 schools fall') && FT.includes('$15.3 million'), `${falls.length}/${rises.length}`);
  } else check('funding page: names in the two budget tables still match well enough to check the bridge (run npm run funding for the exact join)', FT.includes('42 schools fall') && FT.includes('50 schools rise') && known.length >= 80, String(known.length));
  const srs = await p.evaluate(() => document.querySelectorAll('#srsTbl tbody tr:not(.grp)').length);
  check('funding page: "17 of 22" matches the main page\'s SRS table', /17 of the 22 mainstream schools/.test(FT) && tz.text.includes('17 of 22') && srs === 23, String(srs));
  const sections = ['big-budget', 'how', 'five-years', 'bridge', 'leaves', 'questions', 'page-sources'];
  check('funding page: every chapter is present', sections.every(i => fundIds.includes(i)), sections.filter(i => !fundIds.includes(i)).join(', '));
  const fc = await fq.evaluate(() => { const ids = [...document.querySelectorAll('sup.src a, .ch-src a')].map(a => a.getAttribute('href').slice(1));
    return { n: ids.length, missing: [...new Set(ids)].filter(i => !document.getElementById(i)),
      tab: [...document.querySelectorAll('header [aria-current=page]')].filter(a => a.getClientRects().length).map(a => a.getAttribute('href')) }; });
  check(`funding page: ${fc.n} citations all point at a source listed on the page`, fc.n >= 15 && !fc.missing.length, fc.missing.join(', '));
  check('funding page: no script errors; its own link is marked as the current page', !fe.length && fc.tab.length === 1 && fc.tab[0] === 'funding.html', fe.join(' | ') + JSON.stringify(fc.tab));
  const own = t => t.match(/[^.\n]*\bmoney\b[^.\n]*/gi) || [];
  const fundsN = t => t.match(/[^.\n]*\b(fewer|more|less|the|extra|new|any|no|its|their|our|share|shares|get|gets|getting|have|has|with) funds\b[^.\n]*/gi) || [];
  check('funding page says "funding", not "money" or the noun "funds"', !own(FT).length && !fundsN(FT).length, [...own(FT), ...fundsN(FT)].join(' | '));
  check('funding page follows the design rules: no all-caps labels, no arrows on links or buttons, no middle dots', !(await fq.evaluate(() => [...document.querySelectorAll('main *, header *, footer *')].some(e => getComputedStyle(e).textTransform === 'uppercase'))) && !/[→·]/.test(FT));
  const worst = await fq.evaluate(() => { const bad = []; for (const f of document.querySelectorAll('.wf-bar, .tc-bar')) { const r = f.getBoundingClientRect(); if (r.height <= 0) bad.push(f.className); } return bad; });
  check('funding page: every drawn bar has a height', !worst.length, worst.join(', '));
  const fa = await axe(fq); check('funding 1440px: accessibility scan: 0 violations', !fa.length, fa.join(', '));
  await fq.close();
  for (const [w, h] of [[360, 780], [390, 844], [768, 1024], [1040, 800], [1041, 800], [1100, 800], [1181, 800], [1280, 800]]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: h });
    const qe = []; q.on('pageerror', e => qe.push(e.message));
    await q.goto(URL.replace('index.html', 'funding.html'), { waitUntil: 'load' }); await wait(500);
    const n = await q.evaluate(() => { const row = document.querySelector('.site-head > .wrap'), kids = [...row.children].filter(e => e.getClientRects().length), r = row.getBoundingClientRect(), last = kids[kids.length - 1].getBoundingClientRect();
      const dots = [...document.querySelectorAll('.sw-dot')].map(d => d.getBoundingClientRect()); let touching = 0;
      for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) if (Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y) < dots[i].width - 1) touching++;
      const tr = document.querySelector('.stack-track'), clipped = [...tr.children].filter(e => e.scrollWidth > e.clientWidth + 1).length;
      // The dashed "standard" line must not run through any text in the bar, and each key entry (swatch and words) must stay on one line.
      const line = tr.querySelector('.st-line').getBoundingClientRect(); let crossed = 0;
      for (const sp of tr.children) { const rg = document.createRange(); rg.selectNodeContents(sp); for (const r2 of rg.getClientRects()) if (r2.width > 1 && r2.left < line.right && r2.right > line.left) crossed++; }
      const key = [...document.querySelectorAll('.stack-key span')], keyBad = key.filter(k => k.getBoundingClientRect().height > 40).length + (key.length === 2 && key.every(k => k.getClientRects().length) ? 0 : 1);
      return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, fits: row.scrollWidth <= row.clientWidth && last.right <= r.right + 1, touching, clipped, crossed, keyBad }; });
    check(`funding ${w}px: no sideways scrolling or script errors, header fits, dots apart, labels not clipped, the standard line clear of text, the bar's key intact`, n.overflow <= 0 && !qe.length && n.fits && !n.touching && !n.clipped && !n.crossed && !n.keyBad, JSON.stringify(n) + qe.join(' | '));
    if (w === 390) { const v = await axe(q); check('funding 390px: accessibility scan: 0 violations', !v.length, v.join(', ')); }
    await q.close();
  }

  // 8m. News filters: type and access buttons narrow the list, the count follows, and without the script the whole list shows.
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const q = await b.newPage(); await q.setViewport({ width: w, height: h });
    await q.goto(URL.replace('index.html', 'news.html'), { waitUntil: 'load' }); await wait(500);
    const rows = csv(read('data/news.csv')), want = (kind, acc) => rows.filter(r => (!kind || r.kind === kind) && (!acc || (acc === 'paid') === (r.note === 'paywall'))).length;
    const press = async (g, v) => q.evaluate((g, v) => document.querySelector(`.chip[data-group="${g}"][data-value="${v}"]`).click(), g, v);
    const read_ = () => q.evaluate(() => ({ shown: [...document.querySelectorAll('.news-list li')].filter(li => !li.hidden).length, count: document.getElementById('newsCount').textContent,
      pressed: [...document.querySelectorAll('.chip[aria-pressed=true]')].map(c => c.dataset.value), none: !document.getElementById('newsNone').hidden,
      emptyMonths: [...document.querySelectorAll('.news-month')].filter(m => !m.hidden && ![...m.querySelectorAll('li')].some(li => !li.hidden)).length,
      barOpen: !!document.getElementById('newsFilters').getClientRects().length }));
    let r = await read_();
    check(`news ${w}px: filters appear with the script and start on "all"`, r.barOpen && r.shown === rows.length && r.pressed.join() === ',' && r.count.includes(`${rows.length} of ${rows.length}`), JSON.stringify(r));
    await press('kind', 'Opinion'); r = await read_();
    check(`news ${w}px: the Opinion button shows exactly the opinion pieces`, r.shown === want('Opinion') && r.count.includes(`${want('Opinion')} of ${rows.length}`) && r.pressed.includes('Opinion') && !r.emptyMonths, JSON.stringify(r));
    await press('access', 'free'); r = await read_();
    check(`news ${w}px: type and access together narrow the list`, r.shown === want('Opinion', 'free') && !r.emptyMonths, JSON.stringify(r) + ' want ' + want('Opinion', 'free'));
    await press('kind', 'Letters'); await press('access', 'paid'); r = await read_();
    check(`news ${w}px: a combination with no stories says so, and offers a way back`, r.shown === want('Letters', 'paid') && r.none === (want('Letters', 'paid') === 0), JSON.stringify(r));
    await press('kind', ''); await press('access', ''); r = await read_();
    check(`news ${w}px: "All types" and "Any access" bring every story back`, r.shown === rows.length && !r.none, JSON.stringify(r));
    const tg = await q.evaluate(() => [...document.querySelectorAll('.news-list li')].every(li => li.querySelector('.tag.free, .tag.paid') && li.querySelector('.tag[class*=" k-"]') && li.dataset.kind && li.dataset.access));
    check(`news ${w}px: every story carries a type tag and an access tag`, tg);
    const cv = await q.evaluate(() => ({ cov: !!document.querySelector('figure.cov'), units: document.querySelectorAll('.cov-stack i').length }));
    check(`news ${w}px: the coverage chart has one unit per story`, cv.cov && cv.units === rows.length, JSON.stringify(cv));
    await q.close();
  }
  {
    const q = await b.newPage(); await q.setJavaScriptEnabled(false);
    await q.goto(URL.replace('index.html', 'news.html'), { waitUntil: 'load' });
    const nj = await q.evaluate(() => ({ shown: [...document.querySelectorAll('.news-list li')].filter(li => li.getClientRects().length).length, bar: !!document.getElementById('newsFilters').getClientRects().length }));
    check('news without the script: every story is listed and no dead filter buttons show', nj.shown === csv(read('data/news.csv')).length && !nj.bar, JSON.stringify(nj));
    await q.close();
  }
  const sw = await b.newPage(); await sw.setViewport({ width: 1440, height: 900 });
  const own2 = async f => { await sw.goto(URL.replace('index.html', f), { waitUntil: 'load' }); return sw.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script, style, .news-list a').forEach(e => e.remove()); return c.textContent; }); };
  const nt = await own2('news.html'), it = await own2('index.html'), pt = await own2('petition.html'), st1 = await own2('school/majura-primary.html');
  // Arrows are allowed inside a sentence ("17 → 10 full-time"), not on links and buttons.
  const arrowLinks = async f => { await sw.goto(URL.replace('index.html', f), { waitUntil: 'load' }); return sw.evaluate(() => [...document.querySelectorAll('a:not(.news-list a), button')].filter(e => /→/.test(e.textContent)).map(e => e.textContent.trim().slice(0, 40))); };
  const al = [...await arrowLinks('news.html'), ...await arrowLinks('index.html'), ...await arrowLinks('funding.html'), ...await arrowLinks('petition.html'), ...await arrowLinks('school/majura-primary.html'), ...await arrowLinks('404.html')];
  check('every page follows the design rules: no arrows on links or buttons, no middle dots in their own words', !al.length && !/·/.test(nt) && !/·/.test(it) && !/·/.test(pt) && !/·/.test(st1), al.join(', ') + (nt.match(/.{20}·.{20}/) || it.match(/.{20}·.{20}/) || [''])[0]);
  await sw.close();

  // 8n. The petition page: the same count as the main page's teaser and data/site-config.json, its own link marked, its sources on the page.
  {
    const teaser = await p.evaluate(() => ({ n: Number(document.querySelector('.pet-count b').textContent.replace(/,/g, '')), s43: document.getElementById('S43').textContent, link: !!document.querySelector('.petition.teaser a[href="petition.html"]') }));
    const pc = await pq.evaluate(() => ({ n: Number(document.querySelector('.pet-count b').textContent.replace(/,/g, '')), h1: document.querySelector('h1').textContent, read: document.querySelector('.pet-count').textContent,
      tab: [...document.querySelectorAll('header [aria-current=page]')].filter(a => a.getClientRects().length).map(a => a.getAttribute('href')),
      listed: [...document.querySelectorAll('#srcBox li[id]')].map(li => li.id), cites: [...new Set([...document.querySelectorAll('sup.src a')].map(a => a.getAttribute('href').slice(1)))],
      asks: document.querySelectorAll('.pet-asks li, .petition ol li').length }));
    check('the petition count is the same on the main page, the petition page and in data/site-config.json',
      teaser.n === pc.n && pc.n === cfg.petition.count && teaser.s43.includes(cfg.petition.count.toLocaleString('en-AU') + ' signatures') && pc.read.includes(cfg.petition.read), JSON.stringify([teaser.n, pc.n, cfg.petition.count]));
    check('the main page teaser links to the petition page', teaser.link);
    // Source S43 is copied into every page that lists sources, so a count updated on one page must be updated on all of them (npm run petition does both).
    {
      const stale = [];
      for (const f of ['site/index.html', 'site/funding.html', 'site/petition.html', 'site/news.html']) {
        const li = (read(f).match(/<li id="S43">[\s\S]*?<\/li>/) || [''])[0];
        if (li && !li.includes(cfg.petition.count.toLocaleString('en-AU') + ' signatures when read on')) stale.push(f);
      }
      check('every page that lists source S43 gives the same signature count as data/site-config.json', !stale.length, stale.join(', '));
    }
    // CC BY 4.0 asks for credit wherever the figures are used, not only in the repository: every page that shows the ACT
    // Government's budget figures or the funding standard's amounts names both owners and links to the licence.
    {
      const pages = ['site/index.html', 'site/funding.html', ...fs.readdirSync(path.join(ROOT, 'site/school')).filter(f => f.endsWith('.html')).map(f => 'site/school/' + f)];
      const bare = pages.filter(f => { const h = read(f); return !(h.includes('© Australian Capital Territory') && h.includes('© Commonwealth of Australia') && h.includes('creativecommons.org/licenses/by/4.0/')); });
      check(`every page that uses government figures credits them under CC BY 4.0 (${pages.length} pages)`, !bare.length, bare.join(', '));
    }
    check('petition page: no script errors, its own link is marked, every citation has its source listed', !pe.length && pc.tab.length === 1 && pc.tab[0] === 'petition.html' && pc.cites.every(i => pc.listed.includes(i)) && pc.cites.includes('S43'), JSON.stringify([pe, pc.tab, pc.cites.filter(i => !pc.listed.includes(i))]));
    await pq.close();
    for (const [w, h] of [[1280, 900], [390, 844]]) {
      const q = await b.newPage(); await q.setViewport({ width: w, height: h });
      await q.goto(PURL, { waitUntil: 'load' }); await wait(500);
      const ov = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const v = await axe(q);
      check(`petition page ${w}px: no sideways scrolling and no accessibility violations`, ov <= 0 && !v.length, ov + 'px ' + v.join(', '));
      await q.close();
    }
  }

  // 8o. One page for each school: it agrees with the card on the main page, has a QR code, works without scripts, and prints on one A4 sheet.
  {
    const files = fs.readdirSync(path.join(ROOT, 'site/school')).filter(f => f.endsWith('.html')).map(f => f.replace('.html', '')).sort();
    const ids = copies.schools.map(x => x.id).sort();
    check('there is one page for each of the 23 schools, and no others', same(files, ids) && ids.length === 23, files.filter(f => !ids.includes(f)).concat(ids.filter(i => !files.includes(i))).join(', '));
    const sp = await b.newPage(); await sp.setViewport({ width: 390, height: 844 });
    const spErr = []; sp.on('pageerror', e => spErr.push(e.message));
    const pr = await b.newPage(); await pr.setViewport({ width: 703, height: 300 }); await pr.emulateMediaType('print'); // 186 mm: A4 less its 12 mm margins
    const mainIds = await p.evaluate(() => new Set([...document.querySelectorAll('[id]')].map(e => e.id)) && [...document.querySelectorAll('[id]')].map(e => e.id));
    const bad = { figures: [], standard: [], qr: [], overflow: [], print: [], links: [], tab: [] };
    for (const id of ids) {
      await sp.goto(URL.replace('index.html', `school/${id}.html`), { waitUntil: 'load' });
      const a = await sp.evaluate(() => ({ h1: document.querySelector('h1').textContent, delta: document.querySelector('.sp-change .delta').textContent, facts: [...document.querySelectorAll('.sp-facts dd')].map(d => d.firstChild.textContent + '|' + (d.querySelector('.dd-note') ? d.querySelector('.dd-note').firstChild.textContent : '')),
        std: document.querySelector('.sp-standard').textContent.replace(/\s+/g, ' '), pct: (document.querySelector('.sp-v b') || {}).textContent || '', bars: [...document.querySelectorAll('.sp-standard .lbl span:last-child')].map(x => x.textContent),
        qr: (() => { const q = document.querySelector('.qr'); return q ? { label: q.getAttribute('aria-label'), paths: q.querySelectorAll('path').length } : null; })(), share: document.querySelector('.sp-qrbox') ? document.querySelector('.sp-qrbox').textContent : '',
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, print: !!document.getElementById('printBtn'), tab: [...document.querySelectorAll('header [aria-current=page]')].filter(x => x.getClientRects().length).map(x => x.textContent),
        hrefs: [...document.querySelectorAll('a[href^="../index.html#"]')].map(x => x.getAttribute('href').split('#')[1]) }));
      await p.evaluate(i => { location.hash = i; }, id); await wait(300);
      const m = await p.evaluate(() => ({ card: document.getElementById('card').textContent.replace(/\s+/g, ' '), note: document.getElementById('srsMini').textContent.replace(/\s+/g, ' '), name: document.querySelector('#card h2').textContent }));
      // the headline figures on the card and on the page are the same strings
      const want = [a.delta, ...a.facts.map(f => f.split('|')[0]), ...a.facts.map(f => f.split('|')[1]).filter(Boolean)];
      const miss = want.filter(t => !m.card.includes(t));
      if (a.h1 !== m.name || miss.length) bad.figures.push(`${id}: ${miss.join(' / ') || a.h1 + ' vs ' + m.name}`);
      // the funding standard line: the same percentage, or both say it is a specialist school
      const spec = /specialist school/.test(a.std);
      if (spec ? !/specialist school/.test(m.note) : !(a.pct && m.note.includes(a.pct) && a.bars.every(t => m.note.includes(t)) && !/(?<!show that )students (are|is) funded below/i.test(a.std))) bad.standard.push(`${id}: ${a.pct} ${a.bars.join(',')} | ${m.note.slice(0, 90)}`);
      if (!a.qr || !a.qr.paths || !a.qr.label.includes(`s/${id}.html`) || !a.print) bad.qr.push(id);
      if (a.overflow > 0 || spErr.length) bad.overflow.push(`${id}: ${a.overflow}px ${spErr.join(' ')}`);
      if (a.hrefs.some(h => !mainIds.includes(h) && !ids.includes(h))) bad.links.push(`${id}: ${a.hrefs.filter(h => !mainIds.includes(h) && !ids.includes(h)).join(', ')}`);
      if (a.tab.join() !== 'Your school') bad.tab.push(id);
      await pr.goto(URL.replace('index.html', `school/${id}.html`), { waitUntil: 'load' });
      const ph = await pr.evaluate(() => Math.ceil(document.querySelector('.sp').getBoundingClientRect().bottom + scrollY));
      if (ph > 1024) bad.print.push(`${id}: ${ph}px`); // an A4 sheet less 12 mm margins is 273 mm, 1032 px
    }
    await p.evaluate(() => { history.replaceState(null, '', '#'); scrollTo(0, 0); }); await sp.close(); await pr.close();
    check('each school page shows the same headline figures as its card on the main page', !bad.figures.length, bad.figures.slice(0, 3).join(' ;; '));
    check('each school page says the same about the funding standard as the note on the main page, and never that students are funded below it', !bad.standard.length, bad.standard.slice(0, 3).join(' ;; '));
    check('each school page has a QR code that names its share link, and a print button', !bad.qr.length, bad.qr.join(', '));
    check('each school page: no sideways scrolling at 390px, no script errors, "Your school" is the marked tab', !bad.overflow.length && !bad.tab.length, bad.overflow.concat(bad.tab).join(', '));
    check('each school page prints on one A4 sheet', !bad.print.length, bad.print.join(', '));
    check('each school page links only to sections that exist on the main page', !bad.links.length, bad.links.join(' ;; '));
    for (const id of ['majura-primary', 'black-mountain']) {
      const q = await b.newPage(); await q.setViewport({ width: 390, height: 844 });
      await q.goto(URL.replace('index.html', `school/${id}.html`), { waitUntil: 'load' }); await wait(400);
      const v = await axe(q); check(`school page (${id}) 390px: accessibility scan: 0 violations`, !v.length, v.join(', '));
      await q.close();
    }
    // Without scripts: the page still works (it needs none), and the main page lists every school page.
    const nj = await b.newPage(); await nj.setJavaScriptEnabled(false);
    await nj.goto(URL.replace('index.html', 'school/majura-primary.html'), { waitUntil: 'load' });
    const sj = await nj.evaluate(() => ({ h1: document.querySelector('h1').textContent, bars: document.querySelectorAll('.sp-bars .bd-row').length, qr: !!document.querySelector('.qr'), btn: !!(document.getElementById('printBtn') || {}).getClientRects().length }));
    check('a school page works without scripts, and shows no print button that would do nothing', sj.h1.startsWith('Majura') && sj.bars === 4 && sj.qr && !sj.btn, JSON.stringify(sj));
    await nj.goto(URL, { waitUntil: 'load' });
    const lj = await nj.evaluate(() => ({ h1: document.querySelector('h1').textContent, links: [...document.querySelectorAll('.nojs a')].filter(a => a.getClientRects().length).map(a => a.getAttribute('href')),
      picker: !!document.querySelector('.picker.yours').getClientRects().length, map: !!document.querySelector('.mapwrap').getClientRects().length, big: !!document.querySelector('.card-band').getClientRects().length }));
    check('main page without scripts: the headline and a link to each of the 23 school pages show, and the parts that need scripts are hidden',
      lj.h1.startsWith('4 of 11') && lj.links.length === 23 && lj.links.every(h => files.includes(h.replace(/^school\//, '').replace('.html', ''))) && !lj.picker && !lj.map && !lj.big, JSON.stringify([lj.h1.slice(0, 20), lj.links.length, lj.picker, lj.map, lj.big]));
    await nj.close();
  }

  // 8p. Every chart has a table and a CSV of the same numbers, and the numbers agree with the data files.
  {
    const tbls = f => [...fs.readFileSync(path.join(ROOT, 'site', f), 'utf8').matchAll(/<details class="tbl-view">([\s\S]*?)<\/details>/g)].map(m => ({ rows: (m[1].match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g) || []).length, csv: (m[1].match(/href="(data\/[^"]+\.csv)"/) || [])[1],
      cols: (m[1].match(/<thead>[\s\S]*?<\/thead>/)[0].match(/<th /g) || []).length, caption: (m[1].match(/<caption[^>]*>([^<]*)/) || [])[1] }));
    const F = tbls('funding.html'), N = tbls('news.html');
    check('the funding page has a table under each of its five charts, and the news page under its coverage chart', F.length === 5 && N.length === 1 && [...F, ...N].every(t => t.rows > 0 && t.cols >= 3 && t.caption), JSON.stringify([F.length, N.length]));
    const load = t => csv(read('site/' + t.csv));
    const miss = [...F, ...N].filter(t => !t.csv || !fs.existsSync(path.join(ROOT, 'site', t.csv)));
    check('every table links to a CSV file that exists', !miss.length, miss.map(t => t.caption).join(', '));
    if (!miss.length) {
      const S1c = csv(read('data/act-2027-all-schools.csv')), S2c = csv(read('data/act-2026-school-budgets.csv'));
      const ch = load(F.find(t => /become/.test(t.caption)));
      const [where, five, inner, bridge, stand] = [F[0], F[1], F[2], F[3], F[4]];
      const sumC = (rows, k) => rows.reduce((t, r) => t + Number(r[k]), 0);
      check('funding CSVs have one row for each row of the table where the table lists them one by one', load(where).length === where.rows && load(five).length === five.rows && load(inner).length === inner.rows && load(stand).length === stand.rows,
        JSON.stringify([where, five, inner, stand].map(t => [t.rows, load(t).length])));
      check('the school-changes CSV covers all 92 schools: 42 fall, 50 rise, and its totals match the two budget tables',
        ch.length === 92 && ch.filter(r => Number(r.change) < 0).length === 42 && ch.filter(r => Number(r.change) > 0).length === 50 && sumC(ch, 'projected_budget_2027') === sumC(S1c, 'total_projected_budget_2027') &&
        sumC(ch, 'projected_spending_2026') === sumC(S2c, 'projected_actual_expenditure_2026') && ch.filter(r => r.inner_north === 'yes').length === 11, JSON.stringify([ch.length, sumC(ch, 'projected_budget_2027')]));
      const nrows = csv(read('data/news.csv'));
      check('the news coverage CSV counts every story once', sumC(load(N[0]), 'all') === nrows.length && load(N[0]).length === N[0].rows, String(sumC(load(N[0]), 'all')));
      const cost = load(where), tot = Number(cost.find(r => r.part === 'Total cost').cost_million_dollars);
      check('the cost CSV parts add to the total cost', Math.abs(['School budgets', 'Buildings and equipment wearing out', 'Not itemised'].reduce((t, k) => t + Number(cost.find(r => r.part === k).cost_million_dollars), 0) - tot) < 0.15 && tot > 1400, String(tot));
    }
    // On the main page, "View as a table" under the chart opens the table of every number.
    await p.evaluate(() => { document.getElementById('numBox').open = false; });
    await p.click('#every-school .ev-table a[href="#numbers"]'); await wait(400);
    const nb = await p.evaluate(() => ({ open: document.getElementById('numBox').open, rows: document.querySelectorAll('#tbl tbody tr:not(.grp)').length, csv: document.querySelector('#every-school .ev-table a[download]').getAttribute('href') }));
    check('"View as a table" under the every-school chart opens the table of every number, and its CSV link works', nb.open && nb.rows >= 23 && fs.existsSync(path.join(ROOT, 'site', nb.csv)), JSON.stringify(nb));
    await p.evaluate(() => { document.getElementById('numBox').open = false; history.replaceState(null, '', '#'); scrollTo(0, 0); });
  }

  // 8q. Site files: the sitemap lists every page, robots.txt points to it, the 404 page works from any folder, and nothing is published unless the checks pass.
  {
    const siteDir = path.join(ROOT, 'site');
    const locs = [...read('site/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    const want = ['', 'funding.html', 'petition.html', 'news.html', ...copies.schools.map(x => `school/${x.id}.html`)].map(f => cfg.siteUrl + f);
    check('sitemap.xml lists the main page, funding, petition, news and every school page, and nothing else', same([...locs].sort(), [...want].sort()), `${locs.length} listed, ${want.length} expected`);
    check('every address in the sitemap is a page in the site folder', locs.every(u => { const f = u.slice(cfg.siteUrl.length) || 'index.html'; return fs.existsSync(path.join(siteDir, f)); }));
    // Google Search Console proves ownership by fetching this exact file from the site's folder. Deleting or editing it
    // unverifies the site; it isn't a page, so it stays out of the sitemap (the sitemap check above covers that).
    {
      const g = 'site/google6a6a436cd477c19d.html';
      check('the Google Search Console verification file is published unchanged', fs.existsSync(path.join(ROOT, g)) && read(g) === 'google-site-verification: google6a6a436cd477c19d.html');
    }
    check('robots.txt allows everything and points to the sitemap', /^User-agent: \*\nAllow: \/$/m.test(read('site/robots.txt')) && read('site/robots.txt').includes(`Sitemap: ${cfg.siteUrl}sitemap.xml`));
    const nf = read('site/404.html');
    const rel = [...nf.matchAll(/\b(?:href|src)="([^"]*)"/g)].map(m => m[1]).filter(u => !/^(https?:|#|mailto:|data:)/.test(u));
    check('404.html uses full web addresses for every file and link (it can be shown from any folder), stays out of search results, and links to the four pages',
      !rel.length && /name="robots" content="noindex"/.test(nf) && !/rel="canonical"/.test(nf) && ['index.html', 'funding.html', 'petition.html', 'news.html'].every(f => nf.includes(`href="${cfg.siteUrl}${f}"`)), rel.join(', '));
    const wf = read('.github/workflows/pages.yml'), pj = JSON.parse(read('package.json'));
    check('the publishing workflow runs npm run qa in a job that the build waits for', /\n  check:\n[\s\S]*?run: npm ci\n[\s\S]*?run: npm run qa\n[\s\S]*?\n  build:\n    needs: check\n/.test(wf) && /\n  deploy:\n    needs: build\n/.test(wf));
    check('package-lock.json is committed (the workflow installs from it) and every generator has an npm script', !/^package-lock\.json$/m.test(read('.gitignore')) && ['qa', 'cards', 'news', 'funding', 'petition', 'schools', 'sitefiles'].every(k => pj.scripts[k]), Object.keys(pj.scripts).join(', '));
  }

  // 8r. Room kept for the school note and card while the page loads: it matches Majura Primary's, which shows when no school is chosen.
  //     (Without it the page jumped as the scripts filled these in; it was 0.5 on the layout-shift score and is now about 0.01.)
  {
    const q = await b.newPage(); const off = [];
    for (const w of [1440, 1280, 1150, 1100, 1000, 930, 901, 900, 768, 600, 540, 480, 412, 360]) {
      await q.setViewport({ width: w, height: 900 }); await q.goto(URL, { waitUntil: 'load' }); await wait(500);
      const r = await q.evaluate(() => { const h = e => e.getBoundingClientRect().height, wide = !!document.querySelector('.card-band #card'), card = wide ? document.querySelector('.card-band .school-card') : document.getElementById('cardSlot'), mini = document.getElementById('srsMini');
        const nat = { card: h(card), mini: h(mini) }; document.documentElement.classList.remove('ready');
        const res = { card: parseFloat(getComputedStyle(card).minHeight), mini: parseFloat(getComputedStyle(mini).minHeight) }; document.documentElement.classList.add('ready'); return { nat, res }; });
      for (const k of ['card', 'mini']) if (r.res[k] < r.nat[k] - 2 || r.res[k] > r.nat[k] + 40) off.push(`${w}px ${k}: room ${Math.round(r.res[k])}, content ${Math.round(r.nat[k])}`);
    }
    await q.close();
    check('the room kept for the card and the school note matches the content at fourteen widths (within a few pixels where the text wraps differently)', !off.length, off.join(' ;; '));
  }

  // 9. Footer: Tamdrin logo links to tamdrin.com.au.
  s = await p.evaluate(() => { const a = document.querySelector('footer a.maker'); return { href: a.href, alt: a.querySelector('img').alt }; });
  check('footer Tamdrin logo links to tamdrin.com.au', /^https:\/\/tamdrin\.com\.au\/?$/.test(s.href) && s.alt === 'Tamdrin', JSON.stringify(s));

  // 10. Visit counting: one Cloudflare Web Analytics snippet on each page, a plain-words note in the footer, and no cookies or
  //     stored data written by the site itself (Cloudflare's beacon is blocked above, so anything found here is ours).
  const beaconRe = /<script type='module' src='https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js' data-cf-beacon='\{"token": "[0-9a-f]{32}"\}'><\/script>/g;
  const pagesHtml = ['index.html', 'funding.html', 'news.html', 'petition.html', '404.html', ...fs.readdirSync(path.join(ROOT, 'site/school')).map(f => 'school/' + f)].map(f => [f, fs.readFileSync(path.join(__dirname, '..', 'site', f), 'utf8')]);
  const counts = pagesHtml.map(([f, h]) => `${f}:${(h.match(beaconRe) || []).length}:${/sets no cookies/.test(h)}`);
  const tokens = new Set(pagesHtml.map(([, h]) => (h.match(/"token": "([0-9a-f]{32})"/) || [])[1]));
  check('every page has the visit counter once, with the same token, and says in the footer that it sets no cookies',
    counts.every(c => /:1:true$/.test(c)) && tokens.size === 1, counts.join(' '));
  s = await p.evaluate(() => ({ cookie: document.cookie, ls: localStorage.length, ss: sessionStorage.length }));
  check('the site sets no cookies and stores nothing in the browser', !s.cookie && !s.ls && !s.ss, JSON.stringify(s));

  check('no script errors during the interaction checks', !errs.length, errs.join(' | '));
  await b.close();
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})();
