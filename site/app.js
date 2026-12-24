// The main page: school picker, map, school card, charts, tables, sharing and the email to MLAs.
// Loads after common.js (formats, sharing), data.js (schools), logos.js (crests), impacts.js (what schools report) and card.js
// (the school card and the note under the picker).
// Contents: crests, picker, map, card placement, budget breakdown, national standard, select(), sharing, email, charts, tables,
// countdown, start.
{
  const { esc, sign, money, mill, signedMill, pct, gapPct, ord, shortName, isSpecialist, toast, isWeb, copyText, copyOrShow } = BOS;
  const S = window.SCHOOLS;
  const IN = S.filter(s => s.group === 'inner-north');
  const FEED = S.filter(s => s.group === 'feeder');
  const byId = Object.fromEntries(S.map(s => [s.id, s]));
  const $ = id => document.getElementById(id);

  // A school's change: its 2027 budget against its 2026 projected spending. Everything here is worked out in tools/build-data.js.
  const chg = s => s.change.percent;
  // The first screen's parts, shared with tools/build-index.js. tone() is the class that colours a figure; src() makes source links.
  const { less, tone, standard, src, logo, button, buildings, card, note } = schoolParts(window);

  // ---------- School crests ----------
  // Mark crests as loaded (hides initials) or failed (removes the image). Works for crests added later too.
  document.addEventListener('load', e => { if (e.target.matches && e.target.matches('.crest img') && e.target.parentNode) e.target.parentNode.classList.add('ok'); }, true);
  document.addEventListener('error', e => { if (e.target.matches && e.target.matches('.crest img')) e.target.remove(); }, true);

  // Phones and narrow screens (the same 900px breakpoint as styles.css).
  const narrow = matchMedia('(max-width:900px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // For a school picked further down the page (or on the map on a phone), bring it into view: on narrow screens the
  // picker, note and card together; on desktop the card under the cover. The picker at the top never scrolls.
  const showCard = () => {
    const el = narrow.matches ? document.querySelector('.picker') : cardEl;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: narrow.matches || el.offsetHeight > innerHeight * 0.8 ? 'start' : 'nearest' });
  };

  let current = 'majura-primary';
  let feederOn = false;

  // ---------- School picker: an accessible listbox with crests (a native <select> can't show images) ----------
  const btn = $('schoolBtn'), list = $('schoolList');
  const option = s => `<li role="option" id="opt-${esc(s.id)}" data-id="${esc(s.id)}" aria-selected="false">${logo(s, 28)}
      <span class="o-name">${esc(s.name)}</span><span class="o-chg ${tone(s)}">${pct(chg(s))}</span></li>`;
  const optionGroup = (title, group) => `<li role="presentation" class="o-grp">${title}</li>${[...group].sort((a, b) => a.name.localeCompare(b.name)).map(option).join('')}`;
  list.innerHTML = optionGroup('Inner north', IN) + optionGroup('Gungahlin feeder schools', FEED);
  const opts = [...list.querySelectorAll('[role=option]')];
  let active = 0;
  const setActive = i => {
    active = (i + opts.length) % opts.length;
    opts.forEach((o, j) => o.classList.toggle('active', j === active));
    list.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  };
  const openList = () => {
    list.hidden = false; btn.setAttribute('aria-expanded', 'true');
    setActive(opts.findIndex(o => o.dataset.id === current)); list.focus();
  };
  const closeList = (focusBtn = true) => {
    list.hidden = true; btn.setAttribute('aria-expanded', 'false');
    if (focusBtn) btn.focus();
  };
  const choose = i => { closeList(); select(opts[i].dataset.id); };
  btn.addEventListener('click', () => (list.hidden ? openList() : closeList()));
  btn.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); openList(); } });
  list.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowDown') setActive(active + 1);
    else if (k === 'ArrowUp') setActive(active - 1);
    else if (k === 'Home') setActive(0);
    else if (k === 'End') setActive(opts.length - 1);
    else if (k === 'Enter' || k === ' ') choose(active);
    else if (k === 'Escape' || k === 'Tab') { if (k === 'Escape') e.preventDefault(); return closeList(k === 'Escape'); }
    else if (/^[a-z]$/i.test(k)) { // type-ahead: jump to the next school starting with that letter
      const n = opts.length, from = active + 1;
      for (let j = 0; j < n; j++) { const o = opts[(from + j) % n]; if (o.textContent.trim().toLowerCase().startsWith(k.toLowerCase())) { setActive((from + j) % n); break; } }
    } else return;
    e.preventDefault();
  });
  list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) choose(opts.indexOf(o)); });
  list.addEventListener('mousemove', e => { const o = e.target.closest('[role=option]'); if (o && opts.indexOf(o) !== active) setActive(opts.indexOf(o)); });
  document.addEventListener('click', e => { if (!list.hidden && !e.target.closest('.combo')) closeList(false); });

  // ---------- The drawn map: schools placed by their distance from the City Centre ----------
  // Drawn as SVG from each school's latitude and longitude, so it needs no map library, tiles or network.
  // It is drawn at the element's real size (so text stays readable) and redrawn when that size changes.
  const CITY = { lat: -35.2809, lon: 149.1300 };
  const KM_E = 111.32 * Math.cos(35.28 * Math.PI / 180), KM_N = 110.95;
  const km = s => [(s.lon - CITY.lon) * KM_E, (s.lat - CITY.lat) * KM_N]; // [east, north] of the City Centre
  const RINGS = ['#D4D9C9', '#DDE1D4', '#E4E7DC']; // innermost first; further out is the page colour
  const measure = document.createElement('canvas').getContext('2d');
  const textW = (t, size, weight) => { measure.font = `${weight} ${size}px Jost, sans-serif`; return measure.measureText(t).width; };
  const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

  // schools: who to plot. selected: the school to ring and name. Each dot is a button.
  function drawPlan(el, { schools, selected }) {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const narrowPlan = W < 460, font = narrowPlan ? 13 : 14.5;
    const xs = [0, ...schools.map(s => km(s)[0])], ys = [0, ...schools.map(s => km(s)[1])];
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const padX = narrowPlan ? 58 : 84, padT = 34, padB = 34;
    const sc = Math.min((W - 2 * padX) / (x1 - x0), (H - padT - padB) / (y1 - y0));
    const cx = W / 2 - ((x0 + x1) / 2) * sc, cy = padT + (H - padT - padB) / 2 + ((y0 + y1) / 2) * sc;
    const size = Math.max(0.55, Math.min(1, sc / 62));
    const pts = schools.map(s => {
      const [e, n] = km(s), x = cx + e * sc, y = cy - n * sc;
      return { s, x, y, ox: x, oy: y, r: (5 + Math.sqrt(s.budgets['2027'].total / 1e6) * 2.1) * size };
    });
    // Schools a few hundred metres apart would sit on top of each other: nudge them apart, never by more than 14px.
    for (let i = 0; i < 40; i++) {
      for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
        const p = pts[a], q = pts[b], dx = q.x - p.x || 0.5, dy = q.y - p.y, d = Math.hypot(dx, dy), push = (p.r + q.r + 4 - d) / 2;
        if (push > 0) { p.x -= (dx / d) * push; p.y -= (dy / d) * push; q.x += (dx / d) * push; q.y += (dy / d) * push; }
      }
      pts.forEach(p => { const d = Math.hypot(p.x - p.ox, p.y - p.oy); if (d > 14) { p.x = p.ox + ((p.x - p.ox) * 14) / d; p.y = p.oy + ((p.y - p.oy) * 14) / d; } });
    }

    // Labels: each tries the spots around its dot and takes the first that is clear.
    const taken = pts.map(p => [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r]).concat([[cx - 7, cy - 7, cx + 7, cy + 7]]);
    const place = (x, y, r, w, force) => {
      const h = font * 1.2, g = r + 6, d = r * 0.72 + 3;
      const spots = [
        ['start', x + g, y], ['end', x - g, y], ['middle', x, y + r + h / 2 + 3], ['middle', x, y - r - h / 2 - 3],
        ['start', x + d, y - d - 3], ['start', x + d, y + d + 3], ['end', x - d, y - d - 3], ['end', x - d, y + d + 3],
        ['middle', x, y + r + h + 8], ['middle', x, y - r - h - 8]
      ];
      if (x < cx) spots.splice(0, 2, spots[1], spots[0]);
      let best = null, least = Infinity;
      for (const [anchor, tx, ty] of spots) {
        const left = anchor === 'start' ? tx : anchor === 'end' ? tx - w : tx - w / 2;
        const box = [left, ty - h / 2, left + w, ty + h / 2];
        if (box[0] < 4 || box[2] > W - 4 || box[1] < 4 || box[3] > H - 4) continue;
        const hit = taken.reduce((sum, t) => sum + overlap(box, t), 0);
        if (hit < least) { least = hit; best = { anchor, tx, ty, box }; }
        if (!hit) break;
      }
      if (!best || (least > 1 && !force)) return null;
      taken.push(best.box);
      return best;
    };
    const text = (cls, l, inner, id) => `<text class="${cls}" x="${l.tx.toFixed(1)}" y="${(l.ty + font * 0.34).toFixed(1)}" text-anchor="${l.anchor}"${id ? ` data-id="${esc(id)}"` : ''}>${inner}</text>`;
    const words = [];
    // The chosen school is named first (with its change), then the City Centre, then the rest.
    const chosen = pts.find(p => p.s.id === selected);
    if (chosen) {
      const s = chosen.s, name = shortName(s.name), l = place(chosen.x, chosen.y, chosen.r + 4, textW(`${name} ${pct(chg(s))}`, font, 600) + 2, true);
      if (l) words.push(text('lbl sel', l, `${esc(name)} <tspan class="${tone(s)}">${pct(chg(s))}</tspan>`, s.id));
    }
    const cityL = place(cx, cy, 8, textW('City Centre', font, 500) + 2, true);
    if (cityL) words.push(text('city-l', cityL, 'City Centre'));
    [...pts].filter(p => p !== chosen).sort((a, b) => (a.s.group === 'feeder') - (b.s.group === 'feeder')).forEach(p => {
      // Where the full name won't fit, drop the school type, unless another school shares what's left (Lyneham, Campbell).
      const name = shortName(p.s.name), bare = name.replace(/ (Primary|High|College|Cooperative)$/, '');
      const unique = bare !== name && !schools.some(o => o !== p.s && o.name.startsWith(bare));
      let shown = name, l = place(p.x, p.y, p.r, textW(name, font, 400) + 2, false);
      if (!l && unique) { shown = bare; l = place(p.x, p.y, p.r, textW(bare, font, 400) + 2, false); }
      if (l) words.push(text('lbl', l, esc(shown), p.s.id));
    });

    // Distance rings, and a label on each wherever there is room on the circle.
    const step = schools.some(s => s.group === 'feeder') ? 4 : 2;
    // Enough rings to reach the corners, but none beyond the one that takes in the farthest school.
    const far = Math.max(...schools.map(s => Math.hypot(...km(s))));
    const reach = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) / sc, n = Math.min(Math.ceil(reach / step), Math.ceil(far / step));
    let rings = '', ringL = '';
    for (let i = n; i >= 1; i--) rings += `<circle class="ring" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(i * step * sc).toFixed(1)}" fill="${RINGS[i - 1] || '#EBECE4'}"/>`;
    const every = step * sc < 45 ? 2 : 1; // rings drawn close together: label every second one
    for (let i = every; i <= n; i += every) {
      const r = i * step * sc, t = `${i * step} km`, w = textW(t, 13, 400) + 6;
      for (const deg of [250, 225, 270, 110, 135, 290, 200, 315, 60, 160]) {
        const x = cx + r * Math.sin((deg * Math.PI) / 180), y = cy - r * Math.cos((deg * Math.PI) / 180);
        const box = [x - w / 2, y - 9, x + w / 2, y + 9];
        if (box[0] < 6 || box[2] > W - 6 || box[1] < 6 || box[3] > H - 6 || taken.some(o => overlap(box, o))) continue;
        taken.push(box);
        ringL += `<text class="ring-l" x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" style="paint-order:stroke;stroke:${RINGS[i - 1] || '#EBECE4'};stroke-width:5">${t}</text>`;
        break;
      }
    }

    const dots = pts.map(p => {
      const s = p.s, on = s.id === selected, name = `${s.name}, ${pct(chg(s))} in 2027`;
      const cls = `pt ${tone(s)}${s.group === 'feeder' ? ' feeder' : ''}${on ? ' sel' : ''}`;
      const at = `cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"`;
      return `<g class="${cls}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(name)}" data-id="${esc(s.id)}">
        <title>${esc(name)}</title><circle class="hit" ${at} r="${Math.max(p.r + 6, 18).toFixed(1)}"/><circle class="halo" ${at} r="${(p.r + 5).toFixed(1)}"/><circle class="dot" ${at} r="${p.r.toFixed(1)}"/></g>`;
    }).join('');

    // Redrawing replaces the dots, so put keyboard focus back where it was.
    const had = el.contains(document.activeElement) ? document.activeElement.getAttribute('data-id') : null;
    el.innerHTML = `<svg class="plan" viewBox="0 0 ${W} ${H}">${rings}<g aria-hidden="true">${ringL}<rect class="city" x="${(cx - 5.5).toFixed(1)}" y="${(cy - 5.5).toFixed(1)}" width="11" height="11"/></g>${dots}<g aria-hidden="true">${words.join('')}</g></svg>`;
    if (had) { const g = el.querySelector(`.pt[data-id="${had}"]`); if (g) g.focus({ preventScroll: true }); }
  }

  const mapEl = $('map');
  const drawMap = () => drawPlan(mapEl, { schools: feederOn ? S : IN, selected: current });
  mapEl.addEventListener('click', e => { const t = e.target.closest('[data-id]'); if (t) { select(t.getAttribute('data-id')); if (narrow.matches) showCard(); } });
  mapEl.addEventListener('keydown', e => {
    const t = e.target.closest('.pt');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(t.getAttribute('data-id')); if (narrow.matches) showCard(); }
  });

  // ---------- Feeder toggle ----------
  const toggle = $('feederToggle');
  function setFeeder(on) {
    feederOn = on; toggle.checked = on;
    document.querySelectorAll('.feeder-row, .map-key .fk').forEach(el => (el.hidden = !on));
    mapEl.classList.toggle('wide-view', on); // taller, because Gungahlin is well to the north
    drawMap();
  }
  toggle.addEventListener('change', () => setFeeder(toggle.checked));

  // Desktop: the card is a full-width spread under the cover. Narrow screens: straight under the picker, so the answer sits with the question.
  const cardEl = $('card'), bandEl = document.querySelector('.card-band .wrap');
  function placeCard() {
    const target = narrow.matches ? $('cardSlot') : bandEl;
    if (cardEl.parentNode !== target) target.appendChild(cardEl);
  }
  placeCard();
  narrow.addEventListener('change', placeCard);

  // ---------- Why the budget changes: two stacked bars ----------
  function breakdown(s) {
    const a = s.budgets['2026'], b = s.budgets['2027'], widest = Math.max(a.total, b.total);
    const part = (value, cls, label) => (value > 0 ? `<span class="${cls}" style="width:${(value / widest) * 100}%" title="${label}: ${mill(value)}"></span>` : '');
    $('bd-bar-26').innerHTML = part(a.base, 'c-base', 'Base') + part(a.equity, 'c-eq', 'Equity') + part(a.oneOff, 'c-one', 'One-off top-up');
    $('bd-bar-27').innerHTML = part(b.base, 'c-base', 'Base') + part(b.equity, 'c-eq', 'Equity') + part(b.exceptions, 'c-exc', 'Exceptions');
    $('bd-26').textContent = mill(a.total);
    $('bd-27').textContent = mill(b.total);
    $('bd-title').textContent = `Where the change comes from: ${s.name}`;
    const formula26 = a.base + a.equity, formula27 = b.base + b.equity, rises = formula27 >= formula26;
    $('bd-text').innerHTML = `Formula funding (base plus equity) goes ${rises ? 'up' : 'down'} from ${mill(formula26)} to ${mill(formula27)}.` +
      (a.oneOff > 0 ? (rises ? ` But the 2026 one-off top-up of ${mill(a.oneOff)} ends.` : ` The 2026 one-off top-up of ${mill(a.oneOff)} ends too.`) : '') +
      (b.exceptions > 0 ? ` The school gets ${mill(b.exceptions)} in exceptions funding for 2027 to help it adjust.` : '') + src('S1', 'S2');
  }

  // ---------- The national funding standard (againstStandard() in common.js has the sum and the wording rule) ----------
  const standardQuestion = s => `What is ${s.name}'s Schooling Resource Standard figure for 2027, and how much of it reaches the school's budget?`;
  function standardPanel(s) {
    const r = standard(s), below = r.percent < 0;
    $('srsName').textContent = `${s.name} in 2027`;
    $('srsAsk').textContent = standardQuestion(s);
    if (isSpecialist(s)) {
      $('srsBig').innerHTML = '<span>Specialist school</span>';
      $('srsText').innerHTML = `${esc(s.name)}'s students have high support needs, which the standard funds mainly through the disability loading. Comparing its budget with the base amount would say very little, so we don't.${src('S41')}`;
      $('srsBars').innerHTML = $('srsNote').innerHTML = '';
      return;
    }
    // The standard adds a loading for small schools: up to 300 students in a primary school and 700 in a high school (S41).
    const small = (!r.secondary && r.primary <= 300) || (!r.primary && r.secondary <= 700);
    $('srsBig').innerHTML = `<b class="${below ? 'cut' : 'up'}">${gapPct(r.percent)}</b> <span>${below ? 'below' : 'above'} the base amount${src('M')}</span>`;
    $('srsText').innerHTML = (below
      ? `Across ${r.students.toLocaleString('en-AU')} students the base amount alone comes to ${mill(r.base)}. The whole-school budget is ${mill(r.budget)}: <strong>${mill(r.base - r.budget)} less</strong>.${src('S1', 'S41', 'S42', 'M')}`
      : `Being above the base doesn't show it has its full SRS, because the extras for student need come on top.${src('S41')}`) +
      (small ? ` As a smaller school it also attracts a size loading, so its full SRS is higher than the base alone.${src('S41')}` : '');
    const widest = Math.max(r.perStudent, r.basePerStudent);
    const row = (label, v, cls) => `<div class="bd-row"><div class="lbl"><span>${label}</span><span>${money(v)}</span></div><div class="bd-bar"><span class="${cls}" style="width:${(v / widest) * 100}%"></span></div></div>`;
    $('srsBars').innerHTML = row('School budget per student, 2027', r.perStudent, below ? 'c-below' : 'c-above') +
      row(r.primary && r.secondary ? 'SRS base amount per student (primary and secondary mix)' : 'SRS base amount per student, 2027', r.basePerStudent, 'c-base');
    $('srsNote').innerHTML = `${r.preschool ? `The ${r.preschool} preschool children aren't counted, though preschool funding is in the budget.` : 'Base amounts are estimates for 2027.'}${src('S41', 'S42')}`;
  }

  $('copySrs').onclick = () => copyOrShow($('srsAsk').textContent, 'Question copied');

  function standardTable() {
    const line = s => {
      const r = standard(s), below = r.percent < 0;
      return `<tr><th scope="row"><span class="tn">${logo(s, 22)}<span>${esc(shortName(s.name))}</span></span></th><td>${r.students.toLocaleString('en-AU')}</td><td>${money(r.perStudent)}</td><td>${money(r.basePerStudent)}</td>` +
        (isSpecialist(s) ? '<td>Not compared</td></tr>' : `<td><span class="pc ${below ? 'cut' : 'up'}">${gapPct(r.percent)} ${below ? 'below' : 'above'}</span></td></tr>`);
    };
    const lines = group => [...group].sort((a, b) => isSpecialist(a) - isSpecialist(b) || standard(a).percent - standard(b).percent).map(line).join('');
    $('srsTbl').insertAdjacentHTML('beforeend', `<thead><tr><th scope="col">School</th><th scope="col">Students K–12</th><th scope="col">Budget per student</th><th scope="col">SRS base per student</th><th scope="col">Difference</th></tr></thead>
      <tbody><tr class="grp"><td colspan="5">Inner north</td></tr>${lines(IN)}<tr class="grp"><td colspan="5">Gungahlin feeder schools</td></tr>${lines(FEED)}</tbody>`);
  }

  // ---------- Choosing a school updates every part of the page that is about one school ----------
  function select(id, updateUrl = true) {
    const s = byId[id];
    if (!s) return;
    const changed = id !== current;
    current = id;
    if (s.group === 'feeder' && !feederOn) setFeeder(true);
    btn.innerHTML = button(s);
    opts.forEach(o => o.setAttribute('aria-selected', String(o.dataset.id === id)));
    $('srsMini').innerHTML = note(s);
    $('houses').innerHTML = buildings(s);
    cardEl.innerHTML = card(s);
    if (changed) { cardEl.classList.remove('fresh'); void cardEl.offsetWidth; cardEl.classList.add('fresh'); } // fades the new card in
    $('shareSchool').onclick = () => shareSchool(s);
    $('cardImg').onclick = openImage;
    breakdown(s);
    standardPanel(s);
    actions(s);
    drawMap();
    document.querySelectorAll('.bar,.prow').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    if (updateUrl) history.replaceState(null, '', '#' + id);
  }

  // ---------- Sharing ----------
  const COPIED = isWeb() ? 'Link copied. Paste it anywhere to share.' : 'Copied. This is a preview link, so share the live site link once it is published.';
  const siteAddress = location.href.split(/[?#]/)[0].replace(/index\.html$/, '');
  // On the live site a school's link goes through its small share page (site/s/), so Facebook and others show its image card.
  const shareSchool = s => BOS.share({
    title: 'Back Our Schools CBR', url: isWeb() ? `${siteAddress}s/${s.id}.html` : `${siteAddress}#${s.id}`,
    text: `${s.name}: ${pct(chg(s))} in its 2027 budget (${signedMill(s.change.dollars)}). What it means and what you can do:`
  }, COPIED);
  $('shareSite').onclick = () => BOS.share({
    title: 'Back Our Schools CBR', url: siteAddress, text: 'See what the 2027 budgets mean for Canberra\'s inner north public schools:'
  }, COPIED);
  $('copyMotion').onclick = () => copyOrShow($('motionText').textContent, 'Motion copied');

  // The image card pop-up: a preview, a download button and, on phones that can share files, a share button.
  const imgDlg = $('imgDlg');
  let shape = 'square';
  const imgPath = s => `cards/${s.id}-${shape}.png`, imgName = s => `${s.id}-2027-budget-${shape}.png`;
  const imgAlt = s => `Image card: ${s.name}, ${pct(chg(s))} in its 2027 budget`;
  function renderImage() {
    const s = byId[current], img = $('imgPrev'), square = shape === 'square';
    img.src = imgPath(s); img.alt = imgAlt(s);
    img.width = square ? 1080 : 1200; img.height = square ? 1080 : 630;
    $('imgDl').href = imgPath(s); $('imgDl').download = imgName(s);
    imgDlg.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shape === shape)));
    imgDlg.classList.toggle('wide', !square);
  }
  function openImage() {
    if (!imgDlg.showModal) { window.open(imgPath(byId[current])); return; } // very old browsers
    renderImage();
    $('imgShare').hidden = !(isWeb() && navigator.canShare);
    imgDlg.showModal();
  }
  imgDlg.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { shape = b.dataset.shape; renderImage(); }));
  $('imgShare').onclick = async () => {
    const s = byId[current];
    try {
      const res = await fetch(imgPath(s));
      if (!res.ok) throw new Error('image fetch failed');
      const file = new File([await res.blob()], imgName(s), { type: 'image/png' });
      if (!navigator.canShare({ files: [file] })) throw new Error('no file share');
      await navigator.share({ files: [file], title: 'Back Our Schools CBR', text: `${s.name}: ${pct(chg(s))} in its 2027 budget.` });
    } catch (e) { if (!e || e.name !== 'AbortError') toast('Sharing isn\'t available here. Use Download image instead.'); }
  };
  $('actImg').onclick = $('cdImg').onclick = openImage;

  // Clicking the dimmed backdrop closes a pop-up. A click on the pop-up's own padding also targets the dialog itself, so
  // check that the pointer is outside its box.
  [imgDlg, $('emailDlg')].forEach(d => d.addEventListener('click', e => {
    const r = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
  }));

  // ---------- Email the members for the school's electorate ----------
  // Names, electorates and addresses from the Legislative Assembly (S30, S33), alphabetical by surname. Check them after a
  // casual vacancy. data/schools.csv says which electorate each school is in.
  const MEMBERS = {
    Kurrajong: [['Andrew Barr', 'barr@act.gov.au'], ['Thomas Emerson', 'emerson@parliament.act.gov.au'], ['Elizabeth Lee', 'lee@parliament.act.gov.au'],
      ['Rachel Stephen-Smith', 'stephen-smith@act.gov.au'], ['Rebecca Vassarotti', 'vassarotti@parliament.act.gov.au']],
    Yerrabi: [['Andrew Braddock', 'braddock@parliament.act.gov.au'], ['Leanne Castley', 'castley@parliament.act.gov.au'], ['James Milligan', 'milligan@parliament.act.gov.au'],
      ['Suzanne Orr', 'orr@act.gov.au'], ['Michael Pettersson', 'pettersson@act.gov.au']]
  };
  const addresses = s => MEMBERS[s.electorate].map(([, email]) => email);
  function emailParts(s) {
    const r = standard(s), said = IMPACTS[s.id];
    const figures = less(s) ? `Under the projected 2027 budgets, ${s.name} will have ${mill(s.change.dollars)} (${gapPct(chg(s))}) less than it expects to spend in 2026.`
      : 'I\'m concerned about nearby schools with smaller budgets, including Majura Primary, which has the largest percentage reduction in the ACT.';
    // "our school's 2027 budget": at a school getting more funding, the sentence before this one is about Majura.
    const base = !isSpecialist(s) && r.percent < 0
      ? `\n\nPer ${r.who}, our school's 2027 budget is ${money(r.perStudent)}, below the national funding standard's base amount of ${money(r.basePerStudent)}.` : '';
    const community = said ? `\n\nOur school community reports:\n${said.items.map(it => `- ${it.label}: ${it.detail}`).join('\n')}` : '';
    return {
      subject: '2027 budget for ' + s.name,
      body: `Dear Members for ${s.electorate},\n\nI'm a parent at ${s.name}. ${figures}${base}${community}\n\nPlease ask the Education Minister to:\n1. tell each school community, in plain English, what the 2027 budget means for class sizes, learning support and programs;\n2. keep learning support in place for students who need it while the new model settles in;\n3. publish our school's 2027 Schooling Resource Standard figure and how much of it reaches the school.\n\n(Add a sentence about your child or school.)\n\nYours sincerely,\n(Your name, your suburb)`
    };
  }
  const enc = encodeURIComponent;
  function mailto(s) { const e = emailParts(s); return `mailto:${addresses(s)}?subject=${enc(e.subject)}&body=${enc(e.body)}`; }

  // A mailto: link alone does nothing on a computer with no email app set up, and many parents write email in a browser tab.
  // So the button opens a choice: Gmail, Outlook.com, the email app, or copy and paste.
  function openEmail(s) {
    const e = emailParts(s), to = addresses(s), box = $('emText');
    $('emGmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${enc(e.subject)}&body=${enc(e.body)}`;
    $('emOutlook').href = `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${enc(e.subject)}&body=${enc(e.body)}`;
    $('emApp').href = mailto(s);
    box.hidden = true;
    const copies = (button, text, label) => {
      let timer;
      button.textContent = label;
      button.onclick = () => copyText(text).then(
        () => { button.textContent = 'Copied'; clearTimeout(timer); timer = setTimeout(() => (button.textContent = label), 2000); },
        () => { box.value = text; box.hidden = false; box.focus(); box.select(); }); // blocked: show it, selected
    };
    copies($('emCopyTo'), to.join(', '), 'Copy addresses');
    copies($('emCopySubj'), e.subject, 'Copy subject');
    copies($('emCopyBody'), e.body, 'Copy message');
    $('emailDlg').showModal();
  }
  $('emailMlas').addEventListener('click', e => {
    if (!$('emailDlg').showModal) return; // very old browsers: the mailto: link still works
    e.preventDefault(); openEmail(byId[current]);
  });

  // "What you can do", for the chosen school.
  function actions(s) {
    $('emailMlas').href = mailto(s);
    $('mlaList').innerHTML = MEMBERS[s.electorate].map(([name]) => `<li><span class="av" aria-hidden="true">${name.split(' ').map(w => w[0]).join('')}</span>${esc(name)}</li>`).join('');
    document.querySelectorAll('.act-school').forEach(el => (el.textContent = shortName(s.name) + "'s"));
    document.querySelectorAll('.act-electorate').forEach(el => (el.textContent = s.electorate));
    $('actThumb').src = `cards/${s.id}-square.png`; $('actThumb').alt = imgAlt(s);
  }

  // ---------- Every school: budget change (bars) and funding per student (two dots and the gap between them) ----------
  const maxChange = Math.max(...S.map(s => Math.abs(chg(s))));
  const bar = s => `<button class="bar${s.group === 'feeder' ? ' feeder' : ''}" type="button" data-id="${esc(s.id)}" aria-pressed="false">
      <span class="nm">${logo(s, 24)}<span>${esc(shortName(s.name))}</span></span><span class="track"><span class="fill ${tone(s)}" style="width:${(Math.abs(chg(s)) / maxChange) * 50}%"></span></span>
      <span class="v ${tone(s)}">${pct(chg(s))}</span><span class="rk">${less(s) ? `<span class="vh">Reduction rank in the ACT: </span>${ord(s.change.cutRank)}` : '<span class="vh">Gets more</span>'}</span></button>`;
  $('bars').innerHTML = `<h3>Inner north</h3>${IN.map(bar).join('')}
    <div class="feeder-row" hidden><h3>Gungahlin feeder schools</h3>${FEED.map(bar).join('')}</div>`;

  // The scale is set by the mainstream schools; a specialist school's much higher figure runs off the end, marked with a break.
  const perMax = Math.ceil(Math.max(...S.filter(s => !isSpecialist(s)).flatMap(s => [s.change.perStudent2026, s.change.perStudent2027])) * 1.04 / 2000) * 2000;
  const pos = v => Math.min(v / perMax, 1) * 100;
  const perRow = s => {
    const { perStudent2026: before, perStudent2027: after, perStudentRank } = s.change, cls = after < before ? 'cut' : 'up';
    const track = isSpecialist(s) ? '<span class="pbreak" title="Specialist school: off the scale"></span>'
      : `<span class="pline ${cls}" style="left:${Math.min(pos(before), pos(after))}%;width:${Math.abs(pos(after) - pos(before))}%"></span><span class="pdot old" style="left:${pos(before)}%"></span><span class="pdot new ${cls}" style="left:${pos(after)}%"></span>`;
    return `<button class="prow${s.group === 'feeder' ? ' feeder' : ''}" type="button" data-id="${esc(s.id)}" aria-pressed="false">
      <span class="prk"><span class="vh">Funding per student, ACT rank </span>${perStudentRank}</span>
      <span class="nm">${logo(s, 24)}<span class="nm-t">${esc(shortName(s.name))}</span>${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</span>
      <span class="ptrack">${track}</span>
      <span class="pv">${money(after)}</span><span class="pd ${cls}">${sign(after - before)}${money(after - before)}</span></button>`;
  };
  $('perList').innerHTML = `<div class="per-axis" aria-hidden="true"><span>Of 92</span><span>School</span><span class="ax"><span>$0</span><span>${money(perMax / 2)}</span><span>${money(perMax)}</span></span><span>2027</span><span>Change</span></div>` +
    [...S].sort((a, b) => a.change.perStudentRank - b.change.perStudentRank).map(perRow).join('');

  document.querySelectorAll('.bar,.prow').forEach(b => b.addEventListener('click', () => { select(b.dataset.id); showCard(); }));
  const viewButtons = document.querySelectorAll('.view-switch button');
  viewButtons.forEach(b => b.addEventListener('click', () => {
    $('viewPer').hidden = b.dataset.view !== 'per'; $('viewChange').hidden = b.dataset.view !== 'change';
    viewButtons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  // ---------- All the numbers ----------
  const inMillions = n => (n / 1e6).toFixed(2);
  const row = s => `<tr${s.group === 'feeder' ? ' class="feeder-row" hidden' : ''}><th scope="row"><span class="tn">${logo(s, 22)}<span>${esc(shortName(s.name))}</span></span></th>${['2023', '2024', '2025'].map(y => `<td class="past">${s.budgets[y] ? inMillions(s.budgets[y].total) : '–'}</td>`).join('')}
    <td>${inMillions(s.budgets['2026'].projActual)}</td><td class="y27">${inMillions(s.budgets['2027'].total)}</td><td class="ps">${money(s.change.perStudent2027)}</td><td class="${tone(s)}">${sign(s.change.dollars)}${inMillions(Math.abs(s.change.dollars))}</td><td><span class="pc ${tone(s)}">${pct(chg(s))}</span></td></tr>`;
  $('tbl').insertAdjacentHTML('beforeend',
    `<thead><tr><th scope="col">School</th><th scope="col" class="past">2023</th><th scope="col" class="past">2024</th><th scope="col" class="past">2025</th><th scope="col">2026 spending</th><th scope="col" class="y27">2027 budget</th><th scope="col" class="ps">Per student 2027</th><th scope="col">Change</th><th scope="col">Change %</th></tr></thead><tbody>
    <tr class="grp"><td colspan="9">Inner north</td></tr>${IN.map(row).join('')}
    <tr class="grp feeder-row" hidden><td colspan="9">Gungahlin feeder schools</td></tr>${FEED.map(row).join('')}</tbody>`);
  standardTable();

  // ---------- Countdown to February, the census month (petition.js keeps the petition's own dates) ----------
  BOS.eachCanberraDay(today => {
    const days = Math.round((Date.UTC(2027, 1, 1) - today) / 864e5);
    $('countdown').hidden = today >= Date.UTC(2027, 2, 1); // gone from March
    $('cdDays').textContent = days > 0 ? days : 'Now';
    $('cdUnit').textContent = days > 1 ? 'days' : days === 1 ? 'day' : '';
    $('cd-h').textContent = days > 0 ? 'Until the February census that sets final 2027 budgets' : 'The February census is happening now. It sets final 2027 budgets';
  });

  // ---------- Start ----------
  const linked = location.hash.slice(1);
  select(byId[linked] ? linked : 'majura-primary', false);
  BOS.openBoxesForLinks();
  addEventListener('beforeprint', () => { $('srcBox').open = true; });
  // A school link pasted into the address bar while the page is open changes only the hash.
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (byId[id] && id !== current) select(id, false); });
  // The map is drawn to its size, so redraw it when that changes, and once the fonts have loaded (its labels are measured).
  new ResizeObserver(drawMap).observe(mapEl);
  document.fonts.ready.then(drawMap);
}
