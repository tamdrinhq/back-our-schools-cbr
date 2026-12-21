// Writes site/funding.html ("How funding works") from the data files, so every number on it is computed, not typed.
// Run:  npm run funding
// Inputs: data/act-2026-school-budgets.csv (S2), data/act-2027-all-schools.csv (S1), data/inner-north-schools.json,
// data/act-budget-2026-27.json (S46), site/srs.js (S41, S42). The narrative sentences are in this file; edit them here.
// Every figure carries a source chip that links to the list at the foot of the page, and tools/qa.js checks the page.
const fs = require('fs'), path = require('path');
const csv = require('./csv');
const { ROOT, read, esc, fail, sourceItems, page } = require('./page-shell');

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
  return { pct: (s.budgets['2027'].total / base - 1) * 100, n };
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
const src = (...ids) => ids.map(i => { cited.add(i); return `<sup class="src"><a href="#${i}">${i}</a></sup>`; }).join('');

// ---------- Chapter 1: where does the $1.2 billion go? ----------
const COST = sys.totalCostThousand, PAY = sys.controlledRecurrentPaymentsThousand, DEP = sys.depreciationAndAmortisationThousand;
const SCH = T.tb27 / 1000, REST = COST - SCH - DEP;
const seg = (cls, flex, big, small) => `<div class="sys-seg ${cls}" style="flex:${flex.toFixed(1)}"><b>${big}</b><span>${small}</span></div>`;
const pctOfCost = v => (v / COST * 100).toFixed(1) + '%';
const sysFigure = `<figure class="sys" aria-labelledby="sysH">
      <figcaption><h3 id="sysH">Where does the $1.2 billion go?</h3>
        <p class="small">One bar, drawn to scale: the total cost of public school education in the 2026-27 Budget, $${Math.round(COST / 1000).toLocaleString('en-AU')} million.${src('S46')}</p></figcaption>
      <div class="sys-brace" style="width:${(PAY / COST * 100).toFixed(2)}%"><span>${mk(PAY)} is the ACT Government's payment, the "$1.2 billion"${src('S1', 'S46')}</span></div>
      <div class="sys-bar" role="img" aria-label="Of the ${mk(COST)} total cost, school budgets are ${mk(SCH)} (${pctOfCost(SCH)}), depreciation is ${mk(DEP)} (${pctOfCost(DEP)}), and ${mk(REST)} (${pctOfCost(REST)}) is not itemised in public sources.">
        ${seg('s-school', SCH, mk(SCH).replace(' million', 'm'), 'School budgets')}
        ${seg('s-dep', DEP, '', '')}
        ${seg('s-rest', REST, mk(REST).replace(' million', 'm'), 'Not in school budgets')}
      </div>
      <ul class="sys-key">
        <li><i class="k-school"></i><div><b>${mk(SCH)}, ${pctOfCost(SCH)}</b> School budgets. The 2027 projected budgets of all ${T.n} schools added together.${src('S1', 'M')}</div></li>
        <li><i class="k-dep"></i><div><b>${mk(DEP)}, ${pctOfCost(DEP)}</b> Depreciation and amortisation, the yearly wearing out of buildings and equipment, counted as a cost but not paid out as cash.${src('S46')}</div></li>
        <li><i class="k-rest"></i><div><b>${mk(REST)}, ${pctOfCost(REST)}</b> Everything else. Public sources name some of it: staff on-costs that are funded centrally${src('S2')} and the central office that supports schools.${src('S3')} They don't itemise the rest.${src('M')}</div></li>
      </ul>
      <p class="small">A rough guide, not a like-for-like match. The Budget year runs July to June and the school year January to December, and the government itself warns that budgets, projections and actual spending should only be compared when they measure the same thing.${src('S2')} The petition asks the government to publish central support so this gap can be explained.${src('S43')}</p>
    </figure>`;

const paradox = `<div class="views">
      <div class="view">
        <h3>Seen from the top</h3>
        <p>The government says the ACT is the only state or territory funding its public schools above the national Schooling Resource Standard.${src('S1', 'S45')} The ACT Government alone contributes more than 90% of the standard, and the Australian Government's share is 22.5% in 2026 and 2027.${src('S1')}</p>
        <div class="stack" role="img" aria-label="The ACT Government's contribution of more than 90 percent of the standard and the Australian Government's 22.5 percent together pass the 100 percent line.">
          <div class="stack-track"><span class="st-act" style="width:${(90 / 125 * 100).toFixed(1)}%">ACT 90%+</span><span class="st-cth" style="width:${(22.5 / 125 * 100).toFixed(1)}%"><em>Aus. </em>22.5%</span><i class="st-line" style="left:${(100 / 125 * 100).toFixed(1)}%"></i></div>
          <p class="stack-key"><i class="k-act"></i>ACT Government, more than 90%<i class="k-cth"></i>Australian Government, 22.5%</p>
          <p class="st-axis"><span>0</span><span style="left:${(100 / 125 * 100).toFixed(1)}%">the standard, 100%</span></p>
        </div>
      </div>
      <div class="view">
        <h3>Seen from a school</h3>
        <p>${below.length} of the ${compared.length} mainstream schools we follow have a 2027 budget per student below the standard's base amount. Each square is a school.${src('S1', 'S41', 'S42', 'M')}</p>
        <ul class="squares" aria-label="${below.length} of ${compared.length} schools are below the base amount">${compared.slice().sort((a, b) => a.pct - b.pct).map(s => `<li class="${s.pct < 0 ? 'sq-below' : 'sq-above'}" title="${esc(s.name)}"></li>`).join('')}</ul>
        <p class="small">The base amount is only part of the standard, and school budgets leave out some of the system's costs, so this does not show that any student is funded below the standard.${src('S41')}</p>
      </div>
    </div>`;

// ---------- Chapter 2: how funding reaches a school ----------
const pipe = `<ol class="pipe">
      <li><h3>Two governments</h3><p>The ACT Government pays most. It contributes more than 90% of the national standard, and the Australian Government's share is 22.5% in 2026 and 2027.${src('S1')}</p></li>
      <li><h3>One formula</h3><p>The ACT's Student Resource Allocation model shares funding across schools: a base amount for each student, with extra equity funding for students with disability or complex needs and other loadings.${src('S1', 'S2')}</p></li>
      <li><h3>A school budget</h3><p>Each school gets a total budget, a cash and staffing budget plus equity funding. In 2027 a few schools also get exceptions funding to help them adjust to the new model.${src('S1', 'S2')}</p></li>
      <li class="held"><h3>Held centrally</h3><p>Some costs, such as staff on-costs, are funded centrally and don't appear in a school's budget.${src('S2')}</p></li>
    </ol>`;
const sum_ = `<div class="srs-how">
      <h3>How the national standard is built</h3>
      <div class="sum">
        <p class="sum-base"><b>A base amount</b> for every student. 2027 estimates: ${dollars(SRS.primary)} primary, ${dollars(SRS.secondary)} secondary.${src('S41')}</p>
        <span class="sum-plus" aria-hidden="true">+</span>
        <div class="sum-extra"><p><b>Up to six extras</b>, called loadings${src('S41')}</p>
          <ul><li>Disability: $6,209 to $46,716 a student${src('S41')}</li><li>Aboriginal and Torres Strait Islander students</li><li>Disadvantage</li><li>Still learning English</li><li>Smaller schools</li><li>Regional or remote</li></ul></div>
      </div>
    </div>`;
const srsRead = `<div class="srs-read">
      <div><h3>What it doesn't show</h3><p>That students are funded below the standard overall. Across its whole public school system the ACT funds above the standard.${src('S1', 'S3')} That total is shared with central office, and preschool isn't covered.${src('S3')} We haven't found a published SRS figure for any ACT public school.</p></div>
      <div><h3>See your school</h3><p>The main page sets any school's 2027 budget per student beside the base amount, with the figures behind it.</p><a class="btn secondary" href="index.html#srs">Compare your school</a></div>
    </div>`;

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
const traj = `<figure class="traj" aria-labelledby="trajH">
      <figcaption><h3 id="trajH">Five years of school budgets</h3>
        <p class="small">The ${five.length} schools we follow that have all five years of data, added together. Not adjusted for inflation or pay rises.${src('S1', 'S2', 'M')}</p></figcaption>
      <ol class="tcols">${YEARS.map(col).join('')}</ol>
      <ul class="tc-key"><li><i class="tc-needs"></i>Needs-based budget</li><li><i class="tc-one"></i>2026 one-off adjustment</li><li><i class="tc-exc"></i>2027 exceptions funding</li><li><b class="tc-actual-k"></b>2026 projected spending</li></ul>
    </figure>
    <div class="sm-wrap">
      <h3>The inner north, school by school</h3>
      <p class="small">Each line runs from 2023 to 2027 on its own scale. The open dot is 2026 projected spending, the solid dot is the 2027 budget, brick if it is lower and eucalypt if it is higher.${src('S1', 'S2')}</p>
      <ul class="sm-grid">${innerTracked.map(spark).join('')}</ul>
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
      <figcaption><h3 id="${id}H">${title}</h3><p class="small">${caption}</p></figcaption>
      <ol class="wf-cols">${cols.join('')}</ol>
      <p class="small wf-note">The tall bars start part-way up the scale, not at zero, so the small changes in between can be seen. The axis is cut at ${mm(min)}.</p>
    </figure>`;
}
const bridgeAll = bridge('wfAll', `All ${T.n} ACT public schools`, `From 2026 projected spending to 2027 projected budgets.${src('S1', 'S2', 'M')}`,
  { label: '2026 projected spending', value: T.pa },
  [{ label: `${T.up.length} schools rise`, delta: T.upSum }, { label: `${T.cut.length} schools fall`, delta: T.cutSum }],
  { label: '2027 projected budgets', value: T.tb27 });
const bridgeIn = bridge('wfIn', `The ${inner.length} inner north schools`, `The same bridge for the schools in our inner north group.${src('S1', 'S2', 'M')}`,
  { label: '2026 projected spending', value: IN.pa },
  [{ label: `${IN.up.length} schools rise`, delta: IN.upSum }, { label: `${IN.cut.length} schools fall`, delta: IN.cutSum }],
  { label: '2027 projected budgets', value: IN.tb27 });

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
      <figcaption><h3 id="swH">Each school's 2027 budget per student against the base amount</h3>
        <p class="small">One dot for each of the ${compared.length} mainstream schools we follow. The line is the base amount for the same students, before any extras. Dots to the left are below it, hollow dots are above it.${src('S1', 'S41', 'S42', 'M')}${off.length ? ` ${off.map(s => esc(s.name.replace(/ School$/, ''))).join(' and ')} (${off.map(s => '+' + pc(s.pct, 0).replace('%', '%')).join(', ')}) ${off.length === 1 ? 'is' : 'are'} off the scale, drawn at the right edge. ${off.length === 1 ? 'It is' : 'They are'} a very small school, and the standard adds a loading for small schools on top of the base amount.${src('S41')}` : ''}</p></figcaption>
      <div class="sw-plot" style="height:${rows5 * 15 + 20}px" role="img" aria-label="${below.length} of ${compared.length} schools are below the base amount; the gaps run from ${pc(Math.min(...compared.map(s => s.pct)), 0)} to ${pc(Math.max(...compared.map(s => s.pct)), 0)}.">
        <i class="sw-zero" style="left:${xp(0)}%"></i>
        ${compared.map(s => `<span class="sw-dot ${s.pct < 0 ? 'b' : 'a'}${s.pct > hi5 ? ' off' : ''}" style="left:${xp(s.pct)}%;bottom:${s.row * 15 + 6}px" title="${esc(s.name)}: ${pc(Math.abs(s.pct))} ${s.pct < 0 ? 'below' : 'above'}"></span>`).join('')}
      </div>
      <p class="sw-axis"><span style="left:0">${lo5}%</span><span style="left:${xp(0)}%">base amount</span><span style="left:100%">+${hi5}%</span></p>
    </figure>`;

// ---------- Questions ----------
const FAQ = [
  ['Is the ACT funding public schools above the national standard?', `The government says it is, and that the ACT is the only state or territory that does.${src('S1', 'S45')} It says the ACT Government alone contributes more than 90% of the standard.${src('S1')}`],
  ['If the system is above the standard, why do some school budgets fall?', `Because 2027 shares funding differently between schools, not because the total shrinks. School budgets add to ${m1(T.tb27)}, ${m1(T.net)} (${pc(T.net / T.pa * 100)}) above 2026 projected spending; ${T.up.length} schools rise and ${T.cut.length} fall.${src('S1', 'S2', 'M')} The government says the model is fairer because it follows student need.${src('S1')} The petition asks to hold every school at its 2026 spending for 2027 and 2028 while the model is reviewed.${src('S43')}`],
  ['What does a school budget include?', `The total budget is the sum of all funding sources for a school: a base allocation, which is its cash and staffing budget, and equity funding for needs such as disability. Staff on-costs that are funded centrally aren't part of it.${src('S2')}`],
  ['What was the one-off adjustment in 2026?', `In 2026 most schools got extra one-off funding above their needs-based allocation while the independent review was under way.${src('S2')} It ends in 2027, and 2027 budgets are compared with projected spending for 2026, not with the 2026 budget.${src('S2')} Against the 2026 budgets, which included the adjustment, school budgets add to ${pc(Math.abs(T.tb27 / T.tb26 - 1) * 100)} ${T.tb27 < T.tb26 ? 'less' : 'more'}.${src('S2', 'M')}`],
  ['What is the exceptions fund?', `The Directorate set aside $8 million in 2027 to help schools adjust, and has allocated $7,000,660 of it across 13 schools so far.${src('S1')}`],
  ['Are the 2027 budgets final?', `No. They are projections until enrolments are known after the February census. The government says final 2027 budgets will be published in March or April 2027.${src('S45')}`],
  ['What did the independent review recommend?', `A key recommendation was that the public school system should shift from autonomous schools to a single public education system, and the Government has agreed to move in that direction.${src('S46')} The review also recommended that school funding return to the School Resource Allocation, so resources are shared across schools according to need.${src('S2')}`],
  ['Why does per-student funding differ so much between schools?', `Equity loadings, school size and specialist roles all change the amount. Specialist schools, such as Black Mountain School, sit far above mainstream schools, and the base amount differs between primary and secondary students.${src('S1', 'S41')}`]
];
const faq = `<div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n      ')}</div>`;

// ---------- The page ----------
const gain = grow('2023', '2025');
const story = [
  ['big-budget', 'The budget is big', 'The budget is big, and most of it never reaches a school budget',
    `<p class="lead">The 2026-27 ACT Budget provides $1.2 billion for public school education, 7.3% more than the year before.${src('S1')} The Budget papers put the full cost at ${mk(COST)}. Around half of that, ${mk(SCH)}, is what schools see as their own budgets.${src('S1', 'S46', 'M')}</p>`,
    sysFigure + paradox],
  ['how', 'How it reaches a school', 'How funding gets from two governments to a school',
    `<p class="lead">A national standard sets the benchmark, the ACT formula shares the funding, and each school receives a budget.${src('S1', 'S41')}</p>`,
    pipe + sum_ + srsRead],
  ['five-years', 'Five years', 'Five years of budgets, with a one-off adjustment in 2026',
    `<p class="lead">From 2023 to 2025 the combined budgets of the ${five.length} schools we follow rose by ${pc(gain)}, from ${mm(Y['2023'].total)} to ${mm(Y['2025'].total)}.${src('S2', 'M')} In 2026 most schools got a one-off adjustment while the review was under way.${src('S2')} Not adjusted for inflation, pay rises or changes in enrolments, which is why the figures for each student are shown too.</p>`,
    traj],
  ['bridge', '2027', 'In 2027 the total barely moves, and the shares change',
    `<p class="lead">Across all ${T.n} schools, 2027 projected budgets add to ${m1(T.tb27)}, which is ${m1(T.net)} (${pc(T.net / T.pa * 100)}) above 2026 projected spending of ${m1(T.pa)}.${src('S1', 'S2', 'M')} Underneath, ${T.up.length} schools rise by ${m1(T.upSum)} between them and ${T.cut.length} fall by ${m1(T.cutSum)}. That second figure is the $15.3 million the petition says it would cost to hold every school at its 2026 spending.${src('S43', 'M')}</p>`,
    bridgeAll + bridgeIn],
  ['leaves', 'Where that leaves schools', 'Where that leaves schools against the national standard',
    `<p class="lead">Comparing each school's budget with the base amount shows how spread out the picture is. It's a guide to where pressure may be, not a verdict on any one school.${src('S41')}</p>`,
    swarm],
  ['questions', 'Questions', 'Questions people ask about funding',
    `<p class="lead">Plain answers, each with its source. For what happens to the petition, see the steps on the main page.</p>`,
    faq]
];
const nav = `<nav class="story-nav" aria-label="In this story"><ol>${story.map(([id, short]) => `<li><a href="#${id}">${short}</a></li>`).join('')}</ol></nav>`;
const chapters = story.map(([id, , h, lead, body], i) => `<section class="chapter${i % 2 ? ' alt' : ''}" id="${id}" aria-labelledby="${id}H">
  <div class="wrap">
    <div class="ch-head"><h2 id="${id}H">${h}</h2>${lead}</div>
    <div class="ch-body">
    ${body}
    </div>
  </div>
</section>`).join('\n\n');

const items = sourceItems();
const ids = [...cited].filter(i => i !== 'M').sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
const missing = ids.filter(i => !items[i]);
if (missing.length) fail('Sources cited but not in site/index.html: ' + missing.join(', '));
const method = `<li id="M"><strong>How we calculated.</strong> School budgets total: the 2027 projected total budget of each of the ${T.n} schools in S1, added (${dollars(T.tb27)}). 2026 projected spending: the same schools' projected actual expenditure in S2 (${dollars(T.pa)}); the government uses it as the baseline for 2027. A school rises or falls by the difference. The ${T.cut.length} falling schools add to ${dollars(T.cutSum).replace('$-', '\u2212$')} and the ${T.up.length} rising schools to ${dollars(T.upSum)}. Five-year totals use the ${five.length} schools we follow with data for every year (S1, S2). The comparison with the standard uses each school's 2027 budget per student from Kindergarten to Year 12, against ${dollars(SRS.primary)} for primary and ${dollars(SRS.secondary)} for secondary students, as on the main page; specialist schools aren't compared. Cost and payment figures are from Table 13 of S46: total cost ${dollars(COST * 1000)}, payment ${dollars(PAY * 1000)}, depreciation ${dollars(DEP * 1000)}. "Everything else" is the total cost less school budgets and depreciation; it mixes a budget year with a school year, so it is a rough guide. Details: data/METHODOLOGY.md.</li>`;
const sources = `<section class="band" id="page-sources" aria-labelledby="psH">
  <div class="wrap">
    <h2 id="psH" class="h3">Sources and method for this page</h2>
    <ol class="sources page-src">
      ${ids.map(i => `<li id="${i}">${items[i]}</li>`).join('\n      ')}
      ${method}
    </ol>
    <p class="small">The full list, with notes, is in <a href="index.html#sources">Sources and method</a> on the main page.</p>
  </div>
</section>`;

const main = `<main id="main" class="fund-page">
<section class="fund-hero">
  <div class="wrap">
    <h1>How funding works</h1>
    <p class="lead">The story of ACT public school funding in six short chapters, told with the government's own figures. Every number links to its source.</p>
    ${nav}
  </div>
</section>

${chapters}

${sources}
</main>`;

const html = page({
  title: 'How funding works', file: 'funding.html', current: 'funding', main, note: 'tools/build-funding.js from the files in data/',
  description: 'How ACT public school funding works, in pictures: where the $1.2 billion goes, the national funding standard, five years of budgets and the 2027 changes.'
});
fs.writeFileSync(path.join(ROOT, 'site/funding.html'), html);
console.log('wrote site/funding.html:', T.n, 'schools,', T.cut.length, 'fall,', T.up.length, 'rise,', ids.length, 'sources');
