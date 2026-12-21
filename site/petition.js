// The petition's dates and sharing, for the main page and the petition page.
// Dates are counted in Canberra calendar days, whatever the visitor's time zone, and worked out fresh in the browser:
// on every page load, at Canberra midnight if the page stays open, and when a phone brings the tab back.
// app.js uses window.canberraToday for the census countdown, so this file loads first.
{
  const PETITION_URL = 'https://epetitions.parliament.act.gov.au/details/e-pet-112-26';
  const CLOSES = Date.UTC(2027, 0, 28); // the petition takes signatures up to and including this day

  window.canberraToday = () => {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date()).map(x => [x.type, x.value]));
      return Date.UTC(+p.year, +p.month - 1, +p.day);
    } catch (e) { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }
  };

  let shown = null;
  function render() {
    const today = window.canberraToday();
    if (today === shown) return;
    shown = today;
    const closed = today > CLOSES;
    document.querySelectorAll('[data-petition-open]').forEach(e => (e.hidden = closed));
    document.querySelectorAll('[data-petition-closed]').forEach(e => (e.hidden = !closed));
    // "What happens next": a dated step is done once its day has passed (Canberra date); the first step not done is marked.
    const steps = [...document.querySelectorAll('.pet-next li')];
    steps.forEach(li => {
      const [y, m, d] = (li.dataset.date || '').split('-').map(Number);
      li.classList.toggle('done', !!y && today > Date.UTC(y, m - 1, d));
      li.classList.remove('now');
    });
    const upNext = steps.find(li => !li.classList.contains('done'));
    if (upNext) upNext.classList.add('now');
  }
  render();
  setInterval(render, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

  // "Share the petition": the phone's share sheet on the live site; otherwise copy the link, and if the browser
  // blocks copying (for example a file opened from disk), show the link to copy by hand.
  const btn = document.getElementById('sharePet');
  if (btn) btn.onclick = async () => {
    const isWeb = /^https?:$/.test(location.protocol);
    const data = { title: 'ACT e-petition on 2027 school budgets', text: 'ACT residents can sign this Assembly petition about 2027 public school budgets (closes 28 January 2027):', url: PETITION_URL };
    if (navigator.share && isWeb && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const full = data.text + ' ' + PETITION_URL;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(full);
      else {
        const ta = document.createElement('textarea');
        ta.value = full; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        const done = document.execCommand('copy'); ta.remove();
        if (!done) throw new Error('copy blocked');
      }
      const t = document.getElementById('toast');
      t.textContent = 'Petition link copied'; t.classList.add('show');
      clearTimeout(btn.t); btn.t = setTimeout(() => t.classList.remove('show'), 2600);
    } catch (e) {
      const d = document.getElementById('shareDlg'), ta = document.getElementById('shareText');
      ta.value = full;
      if (d && d.showModal) { d.showModal(); ta.focus(); ta.select(); } else window.prompt('Copy this link:', full);
    }
  };
}
