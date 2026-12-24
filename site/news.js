// The filter buttons on the news page. The page lists every story without this script; it only adds the buttons.
// Two groups (type of story, access). A story shows when it matches the pressed button in each group.
{
  const box = document.getElementById('newsFilters'), count = document.getElementById('newsCount'), none = document.getElementById('newsNone');
  const stories = [...document.querySelectorAll('.news-list li')], months = document.querySelectorAll('.news-month');
  const buttons = box.querySelectorAll('.filter');
  const chosen = { kind: '', access: '' }; // '' is "All types" and "Any access"

  box.addEventListener('click', e => {
    const button = e.target.closest('.filter');
    if (!button) return;
    chosen[button.dataset.group] = button.dataset.value;

    const matches = li => (!chosen.kind || li.dataset.kind === chosen.kind) && (!chosen.access || li.dataset.access === chosen.access);
    stories.forEach(li => (li.hidden = !matches(li)));
    months.forEach(m => (m.hidden = !m.querySelector('li:not([hidden])')));
    buttons.forEach(b => b.setAttribute('aria-pressed', String(chosen[b.dataset.group] === b.dataset.value)));
    const shown = stories.filter(li => !li.hidden).length;
    count.textContent = `Showing ${shown} of ${stories.length} stories`;
    none.hidden = shown > 0;
  });
  box.hidden = false;
}
