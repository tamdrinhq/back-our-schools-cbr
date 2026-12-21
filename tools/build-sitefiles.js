// Writes site/sitemap.xml (every page worth finding in a search) and site/404.html (the page shown for an address that isn't here).
// Run:  npm run sitefiles       (run it again after adding a school or a page)
// The school pages are listed from site/data.js. Share pages (site/s/) are left out: they only redirect.
const fs = require('fs'), path = require('path');
const { ROOT, config, esc, page } = require('./page-shell');
const dataJs = fs.readFileSync(path.join(ROOT, 'site/data.js'), 'utf8');
const schools = JSON.parse(dataJs.slice(dataJs.indexOf('['), dataJs.lastIndexOf(']') + 1));

const pages = ['', 'funding.html', 'petition.html', 'news.html', ...schools.map(s => `school/${s.id}.html`)];
for (const f of pages) if (f && !fs.existsSync(path.join(ROOT, 'site', f))) { console.error('Missing page for the sitemap: site/' + f + '. Run its generator first.'); process.exit(1); }
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(f => `  <url><loc>${esc(config.siteUrl + f)}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'site/sitemap.xml'), xml);

// A missing address can be at any depth, so every asset and link on this page uses the full web address.
const main = `<main id="main" class="nf-page">
  <div class="wrap">
    <h1>That page isn't here</h1>
    <p class="lead">The link may be old or mistyped. Here is where to go instead.</p>
    <ul class="nf-links">
      <li><a class="btn" href="index.html">Find your school</a><span>See how your school's 2027 budget changes.</span></li>
      <li><a class="btn secondary" href="funding.html">Where funding goes</a><span>The $1.2 billion and how it reaches a school, in pictures.</span></li>
      <li><a class="btn secondary" href="petition.html">The petition</a><span>What it asks and what happens next.</span></li>
      <li><a class="btn secondary" href="news.html">In the news</a><span>Coverage of the 2027 budgets.</span></li>
    </ul>
  </div>
</main>`;
const html = page({
  title: "Page not found", file: '404.html', current: 'none', main, root: config.siteUrl, canonical: false, robots: 'noindex',
  description: "That page isn't here. Find your school, see where funding goes, read about the petition or the news.",
  note: 'tools/build-sitefiles.js'
});
fs.writeFileSync(path.join(ROOT, 'site/404.html'), html);

fs.writeFileSync(path.join(ROOT, 'site/robots.txt'), `# Allow everything, and point to the sitemap.
# Search engines read this file only from the root of a web address. On github.io that is tamdrinhq.github.io/robots.txt,
# which this repository doesn't control, so for now the sitemap is best given to Google Search Console and Bing Webmaster Tools.
# If the site moves to its own domain, this file works as written.
User-agent: *
Allow: /

Sitemap: ${config.siteUrl}sitemap.xml
`);
console.log('wrote site/sitemap.xml (' + pages.length + ' pages), site/404.html, site/robots.txt');
