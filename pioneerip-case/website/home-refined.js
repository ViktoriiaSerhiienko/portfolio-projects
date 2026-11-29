(function () {
  /* Yulia's card: the night version of the brand light, cropped in the upper right */
  var card = document.querySelector('.faq_contact.is-note'); if (!card || !window.Optics) return;
  var c = document.createElement('canvas'); c.className = 'faq_night'; c.setAttribute('aria-hidden', 'true'); c.dataset.optic = '{}'; card.insertBefore(c, card.firstChild);
  Optics.ready.then(function () {
    if (!document.documentElement.dataset.optics) return;
    var o = Object.assign(Optics.opts(c), { t: 1, n: 1, l: 0, y: .5, d: 0, s: .1, v: 1, x: 2.3, a: 2.4, b: 1.5 });
    function paint() { var W = c.clientWidth, H = c.clientHeight; if (!W) return; var rad = Math.min(W * .42, 150); o.f = [(W + rad * .2) / W, (-rad * .15) / H]; o.z = rad / Math.min(W, H); Optics.draw(c, o, 2); }
    new ResizeObserver(paint).observe(card); paint();
  });
})();
