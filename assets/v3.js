/* INDURKAR V3 — 2030 cinematic bundle */

/* ===== lane-02-hero.js ===== */
;(function(){
/* ============================================================================
   LANE 02/12 · V3 HERO JS — Indurkar Dental Clinic, Nanded
   Vanilla, no dependencies. One rAF loop drives: molar tilt (mouse + touch),
   depth parallax, orbital satellites, particle field, magnetic CTAs.
   - Transform/opacity only · lerp-smoothed · pauses offscreen / tab hidden
   - prefers-reduced-motion: everything static, status pill still live
   - Live open status in Asia/Kolkata (clinic hours 9:00–22:00, every day)
   Safe to load twice / alongside site.js (own data-hero3-* hooks only).
   ========================================================================== */
(function () {
  "use strict";

  var hero = document.querySelector("[data-hero3]");
  if (!hero || hero.dataset.hero3Init) return;
  hero.dataset.hero3Init = "1";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- Live open status (Asia/Kolkata, 9 AM–10 PM daily) ---------- */
  var statusEl = hero.querySelector("[data-hero3-status]");
  var statusLabel = hero.querySelector("[data-hero3-status-label]");

  function istMinutes() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) {
        if (p.type === "hour") h = parseInt(p.value, 10) % 24;
        if (p.type === "minute") m = parseInt(p.value, 10);
      });
      return h * 60 + m;
    } catch (e) {
      var d = new Date();
      return d.getHours() * 60 + d.getMinutes();
    }
  }

  function istClock(mins) {
    var h24 = Math.floor(mins / 60), m = mins % 60;
    var suffix = h24 >= 12 ? "PM" : "AM";
    var h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + suffix;
  }

  function renderStatus() {
    if (!statusEl || !statusLabel) return;
    var mins = istMinutes();
    var open = mins >= 9 * 60 && mins < 22 * 60;
    statusEl.dataset.state = open ? "open" : "closed";
    statusLabel.textContent = open
      ? "Open now · " + istClock(mins) + " IST · Closes 10 PM"
      : (mins < 9 * 60
          ? "Closed · Opens today at 9 AM"
          : "Closed · Opens tomorrow at 9 AM");
  }
  renderStatus();
  setInterval(renderStatus, 30000);

  /* ---------- Scene refs ---------- */
  var stage = hero.querySelector("[data-hero3-stage]");
  var tilt = hero.querySelector("[data-hero3-tilt]");
  var layers = Array.prototype.slice.call(hero.querySelectorAll("[data-hero3-depth]"));
  var satellites = Array.prototype.slice.call(hero.querySelectorAll("[data-hero3-satellite]"));
  var canvas = hero.querySelector("[data-hero3-particles]");

  /* Orbital satellite paths: elliptical, tilted, depth-scaled (2030 HUD feel).
     rx/ry are fractions of stage size; speed = rad/sec; phase offsets start. */
  var ORBITS = [
    { rx: 0.485, ry: 0.150, tilt: -0.24, speed: 0.34, phase: 0.6 },
    { rx: 0.435, ry: 0.135, tilt: 0.31, speed: -0.46, phase: 2.7 },
    { rx: 0.385, ry: 0.118, tilt: -0.52, speed: 0.58, phase: 4.6 }
  ];

  function placeSatellites(timeSec) {
    if (!stage) return;
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    satellites.forEach(function (el, i) {
      var o = ORBITS[i % ORBITS.length];
      var a = o.phase + timeSec * o.speed;
      var ex = Math.cos(a) * o.rx * w;
      var ey = Math.sin(a) * o.ry * h;
      var x = ex * Math.cos(o.tilt) - ey * Math.sin(o.tilt);
      var y = ex * Math.sin(o.tilt) + ey * Math.cos(o.tilt);
      var depth = (Math.sin(a) + 1) / 2; /* 0 = behind molar, 1 = in front */
      var scale = 0.55 + depth * 0.75;
      el.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) " +
        "translate(-50%,-50%) scale(" + scale.toFixed(3) + ")";
      el.style.opacity = (0.35 + depth * 0.65).toFixed(3);
      el.style.zIndex = depth > 0.5 ? "6" : "1";
    });
  }

  /* ---------- Particle field (sparse star-dust, capped for 60fps) ---------- */
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var particles = [];
  var heroW = 0, heroH = 0;

  function sizeCanvas() {
    if (!canvas || !ctx) return;
    var rect = hero.getBoundingClientRect();
    heroW = rect.width; heroH = rect.height;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(heroW * dpr);
    canvas.height = Math.round(heroH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = heroW < 640 ? 34 : 68;
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * heroW,
        y: Math.random() * heroH,
        r: 0.6 + Math.random() * 1.7,
        vy: -(0.05 + Math.random() * 0.22),
        vx: (Math.random() - 0.5) * 0.08,
        tw: Math.random() * Math.PI * 2,
        gold: Math.random() < 0.18
      });
    }
  }

  function drawParticles(timeSec) {
    if (!ctx) return;
    ctx.clearRect(0, 0, heroW, heroH);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!reduced) {
        p.y += p.vy; p.x += p.vx;
        if (p.y < -4) { p.y = heroH + 4; p.x = Math.random() * heroW; }
        if (p.x < -4) p.x = heroW + 4;
        if (p.x > heroW + 4) p.x = -4;
      }
      var alpha = 0.28 + 0.5 * (0.5 + 0.5 * Math.sin(p.tw + timeSec * 1.4));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? "rgba(233,200,122," + alpha.toFixed(3) + ")"
        : "rgba(196,181,253," + alpha.toFixed(3) + ")";
      ctx.fill();
    }
  }

  /* ---------- Pointer state: tilt + parallax (mouse and touch) ---------- */
  var targetX = 0, targetY = 0;   /* -1 … 1 */
  var currentX = 0, currentY = 0;
  var pointerActive = false;
  var lastPointerAt = 0;

  function onPointerMove(clientX, clientY) {
    var rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    targetY = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    pointerActive = true;
    lastPointerAt = performance.now();
  }

  if (!reduced) {
    hero.addEventListener("pointermove", function (e) {
      /* Touch: tilt follows the finger but never blocks vertical scroll
         (hero keeps default touch-action; we only read coordinates). */
      onPointerMove(e.clientX, e.clientY);
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      pointerActive = false;
    }, { passive: true });
    hero.addEventListener("pointerup", function (e) {
      if (e.pointerType !== "mouse") pointerActive = false;
    }, { passive: true });
  }

  function applyParallax() {
    if (tilt) {
      tilt.style.setProperty("--hero3-ry", (currentX * 7).toFixed(2) + "deg");
      tilt.style.setProperty("--hero3-rx", (-currentY * 5.5).toFixed(2) + "deg");
    }
    layers.forEach(function (el) {
      var depth = parseFloat(el.getAttribute("data-hero3-depth")) || 0;
      var px = (-currentX * depth).toFixed(1) + "px";
      var py = (-currentY * depth * 0.7).toFixed(1) + "px";
      if (el.classList.contains("hero3__aurora") || el.classList.contains("hero3__rating")) {
        /* These run CSS keyframe transforms; parallax rides in via vars. */
        el.style.setProperty("--hero3-px", px);
        el.style.setProperty("--hero3-py", py);
      } else {
        el.style.transform = "translate3d(" + px + "," + py + ",0)";
      }
    });
  }

  /* ---------- Magnetic CTAs (fine pointers only) ---------- */
  if (!reduced && finePointer) {
    Array.prototype.slice.call(hero.querySelectorAll("[data-hero3-magnetic]")).forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.setProperty("--hero3-mx", (dx * 6).toFixed(1) + "px");
        el.style.setProperty("--hero3-my", (dy * 5).toFixed(1) + "px");
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--hero3-mx", "0px");
        el.style.setProperty("--hero3-my", "0px");
      }, { passive: true });
    });
  }

  /* ---------- Main loop: runs only while hero is on screen ---------- */
  var running = false;
  var rafId = 0;
  var startAt = performance.now();

  function frame(now) {
    if (!running) return;
    var t = (now - startAt) / 1000;

    /* Idle sway when the pointer rests — the scene never feels frozen. */
    if (!pointerActive || now - lastPointerAt > 2600) {
      targetX = Math.sin(t * 0.42) * 0.34;
      targetY = Math.cos(t * 0.33) * 0.24;
    }
    currentX = lerp(currentX, targetX, 0.055);
    currentY = lerp(currentY, targetY, 0.055);

    applyParallax();
    placeSatellites(t);
    drawParticles(t);
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduced) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  sizeCanvas();
  placeSatellites(0);
  drawParticles(0);

  if (reduced) {
    /* Static scene: one painted frame, satellites parked, no loops. */
    applyParallax();
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !document.hidden) start();
        else stop();
      });
    }, { threshold: 0.04 });
    io.observe(hero);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else {
        var r = hero.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) start();
      }
    });
  } else {
    start();
  }

  /* Resize: rebuild particle field + re-seat satellites (debounced). */
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      sizeCanvas();
      placeSatellites(reduced ? 0 : (performance.now() - startAt) / 1000);
      if (reduced) drawParticles(0);
    }, 160);
  }, { passive: true });
})();

})();

/* ===== lane-03-transitions.js ===== */
;(function(){
/* ============================================================================
   INDURKAR DENTAL CLINIC — V3 LANE 03/12
   Preloader + page transitions + nav cinematic (2030 spatial / holographic)
   ----------------------------------------------------------------------------
   Load order: AFTER assets/site.js, as part of assets/v3.js (defer, in order).
   Zero markup edits: injects its own DOM, hooks existing classes only:
     .header#site-header .nav__link .mega .drawer#drawer .drawer-scrim
     .burger .hero-home [data-hero] .page-hero
   Behaviour:
     - First visit in session: branded preloader (orbital tooth draw, kinetic
       wordmark, % counter, HUD), max ~1.4s total, layered curtain reveal.
       Click / any key skips. sessionStorage => repeat visits skip it.
     - Internal link click: 3-panel wipe with destination label, then navigate.
       Arriving page plays the matching reveal wipe. Capture-phase handler
       supersedes the v2 .page-veil handler in site.js (no double navigation).
     - Hero entrance: adds .v3-hero-in as the curtain lifts (also fixes the
       v2 bug where home [data-hero] never revealed: ".hero.is-in" never
       matched ".hero-home").
     - prefers-reduced-motion: no preloader, no wipe, instant everything.
     - BFCache-safe (pageshow), double-init guarded, failsafes everywhere:
       content is never trapped behind an overlay.
   Real facts only in HUD copy: Nanded · open daily 9 AM-10 PM ·
   5.0 stars / 1,164 Google reviews (all verified on-site).
   ========================================================================== */
(function () {
  "use strict";
  if (window.__v3Transitions) return;
  window.__v3Transitions = true;

  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SEEN_KEY = "indurkar-v3-seen";
  var NAV_KEY = "indurkar-v3-nav";

  function store(op, key, val) {
    try {
      if (op === "get") return sessionStorage.getItem(key);
      if (op === "set") sessionStorage.setItem(key, val);
      if (op === "del") sessionStorage.removeItem(key);
    } catch (e) { /* private mode: preloader simply replays, never breaks */ }
    return null;
  }
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  var TOOTH_PATHS =
    '<path pathLength="100" d="M7 3.6C5.1 3.6 3.7 5.1 4 7.6c.2 1.9 1.1 3.4 1.5 6.3.3 2.4.8 5.9 2.3 5.9 1.4 0 1.4-3.3 4.2-3.3s2.8 3.3 4.2 3.3c1.5 0 2-3.5 2.3-5.9.4-2.9 1.3-4.4 1.5-6.3.3-2.5-1.1-4-3-4-1.9 0-2.9.9-5 .9s-3.1-.9-5-.9Z"/>' +
    '<path class="v3-tooth__fill" d="M7 3.6C5.1 3.6 3.7 5.1 4 7.6c.2 1.9 1.1 3.4 1.5 6.3.3 2.4.8 5.9 2.3 5.9 1.4 0 1.4-3.3 4.2-3.3s2.8 3.3 4.2 3.3c1.5 0 2-3.5 2.3-5.9.4-2.9 1.3-4.4 1.5-6.3.3-2.5-1.1-4-3-4-1.9 0-2.9.9-5 .9s-3.1-.9-5-.9Z"/>' +
    '<path class="v3-tooth__smile" pathLength="100" d="M3.2 18.8c2.6 1.7 5.6 2.6 8.8 2.6s6.2-.9 8.8-2.6"/>';

  /* ---------- shared state ---------- */
  var wipe = null, wipeLabel = null, navigating = false;

  function heroIn() {
    $$(".hero-home, .page-hero, .hero").forEach(function (h) {
      h.classList.add("v3-hero-in");
      h.classList.add("is-in"); /* satisfy any v2 .hero.is-in rules too */
    });
  }
  function ready() {
    root.classList.remove("v3-boot");
    root.classList.add("v3-ready");
    heroIn();
  }
  function unlock() {
    root.classList.remove("v3-preload", "v3-entering");
    root.style.overflow = "";
  }

  /* ---------- current-page nav marking (no markup edit) ---------- */
  function markCurrent() {
    var path = location.pathname.replace(/\/$/, "") || "/";
    var best = null, bestLen = -1;
    $$(".nav__link, .drawer__link").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split("#")[0].replace(/\/$/, "") || "/";
      var match = href === path || (href !== "/" && path.indexOf(href + "/") === 0);
      if (match && href.length > bestLen) { best = a; bestLen = href.length; }
    });
    if (!best) return;
    var href = (best.getAttribute("href") || "").split("#")[0];
    $$(".nav__link, .drawer__link").forEach(function (a) {
      if ((a.getAttribute("href") || "").split("#")[0] === href) {
        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");
        if (a.classList.contains("nav__link") && !$(".v3-nav-dot", a)) {
          var dot = doc.createElement("span");
          dot.className = "v3-nav-dot";
          dot.setAttribute("aria-hidden", "true");
          a.insertBefore(dot, a.firstChild);
        }
      }
    });
  }

  /* ---------- transition wipe (built once, reused) ---------- */
  function buildWipe() {
    if (wipe) return wipe;
    wipe = doc.createElement("div");
    wipe.className = "v3-wipe";
    wipe.setAttribute("aria-hidden", "true");
    wipe.innerHTML =
      '<div class="v3-wipe__panel v3-wipe__panel--a"></div>' +
      '<div class="v3-wipe__panel v3-wipe__panel--b"></div>' +
      '<div class="v3-wipe__panel v3-wipe__panel--c"></div>' +
      '<div class="v3-wipe__core"><div>' +
        '<div class="v3-wipe__mark"><svg viewBox="0 0 24 24" fill="none" ' +
          'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" ' +
          'stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M7 3.6C5.1 3.6 3.7 5.1 4 7.6c.2 1.9 1.1 3.4 1.5 6.3.3 2.4.8 5.9 2.3 5.9 1.4 0 1.4-3.3 4.2-3.3s2.8 3.3 4.2 3.3c1.5 0 2-3.5 2.3-5.9.4-2.9 1.3-4.4 1.5-6.3.3-2.5-1.1-4-3-4-1.9 0-2.9.9-5 .9s-3.1-.9-5-.9Z"/>' +
          '<path d="M3.2 18.8c2.6 1.7 5.6 2.6 8.8 2.6s6.2-.9 8.8-2.6"/>' +
        '</svg></div>' +
        '<div class="v3-wipe__label"></div>' +
        '<div class="v3-wipe__hud">Indurkar Dental Clinic · Nanded</div>' +
      '</div></div>';
    doc.body.appendChild(wipe);
    wipeLabel = $(".v3-wipe__label", wipe);
    return wipe;
  }

  function closeDrawer() {
    var drawer = $(".drawer"), scrim = $(".drawer-scrim"), burger = $(".burger");
    if (drawer) drawer.classList.remove("is-open");
    if (scrim) scrim.classList.remove("is-open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    doc.body.classList.remove("is-locked");
  }

  function navigate(url, label) {
    if (navigating) return;
    navigating = true;
    store("set", NAV_KEY, label || "");
    store("set", SEEN_KEY, "1");
    closeDrawer();
    buildWipe();
    if (wipeLabel) wipeLabel.textContent = label || "";
    root.style.overflow = "hidden";
    wipe.classList.add("is-active");
    /* force reflow so the cover transition runs from scaleY(0) */
    void wipe.offsetWidth;
    wipe.classList.add("is-covering");
    var done = false;
    function go() {
      if (done) return;
      done = true;
      location.assign(url);
    }
    setTimeout(go, 660);          /* panels covered (~.52s + .12s stagger) */
    setTimeout(go, 1400);         /* absolute failsafe */
  }

  function playEnterReveal(label) {
    buildWipe();
    if (wipeLabel) wipeLabel.textContent = label || "";
    wipe.classList.add("is-active", "is-covering");
    /* swap the CSS first-paint curtain for the real panels, same colour */
    unlock();
    root.style.overflow = "hidden";
    ready();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wipe.classList.remove("is-covering");
        wipe.classList.add("is-revealing");
        setTimeout(function () {
          wipe.classList.remove("is-active", "is-revealing");
          root.style.overflow = "";
        }, 800);
      });
    });
  }

  /* ---------- preloader ---------- */
  function playPreloader() {
    root.classList.add("v3-boot");
    var trail = doc.createElement("div");
    trail.className = "v3-pre-trail";
    trail.setAttribute("aria-hidden", "true");

    var pre = doc.createElement("div");
    pre.className = "v3-pre";
    pre.setAttribute("aria-hidden", "true");
    var letters = "INDURKAR".split("").map(function (ch, i) {
      return '<span style="--i:' + i + '">' + ch + "</span>";
    }).join("");
    pre.innerHTML =
      '<span class="v3-pre__corner v3-pre__corner--tl"></span>' +
      '<span class="v3-pre__corner v3-pre__corner--tr"></span>' +
      '<span class="v3-pre__corner v3-pre__corner--bl"></span>' +
      '<span class="v3-pre__corner v3-pre__corner--br"></span>' +
      '<div class="v3-pre__hud v3-pre__hud--tl"><span class="v3-pre__dot"></span>' +
        "Open daily · 9 AM–10 PM</div>" +
      '<div class="v3-pre__hud v3-pre__hud--tr">Taroda Kh. Naka · Nanded</div>' +
      '<div class="v3-pre__hud v3-pre__hud--bl">5.0 ★ · 1,164 Google reviews</div>' +
      '<div class="v3-pre__hud v3-pre__hud--br">Call · 084838 38268</div>' +
      '<div class="v3-pre__stage">' +
        '<div class="v3-orbit">' +
          '<svg class="v3-orbit__arc" viewBox="0 0 100 100" aria-hidden="true">' +
            '<defs><linearGradient id="v3-holo-grad" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0" stop-color="#7E4FD6"/>' +
              '<stop offset=".55" stop-color="#E9C87A"/>' +
              '<stop offset="1" stop-color="#8FE3F2"/>' +
            "</linearGradient></defs>" +
            '<circle cx="50" cy="50" r="48.5" pathLength="100"/>' +
          "</svg>" +
          '<div class="v3-orbit__ring v3-orbit__ring--c"><span class="v3-orbit__sat v3-orbit__sat--cyan"></span></div>' +
          '<div class="v3-orbit__ring"><span class="v3-orbit__sat"></span></div>' +
          '<div class="v3-orbit__ring v3-orbit__ring--b"></div>' +
          '<div class="v3-orbit__core">' +
            '<svg class="v3-tooth" viewBox="0 0 24 24" aria-hidden="true">' +
              TOOTH_PATHS + "</svg>" +
          "</div>" +
        "</div>" +
        '<div class="v3-pre__word" aria-hidden="true">' + letters + "</div>" +
        '<div class="v3-pre__sub">Dental Clinic · Nanded</div>' +
        '<div class="v3-pre__dev" lang="mr">इंदूरकर दातांचा दवाखाना</div>' +
        '<div class="v3-pre__pct"><span class="v3-pre__num">0</span><small>%</small></div>' +
        '<div class="v3-pre__bar"><i></i></div>' +
      "</div>";

    doc.body.appendChild(trail);
    doc.body.appendChild(pre);
    /* real preloader now covers: drop the CSS first-paint curtain */
    root.classList.remove("v3-preload");
    root.style.overflow = "hidden";

    var num = $(".v3-pre__num", pre);
    var DURATION = 780; /* counter; + .62s curtain = ~1.4s total, hard cap */
    var start = null, finished = false, raf = 0;

    function setProgress(p) {
      pre.style.setProperty("--v3-p", p.toFixed(4));
      if (num) num.textContent = String(Math.round(p * 100));
    }
    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      setProgress(1);
      store("set", SEEN_KEY, "1");
      ready(); /* hero + header choreography starts as curtain lifts */
      pre.classList.add("is-leaving");
      trail.classList.add("is-leaving");
      setTimeout(function () {
        pre.remove(); trail.remove();
        root.style.overflow = "";
      }, 820);
    }
    function frame(now) {
      if (finished) return;
      if (start === null) start = now;
      var p = Math.min((now - start) / DURATION, 1);
      setProgress(1 - Math.pow(1 - p, 4)); /* easeOutQuart */
      if (p < 1) raf = requestAnimationFrame(frame);
      else setTimeout(finish, 70);
    }
    raf = requestAnimationFrame(frame);
    setTimeout(finish, 1100); /* failsafe: curtain always lifts */

    /* skip on intent */
    function skip() { finish(); }
    pre.addEventListener("pointerdown", skip);
    doc.addEventListener("keydown", skip, { once: true });
  }

  /* ---------- internal-link interception (capture: beats site.js veil) --- */
  function linkLabel(a) {
    var strong = $("strong", a);
    var text = (strong ? strong.textContent : a.textContent || "")
      .replace(/\s+/g, " ").trim();
    if (!text) {
      text = (a.getAttribute("aria-label") || "")
        .replace(/—.*$/, "").trim();
    }
    if (text.length > 44) text = text.slice(0, 44).trim() + "…";
    return text;
  }
  function onClick(e) {
    if (reduced || navigating) return;
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    if (a.hasAttribute("download") || a.hasAttribute("data-no-transition")) return;
    if (a.target && a.target !== "_self") return;
    var raw = a.getAttribute("href");
    if (!raw || raw.charAt(0) === "#") return;
    if (/^(tel:|mailto:|sms:|whatsapp:|javascript:)/i.test(raw)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (!/^https?:$/.test(url.protocol)) return;
    /* same page (only hash changes): let native anchor behaviour run */
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    e.stopPropagation(); /* site.js veil handler must not also navigate */
    navigate(url.href, linkLabel(a));
  }

  /* ---------- boot decision ---------- */
  function boot() {
    markCurrent();
    var navLabel = store("get", NAV_KEY);
    if (navLabel !== null) store("del", NAV_KEY);

    if (reduced) {
      unlock();
      ready();
      return;
    }
    doc.addEventListener("click", onClick, true);

    if (navLabel !== null) {           /* arrived via wipe: reveal */
      root.classList.add("v3-boot");
      playEnterReveal(navLabel);
    } else if (!store("get", SEEN_KEY)) { /* first visit this session */
      playPreloader();
    } else {                            /* repeat visit: instant */
      unlock();
      requestAnimationFrame(ready);
    }
  }

  /* BFCache restore: never come back covered / locked / hidden */
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    navigating = false;
    unlock();
    if (wipe) wipe.classList.remove("is-active", "is-covering", "is-revealing");
    $$(".v3-pre, .v3-pre-trail").forEach(function (n) { n.remove(); });
    ready();
  });

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* small public API for coordinator / other lanes */
  window.IndurkarV3 = window.IndurkarV3 || {};
  window.IndurkarV3.navigate = function (url, label) {
    if (reduced) { location.assign(url); return; }
    navigate(url, label || "");
  };
  window.IndurkarV3.heroIn = heroIn;
})();

})();

/* ===== lane-04-scroll.js ===== */
;(function(){
/* ==========================================================================
   LANE 04/12 — SMOOTH SCROLL + SCROLL CHOREOGRAPHY · 2030 SPATIAL LAYER
   Indurkar Dental Clinic · V3 · Vanilla, zero dependencies, no CDN.
   Load AFTER assets/site.js (defer, same order on every page).

   OWNERSHIP (no double-animation):
   Full mode (default): lane-04 owns reveal IO, counters, bars, ring,
   parallax. Coordinator must neutralise the 4 matching blocks in site.js —
   either delete them or add the 1-line guard `if(window.__lane04Owned)return;`
   at the top of revealIO callback / animateCounter / parallaxFrame
   (exact snippets in lane-04-notes.md). Everything else in site.js
   (drawer, accordion, cursor, veil, lightbox…) stays untouched.
   Compat mode: <html data-scroll-compat> — site.js keeps reveal/counters/
   bars/ring; lane-04 only adds smooth scroll, split-lines, masks,
   data-depth parallax, rail, HUD, section numbers, velocity. Never both.

   SMOOTH SCROLL: Lenis-style virtual scroll, hand-rolled. Wheel only,
   fine-pointer only; native scroll position is lerped (no body transform,
   so fixed header / sticky / IO / anchors / find-in-page all keep working).
   Touch, keyboard, scrollbar, pinch-zoom, nested scrollers: 100% native.
   Mobile momentum is already buttery — hijacking it is what causes jank.

   PERF: one rAF ticker, wake-on-demand (sleeps when settled), cached
   geometry (no getBoundingClientRect in the frame loop), transform /
   opacity / clip-path only, will-change added+removed, IO-gated work.
   ========================================================================== */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, win = window;
  if (root.classList.contains("lane04")) return;            // idempotent
  root.classList.add("js", "lane04");
  win.__lane04Owned = true;

  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var compat = root.hasAttribute("data-scroll-compat");
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var weakCPU = (navigator.hardwareConcurrency || 8) <= 4 ||
                (navigator.deviceMemory || 8) <= 3;
  var lite = saveData || weakCPU || innerWidth < 768;
  if (lite) root.classList.add("lane04-lite");
  if (compat) root.classList.add("lane04-compat");

  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var easeOutExpo = function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); };
  var hasIO = "IntersectionObserver" in win;

  /* Safety net FIRST: if anything below throws, content still appears. */
  setTimeout(function () {
    $$("[data-reveal],[data-img-mask],[data-split-lines],[data-kinetic],.section-label,.bars,.img-reveal")
      .forEach(function (el) { el.classList.add("is-inview"); });
  }, 3000);

  try { init(); } catch (err) {
    root.classList.remove("lane04", "lane04-smooth");       // fall back to site.css
    if (win.console) console.warn("[lane04] disabled:", err);
  }

  function init() {

  /* ======================================================================
     1. MASTER TICKER — one rAF for smooth scroll, parallax, scrub, pin,
        h-scroll-pin, velocity, progress, HUD. Sleeps when nothing moves.
     ====================================================================== */
  var ticker = { raf: null, last: 0, jobs: [] };
  function wake() {
    if (!ticker.raf && !doc.hidden) {
      ticker.last = performance.now();
      ticker.raf = requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    ticker.raf = null;
    var dt = clamp(now - ticker.last, 1, 50); ticker.last = now;
    var busy = false;
    for (var i = 0; i < ticker.jobs.length; i++) {
      if (ticker.jobs[i](dt, now)) busy = true;             // job returns "still busy"
    }
    if (busy) wake();
  }
  doc.addEventListener("visibilitychange", function () {
    if (doc.hidden && ticker.raf) { cancelAnimationFrame(ticker.raf); ticker.raf = null; }
    else { syncScroll(); wake(); }
  });

  /* ======================================================================
     2. SMOOTH SCROLL (wheel lerp) + anchor choreography + public API
     ====================================================================== */
  var smoothOn = finePointer && !reduced && !saveData;
  var targetY = win.scrollY || 0, currentY = targetY, velocity = 0;
  var animating = false, programmatic = null;               // {from,to,start,dur}
  var headerH = 76;

  function maxScroll() { return Math.max(0, root.scrollHeight - innerHeight); }
  function measureHeader() {
    var h = $(".header"); headerH = h ? h.offsetHeight : 76;
  }
  function syncScroll() {                                    // external scroll wins
    if (!animating && !programmatic) { targetY = currentY = win.scrollY || 0; }
  }
  if (smoothOn) root.classList.add("lane04-smooth");

  var NESTED = "[data-lenis-prevent],[data-scroll-prevent],.drawer,.search-overlay," +
               ".lightbox,.mega,textarea,select,.rail,.hscroll-pin__sticky";
  if (smoothOn) {
    addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.metaKey) return;                    // pinch-zoom: native
      if (doc.body.classList.contains("is-locked")) return;  // drawer/modal open
      if (e.target.closest && e.target.closest(NESTED)) return;
      var dy = e.deltaY, dx = e.deltaX;
      if (e.shiftKey && Math.abs(dx) > Math.abs(dy)) return; // horizontal intent
      if (e.deltaMode === 1) dy *= 33;                       // lines -> px
      else if (e.deltaMode === 2) dy *= innerHeight;         // pages -> px
      if (!dy) return;
      e.preventDefault();
      programmatic = null;
      targetY = clamp(targetY + dy, 0, maxScroll());
      animating = true; wake();
    }, { passive: false });
  }

  function scrollJob(dt) {
    var busy = false;
    if (programmatic) {
      var p = clamp((performance.now() - programmatic.start) / programmatic.dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 4);                       // easeOutQuart
      var prevY = currentY;
      currentY = programmatic.from + (programmatic.to - programmatic.from) * e;
      velocity = clamp((currentY - prevY) / Math.max(dt, 1) * 16.667, -90, 90);
      targetY = currentY;
      if (p >= 1) { var done = programmatic.onDone; programmatic = null; if (done) done(); }
      else busy = true;
      win.scrollTo(0, currentY);
    } else if (animating) {
      var alpha = 1 - Math.pow(1 - 0.088, dt / 16.667);     // frame-rate independent lerp
      var prev = currentY;
      currentY += (targetY - currentY) * alpha;
      if (Math.abs(targetY - currentY) < 0.35) { currentY = targetY; animating = false; }
      else busy = true;
      velocity = (currentY - prev) / Math.max(dt, 1) * 16.667; // px per frame
      win.scrollTo(0, currentY);
    } else {
      velocity *= 0.9;
      if (Math.abs(velocity) > 0.05) busy = true;            // let skew settle
    }
    return busy;
  }
  ticker.jobs.push(scrollJob);

  /* Keyboard / touch interrupt: native input always wins over the lerp. */
  addEventListener("keydown", function (e) {
    if (/input|textarea|select/i.test(doc.activeElement.tagName)) return;
    if ([" ","ArrowDown","ArrowUp","PageDown","PageUp","Home","End"].indexOf(e.key) > -1) {
      animating = false; programmatic = null;
      requestAnimationFrame(syncScroll);
    }
  });
  addEventListener("touchstart", function () {
    animating = false; programmatic = null;
  }, { passive: true });

  /* Native scroll (touch/keyboard/scrollbar) — resync + wake choreography */
  var lastNativeY = win.scrollY || 0, lastNativeT = performance.now();
  addEventListener("scroll", function () {
    var y = win.scrollY || 0, now = performance.now();
    if (!animating && !programmatic) {
      var dt = Math.max(now - lastNativeT, 1);
      velocity = clamp((y - lastNativeY) / dt * 16.667, -90, 90);
      targetY = currentY = y;
    }
    lastNativeY = y; lastNativeT = now;
    wake();
  }, { passive: true });

  function scrollToY(y, opts) {
    opts = opts || {};
    y = clamp(y, 0, maxScroll());
    if (reduced || opts.immediate) {
      programmatic = null; animating = false;
      targetY = currentY = y; win.scrollTo(0, y); wake();
      if (opts.onDone) opts.onDone();
      return;
    }
    var dist = Math.abs(y - (win.scrollY || 0));
    programmatic = {
      from: win.scrollY || 0, to: y, start: performance.now(),
      dur: opts.duration || clamp(520 + dist * 0.42, 620, 1350),
      onDone: opts.onDone
    };
    animating = false; wake();
  }
  function scrollToEl(el, opts) {
    opts = opts || {};
    var y = el.getBoundingClientRect().top + (win.scrollY || 0) -
            (opts.offset != null ? opts.offset : headerH + 14);
    scrollToY(y, opts);
  }

  /* Anchor links: lerp to target, keep hash + focus (a11y), never trap. */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var id = a.getAttribute("href").slice(1);
    if (!id) { e.preventDefault(); scrollToY(0); return; }
    var el = doc.getElementById(id);
    if (!el) return;                                         // let browser handle
    e.preventDefault();
    try { history.pushState(null, "", "#" + id); } catch (err) {}
    scrollToEl(el, { onDone: function () {
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }});
  });
  /* Back-to-top: capture phase beats site.js smooth scrollTo. */
  var backTop = $(".back-top");
  if (backTop) backTop.addEventListener("click", function (e) {
    e.stopImmediatePropagation(); e.preventDefault(); scrollToY(0);
  }, true);
  /* Cross-page hash landing: correct for sticky header once. */
  if (location.hash.length > 1) {
    var hashEl = doc.getElementById(location.hash.slice(1));
    if (hashEl) requestAnimationFrame(function () {
      scrollToEl(hashEl, { immediate: true });
    });
  }

  /* Public API for coordinator / other lanes */
  win.IndurkarScroll = {
    scrollTo: function (t, opts) {
      if (typeof t === "number") scrollToY(t, opts);
      else { var el = typeof t === "string" ? $(t) : t; if (el) scrollToEl(el, opts); }
    },
    stop: function () { animating = false; programmatic = null; syncScroll(); },
    get velocity() { return velocity; },
    get y() { return win.scrollY || 0; },
    smooth: smoothOn, lite: lite, compat: compat
  };

  /* ======================================================================
     3. GEOMETRY CACHE — parallax / scrub / pin / h-pin read from here,
        never from layout inside the frame loop.
     ====================================================================== */
  var scrubEls = [];   // {el, top, height, kind, factor…}
  function cacheGeometry() {
    measureHeader();
    var y = win.scrollY || 0;
    layoutPins(); layoutHPins();   /* heights first: they shift everything below */
    scrubEls.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      s.top = r.top + y; s.height = r.height; s.width = r.width;
    });
    if (heroEl) heroH = heroEl.offsetHeight;
  }
  var resizeT = null;
  addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      lite = saveData || weakCPU || innerWidth < 768;
      root.classList.toggle("lane04-lite", lite);
      targetY = clamp(targetY, 0, maxScroll()); syncScroll();
      cacheGeometry(); resplitLines(); wake();
    }, 160);
  }, { passive: true });
  addEventListener("load", function () { cacheGeometry(); wake(); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () {
    cacheGeometry(); resplitLines(true); wake();
  });

  /* ======================================================================
     4. REVEAL — IO once, row-aware diagonal stagger, cleanup after.
        Full mode only; compat mode leaves site.js IO in charge.
     ====================================================================== */
  function staggerGroups() {
    $$("[data-reveal-group]").forEach(function (group) {
      var kids = $$("[data-reveal]", group);
      var rows = {};
      kids.forEach(function (el) {
        var t = Math.round(el.offsetTop / 10) * 10;
        rows[t] = (rows[t] || 0);
        el._col = rows[t]++;
      });
      var rowKeys = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; });
      kids.forEach(function (el) {
        if (el.style.getPropertyValue("--i")) return;        // author wins
        var row = rowKeys.indexOf(Math.round(el.offsetTop / 10) * 10);
        el.style.setProperty("--i", Math.min(row + (el._col || 0), 8));
      });
    });
  }
  function markDone(el) {
    var ms = 1650 + (parseInt(el.style.getPropertyValue("--i") || "0", 10) * 80);
    setTimeout(function () { el.classList.add("reveal-done"); }, reduced ? 0 : ms);
  }
  var revealIO = null;
  function observeReveal(els) {
    if (!hasIO || reduced) {
      els.forEach(function (el) { el.classList.add("is-inview"); markDone(el); });
      return;
    }
    if (!revealIO) revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-inview");
          markDone(en.target);
          revealIO.unobserve(en.target);
          if (en.target.hasAttribute("data-split-lines") ||
              en.target.hasAttribute("data-kinetic")) en.target.classList.add("is-inview");
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { revealIO.observe(el); });
  }
  if (!compat) {
    staggerGroups();
    observeReveal($$("[data-reveal],.img-reveal"));
  } else if (hasIO) {
    /* site.js reveals; we only add .reveal-done so data-depth parallax
       on the same element is not lagged by the reveal transition. */
    var doneIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { markDone(en.target); doneIO.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]").forEach(function (el) { doneIO.observe(el); });
  }

  /* Image masks + section labels reveal in BOTH modes (new system). */
  observeReveal($$("[data-img-mask]:not([data-reveal])"));
  observeReveal($$(".section-label"));

  /* ======================================================================
     5. SPLIT LINES + KINETIC TYPE
        Skips anything containing links/inputs or [data-i18n] (language
        toggle rewrites textContent — splitting would fight it).
     ====================================================================== */
  var splitEls = [];
  function splitLines(el) {
    if (el.querySelector("a,button,input,select,textarea,[data-i18n]")) return;
    if (!el._origHTML) el._origHTML = el.innerHTML;
    el.innerHTML = el._origHTML;
    var label = el.textContent.replace(/\s+/g, " ").trim();
    /* Flatten to word units, preserving immediate inline wrapper (em/span) */
    var units = [];
    (function walk(node, wrap) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) units.push({ space: true });
            else units.push({ word: part, wrap: wrap });
          });
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n, { tag: n.tagName.toLowerCase(), cls: n.className });
        } else if (n.tagName === "BR") units.push({ br: true });
      });
    })(el, null);
    /* Measure pass: inline word spans, group by offsetTop */
    el.textContent = "";
    var spans = units.map(function (u) {
      if (u.space) { el.appendChild(doc.createTextNode(" ")); return null; }
      if (u.br) { el.appendChild(doc.createElement("br")); return null; }
      var s = doc.createElement("span"); s.className = "split-word";
      s.style.display = "inline-block";
      if (u.wrap) {
        var w = doc.createElement(u.wrap.tag);
        if (u.wrap.cls) w.className = u.wrap.cls;
        w.textContent = u.word; s.appendChild(w);
      } else s.textContent = u.word;
      el.appendChild(s); el.appendChild(doc.createTextNode(" "));
      return s;
    }).filter(Boolean);
    var lines = [], cur = null, curTop = null;
    spans.forEach(function (s) {
      var t = s.offsetTop;
      if (curTop === null || Math.abs(t - curTop) > 4) {
        cur = []; lines.push(cur); curTop = t;
      }
      cur.push(s);
    });
    /* Rebuild as masked lines */
    el.textContent = "";
    el.setAttribute("aria-label", label);
    lines.forEach(function (line, li) {
      var mask = doc.createElement("span"); mask.className = "l-mask";
      mask.setAttribute("aria-hidden", "true");
      var inner = doc.createElement("span"); inner.className = "l-in";
      inner.style.setProperty("--li", li);
      line.forEach(function (s, i) {
        s.removeAttribute("style"); s.className = "";
        inner.appendChild(s);
        if (i < line.length - 1) inner.appendChild(doc.createTextNode(" "));
      });
      mask.appendChild(inner); el.appendChild(mask);
    });
    el._splitWidth = innerWidth;
    if (el._wasInview) el.classList.add("is-inview");
  }
  function resplitLines(force) {
    splitEls.forEach(function (el) {
      if (force || Math.abs(innerWidth - (el._splitWidth || 0)) > 40) {
        el._wasInview = el.classList.contains("is-inview");
        splitLines(el);
      }
    });
  }
  if (!reduced) {
    splitEls = $$("[data-split-lines]");
    splitEls.forEach(splitLines);
    observeReveal(splitEls);
    /* Kinetic chars */
    $$("[data-kinetic]").forEach(function (el) {
      if (el.querySelector("[data-i18n]")) return;
      var text = el.textContent;
      el.setAttribute("aria-label", text.trim());
      el.textContent = "";
      text.split("").forEach(function (ch, i) {
        var s = doc.createElement("span"); s.className = "k-char";
        s.setAttribute("aria-hidden", "true");
        s.style.setProperty("--ki", i);
        s.textContent = ch === " " ? "\u00A0" : ch;
        el.appendChild(s);
      });
    });
    observeReveal($$("[data-kinetic]"));
  } else {
    $$("[data-split-lines],[data-kinetic]").forEach(function (el) {
      el.classList.add("is-inview");
    });
  }

  /* Stars ignite: wrap ★ chars once (aria-label on parent already speaks) */
  $$(".stars").forEach(function (el) {
    if (el.dataset.starSplit || el.children.length) return;
    var t = el.textContent.trim();
    if (!/^[★☆\s]+$/.test(t)) return;
    el.dataset.starSplit = "1"; el.setAttribute("aria-hidden", "true");
    el.textContent = "";
    t.replace(/\s/g, "").split("").forEach(function (ch, i) {
      var s = doc.createElement("span"); s.className = "star";
      s.style.setProperty("--si", i); s.textContent = ch;
      el.appendChild(s);
    });
    var host = el.closest("[data-reveal]") || el;
    if (host === el) observeReveal([el]);
  });

  /* ======================================================================
     6. PARALLAX / DEPTH / SCRUB — cached geometry, IO-gated active set.
        [data-depth="0.08"]  y-parallax factor (clamped ±0.22)
        [data-depth-x] [data-depth-scale] [data-depth-rotate]
        [data-scrub]         --p 0..1 across viewport transit
        Legacy [data-parallax] honoured in full mode (site.js block off).
     ====================================================================== */
  var parallaxEls = [];
  function registerParallax() {
    var sel = compat ? "[data-depth],[data-scrub]"
                     : "[data-depth],[data-scrub],[data-parallax]";
    $$(sel).forEach(function (el) {
      var s = {
        el: el, top: 0, height: 0, active: false,
        depth: clamp(parseFloat(el.dataset.depth != null ? el.dataset.depth
                     : el.dataset.parallax) || 0, -0.22, 0.22),
        depthX: clamp(parseFloat(el.dataset.depthX) || 0, -0.22, 0.22),
        scale: clamp(parseFloat(el.dataset.depthScale) || 0, -0.3, 0.3),
        rotate: clamp(parseFloat(el.dataset.depthRotate) || 0, -6, 6),
        scrub: el.hasAttribute("data-scrub")
      };
      if (s.depth || s.depthX) el.classList.add("has-depth");
      parallaxEls.push(s); scrubEls.push(s);
    });
    if (hasIO && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var s = parallaxEls.filter(function (p) { return p.el === en.target; })[0];
          if (s) { s.active = en.isIntersecting; if (s.active) wake(); }
        });
      }, { rootMargin: "18% 0px 18% 0px" });
      parallaxEls.forEach(function (s) { io.observe(s.el); });
    } else parallaxEls.forEach(function (s) { s.active = true; });
  }
  /* Hero auto-depth (homepage): photo drifts slower, content lifts+fades */
  var heroH = 0;
  var heroMedia = $(".hero-home__media img"), heroContent = $(".hero-home__content"),
      heroScrim = $(".hero-home__scrim"), heroEl = $(".hero-home");
  if (heroMedia && !heroMedia.hasAttribute("data-depth")) {
    heroMedia.dataset.depth = lite ? "0.045" : "0.085";
  }
  registerParallax();

  function parallaxJob() {
    if (reduced) return false;
    var y = win.scrollY || 0, vh = innerHeight, mid = y + vh / 2;
    var damp = lite ? 0.45 : 1;                              // calmer on mobile/lite
    for (var i = 0; i < parallaxEls.length; i++) {
      var s = parallaxEls[i];
      if (!s.active) continue;
      var centreDelta = (s.top + s.height / 2) - mid;        // px from viewport centre
      if (s.depth) s.el.style.setProperty("--py",
        (-centreDelta * s.depth * damp).toFixed(1) + "px");
      if (s.depthX) s.el.style.setProperty("--px",
        (-centreDelta * s.depthX * damp).toFixed(1) + "px");
      var p = clamp((y + vh - s.top) / (vh + s.height), 0, 1);
      if (s.scrub) s.el.style.setProperty("--p", p.toFixed(4));
      if (s.scale) s.el.style.setProperty("--ps", (1 + (p - 0.5) * s.scale).toFixed(4));
      if (s.rotate) s.el.style.setProperty("--pr", ((p - 0.5) * s.rotate).toFixed(2) + "deg");
    }
    /* Hero exit choreography */
    if (heroEl && heroContent) {
      var hp = clamp(y / Math.max(heroH || heroEl.offsetHeight, 1), 0, 1);
      if (hp < 1) {
        heroContent.style.transform =
          "translate3d(0," + (-hp * (lite ? 26 : 54)).toFixed(1) + "px,0)";
        heroContent.style.opacity = String(1 - hp * 0.85);
        if (heroScrim) heroScrim.style.opacity = String(1 + hp * 0.6);
      }
    }
    return false;                                            // scroll wakes us; no self-loop
  }
  ticker.jobs.push(parallaxJob);

  /* Velocity skew — desktop only, max 1.1deg, settles via scrollJob */
  var skewEls = finePointer && !reduced && !lite ? $$("[data-velocity-skew]") : [];
  if (skewEls.length) ticker.jobs.push(function () {
    var sk = clamp(velocity * -0.028, -1.1, 1.1);
    skewEls.forEach(function (el) {
      el.style.setProperty("--skew", sk.toFixed(3) + "deg");
    });
    return Math.abs(velocity) > 0.05;
  });

  /* Orbital rings spin only while on screen */
  if (hasIO && !reduced) {
    var orbIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle("is-spinning", en.isIntersecting);
      });
    }, { rootMargin: "10% 0px" });
    $$(".orbital").forEach(function (el) { orbIO.observe(el); });
  }

  /* ======================================================================
     7. PINNED-FEEL SECTIONS + HORIZONTAL PIN SHOWCASE (desktop only)
     ====================================================================== */
  var pinMQ = matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
  var pins = $$("[data-pin]").map(function (el) {
    var s = { el: el, top: 0, height: 0, kind: "pin",
              span: clamp(parseFloat(el.dataset.pin) || 1.4, 1.1, 2.6) };
    scrubEls.push(s); return s;
  });
  function layoutPins() {
    pins.forEach(function (s) {
      if (pinMQ.matches && !reduced) {
        s.el.style.height = Math.round(innerHeight * s.span) + "px";
      } else { s.el.style.height = ""; s.el.style.setProperty("--pin-p", "1"); }
      var r = s.el.getBoundingClientRect();
      s.top = r.top + (win.scrollY || 0); s.height = r.height;
    });
  }
  var hpins = $$("[data-hscroll-pin]").map(function (el) {
    var s = { el: el, track: $(".hscroll-pin__track", el),
              top: 0, height: 0, travel: 0, kind: "hpin" };
    scrubEls.push(s); return s;
  });
  function layoutHPins() {
    hpins.forEach(function (s) {
      if (!s.track) return;
      if (pinMQ.matches && !reduced) {
        s.travel = Math.max(0, s.track.scrollWidth - innerWidth +
                             parseFloat(getComputedStyle(s.track).paddingLeft || 0));
        s.el.style.height = Math.round(innerHeight + s.travel) + "px";
      } else {
        s.travel = 0; s.el.style.height = "";
        s.track.style.transform = "";
      }
      var r = s.el.getBoundingClientRect();
      s.top = r.top + (win.scrollY || 0); s.height = r.height;
    });
  }
  if (pins.length || hpins.length) ticker.jobs.push(function () {
    var y = win.scrollY || 0;
    pins.forEach(function (s) {
      if (!pinMQ.matches || reduced) return;
      var p = clamp((y - s.top) / Math.max(s.height - innerHeight, 1), 0, 1);
      s.el.style.setProperty("--pin-p", p.toFixed(4));
    });
    hpins.forEach(function (s) {
      if (!pinMQ.matches || reduced || !s.track) return;
      var p = clamp((y - s.top) / Math.max(s.height - innerHeight, 1), 0, 1);
      s.track.style.transform =
        "translate3d(" + (-p * s.travel).toFixed(1) + "px,0,0)";
      s.el.style.setProperty("--pin-p", p.toFixed(4));
    });
    return false;
  });
  if (pinMQ.addEventListener) pinMQ.addEventListener("change", function () {
    cacheGeometry(); wake();
  });

  /* ======================================================================
     8. HORIZONTAL RAIL — homepage treatments (.t-grid), touch-safe.
        Native scroll + snap proximity; drag on mouse; HUD counter/arrows.
        Opt out per-grid with data-no-hscroll. Treatments page untouched.
     ====================================================================== */
  function buildRail(grid) {
    var cards = Array.prototype.slice.call(grid.children);
    if (cards.length < 3) return;
    var wrap = doc.createElement("div"); wrap.className = "rail-wrap";
    /* Dark-surface detection by computed luminance (works whether or not
       lane-06's dark treatments scene is merged). */
    var hostSec = grid.closest("section");
    if (hostSec) {
      var bg = getComputedStyle(hostSec).backgroundColor.match(/[\d.]+/g);
      var lum = bg && bg.length >= 3
        ? (0.2126*bg[0] + 0.7152*bg[1] + 0.0722*bg[2]) / 255 : 1;
      var transparent = bg && bg.length >= 4 && parseFloat(bg[3]) === 0;
      if ((transparent && hostSec.className.match(/section--dark|band-dark/)) ||
          (!transparent && lum < 0.35) ||
          (transparent && doc.body.classList.contains("home") &&
           hostSec.classList.contains("section--tint")))
        wrap.classList.add("rail-wrap--dark");
    }
    grid.parentNode.insertBefore(wrap, grid);
    wrap.appendChild(grid);
    grid.classList.add("rail");
    grid.classList.remove("grid", "grid--4", "grid--3");
    grid.setAttribute("tabindex", "0");
    grid.setAttribute("role", "region");
    grid.setAttribute("aria-roledescription", "carousel");
    grid.setAttribute("aria-label", "Treatments — scroll sideways to explore");

    var hud = doc.createElement("div"); hud.className = "rail-hud";
    hud.innerHTML =
      '<span class="rail-hud__count"><b>01</b> / ' +
      String(cards.length).padStart(2, "0") + "</span>" +
      '<span class="rail-hud__track"><span class="rail-hud__bar" style="display:block"></span></span>' +
      '<button type="button" class="rail-hud__btn" data-rail-prev aria-label="Previous treatments">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6-7-7 7 7 7"/></svg></button>' +
      '<button type="button" class="rail-hud__btn" data-rail-next aria-label="More treatments">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-7 7 7-7 7"/></svg></button>';
    wrap.appendChild(hud);
    var bar = $(".rail-hud__bar", hud), count = $(".rail-hud__count b", hud),
        prev = $("[data-rail-prev]", hud), next = $("[data-rail-next]", hud);
    var ticking = false;
    function railFrame() {
      ticking = false;
      var max = grid.scrollWidth - grid.clientWidth;
      var p = max > 0 ? clamp(grid.scrollLeft / max, 0, 1) : 0;
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      var idx = Math.round(p * (cards.length - 1)) + 1;
      count.textContent = String(idx).padStart(2, "0");
      prev.disabled = grid.scrollLeft < 8;
      next.disabled = grid.scrollLeft > max - 8;
      wrap.classList.toggle("can-prev", grid.scrollLeft > 8);
      wrap.classList.toggle("can-next", grid.scrollLeft < max - 8);
    }
    grid.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(railFrame); }
    }, { passive: true });
    function step(dir) {
      var card = cards[0], gap = 24;
      var w = card ? card.offsetWidth + gap : grid.clientWidth * 0.8;
      grid.scrollBy({ left: dir * w, behavior: reduced ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    grid.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    /* Mouse drag-to-scroll (touch stays native); suppress click after drag */
    if (finePointer) {
      var down = false, startX = 0, startL = 0, moved = 0;
      grid.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse") return;
        down = true; moved = 0; startX = e.clientX; startL = grid.scrollLeft;
      });
      addEventListener("pointermove", function (e) {
        if (!down) return;
        moved = e.clientX - startX;
        if (Math.abs(moved) > 4) {
          grid.classList.add("is-dragging");
          grid.scrollLeft = startL - moved;
        }
      }, { passive: true });
      addEventListener("pointerup", function () {
        if (!down) return; down = false;
        setTimeout(function () { grid.classList.remove("is-dragging"); }, 60);
      }, { passive: true });
      grid.addEventListener("click", function (e) {
        if (Math.abs(moved) > 8) { e.preventDefault(); e.stopPropagation(); moved = 0; }
      }, true);
    }
    railFrame();
    addEventListener("resize", railFrame, { passive: true });
  }
  if (doc.body.classList.contains("home")) {
    $$(".t-grid:not([data-no-hscroll])").forEach(buildRail);
  }
  $$("[data-hscroll]").forEach(buildRail);                  // opt-in anywhere

  /* ======================================================================
     9. COUNTERS · RATING RING · REVIEW BARS (full mode; real numbers only)
     ====================================================================== */
  function fmt(v, dec) {
    return v.toLocaleString("en-IN", {
      minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function animateValue(dur, onFrame, onDone) {
    if (reduced) { onFrame(1); if (onDone) onDone(); return; }
    var start = null;
    (function stepFn(now) {
      if (!start) start = now;
      var p = clamp((now - start) / dur, 0, 1);
      onFrame(easeOutExpo(p));
      if (p < 1) requestAnimationFrame(stepFn);
      else if (onDone) onDone();
    })(performance.now());
  }
  function runCounter(el) {
    if (el.dataset.countDone) return; el.dataset.countDone = "1";
    var target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;
    var dec = parseInt(el.dataset.decimals || "0", 10);
    var pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    var dur = parseInt(el.dataset.countDur || "2200", 10);
    animateValue(dur, function (e) {
      el.textContent = pre + fmt(target * e, dec) + suf;
    }, function () {
      el.textContent = pre + fmt(target, dec) + suf;       // exact final value
      el.classList.add("count-done");
    });
  }
  function runRing(wrap) {
    if (wrap.dataset.ringDone) return; wrap.dataset.ringDone = "1";
    var fg = $(".ring__fg", wrap); if (!fg) return;
    var r = parseFloat(fg.getAttribute("r")) || 70;
    var C = 2 * Math.PI * r;
    var val = parseFloat(wrap.dataset.ringValue || "5");
    var max = parseFloat(wrap.dataset.ringMax || "5");
    var gap = parseFloat(wrap.dataset.ringGap || "12");
    var end = C * (1 - clamp(val / max, 0, 1)) + (val >= max ? gap : 0);
    fg.style.strokeDasharray = String(C);
    fg.style.strokeDashoffset = String(C);
    animateValue(2200, function (e) {
      fg.style.strokeDashoffset = String(C + (end - C) * e);
    });
  }
  function runBars(bars) {
    if (bars.dataset.barsDone) return; bars.dataset.barsDone = "1";
    bars.classList.add("is-inview");
    $$(".bar-row", bars).forEach(function (row, i) {
      var fill = $(".bar__fill", row), label = $("strong", row);
      var labelTarget = label ? parseFloat(label.textContent.replace(/,/g, "")) : NaN;
      setTimeout(function () {
        animateValue(1750, function (e) {
          if (fill) fill.style.setProperty("--bar-p", e.toFixed(4));
          if (label && !isNaN(labelTarget)) label.textContent = fmt(labelTarget * e, 0);
        }, function () {
          if (fill) fill.style.setProperty("--bar-p", "1");
          if (label && !isNaN(labelTarget)) label.textContent = fmt(labelTarget, 0);
        });
      }, reduced ? 0 : i * 130);
    });
  }
  if (!compat) {
    var statIO = hasIO ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        statIO.unobserve(en.target);
        if (en.target.hasAttribute("data-count")) runCounter(en.target);
        else if (en.target.classList.contains("bars")) runBars(en.target);
        else runRing(en.target);
      });
    }, { threshold: 0.4 }) : null;
    $$("[data-count],.bars,[data-ring]").forEach(function (el) {
      if (statIO) statIO.observe(el);
      else if (el.hasAttribute("data-count")) runCounter(el);
      else if (el.classList.contains("bars")) runBars(el);
      else runRing(el);
    });
  }

  /* ======================================================================
     10. SECTION NUMBERS + HUD RAIL + PROGRESS (ticker-driven)
     ====================================================================== */
  var sections = [];
  $$(".section-label").forEach(function (label) {
    var span = $("span", label);
    var num = null;
    if (span && /^\d{1,2}$/.test(span.textContent.trim())) {
      span.classList.add("sec-num"); num = span.textContent.trim();
    } else {
      var m = label.textContent.match(/^\s*(\d{1,2})\b/);
      if (m) num = m[1];
    }
    if (!num) return;
    var host = label.closest("section") || label.parentElement;
    sections.push({ num: num, label: label, host: host });
  });

  var hud = null, hudNum = null, hudSpine = null, hudPct = null, hudDots = [];
  var progressEl = $(".scroll-progress");
  if (sections.length > 2) {
    hud = doc.createElement("div");
    hud.className = "scroll-hud";
    hud.innerHTML =
      '<span class="scroll-hud__num" aria-hidden="true">' + sections[0].num + "</span>" +
      '<span class="scroll-hud__of" aria-hidden="true">/ ' +
      String(sections.length).padStart(2, "0") + "</span>" +
      '<span class="scroll-hud__spine" aria-hidden="true"><i></i></span>' +
      '<span class="scroll-hud__pct" aria-hidden="true">0%</span>' +
      '<span class="scroll-hud__dots"></span>';
    doc.body.appendChild(hud);
    hudNum = $(".scroll-hud__num", hud);
    hudSpine = $(".scroll-hud__spine i", hud);
    hudPct = $(".scroll-hud__pct", hud);
    var dotsWrap = $(".scroll-hud__dots", hud);
    sections.forEach(function (s, i) {
      var d = doc.createElement("button");
      d.type = "button"; d.className = "scroll-hud__dot";
      d.setAttribute("aria-label", "Go to section " + s.num);
      d.addEventListener("click", function () { scrollToEl(s.host); });
      dotsWrap.appendChild(d); hudDots.push(d);
    });
    /* Current section = label crossing viewport centre band */
    if (hasIO) {
      var secIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var i = sections.findIndex(function (s) { return s.host === en.target; });
          if (i < 0) return;
          if (hudNum.textContent !== sections[i].num) {
            hudNum.textContent = sections[i].num;
            hudNum.classList.remove("is-flip"); void hudNum.offsetWidth;
            hudNum.classList.add("is-flip");
          }
          hudDots.forEach(function (d, di) {
            d.classList.toggle("is-active", di === i);
          });
        });
      }, { rootMargin: "-42% 0px -42% 0px" });
      sections.forEach(function (s) { secIO.observe(s.host); });
    }
  }
  ticker.jobs.push(function () {
    var y = win.scrollY || 0, max = maxScroll();
    var p = max > 0 ? clamp(y / max, 0, 1) : 0;
    if (progressEl) progressEl.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (hud) {
      hud.classList.toggle("is-on", y > innerHeight * 0.55);
      hudSpine.style.transform = "scaleY(" + p.toFixed(4) + ")";
      hudPct.textContent = Math.round(p * 100) + "%";
    }
    return false;
  });

  /* ---- Boot ---- */
  measureHeader(); cacheGeometry(); wake();
  }
})();

})();

/* ===== lane-05-micro.js ===== */
;(function(){
/* ==========================================================================
   INDURKAR DENTAL CLINIC — V3 LANE 05/12 · MICRO-INTERACTIONS MAXIMUM
   2030 spatial/glass/HUD micro-layer. Load AFTER assets/site.js (defer).
   One shared rAF loop drives cursor + magnetic + tilt + marquee.
   Magnetic/tilt/cursor: (hover:hover) and (pointer:fine) ONLY, and never
   under prefers-reduced-motion. Touch: ripple + tap-press + glass dock.
   No text mutation (i18n-safe), no layout thrash (rects cached, writes are
   transform/opacity/CSS-vars only). Legacy V2 .cursor node is removed;
   V2 --mx/--my writes are superseded by --mmx/--mmy (later CSS wins).
   ========================================================================== */
(function () {
  "use strict";
  if (window.__indurkarMicroV3) return;
  window.__indurkarMicroV3 = true;

  var doc = document, root = doc.documentElement;
  var mqFine = matchMedia("(hover: hover) and (pointer: fine)");
  var mqReduced = matchMedia("(prefers-reduced-motion: reduce)");
  var fine = mqFine.matches, reduced = mqReduced.matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var $ = function (s, c) { return (c || doc).querySelector(s); };

  root.classList.add("micro-on");
  /* Supersede V2 ring cursor */
  $$(".cursor").forEach(function (n) { n.remove(); });

  /* ---------------- shared rAF loop ---------------- */
  var rafId = null, lastT = 0;
  var mouse = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
  var scrollVel = 0; /* px/frame-ish, decays in loop; feeds marquee */
  function wake() { if (!rafId) rafId = requestAnimationFrame(frame); }
  function frame(now) {
    rafId = null;
    var dt = Math.min(50, now - (lastT || now)); lastT = now;
    var busy = false;
    if (cursor.active) busy = stepCursor() || busy;
    if (fine && !reduced) {
      busy = stepMagnetic() || busy;
      busy = stepTilt() || busy;
    }
    busy = stepMarquee(dt) || busy;
    scrollVel *= 0.92;
    if (Math.abs(scrollVel) > 0.05) busy = busy || marquees.some(function (m) { return m.visible; });
    if (busy) wake(); else lastT = 0;
  }

  /* ---------------- custom cursor: dot + orbital ring + HUD label ------- */
  var cursor = { active: false, dx: mouse.x, dy: mouse.y, rx: mouse.x, ry: mouse.y, speed: 0 };
  var dot = null, ring = null, label = null;
  function buildCursor() {
    if (dot) return;
    dot = doc.createElement("div"); dot.className = "micro-cursor-dot";
    ring = doc.createElement("div"); ring.className = "micro-cursor-ring";
    label = doc.createElement("span"); label.className = "micro-cursor-label";
    [dot, ring].forEach(function (n) { n.setAttribute("aria-hidden", "true"); });
    ring.appendChild(label);
    doc.body.appendChild(ring); doc.body.appendChild(dot);
  }
  function armCursor() {
    if (!fine || reduced) { disarmCursor(); return; }
    buildCursor();
    cursor.active = true;
    root.classList.add("micro-cursor-on");
  }
  function disarmCursor() {
    cursor.active = false;
    root.classList.remove("micro-cursor-on");
    if (dot) dot.classList.remove("is-on");
    if (ring) ring.classList.remove("is-on");
  }
  function stepCursor() {
    var px = cursor.rx, py = cursor.ry;
    cursor.dx = lerp(cursor.dx, mouse.x, 0.5);
    cursor.dy = lerp(cursor.dy, mouse.y, 0.5);
    cursor.rx = lerp(cursor.rx, mouse.x, 0.16);
    cursor.ry = lerp(cursor.ry, mouse.y, 0.16);
    var vx = cursor.rx - px, vy = cursor.ry - py;
    cursor.speed = lerp(cursor.speed, Math.hypot(vx, vy), 0.2);
    var stretch = 1 + clamp(cursor.speed * 0.006, 0, 0.22);
    dot.style.transform = "translate3d(" + cursor.dx + "px," + cursor.dy + "px,0) translate(-50%,-50%)";
    ring.style.transform = "translate3d(" + cursor.rx + "px," + cursor.ry + "px,0) translate(-50%,-50%) scale(" + stretch.toFixed(3) + ")";
    return Math.abs(mouse.x - cursor.rx) > 0.1 || Math.abs(mouse.y - cursor.ry) > 0.1 || cursor.speed > 0.2;
  }
  function cursorState(e) {
    if (!cursor.active || !e.target.closest) return;
    var t = e.target;
    var textField = t.closest("input,textarea,select,[contenteditable]");
    ring.classList.toggle("is-text", !!textField);
    dot.classList.toggle("is-text", !!textField);
    if (textField) { ring.classList.remove("is-link", "is-view"); dot.classList.remove("is-link", "is-view"); return; }
    var labelled = t.closest("[data-cursor]");
    var view = t.closest(".gallery__item,.gp-item,.t-card__media");
    var tel = t.closest('a[href^="tel:"]');
    var book = t.closest('a[href*="appointment"]');
    var isView = !!(labelled || view || tel || book);
    if (isView) {
      label.textContent = labelled ? labelled.getAttribute("data-cursor")
        : tel ? "Call" : book ? "Book" : "View";
    }
    ring.classList.toggle("is-view", isView);
    dot.classList.toggle("is-view", isView);
    var link = !isView && t.closest("a,button,summary,.chip,.need-chip,.quiz__option,label,[role='button']");
    ring.classList.toggle("is-link", !!link);
    dot.classList.toggle("is-link", !!link);
  }

  /* ---------------- magnetic buttons ---------------- */
  var magnets = [];
  function scanMagnetic() {
    /* Auto-promote band/hero primary CTAs not already marked */
    $$(".cta-band .btn--primary,.hero-home .btn--primary,.center-cta .btn--primary")
      .forEach(function (el) { el.classList.add("btn--magnetic"); });
    magnets = $$(".btn--magnetic,[data-magnetic]").map(function (el) {
      return { el: el, cx: 0, cy: 0, tx: 0, ty: 0, rect: null };
    });
    refreshMagnetRects();
  }
  function refreshMagnetRects() {
    magnets.forEach(function (m) {
      var r = m.el.getBoundingClientRect();
      m.rect = { left: r.left - m.cx, top: r.top - m.cy, width: r.width, height: r.height };
    });
  }
  function stepMagnetic() {
    var busy = false;
    magnets.forEach(function (m) {
      if (!m.rect) return;
      var cx = m.rect.left + m.rect.width / 2, cy = m.rect.top + m.rect.height / 2;
      var dx = mouse.x - cx, dy = mouse.y - cy;
      var radius = Math.max(m.rect.width, m.rect.height) / 2 + 72; /* influence field */
      var dist = Math.hypot(dx, dy);
      if (mouse.seen && dist < radius) {
        var pull = 1 - dist / radius;                 /* stronger near centre */
        m.tx = clamp(dx * 0.22 * (0.35 + pull), -11, 11);
        m.ty = clamp(dy * 0.30 * (0.35 + pull), -9, 9);
      } else { m.tx = 0; m.ty = 0; }
      m.cx = lerp(m.cx, m.tx, 0.14); m.cy = lerp(m.cy, m.ty, 0.14);
      if (Math.abs(m.cx) < 0.02 && Math.abs(m.tx) < 0.02) m.cx = 0;
      if (Math.abs(m.cy) < 0.02 && Math.abs(m.ty) < 0.02) m.cy = 0;
      m.el.style.setProperty("--mmx", m.cx.toFixed(2) + "px");
      m.el.style.setProperty("--mmy", m.cy.toFixed(2) + "px");
      m.el.style.setProperty("--mix", (m.cx * 0.55).toFixed(2) + "px"); /* icon parallax */
      m.el.style.setProperty("--miy", (m.cy * 0.55).toFixed(2) + "px");
      if (Math.abs(m.tx - m.cx) > 0.03 || Math.abs(m.ty - m.cy) > 0.03) busy = true;
    });
    return busy;
  }

  /* ---------------- 3D tilt cards + spotlight/glare ---------------- */
  var TILT_SEL = ".t-card,.why-card,.worry,.doctor-card,.review-card,.card--tilt,[data-tilt]";
  var tilts = [];
  function scanTilt() {
    tilts = $$(TILT_SEL).map(function (el) {
      el.classList.add("micro-tilt");
      if (getComputedStyle(el).overflow === "visible") el.style.overflow = "hidden";
      if (! $(".micro-glare", el)) {
        var g = doc.createElement("span"); g.className = "micro-glare"; g.setAttribute("aria-hidden", "true");
        var s = doc.createElement("span"); s.className = "micro-spot"; s.setAttribute("aria-hidden", "true");
        el.appendChild(s); el.appendChild(g);
      }
      var max = parseFloat(el.getAttribute("data-tilt-max")) ||
        (el.classList.contains("t-card") ? 7 : el.classList.contains("doctor-card") ? 5 : 6);
      var st = { el: el, max: max, rx: 0, ry: 0, trx: 0, try_: 0, px: 50, py: 50, tpx: 50, tpy: 50, hot: false };
      el.addEventListener("pointermove", function (e) {
        if (!fine || reduced || e.pointerType === "touch") return;
        var r = el.getBoundingClientRect();
        var px = clamp((e.clientX - r.left) / r.width, 0, 1);
        var py = clamp((e.clientY - r.top) / r.height, 0, 1);
        st.tpx = px * 100; st.tpy = py * 100;
        st.try_ = (px - 0.5) * 2 * st.max;
        st.trx = (0.5 - py) * 2 * st.max;
        st.hot = true; el.classList.add("is-micro-tilting"); wake();
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        st.hot = false; st.trx = 0; st.try_ = 0;
        el.classList.remove("is-micro-tilting"); wake();
      }, { passive: true });
      return st;
    });
  }
  function stepTilt() {
    var busy = false;
    tilts.forEach(function (st) {
      var k = st.hot ? 0.16 : 0.09; /* springier return */
      st.rx = lerp(st.rx, st.trx, k); st.ry = lerp(st.ry, st.try_, k);
      st.px = lerp(st.px, st.tpx, 0.22); st.py = lerp(st.py, st.tpy, 0.22);
      if (!st.hot && Math.abs(st.rx) < 0.01 && Math.abs(st.ry) < 0.01) { st.rx = 0; st.ry = 0; }
      else busy = true;
      if (st.hot || st.rx || st.ry) {
        st.el.style.setProperty("--mrx", st.rx.toFixed(2) + "deg");
        st.el.style.setProperty("--mry", st.ry.toFixed(2) + "deg");
        st.el.style.setProperty("--mpx", st.px.toFixed(1) + "%");
        st.el.style.setProperty("--mpy", st.py.toFixed(1) + "%");
      }
    });
    return busy;
  }

  /* ---------------- marquee ticker (velocity-reactive) ---------------- */
  var marquees = [];
  function scanMarquee() {
    marquees = $$(".marquee").map(function (wrap) {
      var track = $(".marquee__track", wrap), group = $(".marquee__group", wrap);
      if (!track || !group) return null;
      var m = {
        wrap: wrap, track: track, group: group, x: 0, groupW: 0,
        speed: parseFloat(wrap.getAttribute("data-marquee-speed")) || 46,
        visible: false, hover: false
      };
      wrap.addEventListener("pointerenter", function () { m.hover = true; }, { passive: true });
      wrap.addEventListener("pointerleave", function () { m.hover = false; wake(); }, { passive: true });
      wrap.addEventListener("focusin", function () { m.hover = true; });
      wrap.addEventListener("focusout", function () { m.hover = false; wake(); });
      return m;
    }).filter(Boolean);
    if (reduced) return; /* CSS renders it static/wrapped */
    marquees.forEach(function (m) {
      m.wrap.classList.add("micro-marquee-on");
      fillMarquee(m);
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          marquees.forEach(function (m) {
            if (m.wrap === e.target) { m.visible = e.isIntersecting; if (m.visible) wake(); }
          });
        });
      }, { rootMargin: "80px" });
      marquees.forEach(function (m) { io.observe(m.wrap); });
    } else {
      marquees.forEach(function (m) { m.visible = true; });
    }
    wake();
  }
  function fillMarquee(m) {
    /* Clone groups until the track covers 2 viewports + one group (seamless) */
    m.groupW = m.group.getBoundingClientRect().width;
    if (!m.groupW) return;
    var need = innerWidth * 2 + m.groupW, guard = 0;
    while (m.track.scrollWidth < need && guard++ < 10) {
      var clone = m.group.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      m.track.appendChild(clone);
    }
  }
  function stepMarquee(dt) {
    if (reduced || !dt) return false;
    var busy = false;
    marquees.forEach(function (m) {
      if (!m.visible || !m.groupW || m.hover) return; /* resume wakes loop */
      busy = true;
      var boost = clamp(scrollVel * 14, -420, 420); /* scroll throws the ticker */
      var v = (m.speed + boost) * (dt / 1000);
      m.x -= v;
      m.x = ((m.x % m.groupW) + m.groupW) % m.groupW; /* wrap one group width */
      var skew = clamp(scrollVel * -0.22, -3.2, 3.2);
      m.track.style.transform =
        "translate3d(" + (-m.x).toFixed(2) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
    });
    return busy;
  }

  /* ---------------- ripple + touch tap feedback ---------------- */
  var RIPPLE_SEL = ".btn,.need-chip,.chip,.share-btn,.icon-btn,.lang-btn,.sticky-bar a,.back-top,.drawer__link";
  function ripple(host, clientX, clientY) {
    if (reduced || !host) return;
    var r = host.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.3;
    var s = doc.createElement("span");
    s.className = "micro-ripple"; s.setAttribute("aria-hidden", "true");
    s.style.width = s.style.height = size + "px";
    s.style.left = (clientX - r.left) + "px";
    s.style.top = (clientY - r.top) + "px";
    host.appendChild(s);
    setTimeout(function () { s.remove(); }, 780);
  }
  doc.addEventListener("pointerdown", function (e) {
    if (cursor.active) { ring.classList.add("is-press"); }
    var host = e.target.closest && e.target.closest(RIPPLE_SEL);
    if (host) ripple(host, e.clientX, e.clientY);
    if (e.pointerType === "touch" && e.target.closest) {
      var tap = e.target.closest(".micro-tilt,.need-chip,.chip,.gp-item,.gallery__item");
      if (tap) {
        tap.classList.add("is-micro-tap");
        setTimeout(function () { tap.classList.remove("is-micro-tap"); }, 240);
      }
    }
  }, { passive: true });
  doc.addEventListener("pointerup", function () {
    if (ring) ring.classList.remove("is-press");
  }, { passive: true });
  /* Keyboard activation ripple (click with detail 0 = keyboard) */
  doc.addEventListener("click", function (e) {
    if (e.detail !== 0 || !e.target.closest) return;
    var host = e.target.closest(".btn,button");
    if (host) {
      var r = host.getBoundingClientRect();
      ripple(host, r.left + r.width / 2, r.top + r.height / 2);
    }
  });

  /* ---------------- sticky dock + back-to-top progress ring ---------------- */
  var dock = $(".sticky-bar"), backTop = $(".back-top"), ringBar = null;
  var footerInView = false, dockArmedAt = Date.now();
  if (backTop && ! $(".micro-ring", backTop)) {
    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "micro-ring"); svg.setAttribute("viewBox", "0 0 36 36");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<circle class="micro-ring-track" cx="18" cy="18" r="16" pathLength="100"/>' +
                    '<circle class="micro-ring-bar" cx="18" cy="18" r="16" pathLength="100"/>';
    backTop.appendChild(svg);
    ringBar = $(".micro-ring-bar", backTop);
  }
  if ("IntersectionObserver" in window && $(".footer")) {
    new IntersectionObserver(function (entries) {
      footerInView = entries[0].isIntersecting;
      onScrollFrame();
    }, { rootMargin: "0px 0px -12% 0px" }).observe($(".footer"));
  }
  var lastY = scrollY || 0, scrollTick = false;
  function onScrollFrame() {
    scrollTick = false;
    var y = scrollY || 0, vh = innerHeight;
    var dy = y - lastY;
    scrollVel = clamp(dy, -60, 60);
    if (Math.abs(dy) > 0.5) wake();
    /* Dock: in after a short scroll (or 1.4s on mobile), out on fast
       scroll-down / at footer, back on scroll-up. Desktop: after 75% vh. */
    if (dock) {
      var desktop = innerWidth >= 1024;
      var ready = desktop ? y > vh * 0.75
                          : (y > 200 || Date.now() - dockArmedAt > 1400);
      var hide = footerInView || (dy > 16 && y > 620);
      if (dy < -4) hide = footerInView;
      dock.classList.toggle("is-micro-in", ready && !hide);
      dock.classList.toggle("is-micro-hidden", !ready || hide);
    }
    if (backTop) {
      backTop.classList.toggle("is-visible", y > vh * 1.1);
      if (ringBar) {
        var max = doc.documentElement.scrollHeight - vh;
        var p = max > 0 ? clamp(y / max, 0, 1) : 0;
        ringBar.style.strokeDashoffset = (100 - p * 100).toFixed(1);
      }
    }
    lastY = y;
    refreshMagnetRects();
  }
  addEventListener("scroll", function () {
    if (!scrollTick) { scrollTick = true; requestAnimationFrame(onScrollFrame); }
  }, { passive: true });
  /* Mobile dock entrance even without scroll (call always reachable) */
  setTimeout(onScrollFrame, 1450);

  /* ---------------- global pointer + resize + mode changes ---------------- */
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
    if (cursor.active) { dot.classList.add("is-on"); ring.classList.add("is-on"); }
    wake();
  }, { passive: true });
  doc.addEventListener("pointerover", cursorState, { passive: true });
  doc.documentElement.addEventListener("pointerleave", function () {
    mouse.seen = false;
    if (dot) dot.classList.remove("is-on");
    if (ring) ring.classList.remove("is-on");
    wake();
  });
  addEventListener("blur", function () {
    if (dot) dot.classList.remove("is-on");
    if (ring) ring.classList.remove("is-on", "is-press");
  });
  var resizeTick = false;
  addEventListener("resize", function () {
    if (resizeTick) return; resizeTick = true;
    requestAnimationFrame(function () {
      resizeTick = false;
      refreshMagnetRects();
      if (!reduced) marquees.forEach(fillMarquee);
      onScrollFrame(); wake();
    });
  }, { passive: true });
  if (doc.fonts && doc.fonts.ready) {
    doc.fonts.ready.then(function () {
      refreshMagnetRects();
      if (!reduced) marquees.forEach(fillMarquee);
    });
  }
  function onModeChange() {
    fine = mqFine.matches; reduced = mqReduced.matches;
    if (!fine || reduced) {
      magnets.forEach(function (m) {
        m.cx = m.cy = m.tx = m.ty = 0;
        m.el.style.removeProperty("--mmx"); m.el.style.removeProperty("--mmy");
        m.el.style.removeProperty("--mix"); m.el.style.removeProperty("--miy");
      });
      tilts.forEach(function (st) {
        st.hot = false; st.rx = st.ry = st.trx = st.try_ = 0;
        st.el.classList.remove("is-micro-tilting");
        st.el.style.removeProperty("--mrx"); st.el.style.removeProperty("--mry");
      });
    }
    if (reduced) {
      marquees.forEach(function (m) {
        m.wrap.classList.remove("micro-marquee-on");
        m.track.style.transform = "";
      });
    } else {
      marquees.forEach(function (m) { m.wrap.classList.add("micro-marquee-on"); fillMarquee(m); });
    }
    armCursor(); wake();
  }
  if (mqFine.addEventListener) mqFine.addEventListener("change", onModeChange);
  if (mqReduced.addEventListener) mqReduced.addEventListener("change", onModeChange);
  doc.addEventListener("visibilitychange", function () {
    if (!doc.hidden) { lastT = 0; wake(); }
  });

  /* ---------------- init ---------------- */
  scanMagnetic();
  scanTilt();
  scanMarquee();
  armCursor();
  onScrollFrame();
  wake();

  /* Coordinator hook for dynamically injected content */
  window.IndurkarMicro = {
    refresh: function () { scanMagnetic(); scanTilt(); scanMarquee(); onScrollFrame(); wake(); }
  };
})();

})();

/* ===== lane-08-smile-slider.js ===== */
;(function(){
/* ==========================================================================
   LANE 08/12 · V3 — SMILE SLIDER behaviour (vanilla, zero dependencies)
   Pointer Events unify mouse + touch + pen. touch-action:pan-y on the stage
   keeps vertical page scroll native while horizontal drags drive the seam.
   Keyboard: ←/→ (±2, Shift ±10), Home, End. Intro sweep once in view.
   Honesty lock: same generic photo, two colour treatments — never a
   patient before/after. Labels stay neutral ("Drag to explore").
   ========================================================================== */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(root) {
    if (root.dataset.sliderInit) return;
    root.dataset.sliderInit = '1';
    var stage = root.querySelector('[data-slider-stage]');
    var handle = root.querySelector('[data-slider-handle]');
    if (!stage || !handle) return;

    var pos = 50, dragging = false, raf = null, introDone = false;

    function render() {
      raf = null;
      root.style.setProperty('--pos', pos.toFixed(2) + '%');
      handle.setAttribute('aria-valuenow', String(Math.round(pos)));
      handle.setAttribute('aria-valuetext',
        Math.round(pos) + '% studio light, ' + (100 - Math.round(pos)) +
        '% natural colour');
    }
    function setPos(p) {
      pos = Math.max(2, Math.min(98, p));
      if (!raf) raf = requestAnimationFrame(render);
    }
    function posFromEvent(e) {
      var r = stage.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * 100;
    }

    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; introDone = true;
      root.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      setPos(posFromEvent(e));
      e.preventDefault();
    });
    stage.addEventListener('pointermove', function (e) {
      if (dragging) setPos(posFromEvent(e));
    });
    function endDrag() {
      dragging = false;
      root.classList.remove('is-dragging');
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('lostpointercapture', endDrag);
    /* Images must never start a native drag / long-press callout */
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('contextmenu', function (e) {
      if (dragging) e.preventDefault();
    });

    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 2, handled = true;
      introDone = true;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setPos(pos - step);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setPos(pos + step);
      else if (e.key === 'Home') setPos(2);
      else if (e.key === 'End') setPos(98);
      else handled = false;
      if (handled) e.preventDefault();
    });

    /* One gentle intro sweep when first seen — teaches the drag, then stops */
    if (!reduced && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || introDone) return;
          introDone = true; io.disconnect();
          var t0 = null;
          (function sweep(t) {
            if (dragging) return;
            if (!t0) t0 = t;
            var k = Math.min(1, (t - t0) / 1600);
            var ease = 1 - Math.pow(1 - k, 3);
            setPos(50 + Math.sin(ease * Math.PI) * 20); /* 50 → 70 → 50 */
            if (k < 1) requestAnimationFrame(sweep);
          })(performance.now());
        });
      }, { threshold: 0.45 });
      io.observe(root);
    }
    render();
  }

  function initAll(scope) {
    (scope || document).querySelectorAll('[data-smile-slider]')
      .forEach(init);
  }
  window.IndurkarSmileSlider = { initAll: initAll };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', function () { initAll(); });
  else initAll();
})();

})();
