/* Proofy case study · interactions. Sample data only: every address is on a reserved example domain. */
(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var MV = (document.querySelector('.proofy-case') || {}).dataset; MV = MV && MV.v ? '?v=' + MV.v : ''; // media version, so updated screens are never served from cache
  var ASSET = (function (base) { return function (p) { return base(p) + MV; }; })(window.PROOFY_ASSET || function (p) { return p; });

  /* ---------- tokens (Proofy Figma variables) ---------- */
  var ICON = {
    valid: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E\")",
    risky: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='M12 6v8'/%3E%3Cpath d='M12 18.5v.01'/%3E%3C/svg%3E\")",
    invalid: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='M7 7l10 10M17 7 7 17'/%3E%3C/svg%3E\")",
    unknown: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9.2 9.2a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9v.4'/%3E%3Cpath d='M12 18.5v.01'/%3E%3C/svg%3E\")"
  };
  var S = {
    valid: { title: 'Valid email', email: 'hello@example.com', dot: '#43C982', surface: '#EBF9F1', text: '#18794E',
      desc: 'The address exists and accepts mail. Safe to send.', signals: ['Reachable', 'Deliverable', 'MX accepts mail', 'Can connect'] },
    risky: { title: 'Risky email', email: 'info@example.org', dot: '#FFBE21', surface: '#FFF5D9', text: '#805400',
      desc: 'It may deliver, but the server cannot promise it. Send with care, or segment it out.', signals: ['Catch-all', 'Role account', 'Disposable', 'Possible spam trap'] },
    invalid: { title: 'Invalid email', email: 'no-reply@example.net', dot: '#ED5359', surface: '#FFF6F6', text: '#B52D38',
      desc: 'The address cannot receive mail. Remove it before the next campaign.', signals: ['Bad syntax', "SMTP can't connect", 'SMTP not deliverable', 'Disabled'] },
    unknown: { title: 'Unknown email', email: 'team@example.com', dot: '#C9C9D1', surface: '#F4F5F9', text: '#55555E',
      desc: 'The mail server gave no clear answer. Re-check later; unknown results are not billed as checks.', signals: ['No conclusive response'] }
  };
  function lum(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

  /* ---------- photo stage with the live screen (projective mapping) ---------- */
  var SHOTS = {
    m1: { w: 1448, h: 1086, c: [[340.7, 185.0], [1105.8, 185.0], [1102.7, 661.0], [344.4, 661.0]], fy: .5 },
    m9: { w: 1447, h: 1087, c: [[340.0, 189.0], [1108.0, 189.0], [1108.0, 667.0], [340.0, 667.0]], fy: .51 },
    m2: { w: 1448, h: 1086, c: [[589.0, 167.1], [1192.3, 215.2], [1138.5, 666.5], [536.8, 580.0]], fy: .5, fx: .5 },
    m3: { w: 1672, h: 941, c: [[649.0, 118.1], [1320.7, 160.5], [1255.6, 609.4], [583.9, 522.9]], fy: .45 },
    m5: { w: 1536, h: 1024, c: [[366.0, 130.0], [1169.0, 130.0], [1169.0, 635.6], [366.0, 637.6]], fy: .45 },
    m6: { w: 1813, h: 868, c: [[848.3, 66.5], [1498.0, 86.2], [1390.4, 569.0], [748.2, 498.0]], fy: .45 },
    m7: { w: 1086, h: 1448, c: [[361.1, 402.1], [1022.8, 423.1], [951.8, 888.0], [302.2, 829.7]], fy: .46 },
    m8: { w: 1448, h: 1086, c: [[193.9, 225.5], [823.8, 186.5], [923.6, 633.5], [292.3, 713.9]], fy: .45 }
  };
  function homography(w, h, q) {
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [], i, r, k, c;
    for (i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    for (c = 0; c < 8; c++) {
      var p = c; for (r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      var t = A[c]; A[c] = A[p]; A[p] = t; t = b[c]; b[c] = b[p]; b[p] = t;
      for (r = c + 1; r < 8; r++) { var f = A[r][c] / A[c][c]; for (k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
    }
    var s = []; for (r = 7; r >= 0; r--) { var acc = b[r]; for (k = r + 1; k < 8; k++) acc -= A[r][k] * s[k]; s[r] = acc / A[r][r]; }
    return 'matrix3d(' + [s[0], s[3], 0, s[6], s[1], s[4], 0, s[7], 0, 0, 1, 0, s[2], s[5], 0, 1].join(',') + ')';
  }
  var stages = [].slice.call(document.querySelectorAll('[data-shot]'));
  function layoutStage(el) {
    var d = SHOTS[el.dataset.shot]; if (!d) return;
    var cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return;
    var s = Math.max(cw / d.w, ch / d.h), dw = d.w * s, dh = d.h * s;
    var left = clamp(cw / 2 - (d.fx || .5) * dw, cw - dw, 0), top = clamp(ch / 2 - d.fy * dh, ch - dh, 0);
    var frame = el.querySelector('[class$=_frame]'), screen = el.querySelector('[class$=_screen]');
    [frame, screen].forEach(function (n) { n.style.left = left + 'px'; n.style.top = top + 'px'; n.style.width = dw + 'px'; n.style.height = dh + 'px'; });
    var inner = screen.firstElementChild, w = +screen.dataset.w, h = +screen.dataset.h;
    inner.style.width = w + 'px'; inner.style.height = h + 'px';
    var q = d.c.map(function (p) { return [p[0] * s, p[1] * s]; });
    var cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
    q = q.map(function (p) { var dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 1.5, p[1] + dy / l * 1.5]; });
    inner.style.transform = homography(w, h, q);
  }
  function layoutAll() { stages.forEach(layoutStage); }
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layoutAll, 60); });
  layoutAll(); if (document.fonts) document.fonts.ready.then(layoutAll); addEventListener('load', layoutAll);

  /* ---------- hero: live verification, ticker + result history ---------- */
  var SAMPLE = [
    ['maria.lopez@example.com', 'valid', 'Mailbox exists'], ['billing@example.org', 'risky', 'Role account'], ['j.kowalski@example.net', 'valid', 'Mailbox exists'],
    ['noreply@example.com', 'invalid', 'Mailbox not found'], ['anna@sub.example.org', 'unknown', "Server didn't respond"], ['team.lead@example.com', 'valid', 'Mailbox exists'],
    ['sales@example.net', 'risky', 'Catch-all domain'], ['tom..ryan@example.com', 'invalid', 'Bad syntax'], ['olena.k@example.org', 'valid', 'Mailbox exists'],
    ['support@example.com', 'risky', 'Role account'], ['d.chen@example.net', 'valid', 'Mailbox exists'], ['old-list@example.invalid', 'invalid', "Domain doesn't exist"]
  ];
  var ticker = document.querySelector('[data-ticker]'), rowsHost = document.querySelector('[data-rows]');
  var countEl = document.querySelector('[data-ticker-count]'), rateEl = document.querySelector('[data-ticker-rate]');
  var ROW = 55, MAXROWS = 8, rows = [], checked = 0, valid = 0, idx = 0, heroVisible = true;
  function chip(state, label) { return '<em class="px-chip is-' + state + '">' + (label || state) + '</em>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function seedRows() { // first frame already shows a filled history, oldest first
    for (var n = MAXROWS - 1; n >= 0; n--) addRow(SAMPLE[(SAMPLE.length - 1 - n) % SAMPLE.length], true, '10:' + (31 + (MAXROWS - 1 - n) * 2) + ' AM');
  }
  function addRow(item, instant, time) {
    var el = document.createElement('div');
    el.innerHTML = '<span>' + item[0] + '</span>' + (instant ? chip(item[1], cap(item[1])) : chip('pending', 'Checking')) + '<b>' + (instant ? item[2] : '&nbsp;') + '</b><time>' + (time || 'Just now') + '</time>';
    // the new row appears in place at the top while the history slides down one line beneath it
    el.style.transform = 'translateY(0)'; el.style.opacity = instant ? 1 : 0;
    if (!instant) el.className = 'is-new';
    rowsHost.appendChild(el); rows.unshift(el);
    if (rows.length > MAXROWS) { var old = rows.pop(); old.classList.add('is-out'); old.style.transform = 'translateY(' + MAXROWS * ROW + 'px)'; setTimeout(function () { old.remove(); }, 800); }
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      rows.forEach(function (r, i) { if (i) r.style.transform = 'translateY(' + i * ROW + 'px)'; });
      el.style.opacity = 1;
    }); });
    return el;
  }
  function resolveRow(el, item) {
    el.querySelector('em').outerHTML = chip(item[1], cap(item[1]));
    var why = el.querySelector('b'); why.textContent = item[2]; why.className = 'is-in';
    setTimeout(function () { el.classList.remove('is-new'); }, 900);
  }
  function tickerLine(item, done) {
    var li = document.createElement('li'); li.className = 'is-typing';
    li.innerHTML = '<span></span><em class="px-chip is-pending">…</em>';
    ticker.appendChild(li);
    while (ticker.children.length > 6) ticker.removeChild(ticker.firstChild);
    var span = li.querySelector('span'), i = 0, text = item[0];
    if (reduced) { span.textContent = text; return finish(); }
    (function type() { span.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(type, 28 + Math.random() * 30); else setTimeout(finish, 250); })();
    function finish() {
      li.className = '';
      var row = addRow(item, false);
      setTimeout(function () {
        li.querySelector('em').outerHTML = chip(item[1]);
        resolveRow(row, item);
        checked++; if (item[1] === 'valid') valid++;
        countEl.textContent = checked; rateEl.textContent = Math.round(valid / checked * 100);
        done();
      }, reduced ? 0 : 700);
    }
  }
  function loop() {
    if (!heroVisible) { setTimeout(loop, 600); return; }
    tickerLine(SAMPLE[idx++ % SAMPLE.length], function () { setTimeout(loop, reduced ? 3000 : 1300); });
  }
  if (ticker && rowsHost) {
    seedRows();
    new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; }).observe(document.querySelector('.px-hero'));
    setTimeout(loop, 900);
  }

  /* ---------- the status language ---------- */
  var lab = document.querySelector('[data-lab]');
  if (lab) {
    var tabs = [].slice.call(lab.querySelectorAll('[role=tab]')), q = function (s) { return lab.querySelector(s); };
    var field = q('[data-field]'), legend = q('[data-field-legend]');
    var MIX = { valid: 124, risky: 38, invalid: 26, unknown: 12 }, ORDER = ['valid', 'risky', 'invalid', 'unknown'];
    var dots = [];
    ORDER.forEach(function (st) { for (var n = 0; n < MIX[st]; n++) dots.push(st); });
    var shuffled = dots.slice().sort(function () { return Math.random() - .5; });
    var cells = shuffled.map(function (st) { var i = document.createElement('i'); i.style.setProperty('--c', S[st].dot); i.dataset.s = st; field.appendChild(i); return i; });
    legend.innerHTML = ORDER.map(function (st) { return '<span data-l="' + st + '" style="--c:' + S[st].dot + '"><i></i>' + st[0].toUpperCase() + st.slice(1) + ' <b>' + Math.round(MIX[st] / 2) + '%</b></span>'; }).join('');
    var sorted = false;
    function sortField() { // noise → verdict: the same dots regroup by status
      if (sorted) return; sorted = true;
      dots.forEach(function (st, n) { cells[n].style.setProperty('--c', S[st].dot); cells[n].dataset.s = st; });
    }
    function select(st) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.state === st ? 'true' : 'false'); });
      var d = S[st];
      lab.style.setProperty('--s-surface', d.surface); lab.style.setProperty('--s-text', d.text); lab.style.setProperty('--s-icon', ICON[st]);
      var PATH = { valid: 'M5 12.5l4.5 4.5L19 7.5', risky: 'M12 6v8M12 18.5v.01', invalid: 'M7 7l10 10M17 7 7 17', unknown: 'M9.2 9.2a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9v.4M12 18.5v.01' };
      q('.px-result_icon').innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="' + d.text + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + PATH[st] + '"/></svg>';
      q('[data-r-title]').textContent = d.title; q('[data-r-email]').textContent = d.email;
      q('[data-r-chip]').className = 'px-chip is-' + st; q('[data-r-chip]').textContent = st;
      q('[data-r-desc]').textContent = d.desc;
      q('[data-r-signals]').innerHTML = d.signals.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      q('[data-r-surface]').textContent = d.surface; q('[data-r-text]').textContent = d.text;
      q('[data-r-sw-s]').style.background = d.surface; q('[data-r-sw-t]').style.background = d.text;
      q('[data-r-contrast]').textContent = contrast(d.surface, d.text).toFixed(1) + ' : 1';
      cells.forEach(function (c) { var on = c.dataset.s === st; c.style.setProperty('--o', sorted && !on ? .18 : 1); c.style.setProperty('--k', sorted && on ? 1 : .86); });
      [].forEach.call(legend.children, function (l) { l.classList.toggle('is-dim', sorted && l.dataset.l !== st); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sortField(); select(t.dataset.state); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
        var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click();
      });
    });
    select('valid');
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      setTimeout(function () { sortField(); select(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0].dataset.state); }, reduced ? 0 : 700);
    }, { threshold: .4 }).observe(field);
  }

  /* ---------- helpers ---------- */
  function whenSeen(el, fn, th) { if (!el) return; new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th || .35 }).observe(el); }

  /* ---------- overview: counters ---------- */
  document.querySelectorAll('.px-facts [data-count]').forEach(function (b) {
    var to = +b.dataset.count; if (reduced) return; b.textContent = '0';
    whenSeen(b, function () { var t0 = performance.now(); (function f(t) { var p = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0); });
  });

  /* ---------- architecture map ---------- */
  var map = document.querySelector('[data-map]');
  if (map) {
    var mBtns = [].slice.call(map.querySelectorAll('button')), mImg = document.querySelector('[data-map-img]'), mScr = mImg.closest('.px-arch_screen');
    var mT = document.querySelector('[data-map-title]'), mN = document.querySelector('[data-map-note]'), mAuto = !reduced, mI = 0, mTimer;
    mBtns.forEach(function (b) { var im = new Image(); im.src = ASSET('media/screens/' + b.dataset.screen + '.webp'); });
    var showMap = function (i) {
      mI = i; var b = mBtns[i];
      mBtns.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      mT.textContent = b.dataset.title; mN.textContent = b.dataset.note;
      mScr.classList.add('is-swap');
      setTimeout(function () {
        mImg.src = ASSET('media/screens/' + b.dataset.screen + '.webp'); mImg.alt = 'Proofy ' + b.dataset.title + ' workspace';
        mImg.style.height = 'auto'; mScr.classList.remove('is-swap');
      }, reduced ? 0 : 260);
    };
    mBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { mAuto = false; showMap(i); });
      b.addEventListener('mouseenter', function () { mAuto = false; showMap(i); });
      b.addEventListener('keydown', function (e) { var k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!k) return; e.preventDefault(); var n = (i + k + mBtns.length) % mBtns.length; mBtns[n].focus(); mAuto = false; showMap(n); });
    });
    whenSeen(map, function () { mTimer = setInterval(function () { if (mAuto) showMap((mI + 1) % mBtns.length); else clearInterval(mTimer); }, 3200); });
  }

  /* ---------- design system: colour scales (Figma variables) ---------- */
  var SCALES = {
    green: ['#EBF9F1', '#D2F3E0', '#A9E8C3', '#82DDA8', '#5DD38C', '#43C982', '#32B767', '#23914F', '#18794E', '#0F4D32'],
    ink: ['#F8F8FB', '#F4F5F9', '#E3E3E9', '#C9C9D1', '#A8A8B1', '#8B8B92', '#6B6B73', '#55555E', '#2E2E33', '#171718'],
    amber: ['#FFFAEB', '#FFF5D9', '#FFE7A6', '#FFD873', '#FFCB4A', '#FFBE21', '#E5A000', '#B37A00', '#805400', '#4D3300'],
    red: ['#FFF6F6', '#FDE3E4', '#FAC2C4', '#F5979B', '#F07278', '#ED5359', '#D63E45', '#B52D38', '#8C2029', '#5E151C'],
    blue: ['#F1F6FC', '#DDE8F7', '#B9D0EE', '#8FB3E2', '#6593D3', '#4677C2', '#3A67A8', '#315D91', '#244670', '#172E4A'],
    purple: ['#FAF3FD', '#F2E1F8', '#E4C2F0', '#D29CE5', '#C07AD9', '#AE5ACC', '#9446B1', '#76378D', '#582969', '#3A1B45']
  };
  var STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  var scalesEl = document.querySelector('[data-scales]'), copyNote = document.querySelector('[data-copy-note]');
  if (scalesEl) {
    scalesEl.innerHTML = Object.keys(SCALES).map(function (k) {
      return '<div class="px-scale_row"><span>' + k + '</span>' + SCALES[k].map(function (c, i) {
        return '<button type="button" style="--c:' + c + ';--t:' + (i < 5 ? '#171718' : '#fff') + '" data-step="' + STEPS[i] + '" data-hex="' + c + '" aria-label="' + k + '/' + STEPS[i] + ' ' + c + '"></button>';
      }).join('') + '</div>';
    }).join('');
    scalesEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var done = function () { scalesEl.querySelectorAll('.is-copied').forEach(function (x) { x.classList.remove('is-copied'); }); b.classList.add('is-copied'); copyNote.textContent = 'Copied ' + b.getAttribute('aria-label'); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.hex).then(done, done); else done();
    });
  }
  var dsSeg = document.querySelector('[data-ds-states]'), comp = document.querySelector('[data-ds-comp]');
  if (dsSeg) {
    var FILL = { ph: ['Enter email address', 'hello@example.com'], ph2: ['Select a list', 'Marketing list'], ph3: ['Choose file', 'contacts.csv'] };
    var setDs = function (st) {
      dsSeg.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-checked', x.dataset.s === st ? 'true' : 'false'); });
      comp.dataset.state = st;
      Object.keys(FILL).forEach(function (k) { comp.querySelector('[data-' + k + ']').textContent = FILL[k][st === 'filled' ? 1 : 0]; });
    };
    dsSeg.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { dsAuto = false; setDs(b.dataset.s); }); });
    var dsAuto = !reduced, dsOrder = ['default', 'hover', 'focus', 'filled', 'error', 'disabled'], dsI = 0;
    whenSeen(comp, function () { var t = setInterval(function () { if (!dsAuto) return clearInterval(t); dsI = (dsI + 1) % dsOrder.length; setDs(dsOrder[dsI]); }, 1800); });
  }

  /* ---------- bulk verification demo ---------- */
  var flow = document.querySelector('[data-flow]');
  if (flow) {
    var panes = [].slice.call(flow.querySelectorAll('[data-pane]')), steps = [].slice.call(flow.querySelectorAll('[data-step]'));
    var drop = flow.querySelector('[data-drop]'), bar = flow.querySelector('[data-bar]'), pct = flow.querySelector('[data-pct]');
    var checks = [].slice.call(flow.querySelectorAll('[data-c]')), fileName = flow.querySelector('.px-file span');
    var RESULT = [['valid', 1412], ['risky', 318], ['invalid', 204], ['unknown', 66]], TOTAL = 2000, running = false, started = false;
    var go = function (n) {
      panes.forEach(function (p, i) { p.classList.toggle('is-on', i === n); });
      steps.forEach(function (p, i) { p.classList.toggle('is-on', i <= n); });
    };
    var arc = function (a0, a1) { // semicircle gauge, angles 0..1 along the arc
      var R = 52, cx = 60, cy = 60, p = function (a) { var t = Math.PI * (1 - a); return [cx + R * Math.cos(t), cy - R * Math.sin(t)]; };
      var s0 = p(a0), s1 = p(a1); return 'M' + s0[0].toFixed(2) + ' ' + s0[1].toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + s1[0].toFixed(2) + ' ' + s1[1].toFixed(2);
    };
    var results = function () {
      go(2);
      var g = flow.querySelector('[data-gauge]'), acc = 0, html = '<path d="' + arc(0, 1) + '" stroke="#F4F5F9" stroke-width="12" fill="none" stroke-linecap="round"/>';
      RESULT.forEach(function (r) { var a = r[1] / TOTAL; html += '<path d="' + arc(acc + .004, acc + a - .004) + '" stroke="' + S[r[0]].dot + '" stroke-width="12" fill="none" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="transition:stroke-dashoffset .9s cubic-bezier(.2,.7,.1,1) ' + (acc * 1.2).toFixed(2) + 's"/>'; acc += a; });
      g.innerHTML = html;
      requestAnimationFrame(function () { requestAnimationFrame(function () { g.querySelectorAll('path[pathLength]').forEach(function (pth) { pth.style.strokeDashoffset = 0; }); }); });
      var score = flow.querySelector('[data-score]'), target = Math.round(RESULT[0][1] / TOTAL * 100), t0 = performance.now();
      (function f(t) { var p = Math.min(1, (t - t0) / 1200); score.textContent = Math.round(target * p) + '%'; if (p < 1 && !reduced) requestAnimationFrame(f); else score.textContent = target + '%'; })(t0);
      var bd = flow.querySelector('[data-breakdown]');
      bd.innerHTML = RESULT.map(function (r) { return '<li style="--c:' + S[r[0]].dot + '"><i></i><span>' + r[0][0].toUpperCase() + r[0].slice(1) + '</span><s style="--w:0%"></s><b>' + r[1].toLocaleString('en-US') + '</b></li>'; }).join('');
      setTimeout(function () { bd.querySelectorAll('s').forEach(function (x, i) { x.style.setProperty('--w', (RESULT[i][1] / TOTAL * 100) + '%'); }); }, 60);
      running = false;
    };
    var run = function (name) {
      if (running) return; running = true; started = true;
      fileName.textContent = name || 'newsletter-q4.csv';
      go(1); checks.forEach(function (c) { c.className = ''; }); bar.style.setProperty('--p', '0%'); pct.textContent = '0%';
      var dur = reduced ? 10 : 4200, t0 = performance.now();
      (function f(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 1.6);
        bar.style.setProperty('--p', (e * 100).toFixed(1) + '%'); pct.textContent = Math.round(e * 100) + '%';
        checks.forEach(function (c, i) { var a = i / checks.length, b = (i + 1) / checks.length; c.className = e >= b ? 'is-done' : e >= a ? 'is-run' : ''; });
        if (p < 1) requestAnimationFrame(f); else setTimeout(results, reduced ? 0 : 400);
      })(t0);
    };
    go(0);
    drop.addEventListener('click', function () { run(); });
    // a real file can be dropped: only its name is shown, the content is never read
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('is-over'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('is-over'); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('is-over'); var f = e.dataTransfer.files[0]; run(f ? f.name : null); });
    flow.querySelector('[data-restart]').addEventListener('click', function () { go(0); });
    whenSeen(flow, function () { setTimeout(function () { if (!started) run(); }, 1600); }, .5);
  }

  /* ---------- single verification (local sample rules, no network) ---------- */
  var tryForm = document.querySelector('[data-try]');
  if (tryForm) {
    var out = tryForm.querySelector('[data-try-out]'), input = tryForm.querySelector('input');
    var ROLE = /^(info|admin|support|sales|billing|contact|hello-team|office|marketing|noreply|no-reply|team)$/;
    var classify = function (v) {
      var m = /^([^\s@]+)@([^\s@]+\.[a-z]{2,})$/i.exec(v);
      if (!m) return ['invalid', 'Bad syntax', 'The address is not well formed, so no mail server can accept it.'];
      var local = m[1].toLowerCase(), dom = m[2].toLowerCase();
      if (/\.\.|^\.|\.$/.test(local)) return ['invalid', 'Bad syntax', 'Consecutive or edge dots are not allowed in the local part.'];
      if (/\.invalid$/.test(dom)) return ['invalid', 'Domain does not exist', 'There is no mail server behind this domain.'];
      if (/mailinator|tempmail|throwaway|disposable/.test(dom)) return ['risky', 'Disposable domain', 'A temporary inbox. It works today and disappears tomorrow.'];
      if (ROLE.test(local)) return ['risky', 'Role account', 'A shared inbox rather than a person. Deliverable, but engagement is usually low.'];
      if (/^example\.(com|org|net)$|\.example\.(com|org|net)$/.test(dom)) return ['valid', 'Deliverable', 'The mailbox exists and accepts mail. Safe to send.'];
      return ['unknown', 'No conclusive answer', 'This demo only knows reserved example domains, so other addresses stay unknown. Nothing was sent anywhere.'];
    };
    var PATH = { valid: 'M5 12.5l4.5 4.5L19 7.5', risky: 'M12 6v8M12 18.5v.01', invalid: 'M7 7l10 10M17 7 7 17', unknown: 'M9.2 9.2a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9v.4M12 18.5v.01' };
    var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    var answer = function (v) {
      var r = classify(v), st = r[0], d = S[st];
      out.innerHTML = '<div class="px-verdict" style="--sf:' + d.surface + '"><i><svg viewBox="0 0 24 24" fill="none" stroke="' + d.text + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + PATH[st] + '"/></svg></i><div><b>' + r[1] + '</b><span>' + esc(v) + '</span></div><em class="px-chip is-' + st + '">' + st + '</em><p>' + r[2] + '</p></div>';
    };
    tryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      tryForm.classList.toggle('is-error', !v);
      if (!v) { input.focus(); return; }
      out.innerHTML = '<div class="px-verdict is-loading">Checking ' + esc(v) + '</div>';
      setTimeout(function () { answer(v); }, reduced ? 0 : 650);
    });
    input.addEventListener('input', function () { tryForm.classList.remove('is-error'); });
    whenSeen(tryForm, function () { if (!input.value) { input.value = 'hello@example.com'; answer('hello@example.com'); } }, .6);
  }

  /* ---------- API response typing ---------- */
  var code = document.querySelector('[data-code]');
  if (code) {
    var RESP = [
      { email: 'hello@example.com', result: 'deliverable', status: 'valid', score: 98, disposable: false, role: false, catch_all: false, mx: true, smtp: true },
      { email: 'info@example.org', result: 'risky', status: 'risky', score: 61, disposable: false, role: true, catch_all: true, mx: true, smtp: true },
      { email: 'old-list@example.invalid', result: 'undeliverable', status: 'invalid', score: 3, disposable: false, role: false, catch_all: false, mx: false, smtp: false }
    ];
    var hl = function (o) {
      return '<span class="p">GET /v2/verify?email=' + o.email + '</span>\n<span class="p">200 OK · 214 ms</span>\n\n{\n' + Object.keys(o).map(function (k) {
        var v = o[k], vs = typeof v === 'string' ? '<span class="s">"' + v + '"</span>' : '<span class="n">' + v + '</span>';
        return '  <span class="k">"' + k + '"</span>: ' + vs;
      }).join(',\n') + '\n}';
    };
    var ci = 0;
    var typeResp = function () {
      var full = hl(RESP[ci++ % RESP.length]), plain = full.replace(/<[^>]+>/g, ''), n = 0;
      if (reduced) { code.innerHTML = full; return setTimeout(typeResp, 5000); }
      (function step() {
        n += 3; // reveal by visible characters, keep the highlighting markup intact
        var vis = 0, outS = '', i = 0;
        while (i < full.length && vis < n) { if (full[i] === '<') { var j = full.indexOf('>', i); outS += full.slice(i, j + 1); i = j + 1; } else { outS += full[i++]; vis++; } }
        var opened = (outS.match(/<span/g) || []).length - (outS.match(/<\/span>/g) || []).length;
        code.innerHTML = outS + new Array(opened + 1).join('</span>') + '<span class="cur"></span>';
        if (vis < plain.length) setTimeout(step, 16); else setTimeout(typeResp, 4200);
      })();
    };
    whenSeen(code, typeResp, .4);
  }

  /* ---------- screen wall: two staggered rows, opposite drift, seamless loop, scroll adds momentum ---------- */
  var FLOWS = ['Workspaces', 'Integrations', 'Billing', 'Admin & email'];
  var WALL = [
    [['clean', 0, 'Clean'], ['pay', 2, 'Pay for checks'], ['apps', 1, 'Create new app'], ['files', 0, 'Files'], ['clients', 3, 'Clients for admin'], ['zapier', 1, 'Zapier overview'], ['newsletter', 3, 'Activation email']],
    [['verify', 0, 'Verify'], ['payhistory', 2, 'Payment history'], ['download', 0, 'Customize your download'], ['sync', 0, 'Sync'], ['snippet', 1, 'JavaScript widget'], ['payalert', 2, 'Payment completed'], ['clientcard', 3, 'Client card']]
  ];
  var wallEl = document.querySelector('[data-wall]'), filters = document.querySelector('[data-filters]');
  if (wallEl) {
    var items = [], rowsW = [];
    WALL.forEach(function (list, r) {
      var row = document.createElement('div'); row.className = 'px-wall_row';
      // three copies: the loop period is exactly one copy, and the window is always covered
      list.concat(list, list).forEach(function (x, k) {
        var fr = document.createElement('figure'); fr.className = 'px-wall_item'; fr.dataset.f = x[1];
        if (k >= list.length) fr.setAttribute('aria-hidden', 'true');
        fr.innerHTML = '<img src="' + ASSET('media/wall2/' + x[0] + '.webp') + '" alt="' + (k < list.length ? 'Proofy ' + x[2] : '') + '" decoding="async" draggable="false"><figcaption>' + x[2] + '</figcaption>';
        row.appendChild(fr); items.push(fr);
      });
      wallEl.appendChild(row);
      rowsW.push({ el: row, n: list.length, x: 0, period: 0, stagger: r ? .5 : 0, dir: r ? 1 : -1 });
    });
    filters.innerHTML = '<button type="button" aria-pressed="true" data-f="all">All</button>' + FLOWS.map(function (f, i) { return '<button type="button" aria-pressed="false" data-f="' + i + '">' + f + '</button>'; }).join('');
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filters.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      items.forEach(function (it) { var on = b.dataset.f === 'all' || it.dataset.f === b.dataset.f; it.classList.toggle('is-dim', !on); it.classList.toggle('is-hit', on && b.dataset.f !== 'all'); });
    });
    function measure() { // period = distance from the first card to the first card of the second copy
      rowsW.forEach(function (o) {
        var c = o.el.children, p = c[o.n].offsetLeft - c[0].offsetLeft; if (!p) return;
        var step = c[1].offsetLeft - c[0].offsetLeft;
        if (!o.period) o.x = -p - o.stagger * step; else o.x = o.x / o.period * p;
        o.period = p;
      });
    }
    function wrap(o) { if (!o.period) return; while (o.x <= -2 * o.period) o.x += o.period; while (o.x > -o.period) o.x -= o.period; }
    function paint() { rowsW.forEach(function (o) { wrap(o); o.el.style.transform = 'translate3d(' + o.x.toFixed(2) + 'px,0,0)'; }); }
    function move(dx) { rowsW.forEach(function (o) { o.x += dx; }); paint(); }
    measure(); paint();
    addEventListener('resize', function () { measure(); paint(); });
    var wallOn = false, hover = false, push = 0, speed = 0, lastY = scrollY, last = 0, drag = null;
    new IntersectionObserver(function (es) { wallOn = es[0].isIntersecting; if (!wallOn) push = 0; }, { rootMargin: '200px 0px' }).observe(wallEl);
    wallEl.addEventListener('pointerenter', function () { hover = true; });
    wallEl.addEventListener('pointerleave', function () { hover = false; });
    addEventListener('scroll', function () { var dy = Math.abs(scrollY - lastY); lastY = scrollY; if (wallOn) push = Math.min(push + dy * .004, .12); }, { passive: true });
    wallEl.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); move(-e.deltaX); } }, { passive: false });
    wallEl.addEventListener('pointerdown', function (e) { drag = { x: e.clientX }; wallEl.classList.add('is-drag'); wallEl.setPointerCapture(e.pointerId); });
    wallEl.addEventListener('pointermove', function (e) { if (!drag) return; move(e.clientX - drag.x); drag.x = e.clientX; });
    ['pointerup', 'pointercancel'].forEach(function (ev) { wallEl.addEventListener(ev, function () { drag = null; wallEl.classList.remove('is-drag'); }); });
    (function tick(t) {
      var dt = last ? Math.min(t - last, 34) : 16; last = t;
      if (wallOn && !drag && !reduced) {
        var target = (hover ? .008 : .03) + push;   // px per ms
        speed += (target - speed) * Math.min(1, dt / 220); // eased, so nothing ever jumps
        push *= Math.pow(.94, dt / 16);
        rowsW.forEach(function (o) { o.x += o.dir * speed * dt; });
        paint();
      }
      requestAnimationFrame(tick);
    })(0);
    // images arrive before the section is reached; re-measure once they have their size
    [].slice.call(wallEl.querySelectorAll('img')).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { if (!rowsW[0].period) { measure(); paint(); } }, { once: true }); });
  }

  /* ---------- reveals + nav ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.proofy-case [data-reveal]').forEach(function (n) { io.observe(n); });
  var nav = document.querySelector('.px-nav'), light = [].slice.call(document.querySelectorAll('[data-tone=light]'));
  function navState() {
    if (!nav) return;
    nav.classList.toggle('is-solid', scrollY > 40);
    var y = nav.offsetHeight / 2, on = false;
    light.forEach(function (z) { var r = z.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) on = true; });
    nav.classList.toggle('is-light', on);
  }
  addEventListener('scroll', navState, { passive: true }); navState();
})();
