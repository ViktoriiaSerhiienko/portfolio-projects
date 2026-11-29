/* sticky header: the announcement scrolls away, the bar stays, lower and on blurred glass */
(function () {
  var h = document.querySelector('.navbar_component'), b = h.querySelector('.navbar_banner'), on = null;
  function upd() { var v = scrollY > b.offsetHeight; if (v !== on) { on = v; h.classList.toggle('is-stuck', v); } }
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();
(function () {
  var sec = document.querySelector('.section_home-hero'), bg = sec.querySelector('.home-hero_background'), c = bg.querySelector('.home-hero_optic'), q = function (s) { return sec.querySelector(s); };
  var ax = {}; [].forEach.call(bg.querySelectorAll('[data-axis]'), function (e) { ax[e.dataset.axis] = e; });
  var o = Optics.opts(c), base = [.5, .5], still = matchMedia('(prefers-reduced-motion:reduce)'), vis = true, raf = 0, size = .5, calm = 1, last = 0, clock = 0, aim = [0, 0], cur = [0, 0];
  window.heroLight = function (v) { clock = v; last = 0; };
  sec.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') aim = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; });
  function top(e) { var y = 0; while (e && e !== sec) { y += e.offsetTop; e = e.offsetParent; } return y; }
  function layout() {
    var W = sec.clientWidth, H = sec.clientHeight, g = [].filter.call(bg.querySelectorAll('.home-hero_background-grid i'), function (i) { return i.offsetWidth; });
    if (!g.length) return;
    var gr = g[0].parentNode, x = g.map(function (i) { return gr.offsetLeft + i.offsetLeft; }), R = gr.offsetLeft + gr.offsetWidth, n = g.length;
    var p = q('.home-hero_product'), nav = document.querySelector('.navbar_wrapper'), T = gr.offsetTop, bar = q('.home-hero_animation-bar');
    var B = top(p) + p.offsetHeight + (n < 12 ? 14 : 14), k = n === 12 ? 6 : n === 8 ? 4 : 2, L = x[k], col = (R - x[0]) / n, m = Math.min(W, H);
    o.w = null; // light only, no fluted glass
    /* the whole plate is in view: its top rim under the navigation, its right rim beside the product */
    var pr = p.getBoundingClientRect().right - sec.getBoundingClientRect().left, rad = n === 12 && W >= 1200 ? Math.min(H * .56, W * .41) : W * (n === 4 ? .98 : .6);
    var edge = n === 12 && W >= 1200 ? Math.min(W + 34, pr + W * .19) : W * (n === 4 ? 1.12 : 1.06);
    size = rad / m; o.y = 1; calm = n === 4 ? .5 : 1;
    base = [(edge - rad * 1.12) / W, (T + (n === 12 ? -62 : n === 8 ? -34 : -20) + rad * 1.02) / H]; o.f = base.slice();
    /* the copy keeps a clear field: one long 45 degree cut passes outside every text line */
    var d = 0, o0 = sec.getBoundingClientRect();
    [].forEach.call(sec.querySelectorAll('.home-hero_heading-line,.home-hero_description,.button-group'), function (e) { if (n === 12 && W >= 1200 && !e.classList.contains('home-hero_heading-line')) return; [].forEach.call(e.getClientRects(), function (q) { d = Math.max(d, q.right - o0.left + q.bottom - o0.top); }); });
    d += n === 4 ? 10 : 48; o.m = [d, n === 4 ? 420 : 460, n === 4 ? .44 : .58];
    function put(e, l, t) { if (l != null) e.style.left = l + 'px'; if (t != null) e.style.top = t + 'px'; }
    var C = n === 12 ? (W >= 1360 ? x[1] : x[0]) : x[0];
    apply(); if (document.documentElement.dataset.optics) Optics.draw(c, o, 1.5);
  }
  /* the light follows the story: signal, outline, claim, match, evidence
     b softness, s extra blur, z size, x/y shift, d how muted the red is, r spread of the halo */
  var ACTS = [
    { b: 2.4, s: .30, z: .93, x: .012, y: -.01, d: .36, r: 1.15 },
    { b: 1.6, s: .15, z: .96, x: .006, y: 0, d: .30, r: 1.1 },
    { b: 1, s: .06, z: 1, x: -.008, y: .008, d: .25, r: 1 },
    { b: .6, s: .02, z: 1.03, x: -.026, y: .02, d: .2, r: .95 },
    { b: .16, s: 0, z: 1, x: -.004, y: .006, d: .2, r: .85 }];
  var now = null, END = 14600;
  function act() { if (still.matches) return 4; var t = window.hero ? hero.time() : 0; return t >= END ? 0 : t >= 9500 ? 4 : t >= 7000 ? 3 : t >= 4500 ? 2 : t >= 2000 ? 1 : 0; }
  function follow(dt) { var to = ACTS[act()], e = 1 - Math.exp(-dt / .85), moving = false; if (!now) { now = Object.assign({}, to); return true; } for (var k in to) { var g = to[k] - now[k]; if (Math.abs(g) > .0008) moving = true; now[k] += g * e; } return moving; }
  function apply() {
    if (!now) follow(0); var s = clock;
    o.f = [base[0] + now.x * calm + cur[0] * .035 + Math.sin(s * .34) * .012, base[1] + now.y * calm + cur[1] * .03 + Math.cos(s * .27) * .01];
    o.z = size * now.z; o.a = Math.sin(s * .24) * .13; o.b = now.b * (1 + Math.sin(s * .42) * .1); o.s = now.s; o.x = -.5 + Math.sin(s * .19) * .18; o.d = now.d; o.y = now.r;
  }
  function off() { var m = c.closest('[data-motion]'); return still.matches || document.hidden || !vis || (m && m.dataset.motion === 'off'); }
  function tick(t) {
    raf = requestAnimationFrame(tick); if (t - last < 32) return;
    var d = Math.min(t - last, 60) / 1000, idle = off(); last = t; if (document.hidden) return;
    /* paused: no drift, but a stage the visitor picks still brings its own light */
    if (!idle) { clock += d; cur[0] += (aim[0] - cur[0]) * .045; cur[1] += (aim[1] - cur[1]) * .045; }
    var moving = follow(still.matches ? 9 : d); if (idle && !moving) return;
    apply(); Optics.draw(c, o, 1.5);
  }
  layout(); new ResizeObserver(layout).observe(sec); if (document.fonts) document.fonts.ready.then(layout);
  Optics.ready.then(function () {
    if (!document.documentElement.dataset.optics) return; layout();
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(tick); }).observe(sec);
  });
})();
