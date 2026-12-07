// Back Our Schools CBR — interactions. Data: window.SCHOOLS (data.js, built from data/).
{
  const S = window.SCHOOLS || [];
  const IN = S.filter(s => s.group === 'inner-north');
  const FEED = S.filter(s => s.group === 'feeder');
  const byId = Object.fromEntries(S.map(s => [s.id, s]));
  const CUT = '#D4460B', UP = '#4F46E5';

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
    btn.innerHTML = `<span class="vh">Your school: </span>${logo(s, 36)}<span class="b-txt"><span class="b-name">${esc(s.name)}</span><span class="b-sub">${esc(s.suburb)} · <span class="${chg(s) < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span> in 2027</span></span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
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
  // One crest marker per school: ring colour shows less (orange) or more (indigo) money; size shows budget.
  function addMarkers() {
    S.forEach(s => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'mk' + (chg(s) < 0 ? ' cut' : ' up') + (s.group === 'feeder' ? ' feeder' : '');
      el.style.setProperty('--d', mkSize(s) + 'px');
      el.setAttribute('aria-label', `${s.name}, ${pct(chg(s))} in 2027`);
      el.innerHTML = logo(s, mkSize(s) - 6);
      el.addEventListener('click', ev => { ev.stopPropagation(); select(s.id); });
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
    map.on('error', e => { if (!map.isStyleLoaded()) { clearTimeout(timer); drawFallback(); } });
    map.on('load', () => {
      clearTimeout(timer);
      map.addSource('schools', { type: 'geojson', data: geojson() });
      map.addLayer({ id: 'labels', type: 'symbol', source: 'schools',
        layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 12.5,
          'text-variable-anchor': ['top', 'bottom', 'right', 'left'], 'text-radial-offset': ['get', 'off'], 'text-justify': 'auto' },
        paint: { 'text-color': '#14213D', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } });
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
      <rect width="${W}" height="${H}" fill="#EEF0F3"/>
      ${list.map(s => { const [x, y] = px(s), r = 7 + Math.sqrt(s.budgets['2027'].total / 1e6) * 3, on = s.id === current;
        return `<g data-id="${esc(s.id)}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r}" fill="${col(s)}" fill-opacity="${s.group === 'feeder' ? .55 : .92}" stroke="${on ? '#14213D' : '#fff'}" stroke-width="${on ? 3 : 1.5}"/>
          <text x="${x}" y="${y + r + 14}" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" fill="#14213D" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(shortName(s.name))}</text></g>`; }).join('')}
      <text x="${W - 12}" y="${H - 10}" text-anchor="end" font-size="11" fill="#667085">Simplified map (map tiles unavailable)</text></svg>`;
    mapEl.querySelectorAll('g[data-id]').forEach(g => g.addEventListener('click', () => select(g.dataset.id)));
  }

  // ---------- Feeder toggle ----------
  const toggle = document.getElementById('feederToggle');
  function setFeeder(on) {
    feederOn = on; toggle.checked = on;
    document.querySelectorAll('.feeder-row').forEach(el => (el.hidden = !on));
    refreshMap(true);
  }
  toggle.addEventListener('change', () => setFeeder(toggle.checked));

  // ---------- School card ----------
  const ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/></svg>';
  const ICON_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="m21 15-5-5L5 21"/></svg>';
  function card(s) {
    const c = s.change, b27 = s.budgets['2027'], per = c.perStudent2027 - c.perStudent2026ProjActual, less = d$(s) < 0;
    return `<div class="c-head"><div><h2 class="h3">${esc(s.name)}${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</h2>
        <div class="meta">${esc(s.type)} · ${esc(s.suburb)} · ${b27.enrol.toLocaleString('en-AU')} students${src('S1')}</div></div>
        <div class="c-tools"><button class="icon-btn" type="button" id="cardImg" aria-label="Image card for ${esc(s.name)}" title="Image card">${ICON_IMG}</button>
        <button class="icon-btn" type="button" id="shareSchool" aria-label="Share ${esc(s.name)}" title="Share">${ICON_SHARE}</button></div></div>
      <div class="c-main"><div class="delta ${less ? 'cut' : 'up'}">${pct(chg(s))}</div>
        <p class="sub">${less ? `<strong>${mill(d$(s))} less</strong> in 2027 than it expects to spend in 2026, about ${money(per)} less per student.` :
        `<strong>${mill(d$(s))} more</strong> in 2027 than it expects to spend in 2026, about ${money(per)} more per student.`}${src('S1', 'S2', 'M')}</p></div>
      <div class="c-foot"><dl class="facts">
        <div><dt>2027 budget</dt><dd>${mill(b27.total)}${src('S1')}</dd></div>
        <div><dt>2026 spending</dt><dd>${mill(s.budgets['2026'].projActual)}${src('S2')}</dd></div>
        <div><dt>ACT rank</dt><dd>${c.actRankOf92_byPctCut} of 92${src('M')}</dd></div></dl>
        <a class="more" href="#breakdown">Why it changes <span aria-hidden="true">→</span></a></div>`;
  }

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

  // ---------- Story scroll: a sticky picture that changes as you read the four steps ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      bar.innerHTML = ''; $('storyNote').innerHTML = `That money is shared between the ACT's public schools.${src('S1')}`;
    } else if (stage === 2) {
      $('storyK').textContent = `${s.name}, 2026`;
      $('storyV').innerHTML = `${mill(a.base + a.equity)} from the formula${src('S2')}`;
      bar.innerHTML = seg(a.base, 'c-base') + seg(a.equity, 'c-eq');
      $('storyNote').textContent = 'Dark grey: base amount per student. Light grey: extra for student need.';
    } else if (stage === 3) {
      $('storyK').textContent = `${s.name}, 2026`;
      $('storyV').innerHTML = a.oneOff > 0 ? `plus a ${mill(a.oneOff)} one-off top-up that ends${src('S2')}` : `no one-off top-up in 2026${src('S2')}`;
      bar.innerHTML = seg(a.base, 'c-base') + seg(a.equity, 'c-eq') + seg(a.oneOff, 'c-one');
      $('storyNote').textContent = 'Striped orange: the 2026 one-off top-up.';
    } else {
      const d = d$(s);
      $('storyK').textContent = `${s.name}, 2027`;
      $('storyV').innerHTML = `<span class="${d < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span>: ${mill(d)} ${d < 0 ? 'less' : 'more'} than 2026 spending${src('S1', 'S2', 'M')}`;
      bar.innerHTML = seg(b.base, 'c-base') + seg(b.equity, 'c-eq') + seg(b.exceptions, 'c-exc');
      $('storyNote').textContent = 'The outline shows what the school expects to spend in 2026.';
    }
  }
  function setStage(n) {
    stage = n;
    document.querySelectorAll('.story-steps li').forEach(li => li.classList.toggle('on', +li.dataset.stage === n));
    storyText(); storyCamera();
  }
  function initStoryMap() {
    if (smap) return;
    if (fallback || window.__noMapLib || !window.maplibregl) return document.querySelector('.story-map').classList.add('off');
    try {
      smap = new maplibregl.Map({ container: 'storyMap', style: 'https://tiles.openfreemap.org/styles/positron', ...CANBERRA, interactive: false, attributionControl: { compact: true } });
    } catch (e) { smap = null; return; }
    smap.on('error', () => { if (!smap.isStyleLoaded()) document.querySelector('.story-map').classList.add('off'); });
    smap.on('load', () => {
      smap.addSource('st', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      smap.addLayer({ id: 'st-dot', type: 'circle', source: 'st', paint: { 'circle-radius': ['case', ['==', ['get', 'sel'], 1], 9, 5], 'circle-color': ['get', 'c'], 'circle-stroke-color': ['case', ['==', ['get', 'sel'], 1], '#14213D', '#fff'], 'circle-stroke-width': ['case', ['==', ['get', 'sel'], 1], 3, 1.2] } });
      smap.addLayer({ id: 'st-lbl', type: 'symbol', source: 'st', filter: ['==', ['get', 'sel'], 1], layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 13, 'text-offset': [0, 1.3], 'text-anchor': 'top' }, paint: { 'text-color': '#14213D', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } });
      smapReady = true; storyCamera();
    });
  }
  if (storyEl && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStage(+e.target.dataset.stage); }), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.story-steps li').forEach(li => io.observe(li));
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { initStoryMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(storyEl);
  }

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
    if (storyEl) { storyText(); storyCamera(); }
    document.querySelectorAll('.bar').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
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
  if ($('copyMotion')) $('copyMotion').onclick = () => copyText($('motionText').textContent).then(() => toast('Motion copied'), () => showLink($('motionText').textContent));

  // ---------- Bars ----------
  const maxAbs = Math.max(...S.map(s => Math.abs(chg(s))));
  const bar = s => {
    const p = chg(s), w = (Math.abs(p) / maxAbs) * 50;
    return `<button class="bar${s.group === 'feeder' ? ' feeder' : ''}" type="button" data-id="${esc(s.id)}" aria-pressed="false">
      <span class="nm">${logo(s, 24)}<span>${esc(shortName(s.name))}</span></span><span class="track"><span class="fill" style="background:${col(s)};width:${w}%;${p < 0 ? 'right:50%' : 'left:50%'}"></span></span>
      <span class="v ${p < 0 ? 'cut' : 'up'}">${pct(p)}</span><span class="rk"><span class="vh">ACT rank </span>${s.change.actRankOf92_byPctCut}</span></button>`;
  };
  document.getElementById('bars').innerHTML = `<h3>Inner north</h3>${IN.map(bar).join('')}
    <div class="feeder-row" hidden><h3>Gungahlin feeder schools</h3>${FEED.map(bar).join('')}</div>`;
  document.querySelectorAll('.bar').forEach(b => b.addEventListener('click', () => { select(b.dataset.id); document.getElementById('top').scrollIntoView(); }));

  // ---------- Table ----------
  const m2 = n => (n / 1e6).toFixed(2);
  const row = s => `<tr${s.group === 'feeder' ? ' class="feeder-row" hidden' : ''}><th scope="row"><span class="tn">${logo(s, 22)}<span>${esc(shortName(s.name))}</span></span></th>${['2023', '2024', '2025'].map(y => `<td class="past">${s.budgets[y] ? m2(s.budgets[y].total) : '–'}</td>`).join('')}
    <td>${m2(s.budgets['2026'].projActual)}</td><td class="y27">${m2(s.budgets['2027'].total)}</td><td class="${d$(s) < 0 ? 'cut' : 'up'}">${d$(s) < 0 ? '−' : '+'}${m2(Math.abs(d$(s)))}</td><td><span class="pc ${d$(s) < 0 ? 'cut' : 'up'}">${pct(chg(s))}</span></td></tr>`;
  document.getElementById('tbl').insertAdjacentHTML('beforeend',
    `<thead><tr><th scope="col">School</th><th scope="col" class="past">2023</th><th scope="col" class="past">2024</th><th scope="col" class="past">2025</th><th scope="col">2026 spending</th><th scope="col" class="y27">2027 budget</th><th scope="col">Change</th><th scope="col">Change %</th></tr></thead><tbody>
    <tr class="grp"><td colspan="8">Inner north</td></tr>${IN.map(row).join('')}
    <tr class="grp feeder-row" hidden><td colspan="8">Gungahlin feeder schools</td></tr>${FEED.map(row).join('')}</tbody>`);

  // ---------- Countdown to February (the census month) ----------
  (function countdown() {
    const el = $('countdown'); if (!el) return;
    const now = new Date(), feb = new Date(2027, 1, 1), end = new Date(2027, 2, 1);
    if (now >= end) return; // after February the band stays hidden
    const days = Math.ceil((feb - now) / 864e5);
    if (days > 0) { $('cdDays').textContent = days; $('cdUnit').textContent = days === 1 ? 'day' : 'days'; }
    else { $('cdDays').textContent = 'Now'; $('cdUnit').textContent = ''; $('cd-h').textContent = 'The February census is happening now. It sets final 2027 budgets'; }
    el.hidden = false;
    $('cdImg').onclick = () => openImage(byId[current]);
  })();

  // ---------- Start ----------
  initMap();
  const start = location.hash.slice(1);
  select(byId[start] ? start : 'majura-primary', false);
  // A school link opened while the page is already open (e.g. pasted into the address bar) changes only the hash.
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (byId[id] && id !== current) select(id, false); });
  // The simplified map is drawn to the map's size, so redraw it when that changes.
  let rz; addEventListener('resize', () => { if (fallback) { clearTimeout(rz); rz = setTimeout(drawFallback, 150); } });
}
