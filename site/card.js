// The parts of the main page's first screen that are about one school: the picker's button, the note under it, the school
// card, and the row of school buildings. app.js draws them whenever a school is chosen, and tools/build-index.js writes the
// default school's into site/index.html, so the page shows them at once and nothing moves when the scripts arrive.
// Needs common.js. In the browser: schoolParts(window). In Node: require('../site/card.js')(data).
const schoolParts = ({ SCHOOLS, SRS, LOGOS, IMPACTS }) => {
  const { esc, money, mill, signedMill, pct, gapPct, ord, shortName, isSpecialist, againstStandard, SCHOOL_SOLID, SCHOOL_OUTLINE } =
    typeof BOS === 'undefined' ? require('./common.js') : BOS;
  const IN = SCHOOLS.filter(s => s.group === 'inner-north');
  const less = s => s.change.dollars < 0;
  const tone = s => (less(s) ? 'cut' : 'up'); // the class that colours a figure; the − or + sign says the same without colour
  const standard = s => againstStandard(s, SRS);
  // Small links to the source list. "M" is our own calculation, described under "Our method".
  const src = (...ids) => ids.map(i => `<sup class="src"><a href="#${i}">${i === 'M' ? 'calc' : i}</a></sup>`).join('');

  // ---------- School crests (hotlinked from each school's website, cropped with CSS) ----------
  // Shows the school's initials until the crest loads, and keeps them if it can't load.
  const initials = n => shortName(n).split(/[\s']+/).filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('');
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

  // ---------- The picker's button ----------
  const button = s => `<span class="vh">Your school: </span>${logo(s, 36)}<span class="b-txt"><span class="b-name">${esc(s.name)}</span><span class="b-sub">${esc(s.suburb)}, <span class="${tone(s)}">${pct(s.change.percent)}</span> in 2027</span></span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

  // ---------- The row of school buildings under the headline: one per inner north school, filled if it has less funding ----------
  const buildings = current => IN.map(s =>
    `<span class="house${less(s) ? ' cut' : ''}${s === current ? ' sel' : ''}" title="${esc(s.name)}, ${pct(s.change.percent)}">${less(s) ? SCHOOL_SOLID : SCHOOL_OUTLINE}</span>`).join('');

  // ---------- School card ----------
  const ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/></svg>';
  const ICON_IMG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="m21 15-5-5L5 21"/></svg>';
  // tools/build-schools.js writes the same facts on the school's own page, and npm run qa checks the two agree.
  function card(s) {
    const c = s.change, b26 = s.budgets['2026'], b27 = s.budgets['2027'], word = less(s) ? 'less' : 'more';
    return `<div class="c-head"><div><h2 class="h3">${esc(s.name)}${s.group === 'feeder' ? '<span class="tag">Gungahlin</span>' : ''}</h2>
        <div class="meta">${esc(s.type)}, ${esc(s.suburb)}, ${b27.enrol.toLocaleString('en-AU')} students${src('S1')}</div></div>
        <div class="c-tools"><button class="icon-btn" type="button" id="cardImg" aria-label="Image card for ${esc(s.name)}" title="Image card">${ICON_IMG}</button>
        <button class="icon-btn" type="button" id="shareSchool" aria-label="Share ${esc(s.name)}" title="Share">${ICON_SHARE}</button></div></div>
      <div class="c-lead"><div><div class="delta ${tone(s)}">${pct(c.percent)}</div>
        <p class="sub"><strong>${mill(c.dollars)} ${word}</strong> in 2027 than it expects to spend in 2026, about ${money(c.perStudent2027 - c.perStudent2026)} ${word} per student.${src('S1', 'S2', 'M')}</p></div>
      <p class="vs-budget">Compared with its 2026 budget instead: <span class="nw"><strong class="${c.vsBudgetPercent < 0 ? 'cut' : 'up'}">${pct(c.vsBudgetPercent)}</strong> (${signedMill(c.vsBudgetDollars)})${src('S1', 'S2', 'M')}</span></p>
      </div><div class="c-num"><dl class="facts">
        <div><dt>2027 budget</dt><dd>${mill(b27.total)}${src('S1')}</dd></div>
        <div><dt>2026 spending</dt><dd>${mill(b26.projActual)}${src('S2')}</dd></div>
        <div><dt>Per student, 2027</dt><dd>${money(c.perStudent2027)}<span class="dd-note">${ord(c.perStudentRank)} of 92${src('S1', 'M')}</span></dd></div>
        <div><dt>${less(s) ? 'Reduction rank' : 'Across the ACT'}</dt><dd>${less(s) ? ord(c.cutRank) : 'Gets more'}<span class="dd-note">${less(s) ? (c.cutRank === 1 ? 'largest of 92' : 'of 92 schools') : 'than it spends in 2026'}${src('M')}</span></dd></div></dl></div>
      <div class="c-rep">${reports(s)}<a class="more" href="#breakdown">Why it changes</a><span class="more-row"><a class="more ext" href="https://www.actparents.org.au/images/school-funding-explorer/index.html" rel="noopener">Budget since 2023, from ACT Parents</a>${src('S50')}</span></div>`;
  }

  // What the school community has said publicly (impacts.js).
  const REPORT_ICONS = {
    lsa: '<path d="M9 7a3 3 0 1 0 0-.01M3.5 20c.5-3.5 2.8-5.5 5.5-5.5s5 2 5.5 5.5"/><path d="M15.5 11.5l4 4m0-4-4 4"/>',
    staff: '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
    program: '<path d="M12 21c-4.5-2-7-5.5-7-10 4 0 6 1.5 7 4 1-2.5 3-4 7-4 0 4.5-2.5 8-7 10z"/><path d="M12 15V6"/>',
    language: '<path d="M4 6h10M9 4v2c0 4-2.5 7-5 8M6.5 10c1 2 3 3.5 5.5 4"/><path d="M13 20l3.5-8 3.5 8M14.2 17.5h4.6"/>',
    office: '<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
    class: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10"/>'
  };
  function reports(s) {
    const said = IMPACTS[s.id];
    if (said) return `<div class="c-imp"><p class="c-imp-h">What ${esc(said.by)} report</p><ul class="reports">${said.items.map(it =>
      `<li class="report"><svg viewBox="0 0 24 24" aria-hidden="true">${REPORT_ICONS[it.icon] || REPORT_ICONS.class}</svg><span><b>${esc(it.label)}</b> ${esc(it.detail)}${src(...it.src)}</span></li>`).join('')}</ul></div>`;
    if (less(s)) return '<div class="c-imp none"><p>No public reports yet on what this means in class. <a href="#ask">Questions to ask your principal</a></p></div>';
    return '';
  }

  // ---------- The national standard, in short, under the picker ----------
  // Its last line sets two counts side by side, because they are different measures:
  // less funding (2027 against 2026 spending) and a budget below the standard's base amount.
  const compared = IN.filter(s => !isSpecialist(s)), under = compared.filter(s => standard(s).percent < 0);
  const tally = `Inner north: ${under.length} of ${compared.length} schools compared are below it, including ${under.filter(less).length} of the ${IN.filter(less).length} with less funding.`;
  function note(s) {
    const r = standard(s), below = r.percent < 0, widest = Math.max(r.perStudent, r.basePerStudent);
    const answer = isSpecialist(s)
      ? `<p class="sm-v">A specialist school, so the funding standard's base amount isn't a useful comparison.${src('S41')}</p>`
      : `<p class="sm-v"><b class="${below ? 'cut' : 'up'}">${gapPct(r.percent)}</b> ${below ? 'below' : 'above'} the funding standard's base amount${src('M')}</p>
      <div class="sm-bar" aria-hidden="true"><span class="${below ? 'below' : 'above'}" style="width:${(r.perStudent / widest) * 100}%"></span><i style="left:${(r.basePerStudent / widest) * 100}%"></i></div>
      <p>School budget ${money(r.perStudent)} per ${r.who}. SRS base amount ${money(r.basePerStudent)}.${src('S1', 'S41', 'S42', 'M')}</p>`;
    return `${answer}<p class="sm-all">${tally}${src('M')}</p>
      <p class="sm-links"><a href="#srs">What this means</a><a class="to-card" href="#card">See the full budget</a></p>`;
  }

  return { less, tone, standard, src, logo, button, buildings, card, note };
};
if (typeof module !== 'undefined') module.exports = schoolParts;
