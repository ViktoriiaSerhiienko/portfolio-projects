(function () {
  var sec = document.querySelector('.section_home-why'), c = sec && sec.querySelector('.why_light'), root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)');
  if (!c) return;
  Optics.ready.then(function () {
    if (!root.dataset.optics) return;
    /* the night light of the identity: a blue field, the red plate entering from the upper right */
    var o = Object.assign(Optics.opts(c), { t: 1, n: 1, l: .3, y: .55, d: 0, s: 0, v: .5, x: -2.45 }), s = 0, raf = 0, last = 0, aim = [0, 0], cur = [0, 0], t0 = 0;
    function paint() {
      var W = sec.clientWidth, H = sec.clientHeight, wide = W >= 992, rad = wide ? Math.min(W * .3, 460) : W * .6, k = 1 - Math.exp(-t0 / 1.2);
      /* the cover's light, turned: its crisp rim faces up and left into the block, the body dissolves into the corner */
      var fx = wide ? W - rad * .2 : W - rad * .05, fy = wide ? H - rad * .15 : H - rad * .1;
      o.f = [(fx + cur[0] * W * .16 + Math.sin(s * .23) * 16) / W, (fy + cur[1] * innerHeight * .16 + Math.cos(s * .19) * 14) / H];
      o.z = rad / Math.min(W, H); o.b = .85 + .5 * (1 - k) + Math.sin(s * .3) * .08; o.a = .4 + cur[0] * .35 + Math.sin(s * .13) * .12; o.x = -2.45 + cur[1] * .3 + Math.sin(s * .17) * .14;
      Optics.draw(c, o, 1.25);
    }
    function tick(q) {
      raf = requestAnimationFrame(tick); if (q - last < 40) return; var d = Math.min(q - last, 80) / 1000; last = q;
      if (still.matches || root.dataset.motion === 'off') { if (still.matches && t0 < 9) { t0 = 9; paint(); } return; }
      s += d; t0 += d; cur[0] += (aim[0] - cur[0]) * .0856; cur[1] += (aim[1] - cur[1]) * .0856; paint();
    }
    sec.addEventListener('pointerleave', function () { aim = [0, 0]; });
    sec.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') aim = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; });
    new ResizeObserver(paint).observe(sec);
    new IntersectionObserver(function (e) { cancelAnimationFrame(raf); if (e[e.length - 1].isIntersecting) raf = requestAnimationFrame(tick); }).observe(sec);
  });
})();
