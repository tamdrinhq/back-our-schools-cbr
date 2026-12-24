// Refreshes the generated parts of site/index.html: the link-preview tags, the repository link and every "checked on" date (from
// data/site-config.json), and the first screen for the default school (from site/card.js). The rest is written by hand.
// Run:  npm run build        (or  node tools/build-index.js)
// The petition summary in the same file comes from build-petition.js, and the no-script school list from build-schools.js.
const { config, fail, readSchools, updateIndex, block } = require('./shared');
const { esc } = require('../site/common.js');
const data = readSchools(), parts = require('../site/card.js')(data);

if (!/^https:\/\/.+\/$/.test(config.siteUrl)) fail('siteUrl in data/site-config.json must start with https:// and end with /');
const url = esc(config.siteUrl), name = esc(config.siteName);
const shortDate = config.checked.replace(/^(\d+) (\w{3})\w* (\d{4})$/, '$1 $2 $3'); // 25 December 2026 -> 25 Dec 2026

// The school shown when none is chosen: the largest reduction in the ACT. app.js starts with the same one.
const first = data.SCHOOLS.find(s => s.id === 'majura-primary');
const firstScreen = (name, html) => block(name, 'tools/build-index.js, drawn by site/card.js', html);

updateIndex([
  firstScreen('first-button', parts.button(first)),
  firstScreen('first-buildings', parts.buildings(first)),
  firstScreen('first-note', parts.note(first)),
  firstScreen('first-card', parts.card(first)),
  block('site-meta', 'tools/build-index.js from data/site-config.json', `<meta property="og:title" content="${name}">
<meta property="og:description" content="See what the 2027 ACT budget changes mean for your school, and what you can do about it.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${name}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}cards/overview-wide.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${name}: 2027 budget changes for Canberra's inner north public schools">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${url}cards/overview-wide.png">
<link rel="canonical" href="${url}">`),
  [/(<a id="footRepoLink" href=")[^"]*/, (_, start) => start + esc(config.repoUrl)],
  [/(<a id="repoLink" href=")[^"]*/, (_, start) => start + esc(config.repoUrl)],
  // <span class="checked-on"> holds the date in full; class="checked-on short" has the short form used in the source list.
  [/(<span class="checked-on">)[^<]*/g, (_, start) => start + esc(config.checked)],
  [/(<span class="checked-on short">)[^<]*/g, (_, start) => start + shortDate]
]);
console.log(`refreshed site/index.html: ${config.siteUrl}, checked ${config.checked}`);
