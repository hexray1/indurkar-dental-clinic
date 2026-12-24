/* ==========================================================================
   INDURKAR DENTAL CLINIC — V2 MOTION JS (Lane 10/12)
   Vanilla, no frameworks. Transform/opacity only. rAF + lerp for butter.
   Award restraint: few things move, everything moves slowly (expo.out).
   Content is visible without JS — hiding is gated behind html.js, and a
   2.5s safety net force-reveals if anything stalls.
   Load: <script src="lane-10-motion.js" defer></script>
   Optional anti-flash in <head>: <script>document.documentElement.classList.add('js')</script>
   ========================================================================== */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  root.classList.add("js");

  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var easeOutExpo = function (p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); };

  /* ---------- Hero entrance + word-mask headlines ---------- */
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = "1";
    var i = 0;
    /* Only plain-text nodes are split; nested markup (e.g. .grad-text) stays intact */
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3 || !node.textContent.trim()) return;
      var frag = doc.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(" ")); return; }
        var w = doc.createElement("span"); w.className = "w";
        var inner = doc.createElement("span"); inner.className = "w-in";
        inner.style.setProperty("--i", i++);
        inner.textContent = part;
        w.appendChild(inner); frag.appendChild(w);
      });
      el.replaceChild(frag, node);
    });
  }
  if (!reduced) $$("[data-split]").forEach(splitWords);

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      $$(".hero").forEach(function (h) { h.classList.add("is-in"); });
      root.classList.add("is-ready");
    });
  });
  /* Safety: never leave content hidden */
  setTimeout(function () {
    $$("[data-reveal],[data-hero]").forEach(function (el) { el.classList.add("is-inview"); });
    $$(".hero").forEach(function (h) { h.classList.add("is-in"); });
  }, 2600);

  /* ---------- Reveal choreography (IO, once, auto-stagger cap 6) ---------- */
  $$("[data-reveal-group]").forEach(function (group) {
    $$("[data-reveal]", group).forEach(function (el, idx) {
      if (!el.style.getPropertyValue("--i")) el.style.setProperty("--i", Math.min(idx, 6));
    });
  });
  if ("IntersectionObserver" in window && !reduced) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-inview"); revealIO.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal], .bars, .img-reveal, [data-ring]").forEach(function (el) { revealIO.observe(el); });
  } else {
    $$("[data-reveal], .bars, .img-reveal, [data-ring]").forEach(function (el) { el.classList.add("is-inview"); });
  }

  /* ---------- Counters — rAF, easeOutExpo, real numbers only ----------
     HTML text = final value (no-JS safe). data-count="1164" data-decimals="1"
     data-prefix / data-suffix supported. en-IN grouping (1,164). */
  function formatNum(v, dec) {
    return v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function animateCounter(el) {
    var target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;
    var dec = parseInt(el.dataset.decimals || "0", 10);
    var pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduced) { el.textContent = pre + formatNum(target, dec) + suf; return; }
    var dur = 2200, start = null;
    function frame(now) {
      if (!start) start = now;
      var p = clamp((now - start) / dur, 0, 1);
      el.textContent = pre + formatNum(target * easeOutExpo(p), dec) + suf;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCounter(e.target); countIO.unobserve(e.target); }
      });
    }, { threshold: 0.45 });
    $$("[data-count]").forEach(function (el) { countIO.observe(el); });
  } else { $$("[data-count]").forEach(animateCounter); }

  /* ---------- Header state + scroll progress + sticky bar + back-to-top
     One rAF-throttled passive scroll handler for all four. ---------- */
  var header = $(".header"), progress = $(".scroll-progress"),
      stickyBar = $(".sticky-bar"), backTop = $(".back-top");
  var scrollTicking = false;
  function onScrollFrame() {
    var y = window.scrollY || 0;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0) + ")";
    if (stickyBar) stickyBar.classList.toggle("is-visible", y > window.innerHeight * 0.72);
    if (backTop) backTop.classList.toggle("is-visible", y > window.innerHeight * 1.1);
    scrollTicking = false;
  }
  addEventListener("scroll", function () {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScrollFrame); }
  }, { passive: true });
  onScrollFrame();
  if (backTop) backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Drawer (mobile nav) ---------- */
  var burger = $(".burger"), drawer = $(".drawer"), scrim = $(".drawer-scrim");
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    if (scrim) scrim.classList.toggle("is-open", open);
    if (burger) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    doc.body.classList.toggle("is-locked", open);
    if (open) { var f = $(".drawer__close", drawer) || $("a", drawer); if (f) f.focus(); }
    else if (burger) burger.focus();
  }
  if (burger && drawer) {
    $$(".drawer__link", drawer).forEach(function (l, i) { l.style.setProperty("--i", i); });
    burger.addEventListener("click", function () {
      setDrawer(!drawer.classList.contains("is-open"));
    });
    if (scrim) scrim.addEventListener("click", function () { setDrawer(false); });
    var closeBtn = $(".drawer__close", drawer);
    if (closeBtn) closeBtn.addEventListener("click", function () { setDrawer(false); });
    $$("a", drawer).forEach(function (a) {
      a.addEventListener("click", function () { setDrawer(false); });
    });
  }

  /* ---------- Accordion (one open at a time, ARIA) ---------- */
  $$(".accordion").forEach(function (acc) {
    var items = $$(".accordion__item", acc);
    items.forEach(function (item) {
      var btn = $(".accordion__q", item), panel = $(".accordion__a", item);
      if (!btn) return;
      btn.setAttribute("aria-expanded", item.classList.contains("is-open") ? "true" : "false");
      if (panel && !panel.id) panel.id = "acc-" + Math.random().toString(36).slice(2, 8);
      if (panel) btn.setAttribute("aria-controls", panel.id);
      btn.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");
        items.forEach(function (other) {
          other.classList.remove("is-open");
          var b = $(".accordion__q", other);
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (willOpen) { item.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
      });
    });
  });

  /* ---------- Chips (single-select groups: data-chip-group) ---------- */
  $$("[data-chip-group]").forEach(function (group) {
    var chips = $$(".chip", group);
    var out = group.dataset.chipTarget ? $(group.dataset.chipTarget) : null;
    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", chip.classList.contains("is-active") ? "true" : "false");
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("is-active"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("is-active"); chip.setAttribute("aria-pressed", "true");
        if (out && chip.dataset.tip) {
          out.textContent = chip.dataset.tip;
          out.classList.remove("is-updated"); void out.offsetWidth; out.classList.add("is-updated");
        }
        group.dispatchEvent(new CustomEvent("chip:change", { bubbles: true, detail: { value: chip.dataset.value || chip.textContent.trim() } }));
      });
    });
  });

  /* ---------- Magnetic buttons (≤6px) + 3D tilt (≤5°) — pointer-fine only ---------- */
  if (finePointer && !reduced) {
    $$(".btn--magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = clamp((e.clientX - r.left - r.width / 2) * 0.16, -6, 6);
        var y = clamp((e.clientY - r.top - r.height / 2) * 0.22, -6, 6);
        el.style.setProperty("--mx", x.toFixed(1) + "px");
        el.style.setProperty("--my", y.toFixed(1) + "px");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--mx", "0px"); el.style.setProperty("--my", "0px");
      });
    });
    $$(".card--tilt").forEach(function (card) {
      if (!$(".card__glare", card)) {
        var g = doc.createElement("span"); g.className = "card__glare"; g.setAttribute("aria-hidden", "true");
        card.appendChild(g);
      }
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add("is-tilting");
        card.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 10).toFixed(2) + "deg");
        card.style.setProperty("--px", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--py", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
      });
    });

    /* Custom cursor — lerp follow, grows on interactive, native cursor kept */
    var cursor = $(".cursor");
    if (!cursor) {
      cursor = doc.createElement("div"); cursor.className = "cursor";
      cursor.setAttribute("aria-hidden", "true"); doc.body.appendChild(cursor);
    }
    var cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, cursorRaf = null;
    function cursorLoop() {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      cursor.style.transform = "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) cursorRaf = requestAnimationFrame(cursorLoop);
      else cursorRaf = null;
    }
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; cursor.classList.add("is-on");
      if (!cursorRaf) cursorRaf = requestAnimationFrame(cursorLoop);
    }, { passive: true });
    doc.addEventListener("pointerover", function (e) {
      cursor.classList.toggle("is-grow",
        !!e.target.closest("a,button,summary,.chip,.quiz__option,.gallery__item,input,select,textarea"));
    }, { passive: true });
    addEventListener("pointerdown", function () { cursor.classList.add("is-press"); }, { passive: true });
    addEventListener("pointerup", function () { cursor.classList.remove("is-press"); }, { passive: true });
    doc.documentElement.addEventListener("pointerleave", function () { cursor.classList.remove("is-on"); });
  }

  /* ---------- Parallax — data-parallax="0.05", lerp, transform only ---------- */
  var parallaxEls = $$("[data-parallax]");
  if (parallaxEls.length && !reduced && finePointer) {
    var pTicking = false;
    function parallaxFrame() {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var factor = clamp(parseFloat(el.dataset.parallax) || 0.05, -0.1, 0.1);
        var offset = (r.top + r.height / 2 - vh / 2) * -factor;
        el.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
      });
      pTicking = false;
    }
    addEventListener("scroll", function () {
      if (!pTicking) { pTicking = true; requestAnimationFrame(parallaxFrame); }
    }, { passive: true });
    parallaxFrame();
  }

  /* ---------- Marquee: ensure seamless duplicate ---------- */
  $$(".marquee__track").forEach(function (track) {
    var groups = $$(".marquee__group", track);
    if (groups.length === 1) {
      var clone = groups[0].cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    }
  });

  /* ---------- Open-now status — Asia/Kolkata, daily 9:00–22:00 ---------- */
  function istNow() {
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
      var d = new Date(); return d.getHours() * 60 + d.getMinutes();
    }
  }
  function renderOpenStatus() {
    var mins = istNow(), open = mins >= 9 * 60 && mins < 22 * 60;
    $$("[data-open-status]").forEach(function (el) {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      var label = $("[data-open-label]", el) || el;
      label.textContent = open
        ? "Open now · Closes 10 PM"
        : (mins < 9 * 60 ? "Opens today at 9 AM" : "Opens tomorrow at 9 AM");
    });
  }
  renderOpenStatus();
  setInterval(renderOpenStatus, 60000);

  /* ---------- Gallery lightbox ---------- */
  var lightbox = $(".lightbox"), galleryItems = $$(".gallery__item");
  if (lightbox && galleryItems.length) {
    var lbImg = $(".lightbox__img", lightbox), lbCap = $(".lightbox__cap", lightbox),
        lbCount = $(".lightbox__count", lightbox), current = 0, lastFocus = null;
    function show(i) {
      current = (i + galleryItems.length) % galleryItems.length;
      var item = galleryItems[current], img = $("img", item);
      var full = item.dataset.full || (img ? (img.dataset.full || img.src) : "");
      if (lbImg) { lbImg.src = full; lbImg.alt = img ? img.alt : ""; }
      if (lbCap) lbCap.textContent = item.dataset.caption || (img ? img.alt : "");
      if (lbCount) lbCount.textContent = (current + 1) + " / " + galleryItems.length;
    }
    function openLightbox(i) {
      lastFocus = doc.activeElement; show(i);
      lightbox.classList.add("is-open"); doc.body.classList.add("is-locked");
      var c = $(".lightbox__close", lightbox); if (c) c.focus();
    }
    function closeLightbox() {
      lightbox.classList.remove("is-open"); doc.body.classList.remove("is-locked");
      if (lastFocus) lastFocus.focus();
    }
    galleryItems.forEach(function (item, i) {
      item.addEventListener("click", function () { openLightbox(i); });
    });
    var lbClose = $(".lightbox__close", lightbox),
        lbPrev = $(".lightbox__prev", lightbox), lbNext = $(".lightbox__next", lightbox);
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { show(current - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { show(current + 1); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
    lightbox._close = closeLightbox; lightbox._show = function (d) { show(current + d); };
    var touchX = null;
    lightbox.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 48) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });
  }

  /* ---------- Search overlay (client-side index from data-search-item) ----
     Markup: [data-search-open] buttons · .search-overlay with
     .search-overlay__input + .search-results · hidden index items:
     <a data-search-item data-title="Root Canal" data-tag="Treatment"
        data-desc="..." href="treatments.html#root-canal"></a>            */
  var searchOverlay = $(".search-overlay");
  if (searchOverlay) {
    var sInput = $(".search-overlay__input", searchOverlay),
        sResults = $(".search-results", searchOverlay),
        sIndex = $$("[data-search-item]").map(function (a) {
          return { title: a.dataset.title || a.textContent.trim(),
                   tag: a.dataset.tag || "", desc: a.dataset.desc || "",
                   href: a.getAttribute("href") || "#" };
        });
    function renderResults(q) {
      if (!sResults) return;
      q = (q || "").trim().toLowerCase();
      var hits = sIndex.filter(function (it) {
        return !q || (it.title + " " + it.tag + " " + it.desc).toLowerCase().indexOf(q) > -1;
      }).slice(0, 8);
      sResults.innerHTML = hits.length ? hits.map(function (it, i) {
        return '<a class="search-results__item' + (i === 0 ? " is-active" : "") + '" href="' + it.href + '">' +
          "<span><strong>" + it.title + "</strong>" +
          (it.desc ? "<small>" + it.desc + "</small>" : "") + "</span>" +
          (it.tag ? '<span class="search-results__tag">' + it.tag + "</span>" : "") + "</a>";
      }).join("") : '<p class="search-results__empty">No matches — try “root canal”, “implant” or call 084838 38268.</p>';
    }
    function openSearch() {
      searchOverlay.classList.add("is-open"); doc.body.classList.add("is-locked");
      renderResults("");
      if (sInput) { sInput.value = ""; setTimeout(function () { sInput.focus(); }, 80); }
    }
    function closeSearch() {
      searchOverlay.classList.remove("is-open"); doc.body.classList.remove("is-locked");
    }
    $$("[data-search-open]").forEach(function (b) { b.addEventListener("click", openSearch); });
    var sClose = $(".search-overlay__close", searchOverlay);
    if (sClose) sClose.addEventListener("click", closeSearch);
    searchOverlay.addEventListener("click", function (e) { if (e.target === searchOverlay) closeSearch(); });
    if (sInput) {
      sInput.addEventListener("input", function () { renderResults(sInput.value); });
      sInput.addEventListener("keydown", function (e) {
        var items = $$(".search-results__item", sResults);
        var active = items.findIndex(function (it) { return it.classList.contains("is-active"); });
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          var next = clamp(active + (e.key === "ArrowDown" ? 1 : -1), 0, items.length - 1);
          items.forEach(function (it, i) { it.classList.toggle("is-active", i === next); });
        } else if (e.key === "Enter" && items[active]) {
          e.preventDefault(); items[active].click();
        }
      });
    }
    searchOverlay._close = closeSearch;
  }

  /* ---------- Quiz (multi-step, progress bar, result) ----------
     .quiz > .quiz__step[data-step] with .quiz__option[data-value];
     [data-quiz-next] [data-quiz-back] [data-quiz-restart];
     result step: .quiz__step--result with [data-quiz-summary].        */
  $$(".quiz").forEach(function (quiz) {
    var steps = $$(".quiz__step", quiz), bar = $(".quiz__bar", quiz),
        answers = {}, idx = 0;
    function go(n) {
      idx = clamp(n, 0, steps.length - 1);
      steps.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
      if (bar) bar.style.transform = "scaleX(" + (steps.length > 1 ? idx / (steps.length - 1) : 1) + ")";
      var summary = $("[data-quiz-summary]", steps[idx]);
      if (summary) {
        summary.textContent = Object.keys(answers).map(function (k) { return answers[k]; }).join(" · ");
      }
      quiz.dispatchEvent(new CustomEvent("quiz:step", { bubbles: true, detail: { step: idx, answers: answers } }));
    }
    steps.forEach(function (step, si) {
      $$(".quiz__option", step).forEach(function (opt) {
        opt.setAttribute("aria-pressed", "false");
        opt.addEventListener("click", function () {
          $$(".quiz__option", step).forEach(function (o) {
            o.classList.remove("is-selected"); o.setAttribute("aria-pressed", "false");
          });
          opt.classList.add("is-selected"); opt.setAttribute("aria-pressed", "true");
          answers[step.dataset.step || ("q" + si)] = opt.dataset.value || opt.textContent.trim();
          setTimeout(function () { go(idx + 1); }, reduced ? 0 : 420); /* let selection register */
        });
      });
    });
    $$("[data-quiz-next]", quiz).forEach(function (b) { b.addEventListener("click", function () { go(idx + 1); }); });
    $$("[data-quiz-back]", quiz).forEach(function (b) { b.addEventListener("click", function () { go(idx - 1); }); });
    $$("[data-quiz-restart]", quiz).forEach(function (b) {
      b.addEventListener("click", function () {
        answers = {};
        $$(".quiz__option", quiz).forEach(function (o) { o.classList.remove("is-selected"); });
        go(0);
      });
    });
    go(0);
  });

  /* ---------- Planner / form summary + validation ----------
     form[data-planner] fields named concern/time/name/phone;
     [data-planner-summary] receives a call-ready summary (nothing sent).
     Honest by design: summary prepares the call to 084838 38268.       */
  $$("form[data-planner]").forEach(function (form) {
    var summary = $("[data-planner-summary]", form) || $(form.dataset.planner);
    function field(name) { return form.elements[name]; }
    function validate() {
      var ok = true;
      $$("[required]", form).forEach(function (input) {
        var wrap = input.closest(".field"), valid = !!input.value.trim();
        if (valid && input.type === "tel") valid = /^[+\d][\d\s-]{7,}$/.test(input.value.trim());
        if (wrap) wrap.classList.toggle("is-error", !valid);
        input.setAttribute("aria-invalid", String(!valid));
        if (!valid) ok = false;
      });
      return ok;
    }
    function buildSummary() {
      if (!summary) return;
      var concern = field("concern"), time = field("time"),
          name = field("name"), phone = field("phone");
      var lines = [];
      if (concern && concern.value) lines.push("Concern: " + concern.value);
      if (time && time.value) lines.push("Preferred time: " + time.value + " (open daily 9 AM–10 PM)");
      if (name && name.value) lines.push("Name: " + name.value);
      if (phone && phone.value) lines.push("Phone: " + phone.value);
      summary.textContent = lines.length
        ? "Your call summary — " + lines.join(" · ") + ". Call 084838 38268 and read this out; it takes under a minute."
        : "";
      summary.classList.remove("is-updated"); void summary.offsetWidth;
      summary.classList.add("is-updated");
    }
    form.addEventListener("input", buildSummary);
    form.addEventListener("change", buildSummary);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstErr = $(".field.is-error .input, .field.is-error .select", form);
        if (firstErr) firstErr.focus();
        return;
      }
      buildSummary();
      form.dispatchEvent(new CustomEvent("planner:ready", { bubbles: true }));
      var call = $("[data-planner-call]", form);
      if (call) call.focus();
    });
  });

  /* ---------- Share / copy link / print ---------- */
  function toast(msg) {
    var t = $(".toast");
    if (!t) { t = doc.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); doc.body.appendChild(t); }
    t.textContent = msg; t.classList.add("is-show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("is-show"); }, 3200);
  }
  $$("[data-share]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var data = { title: doc.title, text: btn.dataset.shareText || doc.title, url: location.href };
      if (navigator.share) { navigator.share(data).catch(function () {}); }
      else if (navigator.clipboard) {
        navigator.clipboard.writeText(data.url).then(function () { toast("Link copied"); });
      } else { toast(data.url); }
    });
  });
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.dataset.copy || location.href;
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast("Copied: " + text); });
    });
  });
  $$("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () { window.print(); });
  });

  /* ---------- Lazy image fade ---------- */
  $$("img[data-lazy]").forEach(function (img) {
    if (img.complete && img.naturalWidth) img.classList.add("is-loaded");
    else {
      img.addEventListener("load", function () { img.classList.add("is-loaded"); });
      img.addEventListener("error", function () { img.classList.add("is-loaded"); });
    }
  });

  /* ---------- Page transition (internal links, gentle veil) ---------- */
  if (!reduced) {
    var veil = $(".page-veil");
    if (!veil) { veil = doc.createElement("div"); veil.className = "page-veil"; veil.setAttribute("aria-hidden", "true"); doc.body.appendChild(veil); }
    doc.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;
      if (/^(tel:|mailto:|sms:|whatsapp:)/i.test(href)) return;
      if (/^https?:\/\//i.test(href) && a.hostname !== location.hostname) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      e.preventDefault();
      root.classList.add("is-leaving");
      setTimeout(function () { location.href = href; }, 480);
    });
    addEventListener("pageshow", function () { root.classList.remove("is-leaving"); });
  }

  /* ---------- Global keys: Esc closes overlays, "/" opens search ---------- */
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (drawer && drawer.classList.contains("is-open")) setDrawer(false);
      if (lightbox && lightbox.classList.contains("is-open") && lightbox._close) lightbox._close();
      if (searchOverlay && searchOverlay.classList.contains("is-open") && searchOverlay._close) searchOverlay._close();
    }
    if (e.key === "/" && searchOverlay && !/input|textarea|select/i.test(doc.activeElement.tagName)) {
      e.preventDefault();
      var opener = $("[data-search-open]"); if (opener) opener.click();
    }
    if (lightbox && lightbox.classList.contains("is-open") && lightbox._show) {
      if (e.key === "ArrowRight") lightbox._show(1);
      if (e.key === "ArrowLeft") lightbox._show(-1);
    }
  });

  /* ---------- Smooth anchor focus (a11y after jump) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function () {
      var id = a.getAttribute("href").slice(1);
      if (!id) return;
      var target = doc.getElementById(id);
      if (target) setTimeout(function () {
        target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true });
      }, reduced ? 0 : 650);
    });
  });
})();


/* Coordinator extras: language toggle, FAQ/gallery filters */
(function(){
 var btns=document.querySelectorAll('.lang-btn');
 function setLang(l){document.querySelectorAll('[data-i18n]').forEach(function(el){var v=el.getAttribute('data-'+l);if(v)el.textContent=v;});
  btns.forEach(function(b){b.classList.toggle('is-active',b.dataset.lang===l);});
  try{localStorage.setItem('indurkar-lang',l);}catch(e){}}
 btns.forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.lang);});});
 try{var saved=localStorage.getItem('indurkar-lang');if(saved&&saved!=='en')setLang(saved);}catch(e){}
 document.querySelectorAll('[data-filter]').forEach(function(chip){
  chip.addEventListener('click',function(){
   var wrap=chip.closest('.container')||document;
   wrap.querySelectorAll('[data-filter]').forEach(function(c){c.classList.toggle('is-active',c===chip);});
   var f=chip.dataset.filter;
   wrap.querySelectorAll('[data-cat]').forEach(function(item){
    item.style.display=(f==='all'||item.dataset.cat===f)?'':'none';});
  });});
})();
