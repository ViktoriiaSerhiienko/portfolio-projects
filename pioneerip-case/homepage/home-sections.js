(function () {
  var $ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  // logos: the second set only exists to close the loop
  $('.home-logos_list').forEach(function (list) {
    var copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    $('img', copy).forEach(function (i) { i.alt = ''; });
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) list.parentNode.appendChild(copy);
    var box = list.closest('.home-logos_marquee');
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { box.classList.toggle('is-hidden', !e[0].isIntersecting); }).observe(box);
  });

  // A: tabs
  var tabs = $('.walk-a_tab'), panels = $('.walk-a_panel');
  function tab(i, focus) {
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
    tabs[0].closest('.walk-a_tabs').style.setProperty('--i', i);
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { tab(i); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); tab((n + tabs.length) % tabs.length, true);
    });
  });

  // below 992 the link sits under the stage
  var stage = $('.walk-a_stage')[0];
  if (stage && 'ResizeObserver' in window) new ResizeObserver(function () {
    tabs[0].closest('.walk-a_tabs').style.setProperty('--stage-h', stage.offsetHeight + parseFloat(getComputedStyle(stage).marginTop) + 'px');
  }).observe(stage);

  // B: list
  var items = $('.walk-b_item'), screens = $('.home-walkthrough_screen');
  items.forEach(function (item, i) {
    $('.walk-b_button', item)[0].addEventListener('click', function () {
      items.forEach(function (t, k) { t.classList.toggle('is-active', k === i); $('.walk-b_button', t)[0].setAttribute('aria-expanded', k === i); });
      screens.forEach(function (s) { s.classList.toggle('is-active', +s.dataset.i === i); });
    });
  });

  // interface: scope
  $('.ui_pick').forEach(function (box) {
    var out = box.parentNode.querySelector('[data-scope]');
    $('button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        $('button', box).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        out.textContent = 'Enter ' + b.dataset.hint;
      });
    });
  });
  // interface: threshold
  $('.ui_threshold input').forEach(function (r) {
    var root = r.closest('.ui_body');
    function set() {
      root.style.setProperty('--t', r.value);
      root.querySelector('output').textContent = r.value;
      $('[data-v]', root).forEach(function (e) { e.classList.toggle('is-low', +e.dataset.v < +r.value); });
    }
    r.addEventListener('input', set); set();
  });
  // interface: sorting
  $('.ui_table th button').forEach(function (b) {
    b.addEventListener('click', function () {
      var th = b.parentNode, tb = th.closest('table').tBodies[0], n = th.cellIndex, up = th.getAttribute('aria-sort') === 'descending';
      $('th', th.parentNode).forEach(function (x) { x.removeAttribute('aria-sort'); });
      th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
      $('tr', tb).sort(function (x, y) { var a = x.cells[n].textContent, c = y.cells[n].textContent, d = isNaN(a) ? a.localeCompare(c) : a - c; return up ? d : -d; }).forEach(function (r) { tb.appendChild(r); });
    });
  });
})();
