(function () {
  var root = document.querySelector('.vc'); if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('.vc_slide')), dots = [].slice.call(root.querySelectorAll('.vc_dots button')), cur = root.querySelector('.vc_count b'), live = root.querySelector('.vc_live'), i = 0;
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); s.inert = k !== i; });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    cur.textContent = String(i + 1).padStart(2, '0');
    live.textContent = 'Testimonial ' + (i + 1) + ' of ' + slides.length;
  }
  root.querySelector('[data-vc=prev]').addEventListener('click', function () { show(i - 1); });
  root.querySelector('[data-vc=next]').addEventListener('click', function () { show(i + 1); });
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
  root.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { show(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { show(i - 1); e.preventDefault(); } });
  var x0 = null; root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  show(0);
})();
