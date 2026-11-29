/* Mobile: show the compact header Demo button only after the hero CTA has scrolled out of view. */
(function () {
  var nav = document.querySelector('.navbar_component');
  var cta = document.querySelector('.section_home-hero .button');
  if (!nav || !cta || !('IntersectionObserver' in window)) { if (nav) nav.classList.add('is-cta-on'); return; }
  new IntersectionObserver(function (entries) {
    var e = entries[0];
    nav.classList.toggle('is-cta-on', !e.isIntersecting && e.boundingClientRect.top < 0);
  }, { threshold: 0 }).observe(cta);
})();
