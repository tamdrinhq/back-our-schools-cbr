// Shared by the page generators (build-news.js, build-funding.js).
// Copies the header and footer out of site/index.html so every page stays alike, and wraps a body in the page shell.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const config = JSON.parse(read('data/site-config.json'));
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fail = msg => { console.error(msg); process.exit(1); };
const index = read('site/index.html');
const cut = (a, b) => {
  const i = index.indexOf(a), j = index.indexOf(b);
  if (i < 0 || j < 0) fail(`Missing marker in site/index.html: ${i < 0 ? a : b}`);
  return index.slice(i, j + b.length);
};
// current: 'funding', 'petition', 'news', 'school' or 'none'. Section links point back to the main page; the current page's link and tab are marked.
const PAGES = { funding: ['funding.html', 'Where funding goes'], petition: ['petition.html', 'Petition'], news: ['news.html', 'News'] };
function header(current) {
  let h = cut('<header class="site-head">', '</header>')
    .replace(/href="#(?!top)/g, 'href="index.html#').replace('href="#top" aria-label', 'href="index.html" aria-label')
    .replace('<a href="index.html" aria-current="page">Your school</a>', current === 'school' ? '<a href="index.html" aria-current="page">Your school</a>' : '<a href="index.html">Your school</a>');
  if (current === 'school') return h; // a school's own page belongs to "Your school"
  if (current === 'none') return h.replace(' aria-current="page"', ''); // the not-found page marks no tab
  const [file] = PAGES[current];
  const re = new RegExp(`<a href="${file.replace('.', '\\.')}">`, 'g');
  if (!re.test(h)) fail('Header has no link to ' + file);
  return h.replace(re, `<a href="${file}" aria-current="page">`);
}
// The visit counter is copied from site/index.html too, so there is one snippet to change.
const beacon = () => cut('<!-- Cloudflare Web Analytics -->', '<!-- End Cloudflare Web Analytics -->');
const footer = checked => cut('<footer class="site-foot">', '</footer>')
  .replace(/href="#(?!top)/g, 'href="index.html#').replace('href="#top"', 'href="index.html"')
  .replace(/<p class="checked">[^<]*<\/p>/, m => checked ? `<p class="checked">${esc(checked)}</p>` : m);
// Source list items (<li id="S1">...</li>) from the main page, so a page can show the sources it cites.
function sourceItems() {
  const items = {};
  for (const m of index.matchAll(/<li id="(S\d+)">([\s\S]*?)<\/li>/g)) items[m[1]] = m[2].trim();
  return items;
}
// The licence credit for the government figures, as written on the main page, so other pages that use those figures carry the same words.
function licenceNote() {
  const m = index.match(/<p class="small licence-note">[\s\S]*?<\/p>/);
  if (!m) fail('site/index.html has no licence note (<p class="small licence-note">).');
  return m[0];
}
// root: '../' for a page one folder down (site/school/): web addresses that start from the site's own folder get that prefix.
// root can also be the full web address of the site, for a page that may be served from any folder (404.html).
// image: the link-preview picture; robots: for a page that should stay out of search results; canonical: false for a page with no address of its own.
function document_({ title, description, file, current, main, extraHead = '', scripts = '', note, checked, root = '', image = 'cards/overview-wide.png', imageAlt = '', robots = '', canonical = true }) {
  const html = `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Back Our Schools CBR</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)} | ${esc(config.siteName)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(config.siteName)}">${canonical ? `
<meta property="og:url" content="${esc(config.siteUrl)}${file}">` : ''}
<meta property="og:image" content="${esc(config.siteUrl)}${image}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">${imageAlt ? `
<meta property="og:image:alt" content="${esc(imageAlt)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(config.siteUrl)}${image}">${canonical ? `
<link rel="canonical" href="${esc(config.siteUrl)}${file}">` : ''}${robots ? `\n<meta name="robots" content="${esc(robots)}">` : ''}
<meta name="theme-color" content="#15304B">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/jost-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/atkinson-hyperlegible-next-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">${extraHead}
</head>
<body id="top">
<!-- Generated by ${note}. Do not edit by hand. -->
<a class="skip" href="#main">Skip to content</a>

${header(current)}

${main}

${footer(checked)}${scripts}
${beacon()}
</body>
</html>
`;
  return root ? html.replace(/(href|src)="(?!https?:|#|mailto:|data:)/g, `$1="${root}`) : html;
}
// Every chart gets a plain table and a CSV of the same numbers. writeCsv() saves site/data/<name>.csv; tableView() returns the closed
// "View as a table" box, which sits right under the chart. Rows are arrays; the first column is the row heading.
const csvCell = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
function writeCsv(name, head, rows) {
  fs.mkdirSync(path.join(ROOT, 'site/data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, `site/data/${name}.csv`), [head, ...rows].map(r => r.map(csvCell).join(',')).join('\n') + '\n');
  return `data/${name}.csv`;
}
function tableView({ caption, head, rows, csv, note = '' }) {
  return `<details class="tbl-view">
      <summary>View as a table</summary>
      <div class="tablewrap" tabindex="0" role="region" aria-label="${esc(caption)}, scrolls sideways"><table>
        <caption class="vh">${esc(caption)}</caption>
        <thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('\n        ')}</tbody>
      </table></div>
      <p class="tbl-foot">${note ? `<span class="small">${note}</span>` : ''}<a class="link-btn" href="${csv}" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>Download the data (CSV)</a></p>
    </details>`;
}
module.exports = { ROOT, read, config, esc, fail, sourceItems, licenceNote, page: document_, writeCsv, tableView };
