(function () {
  var $ = function (s) { return document.querySelector(s); }, still = matchMedia('(prefers-reduced-motion:reduce)'), root = document.documentElement;
  var form = $('.cta_form');
  function scene(host, api) {
    var now = null, s = 0, raf = 0, last = 0, vis = false;
    function follow(e) { var to = api.target(), mv = false; if (!now) { now = Object.assign({}, to); return true; } for (var k in to) { var g = to[k] - now[k]; if (Math.abs(g) > .0006) mv = true; now[k] += g * e; } return mv; }
    function tick(t) {
      raf = requestAnimationFrame(tick); if (t - last < 32) return; var d = Math.min(t - last, 80) / 1000; last = t;
      var idle = still.matches || root.dataset.motion === 'off'; if (!idle) s += d;
      var mv = follow(still.matches ? 1 : 1 - Math.exp(-d / .42)); if (idle && !mv) return; api.paint(now, s);
    }
    new ResizeObserver(function () { if (!now) follow(1); else { var to = api.target(); (api.geo || []).forEach(function (k) { now[k] = to[k]; }); } api.paint(now, s); }).observe(host);
    new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(tick); }).observe(host);
  }

  Optics.ready.then(function () {
    if (!root.dataset.optics) return;
    /* ---- cta and footer: one light over both. Each answered field brings it closer to focus ---- */
    var stage = $('.end_scene'), bg = stage.querySelector('.end_optic'), box = $('.cta_light'), co = Optics.opts(bg), inputs = [].slice.call(form.querySelectorAll('input'));
    /* same light, same glass, same motion as the identity cover */
    Object.assign(co, { t: 0, n: 0, y: .9, i: 0, d: .12, s: 0, x: -.671, v: .82, cu: 0 });
    var aim = [0, 0], cur = [0, 0];
    stage.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') aim = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; });
    scene(stage, {
      geo: ['l', 't', 'w', 'h'],
      target: function () {
        var a = box.getBoundingClientRect(), b = stage.getBoundingClientRect(), n = inputs.filter(function (i) { return i.value.trim() && i.checkValidity(); }).length;
        return { l: a.left - b.left, t: a.top - b.top, w: a.width, h: a.height, k: n / 3 };
      },
      paint: function (n, s) {
        var W = stage.clientWidth, H = stage.clientHeight, full = n.w > W * .9, live = innerWidth >= 992;
        if (!still.matches && root.dataset.motion !== 'off') { cur[0] += (aim[0] - cur[0]) * .078; cur[1] += (aim[1] - cur[1]) * .078; }
        var rad = full ? n.w * .5 : n.w * .58, cut = n.w * .1333;
        co.w = null;
        co.f = [(n.l + n.w * (full ? .62 : .66) + (live ? cur[0] * W * .1 : 0) + Math.sin(s * .23) * W * .018) / W, (n.t + (full ? rad * .6 : n.h * .3) + (live ? cur[1] * innerHeight * .1 : 0) + Math.cos(s * .19) * 18) / H];
        co.z = rad / Math.min(W, H); co.b = (.85 - .3 * (1 - Math.exp(-s / .9)) + Math.sin(s * .3) * .08) * (1 - .45 * n.k); co.a = Math.sin(s * .13) * .14;
        Optics.draw(bg, co, 1.5);
      }
    });
  });
})();
