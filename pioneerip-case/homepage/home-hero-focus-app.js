/* PioneerIP home hero: looping product story. Web Animations API, no library.
   The stylesheet holds the finished state; animations only describe how it is reached and left. */
(function () {
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  /* ---------- menu ---------- */
  var panel = $('[data-nav=panel]'), opener = $('[data-nav=open]');
  opener.addEventListener('click', function () { panel.showModal(); hold('menu'); });
  $('[data-nav=close]').addEventListener('click', function () { panel.close(); });
  panel.addEventListener('click', function (e) { if (e.target === panel || e.target.closest('a')) panel.close(); });
  panel.addEventListener('close', function () { opener.focus(); release('menu'); });
  matchMedia('(min-width:1100px)').addEventListener('change', function (e) { if (e.matches && panel.open) panel.close(); });

  /* ---------- timeline ---------- */
  var H = '.home-hero_', STAGES = [0, 2000, 4500, 7000, 9500], STORY = 12000, HOLD = 2600, BACK = 1200, SPEED = 1.1, TOTAL = STORY + HOLD + BACK;
  var SETTLED = [1500, 4250, 6950, 8700, STORY]; /* the moment each stage reads as complete */
  var OUT = 'cubic-bezier(.22,1,.36,1)', INOUT = 'cubic-bezier(.65,0,.35,1)';
  var bar = $('[data-hero=bar]'), toggle = $('[data-hero=toggle]'), product = $('[data-hero=product]'), section = $('.section_home-hero');
  var steps = $$(H + 'step-button'), labels = $$(H + 'label'), fills = $$(H + 'step-fill');
  var narrowMq = matchMedia('(max-width:991px)'), reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
  var anims = [], seen = new Map(), reasons = {}, raf = 0, stopAt = null, timers = {}, ready = false, current = -1;
  var query = new URLSearchParams(location.search);

  if (!Element.prototype.animate) { bar.style.visibility = 'hidden'; return; }

  function add(t, k, at, dur, ease) {
    (typeof t === 'string' ? $$(t) : [].concat(t)).forEach(function (el) {
      if (!el) return;
      /* only the first animation of a property may fill backwards; later ones take over when they start */
      var used = seen.get(el) || seen.set(el, {}).get(el), again = false, names = {};
      k.forEach(function (f) { Object.keys(f).forEach(function (n) { if (n !== 'offset') names[n] = 1; }); });
      Object.keys(names).forEach(function (n) { if (used[n]) again = true; used[n] = 1; });
      var a = el.animate(k, { delay: at, duration: dur, endDelay: TOTAL - at - dur, easing: ease || OUT, fill: again ? 'forwards' : 'both' });
      a.playbackRate = SPEED; a.pause();
      if (a.persist) a.persist(); /* browsers drop finished fills that a newer one covers; the loop needs them all */ anims.push(a);
    });
  }
  var fade = function (a, b) { return [{ opacity: a }, { opacity: b }]; };
  var wipe = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }];
  var rise = function (y) { return [{ opacity: 0, transform: 'translateY(' + y + 'px)' }, { opacity: 1, transform: 'none' }]; };
  var unfold = [{ opacity: 0, transform: 'perspective(900px) translateY(-10px) rotateX(-52deg)', transformOrigin: '50% 0' }, { opacity: 1, transform: 'perspective(900px) translateY(0) rotateX(0deg)', transformOrigin: '50% 0' }];
  var glint = [{ transform: 'translateX(-110%)' }, { transform: 'translateX(320%)' }];
  var END = STORY + HOLD;

  function buildBar() {
    labels.forEach(function (l, i) {
      var s = STAGES[i], e = i < 4 ? STAGES[i + 1] : END;
      if (!i) add(l, fade(1, 1), 0, 10, 'linear'); else add(l, rise(6), s, 420);
      add(l, fade(1, 0), e - 180, 200, 'linear');
      add(fills[i], wipe, s, (i < 4 ? STAGES[i + 1] : STORY) - s, 'linear');
      add(fills[i], fade(1, 0), END + 100, 450, 'ease-in-out');
    });
    /* running text: heading, then description; the old pair leaves before the new one arrives */
    $$(H + 'stage').forEach(function (g, i) {
      var s = STAGES[i], e = i < 4 ? STAGES[i + 1] : END;
      [].forEach.call(g.children, function (el, n) {
        if (!i) add(el, fade(1, 1), 0, 10, 'linear'); else add(el, rise(14 - n * 4), s + n * 110, 620);
        add(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], e - 260 + n * 30, 230, 'ease-in');
        if (!i) add(el, rise(14 - n * 4), END + 20 + n * 110, 620);
      });
    });
    /* the first label is back before the cycle ends, so the seam is invisible */
    add(labels[0], rise(6), END + 20, 500);
  }

  /* full application, 992 px and up */
  function buildApp() {
    var rows = $$(H + 'result-list ' + H + 'match-row'), active = $(H + 'match-row.is-active'), list = $(H + 'result-list');
    var e1 = $(H + 'chart-row.is-e1'), card = $(H + 'claim-card');
    /* 01 */
    add(H + 'patent-focus', [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 350, 2350, 'ease-in-out');
    add(H + 'patent', [{ transform: 'none' }, { transform: 'scale(1.012)', offset: .3 }, { transform: 'scale(1.012)', offset: .7 }, { transform: 'none' }], 350, 2350, 'ease-in-out');
    /* 02 */
    add(list, [{ visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 1 }], 0, 4950, 'linear');
    add(list, [{ visibility: 'visible' }, { visibility: 'hidden' }], 4950, 10, 'linear');
    /* the patent's own elements fill the first stage, as in the compact scene */
    add(H + 'claims-text', fade(1, 1), 0, 10, 'linear'); add(H + 'claims-text', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], 1850, 300, 'ease-in'); add(H + 'claims-text', rise(8), END + 700, 420);
    add(active, unfold, 2100, 720);
    rows.forEach(function (r, i) {
      add(r, unfold, 2230 + i * 130, 720);
      add(r, [{ opacity: 1, transform: 'none' }, { opacity: .38, transform: 'scale(.975)' }], 3500, 600, INOUT);
    });
    add($$(H + 'result-list ' + H + 'score').concat($$(H + 'match-row.is-active ' + H + 'score')), [{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], 2500, 800);
    add(active, [{ transform: 'none' }, { transform: 'scale(1.045)' }], 3500, 600, INOUT);
    add(active, [{ transform: 'scale(1.045)' }, { transform: 'none' }], 4520, 560, INOUT);
    add(H + 'match-focus', fade(0, 1), 3500, 550, 'ease-in-out');
    add(H + 'match-shadow', [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 3500, 2000, 'ease-in-out');
    add(H + 'match-row.is-active ' + H + 'match-chevron', [{ transform: 'rotate(180deg)' }, { transform: 'none' }], 4500, 450, INOUT);
    /* 03 */
    rows.forEach(function (r, i) { add(r, [{ opacity: .38, transform: 'scale(.975)' }, { opacity: 0, transform: 'scale(.95) translateY(14px)' }], 4450 + (4 - i) * 45, 300, 'ease-in'); });
    add(H + 'claim-tabs', fade(0, 1), 4800, 400);
    var lift = 5650, c = card.getBoundingClientRect(), r = e1.getBoundingClientRect();
    var k = r.width / c.width, dx = r.left - c.left, dy = r.top - c.top;
    var pose = function (x, y, z, t) { return 'translate(' + x + 'px,' + y + 'px) scale(' + z + ') translate(50%,50%) perspective(1800px) rotateX(' + t + 'deg) translate(-50%,-50%)'; };
    var rest = pose(0, 0, 1, 0), arc = [];
    /* one arc, one easing: position, lift and tilt are sampled together so speed never breaks on the way */
    for (var s = 0; s <= 30; s++) { var q = s / 30, w = Math.sin(Math.PI * q), v = w * w; arc.push({ transform: pose(dx * (1 - q), dy * (1 - q) - 24 * v, k + (1 - k) * q, 6 * v) }); }
    var gap = $(H + 'chart-row.is-e2').offsetTop - e1.offsetHeight;
    $$(H + 'chart-row').forEach(function (row, i) {
      if (!i) { add(row, rise(8), 4950, 380); add($(H + 'chart-row-focus'), fade(0, .55), 5300, 320, 'ease-in-out'); add(row, fade(1, 0), lift + 110, 60, 'linear'); }
      else { add(row, fade(0, 1), 5030 + i * 90, 380); add(row, [{ transform: 'translateY(' + -gap + 'px)' }, { transform: 'none' }], lift, 1100, 'cubic-bezier(.45,0,.15,1)'); }
    });
    add(card, fade(0, 1), lift, 130, 'linear');
    add(card, arc, lift, 1250, 'cubic-bezier(.45,0,.15,1)');
    /* depth of field: what is not being read steps back, and returns with the evidence */
    var dim = [H + 'app-nav', H + 'app-header', H + 'patent', H + 'app-surface'];
    dim.forEach(function (s) { add(s, fade(1, .8), lift, 700, 'ease-in-out'); add(s, fade(.8, 1), 10400, 900, 'ease-in-out'); });
    add(H + 'claim-card ' + H + 'glint i', glint, lift + 750, 3000, 'cubic-bezier(.4,.1,.6,.9)');
    add(H + 'product-frame ' + H + 'glint i', glint, 300, 4000, 'cubic-bezier(.4,.1,.6,.9)');
    add(H + 'product-frame ' + H + 'glint i', glint, 10300, 4000, 'cubic-bezier(.4,.1,.6,.9)');
    add(H + 'claim-match ' + H + 'rating', [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], 6450, 450, 'ease-in-out');
    $$(H + 'claim-highlight.is-claim i').forEach(function (m, i) { add(m, wipe, 6300 + i * 240, 340, INOUT); });
    /* 04 */
    $$(H + 'reasoning-line').forEach(function (l, i) { add(l, fade(.28, 1), 7000 + i * 170, 520, 'ease-in-out'); });
    add(H + 'claim-connection', [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 7450, 1250, 'cubic-bezier(.45,0,.25,1)');
    /* 05 */
    add(H + 'claim-card-label.is-evidence', fade(.45, 1), 9500, 400);
    $$(H + 'evidence').forEach(function (e, i) { add(e, fade(.3, 1), 9520 + i * 130, 500, 'ease-in-out'); add(e.querySelector('svg'), [{ transform: 'translate(-5px,5px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 9640 + i * 130, 560); });
    add(H + 'evidence i', wipe, 10150, 500, INOUT);
    add(H + 'evidence i', [{ backgroundColor: '#fcdce4' }, { backgroundColor: '#f8c3d1' }, { backgroundColor: '#fcdce4' }], 10600, 1100, 'ease-in-out');
    /* back to the patent: what was lifted is laid down again, the application stays */
    add(card, [{ transform: rest }, { transform: pose(dx, dy, k, 0) }], END, 620, INOUT);
    add(card, fade(1, 0), END + 430, 260, 'ease-in');
    add($$(H + 'chart-row').slice(1), fade(1, 0), END + 280, 360, 'ease-in');
    add(H + 'claim-tabs', fade(1, 0), END + 420, 320, 'ease-in');
    add(active, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'perspective(900px) translateY(-8px) rotateX(-40deg)' }], END + 560, 440, 'ease-in');
  }

  /* purpose-built scene, up to 991 px */
  function buildScene() {
    var src = $('.scene_layer.is-source'), an = $('.scene_layer.is-analysis'), rows = $$('.scene_results .scene_row'), head = $('.scene_row.is-active');
    /* measured before any animation shifts the rows */
    var a = rows[0].getBoundingClientRect(), b = head.getBoundingClientRect();
    var show = [{ visibility: 'visible' }, { visibility: 'visible' }];
    add(src, show, 0, 4900, 'linear'); add(src, [{ visibility: 'visible' }, { visibility: 'hidden' }], 4900, 10, 'linear');
    add(src, fade(1, 1), 0, 10, 'linear');
    /* 01 */
    add('.scene_patent-focus', [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 350, 2150, 'ease-in-out');
    /* 02 */
    add('.scene_claims', fade(1, 1), 0, 10, 'linear');
    add('.scene_claims', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], 2000, 320, 'ease-in');
    rows.forEach(function (r, i) { add(r, unfold, 2230 + i * 130, 700); if (i) add(r, [{ opacity: 1, transform: 'none' }, { opacity: .38, transform: 'scale(.97)' }], 3500, 560, INOUT); });
    /* 03: the chosen row becomes the header of the analysis */
    add(an, fade(1, 1), 0, 10, 'linear');
    add(head, fade(0, 0), 0, 10, 'linear');
    add(head, fade(0, 1), 3500, 350, 'ease-in-out');
    add('.scene_row-focus', fade(0, 1), 3500, 500, 'ease-in-out');
    add(rows[0], fade(1, 0), 3700, 150, 'linear');
    add(head, [{ transform: 'translateY(' + (a.top - b.top) + 'px)' }, { transform: 'none' }], 4550, 700, INOUT);
    add('.scene_patent', fade(1, 0), 4500, 300, 'ease-in');
    rows.slice(1).forEach(function (r, i) { add(r, [{ opacity: .38, transform: 'scale(.97)' }, { opacity: 0, transform: 'scale(.94) translateY(12px)' }], 4450 + (3 - i) * 45, 280, 'ease-in'); });
    add('.scene_tabs', fade(0, 1), 5000, 400);
    add('.scene_card', [{ opacity: 0, transform: 'perspective(1200px) translateY(34px) scale(.94) rotateX(14deg)' }, { opacity: 1, transform: 'perspective(1200px) translateY(0) scale(1) rotateX(0deg)' }], 5050, 900);
    add(H + 'product-frame ' + H + 'glint i', glint, 300, 4000, 'cubic-bezier(.4,.1,.6,.9)');
    add(H + 'product-frame ' + H + 'glint i', glint, 10300, 4000, 'cubic-bezier(.4,.1,.6,.9)');
    add('.scene_reasoning p', [{ clipPath: 'inset(0 -8px 100% -8px)' }, { clipPath: 'inset(0 -8px 0% -8px)' }], 7150, 1100, 'ease-out');
    $$('.scene_mark.is-claim i').forEach(function (m, i) { add(m, wipe, 6000 + i * 240, 340, INOUT); });
    add('.scene_claim-head ' + H + 'rating', [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], 6350, 450, 'ease-in-out');
    /* panels hand over inside a card that never changes size */
    add('.scene_chart', [{ visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 1 }], 0, 10, 'linear');
    add('.scene_chart', fade(1, 0), 6900, 260, 'ease-in'); add('.scene_chart', [{ visibility: 'visible' }, { visibility: 'hidden' }], 7160, 10, 'linear');
    add('.scene_reasoning', [{ visibility: 'hidden' }, { visibility: 'hidden' }], 0, 10, 'linear');
    add('.scene_reasoning', [{ visibility: 'visible' }, { visibility: 'visible' }], 7100, 10, 'linear'); add('.scene_reasoning', fade(0, 1), 7120, 380, 'ease-out');
    add('.scene_mark.is-reason i', wipe, 7700, 520, INOUT);
    add('.scene_reasoning', fade(1, 0), 9400, 260, 'ease-in'); add('.scene_reasoning', [{ visibility: 'visible' }, { visibility: 'hidden' }], 9660, 10, 'linear');
    add('.scene_evidence', fade(0, 0), 0, 10, 'linear'); add('.scene_evidence', fade(0, 1), 9620, 380, 'ease-out');
    $$('.scene_source').forEach(function (e, i) { add(e, rise(6), 9750 + i * 110, 420); });
    add('.scene_source i', wipe, 10300, 500, INOUT);
    add($$('.scene_mark i').concat($('.scene_source i')), [{ backgroundColor: '#fcdce4' }, { backgroundColor: '#f8c3d1' }, { backgroundColor: '#fcdce4' }], 10700, 1100, 'ease-in-out');
    /* back */
    add('.scene_card', [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], END, 400, 'ease-in');
    add('.scene_tabs', fade(1, 0), END + 80, 320, 'ease-in');
    add(head, fade(1, 0), END + 160, 320, 'ease-in');
    add(src, [{ visibility: 'visible' }, { visibility: 'visible' }], END + 300, 10, 'linear');
    add('.scene_patent', fade(0, 1), END + 320, 420, 'ease-out');
    add('.scene_claims', [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], END + 400, 460, 'ease-out');
  }

  /* ---------- controller: one ticker, one set of reasons to wait ---------- */
  var time = function () { return anims.length ? +anims[0].currentTime || 0 : 0; };
  function seek(t) { anims.forEach(function (a) { a.currentTime = t; }); mark(); }
  function prepare(t) {
    anims.forEach(function (a) { a.cancel(); }); anims = []; seen = new Map();
    buildBar(); (narrowMq.matches ? buildScene : buildApp)();
    seek(t);
  }
  function stageOf(t) { if (t >= END + 20) return 0; for (var i = 4; i > 0; i--) if (t >= STAGES[i]) return i; return 0; }
  function mark() {
    var i = stageOf(time());
    if (i === current) return; current = i;
    steps.forEach(function (b, n) { if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  function blocked() { return Object.keys(reasons).length > 0; }
  function tick() {
    var t = time();
    if (stopAt !== null && t >= stopAt) { seek(stopAt); stopAt = null; dwell(); return; }
    if (t >= TOTAL - 1) { seek(0); anims.forEach(function (a) { a.play(); }); }
    mark(); raf = requestAnimationFrame(tick);
  }
  function sync() {
    if (!ready) return;
    cancelAnimationFrame(raf); raf = 0;
    if (blocked()) anims.forEach(function (a) { a.pause(); });
    else { anims.forEach(function (a) { a.play(); }); raf = requestAnimationFrame(tick); }
  }
  function hold(r) { if (reasons[r]) return; reasons[r] = 1; sync(); }
  function release(r) { if (!reasons[r]) return; delete reasons[r]; sync(); }
  function releaseLater(r, ms) { clearTimeout(timers[r]); timers[r] = setTimeout(function () { release(r); }, ms); }
  function dwell() { hold('dwell'); releaseLater('dwell', 5000); }
  function setUser(paused) {
    bar.dataset.play = paused ? 'off' : 'on'; root.dataset.motion = paused ? 'off' : 'on';
    toggle.setAttribute('aria-label', paused ? 'Play demonstration and background motion' : 'Pause demonstration and background motion');
    if (paused) hold('user'); else { ['touch', 'focus', 'dwell', 'intro'].forEach(function (r) { clearTimeout(timers[r]); delete reasons[r]; }); stopAt = null; delete reasons.user; sync(); }
  }
  /* a chosen stage plays once, rests for five seconds, then the loop goes on. Paused: it jumps to the settled stage */
  function choose(i) {
    ['touch', 'focus', 'dwell', 'intro'].forEach(function (r) { clearTimeout(timers[r]); delete reasons[r]; });
    if (reasons.user || reasons.reduced) { stopAt = null; seek(SETTLED[i]); return; }
    stopAt = SETTLED[i]; seek(STAGES[i]); sync();
  }

  steps.forEach(function (b, i) {
    b.addEventListener('click', function () { choose(i); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 4 : -1;
      if (n >= 0 && n < 5) { e.preventDefault(); steps[n].focus(); choose(n); }
    });
  });
  toggle.addEventListener('click', function () { setUser(!reasons.user); });
  bar.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible') && e.target !== toggle && stopAt === null) hold('focus'); });
  bar.addEventListener('focusout', function () { releaseLater('focus', 600); });
  /* reading with the pointer pauses; a resting pointer does not */
  product.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { hold('touch'); releaseLater('touch', 2500); } });
  product.addEventListener('pointerleave', function () { if (reasons.touch) releaseLater('touch', 800); });
  product.addEventListener('pointerdown', function () { hold('touch'); releaseLater('touch', 4000); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) hold('hidden'); else release('hidden'); });
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) release('offscreen'); else hold('offscreen'); }, { threshold: .25 }).observe(product);

  /* geometry changes: rebuild at the same moment of the story */
  var width = innerWidth, rz;
  addEventListener('resize', function () {
    if (innerWidth === width) return; width = innerWidth;
    clearTimeout(rz); rz = setTimeout(function () { if (ready) { prepare(time()); sync(); } }, 120);
    if (ready && narrowMq.matches !== prepare.narrow) { prepare.narrow = narrowMq.matches; prepare(time()); sync(); }
  });
  function applyReduced() {
    if (reducedMq.matches) { reasons.reduced = 1; stopAt = null; prepare(STORY); sync(); }
    else if (reasons.reduced) { delete reasons.reduced; sync(); }
  }
  reducedMq.addEventListener('change', applyReduced);
  /* test hook */
  window.hero = { seek: function (t) { stopAt = null; seek(t); }, time: time, reasons: reasons, total: TOTAL, count: function () { return anims.length; } };

  root.dataset.motion = 'on'; bar.dataset.play = 'on';
  prepare.narrow = narrowMq.matches;
  prepare(reducedMq.matches ? STORY : 0); if (reducedMq.matches) reasons.reduced = 1;
  if (document.hidden) reasons.hidden = 1;
  var fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise(function (f) { setTimeout(f, 1500); })]) : Promise.resolve();
  fonts.then(function () {
    if (query.has('t')) { setUser(true); ready = true; prepare(+query.get('t')); sync(); return; }
    if (query.has('final')) { setUser(true); ready = true; prepare(STORY); sync(); return; }
    prepare(reducedMq.matches ? STORY : 0);
    if (root.classList.contains('intro')) { reasons.intro = 1; releaseLater('intro', 1700); }
    ready = true; setTimeout(sync, 300);
  });
})();
