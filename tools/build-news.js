// Writes site/news.html from data/news.csv (newest first, grouped by month).
// Run:  npm run news
// To add a story: add a row to data/news.csv, then run it again.
// Columns: date (YYYY-MM-DD), outlet, kind (News, Opinion, Editorial, Letters, Government statement),
// title (the publisher's own headline, in "quotes" if it has a comma), url (https), note ("paywall" or empty).
// The header and footer are copied from site/index.html so the two pages stay alike.
const fs = require('fs'), path = require('path');
const csv = require('./csv');
const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const config = JSON.parse(read('data/site-config.json')); // newsChecked: the date shown in the news page footer
const KINDS = new Set(['News', 'Opinion', 'Editorial', 'Letters', 'Government statement']);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fail = msg => { console.error(msg); process.exit(1); };

const rows = csv(read('data/news.csv'));
rows.forEach(r => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) fail('Bad date: ' + r.date);
  if (!KINDS.has(r.kind)) fail('Unknown kind: ' + r.kind);
  if (!r.url.startsWith('https://')) fail('Link must start with https://: ' + r.url);
  if (!r.title || !r.outlet) fail('Missing title or outlet: ' + r.url);
});
if (new Set(rows.map(r => r.url)).size !== rows.length) fail('The same link is listed twice.');
rows.sort((a, b) => b.date.localeCompare(a.date)); // newest first; same day keeps the file's order

const index = read('site/index.html');
const cut = (a, b) => {
  const i = index.indexOf(a), j = index.indexOf(b);
  if (i < 0 || j < 0) fail(`Missing marker in site/index.html: ${i < 0 ? a : b}`);
  return index.slice(i, j + b.length);
};
// Header: section links point back to the main page; "News" and its tab are marked as the current page.
const head = cut('<header class="site-head">', '</header>')
  .replace(/href="#(?!top)/g, 'href="index.html#').replace('href="#top" aria-label', 'href="index.html" aria-label')
  .replace('<a href="news.html">News</a>', '<a href="news.html" aria-current="page">News</a>')
  .replace('<a href="index.html" aria-current="page">School budgets</a><a href="news.html">In the news</a>',
    '<a href="index.html">School budgets</a><a href="news.html" aria-current="page">In the news</a>');
const foot = cut('<footer class="site-foot">', '</footer>')
  .replace(/href="#(?!top)/g, 'href="index.html#').replace('href="#top"', 'href="index.html"')
  .replace(/<p class="checked">[^<]*<\/p>/, `<p class="checked">Links checked ${esc(config.newsChecked)}.</p>`);

const months = [];
for (const r of rows) {
  const [y, m, d] = r.date.split('-').map(Number), key = `${MONTHS[m - 1]} ${y}`;
  if (!months.length || months[months.length - 1].key !== key) months.push({ key, items: [] });
  months[months.length - 1].items.push({ ...r, short: `${d} ${MONTHS[m - 1].slice(0, 3)}` });
}
const item = r => `        <li><time datetime="${r.date}">${r.short}</time>
          <span class="story-link"><a href="${esc(r.url)}" rel="noopener">${esc(r.title)}</a><span class="outlet">${esc(r.outlet)}${r.note === 'paywall' ? ', may need a subscription' : ''}</span></span>
          <span class="kind">${esc(r.kind)}</span></li>`;
const body = months.map((g, i) => `    <section class="news-month" aria-labelledby="m${i}">
      <h2 id="m${i}">${g.key}</h2>
      <ul class="news-list">
${g.items.map(item).join('\n')}
      </ul>
    </section>`).join('\n');

const page = `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>In the news | Back Our Schools CBR</title>
<meta name="description" content="News and opinion about the 2027 ACT public school budgets, newest first, with links to each publisher.">
<meta property="og:title" content="In the news | ${esc(config.siteName)}">
<meta property="og:description" content="News and opinion about the 2027 ACT public school budgets, newest first, with links to each publisher.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(config.siteName)}">
<meta property="og:url" content="${esc(config.siteUrl)}news.html">
<meta property="og:image" content="${esc(config.siteUrl)}cards/overview-wide.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(config.siteUrl)}cards/overview-wide.png">
<link rel="canonical" href="${esc(config.siteUrl)}news.html">
<meta name="theme-color" content="#15304B">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/jost-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/atkinson-hyperlegible-next-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
</head>
<body id="top">
<!-- Generated by tools/build-news.js from data/news.csv. Do not edit by hand. -->
<a class="skip" href="#main">Skip to content</a>

${head}

<main id="main" class="news-page">
  <div class="wrap">
    <h1>In the news</h1>
    <p class="lead">Coverage of the 2027 ACT public school budgets, newest first.</p>
    <p class="small news-note">Headlines are the publishers' own words. We include opinion from different sides, and a link isn't an endorsement. Figures in a story may differ from ours because they can compare different years; our figures and their sources are on the <a href="index.html#sources">main page</a>. Missed a story? <a href="${esc(config.repoUrl)}/issues" rel="noopener">Tell us</a>.</p>
${body}
  </div>
</main>

${foot}
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'site/news.html'), page);
console.log('wrote site/news.html with', rows.length, 'stories');
