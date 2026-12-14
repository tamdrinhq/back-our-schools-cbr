// Back Our Schools CBR — interactions. Data: window.SCHOOLS (data.js, built from data/).
{
  const S = window.SCHOOLS || [];
  const IN = S.filter(s => s.group === 'inner-north');
  const FEED = S.filter(s => s.group === 'feeder');
  const byId = Object.fromEntries(S.map(s => [s.id, s]));
  const CUT = '#E0533D', UP = '#13827A'; // keep in step with --cut and --up in styles.css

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
  document.addEventListener('load', e => { if (e.target.matches && e.target.matches('.crest img')) e.target.parentNode.classList.add('ok'); }, true);
  document.addEventListener('error', e => { if (e.target.matches && e.target.matches('.crest img')) e.target.remove(); }, true);

  // Phones and narrow screens (the same 900px breakpoint as styles.css).
  const narrow = matchMedia('(max-width:900px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // On narrow screens a school picked on the map or in the bars is shown in the card under the picker, so bring it into view.
  const showCard = () => { if (narrow.matches) $('card').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); };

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

  // ---------- Map: MapLibre + OpenFreeMap, with an SVG fallback ----------
  const mapEl = document.getElementById('map');
  let map = null, fallback = false;

  const geojson = () => ({
    type: 'FeatureCollection',
    features: S.filter(s => s.group === 'inner-north' || feederOn).map(s => ({
      type: 'Feature', geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
      properties: { id: s.id, label: shortName(s.name), off: (mkSize(s) / 2 + 5) / 12.5 }
    }))
  });
  const boundsOf = list => {
    const xs = list.map(s => s.lon), ys = list.map(s => s.lat);
    return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
  };
  const pad = () => ({ top: 90, bottom: 50, left: 60, right: 70 });
  const mkSize = s => Math.round(30 + Math.sqrt(s.budgets['2027'].total / 1e6) * 2.4);
  const markers = {};
  // One crest marker per school: ring colour shows fewer (coral) or more (teal) funds; size shows budget.
  function addMarkers() {
    S.forEach(s => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'mk' + (chg(s) < 0 ? ' cut' : ' up') + (s.group === 'feeder' ? ' feeder' : '');
      el.style.setProperty('--d', mkSize(s) + 'px');
      el.setAttribute('aria-label', `${s.name}, ${pct(chg(s))} in 2027`);
      el.innerHTML = logo(s, mkSize(s) - 6);
      el.addEventListener('click', ev => { ev.stopPropagation(); select(s.id); showCard(); });
      markers[s.id] = new maplibregl.Marker({ element: el }).setLngLat([s.lon, s.lat]).addTo(map);
    });
    syncMarkers();
  }
  function syncMarkers() {
    Object.entries(markers).forEach(([id, m]) => {
      const el = m.getElement(), s = byId[id];
      el.hidden = s.group === 'feeder' && !feederOn;
      el.classList.toggle('sel', id === current);
      el.setAttribute('aria-pressed', String(id === current));
    });
  }

  function initMap() {
    if (window.__noMapLib || !window.maplibregl) return drawFallback();
    try {
      map = new maplibregl.Map({
        container: mapEl, style: 'https://tiles.openfreemap.org/styles/positron',
        bounds: boundsOf(IN), fitBoundsOptions: { padding: pad() }, cooperativeGestures: true, attributionControl: { compact: true }
      });
    } catch (e) { return drawFallback(); }
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    const timer = setTimeout(() => { if (!map.isStyleLoaded()) drawFallback(); }, 8000);
    map.on('error', () => { if (!map.isStyleLoaded()) { clearTimeout(timer); drawFallback(); } });
    map.on('load', () => {
      clearTimeout(timer);
      map.addSource('schools', { type: 'geojson', data: geojson() });
      map.addLayer({ id: 'labels', type: 'symbol', source: 'schools',
        layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 12.5,
          'text-variable-anchor': ['top', 'bottom', 'right', 'left'], 'text-radial-offset': ['get', 'off'], 'text-justify': 'auto' },
        paint: { 'text-color': '#1F2A30', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } });
      addMarkers();
    });
  }
  function refreshMap(fit) {
    if (fallback) return drawFallback();
    if (!map || !map.getSource('schools')) return;
    map.getSource('schools').setData(geojson());
    syncMarkers();
    if (fit) map.fitBounds(boundsOf(feederOn ? S : IN), { padding: pad(), duration: 600 });
  }
  // Simple projected dot map, used when tiles or WebGL are unavailable.
  function drawFallback() {
    fallback = true;
    if (map) { try { map.remove(); } catch (e) {} map = null; }
    const list = feederOn ? S : IN;
    const W = mapEl.clientWidth || 600, H = mapEl.clientHeight || 500;
    const [[x0, y0], [x1, y1]] = boundsOf(list), k = Math.cos(-35.25 * Math.PI / 180);
    const L = 60, T = 90, B = 50, sx = (W - 2 * L) / ((x1 - x0) * k || 1), sy = (H - T - B) / ((y1 - y0) || 1), sc = Math.min(sx, sy);
    const ox = (W - (x1 - x0) * k * sc) / 2, oy = T + (H - T - B - (y1 - y0) * sc) / 2;
    const px = s => [ox + (s.lon - x0) * k * sc, oy + (y1 - s.lat) * sc];
    mapEl.innerHTML = `<svg class="fallback" viewBox="0 0 ${W} ${H}" role="img" aria-label="Simplified map of schools">
      <rect width="${W}" height="${H}" fill="#EFEDEA"/>
      ${list.map(s => { const [x, y] = px(s), r = 7 + Math.sqrt(s.budgets['2027'].total / 1e6) * 3, on = s.id === current;
        return `<g data-id="${esc(s.id)}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r}" fill="${col(s)}" fill-opacity="${s.group === 'feeder' ? .55 : .92}" stroke="${on ? '#1F2A30' : '#fff'}" stroke-width="${on ? 3 : 1.5}"/>
          <text x="${x}" y="${y + r + 14}" text-anchor="middle" font-size="12" font-family="Atkinson Hyperlegible Next,sans-serif" fill="#1F2A30" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(shortName(s.name))}</text></g>`; }).join('')}
      <text x="${W - 12}" y="${H - 10}" text-anchor="end" font-size="11" fill="#5C676C">Simplified map (map tiles unavailable)</text></svg>`;
    mapEl.querySelectorAll('g[data-id]').forEach(g => g.addEventListener('click', () => { select(g.dataset.id); showCard(); }));
  }

  // ---------- Feeder toggle ----------
  const toggle = document.getElementById('feederToggle');
  function setFeeder(on) {
    feederOn = on; toggle.checked = on;
    document.querySelectorAll('.feeder-row').forEach(el => (el.hidden = !on));
    refreshMap(true);
  }
  toggle.addEventListener('change', () => setFeeder(toggle.checked));

  // ---------- School card placement ----------
  // Desktop: under the map, beside the picker. Narrow screens: straight under the picker, so the answer sits with the question.
  const cardEl = $('card'), mapwrapEl = document.querySelector('.mapwrap');
  function placeCard() {
    const target = narrow.matches ? $('cardSlot') : mapwrapEl;
    if (cardEl.parentNode !== target) target.appendChild(cardEl);
    if (map) map.resize();
  }
  placeCard();
  narrow.addEventListener('change', () => { placeCard(); if (fallback) drawFallback(); });

  // ---------- Schooling Resource Standard: school budget per student beside the SRS base amount (srs.js) ----------
  // Base only, before loadings; preschool children aren't counted because the SRS doesn't cover preschool.
  // Never describe this as a school's students being funded below the SRS: see the #srs section in index.html.
  const SRS = window.SRS;
  function srs(s) {
    const [pre, k6, sec] = SRS.levels[s.id], n = k6 + sec, budget = s.budgets['2027'].total;
    const base = k6 * SRS.primary + sec * SRS.secondary;
    const who = k6 && sec ? 'K–10 student' : k6 ? 'K–6 student' : /11–12/.test(s.type) ? 'Year 11–12 student' : 'Year 7–10 student';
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
      <div class="c-main"><div class="delta ${less ? 'cut' : 'up'}">${pct(chg(s))}</div>
        <p class="sub">${less ? `<strong>${mill(d$(s))} less</strong> in 2027 than it expects to spend in 2026, about ${money(per)} less per student.` :
        `<strong>${mill(d$(s))} more</strong> in 2027 than it expects to spend in 2026, about ${money(per)} more per student.`}${src('S1', 'S2', 'M')}</p></div>
      ${specialist(s) ? '' : (r => `<p class="srs-line">Beside the national funding standard: <strong>${money(r.per)}</strong> in school budget per ${r.who}, <strong class="${r.pct < 0 ? 'cut' : 'up'}">${gapPct(r.pct)} ${r.pct < 0 ? 'below' : 'above'}</strong> the SRS base amount.${src('S1', 'S41', 'S42', 'M')} <a href="#srs">What this means</a></p>`)(srs(s))}
      <p class="vs-budget">Compared with its 2026 budget instead: <span class="nw"><strong class="${c.vs2026Budget_pct < 0 ? 'cut' : 'up'}">${pct(c.vs2026Budget_pct)}</strong> (${sgnMill(c['vs2026Budget_$'])})${src('S1', 'S2', 'M')}</span></p>
      <div class="c-foot"><dl class="facts">
        <div><dt>2027 budget</dt><dd>${mill(b27.total)}${src('S1')}</dd></div>
        <div><dt>2026 spending</dt><dd>${mill(s.budgets['2026'].projActual)}${src('S2')}</dd></div>
        <div><dt>Per student, 2027</dt><dd>${money(ps27(s))}<span class="dd-note">${ord(perRank(s))} of 92${src('S1', 'M')}</span></dd></div>
        <div><dt>${less ? 'Reduction rank' : 'Across the ACT'}</dt><dd>${less ? ord(cutRank(s)) : 'Gets more'}<span class="dd-note">${less ? (cutRank(s) === 1 ? 'largest of 92' : 'of 92 schools') : 'than it spends in 2026'}${src('M')}</span></dd></div></dl></div>
      ${impacts(s)}<a class="more" href="#breakdown">Why it changes</a>`;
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
    const mix = r.k6 && r.sec ? `, a mix of the primary and secondary amounts for its ${r.k6} students in K–6 and ${r.sec} in Years 7–10` : '';
    $('srsText').innerHTML = spec
      ? `${esc(s.name)}'s students have high support needs, which the standard funds mainly through the disability loading. Comparing its budget with the base amount would say very little, so we don't.${src('S41')}`
      : `Its school budget works out to <strong>${money(r.per)}</strong> for each ${r.who}. The SRS base amount is <strong>${money(r.perBase)}</strong>${mix}, before any extras.${src('S1', 'S41', 'S42', 'M')}` +
        (below ? ` Across ${r.n.toLocaleString('en-AU')} students that is ${mill(r.base)} of base, against a whole-school budget of ${mill(r.budget)}: <strong>${mill(r.base - r.budget)} less</strong>.${src('S1', 'S41', 'S42', 'M')}`
          : ` Being above the base doesn't show it has its full SRS, because the extras for student need come on top.${src('S41')}`) +
        (size ? size + src('S41') : '');
    const max = Math.max(r.per, r.perBase);
    const row = (label, v, cls) => `<div class="bd-row"><div class="lbl"><span>${label}</span><span>${money(v)}</span></div><div class="bd-bar"><span class="${cls}" style="width:${(v / max) * 100}%"></span></div></div>`;
    $('srsBars').innerHTML = spec ? '' : row('School budget per student, 2027', r.per, below ? 'c-below' : 'c-above') + row('SRS base amount per student, 2027', r.perBase, 'c-base');
    $('srsNote').innerHTML = spec ? '' : `${r.pre ? `The ${r.pre} preschool children aren't counted, though preschool funding is in the budget.` : 'Base amounts are estimates for 2027.'}${src('S41', 'S42')}`;
    $('srsAsk').textContent = srsQuestion(s);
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

  // ---------- Story scroll: a sticky picture that changes as you read the four steps ----------
  const reduce = reduceMotion;
  let stage = 1, smap = null, smapReady = false;
  const storyEl = document.querySelector('.story');
  const CANBERRA = { center: [149.115, -35.30], zoom: 9.3 };
  function storyCamera() {
    if (!smapReady) return;
    const s = byId[current], d = reduce ? 0 : 1400;
    if (stage === 1) smap.easeTo({ ...CANBERRA, duration: d });
    else if (stage === 2) smap.fitBounds(boundsOf(s.group === 'feeder' ? S : IN), { padding: 40, duration: d });
    else smap.easeTo({ center: [s.lon, s.lat], zoom: 14.2, duration: d });
    smap.getSource('st').setData({ type: 'FeatureCollection', features: S.filter(x => x.group === 'inner-north' || x.id === current || stage === 1 || (stage === 2 && s.group === 'feeder'))
      .map(x => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [x.lon, x.lat] }, properties: { c: col(x), sel: x.id === current ? 1 : 0, label: shortName(x.name) } })) });
  }
  function storyText() {
    const s = byId[current], a = s.budgets['2026'], b = s.budgets['2027'];
    const max = Math.max(a.total, b.total, a.projActual);
    const seg = (v, cls) => v > 0 ? `<span class="${cls}" style="width:${(v / max) * 100}%"></span>` : '';
    const ghost = $('storyGhost'), bar = $('storyBar');
    ghost.style.width = (a.projActual / max) * 100 + '%'; ghost.hidden = stage !== 4;
    bar.parentNode.hidden = stage === 1;
    if (stage === 1) {
      $('storyK').textContent = 'All ACT public schools';
      $('storyV').innerHTML = `$1.2 billion in the 2026-27 ACT Budget${src('S1')}`;
      bar.innerHTML = ''; $('storyNote').innerHTML = `Those funds are shared between the ACT's public schools.${src('S1')}`;
    } else if (stage === 2) {
      $('storyK').textContent = `${s.name}, 2026`;
      $('storyV').innerHTML = `${mill(a.base + a.equity)} from the formula${src('S2')}`;
      bar.innerHTML = seg(a.base, 'c-base') + seg(a.equity, 'c-eq');
      $('storyNote').textContent = 'Dark grey: base amount per student. Light grey: extra for student need.';
    } else if (stage === 3) {
      $('storyK').textContent = `${s.name}, 2026`;
      $('storyV').innerHTML = a.oneOff > 0 ? `plus a ${mill(a.oneOff)} one-off top-up that ends${src('S2')}` : `no one-off top-up in 2026${src('S2')}`;
      bar.innerHTML = seg(a.base, 'c-base') + seg(a.equity, 'c-eq') + seg(a.oneOff, 'c-one');
      $('storyNote').textContent = 'Striped: the 2026 one-off top-up.';
    } else {
      const d = d$(s);
      $('storyK').textContent = `${s.name}, 2027`;
      $('storyV').innerHTML = `<span class="${d < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span>: ${mill(d)} ${d < 0 ? 'less' : 'more'} than 2026 spending${src('S1', 'S2', 'M')}`;
      bar.innerHTML = seg(b.base, 'c-base') + seg(b.equity, 'c-eq') + seg(b.exceptions, 'c-exc');
      $('storyNote').textContent = 'The outline shows what the school expects to spend in 2026.';
    }
  }
  function setStage(n) {
    if (n === stage && document.querySelector('.story-steps li.on')) return;
    stage = n;
    document.querySelectorAll('.story-steps li').forEach(li => li.classList.toggle('on', +li.dataset.stage === n));
    if ($('stCount')) {
      $('stCount').textContent = `Step ${n} of 4`;
      document.querySelectorAll('.st-dots button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.go === n)));
      $('stPrev').disabled = n === 1; $('stNext').disabled = n === 4;
    }
    storyText(); storyCamera();
  }
  function initStoryMap() {
    if (smap) return;
    if (fallback || window.__noMapLib || !window.maplibregl) return document.querySelector('.story-map').classList.add('off');
    try {
      smap = new maplibregl.Map({ container: 'storyMap', style: 'https://tiles.openfreemap.org/styles/positron', ...CANBERRA, interactive: false, attributionControl: { compact: true } });
    } catch (e) { smap = null; return; }
    smap.on('error', () => { if (!smap.isStyleLoaded()) document.querySelector('.story-map').classList.add('off'); });
    // As for the main map: if the tiles haven't loaded after 8 seconds, hide the empty map and keep the caption and bar.
    setTimeout(() => { if (!smapReady) document.querySelector('.story-map').classList.add('off'); }, 8000);
    smap.on('load', () => {
      smap.addSource('st', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      smap.addLayer({ id: 'st-dot', type: 'circle', source: 'st', paint: { 'circle-radius': ['case', ['==', ['get', 'sel'], 1], 9, 5], 'circle-color': ['get', 'c'], 'circle-stroke-color': ['case', ['==', ['get', 'sel'], 1], '#1F2A30', '#fff'], 'circle-stroke-width': ['case', ['==', ['get', 'sel'], 1], 3, 1.2] } });
      smap.addLayer({ id: 'st-lbl', type: 'symbol', source: 'st', filter: ['==', ['get', 'sel'], 1], layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 13, 'text-offset': [0, 1.3], 'text-anchor': 'top' }, paint: { 'text-color': '#1F2A30', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } });
      smapReady = true; storyCamera();
    });
  }
  // Narrow screens: the four steps are cards you swipe sideways (or step through with the buttons), with the picture above them.
  const stepsEl = document.querySelector('.story-steps'), stepLis = [...document.querySelectorAll('.story-steps li')];
  if (stepsEl) {
    let raf = 0;
    stepsEl.addEventListener('scroll', () => {
      if (!narrow.matches || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        let best = 0, bd = Infinity;
        stepLis.forEach((li, i) => { const d = Math.abs(li.offsetLeft - stepsEl.scrollLeft); if (d < bd) { bd = d; best = i; } });
        // At the very end of the scroller the last card may not reach the left edge, so treat "scrolled to the end" as the last step.
        if (stepsEl.scrollLeft + stepsEl.clientWidth >= stepsEl.scrollWidth - 4) best = stepLis.length - 1;
        setStage(best + 1);
      });
    }, { passive: true });
    const goStep = n => { n = Math.max(1, Math.min(4, n)); stepsEl.scrollTo({ left: stepLis[n - 1].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); setStage(n); };
    $('stPrev').onclick = () => goStep(stage - 1);
    $('stNext').onclick = () => goStep(stage + 1);
    document.querySelectorAll('.st-dots button').forEach(b => b.addEventListener('click', () => goStep(+b.dataset.go)));
    narrow.addEventListener('change', () => { if (smap) smap.resize(); if (narrow.matches) stepsEl.scrollLeft = stepLis[stage - 1].offsetLeft; });
  }
  if (storyEl && 'IntersectionObserver' in window) {
    // Desktop: the step in the middle of the screen sets the picture.
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !narrow.matches) setStage(+e.target.dataset.stage); }), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.story-steps li').forEach(li => io.observe(li));
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { initStoryMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(storyEl);
  }

  if (storyEl) { stage = 0; setStage(1); }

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
    if (storyEl) { storyText(); storyCamera(); }
    document.querySelectorAll('.bar,.prow').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    actions(s);
    refreshMap(false);
    if (map && map.loaded()) map.easeTo({ center: [s.lon, s.lat], duration: 500 });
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
      document.body.appendChild(ta); ta.select();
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
    const base = location.href.split('#')[0].replace(/index\.html$/, '');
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
    img.width = 1080; img.height = imgShape === 'square' ? 1080 : 567;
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
      const blob = await (await fetch(imgPath(s))).blob();
      const file = new File([blob], `${s.id}-2027-budget.png`, { type: 'image/png' });
      if (!navigator.canShare({ files: [file] })) throw new Error('no file share');
      await navigator.share({ files: [file], title: 'Back Our Schools CBR', text: `${s.name}: ${pct(chg(s))} in its 2027 budget.` });
    } catch (err) { if (!err || err.name !== 'AbortError') toast('Sharing isn\'t available here. Use Download image instead.'); }
  };
  if ($('shareSite')) $('shareSite').onclick = () => share(null);
  const PETITION_URL = 'https://epetitions.parliament.act.gov.au/details/e-pet-112-26';
  if ($('sharePet')) $('sharePet').onclick = async () => {
    const data = { title: 'ACT e-petition on 2027 school budgets', text: 'ACT residents can sign this Assembly petition about 2027 public school budgets (closes 28 January 2027):', url: PETITION_URL };
    if (navigator.share && isWeb && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const full = data.text + ' ' + PETITION_URL;
    try { await copyText(full); toast('Petition link copied'); } catch (e) { showLink(full); }
  };
  if ($('copyMotion')) $('copyMotion').onclick = () => copyText($('motionText').textContent).then(() => toast('Motion copied'), () => showLink($('motionText').textContent));

  // ---------- What you can do: email the five Members for Kurrajong, share the card ----------
  // Addresses from the Legislative Assembly's members pages (S33, S34).
  const MLAS = ['barr@act.gov.au', 'stephen-smith@act.gov.au', 'lee@parliament.act.gov.au', 'vassarotti@parliament.act.gov.au', 'emerson@parliament.act.gov.au'];
  function emailHref(s) {
    const less = d$(s) < 0, I = IMP[s.id];
    const fig = less ? `Under the projected 2027 budgets, ${s.name} will have ${mill(d$(s))} (${Math.abs(chg(s)).toFixed(1)}%) less than it expects to spend in 2026.`
      : `I'm concerned about nearby schools with smaller budgets, including Majura Primary, which has the largest percentage reduction in the ACT.`;
    // One line per item, labels as written: lowercasing them turned "LSA" and "English" into "lsa" and "english".
    const rep = I ? `\n\nOur school community reports:\n${I.items.map(it => `- ${it.label}: ${it.detail}`).join('\n')}` : '';
    const r = srs(s);
    // Name the budget: at a school getting more funds, the sentence before this one is about Majura.
    const std = !specialist(s) && r.pct < 0 ? `\n\nPer ${r.who}, our school's 2027 budget is ${money(r.per)}, below the national funding standard's base amount of ${money(r.perBase)}.` : '';
    const body = `Dear Members for Kurrajong,\n\nI'm a parent at ${s.name}. ${fig}${std}${rep}\n\nPlease ask the Education Minister to:\n1. tell each school community, in plain English, what the 2027 budget means for class sizes, learning support and programs;\n2. keep learning support in place for students who need it while the new model settles in;\n3. publish our school's 2027 Schooling Resource Standard figure and how much of it reaches the school.\n\n(Add a sentence about your child or school.)\n\nYours sincerely,\n(Your name, your suburb)`;
    return `mailto:${MLAS.join(',')}?subject=${encodeURIComponent('2027 budget for ' + s.name)}&body=${encodeURIComponent(body)}`;
  }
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
  document.querySelectorAll('.bar').forEach(b => b.addEventListener('click', () => { select(b.dataset.id); if (narrow.matches) showCard(); else $('top').scrollIntoView(); }));

  // ---------- Funding per student (dumbbell: 2026 spending per student → 2027 budget per student) ----------
  // The scale is set by the mainstream schools; a specialist school's much higher figure runs off the end, marked with a break.
  const perMax = Math.ceil(Math.max(...S.filter(s => !specialist(s)).map(s => Math.max(ps26(s), ps27(s)))) * 1.04 / 2000) * 2000;
  const pos = v => Math.min(v / perMax, 1) * 100;
  const prow = s => {
    const a = ps26(s), b = ps27(s), d = b - a, off = specialist(s);
    const l = Math.min(pos(a), pos(b)), w = Math.abs(pos(b) - pos(a));
    return `<button class="prow${s.group === 'feeder' ? ' feeder' : ''}" type="button" data-id="${esc(s.id)}" aria-pressed="false">
      <span class="prk"><span class="vh">Funding per student, ACT rank </span>${perRank(s)}</span>
      <span class="nm">${logo(s, 24)}<span>${esc(shortName(s.name))}</span>${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</span>
      <span class="ptrack">${off ? `<span class="pbreak" title="Specialist school: off the scale"></span>` :
        `<span class="pline ${d < 0 ? 'cut' : 'up'}" style="left:${l}%;width:${w}%"></span><span class="pdot old" style="left:${pos(a)}%"></span><span class="pdot new ${d < 0 ? 'cut' : 'up'}" style="left:${pos(b)}%"></span>`}</span>
      <span class="pv">${money(b)}</span><span class="pd ${d < 0 ? 'cut' : 'up'}">${d < 0 ? '−' : '+'}${money(d)}</span></button>`;
  };
  $('perList').innerHTML = `<div class="per-axis" aria-hidden="true"><span>Of 92</span><span>School</span><span class="ax"><span>$0</span><span>${money(perMax / 2)}</span><span>${money(perMax)}</span></span><span>2027</span><span>Change</span></div>` +
    [...S].sort((a, b) => perRank(a) - perRank(b)).map(prow).join('');
  document.querySelectorAll('.prow').forEach(b => b.addEventListener('click', () => { select(b.dataset.id); if (narrow.matches) showCard(); else $('top').scrollIntoView(); }));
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
    const FEB = Date.UTC(2027, 1, 1), MAR = Date.UTC(2027, 2, 1), PETITION_CLOSES = Date.UTC(2027, 0, 28);
    const canberraToday = () => {
      try {
        const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: 'numeric', day: 'numeric' })
          .formatToParts(new Date()).map(x => [x.type, x.value]));
        return Date.UTC(+p.year, +p.month - 1, +p.day);
      } catch (e) { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }
    };
    let shown = null;
    function render() {
      const today = canberraToday();
      if (today === shown) return;
      shown = today;
      // The petition takes signatures up to and including its closing date.
      const closed = today > PETITION_CLOSES;
      document.querySelectorAll('[data-petition-open]').forEach(e => (e.hidden = closed));
      document.querySelectorAll('[data-petition-closed]').forEach(e => (e.hidden = !closed));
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
  initMap();
  const start = location.hash.slice(1);
  select(byId[start] ? start : 'majura-primary', false);
  // A school link opened while the page is already open (e.g. pasted into the address bar) changes only the hash.
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (byId[id] && id !== current) select(id, false); });
  // The simplified map is drawn to the map's size, so redraw it when that changes.
  let rz; addEventListener('resize', () => { if (fallback) { clearTimeout(rz); rz = setTimeout(drawFallback, 150); } });
}
