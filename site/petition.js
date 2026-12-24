// The petition's dates and its share button, for every page that mentions the petition. Needs common.js.
// Dates are Canberra calendar days, worked out in the visitor's browser, so nothing needs editing when the petition closes.
{
  const CLOSES = Date.UTC(2027, 0, 28); // it takes signatures up to and including this day
  const day = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };

  BOS.eachCanberraDay(today => {
    const closed = today > CLOSES;
    document.querySelectorAll('[data-petition-open]').forEach(e => (e.hidden = closed));
    document.querySelectorAll('[data-petition-closed]').forEach(e => (e.hidden = !closed));

    // "What happens next": a dated step is done once its day has passed, and the first step not done is marked as next.
    const steps = [...document.querySelectorAll('.pet-next li')];
    steps.forEach(li => li.classList.toggle('done', !!li.dataset.date && today > day(li.dataset.date)));
    const next = steps.find(li => !li.classList.contains('done'));
    steps.forEach(li => li.classList.toggle('now', li === next));
  });

  const button = document.getElementById('sharePet');
  if (button) button.onclick = () => BOS.share({
    title: 'ACT e-petition on 2027 school budgets', url: 'https://epetitions.parliament.act.gov.au/details/e-pet-112-26',
    text: 'ACT residents can sign this Assembly petition about 2027 public school budgets (closes 28 January 2027):'
  }, 'Petition link copied');
}
