(function () {
  var row = document.querySelector('.three');
  if (!row) return;
  var b = document.querySelectorAll('.three_nav button');
  var calm = matchMedia('(prefers-reduced-motion:reduce)');
  var items = [].slice.call(row.children), phone = matchMedia('(max-width:599px)');
  // on phones one testimonial shows at a time and the row takes its height
  function fit() {
    if (!phone.matches) { row.style.height = ''; return; }
    var i = Math.round(row.scrollLeft / row.clientWidth);
    row.style.height = items[Math.min(i, items.length - 1)].offsetHeight + 'px';
  }
  function state() {
    fit();
    b[0].disabled = row.scrollLeft < 4;
    b[1].disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4;
  }
  // one screen of testimonials per click; swipe and arrow keys scroll natively
  function go(d) { row.scrollBy({ left: d * row.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' }); }
  b[0].addEventListener('click', function () { go(-1); });
  b[1].addEventListener('click', function () { go(1); });
  row.addEventListener('scroll', state, { passive: true });
  addEventListener('resize', state);
  state();
  if (document.fonts) document.fonts.ready.then(state);
})();
