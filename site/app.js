// Back Our Schools CBR — interactions. Data: window.SCHOOLS (data.js, built from data/).
{
  const S = window.SCHOOLS || [];
  const IN = S.filter(s => s.group === 'inner-north');
  const FEED = S.filter(s => s.group === 'feeder');
  const byId = Object.fromEntries(S.map(s => [s.id, s]));
  const CUT = '#B24A2B', UP = '#2D6A63'; // keep in step with --cut and --up in styles.css

  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-AU');
  const mill = n => '$' + (Math.abs(n) / 1e6).toFixed(2) + 'm';
  const sgnMill = n => (n < 0 ? '−' : '+') + mill(n);
  const pct = p => (p < 0 ? '−' : '+') + Math.abs(p).toFixed(1) + '%';
  const src = (...ids) => ids.map(i => `<sup class="src"><a href="#${i}">${i === 'M' ? 'calc' : i}</a></sup>`).join('');
  const chg = s => s.change.vs2026ProjectedActual_pct;
  const d$ = s => s.change['vs2026ProjectedActual_$'];
  const col = s => (chg(s) < 0 ? CUT : UP);
  const shortName = n => n.replace(' District', '').replace(' Primary School', ' Primary').replace(' High School', ' High').replace(' School', '');
  const toast = msg => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); };
  const $ = id => document.getElementById(id);
  const ps27 = s => s.change.perStudent2027, ps26 = s => s.change.perStudent2026ProjActual;
  const specialist = s => /specialist/i.test(s.type);
  // Two ACT-wide ranks, both out of all 92 schools with figures (data/add_per_student_rank.py, METHODOLOGY.md):
  // cutRank: 1 = the biggest percentage cut. perRank: 1 = the most 2027 budget per student.
  const cutRank = s => s.change.actRankOf92_byPctCut, perRank = s => s.change.actRankOf92_byPerStudent2027;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const initials = n => shortName(n).split(/[\s']+/).filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('');

  // ---------- School crests (hotlinked from each school's website, cropped with CSS) ----------
  // Shows the school's initials until the crest loads, and keeps them if it can't load.
  const LOGOS = window.LOGOS || {};
  function logo(s, size) {
    const L = LOGOS[s.id];
    let img = '';
    if (L) {
      const [x0, y0, w, h] = L.crop, k = (size * 0.9) / Math.max(w, h);
      img = `<img src="${esc(L.src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"
        style="width:${(L.W * k).toFixed(1)}px;height:${(L.H * k).toFixed(1)}px;left:${((size - w * k) / 2 - x0 * k).toFixed(1)}px;top:${((size - h * k) / 2 - y0 * k).toFixed(1)}px">`;
    }
    return `<span class="crest" style="--s:${size}px" aria-hidden="true"><span class="ini">${esc(initials(s.name))}</span>${img}</span>`;
  }
  // Mark crests as loaded (hides initials) or failed (removes the image). Works for crests added later too.
  document.addEventListener('load', e => { if (e.target.matches && e.target.matches('.crest img') && e.target.parentNode) e.target.parentNode.classList.add('ok'); }, true);
  document.addEventListener('error', e => { if (e.target.matches && e.target.matches('.crest img')) e.target.remove(); }, true);

  // Phones and narrow screens (the same 900px breakpoint as styles.css).
  const narrow = matchMedia('(max-width:900px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // For a school picked further down the page (or on the map on a phone), bring it into view: on narrow screens the
  // picker, note and card together; on desktop the card under the cover. The picker at the top never scrolls.
  const showCard = () => {
    const el = narrow.matches ? document.querySelector('.picker') : $('card');
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: narrow.matches || el.offsetHeight > innerHeight * 0.8 ? 'start' : 'nearest' });
  };

  let current = 'majura-primary';
  let feederOn = false;

  // ---------- School picker: an accessible listbox with crests (a native <select> can't show images) ----------
  const btn = $('schoolBtn'), list = $('schoolList');
  const byName = (a, b) => a.name.localeCompare(b.name);
  const ORDER = [...[...IN].sort(byName), ...[...FEED].sort(byName)];
  const opt = s => `<li role="option" id="opt-${esc(s.id)}" data-id="${esc(s.id)}" aria-selected="false">${logo(s, 28)}
      <span class="o-name">${esc(s.name)}</span><span class="o-chg ${chg(s) < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span></li>`;
  list.innerHTML = `<li role="presentation" class="o-grp" id="grp-in">Inner north</li>${ORDER.filter(s => s.group === 'inner-north').map(opt).join('')}` +
    `<li role="presentation" class="o-grp">Gungahlin feeder schools</li>${ORDER.filter(s => s.group === 'feeder').map(opt).join('')}`;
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
  const renderBtn = s => {
    btn.innerHTML = `<span class="vh">Your school: </span>${logo(s, 36)}<span class="b-txt"><span class="b-name">${esc(s.name)}</span><span class="b-sub">${esc(s.suburb)}, <span class="${chg(s) < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span> in 2027</span></span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
    opts.forEach(o => o.setAttribute('aria-selected', String(o.dataset.id === s.id)));
  };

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
      if (l) words.push(text('lbl sel', l, `${esc(name)} <tspan class="${chg(s) < 0 ? 'cut' : 'up'}">${pct(chg(s))}</tspan>`, s.id));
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
      const cls = `pt ${chg(s) < 0 ? 'cut' : 'up'}${s.group === 'feeder' ? ' feeder' : ''}${on ? ' sel' : ''}`;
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

  // ---------- The row of school buildings under the headline: one per inner north school, filled if it has less funding ----------
  // The site's mark (a school with a flag): solid with window holes, or in outline. tools/build-cards.js draws the same.
  const SOLID = '<svg viewBox="0 0 30 30"><path fill-rule="evenodd" d="M14.2 2h1.6v8.2L23 14.5V16h5.5v12h-27V16H7v-1.5l7.2-4.3zM3.8 19h3v3.5h-3zM8 19h2.7v3.5H8zM19.3 19H22v3.5h-2.7zM23.2 19h3v3.5h-3zM15.8 2.5H23v5h-7.2z"/></svg>';
  const OUTLINE = '<svg viewBox="0 0 30 30"><path d="M15 3v8M15 3.5h7V8h-7M7.5 16v-1l7.5-4.5 7.5 4.5v1M2.5 17h25v10h-25zM13 27v-5.5h4V27"/></svg>';
  const houses = () => {
    $('houses').innerHTML = [...IN].sort((a, b) => chg(a) - chg(b)).map(s =>
      `<span class="house${chg(s) < 0 ? ' cut' : ''}${s.id === current ? ' sel' : ''}" title="${esc(s.name)}, ${pct(chg(s))}">${chg(s) < 0 ? SOLID : OUTLINE}</span>`).join('');
  };

  // ---------- Feeder toggle ----------
  const toggle = $('feederToggle');
  function setFeeder(on) {
    feederOn = on; toggle.checked = on;
    document.querySelectorAll('.feeder-row, .map-key .fk').forEach(el => (el.hidden = !on));
    mapEl.classList.toggle('wide-view', on); // taller, because Gungahlin is well to the north
    drawMap();
  }
  toggle.addEventListener('change', () => setFeeder(toggle.checked));

  // ---------- School card placement ----------
  // Desktop: a full-width spread under the cover. Narrow screens: straight under the picker, so the answer sits with the question.
  const cardEl = $('card'), bandEl = document.querySelector('.card-band .wrap');
  function placeCard() {
    const target = narrow.matches ? $('cardSlot') : bandEl;
    if (cardEl.parentNode !== target) target.appendChild(cardEl);
  }
  placeCard();
  narrow.addEventListener('change', placeCard);

  // ---------- Schooling Resource Standard: school budget per student beside the SRS base amount (srs.js) ----------
  // Base only, before loadings; preschool children aren't counted because the SRS doesn't cover preschool.
  // Never describe this as a school's students being funded below the SRS: see the #srs section in index.html.
  const SRS = window.SRS;
  function srs(s) {
    const [pre, k6, sec] = SRS.levels[s.id], n = k6 + sec, budget = s.budgets['2027'].total;
    const base = k6 * SRS.primary + sec * SRS.secondary;
    const who = k6 && sec ? 'K–10 student' : k6 ? (/P–2/.test(s.type) ? 'K–2 student' : 'K–6 student') : /11–12/.test(s.type) ? 'Year 11–12 student' : 'Year 7–10 student';
    return { pre, k6, sec, n, budget, base, who, per: budget / n, perBase: base / n, pct: (budget / base - 1) * 100 };
  }
  const gapPct = p => Math.abs(p).toFixed(1) + '%';

  // ---------- School card ----------
  const ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/></svg>';
  const ICON_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="m21 15-5-5L5 21"/></svg>';
  function card(s) {
    const c = s.change, b27 = s.budgets['2027'], per = c.perStudent2027 - c.perStudent2026ProjActual, less = d$(s) < 0;
    return `<div class="c-head"><div><h2 class="h3">${esc(s.name)}${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</h2>
        <div class="meta">${esc(s.type)}, ${esc(s.suburb)}, ${b27.enrol.toLocaleString('en-AU')} students${src('S1')}</div></div>
        <div class="c-tools"><button class="icon-btn" type="button" id="cardImg" aria-label="Image card for ${esc(s.name)}" title="Image card">${ICON_IMG}</button>
        <button class="icon-btn" type="button" id="shareSchool" aria-label="Share ${esc(s.name)}" title="Share">${ICON_SHARE}</button></div></div>
      <div class="c-lead"><div><div class="delta ${less ? 'cut' : 'up'}">${pct(chg(s))}</div>
        <p class="sub">${less ? `<strong>${mill(d$(s))} less</strong> in 2027 than it expects to spend in 2026, about ${money(per)} less per student.` :
        `<strong>${mill(d$(s))} more</strong> in 2027 than it expects to spend in 2026, about ${money(per)} more per student.`}${src('S1', 'S2', 'M')}</p></div>
      <p class="vs-budget">Compared with its 2026 budget instead: <span class="nw"><strong class="${c.vs2026Budget_pct < 0 ? 'cut' : 'up'}">${pct(c.vs2026Budget_pct)}</strong> (${sgnMill(c['vs2026Budget_$'])})${src('S1', 'S2', 'M')}</span></p>
      </div><div class="c-num"><dl class="facts">
        <div><dt>2027 budget</dt><dd>${mill(b27.total)}${src('S1')}</dd></div>
        <div><dt>2026 spending</dt><dd>${mill(s.budgets['2026'].projActual)}${src('S2')}</dd></div>
        <div><dt>Per student, 2027</dt><dd>${money(ps27(s))}<span class="dd-note">${ord(perRank(s))} of 92${src('S1', 'M')}</span></dd></div>
        <div><dt>${less ? 'Reduction rank' : 'Across the ACT'}</dt><dd>${less ? ord(cutRank(s)) : 'Gets more'}<span class="dd-note">${less ? (cutRank(s) === 1 ? 'largest of 92' : 'of 92 schools') : 'than it spends in 2026'}${src('M')}</span></dd></div></dl></div>
      <div class="c-rep">${impacts(s)}<a class="more" href="#breakdown">Why it changes</a><span class="more-row"><a class="more ext" href="https://www.actparents.org.au/images/school-funding-explorer/index.html" rel="noopener">Budget since 2023, from ACT Parents</a>${src('S50')}</span></div>`;
  }

  // ---------- What the school community has said (impacts.js) ----------
  const IMP = window.IMPACTS || {};
  const ICONS = {
    lsa: '<path d="M9 7a3 3 0 1 0 0-.01M3.5 20c.5-3.5 2.8-5.5 5.5-5.5s5 2 5.5 5.5"/><path d="M15.5 11.5l4 4m0-4-4 4"/>',
    staff: '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
    program: '<path d="M12 21c-4.5-2-7-5.5-7-10 4 0 6 1.5 7 4 1-2.5 3-4 7-4 0 4.5-2.5 8-7 10z"/><path d="M12 15V6"/>',
    language: '<path d="M4 6h10M9 4v2c0 4-2.5 7-5 8M6.5 10c1 2 3 3.5 5.5 4"/><path d="M13 20l3.5-8 3.5 8M14.2 17.5h4.6"/>',
    office: '<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
    class: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10"/>'
  };
  function impacts(s) {
    const I = IMP[s.id];
    if (I && I.items && I.items.length) return `<div class="c-imp"><p class="c-imp-h">What ${esc(I.by)} report</p><ul class="chips">${I.items.map(it =>
      `<li class="chip"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[it.icon] || ICONS.class}</svg><span><b>${esc(it.label)}</b> ${esc(it.detail)}${src(...it.src)}</span></li>`).join('')}</ul></div>`;
    if (d$(s) < 0) return `<div class="c-imp none"><p>No public reports yet on what this means in class. <a href="#ask" class="ask-link">Questions to ask your principal</a></p></div>`;
    return '';
  }
  // "Questions to ask your principal" opens the details box in the students section.
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.ask-link'); if (a) { const d = $('ask'); if (d) d.open = true; } });

  // ---------- Breakdown graphic ----------
  function breakdown(s) {
    const a = s.budgets['2026'], b = s.budgets['2027'];
    const max = Math.max(a.total, b.total);
    const seg = (v, cls, label) => v > 0 ? `<span class="${cls}" style="width:${(v / max) * 100}%" title="${label}: ${mill(v)}"></span>` : '';
    document.getElementById('bd-bar-26').innerHTML = seg(a.base, 'c-base', 'Base') + seg(a.equity, 'c-eq', 'Equity') + seg(a.oneOff, 'c-one', 'One-off top-up');
    document.getElementById('bd-bar-27').innerHTML = seg(b.base, 'c-base', 'Base') + seg(b.equity, 'c-eq', 'Equity') + seg(b.exceptions, 'c-exc', 'Exceptions');
    document.getElementById('bd-26').textContent = mill(a.total);
    document.getElementById('bd-27').textContent = mill(b.total);
    const f26 = a.base + a.equity, f27 = b.base + b.equity;
    document.getElementById('bd-title').textContent = `Where the change comes from: ${s.name}`;
    document.getElementById('bd-text').innerHTML =
      `Formula funding (base plus equity) goes ${f27 >= f26 ? 'up' : 'down'} from ${mill(f26)} to ${mill(f27)}. ` +
      (a.oneOff > 0 ? `But the 2026 one-off top-up of ${mill(a.oneOff)} ends.` : '') +
      (b.exceptions > 0 ? ` The school gets ${mill(b.exceptions)} in exceptions funding for 2027 to help it adjust.` : '') +
      src('S1', 'S2');
  }

  // ---------- The #srs section for the chosen school ----------
  const srsQuestion = s => `What is ${s.name}'s Schooling Resource Standard figure for 2027, and how much of it reaches the school's budget?`;
  function srsPanel(s) {
    const r = srs(s), below = r.pct < 0, spec = specialist(s);
    $('srsName').textContent = `${s.name} in 2027`;
    $('srsBig').innerHTML = spec ? '<span>Specialist school</span>' : `<b class="${below ? 'cut' : 'up'}">${gapPct(r.pct)}</b> <span>${below ? 'below' : 'above'} the base amount${src('M')}</span>`;
    const size = !spec && ((r.k6 && !r.sec && r.k6 <= 300) || (!r.k6 && r.sec <= 700))
      ? ' As a smaller school it also attracts a size loading, so its full SRS is higher than the base alone.' : '';
    $('srsText').innerHTML = spec
      ? `${esc(s.name)}'s students have high support needs, which the standard funds mainly through the disability loading. Comparing its budget with the base amount would say very little, so we don't.${src('S41')}`
      : (below ? `Across ${r.n.toLocaleString('en-AU')} students the base amount alone comes to ${mill(r.base)}. The whole-school budget is ${mill(r.budget)}: <strong>${mill(r.base - r.budget)} less</strong>.${src('S1', 'S41', 'S42', 'M')}`
          : `Being above the base doesn't show it has its full SRS, because the extras for student need come on top.${src('S41')}`) +
        (size ? size + src('S41') : '');
    const max = Math.max(r.per, r.perBase);
    const row = (label, v, cls) => `<div class="bd-row"><div class="lbl"><span>${label}</span><span>${money(v)}</span></div><div class="bd-bar"><span class="${cls}" style="width:${(v / max) * 100}%"></span></div></div>`;
    $('srsBars').innerHTML = spec ? '' : row('School budget per student, 2027', r.per, below ? 'c-below' : 'c-above') + row(r.k6 && r.sec ? 'SRS base amount per student (primary and secondary mix)' : 'SRS base amount per student, 2027', r.perBase, 'c-base');
    $('srsNote').innerHTML = spec ? '' : `${r.pre ? `The ${r.pre} preschool children aren't counted, though preschool funding is in the budget.` : 'Base amounts are estimates for 2027.'}${src('S41', 'S42')}`;
    $('srsAsk').textContent = srsQuestion(s);
  }
  // The short version under the school picker. The last line sets the inner north's two counts side by side:
  // less funding (2027 against 2026 spending) is not the same measure as a budget below the SRS base amount.
  const compared = IN.filter(s => !specialist(s)), under = compared.filter(s => srs(s).pct < 0), fewer = IN.filter(s => d$(s) < 0);
  const tally = `Inner north: ${under.length} of ${compared.length} schools compared are below it, including ${under.filter(s => d$(s) < 0).length} of the ${fewer.length} with less funding.`;
  const more = `<p class="sm-links"><a href="#srs">What this means</a><a class="to-card" href="#card">See the full budget</a></p>`;
  function srsMini(s) {
    const el = $('srsMini');
    if (specialist(s)) {
      el.innerHTML = `<p class="sm-v">A specialist school, so the funding standard's base amount isn't a useful comparison.${src('S41')}</p><p class="sm-all">${tally}${src('M')}</p>${more}`;
      return;
    }
    const r = srs(s), below = r.pct < 0, max = Math.max(r.per, r.perBase);
    el.innerHTML = `<p class="sm-v"><b class="${below ? 'cut' : 'up'}">${gapPct(r.pct)}</b> ${below ? 'below' : 'above'} the funding standard's base amount${src('M')}</p>
      <div class="sm-bar" aria-hidden="true"><span class="${below ? 'below' : 'above'}" style="width:${(r.per / max) * 100}%"></span><i style="left:${(r.perBase / max) * 100}%"></i></div>
      <p>School budget ${money(r.per)} per ${r.who}. SRS base amount ${money(r.perBase)}.${src('S1', 'S41', 'S42', 'M')}</p>
      <p class="sm-all">${tally}${src('M')}</p>${more}`;
  }
  if ($('copySrs')) $('copySrs').onclick = () => copyText($('srsAsk').textContent).then(() => toast('Question copied'), () => showLink($('srsAsk').textContent));
  function srsTable() {
    const line = s => {
      const r = srs(s);
      return `<tr><th scope="row"><span class="tn">${logo(s, 22)}<span>${esc(shortName(s.name))}</span></span></th><td>${r.n.toLocaleString('en-AU')}</td><td>${money(r.per)}</td><td>${money(r.perBase)}</td>` +
        (specialist(s) ? '<td>Not compared</td></tr>' : `<td><span class="pc ${r.pct < 0 ? 'cut' : 'up'}">${gapPct(r.pct)} ${r.pct < 0 ? 'below' : 'above'}</span></td></tr>`);
    };
    const order = list => [...list].sort((a, b) => specialist(a) - specialist(b) || srs(a).pct - srs(b).pct).map(line).join('');
    $('srsTbl').insertAdjacentHTML('beforeend', `<thead><tr><th scope="col">School</th><th scope="col">Students K–12</th><th scope="col">Budget per student</th><th scope="col">SRS base per student</th><th scope="col">Difference</th></tr></thead>
      <tbody><tr class="grp"><td colspan="5">Inner north</td></tr>${order(IN)}<tr class="grp"><td colspan="5">Gungahlin feeder schools</td></tr>${order(FEED)}</tbody>`);
  }

  // ---------- Sources are folded away: open them when a citation, "calc" or a link to the section is followed ----------
  const srcBox = $('srcBox');
  const numBox = $('numBox'); // the table of every number: opened by "View as a table" under the chart
  const openSources = id => { const t = id && $(id); if (t && numBox && (id === 'numbers' || id === 'numBox')) numBox.open = true; if (t && (id === 'sources' || srcBox.contains(t))) { srcBox.open = true; return t; } };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) openSources(a.getAttribute('href').slice(1)); });
  addEventListener('hashchange', () => { const t = openSources(location.hash.slice(1)); if (t) t.scrollIntoView(); });
  addEventListener('beforeprint', () => { srcBox.open = true; });
  const linked = openSources(location.hash.slice(1)); // arriving from another page, such as the news page
  if (linked) requestAnimationFrame(() => linked.scrollIntoView());

  // ---------- Select ----------
  function select(id, updateUrl = true) {
    const s = byId[id]; if (!s) return;
    current = id;
    if (s.group === 'feeder' && !feederOn) setFeeder(true);
    renderBtn(s);
    const el = document.getElementById('card'); el.innerHTML = card(s); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    $('shareSchool').onclick = () => share(s);
    $('cardImg').onclick = () => openImage(s);
    breakdown(s);
    srsPanel(s);
    srsMini(s);
    document.querySelectorAll('.bar,.prow').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    actions(s);
    houses();
    drawMap();
    if (updateUrl) history.replaceState(null, '', '#' + id);
  }

  // ---------- Share ----------
  // Uses the phone's share sheet on the live site; otherwise copies the link, and if the browser
  // blocks copying (for example a file opened from disk), shows the link to copy by hand.
  const isWeb = /^https?:$/.test(location.protocol);
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise((ok, fail) => {
      const ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      // Inside an open pop-up if there is one: the rest of the page can't take focus while a pop-up is open.
      (document.querySelector('dialog[open]') || document.body).appendChild(ta); ta.select();
      let done = false; try { done = document.execCommand('copy'); } catch (e) {}
      ta.remove(); done ? ok() : fail();
    });
  }
  function showLink(t) {
    const d = $('shareDlg'), ta = $('shareText');
    ta.value = t;
    if (d && d.showModal) { d.showModal(); ta.focus(); ta.select(); } else window.prompt('Copy this link:', t);
  }
  async function share(s) {
    // On the live site, school links go through a small share page so Facebook and others show the school's image card.
    const base = location.href.split(/[?#]/)[0].replace(/index\.html$/, '');
    const url = s ? (isWeb ? base + 's/' + s.id + '.html' : base + '#' + s.id) : base;
    const text = s ? `${s.name}: ${pct(chg(s))} in its 2027 budget (${sgnMill(d$(s))}). What it means and what you can do:` :
      'See what the 2027 budgets mean for Canberra\'s inner north public schools:';
    const data = { title: 'Back Our Schools CBR', text, url };
    if (isWeb && navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; } // user closed the share sheet
    }
    const full = text + ' ' + url;
    try { await copyText(full); toast(isWeb ? 'Link copied. Paste it anywhere to share.' : 'Copied. This is a preview link, so share the live site link once it is published.'); }
    catch (e) { showLink(full); }
  }
  // Image card: opens a pop-up with a preview, a download button and, on phones that can share files, a share button.
  let imgShape = 'square';
  function imgPath(s) { return `cards/${s.id}-${imgShape}.png`; }
  function renderImage() {
    const s = byId[current], img = $('imgPrev'), dl = $('imgDl');
    img.src = imgPath(s); img.alt = `Image card: ${s.name}, ${pct(chg(s))} in its 2027 budget`;
    img.width = imgShape === 'square' ? 1080 : 1200; img.height = imgShape === 'square' ? 1080 : 630;
    dl.href = imgPath(s); dl.setAttribute('download', `${s.id}-2027-budget-${imgShape}.png`);
    document.querySelectorAll('#imgDlg .seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shape === imgShape)));
    $('imgDlg').classList.toggle('wide', imgShape === 'wide');
  }
  function openImage(s) {
    const d = $('imgDlg'); if (!d) return;
    if (s && s.id !== current) select(s.id);
    renderImage();
    $('imgShare').hidden = !(isWeb && navigator.canShare);
    if (d.showModal) d.showModal(); else window.open(imgPath(byId[current]));
  }
  document.querySelectorAll('#imgDlg .seg button').forEach(b => b.addEventListener('click', () => { imgShape = b.dataset.shape; renderImage(); }));
  // Clicking the dimmed backdrop closes the pop-up. The backdrop click targets the dialog itself, but so
  // does a click on the dialog's padding, so check the pointer is outside the dialog's box.
  if ($('imgDlg')) $('imgDlg').addEventListener('click', e => {
    const d = $('imgDlg'), r = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
  });
  if ($('imgShare')) $('imgShare').onclick = async () => {
    const s = byId[current];
    try {
      const res = await fetch(imgPath(s));
      if (!res.ok) throw new Error('image fetch failed');
      const blob = await res.blob();
      const file = new File([blob], `${s.id}-2027-budget-${imgShape}.png`, { type: 'image/png' });
      if (!navigator.canShare({ files: [file] })) throw new Error('no file share');
      await navigator.share({ files: [file], title: 'Back Our Schools CBR', text: `${s.name}: ${pct(chg(s))} in its 2027 budget.` });
    } catch (err) { if (!err || err.name !== 'AbortError') toast('Sharing isn\'t available here. Use Download image instead.'); }
  };
  if ($('shareSite')) $('shareSite').onclick = () => share(null);
  if ($('copyMotion')) $('copyMotion').onclick = () => copyText($('motionText').textContent).then(() => toast('Motion copied'), () => showLink($('motionText').textContent));

  // ---------- What you can do: email the five Members for Kurrajong, share the card ----------
  // Addresses from the Legislative Assembly's members pages (S33, S34).
  const MLAS = ['barr@act.gov.au', 'stephen-smith@act.gov.au', 'lee@parliament.act.gov.au', 'vassarotti@parliament.act.gov.au', 'emerson@parliament.act.gov.au'];
  function emailParts(s) {
    const less = d$(s) < 0, I = IMP[s.id];
    const fig = less ? `Under the projected 2027 budgets, ${s.name} will have ${mill(d$(s))} (${Math.abs(chg(s)).toFixed(1)}%) less than it expects to spend in 2026.`
      : `I'm concerned about nearby schools with smaller budgets, including Majura Primary, which has the largest percentage reduction in the ACT.`;
    // One line per item, labels as written: lowercasing them turned "LSA" and "English" into "lsa" and "english".
    const rep = I ? `\n\nOur school community reports:\n${I.items.map(it => `- ${it.label}: ${it.detail}`).join('\n')}` : '';
    const r = srs(s);
    // Name the budget: at a school getting more funding, the sentence before this one is about Majura.
    const std = !specialist(s) && r.pct < 0 ? `\n\nPer ${r.who}, our school's 2027 budget is ${money(r.per)}, below the national funding standard's base amount of ${money(r.perBase)}.` : '';
    const body = `Dear Members for Kurrajong,\n\nI'm a parent at ${s.name}. ${fig}${std}${rep}\n\nPlease ask the Education Minister to:\n1. tell each school community, in plain English, what the 2027 budget means for class sizes, learning support and programs;\n2. keep learning support in place for students who need it while the new model settles in;\n3. publish our school's 2027 Schooling Resource Standard figure and how much of it reaches the school.\n\n(Add a sentence about your child or school.)\n\nYours sincerely,\n(Your name, your suburb)`;
    return { to: MLAS.join(','), subject: '2027 budget for ' + s.name, body };
  }
  const enc = encodeURIComponent;
  function emailHref(s) { const e = emailParts(s); return `mailto:${e.to}?subject=${enc(e.subject)}&body=${enc(e.body)}`; }
  // "Write the email" can't rely on mailto: alone. It only works when the computer has an email app set up, and many parents
  // write email in Gmail or Outlook in a browser, where mailto: just asks which app to use. So the button opens a choice:
  // Gmail, Outlook.com, the email app, or copy and paste. Without JavaScript the button stays a plain mailto: link.
  function openEmail(s) {
    const d = $('emailDlg'), e = emailParts(s);
    $('emGmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${e.to}&su=${enc(e.subject)}&body=${enc(e.body)}`;
    $('emOutlook').href = `https://outlook.live.com/mail/0/deeplink/compose?to=${e.to}&subject=${enc(e.subject)}&body=${enc(e.body)}`;
    $('emApp').href = emailHref(s);
    const ta = $('emText'); ta.hidden = true;
    const copy = (btn, text, label) => { btn.onclick = () => copyText(text).then(() => {
      btn.textContent = 'Copied'; clearTimeout(btn.t); btn.t = setTimeout(() => (btn.textContent = label), 2000);
    }, () => { ta.value = text; ta.hidden = false; ta.focus(); ta.select(); }); btn.textContent = label; };
    copy($('emCopyTo'), MLAS.join(', '), 'Copy addresses');
    copy($('emCopySubj'), e.subject, 'Copy subject');
    copy($('emCopyBody'), e.body, 'Copy message');
    d.showModal();
  }
  if ($('emailMlas')) $('emailMlas').addEventListener('click', ev => {
    if (!$('emailDlg') || !$('emailDlg').showModal) return; // very old browsers: the mailto: link still works
    ev.preventDefault(); openEmail(byId[current]);
  });
  function actions(s) {
    if ($('emailMlas')) $('emailMlas').href = emailHref(s);
    document.querySelectorAll('.act-school').forEach(el => (el.textContent = shortName(s.name) + "'s"));
    if ($('actThumb')) { $('actThumb').src = `cards/${s.id}-square.png`; $('actThumb').alt = `Image card: ${s.name}, ${pct(chg(s))} in its 2027 budget`; }
  }
  if ($('actImg')) $('actImg').onclick = () => openImage(byId[current]);

  // ---------- Bars ----------
  const maxAbs = Math.max(...S.map(s => Math.abs(chg(s))));
  const bar = s => {
    const p = chg(s), w = (Math.abs(p) / maxAbs) * 50;
    return `<button class="bar${s.group === 'feeder' ? ' feeder' : ''}" type="button" data-id="${esc(s.id)}" aria-pressed="false">
      <span class="nm">${logo(s, 24)}<span>${esc(shortName(s.name))}</span></span><span class="track"><span class="fill" style="background:${col(s)};width:${w}%;${p < 0 ? 'right:50%' : 'left:50%'}"></span></span>
      <span class="v ${p < 0 ? 'cut' : 'up'}">${pct(p)}</span><span class="rk">${p < 0 ? `<span class="vh">Reduction rank in the ACT: </span>${ord(cutRank(s))}` : '<span class="vh">Gets more</span>'}</span></button>`;
  };
  document.getElementById('bars').innerHTML = `<h3>Inner north</h3>${IN.map(bar).join('')}
    <div class="feeder-row" hidden><h3>Gungahlin feeder schools</h3>${FEED.map(bar).join('')}</div>`;
  document.querySelectorAll('.bar').forEach(b => b.addEventListener('click', () => { select(b.dataset.id); showCard(); }));

  // ---------- Funding per student (dumbbell: 2026 spending per student → 2027 budget per student) ----------
  // The scale is set by the mainstream schools; a specialist school's much higher figure runs off the end, marked with a break.
  const perMax = Math.ceil(Math.max(...S.filter(s => !specialist(s)).map(s => Math.max(ps26(s), ps27(s)))) * 1.04 / 2000) * 2000;
  const pos = v => Math.min(v / perMax, 1) * 100;
  const prow = s => {
    const a = ps26(s), b = ps27(s), d = b - a, off = specialist(s);
    const l = Math.min(pos(a), pos(b)), w = Math.abs(pos(b) - pos(a));
    return `<button class="prow${s.group === 'feeder' ? ' feeder' : ''}" type="button" data-id="${esc(s.id)}" aria-pressed="false">
      <span class="prk"><span class="vh">Funding per student, ACT rank </span>${perRank(s)}</span>
      <span class="nm">${logo(s, 24)}<span class="nm-t">${esc(shortName(s.name))}</span>${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</span>
      <span class="ptrack">${off ? `<span class="pbreak" title="Specialist school: off the scale"></span>` :
        `<span class="pline ${d < 0 ? 'cut' : 'up'}" style="left:${l}%;width:${w}%"></span><span class="pdot old" style="left:${pos(a)}%"></span><span class="pdot new ${d < 0 ? 'cut' : 'up'}" style="left:${pos(b)}%"></span>`}</span>
      <span class="pv">${money(b)}</span><span class="pd ${d < 0 ? 'cut' : 'up'}">${d < 0 ? '−' : '+'}${money(d)}</span></button>`;
  };
  $('perList').innerHTML = `<div class="per-axis" aria-hidden="true"><span>Of 92</span><span>School</span><span class="ax"><span>$0</span><span>${money(perMax / 2)}</span><span>${money(perMax)}</span></span><span>2027</span><span>Change</span></div>` +
    [...S].sort((a, b) => perRank(a) - perRank(b)).map(prow).join('');
  document.querySelectorAll('.prow').forEach(b => b.addEventListener('click', () => { select(b.dataset.id); showCard(); }));
  document.querySelectorAll('.view-switch button').forEach(b => b.addEventListener('click', () => {
    const per = b.dataset.view === 'per';
    $('viewPer').hidden = !per; $('viewChange').hidden = per;
    document.querySelectorAll('.view-switch button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  // ---------- Table ----------
  const m2 = n => (n / 1e6).toFixed(2);
  const row = s => `<tr${s.group === 'feeder' ? ' class="feeder-row" hidden' : ''}><th scope="row"><span class="tn">${logo(s, 22)}<span>${esc(shortName(s.name))}</span></span></th>${['2023', '2024', '2025'].map(y => `<td class="past">${s.budgets[y] ? m2(s.budgets[y].total) : '–'}</td>`).join('')}
    <td>${m2(s.budgets['2026'].projActual)}</td><td class="y27">${m2(s.budgets['2027'].total)}</td><td class="ps">${money(ps27(s))}</td><td class="${d$(s) < 0 ? 'cut' : 'up'}">${d$(s) < 0 ? '−' : '+'}${m2(Math.abs(d$(s)))}</td><td><span class="pc ${d$(s) < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span></td></tr>`;
  document.getElementById('tbl').insertAdjacentHTML('beforeend',
    `<thead><tr><th scope="col">School</th><th scope="col" class="past">2023</th><th scope="col" class="past">2024</th><th scope="col" class="past">2025</th><th scope="col">2026 spending</th><th scope="col" class="y27">2027 budget</th><th scope="col" class="ps">Per student 2027</th><th scope="col">Change</th><th scope="col">Change %</th></tr></thead><tbody>
    <tr class="grp"><td colspan="9">Inner north</td></tr>${IN.map(row).join('')}
    <tr class="grp feeder-row" hidden><td colspan="9">Gungahlin feeder schools</td></tr>${FEED.map(row).join('')}</tbody>`);

  // ---------- Countdown to February (the census month) ----------
  // Counted in Canberra calendar days, whatever the visitor's time zone, and worked out fresh in the browser:
  // on every page load, at Canberra midnight if the page stays open, and when a phone brings the tab back.
  (function countdown() {
    const el = $('countdown'); if (!el) return;
    const FEB = Date.UTC(2027, 1, 1), MAR = Date.UTC(2027, 2, 1);
    const canberraToday = window.canberraToday; // petition.js, which also keeps the petition's own dates
    let shown = null;
    function render() {
      const today = canberraToday();
      if (today === shown) return;
      shown = today;
      if (today >= MAR) { el.hidden = true; return; } // after February the band stays hidden
      const days = Math.round((FEB - today) / 864e5);
      if (days > 0) {
        $('cdDays').textContent = days; $('cdUnit').textContent = days === 1 ? 'day' : 'days';
        $('cd-h').textContent = 'Until the February census that sets final 2027 budgets';
      } else { $('cdDays').textContent = 'Now'; $('cdUnit').textContent = ''; $('cd-h').textContent = 'The February census is happening now. It sets final 2027 budgets'; }
      el.hidden = false;
    }
    render();
    setInterval(render, 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
    $('cdImg').onclick = () => openImage(byId[current]);
  })();

  // ---------- Start ----------
  srsTable();
  const start = location.hash.slice(1);
  select(byId[start] ? start : 'majura-primary', false);
  document.documentElement.classList.add('ready'); // lifts the room styles.css keeps for the school note and card while the page loads
  // A school link opened while the page is already open (e.g. pasted into the address bar) changes only the hash.
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (byId[id] && id !== current) select(id, false); });
  // The map is drawn to its size, so redraw when that changes, and once the fonts have loaded (labels are measured).
  if ('ResizeObserver' in window) {
    let size = '';
    new ResizeObserver(() => {
      const now = mapEl.clientWidth + 'x' + mapEl.clientHeight;
      if (now === size) return;
      size = now;
      drawMap();
    }).observe(mapEl);
  }
  if (document.fonts) document.fonts.ready.then(drawMap);
}
