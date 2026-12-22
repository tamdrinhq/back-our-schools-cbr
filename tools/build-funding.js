// Writes site/funding.html ("Where the funding goes") from the data files, so every number on it is computed, not typed.
// Run:  npm run funding
// Inputs: data/act-2026-school-budgets.csv (S2), data/act-2027-all-schools.csv (S1), data/inner-north-schools.json,
// data/act-budget-2026-27.json (S46), site/srs.js (S41, S42). The narrative sentences are in this file; edit them here.
// Every figure carries a source chip that links to the list at the foot of the page, and tools/qa.js checks the page.
const fs = require('fs'), path = require('path');
const csv = require('./csv');
const { ROOT, read, esc, fail, sourceItems, licenceNote, page, writeCsv, tableView } = require('./page-shell');

// ---------- Data ----------
const s2 = csv(read('data/act-2026-school-budgets.csv'));
const s1 = csv(read('data/act-2027-all-schools.csv'));
const tracked = JSON.parse(read('data/inner-north-schools.json')).schools;
const sys = JSON.parse(read('data/act-budget-2026-27.json'));
const SRS = JSON.parse(read('site/srs.js').replace(/^[\s\S]*?window\.SRS\s*=\s*/, '').replace(/;\s*$/, ''));
const num = v => Number(String(v).replace(/[$,\s]/g, ''));

// S1 shortens some names; join the two tables on a plain version of the name.
const plain = s => s.toLowerCase().replace(/, the$/, '').replace(/,/g, '').replace(/[^a-z]/g, '');
const ALIAS = { margarethendryschool: 'margarethendryprimary', mountrogersprimaryschool: 'mtrogersprimary', stromlohighschool: 'mtstromlohigh',
  palmerstondistrictprimaryschool: 'palmerstondistprimary', universityofcanberrahighschoolkaleen: 'uchighschoolkaleen',
  universityofcanberraseniorsecondarycollegelakeginninderra: 'ucseniorsecondarycollegelakeginninderra' };
const s1by = new Map(s1.map(r => [plain(r.school), r]));
const used = new Set();
const all = s2.map(r => {
  let k = plain(r.school); k = ALIAS[k] || k;
  const y = s1by.get(k) || s1by.get(k.replace(/school$/, '')) || s1by.get(k.replace('primaryschool', 'primary').replace('highschool', 'high'));
  if (!y) fail('No 2027 row for ' + r.school);
  used.add(y.school);
  if (num(y.enrolments_2026) !== num(r.enrolments_2026)) fail('Enrolments differ for ' + r.school);
  const pa = num(r.projected_actual_expenditure_2026), tb27 = num(y.total_projected_budget_2027);
  return { name: r.school, enrol: num(r.enrolments_2026), pa, tb26: num(r.total_budget_2026), tb27, d: tb27 - pa };
});
if (used.size !== s1.length) fail('Some 2027 rows were not matched: ' + s1.filter(r => !used.has(r.school)).map(r => r.school));
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
const T = {
  n: all.length, enrol: sum(all, s => s.enrol), pa: sum(all, s => s.pa), tb26: sum(all, s => s.tb26), tb27: sum(all, s => s.tb27),
  cut: all.filter(s => s.d < 0), up: all.filter(s => s.d > 0)
};
T.cutSum = sum(T.cut, s => s.d); T.upSum = sum(T.up, s => s.d); T.net = T.tb27 - T.pa;
if (T.cutSum + T.upSum !== T.net) fail('Bridge does not add up');

// The inner north schools (the 11 on the site) for the second bridge.
const inner = tracked.filter(s => s.group === 'inner-north').map(s => ({ name: s.name, pa: s.budgets['2026'].projActual, tb27: s.budgets['2027'].total }))
  .map(s => ({ ...s, d: s.tb27 - s.pa }));
const IN = { pa: sum(inner, s => s.pa), tb27: sum(inner, s => s.tb27), cut: inner.filter(s => s.d < 0), up: inner.filter(s => s.d > 0) };
IN.cutSum = sum(IN.cut, s => s.d); IN.upSum = sum(IN.up, s => s.d);

// Five years: the tracked schools that have all five years (Shirley Smith High and Aunty Agnes Shea High are newer).
const YEARS = ['2023', '2024', '2025', '2026', '2027'];
const five = tracked.filter(s => YEARS.every(y => s.budgets[y]));
const Y = Object.fromEntries(YEARS.map(y => {
  const b = five.map(s => s.budgets[y]);
  return [y, { total: sum(b, x => x.total), enrol: sum(b, x => x.enrol), needs: sum(b, x => x.base + x.equity), oneOff: sum(b, x => x.oneOff || 0), exc: sum(b, x => x.exceptions || 0), pa: sum(b, x => x.projActual || 0) }];
}));
YEARS.forEach(y => { Y[y].per = Y[y].total / Y[y].enrol; });

// The national standard (S41, S42): a school's budget per student beside the base amount, as on the main page.
const specialist = s => /specialist/i.test(s.type);
const srs = s => {
  const [, k6, sec] = SRS.levels[s.id], n = k6 + sec, base = k6 * SRS.primary + sec * SRS.secondary;
  return { pct: (s.budgets['2027'].total / base - 1) * 100, n, per: s.budgets['2027'].total / n, basePer: base / n };
};
const compared = tracked.filter(s => !specialist(s)).map(s => ({ name: s.name, ...srs(s) }));
const below = compared.filter(s => s.pct < 0);

// ---------- Formatting ----------
const m1 = n => '$' + (Math.abs(n) / 1e6).toFixed(1) + ' million';
const m1s = n => (n < 0 ? '\u2212' : '+') + '$' + (Math.abs(n) / 1e6).toFixed(1) + 'm';
const mk = n => '$' + (n / 1000).toLocaleString('en-AU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' million';
const mm = n => '$' + (n / 1e6).toFixed(1) + 'm';
const pc = (n, d = 1) => (n < 0 ? '\u2212' : '') + Math.abs(n).toFixed(d) + '%';
const dollars = n => '$' + Math.round(n).toLocaleString('en-AU');
const plural = (n, a, b) => n === 1 ? a : b;
const cited = new Set();
// src() leaves a marker; each chapter collects its markers into one quiet "Sources" line under its picture.
// cite() puts a small chip inline, used only inside the questions, where each answer is its own claim.
const src = (...ids) => { ids.forEach(i => cited.add(i)); return `<!--src:${ids.join(',')}-->`; };
const cite = (...ids) => ids.map(i => { cited.add(i); return `<sup class="src"><a href="#${i}">${i}</a></sup>`; }).join('');

// ---------- Chapter 1: where does the $1.2 billion go? ----------
const COST = sys.totalCostThousand, PAY = sys.controlledRecurrentPaymentsThousand, DEP = sys.depreciationAndAmortisationThousand;
const SCH = T.tb27 / 1000, REST = COST - SCH - DEP;
const seg = (cls, flex, big, small) => `<div class="sys-seg ${cls}" style="flex:${flex.toFixed(1)}"><b>${big}</b><span>${small}</span></div>`;
const pctOfCost = v => (v / COST * 100).toFixed(1) + '%';
const rp = v => Math.round(v / COST * 100);
const sysFigure = `<figure class="sys" aria-labelledby="sysH">
      <figcaption><h3 id="sysH" class="vh">The cost of public school education, drawn to scale</h3>
        <p class="small">The 2026-27 cost of public school education, $${Math.round(COST / 1000).toLocaleString('en-AU')} million, drawn to scale.${src('S46')}</p></figcaption>
      <div class="sys-brace" style="width:${(PAY / COST * 100).toFixed(2)}%"><span>The ACT Government's payment: $1.2 billion${src('S1', 'S46')}</span></div>
      <div class="sys-bar" role="img" aria-label="Of the ${mk(COST)} total cost, school budgets are ${mk(SCH)} (${pctOfCost(SCH)}), depreciation is ${mk(DEP)} (${pctOfCost(DEP)}), and ${mk(REST)} (${pctOfCost(REST)}) is not itemised in public sources.">
        ${seg('s-school', SCH, mk(SCH).replace(' million', 'm'), 'School budgets')}
        ${seg('s-dep', DEP, '', '')}
        ${seg('s-rest', REST, mk(REST).replace(' million', 'm'), 'Not in school budgets')}
      </div>
      <ul class="sys-key">
        <li><i class="k-school"></i><div><b>${mk(SCH)}, ${pctOfCost(SCH)}</b> School budgets${src('S1', 'M')}</div></li>
        <li><i class="k-dep"></i><div><b>${mk(DEP)}, ${pctOfCost(DEP)}</b> Buildings and equipment wearing out${src('S46')}</div></li>
        <li><i class="k-rest"></i><div><b>${mk(REST)}, ${pctOfCost(REST)}</b> Not itemised. Public sources name staff on-costs and the central office as part of it.${src('S2', 'S3', 'M')}</div></li>
      </ul>
    </figure>`;

const dm = v => (v / 1000).toLocaleString('en-AU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const sysParts = [['School budgets', SCH], ['Buildings and equipment wearing out', DEP], ['Not itemised', REST], ['Total cost', COST]];
const sysTable = tableView({
  caption: 'The 2026-27 cost of public school education, by part', head: ['Part', 'Cost ($ million)', 'Share of the total cost'],
  rows: sysParts.map(([n, v]) => [n, dm(v), pctOfCost(v)]),
  csv: writeCsv('funding-where-it-goes', ['part', 'cost_million_dollars', 'share_of_total_cost_percent'], sysParts.map(([n, v]) => [n, (v / 1000).toFixed(1), (v / COST * 100).toFixed(1)])),
  note: `The ACT Government's payment is $${dm(PAY)} million.${src('S46')}`
});

const CAVEAT = "This compares budgets with the base amount only. It doesn't show that any student is funded below the standard.";
const paradox = `<div class="views">
      <div class="view">
        <h3>Seen from the top</h3>
        <p>The ACT is the only state or territory funding its public schools above the national standard.${src('S1', 'S45')}</p>
        <div class="stack" role="img" aria-label="The ACT Government's contribution of more than 90 percent of the standard and the Australian Government's 22.5 percent together pass the 100 percent line.">
          <div class="stack-track"><span class="st-act" style="width:${(90 / 125 * 100).toFixed(1)}%">ACT 90%+</span><span class="st-cth" style="width:${(22.5 / 125 * 100).toFixed(1)}%"></span><i class="st-line" style="left:${(100 / 125 * 100).toFixed(1)}%"></i></div>
          <p class="stack-key"><span><i class="k-act"></i>ACT Government, more than 90%</span><span><i class="k-cth"></i>Australian Government, 22.5%</span></p>
          <p class="st-axis"><span>0</span><span style="left:${(100 / 125 * 100).toFixed(1)}%">the standard, 100%</span></p>
        </div>
      </div>
      <div class="view">
        <h3>Seen from a school</h3>
        <p>${below.length} of the ${compared.length} mainstream schools we follow have a 2027 budget per student below the base amount. Each square is a school.${src('S1', 'S41', 'S42', 'M')}</p>
        <ul class="squares" aria-label="${below.length} of ${compared.length} schools are below the base amount">${compared.slice().sort((a, b) => a.pct - b.pct).map(s => `<li class="${s.pct < 0 ? 'sq-below' : 'sq-above'}" title="${esc(s.name)}"></li>`).join('')}</ul>
        <p class="small">${CAVEAT}</p>
      </div>
    </div>`;
const notes1 = `<p>A rough guide, not a like-for-like match. The Budget year runs July to June. The school year runs January to December. The government warns that budgets, projections and actual spending should only be compared when they measure the same thing.${src('S2')}</p>
      <p>School budgets are the 2027 projected budgets of all ${T.n} schools added together.${src('S1', 'M')} Depreciation and amortisation is the yearly wearing out of buildings and equipment, counted as a cost but not paid out as cash.${src('S46')} Staff on-costs that are funded centrally sit outside school budgets,${src('S2')} and central office supports schools.${src('S3')} The petition asks the government to publish central support so this gap can be explained.${src('S43')}</p>`;

// ---------- Chapter 2: how funding reaches a school ----------
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const pipe = `<ol class="pipe">
      <li>${ico('<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>')}<h3>Two governments</h3><p>The ACT pays more than 90% of the national standard. The Australian Government adds 22.5%.${src('S1')}</p></li>
      <li>${ico('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')}<h3>One formula</h3><p>A base amount for every student, plus extra for students with greater needs.${src('S1', 'S2')}</p></li>
      <li>${ico('<path d="M3 20h18M5 20V10l7-4 7 4v10M10 20v-5h4v5"/><path d="M12 6V2.5l3 1.2-3 1.2"/>')}<h3>A school budget</h3><p>Each school gets one total budget. In 2027 a few also get help to adjust.${src('S1', 'S2')}</p></li>
      <li class="held">${ico('<rect x="4" y="6" width="16" height="13" rx="2" stroke-dasharray="3 2.5"/><path d="M4 11h16"/>')}<h3>Held centrally</h3><p>Some costs, like staff on-costs, are paid centrally and don't show in a school budget.${src('S2')}</p></li>
    </ol>`;
const sum_ = `<div class="srs-how">
      <h3>How the national standard is built</h3>
      <div class="sum">
        <p class="sum-base"><b>A base amount</b> for every student: ${dollars(SRS.primary)} primary, ${dollars(SRS.secondary)} secondary (2027 estimates).${src('S41')}</p>
        <span class="sum-plus" aria-hidden="true">+</span>
        <div class="sum-extra"><p><b>Up to six extras</b>${src('S41')}</p>
          <ul><li>Disability: $6,209 to $46,716 a student</li><li>Aboriginal and Torres Strait Islander students</li><li>Disadvantage</li><li>Still learning English</li><li>Smaller schools</li><li>Regional or remote</li></ul></div>
      </div>
      <p class="cta"><a class="btn secondary" href="index.html#srs">See how your school compares</a></p>
    </div>`;
const notes2 = `<p><strong>What the standard doesn't show.</strong> That students are funded below it overall. Across its whole public school system the ACT funds above the standard.${src('S1', 'S3')} That total is shared with central office, and preschool isn't covered.${src('S3')} We haven't found a published figure for any ACT public school.</p>
      <p>The extras are called loadings. The ACT's formula is the Student Resource Allocation model, and the extra funding it gives for student needs is called equity funding.${src('S1', 'S2')}</p>`;

// ---------- Chapter 3: five years ----------
const maxTotal = Math.max(...YEARS.map(y => Y[y].total));
const col = y => {
  const d = Y[y], h = v => (v / maxTotal * 100).toFixed(2);
  const bar = y === '2026'
    ? `<div class="tc-bar"><i class="tc-one" style="height:${h(d.oneOff)}%"></i><i class="tc-needs" style="height:${h(d.needs)}%"></i><b class="tc-actual" style="bottom:${h(d.pa)}%"></b></div>`
    : y === '2027' ? `<div class="tc-bar proj"><i class="tc-exc" style="height:${h(d.exc)}%"></i><i class="tc-needs" style="height:${h(d.total - d.exc)}%"></i></div>`
      : `<div class="tc-bar"><i class="tc-needs" style="height:${h(d.total)}%"></i></div>`;
  return `<li class="tc"><span class="tc-v">${mm(d.total)}</span>${bar}<span class="tc-y">${y}${y === '2027' ? ' projected' : ''}</span><span class="tc-p">${dollars(d.per)} a student</span></li>`;
};
const grow = (a, b) => (Y[b].total / Y[a].total - 1) * 100;
const spark = s => {
  const pts = YEARS.map((y, i) => s.budgets[y] ? [i, s.budgets[y].total] : null).filter(Boolean);
  const vals = pts.map(p => p[1]).concat(s.budgets['2026'].projActual), lo = Math.min(...vals), hi = Math.max(...vals), W = 120, H = 44, pad = 5;
  const X = i => pad + i * (W - 2 * pad) / 4, Yp = v => H - pad - (v - lo) / (hi - lo || 1) * (H - 2 * pad);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Yp(p[1]).toFixed(1)}`).join('');
  const d = s.budgets['2027'].total - s.budgets['2026'].projActual, down = d < 0;
  return `<li class="sm"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><path class="sm-line" d="${path}"/><circle class="sm-act" cx="${X(3).toFixed(1)}" cy="${Yp(s.budgets['2026'].projActual).toFixed(1)}" r="3.2"/><circle class="${down ? 'sm-end cut' : 'sm-end up'}" cx="${X(4).toFixed(1)}" cy="${Yp(s.budgets['2027'].total).toFixed(1)}" r="3.6"/></svg>
        <b>${esc(s.name.replace(/ School$/, ''))}</b><span class="${down ? 'cut' : 'up'}">${down ? '\u2212' : '+'}${Math.abs(s.change['vs2026ProjectedActual_pct']).toFixed(1)}% ${down ? 'less' : 'more'}</span></li>`;
};
const innerTracked = tracked.filter(s => s.group === 'inner-north');
const left = tracked.filter(s => !five.includes(s)).map(s => s.name.replace(/ School$/, ''));
const notes3 = `<p>Core budget is the base amount plus equity funding.${src('S2')} Dollars per student are shown under each year because enrolments change. ${left.length ? `${left.join(' and ')} ${left.length === 1 ? "doesn't" : "don't"} have all five years, so ${left.length === 1 ? 'it is' : 'they are'} left out of the combined columns.${src('S1', 'S2')}` : ''}</p>`;
const dol = v => Math.round(v);
const yearRows = YEARS.map(y => [y + (y === '2027' ? ' projected' : ''), mm(Y[y].total), Y[y].enrol.toLocaleString('en-AU'), dollars(Y[y].per), y === '2026' ? mm(Y[y].oneOff) : '\u2013', y === '2027' ? mm(Y[y].exc) : '\u2013', y === '2026' ? mm(Y[y].pa) : '\u2013']);
const yearTable = tableView({
  caption: `Budgets of the ${five.length} schools with all five years, added together`, head: ['Year', 'Total budget', 'Students', 'Per student', 'One-off adjustment', 'Exceptions funding', 'Projected spending'], rows: yearRows,
  csv: writeCsv('funding-five-years', ['year', 'total_budget', 'students', 'budget_per_student', 'one_off_adjustment_2026', 'exceptions_funding_2027', 'projected_spending_2026'],
    YEARS.map(y => [y, dol(Y[y].total), Y[y].enrol, dol(Y[y].per), y === '2026' ? dol(Y[y].oneOff) : '', y === '2027' ? dol(Y[y].exc) : '', y === '2026' ? dol(Y[y].pa) : ''])),
  note: `Dollar amounts. Students are the enrolments in each year's budget.${src('S1', 'S2')}`
});
const m2 = v => v == null ? '\u2013' : (v / 1e6).toFixed(2);
const schoolRows = innerTracked.map(s => [esc(s.name.replace(/ School$/, '')), ...['2023', '2024', '2025'].map(y => m2(s.budgets[y] && s.budgets[y].total)), m2(s.budgets['2026'].projActual), m2(s.budgets['2027'].total), pc(s.change['vs2026ProjectedActual_pct'])]);
const schoolTable = tableView({
  caption: 'Budgets of the inner north schools, 2023 to 2027, in millions of dollars', head: ['School', '2023', '2024', '2025', '2026 spending', '2027 budget', 'Change'], rows: schoolRows,
  csv: writeCsv('funding-inner-north-schools', ['school', 'total_budget_2023', 'total_budget_2024', 'total_budget_2025', 'projected_spending_2026', 'total_budget_2027', 'change_percent'],
    innerTracked.map(s => [s.name, ...['2023', '2024', '2025'].map(y => s.budgets[y] ? s.budgets[y].total : ''), s.budgets['2026'].projActual, s.budgets['2027'].total, s.change['vs2026ProjectedActual_pct'].toFixed(1)])),
  note: `Millions of dollars. Change compares 2027 with 2026 spending.${src('S1', 'S2')}`
});
const traj = `<figure class="traj" aria-labelledby="trajH">
      <figcaption><h3 id="trajH" class="vh">Five years of school budgets</h3>
        <p class="small">The ${five.length} schools we follow with all five years, added together. Not adjusted for inflation or pay rises.${src('S1', 'S2', 'M')}</p></figcaption>
      <ol class="tcols">${YEARS.map(col).join('')}</ol>
      <ul class="tc-key"><li><i class="tc-needs"></i>Core budget</li><li><i class="tc-one"></i>2026 one-off adjustment</li><li><i class="tc-exc"></i>2027 exceptions funding</li><li><b class="tc-actual-k"></b>2026 projected spending</li></ul>
      ${yearTable}
    </figure>
    <div class="sm-wrap">
      <h3>The inner north, school by school</h3>
      <p class="small">Each line runs from 2023 to 2027. Open dot: 2026 projected spending. Solid dot: 2027 budget.${src('S1', 'S2')}</p>
      <ul class="sm-grid">${innerTracked.map(spark).join('')}</ul>
      ${schoolTable}
    </div>`;

// ---------- Chapter 4: the bridge ----------
function bridge(id, title, caption, start, steps, end) {
  const levels = [start.value]; let run = start.value;
  steps.forEach(s => { run += s.delta; levels.push(run); });
  levels.push(end.value);
  const lo = Math.min(...levels), hi = Math.max(...levels), span = hi - lo, min = lo - span * 0.75, max = hi + span * 0.12, pcnt = v => ((v - min) / (max - min) * 100);
  let cur = start.value;
  const cols = [`<li class="wf-c total"><span class="wf-v">${mm(start.value)}</span><div class="wf-plot"><i class="wf-bar total" style="bottom:0;height:${pcnt(start.value).toFixed(2)}%"></i></div><span class="wf-l">${start.label}</span></li>`];
  steps.forEach(s => {
    const a = cur, b = cur + s.delta; cur = b;
    cols.push(`<li class="wf-c step ${s.delta < 0 ? 'dn' : 'upc'}"><span class="wf-v ${s.delta < 0 ? 'cut' : 'up'}">${m1s(s.delta)}</span><div class="wf-plot"><i class="wf-bar ${s.delta < 0 ? 'dn' : 'upc'}" style="bottom:${pcnt(Math.min(a, b)).toFixed(2)}%;height:${(Math.abs(s.delta) / (max - min) * 100).toFixed(2)}%"></i></div><span class="wf-l">${s.label}</span></li>`);
  });
  cols.push(`<li class="wf-c total"><span class="wf-v">${mm(end.value)}</span><div class="wf-plot"><i class="wf-bar total" style="bottom:0;height:${pcnt(end.value).toFixed(2)}%"></i></div><span class="wf-l">${end.label}</span></li>`);
  return `<figure class="wf" aria-labelledby="${id}H">
      <figcaption><h3 id="${id}H">${title}</h3>${caption ? `<p class="small">${caption}</p>` : ''}</figcaption>
      <ol class="wf-cols">${cols.join('')}</ol>
      <p class="small wf-note">The bars start part-way up the scale so the changes can be seen. The axis is cut at ${mm(min)}.</p>
    </figure>`;
}
const bridgeAll = bridge('wfAll', `All ${T.n} ACT public schools`, ``,
  { label: '2026 projected spending', value: T.pa },
  [{ label: `${T.up.length} schools rise`, delta: T.upSum }, { label: `${T.cut.length} schools fall`, delta: T.cutSum }],
  { label: '2027 projected budgets', value: T.tb27 });
const bridgeIn = bridge('wfIn', `The ${inner.length} inner north schools`, ``,
  { label: '2026 projected spending', value: IN.pa },
  [{ label: `${IN.up.length} schools rise`, delta: IN.upSum }, { label: `${IN.cut.length} schools fall`, delta: IN.cutSum }],
  { label: '2027 projected budgets', value: IN.tb27 });

const innerKeys = new Set(inner.map(i => plain(i.name)));
const flagged = all.filter(a => innerKeys.has(plain(a.name))).length;
if (flagged !== inner.length) fail(`Matched ${flagged} of ${inner.length} inner north schools in the list of all schools`);
const bridgeRows = [[`All ${T.n} ACT public schools`, mm(T.pa), `${T.up.length} schools, ${m1s(T.upSum)}`, `${T.cut.length} schools, ${m1s(T.cutSum)}`, mm(T.tb27)],
  [`The ${inner.length} inner north schools`, mm(IN.pa), `${IN.up.length} schools, ${m1s(IN.upSum)}`, `${IN.cut.length} schools, ${m1s(IN.cutSum)}`, mm(IN.tb27)]];
const bridgeTable = tableView({
  caption: 'How 2026 projected spending becomes 2027 projected budgets', head: ['Schools', '2026 projected spending', 'Schools that rise', 'Schools that fall', '2027 projected budgets'], rows: bridgeRows,
  csv: writeCsv('funding-school-changes-2027', ['school', 'inner_north', 'students_2026', 'projected_spending_2026', 'projected_budget_2027', 'change', 'change_percent'],
    all.map(a => [a.name, innerKeys.has(plain(a.name)) ? 'yes' : 'no', a.enrol, a.pa, a.tb27, a.d, (a.d / a.pa * 100).toFixed(1)])),
  note: `The data file lists all ${T.n} schools, with the change for each.${src('S1', 'S2', 'M')}`
});
const notes4 = `<p>Each school's change is its 2027 projected budget minus its 2026 projected spending, the government's own comparison.${src('S1', 'S2', 'M')} The ${T.cut.length} falling schools add to ${m1(T.cutSum)}, the figure the petition says it would cost to hold every school at its 2026 spending.${src('S43', 'M')}</p>
      <p>Against 2026 total budgets, which included the one-off adjustment, school budgets add to ${pc(Math.abs(T.tb27 / T.tb26 - 1) * 100)} ${T.tb27 < T.tb26 ? 'less' : 'more'}.${src('S2', 'M')}</p>`;

// ---------- Chapter 5: where that leaves schools (beeswarm against the base amount) ----------
const CAP = 20; // schools further above the base than this sit at the right edge, marked as off the scale
const lo5 = Math.floor((Math.min(...compared.map(s => s.pct)) - 2) / 10) * 10, hi5 = CAP, GAP = 3.6; // GAP: least distance (in points) between dots in one row, so dots never touch even on a phone
const xp = p => ((Math.min(p, hi5) - lo5) / (hi5 - lo5) * 100).toFixed(2);
const lastX = [];
compared.slice().sort((a, b) => a.pct - b.pct).forEach(s => {
  const x = Math.min(s.pct, hi5); let r = 0;
  while (lastX[r] !== undefined && x - lastX[r] < GAP) r++;
  lastX[r] = x; s.row = r;
});
const rows5 = Math.max(...compared.map(s => s.row)) + 1, off = compared.filter(s => s.pct > hi5);
const swarm = `<figure class="swarm" aria-labelledby="swH">
      <figcaption><h3 id="swH" class="vh">Each school's 2027 budget per student against the base amount</h3>
        <p class="small">One dot for each of the ${compared.length} mainstream schools we follow. The line is the base amount.${src('S1', 'S41', 'S42', 'M')}${off.length ? ` ${off.map(s => esc(s.name.replace(/ School$/, ''))).join(' and ')} (${off.map(s => '+' + pc(s.pct, 0)).join(', ')}) ${off.length === 1 ? 'is' : 'are'} off the scale, at the right edge.` : ''}</p></figcaption>
      <div class="sw-plot" style="height:${rows5 * 15 + 20}px" role="img" aria-label="${below.length} of ${compared.length} schools are below the base amount; the gaps run from ${pc(Math.min(...compared.map(s => s.pct)), 0)} to ${pc(Math.max(...compared.map(s => s.pct)), 0)}.">
        <i class="sw-zero" style="left:${xp(0)}%"></i>
        ${compared.map(s => `<span class="sw-dot ${s.pct < 0 ? 'b' : 'a'}${s.pct > hi5 ? ' off' : ''}" style="left:${xp(s.pct)}%;bottom:${s.row * 15 + 6}px" title="${esc(s.name)}: ${pc(Math.abs(s.pct))} ${s.pct < 0 ? 'below' : 'above'}"></span>`).join('')}
      </div>
      <p class="sw-axis"><span style="left:0">${String(lo5).replace("-", "\u2212")}%</span><span style="left:${xp(0)}%">base amount</span><span style="left:100%">+${hi5}%</span></p>
    </figure>`;

const standardRows = compared.slice().sort((a, b) => a.pct - b.pct);
const standardTable = tableView({
  caption: "Each school's 2027 budget per student against the base amount", head: ['School', 'Students K\u201312', 'Budget per student', 'Base amount per student', 'Difference'],
  rows: standardRows.map(s => [esc(s.name.replace(/ School$/, '')), s.n.toLocaleString('en-AU'), dollars(s.per), dollars(s.basePer), `<span class="${s.pct < 0 ? 'cut' : 'up'}">${pc(s.pct)}</span>`]),
  csv: writeCsv('funding-against-the-standard', ['school', 'students_k12', 'budget_per_student_2027', 'base_amount_per_student_2027', 'difference_percent'],
    standardRows.map(s => [s.name, s.n, Math.round(s.per), Math.round(s.basePer), s.pct.toFixed(1)])),
  note: `Specialist schools aren't compared.${src('S1', 'S41', 'S42', 'M')}`
});
const notes5 = `<p>${CAVEAT}${src('S41')}</p>
      <p>Each dot is a school's 2027 budget divided by its students from Kindergarten to Year 12 (February 2026 census), against the estimated base amounts.${src('S1', 'S41', 'S42', 'M')} Specialist schools aren't compared.${off.length ? ` ${off.map(s => esc(s.name.replace(/ School$/, ''))).join(' and ')} ${off.length === 1 ? 'is' : 'are'} a very small school, and the standard adds a loading for small schools on top of the base amount.${src('S41')}` : ''}</p>`;

// ---------- Questions ----------
const FAQ = [
  ['Is the ACT funding public schools above the national standard?', `The government says it is, and that the ACT is the only state or territory that does.${cite('S1', 'S45')} It says the ACT Government alone contributes more than 90% of the standard.${cite('S1')}`],
  ['If the system is above the standard, why do some school budgets fall?', `Because 2027 shares funding differently between schools, not because the total shrinks. School budgets add to ${m1(T.tb27)}, ${m1(T.net)} (${pc(T.net / T.pa * 100)}) above 2026 projected spending; ${T.up.length} schools rise and ${T.cut.length} fall.${cite('S1', 'S2', 'M')} The government says the model is fairer because it follows student need.${cite('S1')} The petition asks to hold every school at its 2026 spending for 2027 and 2028 while the model is reviewed.${cite('S43')}`],
  ['What does a school budget include?', `A school's total budget adds up its funding sources. One is the base allocation, its cash and staffing budget. The other is equity funding for needs such as disability. Staff on-costs that are funded centrally aren't part of it.${cite('S2')}`],
  ['What was the one-off adjustment in 2026?', `In 2026 most schools got extra one-off funding above their needs-based allocation while the independent review was under way.${cite('S2')} It ends in 2027, and 2027 budgets are compared with projected spending for 2026, not with the 2026 budget.${cite('S2')} Against the 2026 budgets, which included the adjustment, school budgets add to ${pc(Math.abs(T.tb27 / T.tb26 - 1) * 100)} ${T.tb27 < T.tb26 ? 'less' : 'more'}.${cite('S2', 'M')}`],
  ['What is the exceptions fund?', `The Directorate set aside $8 million in 2027 to help schools adjust, and has allocated $7,000,660 of it across 13 schools so far.${cite('S1')}`],
  ['Are the 2027 budgets final?', `No. They are projections until enrolments are known after the February census. The government says final 2027 budgets will be published in March or April 2027.${cite('S45')}`],
  ['What did the independent review recommend?', `A key recommendation was that the public school system should shift from autonomous schools to a single public education system. The Government has agreed to move in that direction.${cite('S46')} The review also recommended that school funding return to the School Resource Allocation, so resources are shared across schools according to need.${cite('S2')}`],
  ['Why does per-student funding differ so much between schools?', `Equity loadings, school size and specialist roles all change the amount. Specialist schools, such as Black Mountain School, sit far above mainstream schools, and the base amount differs between primary and secondary students.${cite('S1', 'S41')}`]
];
const faq = `<div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ')}</div>`;

// What is inside each closed box, so a parent can tell whether to open it.
const MORE = {
  'big-budget': "What is left out of school budgets, and sources", 'how': "What the standard doesn't show, and sources", 'five-years': 'How core budget is counted, and sources',
  'bridge': "How each school's change is worked out, and sources", 'leaves': 'How to read the dots, and sources'
};

// ---------- The page ----------
const gain = grow('2023', '2025');
const story = [
  ['big-budget', 'The size', 'Where does the $1.2 billion go?',
    `${rp(SCH)}% is in school budgets. ${rp(DEP)}% is buildings and equipment wearing out. The other ${rp(REST)}% isn't itemised publicly.`,
    sysFigure + sysTable + paradox, notes1],
  ['how', 'How it reaches a school', 'How funding gets to a school',
    `Two governments pay, one formula shares it, and each school gets a budget.${src('S1', 'S41')}`,
    pipe + sum_, notes2],
  ['five-years', 'Five years', 'Five years of budgets, with a one-off adjustment in 2026',
    `Budgets rose ${pc(gain)} from 2023 to 2025. In 2026 most schools got a one-off adjustment, which ends in 2027.${src('S2', 'M')}`,
    traj + `<p class="small ch-link">To follow one school year by year, or to compare similar schools, use ACT Parents' <a href="https://www.actparents.org.au/images/school-funding-explorer/index.html" rel="noopener">School Funding Explorer</a>.${src('S50')}</p>`, notes3],
  ['bridge', '2027', 'In 2027 the total barely moves, and the shares change',
    `School budgets add to ${m1(T.tb27)}, ${pc(T.net / T.pa * 100)} above 2026 spending. Underneath, ${T.up.length} schools rise and ${T.cut.length} fall.${src('S1', 'S2', 'M')}`,
    bridgeAll + bridgeIn + bridgeTable, notes4],
  ['leaves', 'Against the standard', 'Where that leaves schools against the national standard',
    `Each dot is a school. Dots left of the line are below the standard's base amount per student.${src('S41')}`,
    swarm + standardTable + `<p class="small">${CAVEAT}</p>`, notes5],
  ['questions', 'Questions', 'Questions people ask',
    'Short answers, each with its source.',
    faq, '']
];
const nav = `<nav class="story-nav" aria-label="In this story"><ol>${story.map(([id, short]) => `<li><a href="#${id}">${short}</a></li>`).join('')}</ol></nav>`;
// Pull the source markers out of a chapter's HTML and return them as one quiet line of links.
const items = sourceItems();
const take = html => { const found = []; const out = html.replace(/<!--src:([^>]*?)-->/g, (_, v) => { found.push(...v.split(',')); return ''; }); return { out, ids: [...new Set(found)] }; };
const chip = i => `<a href="#${i}">${i === 'M' ? 'How we calculated' : i}</a>`;
const order = i => (i === 'M' ? 1e9 : Number(i.slice(1)));
const chapters = story.map(([id, , h, lead, body, notes], i) => {
  const L = take(lead), B = take(body), N = take(notes);
  const ids = [...new Set([...L.ids, ...B.ids, ...N.ids])].sort((a, b) => order(a) - order(b));
  const more = id === 'questions' ? '' : `
    <details class="stu-more ch-more"><summary>${MORE[id]}</summary>
      <div class="ch-notes">${N.out}
      <p class="ch-src"><span>Sources</span> ${ids.map(chip).join(' ')}</p></div>
    </details>`;
  return `<section class="chapter${i % 2 ? ' alt' : ''}" id="${id}" aria-labelledby="${id}H">
  <div class="wrap">
    <div class="ch-head"><h2 id="${id}H">${h}</h2><p class="lead">${L.out}</p></div>
    <div class="ch-body">
    ${B.out}
    </div>${more}
  </div>
</section>`;
}).join('\n\n');

const ids = [...cited].filter(i => i !== 'M').sort((a, b) => order(a) - order(b));
const missing = ids.filter(i => !items[i]);
if (missing.length) fail('Sources cited but not in site/index.html: ' + missing.join(', '));
const method_ = `<li id="M"><strong>How we calculated.</strong> School budgets total: the 2027 projected total budgets of all ${T.n} schools in S1, added up (${dollars(T.tb27)}). 2026 projected spending: the same schools' projected actual expenditure in S2 (${dollars(T.pa)}). The government uses it as the baseline for 2027. A school rises or falls by the difference. The ${T.cut.length} falling schools add to ${dollars(T.cutSum).replace('$-', '\u2212$')} and the ${T.up.length} rising schools to ${dollars(T.upSum)}. Five-year totals use the ${five.length} schools we follow with data for every year (S1, S2). The comparison with the standard uses each school's 2027 budget per student from Kindergarten to Year 12. It is set against ${dollars(SRS.primary)} for primary and ${dollars(SRS.secondary)} for secondary students, as on the main page. Specialist schools aren't compared. Cost and payment figures are from Table 13 of S46. Total cost is ${dollars(COST * 1000)}, the payment is ${dollars(PAY * 1000)} and depreciation is ${dollars(DEP * 1000)}. "Everything else" is the total cost less school budgets and depreciation. It mixes a budget year with a school year, so it is a rough guide. Details: data/METHODOLOGY.md.</li>`;

const sources = `<section class="band" id="page-sources" aria-labelledby="psH">
  <div class="wrap">
    <h2 id="psH" class="vh">Sources and method for this page</h2>
    <details class="stu-more" id="srcBox">
      <summary>Sources and how we calculated</summary>
      <ol class="sources page-src">
        ${ids.map(i => `<li id="${i}">${items[i]}</li>`).join('\n        ')}
        ${method_}
      </ol>
      <p class="small">The full list, with notes, is in <a href="index.html#sources">Sources and method</a> on the main page.</p>
      ${licenceNote()}
    </details>
  </div>
</section>`;

const main = `<main id="main" class="fund-page">
<section class="fund-hero">
  <div class="wrap">
    <h1>Where the funding goes</h1>
    <p class="lead">Six short chapters, told in pictures. Under each picture, "View as a table" shows its numbers, and the box below it says where they come from.</p>
    ${nav}
  </div>
</section>

${chapters}

${sources}
</main>`;

// A source link that points into a closed "Details and sources" box opens the box first.
const script = `
<script>(function(){function o(){var e=location.hash&&document.getElementById(location.hash.slice(1));if(!e)return;for(var d=e.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;e.scrollIntoView()}addEventListener('hashchange',o);document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(a)setTimeout(o,0)});o()})()</script>`;

const html = page({
  title: 'Where the funding goes', file: 'funding.html', current: 'funding', main, scripts: script, note: 'tools/build-funding.js from the files in data/',
  description: 'Where ACT public school funding goes, in pictures: the $1.2 billion, how it reaches a school, five years of budgets and the 2027 changes.'
});
fs.writeFileSync(path.join(ROOT, 'site/funding.html'), html);
console.log('wrote site/funding.html:', T.n, 'schools,', T.cut.length, 'fall,', T.up.length, 'rise,', ids.length, 'sources');
