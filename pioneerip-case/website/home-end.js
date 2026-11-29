(function () {
  /* Final CTA background: a surface of points. A search front passes over it;
     the few points that answer light up and are joined, like matches found in a field of products. */
  var cv = document.querySelector('.cta_canvas');
  var g = cv && cv.getContext && cv.getContext('2d');
  if (g) {
    var host = cv.parentNode, mail = host.querySelector('.cta_mail'), form = host.querySelector('.cta_form');
    var calm = matchMedia('(prefers-reduced-motion:reduce)');
    var COLS = 120, ROWS = 34, W = 0, H = 0, R = 1, top = 0, base = 0, cx = 0, seen = false, raf = 0, clock = 6, last = 0;
    var px = 0, tx = 0, CYCLE = 9;
    // fixed points that will be found: column and row on the surface (0 to 1)
    var HITS = [[.18, .62], [.3, .36], [.4, .7], [.52, .44], [.64, .66]];
    function size() {
      var a = host.getBoundingClientRect(), m = mail.getBoundingClientRect(), f = form.getBoundingClientRect();
      var stacked = f.left - a.left < a.width * .3;
      W = a.width; H = a.height; R = Math.min(devicePixelRatio || 1, 1.75);
      cv.width = Math.round(W * R); cv.height = Math.round(H * R);
      top = m.bottom - a.top + (stacked ? 4 : 12);
      base = stacked ? f.top - a.top + 24 : H + 10;
      cx = stacked ? W * .5 : Math.max(f.left - a.left, W * .5) * .52;
    }
    function wave(u, v, t) {
      return Math.sin(u * 7.5 + t * .55 + v * 2.2) * .5 + Math.sin(u * 3.1 - t * .38 + v * 5) * .34 + Math.sin((u + v) * 12 + t * .8) * .1;
    }
    function at(u, v, t) {
      var d = .42 + v * v * .95 + v * .25;                    // perspective: near rows are wider apart
      var h = base - top, y = top + h * (.2 + .74 * Math.pow(v, 1.35)) - wave(u, v, t) * h * .13 * (.5 + v);
      return [cx + (u - .5) * W * 1.25 * d + px * (v - .3) * 26, y, d];
    }
    function draw(t) {
      g.setTransform(R, 0, 0, R, 0, 0);
      g.clearRect(0, 0, W, H);
      var k = (t % CYCLE) / CYCLE, front = k * 1.7 - .25;
      for (var r = 0; r < ROWS; r++) {
        var v = r / (ROWS - 1);
        for (var c = 0; c < COLS; c++) {
          var u = c / (COLS - 1), p = at(u, v, t);
          if (p[0] < -4 || p[0] > W + 4) continue;
          var crest = (wave(u, v, t) + 1) / 2, near = Math.exp(-Math.pow((u + v * .12 - front) * 13, 2));
          var fade = Math.min(1, (p[1] - top) / 46), edge = Math.min(1, u * 7, (1 - u) * 7);
          if (fade <= 0) continue;
          var a = (.3 + crest * crest * .75 + near * .5) * fade * edge * (.62 + v * .38);
          var s = (1.05 + v * 1.65) * (1 + near * .5);
          g.fillStyle = 'rgba(' + Math.round(232 + near * 23) + ',' + Math.round(28 + crest * 46 + near * 70) + ',' + Math.round(76 + crest * 40 + near * 60) + ',' + a.toFixed(3) + ')';
          g.beginPath(); g.arc(p[0], p[1], s * .8, 0, 6.3); g.fill();
        }
      }
      // answers: they appear as the front passes and fade before the next pass
      var lit = [];
      HITS.forEach(function (q) {
        var age = front - q[0] - q[1] * .12;
        var on = Math.max(0, Math.min(1, age * 9)) * Math.max(0, Math.min(1, (1.42 - front) * 8));
        if (on > 0) lit.push([at(q[0] * .62 + .19, q[1], t), on]);
      });
      for (var i = 1; i < lit.length; i++) {
        var A = lit[i - 1][0], B = lit[i][0], o = lit[i][1];
        g.strokeStyle = 'rgba(255,150,172,' + (.8 * o * lit[i - 1][1]).toFixed(3) + ')'; g.lineWidth = 1.25;
        g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(A[0] + (B[0] - A[0]) * o, A[1] + (B[1] - A[1]) * o); g.stroke();
      }
      lit.forEach(function (l) {
        var P = l[0], o = l[1];
        var glow = g.createRadialGradient(P[0], P[1], 0, P[0], P[1], 26);
        glow.addColorStop(0, 'rgba(255,60,105,' + (.6 * o).toFixed(3) + ')'); glow.addColorStop(1, 'rgba(255,60,105,0)');
        g.fillStyle = glow; g.beginPath(); g.arc(P[0], P[1], 26, 0, 6.3); g.fill();
        g.fillStyle = 'rgba(255,255,255,' + o.toFixed(3) + ')'; g.beginPath(); g.arc(P[0], P[1], 2 + 2.6 * o, 0, 6.3); g.fill();
      });
    }
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
      px += (tx - px) * Math.min(1, dt * 2.5);
      draw(clock); raf = requestAnimationFrame(frame);
    }
    function sync() {
      var run = seen && !calm.matches && !document.hidden;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (!run) draw(calm.matches ? 6.4 : clock);
    }
    function refit() { size(); draw(calm.matches ? 6.4 : clock); }
    host.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') tx = e.clientX / innerWidth * 2 - 1; });
    document.addEventListener('visibilitychange', sync);
    if (calm.addEventListener) calm.addEventListener('change', sync);
    if ('ResizeObserver' in window) new ResizeObserver(refit).observe(host); else addEventListener('resize', refit);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }).observe(host);
    window.ctaField = { at: function (t) { clock = t; draw(t); }, running: function () { return !!raf; } };
    refit();
  }
  // prototype: nothing is sent anywhere
  var form = document.querySelector('.cta_form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelector('.cta_status').textContent = 'Prototype only: this form is not connected and nothing was sent.';
  });
})();
