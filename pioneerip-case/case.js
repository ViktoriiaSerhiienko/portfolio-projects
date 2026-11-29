/* PioneerIP case study · interactions */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var isMobile = function () { return innerWidth < 768; };
  // standalone build hooks: frames and image paths can be served from an inline bundle
  var asset = window.PIP_ASSET || function (p) { return p; };
  function setSrc(f, src) { var doc = window.PIP_RESOLVE && window.PIP_RESOLVE(src); if (doc) f.srcdoc = doc; else f.src = src; }

  // embedded under a site header (Webflow): the first screen fills the space left below it
  var host0 = document.querySelector('.pip-case');
  if (host0) {
    var setHeader = function () { var t = Math.round(host0.getBoundingClientRect().top + scrollY); host0.style.setProperty('--pip-header', (t > 0 && t < 240 ? t : 0) + 'px'); };
    setHeader(); addEventListener('load', setHeader);
  }

  /* ---------- live screens inside photographic mockups ---------- */
  // Screen corners measured on the original photographs (tl, tr, br, bl), in photo pixels.
  var SHOTS = {
    1: { w: 1536, h: 1024, c: [[885.1, 212.8], [1115.9, 199.0], [986.9, 721.6], [757.5, 701.7]] },
    2: { w: 1585, h: 992, c: [[477.0, 306.0], [1106.0, 306.0], [1106.0, 697.0], [477.0, 697.0]] },
    3: { w: 1086, h: 1448, c: [[389.5, 210.0], [812.9, 210.0], [813.2, 1138.0], [390.4, 1138.0]] },
    4: { w: 1536, h: 1024, c: [[624.2, 316.9], [1259.4, 312.1], [1255.7, 679.0], [610.8, 679.0]] },
    5: { w: 1585, h: 992, c: [[832.8, 212.8], [1070.0, 220.4], [1012.3, 773.1], [773.9, 758.1]] },
    6: { w: 1585, h: 992, c: [[328.0, 191.0], [1259.0, 191.0], [1259.0, 700.0], [328.0, 700.0]] },
    7: { w: 1086, h: 1448, c: [[301.0, 173.0], [784.0, 173.0], [784.0, 1123.0], [301.0, 1123.0]] }
  };

  // Projective transform that maps the rectangle (0,0)-(w,h) onto quad q.
  function homography(w, h, q) {
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var n = 8;
    for (var c = 0; c < n; c++) {
      var p = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      var t = A[c]; A[c] = A[p]; A[p] = t; t = b[c]; b[c] = b[p]; b[p] = t;
      for (r = c + 1; r < n; r++) {
        var f = A[r][c] / A[c][c];
        for (var k = c; k < n; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    var s = new Array(n);
    for (r = n - 1; r >= 0; r--) {
      var acc = b[r];
      for (k = r + 1; k < n; k++) acc -= A[r][k] * s[k];
      s[r] = acc / A[r][r];
    }
    return 'matrix3d(' + [s[0], s[3], 0, s[6], s[1], s[4], 0, s[7], 0, 0, 1, 0, s[2], s[5], 0, 1].join(',') + ')';
  }

  function layoutShot(el) {
    var d = SHOTS[el.dataset.shot]; if (!d) return;
    var cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return;
    var s = Math.max(cw / d.w, ch / d.h), dw = d.w * s, dh = d.h * s;
    var fx = parseFloat(el.dataset.fx || '.5');
    var left = clamp(cw / 2 - fx * dw, cw - dw, 0), top = (ch - dh) / 2;
    var frame = el.querySelector('.cs-shot_frame'), screen = el.querySelector('.cs-shot_screen');
    [frame, screen].forEach(function (n) {
      n.style.left = left + 'px'; n.style.top = top + 'px'; n.style.width = dw + 'px'; n.style.height = dh + 'px';
    });
    var f = screen.querySelector('iframe'); if (!f) return;
    var w = +screen.dataset.w, h = +screen.dataset.h;
    var q = d.c.map(function (p) { return [p[0] * s, p[1] * s]; });
    // grow the quad by ~1.5px so the photo's antialiased screen edge never shows a gap
    var cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
    q = q.map(function (p) { var dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 1.5, p[1] + dy / l * 1.5]; });
    f.style.width = w + 'px'; f.style.height = h + 'px';
    f.style.transform = homography(w, h, q);
  }

  // Same-origin adjustments made from outside, so the original pages stay untouched.
  function prep(f, host) {
    var doc; try { doc = f.contentDocument; } catch (e) { return; }
    if (!doc || !doc.head) return;
    var css = 'html,body{scrollbar-width:none}html::-webkit-scrollbar{display:none}';
    var st = doc.createElement('style'); st.textContent = css; doc.head.appendChild(st);
    if (host.hasAttribute('data-live')) doc.querySelectorAll('a[href]').forEach(function (a) {
      if (/^https?:/.test(a.getAttribute('href'))) { a.target = '_blank'; a.rel = 'noopener'; }
      else a.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }

  function makeFrame(host, src, w, h, live) {
    var f = document.createElement('iframe');
    f.addEventListener('load', function () { prep(f, host); if (host.classList.contains('cs-frame')) setTimeout(function () { layoutFrame(host); }, 300); });
    setSrc(f, src); f.title = host.dataset.title || 'PioneerIP preview';
    f.loading = 'lazy'; f.width = w; if (h) f.height = h;
    if (!live) { f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); }
    host.appendChild(f);
    return f;
  }

  var shots = [].slice.call(document.querySelectorAll('.cs-shot'));
  var frames = [].slice.call(document.querySelectorAll('.cs-frame'));
  var heights = new WeakMap();

  function frameWidth(host) { return isMobile() ? 390 : +host.dataset.w; }
  function frameSrc(host) { return host.dataset.src + (isMobile() ? '&mobile' : ''); }

  function layoutFrame(host) {
    var f = host.querySelector('iframe'); if (!f) return;
    var w = frameWidth(host), k = host.clientWidth / w, h = heights.get(f) || (isMobile() ? 1100 : 900);
    var cm = crops.get(f); // reported by the preview itself, works even when the frame is cross-origin (file://)
    if (host.dataset.crop && cm) h = Math.min(cm.section, cm.bottom + +(isMobile() ? host.dataset.padM : host.dataset.pad));
    else if (host.dataset.crop) { // cut the page off below the real content
      try {
        var el = f.contentDocument && f.contentDocument.querySelector(host.dataset.crop);
        if (el) {
          var b = el.getBoundingClientRect().bottom, sec = el.closest('section');
          if (b > 0) h = Math.ceil(b + +(isMobile() ? host.dataset.padM : host.dataset.pad));
          // never run past the section's own background (the page below it is white)
          if (sec) h = Math.min(h, Math.floor(sec.getBoundingClientRect().bottom));
        }
      } catch (e) {}
    }
    f.style.width = w + 'px'; f.style.height = h + 'px';
    f.style.transform = 'scale(' + k + ')';
    host.style.height = Math.ceil(h * k) + 'px';
  }

  // load iframes shortly before they enter the viewport
  function onLazy(es, obs) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var host = e.target; obs.unobserve(host);
      if (host.classList.contains('cs-mblock_screen')) {
        makeFrame(host, host.dataset.src, 390, +host.dataset.h, false);
        layoutBlock(host);
      } else if (host.classList.contains('cs-shot_screen')) {
        makeFrame(host, host.dataset.src, +host.dataset.w, +host.dataset.h, false);
        layoutShot(host.closest('.cs-shot'));
      } else {
        host.dataset.mode = isMobile() ? 'm' : 'd';
        makeFrame(host, frameSrc(host), frameWidth(host), 0, host.hasAttribute('data-live'));
        layoutFrame(host);
      }
    });
  }
  var lazy = new IntersectionObserver(onLazy, { rootMargin: '900px 0px' });
  // animated heroes load only once in view, so their intro plays for the viewer
  var lazyIntro = new IntersectionObserver(onLazy, { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.cs-shot_screen,.cs-frame,.cs-mblock_screen').forEach(function (n) { (n.hasAttribute('data-intro') ? lazyIntro : lazy).observe(n); });

  var crops = new WeakMap();
  addEventListener('message', function (e) {
    if (e.data && e.data.kind === 'pioneer-crop') {
      frames.forEach(function (host) { var f = host.querySelector('iframe'); if (f && f.contentWindow === e.source) { crops.set(f, e.data); layoutFrame(host); } });
      return;
    }
    if (!e.data || e.data.kind !== 'pioneer-height') return;
    frames.forEach(function (host) {
      var f = host.querySelector('iframe');
      if (f && f.contentWindow === e.source && e.data.height > 0 && e.data.height < 20000 && heights.get(f) !== e.data.height) {
        heights.set(f, e.data.height); layoutFrame(host);
      }
    });
  });

  /* ---------- mobile blocks: one live section per screen ---------- */
  var mblocks = [].slice.call(document.querySelectorAll('.cs-mblock_screen'));
  function layoutBlock(host) {
    var f = host.querySelector('iframe'), k = host.clientWidth / 390;
    host.style.height = Math.round(+host.dataset.h * k) + 'px';
    if (f) { f.style.width = '390px'; f.style.height = host.dataset.h + 'px'; f.style.transform = 'scale(' + k + ')'; }
  }
  function blockRun(host, on) { // hover: the page inside travels through its block (handled by the page, works from any origin)
    var f = host.querySelector('iframe'); if (!f || reduced.matches) return;
    f.contentWindow.postMessage({ kind: 'pioneer-block', on: on }, '*');
  }
  mblocks.forEach(function (h) {
    var card = h.closest('.cs-mblock');
    card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') blockRun(h, true); });
    card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') blockRun(h, false); });
  });
  var mbTrack = document.querySelector('.cs-mblocks_track');
  if (mbTrack) {
    var mbStep = function (d) { var c = mbTrack.querySelector('.cs-mblock'); mbTrack.scrollBy({ left: d * (c.offsetWidth + 24), behavior: reduced.matches ? 'auto' : 'smooth' }); };
    document.querySelector('[data-mb-prev]').addEventListener('click', function () { mbStep(-1); });
    document.querySelector('[data-mb-next]').addEventListener('click', function () { mbStep(1); });
  }

  function layoutAll() {
    mblocks.forEach(layoutBlock);
    shots.forEach(layoutShot);
    frames.forEach(function (host) {
      var f = host.querySelector('iframe');
      if (f && host.dataset.mode !== (isMobile() ? 'm' : 'd')) { // breakpoint changed: swap desktop/mobile build
        host.dataset.mode = isMobile() ? 'm' : 'd'; heights.delete(f); setSrc(f, frameSrc(host));
      }
      layoutFrame(host);
    });
  }
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layoutAll, 60); });
  layoutAll();
  if (document.fonts) document.fonts.ready.then(layoutAll);

  /* ---------- focus-in reveals ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(function (n) { io.observe(n); });

  /* ---------- navigation state ---------- */
  var nav = document.querySelector('.cs-nav');
  var darkZones = [].slice.call(document.querySelectorAll('.cs-evidence,.cs-close'));
  var links = [].slice.call(document.querySelectorAll('.cs-nav_index a'));
  function navState() {
    if (!nav) return;
    nav.classList.toggle('is-solid', scrollY > innerHeight * .9);
    var y = nav.offsetHeight / 2, dark = false;
    darkZones.forEach(function (z) { var r = z.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) dark = true; });
    nav.classList.toggle('is-dark', dark);
    var cur = null;
    links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t && t.getBoundingClientRect().top < innerHeight * .4) cur = a; });
    links.forEach(function (a) { a.classList.toggle('is-active', a === cur); });
  }

  /* ---------- opening: the light pulls into focus ---------- */
  var open = document.querySelector('.cs-open'), openCv = open.querySelector('.cs-open_light');
  var intro = reduced.matches ? 1 : 0, introStart = 0;
  var optics = null, openLast = '';

  function openProgress() {
    var r = open.getBoundingClientRect(), span = open.offsetHeight - innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }
  function drawOpen() {}

  /* ---------- light lab ---------- */
  var STATES = [
    { key: 'focus', name: 'Focus', use: 'Product and proof', o: { t: 0, f: [.6, .48], z: .36, b: .62, n: 0, e: 0, v: 1 } },
    { key: 'edge', name: 'Edge', use: 'Covers, hero, campaigns', o: { t: 1, f: [.74, .5], z: .5, b: .55, n: 0, e: 0, v: 1 } },
    { key: 'shift', name: 'Shift', use: 'Two sources compared', o: { t: 2, f: [.6, .52], z: .5, b: .8, n: 0, e: 0, v: 1 } },
    { key: 'eclipse', name: 'Eclipse', use: 'Gaps, risk, what is missing', o: { t: 0, f: [.36, .56], z: .44, b: .75, n: 0, e: 1, v: 1 } },
    { key: 'edge-night', name: 'Night', use: 'Closing, events', o: { t: 1, f: [.56, .5], z: .52, b: .5, n: 1, e: 0, v: 1 } },
    { key: 'horizon', name: 'Horizon', use: 'Quiet backgrounds', o: { t: 1, f: [.6, .95], z: 1.1, b: .9, n: 0, e: 0, v: .56 } }
  ];
  var lab = document.querySelector('[data-lab]');
  var labView = lab.querySelector('.cs-lab_view'), labCv = lab.querySelector('.cs-lab_canvas');
  var labFb = lab.querySelector('.cs-lab_fallback'), labRange = lab.querySelector('[data-lab-focus]');
  var labName = lab.querySelector('[data-lab-name]'), labUse = lab.querySelector('[data-lab-use]');
  var tabs = lab.querySelector('.cs-lab_states');
  var state = STATES[0], target = state.o.f.slice(), cur = state.o.f.slice(), labDirty = true, labVisible = false;

  STATES.forEach(function (st, i) {
    var bt = document.createElement('button');
    bt.type = 'button'; bt.setAttribute('role', 'tab'); bt.textContent = st.name;
    bt.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    bt.addEventListener('click', function () { select(st, bt); });
    tabs.appendChild(bt);
  });
  function select(st, bt) {
    if (st === state) return;
    tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', b === bt ? 'true' : 'false'); });
    var swap = function () {
      state = st; target = st.o.f.slice(); cur = st.o.f.slice();
      labRange.value = Math.round(st.o.b * 100);
      labName.textContent = st.name; labUse.textContent = st.use;
      labView.classList.toggle('is-night', st.o.n === 1);
      labFb.src = asset('media/bg/' + st.key + '-16x9.webp');
      labDirty = true; labView.classList.remove('is-switching');
    };
    if (reduced.matches) return swap();
    labView.classList.add('is-switching'); setTimeout(swap, 260);
  }
  labFb.src = asset('media/bg/focus-16x9.webp');
  labRange.addEventListener('input', function () { labDirty = true; });
  labView.addEventListener('pointermove', function (e) {
    var r = labView.getBoundingClientRect();
    target = [clamp((e.clientX - r.left) / r.width, .05, .95), clamp((e.clientY - r.top) / r.height, .08, .92)];
  });
  labView.addEventListener('pointerleave', function () { target = state.o.f.slice(); });
  new IntersectionObserver(function (es) { labVisible = es[0].isIntersecting; }, { rootMargin: '200px' }).observe(labView);

  function drawLab() {
    if (!optics || !labVisible) return;
    var k = reduced.matches ? 1 : .08;
    var dx = target[0] - cur[0], dy = target[1] - cur[1];
    if (Math.abs(dx) + Math.abs(dy) > .0005) { cur[0] += dx * k; cur[1] += dy * k; labDirty = true; }
    if (!labDirty) return; labDirty = false;
    var o = optics.opts(labCv);
    Object.assign(o, state.o); o.f = cur.slice(); o.b = labRange.value / 100;
    optics.draw(labCv, o, 1.5);
  }

  /* ---------- parallax on photographic scenes ---------- */
  var scenes = [].slice.call(document.querySelectorAll('[data-parallax]'));
  function parallax() {
    if (reduced.matches) return;
    scenes.forEach(function (s) {
      var r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var p = clamp(1 - (r.top + r.height / 2) / (innerHeight + r.height / 2), 0, 1);
      s.style.setProperty('--pz', (1.07 - .07 * p).toFixed(4));
    });
  }

  /* ---------- live UI kit ---------- */
  var seg = document.querySelector('.cs-seg'), btns = document.querySelector('[data-btns]');
  seg.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      seg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      btns.className = 'cs-tile_body cs-btns ' + b.dataset.state;
    });
  });
  var field = document.querySelector('[data-field]'), fInput = field.querySelector('input'), fState = document.querySelector('[data-field-state]');
  function checkField(final) {
    var v = fInput.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    field.classList.toggle('is-valid', ok);
    field.classList.toggle('is-error', final && v && !ok);
    fState.textContent = !v ? (document.activeElement === fInput ? 'Focus' : 'Empty') : ok ? 'Filled' : final ? 'Error' : 'Focus';
  }
  fInput.addEventListener('focus', function () { checkField(false); });
  fInput.addEventListener('input', function () { field.classList.remove('is-error'); checkField(false); });
  fInput.addEventListener('blur', function () { checkField(true); });
  fInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); checkField(true); } });
  var iconName = document.querySelector('[data-icon-name]');
  document.querySelectorAll('.cs-icons button').forEach(function (b) {
    var show = function () { iconName.textContent = b.dataset.name; };
    b.addEventListener('mouseenter', show); b.addEventListener('focus', show);
  });
  var faqs = [].slice.call(document.querySelectorAll('[data-faq] .pip-faq'));
  faqs.forEach(function (item) {
    item.querySelector('button').addEventListener('click', function () {
      var open = !item.classList.contains('is-open');
      faqs.forEach(function (x) { x.classList.toggle('is-open', x === item && open); x.querySelector('button').setAttribute('aria-expanded', String(x === item && open)); });
    });
  });
  var TABS = [['Infringement Search', 'Find hidden opportunities'], ['Portfolio Analysis', 'Know where to focus'], ['Target Product Report', 'Compare what matters'], ['Validity Search', 'Act with the full picture']];
  var tabWrap = document.querySelector('[data-tabs] .pip-tabs'), tabBtns = [].slice.call(tabWrap.querySelectorAll('button'));
  tabBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      tabBtns.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      tabWrap.style.setProperty('--i', i);
      document.querySelector('[data-tab-kicker]').textContent = TABS[i][0];
      document.querySelector('[data-tab-title]').textContent = TABS[i][1];
    });
  });
  var typeEl = document.querySelector('[data-type]'), typeRange = document.querySelector('[data-type-range]'), typeSpec = document.querySelector('[data-type-spec]');
  typeRange.addEventListener('input', function () {
    var w = +typeRange.value; typeEl.style.fontWeight = w;
    typeSpec.textContent = (w < 450 ? 'Regular' : w < 550 ? 'Medium' : 'SemiBold') + ' · ' + w;
  });
  var copyNote = document.querySelector('[data-copy-note]');
  document.querySelectorAll('.cs-tokens button').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () {
        document.querySelectorAll('.cs-tokens .is-copied').forEach(function (x) { x.classList.remove('is-copied'); });
        b.classList.add('is-copied'); copyNote.textContent = 'Copied ' + b.dataset.hex;
      };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.hex).then(done, done); else done();
    });
  });

  /* ---------- focus deck (brand in use) ---------- */
  var deck = document.querySelector('[data-deck]'), stage = deck.querySelector('.cs-deck_stage');
  var cards = [].slice.call(stage.querySelectorAll('.cs-deck_card'));
  var dName = deck.querySelector('[data-deck-name]'), dMeta = deck.querySelector('[data-deck-meta]'), dCount = deck.querySelector('[data-deck-count]');
  var active = 0, drag = 0, dragStart = null, auto = !reduced.matches, hold = false, dVisible = false, dTime = 0, DWELL = 4200;
  cards.forEach(function (c) { if (c.style.getPropertyValue('--ar').trim() === '1200/627') c.classList.add('is-wide'); });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function layoutDeck() {
    var n = cards.length, gap = Math.max(16, stage.clientWidth * .02);
    var widths = cards.map(function (c) { return c.offsetWidth; });
    cards.forEach(function (c, i) {
      var d = i - active; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      var x = 0, k;
      if (d > 0) { x = widths[active] / 2; for (k = 1; k < d; k++) x += widths[(active + k) % n] * .84 + gap; x += gap + widths[i] * .84 / 2; }
      if (d < 0) { x = -widths[active] / 2; for (k = 1; k < -d; k++) x -= widths[(active - k + n) % n] * .84 + gap; x -= gap + widths[i] * .84 / 2; }
      x += drag;
      var far = Math.abs(d), s = d === 0 ? 1 : .84;
      // a card wrapping from one end of the row to the other jumps while hidden instead of flying across
      var wrap = c._d !== undefined && Math.abs(d - c._d) > 1; c._d = d;
      if (wrap) c.style.transition = 'none';
      c.style.transform = 'translateX(calc(-50% + ' + x.toFixed(1) + 'px)) scale(' + s + ')';
      c.style.filter = d === 0 ? 'none' : 'blur(' + Math.min(10, 3 + far * 2.5) + 'px)';
      c.style.opacity = far > 2 ? 0 : d === 0 ? 1 : .55 - far * .12;
      c.style.zIndex = 10 - far;
      c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      if (wrap) { void c.offsetWidth; c.style.transition = ''; }
    });
    var c = cards[active];
    dName.textContent = c.dataset.name; dMeta.textContent = c.dataset.size + ' · ' + c.dataset.use;
    dCount.textContent = pad(active + 1) + ' / ' + pad(cards.length);
  }
  function go(i) { active = (i + cards.length) % cards.length; dTime = 0; layoutDeck(); }
  deck.querySelector('[data-deck-prev]').addEventListener('click', function () { go(active - 1); });
  deck.querySelector('[data-deck-next]').addEventListener('click', function () { go(active + 1); });
  stage.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); } });
  stage.addEventListener('pointerenter', function () { hold = true; });
  stage.addEventListener('pointerleave', function () { hold = false; });
  stage.addEventListener('focusin', function () { hold = true; });
  stage.addEventListener('focusout', function () { hold = false; });
  stage.addEventListener('pointerdown', function (e) { dragStart = { x: e.clientX, id: e.pointerId, moved: false }; });
  stage.addEventListener('pointermove', function (e) {
    if (!dragStart) return; var dx = e.clientX - dragStart.x;
    if (!dragStart.moved && Math.abs(dx) > 6) { dragStart.moved = true; stage.setPointerCapture(dragStart.id); stage.classList.add('is-drag'); }
    if (dragStart.moved) { drag = dx; layoutDeck(); }
  });
  function endDrag(e) {
    if (!dragStart) return;
    var moved = dragStart.moved, dx = drag; dragStart = null; drag = 0; stage.classList.remove('is-drag');
    if (moved && Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
    else if (!moved && e && e.type === 'pointerup') { // click a side card to bring it into focus
      var hit = document.elementFromPoint(e.clientX, e.clientY), card = hit && hit.closest('.cs-deck_card');
      if (card) go(cards.indexOf(card)); else layoutDeck();
    } else layoutDeck();
  }
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  new IntersectionObserver(function (es) { dVisible = es[0].isIntersecting; }, { threshold: .35 }).observe(stage);
  new ResizeObserver(layoutDeck).observe(stage);
  layoutDeck();
  function deckTick(dt) {
    if (!auto || hold || !dVisible || dragStart) return;
    dTime += dt; if (dTime >= DWELL) go(active + 1);
  }

  /* ---------- frame loop ---------- */
  var last = 0;
  function frame(t) {
    var dt = last ? Math.min(t - last, 50) : 16; last = t;
    if (intro < 1) { if (!introStart) introStart = t; intro = clamp((t - introStart) / 1800, 0, 1); }
    drawOpen(); drawLab(); parallax(); navState(); deckTick(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function hookOptics() {
    if (!window.Optics || !window.Optics.ready) return;
    window.Optics.ready.then(function () {
      if (root.getAttribute('data-optics') !== 'on') return;
      optics = window.Optics; openLast = ''; labDirty = true;
      new ResizeObserver(function () { openLast = ''; labDirty = true; }).observe(labView);
    });
  }
  if (window.Optics) hookOptics(); else addEventListener('load', hookOptics);
})();
