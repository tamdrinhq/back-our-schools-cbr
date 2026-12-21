// News page filters. The page lists every story without this script; here we only add the filter buttons.
// Two groups of buttons (type, access). A story shows when it matches the pressed button in each group.
(function () {
  var box = document.getElementById('newsFilters');
  if (!box) return;
  var items = [].slice.call(document.querySelectorAll('.news-list li'));
  var months = [].slice.call(document.querySelectorAll('.news-month'));
  var count = document.getElementById('newsCount'), none = document.getElementById('newsNone');
  var state = { kind: '', access: '' };
  function apply() {
    var shown = 0;
    items.forEach(function (li) {
      var ok = (!state.kind || li.dataset.kind === state.kind) && (!state.access || li.dataset.access === state.access);
      li.hidden = !ok;
      if (ok) shown++;
    });
    months.forEach(function (m) { m.hidden = !m.querySelector('li:not([hidden])'); });
    count.textContent = 'Showing ' + shown + ' of ' + items.length + ' stories';
    none.hidden = shown !== 0;
    [].forEach.call(box.querySelectorAll('.chip'), function (b) {
      b.setAttribute('aria-pressed', String(state[b.dataset.group] === b.dataset.value));
    });
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    state[b.dataset.group] = b.dataset.value;
    apply();
  });
  box.hidden = false;
})();
