// Writes site/news.html from data/news.csv (newest first, grouped by month), with filters, tags and a coverage chart.
// Run:  npm run news
// To add a story: add a row to data/news.csv, then run it again.
// Columns: date (YYYY-MM-DD), outlet, kind (News, Opinion, Editorial, Letters, Government statement),
// title (the publisher's own headline, in "quotes" if it has a comma), url (https), note ("paywall" or empty).
// The header and footer are copied from site/index.html (tools/page-shell.js) so the pages stay alike.
// The list is complete without JavaScript. site/news.js adds the filter buttons on top.
const fs = require('fs'), path = require('path');
const { ROOT, readCsv, config, fail, writeCsv } = require('./shared');
const { esc } = require('../site/common.js');
const { page, tableView } = require('./page-shell');
const KINDS = ['News', 'Opinion', 'Editorial', 'Letters', 'Government statement'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const rows = readCsv('data/news.csv');
rows.forEach(r => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) fail('Bad date: ' + r.date);
  if (!KINDS.includes(r.kind)) fail('Unknown kind: ' + r.kind);
  if (!r.url.startsWith('https://')) fail('Link must start with https://: ' + r.url);
  if (!r.title || !r.outlet) fail('Missing title or outlet: ' + r.url);
});
if (new Set(rows.map(r => r.url)).size !== rows.length) fail('The same link is listed twice.');
rows.sort((a, b) => b.date.localeCompare(a.date)); // newest first; same day keeps the file's order
const paid = r => r.note === 'paywall';

const months = [];
for (const r of rows) {
  const [y, m, d] = r.date.split('-').map(Number), key = `${MONTHS[m - 1]} ${y}`;
  if (!months.length || months[months.length - 1].key !== key) months.push({ key, items: [] });
  months[months.length - 1].items.push({ ...r, short: `${d} ${MONTHS[m - 1].slice(0, 3)}` });
}
const item = r => `        <li data-kind="${esc(r.kind)}" data-access="${paid(r) ? 'paid' : 'free'}"><time datetime="${r.date}">${r.short}</time>
          <span class="story-link"><a href="${esc(r.url)}" rel="noopener">${esc(r.title)}</a><span class="outlet">${esc(r.outlet)}${paid(r) ? ', may need a subscription' : ''}</span></span>
          <span class="tags"><span class="tag k-${KINDS.indexOf(r.kind)}">${esc(r.kind)}</span><span class="tag ${paid(r) ? 'paid' : 'free'}">${paid(r) ? 'Subscription' : 'Free'}</span></span></li>`;
const body = months.map((g, i) => `    <section class="news-month" aria-labelledby="m${i}">
      <h2 id="m${i}">${g.key}</h2>
      <ul class="news-list">
${g.items.map(item).join('\n')}
      </ul>
    </section>`).join('\n');

// Coverage chart: one square for each story, stacked by week (weeks start on Monday). Older stories are counted at the left.
const monday = iso => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const asc = [...rows].sort((a, b) => a.date.localeCompare(b.date));
const weeks = [];
const FIRST = monday(asc.filter(r => r.date >= '2026-09-01')[0].date), LAST = monday(asc[asc.length - 1].date);
for (let d = new Date(FIRST + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= LAST; d.setUTCDate(d.getUTCDate() + 7)) weeks.push({ start: d.toISOString().slice(0, 10), items: [] });
const earlier = [];
for (const r of asc) { const w = weeks.find(w => w.start === monday(r.date)); (w && r.date >= FIRST ? w.items : earlier).push(r); }
const colsData = [{ label: 'Earlier', start: null, items: earlier }, ...weeks];
const peak = Math.max(...colsData.map(c => c.items.length));
const fmtWeek = s => { const [, m, d] = s.split('-').map(Number); return `${d} ${MONTHS[m - 1].slice(0, 3)}`; };
const weekName = c => c.label || 'Week of ' + fmtWeek(c.start);
const covTable = tableView({
  caption: 'Stories each week, by type', head: ['Week', ...KINDS, 'All'],
  rows: colsData.map(c => [weekName(c), ...KINDS.map(k => c.items.filter(r => r.kind === k).length || '\u2013'), c.items.length]),
  csv: writeCsv('news-coverage-by-week', ['week_starting', ...KINDS.map(k => k.toLowerCase().replace(/ /g, '_')), 'all'],
    colsData.map(c => [c.start || 'earlier', ...KINDS.map(k => c.items.filter(r => r.kind === k).length), c.items.length])),
  note: 'Number of stories listed on this page. Weeks start on Monday.'
});
const chart = `<figure class="cov" aria-labelledby="covH">
      <figcaption><h2 class="h3" id="covH">Coverage week by week</h2><p class="small">Each square is one story. The week starts on the Monday shown. ${earlier.length} earlier ${earlier.length === 1 ? 'story is' : 'stories are'} counted at the left. The busiest week has ${peak} stories.</p></figcaption>
      <div class="cov-chart" role="img" tabindex="0" aria-label="${esc(colsData.map(c => `${c.label || 'Week of ' + fmtWeek(c.start)}: ${c.items.length}`).join('; '))}">
${colsData.map(c => `        <div class="cov-col"><div class="cov-stack">${[...c.items].sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind)).map(r => `<i class="k-${KINDS.indexOf(r.kind)}"></i>`).join('')}</div><span class="cov-n">${c.items.length}</span><span class="cov-w">${c.label || fmtWeek(c.start)}</span></div>`).join('\n')}
      </div>
      <ul class="cov-key">${KINDS.map((k, i) => `<li><i class="k-${i}"></i>${k}</li>`).join('')}</ul>
      ${covTable}
    </figure>`;

const count = (f) => rows.filter(f).length;
const chip = (group, value, label, n, pressed) => `<button type="button" class="filter" data-group="${group}" data-value="${esc(value)}" aria-pressed="${pressed}">${esc(label)} <span class="n">${n}</span></button>`;
const filters = `<div class="filters" id="newsFilters" hidden>
      <div class="filter-row" role="group" aria-label="Type of story">
        ${chip('kind', '', 'All types', rows.length, 'true')}
        ${KINDS.map(k => chip('kind', k, k, count(r => r.kind === k), 'false')).join('\n        ')}
      </div>
      <div class="filter-row" role="group" aria-label="Access">
        ${chip('access', '', 'Any access', rows.length, 'true')}
        ${chip('access', 'free', 'Free to read', count(r => !paid(r)), 'false')}
        ${chip('access', 'paid', 'May need a subscription', count(paid), 'false')}
      </div>
      <p class="count" id="newsCount" role="status" aria-live="polite">Showing ${rows.length} of ${rows.length} stories</p>
      <p class="none" id="newsNone" hidden>No stories match both choices. Try All types or Any access.</p>
    </div>`;

const main = `<main id="main" class="news-page">
  <div class="wrap">
    <h1>In the news</h1>
    <p class="lead">Coverage of the 2027 ACT public school budgets, newest first.</p>
    <p class="small news-note">Headlines are the publishers' own words. We include opinion from different sides, and a link isn't an endorsement. Free means we found no subscription wall when we looked; a publisher can change that at any time. Figures in a story may differ from ours because they can compare different years; our figures and their sources are on the <a href="index.html#sources">main page</a>. Missed a story? <a href="${esc(config.repoUrl)}/issues" rel="noopener">Tell us</a>.</p>
    ${chart}
    ${filters}
${body}
  </div>
</main>`;

const html = page({
  title: 'In the news', file: 'news.html', main, note: 'tools/build-news.js from data/news.csv',
  description: 'News and opinion about the 2027 ACT public school budgets, newest first, with links to each publisher.',
  checked: `Links checked ${config.newsChecked}.`,
  scripts: '\n<script src="news.js" defer></script>'
});
fs.writeFileSync(path.join(ROOT, 'site/news.html'), html);
console.log('wrote site/news.html with', rows.length, 'stories');
