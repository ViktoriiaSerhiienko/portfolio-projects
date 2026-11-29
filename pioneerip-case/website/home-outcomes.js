(function () {
  var s = document.querySelector('.section_home-outcomes');
  if (!s) return;
  if (!('IntersectionObserver' in window)) { s.classList.add('is-in'); return; }
  var o = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { s.classList.add('is-in'); o.disconnect(); }
  }, { rootMargin: '0px 0px -30% 0px' });
  o.observe(s);
})();
