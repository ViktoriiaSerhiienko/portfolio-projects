/* PioneerIP — Homepage Hero · Signal in Light
   Product walkthrough: Patent → Product discovery → Claim analysis → Reasoning → Evidence.
   Real patent US9668750B2 (stage 01); products, scores, reasoning and sources in 02–05 are anonymized example data.
   Autoplay loop, manual stage selection, pause/play,
   prefers-reduced-motion = static final state, ?s=1…5 = frozen stage for QA. */
(() => {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const $ = (s, r = hero) => r.querySelector(s);
  const $$ = (s, r = hero) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const freeze = Math.min(5, Math.max(0, parseInt(params.get('s') || '0', 10) || 0));

  const steps = $$('[data-go]');
  const toggle = $('[data-toggle]');
  const toggleLabel = $('[data-toggle-label]');
  const progress = $('[data-progress]');
  const copy = $('.walk_copy');
  const benefit = $('[data-benefit]');
  const detail = $('[data-detail]');
  const stage = $('[data-stage]');
  const typeEl = $('[data-type]');
  const rows = $$('.row');
  const chips = $$('.row > .score');
  const count = $('[data-count]');
  const thread = $('[data-thread]');
  const pE1 = $('[data-point="focus"]');
  const pSrc = $('[data-point="src"]');

  const COPY = [
    ['Put your patent to work.', 'Start from one granted patent. Its independent claims, the parts that define what it protects, are split into elements.'],
    ['See where value may be hiding.', 'Products on the market that may use the patented technology are found and scored. A score ranks what to investigate first.'],
    ['Focus on what carries weight.', 'The selected product is compared with every claim element in a claim chart.'],
    ['See why it may match.', 'Each element comes with reasoning in plain words that your experts can test.'],
    ['Decide with the sources at hand.', 'Every finding links to the public sources behind it. Your experts make the call.']
  ];
  const LIGHT = [['0vw', '0vh'], ['0vw', '0vh'], ['0vw', '0vh'], ['0vw', '0vh'], ['0vw', '0vh']]; // signature light motion postponed (brief §6)
  const STATE = ['is-s1', 'is-s2', 'is-s3', 'is-s4', 'is-s5', 'is-split', 'is-scored', 'is-selected'];
  const fullType = typeEl ? typeEl.dataset.type : '';

  /* ---------- Helpers ---------- */
  const countTo = (el, n, ms, suffix, instant) => {
    if (instant || ms <= 0) { el.textContent = n + suffix; return; }
    const t0 = performance.now();
    const tick = (t) => {
      const f = Math.min(1, (t - t0) / ms);
      const e = 1 - Math.pow(1 - f, 3);
      el.textContent = Math.round(n * e) + suffix;
      if (f < 1) setTimeout(() => tick(performance.now()), 30);
    };
    tick(t0);
  };
  const typeIn = (instant) => {
    if (!typeEl) return;
    if (instant) { typeEl.textContent = fullType; return; }
    let i = 0;
    const next = () => {
      typeEl.textContent = fullType.slice(0, ++i);
      if (i < fullType.length) timers.push(setTimeout(next, 900 / fullType.length));
    };
    next();
  };
  let timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* ---------- Stage timelines: [time ms, action(instant)] ---------- */
  const STAGES = [
    // 01 Patent — the real patent and its claims are on screen from frame 1; claim 1 is split into elements
    { dur: 3200, ev: [
      [0, () => hero.classList.add('is-s1')],
      [500, () => hero.classList.add('is-split')]
    ] },
    // 02 Product discovery — matches arrive, scores count up, one product is selected
    { dur: 4200, ev: [
      [0, (i) => {
        hero.classList.add('is-s2', 'is-split');
        rows.forEach((r, k) => { if (i) r.classList.add('is-in'); else timers.push(setTimeout(() => r.classList.add('is-in'), 160 + k * 90)); });
        countTo(count, 32, 800, '', i);
        chips.forEach((c, k) => { if (i) countTo(c, +c.dataset.n, 0, '%', true); else timers.push(setTimeout(() => countTo(c, +c.dataset.n, 600, '%'), 200 + k * 90)); });
      }],
      [1500, () => hero.classList.add('is-scored')],
      [2500, () => hero.classList.add('is-selected')]
    ] },
    { dur: 3800, ev: [[0, () => hero.classList.add('is-s3')]] },
    { dur: 4200, ev: [[0, () => { hero.classList.add('is-s4'); settlePoints(); }]] },
    { dur: 3400, ev: [[0, () => { hero.classList.add('is-s5'); settlePoints(); }]] }
  ];

  /* ---------- Player ---------- */
  let current = 0;       // 1…5
  let elapsed = 0;       // ms inside current stage
  let fired = 0;         // events fired in current stage
  let playing = false;
  let userPaused = false;
  let manual = false;    // a visitor picked a stage: autoplay stops after that stage, never takes control back
  let last = 0;
  let raf = 0;
  let fadeT = 0;
  const HOLD = 10000;     // final Evidence state stays readable before the loop restarts
  const FADE = 360;      // soft cross-fade back to stage 01

  const resetAll = () => {
    clearTimers();
    hidePoints();
    hero.classList.remove(...STATE);
    rows.forEach((r) => r.classList.remove('is-in'));
    chips.forEach((c) => { c.textContent = '0%'; });
    if (count) count.textContent = '0';
    if (typeEl) typeEl.textContent = '';
  };

  const setRail = (n, animate = true) => {
    steps.forEach((b, k) => {
      const on = k + 1 === n;
      b.classList.toggle('is-past', k + 1 < n);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    const [b, d] = COPY[n - 1];
    if (benefit.textContent !== b) {
      benefit.textContent = b; detail.textContent = d;
      copy.classList.remove('is-swap'); if (animate) { void copy.offsetWidth; copy.classList.add('is-swap'); }
    }
    const [lx, ly] = LIGHT[n - 1];
    hero.style.setProperty('--lx', lx); hero.style.setProperty('--ly', ly);
  };

  const setProgress = () => {
    const f = current ? (current - 1 + Math.min(1, elapsed / STAGES[current - 1].dur)) / 5 : 0;
    progress.style.setProperty('--p', f.toFixed(4));
  };

  const setMode = (mode) => {
    toggle.dataset.mode = mode;
    toggleLabel.textContent = { pause: 'Pause loop', play: 'Play loop', replay: 'Replay' }[mode];
    toggle.setAttribute('aria-label', { pause: 'Pause the looping product demonstration', play: 'Play the product demonstration loop', replay: 'Replay the product demonstration' }[mode]);
  };

  /* Apply stage n: stages before n complete instantly, n starts from 0 (or completes if `complete`). */
  const goTo = (n, complete = false, animate = true) => {
    hero.classList.add('is-jump');
    resetAll();
    for (let s = 1; s < n; s++) STAGES[s - 1].ev.forEach(([, fn]) => fn(true));
    current = n; elapsed = 0; fired = 0;
    setRail(n, animate);
    if (complete) { STAGES[n - 1].ev.forEach(([, fn]) => fn(true)); fired = STAGES[n - 1].ev.length; elapsed = STAGES[n - 1].dur; }
    void hero.offsetWidth;
    setTimeout(() => hero.classList.remove('is-jump'), 30);
    setProgress();
  };

  const loop = () => {
    if (!playing) return;
    const now = performance.now(); const dt = Math.min(120, now - last); last = now;
    elapsed += dt;
    const st = STAGES[current - 1];
    while (fired < st.ev.length && st.ev[fired][0] <= elapsed) { st.ev[fired][1](false); fired++; }
    if (elapsed >= st.dur) {
      if (manual) { elapsed = st.dur; setProgress(); playing = false; setMode('play'); return; }
      if (current < 5) { current++; elapsed = 0; fired = 0; setRail(current); }
      else if (elapsed >= st.dur + HOLD) { setProgress(); restart(); return; }
    }
    setProgress();
    raf = setTimeout(loop, 33);
  };

  /* Loop: hold the Evidence state, then cross-fade softly back to stage 01 and continue. */
  const restart = () => {
    hero.classList.add('is-fading');
    fadeT = setTimeout(() => {
      goTo(1);
      fadeT = setTimeout(() => {
        hero.classList.remove('is-fading');
        if (playing) { last = performance.now(); raf = setTimeout(loop, 33); }
      }, 60);
    }, FADE);
  };

  const play = () => {
    if (!current) goTo(1);
    playing = true; userPaused = false; setMode('pause');
    last = performance.now();
    clearTimeout(raf); raf = setTimeout(loop, 33);
  };
  const pause = (byUser) => {
    playing = false; clearTimeout(raf);
    if (fadeT) { clearTimeout(fadeT); fadeT = 0; if (hero.classList.contains('is-fading')) { goTo(1); hero.classList.remove('is-fading'); } }
    if (byUser) userPaused = true;
    setMode('play');
  };

  /* ---------- Points of light & connection (design space, unscaled px) ---------- */
  const offsetIn = (el, root) => { let y = 0; while (el && el !== root) { y += el.offsetTop; el = el.offsetParent; } return y; };
  // Points are never shown at an interim position: hide → wait until the layout under them has
  // settled (the 04→05 fold/fade transitions, fonts, resize) → place → fade in. The thread is drawn
  // only between the two final positions. Polled with setTimeout (rAF stalls in background tabs).
  let pointGen = 0;
  function hidePoints() {
    pointGen++;
    pE1.classList.remove('is-on'); pSrc.classList.remove('is-on'); stage.classList.remove('is-drawn');
  }
  function measurePoints() {
    const app = $('.app'); const src = $('.ev_card.is-on');
    // 05 folds the e3 quote away (the e3 row already carries it): anchor to the Reasoning label instead
    const e1 = hero.classList.contains('is-s5') ? $('.focus > .focus_label') : $('.focus_quote');
    if (!app || !e1 || !src) return null;
    // x: the claim-chart card's right border, in the window's native (unscaled) space
    // (layout offsets, not bounding boxes: independent of the scale transform and its timing)
    const col = $('.app_col.is-chart'); let x = col.offsetWidth, el = col;
    while (el && el !== app) { x += el.offsetLeft; el = el.offsetParent; }
    return [offsetIn(e1, app) + 8, offsetIn(src, app) + 16, x];
  }
  function settlePoints() {
    hidePoints();
    if (window.innerWidth < 992 || !hero.classList.contains('is-s4')) return;
    const gen = pointGen; let last = null, stable = 0; const t0 = performance.now();
    const tick = () => {
      if (gen !== pointGen) return;                       // superseded by a newer stage / reset
      const m = measurePoints(); if (!m) return;
      const same = last && Math.abs(m[0] - last[0]) < 0.5 && Math.abs(m[1] - last[1]) < 0.5 && Math.abs(m[2] - last[2]) < 0.5;
      stable = same ? stable + 1 : 0; last = m;
      if (stable < 4 && performance.now() - t0 < 1600) { setTimeout(tick, 40); return; }
      placePoints(m);
    };
    setTimeout(tick, 40);
  }
  function placePoints([y1, y2, x]) {
    // Points sit on the card's right border; the bracket runs inside the window's right padding
    pE1.style.setProperty('--y', y1 + 'px'); pE1.style.setProperty('--x', x + 'px');
    pSrc.style.setProperty('--y', y2 + 'px'); pSrc.style.setProperty('--x', x + 'px');
    const out = 12;
    thread.setAttribute('d', `M${x + 4} ${y1}H${x + out}V${y2}H${x + 4}`);
    const len = Math.round(thread.getTotalLength());
    const ms = reduce.matches ? 0 : Math.round(len * 2.2);  // constant speed ≈ 0.45 px/ms
    thread.style.setProperty('--len', len);
    stage.style.setProperty('--draw', ms + 'ms');
    stage.style.setProperty('--src-delay', ms + 'ms');
    void stage.offsetWidth;                                // commit positions before fading in
    if (hero.classList.contains('is-s4')) pE1.classList.add('is-on');
    if (hero.classList.contains('is-s5')) { stage.classList.add('is-drawn'); pSrc.classList.add('is-on'); }
  }

  /* ---------- Scale the product to its column ---------- */
  // Width-based scale, capped so the whole window (Evidence + disclaimer) fits the first screen.
  // Floor keeps the UI legible; below it the window may extend past the fold.
  // Width-based scale, capped so the whole window (Evidence + disclaimer) fits the first screen.
  // Floor keeps the UI legible; below it the window may extend past the fold.
  const K_MIN = 0.78, FOLD_GAP = 24;
  const fit = () => {
    stage.style.width = '';
    if (window.innerWidth < 992) { stage.style.setProperty('--k', '1'); stage.style.setProperty('--W', '1000'); return; }
    const colW = stage.clientWidth;
    const kW = colW / 1000;
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const kH = (window.innerHeight - top - FOLD_GAP) / 540;
    // Height follows k; the window always spans the full column — extra width goes to the app's main area
    const k = Math.min(kW, Math.max(kH, K_MIN));
    stage.style.setProperty('--k', k.toFixed(4));
    stage.style.setProperty('--W', (colW / k).toFixed(1));
  };

  /* ---------- Dawn light: one source, anchored to the product (it sits in the light) ---------- */
  const canvas = $('[data-field]');
  const light = $('.hero_light');
  // Mobile/tablet: peak at the right edge, lower part of the first screen (product's top-right), ≤ 80 % of the viewport
  const mobilePeak = (fr, hb) => Math.min(fr.top - hb.top + 0.12 * fr.height, 0.8 * window.innerHeight);
  const placeLight = () => {
    const hb = hero.getBoundingClientRect();
    const fr = (window.innerWidth >= 992 ? $('.stage_frame') : stage).getBoundingClientRect();
    const W = hb.width;
    let D, cx, cy;
    if (window.innerWidth >= 992) {
      D = Math.min(3200, Math.max(2.2 * fr.width, 1.6 * W));
      cx = fr.right - hb.left + 0.045 * W;              // rose core just outside the product's lower-right edge
      cy = Math.min(fr.bottom - hb.top - 0.1 * fr.height, 0.9 * window.innerHeight); // core stays in the first screen (hero starts at the page top)        // the light rises behind and around the product
    } else {
      D = Math.max(1.5 * W, 640);
      cx = 1.03 * W;                                     // enters from the right edge, inside the first screen
      cy = mobilePeak(fr, hb);                           // at the product's top-right, where dots peak too
    }
    light.style.width = light.style.height = D + 'px';
    light.style.left = (cx - D / 2) + 'px';
    light.style.top = (cy - D / 2) + 'px';
  };

  /* ---------- Gradient Field (diagonal): uniform 14 px grid, Ø 1.7 px, only opacity changes.
     Peak 80 % at the right edge mid-height (beside the product, toward the light), linear falloff to ≈0 at the
     top-left. Soft 2-cell clear zones around the H1, the description and behind the product. ---------- */
  const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const drawField = () => {
    if (!canvas) return;
    placeLight();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = hero.clientWidth, H = hero.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const hb = hero.getBoundingClientRect();
    const box = (el, p) => { const r = el.getBoundingClientRect(); return [r.left - hb.left - p, r.top - hb.top - p, r.right - hb.left + p, r.bottom - hb.top + p]; };
    const sd = (x, y, R) => { const dx = Math.max(R[0] - x, 0, x - R[2]), dy = Math.max(R[1] - y, 0, y - R[3]); return Math.hypot(dx, dy); };
    const desk = window.innerWidth >= 992;
    // Mobile: clear zones hug each text line (1-cell soft edge) so dots show in margins and between blocks
    const lines = (el, p) => { const rg = document.createRange(); rg.selectNodeContents(el); return Array.from(rg.getClientRects()).filter((r) => r.width > 2).map((r) => [r.left - hb.left - p, r.top - hb.top - p, r.right - hb.left + p, r.bottom - hb.top + p]); };
    const clears = desk
      ? [box($('.hero_title'), 14), box($('.hero_aside'), 14), box($('.stage_frame'), 14), box($('.nav_cta'), 18)]
      : [box($('.nav_cta'), 8), ...lines($('.hero_title'), 4), ...lines($('.hero_description'), 4), box($('.text-link'), 6), box(stage, 8), ...lines($('.walk_benefit'), 4), ...lines($('.walk_detail'), 4), box($('.walk_list'), 4), box($('.walk_toggle'), 4)];
    const VH = Math.min(H, Math.max(window.innerHeight, 600));
    // Peak on the VISIBLE right zone (right of the product, below the description), falling off linearly
    // toward the top-left corner: ≈0 at the logo/H1 start, ≈15–25 % of the peak in the walkthrough column.
    const sr = stage.getBoundingClientRect();
    const px = desk ? 0.985 * W : W - 7, py = desk ? 0.5 * VH : mobilePeak(sr, hb), reach = Math.hypot(px, py);
    const G = 14, EDGE = desk ? 28 : 14, DOT = 0.85, HI = 0.8;
    const NAVH = (document.querySelector('.hero_nav') || {}).offsetHeight || 0;
    ctx.fillStyle = 'rgb(252,219,230)';
    for (let y = G / 2; y < H; y += G) {
      for (let x = G / 2; x < W; x += G) {
        const dy = y > py && !desk ? (y - py) * 0.45 : y - py;   // mobile: field carries on down to the walkthrough
        const d = Math.min(1, Math.hypot(x - px, dy) / reach);
        let a = HI * (1 - d);
        a *= smooth(NAVH - 6, NAVH + 30, y);                // header band stays clean: no dots under the nav or "Log in"
        for (const R of clears) { a *= smooth(0, EDGE, sd(x, y, R)); if (a <= 0) break; }
        if (a <= 0.01) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(x, y, DOT, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- Events ---------- */
  steps.forEach((b) => b.addEventListener('click', () => {
    const n = +b.dataset.go;
    if (reduce.matches) { goTo(n, true); toggle.hidden = true; return; }
    pause(false); manual = true; goTo(n); play();   // manual mode: play this stage, then stop
  }));
  toggle.addEventListener('click', () => {
    if (toggle.dataset.mode === 'pause') pause(true);
    else { manual = false; play(); }                 // Play resumes the loop from where it stands
  });
  $('[data-replay]').addEventListener('click', () => {
    const demo = document.getElementById('how-it-works');
    const r = demo.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) demo.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
    if (reduce.matches) { goTo(1, true); return; }
    pause(false); manual = false; goTo(1); play();
  });

  let resizeT;
  window.addEventListener('resize', () => {
    fit();
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { drawField(); if (current >= 4) settlePoints(); }, 120);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) pause(false);
    else if (!document.hidden && !playing && !manual && !userPaused && !freeze && !reduce.matches && visible) play();
  });

  /* ---------- Input modality: focus rings for keyboard users only ---------- */
  const setInput = (m) => document.documentElement.setAttribute('data-input', m);
  window.addEventListener('pointerdown', () => setInput('pointer'), { passive: true, capture: true });
  window.addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') setInput('keyboard'); }, { capture: true });

  /* ---------- CTA variant: B (default) or ?cta=a (reference) ---------- */
  const ctaMode = new URLSearchParams(location.search).get('cta') === 'a' ? 'a' : 'b';
  hero.dataset.cta = ctaMode;
  // Sticky header CTA: B swaps "Log in" → "Book a Demo"; the reference version A keeps "Request a Demo"
  if (ctaMode === 'a') document.querySelector('.is-nav-cta').textContent = 'Request a Demo';
  const navEl = document.querySelector('.hero_nav');
  const setNavH = () => hero.style.setProperty('--navh', navEl.offsetHeight + 'px');
  setNavH(); window.addEventListener('resize', setNavH);
  const heroCta = document.querySelector('[data-hero-cta]');
  if (ctaMode === 'b' && heroCta && 'IntersectionObserver' in window) {
    // Swap "Log in" → "Request a Demo" only once the Hero CTA has scrolled out above the header
    new IntersectionObserver(([e]) => {
      navEl.classList.toggle('is-past-cta', !e.isIntersecting && e.boundingClientRect.top < 0);
    }, { rootMargin: `-${navEl.offsetHeight}px 0px 0px 0px` }).observe(heroCta);
  }

  /* ---------- Mobile header: background once scrolled; burger menu ---------- */
  const nav = document.querySelector('.hero_nav'); const burger = document.querySelector('[data-burger]');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (burger) burger.addEventListener('click', () => { const open = !nav.classList.contains('is-open'); nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });

  // Any change to the window's layout box (scale, native width, fonts) re-anchors the points
  if ('ResizeObserver' in window) { let rw = 0, rh = 0; new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (Math.abs(width - rw) < 1 && Math.abs(height - rh) < 1) return; rw = width; rh = height; if (hero.classList.contains('is-s4')) settlePoints(); }).observe($('.app')); }

  /* ---------- Init ---------- */
  let visible = true;
  fit();
  if (freeze) {
    goTo(freeze, true, false); setMode('play'); manual = true;
  } else if (reduce.matches) {
    goTo(5, true, false); toggle.hidden = true; manual = true;
  } else {
    goTo(1);
    setMode('pause');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !playing && !manual && !userPaused) play();
        else if (!visible && playing) pause(false);
      }, { threshold: 0.2 }).observe(stage);
    } else play();
  }
  settlePoints();
  setTimeout(drawField, 0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); drawField(); settlePoints(); });
})();
