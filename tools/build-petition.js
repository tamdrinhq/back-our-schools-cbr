// Writes everything about the Assembly petition:
//   site/petition.html     the petition page
//   site/key-dates.ics     the dates to act on, as a calendar file people can add to their phone
//   site/index.html        the petition summary in "What you can do" and the count in source S43
// Run:  npm run petition   (it also rebuilds the funding page, whose source list repeats the count)
// To update the count: re-read the petition, change petition.count and petition.read in data/site-config.json, then run it.
const fs = require('fs'), path = require('path');
const { ROOT, config, fail, updateIndex, block } = require('./shared');
const { esc } = require('../site/common.js');
const { page, sourceItems } = require('./page-shell');

const PETITION = 'https://epetitions.parliament.act.gov.au/details/e-pet-112-26';
const SCALE = 2000; // the milestone bar runs from 0 to this many signatures
const P = config.petition;
if (!P || !Number.isInteger(P.count) || !P.read) fail('data/site-config.json needs "petition": { "count": 1249, "read": "25 December 2026" }');
if (P.count > SCALE) fail(`The count has passed ${SCALE}: raise SCALE and its ticks in tools/build-petition.js before updating.`);
const n = P.count.toLocaleString('en-AU');
const readShort = P.read.replace(/^(\d+) (\w{3})\w* (\d{4})$/, '$1 $2 $3'); // 25 December 2026 -> 25 Dec 2026
const sup = (...ids) => ids.map(i => `<sup class="src"><a href="#${i}">${i}</a></sup>`).join('');

// ---------- Parts used on both pages ----------
// The milestone bar. Only the first milestone is official: the Assembly's rule for sending a petition to a committee (S47, S48).
// The others are our own markers, and the page says so.
const MILESTONES = [500, 1000, 1500, 2000];
const written = v => v.toLocaleString('en-AU'), at = v => `left:${(v / SCALE) * 100}%`;
const ours = MILESTONES.slice(1).filter(v => P.count >= v).map(written);
const barLabel = `${n} signatures on a scale to ${written(SCALE)}. The Assembly's 500 line has ${P.count >= 500 ? 'passed' : 'not been reached'}` +
  (ours.length ? `, and so ${ours.length > 1 ? 'have' : 'has'} our ${ours.join(' and ')} marker${ours.length > 1 ? 's' : ''}.` : '.');
// h: the level of the small heading, so each page's outline stays in order (h4 on the main page, h3 on the petition page).
const bar = h => `<div class="pet-ms">
          <h${h} class="pet-h">How far it has come</h${h}>
          <div class="pet-track" style="--p:${+(P.count / SCALE).toFixed(3)}" role="img" aria-label="${esc(barLabel)}">
            <i class="pet-fill"></i>${MILESTONES.filter(v => v < SCALE).map((v, i) => `<i class="pet-tick${i ? '' : ' official'}" style="${at(v)}"></i>`).join('')}
          </div>
          <div class="pet-ticks" aria-hidden="true">${MILESTONES.map((v, i) => `<span${i ? '' : ' class="off-k"'} style="${at(v)}">${written(v)}</span>`).join('')}</div>
          <p class="pet-legend">The ochre line is the Assembly's rule: from 500 signatures a petition also goes to a committee.${sup('S47', 'S48')} The other markers are ours, not Assembly thresholds.</p>
        </div>`;
const count = `<p class="pet-count"><b>${n}</b><span>signatures when we last looked, on ${esc(P.read)}${sup('S43')}</span></p>`;
const lead = h => `<p class="pet-k">Legislative Assembly e-petition, for ACT residents${sup('S43')}</p>
        <h${h} class="pet-title">Fair Funding for Every School. Support for Every Child: No Cuts Before Adequate Support Is in Place</h${h}>
        <p data-petition-open>Open until 28 January 2027. Sponsored by Elizabeth Lee MLA, backed by Thomas Emerson MLA and Rebecca Vassarotti MLA.${sup('S43', 'S44')}</p>
        <p data-petition-closed hidden>This petition closed to signatures on 28 January 2027.${sup('S43')}</p>
        ${count}`;

// ---------- The summary on the main page ----------
updateIndex([
  block('petition-teaser', 'tools/build-petition.js from data/site-config.json', `    <article class="petition teaser">
      <div class="pet-main">
        ${lead(3)}
        <div class="pet-btns"><a class="btn" href="${PETITION}" rel="noopener" data-petition-open>Read and sign</a><a class="link-btn" href="petition.html">What it asks and what happens next</a></div>
      </div>
      ${bar(4)}
    </article>`),
  [/[\d,]+ signatures when read on [^<]*?\./, `${n} signatures when read on ${readShort}.`]
]);

// ---------- The petition page ----------
const CALENDAR_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/></svg>';
const asks = [
  'keep every public school at no less than its 2026 spending in 2027 and 2028, with more where needed',
  'refer the funding modelling to an Assembly committee or the Auditor-General for review, with findings published',
  'publish each school\'s staffing for 2025 to 2027, and the central support it gets',
  'refer the risk assessments behind the 2027 budget to a committee or the Auditor-General for independent review'];
const steps = [
  ['2027-01-15', '15 January 2027', 'Modelling due', 'The government\'s school funding modelling is due.', ['S19']],
  ['2027-01-28', '28 January 2027', 'Petition closes', 'Last day for ACT residents to sign.', ['S43']],
  ['', 'From 2 February 2027', 'Presented to the Assembly', 'The first sitting day after it closes. The request and the number of signatures are read out.', ['S28', 'S49']],
  ['', 'Within three months of tabling', 'Minister replies', 'In writing, and published.', ['S47', 'S48']],
  ['', 'After the reply', 'Committee decides', 'Whether to inquire, within 28 days of the reply.', ['S47', 'S48']]];
const cited = ['S19', 'S28', 'S43', 'S44', 'S47', 'S48', 'S49'];
const items = sourceItems();
const missing = cited.filter(i => !items[i]);
if (missing.length) fail('Sources cited but not in site/index.html: ' + missing.join(', '));

const main = `<main id="main" class="pet-page">
<section class="act" aria-labelledby="pet-h">
  <div class="wrap">
    <div class="section-head">
      <h1 id="pet-h">The Assembly petition</h1>
      <p class="lead"><span data-petition-open>ACT residents can sign until 28 January 2027.</span> Here is what it asks for, how far it has come and what happens after it closes.</p>
    </div>
    <article class="petition">
      <div class="pet-main">
        ${lead(2)}
        <div class="pet-btns"><a class="btn" href="${PETITION}" rel="noopener" data-petition-open>Read and sign</a><button class="link-btn" type="button" id="sharePet" data-petition-open>Share the petition</button></div>
      </div>
      <div class="pet-asks">
        <h3 class="pet-h">It asks the ACT Government to</h3>
        <ul>
          ${asks.map(a => `<li>${a}${sup('S43')}</li>`).join('\n          ')}
        </ul>
      </div>
      <div class="pet-path">
        ${bar(3)}
        <div class="pet-next-wrap">
          <h3 class="pet-h">What happens next</h3>
          <ol class="pet-next">
            ${steps.map(([d, when, h, t, ids]) => `<li${d ? ` data-date="${d}"` : ''}><span class="when">${when}</span><strong>${h}</strong><p>${t}${sup(...ids)}</p></li>`).join('\n            ')}
          </ol>
          <p class="pet-cal" data-petition-open><a class="link-btn" href="key-dates.ics" download>${CALENDAR_ICON}Add the dates to your calendar</a></p>
        </div>
      </div>
    </article>
    <p class="pet-more"><a href="index.html#act">Other ways to help: email your MLAs, share your school's card, take a motion to your P&amp;C</a></p>
  </div>
</section>
<section class="band" id="page-sources" aria-labelledby="psH">
  <div class="wrap">
    <h2 id="psH" class="vh">Sources for this page</h2>
    <details class="stu-more" id="srcBox">
      <summary>Sources</summary>
      <ol class="sources page-src">
        ${cited.map(i => `<li id="${i}">${items[i]}</li>`).join('\n        ')}
      </ol>
      <p class="small">The full list, with notes, is in <a href="index.html#sources">Sources and method</a> on the main page.</p>
    </details>
  </div>
</section>
</main>`;

// The pop-up shows the link to copy by hand if the browser blocks copying.
const scripts = `
<div class="toast" id="toast" role="status"></div>
<dialog class="share-dlg" id="shareDlg" aria-labelledby="shareDlgH">
  <h2 class="h4" id="shareDlgH">Copy this link</h2>
  <p class="small">Your browser didn't let us copy automatically. Select the text and copy it.</p>
  <textarea id="shareText" rows="4" readonly></textarea>
  <form method="dialog"><button type="submit" class="btn">Done</button></form>
</dialog>
<script src="common.js"></script>
<script src="petition.js"></script>
<script>BOS.openBoxesForLinks()</script>`;

const html = page({
  title: 'The Assembly petition', file: 'petition.html', main, scripts, note: 'tools/build-petition.js from data/site-config.json',
  description: 'The ACT Legislative Assembly e-petition on 2027 public school funding: what it asks for, how many people have signed and what happens after it closes.'
});
fs.writeFileSync(path.join(ROOT, 'site/petition.html'), html);

// ---------- The calendar file ----------
// All-day events for the dates that are fixed. Census day and the minister's reply aren't, so they are left out.
// The format (RFC 5545) wants CRLF line endings, commas and semicolons escaped, and lines of 75 bytes at most.
const events = [
  ['modelling', '20270115', '20270116', 'ACT school funding modelling due', 'The Assembly has ordered the ACT Government to release the modelling and advice behind the 2027 public school budgets by today.', config.siteUrl + 'petition.html'],
  ['petition-closes', '20270128', '20270129', 'Last day to sign the school funding petition', 'The Legislative Assembly e-petition on 2027 public school funding closes today. ACT residents can sign.', PETITION],
  ['assembly-sits', '20270202', '20270203', 'ACT Legislative Assembly sits', 'The first sitting day after the school funding petition closes, so the first day it can be presented.', 'https://www.parliament.act.gov.au/parliamentary-business/calendar']
];
const text = s => s.replace(/([\\,;])/g, '\\$1');
const fold = line => line.match(/.{1,73}/g).join('\r\n '); // the text is plain ASCII, so characters are bytes
const stamp = new Date(`${P.read} UTC`).toISOString().slice(0, 10).replace(/-/g, '') + 'T000000Z';
const calendar = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${config.siteName}//Key dates//EN`, 'CALSCALE:GREGORIAN',
  ...events.flatMap(([id, from, to, title, about, link]) => ['BEGIN:VEVENT', `UID:${id}-2027@back-our-schools-cbr`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${from}`, `DTEND;VALUE=DATE:${to}`, `SUMMARY:${text(title)}`, `DESCRIPTION:${text(about + ' ' + link)}`, `URL:${link}`, 'TRANSP:TRANSPARENT', 'END:VEVENT']),
  'END:VCALENDAR'];
fs.writeFileSync(path.join(ROOT, 'site/key-dates.ics'), calendar.map(fold).join('\r\n') + '\r\n');
console.log(`wrote site/petition.html, site/key-dates.ics and the summary in site/index.html: ${n} signatures, read ${P.read}`);
