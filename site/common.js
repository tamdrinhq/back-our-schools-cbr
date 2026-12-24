// Shared by every script on the site and by the page generators in tools/, so a figure is worked out and written the same
// way everywhere: the school card, the school pages, the image cards and the funding page.
// In the browser this file adds one global, BOS, and loads before the other scripts. In Node: require('../site/common.js').
const BOS = (() => {
  // ---------- Formatting ----------
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Amounts drop their sign, because the words around them say "less" or "more". signedMill() and pct() keep it, as a true minus sign.
  const sign = n => (n < 0 ? '−' : '+');
  const money = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-AU');      // $10,636
  const mill = n => '$' + (Math.abs(n) / 1e6).toFixed(2) + 'm';                  // $7.96m
  const signedMill = n => sign(n) + mill(n);                                     // −$1.23m
  const pct = p => sign(p) + Math.abs(p).toFixed(1) + '%';                       // −13.4%
  const gapPct = p => Math.abs(p).toFixed(1) + '%';                              // 19.6%, followed by "below" or "above"
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); // 1st, 12th, 23rd
  const shortName = n => n.replace(' District', '').replace(' Primary School', ' Primary').replace(' High School', ' High').replace(' School', '');

  // ---------- Schools ----------
  const isSpecialist = s => /specialist/i.test(s.type);

  // A school's 2027 budget per student beside the national standard's base amount (SRS, the Schooling Resource Standard).
  // Base amounts only, before loadings. Preschool children aren't counted, because the standard doesn't cover preschool.
  // Wording rule: say the school's BUDGET is below or above the base amount, never that its students are funded below the
  // standard. The ACT funds its system as a whole above it. Method: data/METHODOLOGY.md.
  function againstStandard(s, amounts) {
    const { preschool, primary, secondary } = s.census;
    const students = primary + secondary, budget = s.budgets['2027'].total;
    const base = primary * amounts.primary + secondary * amounts.secondary;
    const who = primary && secondary ? 'K–10 student'
      : primary ? (/P–2/.test(s.type) ? 'K–2 student' : 'K–6 student')
        : /11–12/.test(s.type) ? 'Year 11–12 student' : 'Year 7–10 student';
    return { preschool, primary, secondary, students, who, budget, base, perStudent: budget / students, basePerStudent: base / students, percent: (budget / base - 1) * 100 };
  }

  // The site's mark in one colour: solid for a school with less funding, outline for more. Used in the row under the
  // headline and on the site-wide image card.
  const SCHOOL_SOLID = '<svg viewBox="0 0 30 30"><path fill-rule="evenodd" d="M14.2 2h1.6v8.2L23 14.5V16h5.5v12h-27V16H7v-1.5l7.2-4.3zM3.8 19h3v3.5h-3zM8 19h2.7v3.5H8zM19.3 19H22v3.5h-2.7zM23.2 19h3v3.5h-3zM15.8 2.5H23v5h-7.2z"/></svg>';
  const SCHOOL_OUTLINE = '<svg viewBox="0 0 30 30"><path d="M15 3v8M15 3.5h7V8h-7M7.5 16v-1l7.5-4.5 7.5 4.5v1M2.5 17h25v10h-25zM13 27v-5.5h4V27"/></svg>';

  // ---------- Browser only: dates, messages, copying and sharing ----------
  // Today as a Canberra calendar date (UTC midnight), whatever the visitor's own time zone.
  function canberraToday() {
    try {
      const parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
      return Date.UTC(+p.year, +p.month - 1, +p.day);
    } catch (e) { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }
  }
  // Runs render(today) now, at Canberra midnight if the page stays open, and when a phone brings the tab back.
  function eachCanberraDay(render) {
    let shown = null;
    const tick = () => { const today = canberraToday(); if (today !== shown) { shown = today; render(today); } };
    tick();
    setInterval(tick, 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  }

  let toastTimer;
  function toast(message) {
    const t = document.getElementById('toast');
    t.textContent = message; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  const isWeb = () => /^https?:$/.test(location.protocol); // false when the page is a file opened from disk

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((ok, fail) => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      // Inside an open pop-up if there is one: the rest of the page can't take focus while a pop-up is open.
      (document.querySelector('dialog[open]') || document.body).appendChild(ta); ta.select();
      let done = false; try { done = document.execCommand('copy'); } catch (e) {}
      ta.remove(); done ? ok() : fail(new Error('copy blocked'));
    });
  }
  // Copies the text and says so. If the browser blocks copying, shows the text selected, to copy by hand.
  function copyOrShow(text, message) {
    return copyText(text).then(() => toast(message), () => {
      const d = document.getElementById('shareDlg'), ta = document.getElementById('shareText');
      ta.value = text;
      if (d && d.showModal) { d.showModal(); ta.focus(); ta.select(); } else window.prompt('Copy this:', text);
    });
  }
  // The phone's share sheet on the live site; otherwise the words and link are copied.
  async function share(data, message) {
    if (isWeb() && navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; } // the visitor closed the share sheet
    }
    await copyOrShow(data.text + ' ' + data.url, message);
  }

  // Source lists and tables are folded away. A link that points inside a closed box opens the box, and any box around it, first.
  function openBoxAround(id) {
    const target = id && document.getElementById(id);
    if (!target) return null;
    const own = target.matches('section') && target.querySelector('details[data-main]'); // a section whose content is one box
    for (let box = own || target.closest('details'); box; box = box.parentElement.closest('details')) box.open = true;
    return target;
  }
  function openBoxesForLinks() {
    const go = () => { const t = openBoxAround(location.hash.slice(1)); if (t) t.scrollIntoView(); };
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a) openBoxAround(a.getAttribute('href').slice(1)); // before the browser scrolls, so it lands in the right place
    });
    addEventListener('hashchange', go);
    requestAnimationFrame(go); // arriving from another page
  }

  return { esc, sign, money, mill, signedMill, pct, gapPct, ord, shortName, isSpecialist, againstStandard, SCHOOL_SOLID, SCHOOL_OUTLINE,
    eachCanberraDay, toast, isWeb, copyText, copyOrShow, share, openBoxAround, openBoxesForLinks };
})();
if (typeof module !== 'undefined') module.exports = BOS;
