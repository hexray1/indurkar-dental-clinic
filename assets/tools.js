/* ============================================================
   LANE 08/12 — SMILE TOOLS · Indurkar Dental Clinic, Nanded (V2)
   Vanilla JS, zero dependencies. Coordinator: <script defer> this file;
   tools auto-init on DOMContentLoaded where hooks exist. Safe to load
   on every page (no-op if hook absent).

   DESIGN STANDARD (Sir, 10:29 IST — "$100M website" bar):
   Luxury product configurator, not a quiz widget:
   · ONE clear action per screen/step · generous whitespace
   · restrained violet accent · calm premium type hierarchy
   · precise slow motion: cubic-bezier(.16,1,.3,1) ("expo.out"),
     transform/opacity ONLY (60fps), no layout jumps (min-height
     reserved stages, FLIP-free crossfade+rise)
   · prefers-reduced-motion: instant, no transforms
   · mobile-first, 48px+ tap targets, full keyboard + ARIA live

   TRUTH RULES (hard-coded, do not relax):
   · Verified: 084838 38268 · 9 AM–10 PM daily · Taroda Kh. Naka,
     Nanded · 5.0★/1,164. Verified treatments: root canal, implants,
     cleaning & scaling, dentures. Everything else = "Confirm on call".
   · NO fake booking/submission — planner only builds a call script.
   · NO prices anywhere — cost guidance = factors only.
   · NO diagnosis — guidance language + disclaimer on every result.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Config (coordinator may override before load) ---------- */
  var CFG = Object.assign({
    phoneDisplay: '084838 38268',
    phoneHref: 'tel:+918483838268',
    openHour: 9, closeHour: 22,           // 9 AM – 10 PM daily
    base: '',                              // e.g. '' if pages at root
    paths: {                               // adjust to final V2 routes
      home: 'index.html', treatments: 'treatments.html',
      rootCanal: 'treatments/root-canal.html',
      implants: 'treatments/dental-implants.html',
      cleaning: 'treatments/cleaning-scaling.html',
      dentures: 'treatments/dentures.html',
      checkup: 'treatments.html#check-up',
      crowns: 'treatments.html#crowns-bridges',
      fillings: 'treatments.html#fillings',
      extraction: 'treatments.html#extraction',
      kids: 'treatments.html#kids-dentistry',
      braces: 'treatments.html#braces-alignment',
      whitening: 'treatments.html#whitening',
      gum: 'treatments.html#gum-care',
      tools: 'smile-tools.html', planner: 'appointment.html',
      guides: 'guides.html', faq: 'faq.html', visit: 'visit.html',
      doctors: 'doctors.html', reviews: 'reviews.html', cost: 'cost-guide.html'
    }
  }, window.INDURKAR_TOOLS_CONFIG || {});
  var P = function (k) { return CFG.base + CFG.paths[k]; };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var DISCLAIMER = 'This is general guidance only — not a diagnosis. ' +
    'Only an in-person examination can confirm what your tooth needs. ' +
    'Call ' + CFG.phoneDisplay + ' (9 AM–10 PM, every day) and describe your concern.';

  /* ---------- Injected styles: transform/opacity only ---------- */
  function injectStyles() {
    if ($('#lane08-styles')) return;
    var css = [
      ':root{--t-violet:#7c3aed;--t-violet-soft:rgba(124,58,237,.08);--t-ink:#17102b;--t-muted:#5d5570;--t-line:rgba(23,16,43,.12);--t-ease:cubic-bezier(.16,1,.3,1)}',
      '.tool{max-width:720px;margin:0 auto;padding:clamp(28px,6vw,56px) clamp(20px,5vw,48px);color:var(--t-ink)}',
      '.tool-eyebrow{font-size:.72rem;letter-spacing:.22em;text-transform:uppercase;color:var(--t-violet);font-weight:700;margin:0 0 14px}',
      '.tool h2,.tool h3{line-height:1.08;letter-spacing:-.02em;margin:0 0 12px;font-weight:700}',
      '.tool h2{font-size:clamp(1.9rem,5vw,2.9rem)}.tool h3{font-size:clamp(1.35rem,3.5vw,1.8rem)}',
      '.tool-sub{color:var(--t-muted);font-size:1.05rem;line-height:1.65;margin:0 0 32px;max-width:34em}',
      '.tool-stage{position:relative;min-height:340px}',           /* reserved: no layout jump */
      '.tool-step{opacity:0;transform:translateY(18px);pointer-events:none;position:absolute;inset:0;transition:opacity .65s var(--t-ease),transform .65s var(--t-ease)}',
      '.tool-step.is-active{opacity:1;transform:none;pointer-events:auto;position:relative}',
      '.tool-step.is-leaving{opacity:0;transform:translateY(-12px)}',
      '.tool-progress{height:2px;background:var(--t-line);border-radius:2px;overflow:hidden;margin:0 0 36px}',
      '.tool-progress i{display:block;height:100%;background:var(--t-violet);transform-origin:left;transform:scaleX(0);transition:transform .8s var(--t-ease)}',
      '.tool-step-count{font-size:.78rem;letter-spacing:.16em;text-transform:uppercase;color:var(--t-muted);margin:0 0 18px}',
      '.tool-options{display:grid;gap:12px}',
      '.tool-option{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;min-height:64px;padding:18px 22px;text-align:left;font:inherit;font-size:1.02rem;font-weight:600;color:var(--t-ink);background:#fff;border:1px solid var(--t-line);border-radius:18px;cursor:pointer;transition:transform .45s var(--t-ease),border-color .3s,background .3s}',
      '.tool-option small{display:block;font-weight:400;color:var(--t-muted);margin-top:3px;font-size:.9rem}',
      '.tool-option:hover{border-color:var(--t-violet);transform:translateY(-2px)}',
      '.tool-option:focus-visible,.tool-btn:focus-visible,.tool-input:focus-visible{outline:3px solid var(--t-violet-soft);outline-offset:2px;border-color:var(--t-violet)}',
      '.tool-option[aria-checked="true"]{background:var(--t-violet-soft);border-color:var(--t-violet)}',
      '.tool-option .arr{color:var(--t-violet);transition:transform .45s var(--t-ease)}',
      '.tool-option:hover .arr{transform:translateX(4px)}',
      '.tool-back{margin-top:26px;background:none;border:0;font:inherit;color:var(--t-muted);cursor:pointer;padding:10px 0}',
      '.tool-back:hover{color:var(--t-ink)}',
      '.tool-card{border:1px solid var(--t-line);border-radius:24px;padding:clamp(24px,5vw,40px);background:#fff}',
      '.tool-badge{display:inline-block;font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:var(--t-violet);background:var(--t-violet-soft);padding:6px 12px;border-radius:999px;margin-bottom:16px}',
      '.tool-badge.confirm{color:#8a6d1a;background:rgba(212,175,55,.14)}',
      '.tool-urgency{border-left:3px solid var(--t-violet);padding:4px 0 4px 16px;margin:20px 0;color:var(--t-muted);line-height:1.6}',
      '.tool-urgency.urgent{border-color:#c2410c}',
      '.tool-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}',
      '.tool-btn{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:14px 28px;border-radius:999px;font:inherit;font-weight:700;font-size:1rem;text-decoration:none;cursor:pointer;border:1px solid var(--t-line);background:#fff;color:var(--t-ink);transition:transform .45s var(--t-ease),background .3s,color .3s}',
      '.tool-btn:hover{transform:translateY(-2px)}',
      '.tool-btn.primary{background:var(--t-violet);border-color:var(--t-violet);color:#fff}',
      '.tool-note{font-size:.85rem;color:var(--t-muted);line-height:1.6;margin-top:22px}',
      '.tool-field{margin-bottom:22px}.tool-field label{display:block;font-weight:600;margin-bottom:8px}',
      '.tool-field .hint{font-weight:400;color:var(--t-muted);font-size:.88rem}',
      '.tool-input{width:100%;min-height:56px;padding:14px 18px;font:inherit;font-size:1rem;border:1px solid var(--t-line);border-radius:16px;background:#fff;color:var(--t-ink);box-sizing:border-box}',
      '.tool-error{color:#b42318;font-size:.9rem;margin-top:8px;display:none}',
      '.tool-error.show{display:block}',
      '.tool-summary{white-space:pre-wrap;font:inherit;line-height:1.7;background:var(--t-violet-soft);border-radius:18px;padding:22px;margin:0}',
      '.tool-score{font-size:clamp(3rem,9vw,4.5rem);font-weight:800;letter-spacing:-.03em;line-height:1}',
      '.tool-score small{font-size:1rem;color:var(--t-muted);font-weight:600}',
      '.search-wrap{position:relative;max-width:640px;margin:0 auto}',
      '.search-results{margin-top:14px;display:grid;gap:8px}',
      '.search-hit{display:block;padding:16px 20px;border:1px solid var(--t-line);border-radius:16px;background:#fff;text-decoration:none;color:var(--t-ink);transition:transform .45s var(--t-ease),border-color .3s}',
      '.search-hit:hover,.search-hit.is-cursor{border-color:var(--t-violet);transform:translateY(-2px)}',
      '.search-hit b{display:block}.search-hit span{color:var(--t-muted);font-size:.9rem}',
      '.search-hit mark{background:var(--t-violet-soft);color:inherit;border-radius:3px;padding:0 2px}',
      '@media (prefers-reduced-motion:reduce){.tool-step,.tool-option,.tool-btn,.tool-progress i,.search-hit{transition:none!important;transform:none!important}}',
      '@media print{body *{visibility:hidden}.tool-print,.tool-print *{visibility:visible}.tool-print{position:absolute;inset:0}}'
    ].join('\n');
    var st = document.createElement('style'); st.id = 'lane08-styles'; st.textContent = css;
    document.head.appendChild(st);
  }

  /* Step transition helper — crossfade+rise, height reserved by stage */
  function showStep(stage, el) {
    var cur = $('.tool-step.is-active', stage);
    if (cur && cur !== el && !reduced) {
      cur.classList.add('is-leaving');
      setTimeout(function () { cur.classList.remove('is-active', 'is-leaving'); }, 320);
    } else if (cur && cur !== el) cur.classList.remove('is-active');
    el.classList.add('is-active');
    var focusable = $('h3,h2', el);
    if (focusable) { focusable.setAttribute('tabindex', '-1'); focusable.focus({ preventScroll: true }); }
  }
  function progressBar(total) {
    return '<div class="tool-progress" aria-hidden="true"><i></i></div>';
  }
  function setProgress(root, frac) {
    var i = $('.tool-progress i', root); if (i) i.style.transform = 'scaleX(' + Math.max(0, Math.min(1, frac)) + ')';
  }
  function callBtn(label) {
    return '<a class="tool-btn primary" href="' + CFG.phoneHref + '">' + esc(label || ('Call ' + CFG.phoneDisplay)) + '</a>';
  }

  /* ================================================================
     3) SYMPTOM / CONCERN GUIDE DATA (also powers Finder + search)
     urgency: 'soon' | 'prompt' | 'routine' — general guidance only.
     verified:true = mentioned in patient reviews; else confirm-on-call.
     ================================================================ */
  var CONCERNS = [
    { id: 'tooth-pain', label: 'Tooth pain', sub: 'Aching, throbbing or sharp pain',
      treatment: 'Root canal treatment or filling — depends on the cause', path: 'rootCanal', verified: true,
      urgency: 'prompt', urgencyText: 'Persistent or throbbing pain generally should not wait — call the same day if you can. Severe pain, swelling, fever, or trouble opening the mouth needs urgent care; if the clinic is closed, seek emergency care.',
      keywords: 'dard pain ache throbbing cavity decay infection' },
    { id: 'bleeding-gums', label: 'Bleeding or swollen gums', sub: 'Blood while brushing, tender gums',
      treatment: 'Professional cleaning & scaling; gum care if needed', path: 'cleaning', verified: true,
      urgency: 'soon', urgencyText: 'Bleeding gums are commonly a sign of plaque/tartar build-up. Book a cleaning soon; if bleeding is heavy or gums are very swollen/painful, call promptly.',
      keywords: 'gums bleeding swollen masude khoon gingivitis tartar plaque' },
    { id: 'missing-tooth', label: 'Missing tooth / teeth', sub: 'Gap affecting eating or smile',
      treatment: 'Dental implant, bridge or denture — options compared on call', path: 'implants', verified: true,
      urgency: 'routine', urgencyText: 'Not usually an emergency, but earlier replacement generally makes treatment simpler. A relaxed consultation is a good first step.',
      keywords: 'missing gap implant denture bridge replacement khali' },
    { id: 'sensitivity', label: 'Sensitivity', sub: 'Sharp zing with cold, hot or sweet',
      treatment: 'Check-up first — cleaning, filling or other care as found', path: 'checkup', verified: false,
      urgency: 'soon', urgencyText: 'Brief sensitivity is common; sensitivity that lingers, or pain on biting, is worth a prompt check-up so a small issue stays small.',
      keywords: 'sensitivity cold hot sweet jhanjhanahat enamel' },
    { id: 'stains', label: 'Stains / dull smile', sub: 'Yellowing, tea/coffee stains',
      treatment: 'Cleaning & polishing; whitening availability to confirm', path: 'cleaning', verified: true,
      urgency: 'routine', urgencyText: 'Cosmetic and routine — plan it at your convenience. A cleaning is usually the first step before any whitening discussion.',
      keywords: 'stains yellow whitening polish smile peele daant' },
    { id: 'bad-breath', label: 'Bad breath', sub: 'Persistent despite brushing',
      treatment: 'Cleaning & scaling with a gum check', path: 'cleaning', verified: true,
      urgency: 'routine', urgencyText: 'Often linked to tartar or gum issues that a cleaning addresses. If it persists after cleaning, mention it on your visit so the cause can be checked.',
      keywords: 'bad breath smell muh ki badbu halitosis' },
    { id: 'loose-denture', label: 'Loose / uncomfortable denture', sub: 'Slipping, sore spots, poor fit',
      treatment: 'Denture review — adjustment, reline or new denture', path: 'dentures', verified: true,
      urgency: 'soon', urgencyText: 'A loose denture that rubs can create sore spots. Call soon for a fit review; stop wearing it over a painful sore and mention that on the call.',
      keywords: 'denture loose batti nakli daant fit sore' },
    { id: 'child-tooth', label: "Child's tooth concern", sub: 'Pain, cavity, fall, or first check-up',
      treatment: "Kids' dentistry — availability to confirm on call", path: 'kids', verified: false,
      urgency: 'prompt', urgencyText: 'A child in pain, or a tooth knocked by a fall, should be seen promptly — call the same day. For a knocked-out permanent tooth, time matters: call immediately for guidance.',
      keywords: 'child kid baby baccha children pediatric' },
    { id: 'broken-tooth', label: 'Broken / chipped tooth', sub: 'Crack, chip or piece missing',
      treatment: 'Filling, crown or root canal — depends on depth', path: 'crowns', verified: false,
      urgency: 'prompt', urgencyText: 'A fresh break with pain or a sharp edge is best seen promptly. Keep any broken piece and mention it when you call.',
      keywords: 'broken chipped cracked fracture tuta' },
    { id: 'crooked', label: 'Crooked / crowded teeth', sub: 'Alignment or bite concern',
      treatment: 'Braces & alignment — availability to confirm on call', path: 'braces', verified: false,
      urgency: 'routine', urgencyText: 'Alignment is planned treatment, not an emergency. A consultation helps you understand options and timelines.',
      keywords: 'crooked braces alignment tedhe crowded bite' },
    { id: 'checkup', label: 'Just a check-up', sub: 'No pain — routine review & cleaning',
      treatment: 'General check-up with cleaning & scaling', path: 'cleaning', verified: true,
      urgency: 'routine', urgencyText: 'The calmest visit there is. Regular check-ups catch small things early, when they are simplest to treat.',
      keywords: 'checkup check-up routine general examination safai' }
  ];
  var concernById = {}; CONCERNS.forEach(function (c) { concernById[c.id] = c; });

  /* ================================================================
     1) TREATMENT FINDER — concern → 2 calm questions → one card.
     Hook: <div data-tool="treatment-finder"></div>
     One question per screen. Answers refine urgency + talking points,
     never a diagnosis.
     ================================================================ */
  var FINDER_Q = {
    duration: { q: 'How long has this been going on?', options: [
      { v: 'today', label: 'Started today / yesterday' },
      { v: 'days', label: 'A few days' },
      { v: 'weeks', label: 'Weeks or longer' },
      { v: 'comes-goes', label: 'It comes and goes' } ] },
    severity: { q: 'How much is it affecting your day?', options: [
      { v: 'mild', label: 'Mild — noticeable, manageable' },
      { v: 'moderate', label: 'Moderate — eating or sleep is disturbed' },
      { v: 'severe', label: 'Severe — hard to ignore' } ] }
  };

  function initTreatmentFinder(root) {
    root.classList.add('tool'); root.setAttribute('aria-live', 'polite');
    var state = { concern: null, duration: null, severity: null };
    root.innerHTML =
      '<p class="tool-eyebrow">Treatment Finder</p>' +
      '<h2>Start with what you feel.</h2>' +
      '<p class="tool-sub">Two gentle questions. One clear next step. No forms, no obligation — just guidance before you call.</p>' +
      progressBar() + '<div class="tool-stage"></div>';
    var stage = $('.tool-stage', root);

    function stepConcern() {
      setProgress(root, 0.08);
      stage.innerHTML = '<div class="tool-step"><p class="tool-step-count">Step 1 of 3 — Your concern</p>' +
        '<h3>What best describes it?</h3><div class="tool-options" role="radiogroup" aria-label="Your concern">' +
        CONCERNS.map(function (c) {
          return '<button type="button" class="tool-option" role="radio" aria-checked="false" data-concern="' + c.id + '">' +
            '<span>' + esc(c.label) + '<small>' + esc(c.sub) + '</small></span><span class="arr" aria-hidden="true">→</span></button>';
        }).join('') + '</div></div>';
      showStep(stage, $('.tool-step', stage));
      $$('[data-concern]', stage).forEach(function (b) {
        b.addEventListener('click', function () { state.concern = concernById[b.dataset.concern]; stepQuestion('duration', 2); });
      });
    }
    function stepQuestion(key, n) {
      setProgress(root, n / 3.4);
      var def = FINDER_Q[key];
      stage.innerHTML = '<div class="tool-step"><p class="tool-step-count">Step ' + n + ' of 3</p>' +
        '<h3>' + esc(def.q) + '</h3><div class="tool-options" role="radiogroup" aria-label="' + esc(def.q) + '">' +
        def.options.map(function (o) {
          return '<button type="button" class="tool-option" role="radio" aria-checked="false" data-v="' + o.v + '">' +
            '<span>' + esc(o.label) + '</span><span class="arr" aria-hidden="true">→</span></button>';
        }).join('') + '</div><button type="button" class="tool-back">← Back</button></div>';
      showStep(stage, $('.tool-step', stage));
      $$('[data-v]', stage).forEach(function (b) {
        b.addEventListener('click', function () {
          state[key] = b.dataset.v;
          if (key === 'duration') stepQuestion('severity', 3); else stepResult();
        });
      });
      $('.tool-back', stage).addEventListener('click', function () {
        if (key === 'duration') stepConcern(); else stepQuestion('duration', 2);
      });
    }
    function stepResult() {
      setProgress(root, 1);
      var c = state.concern;
      var urgent = c.urgency === 'prompt' || state.severity === 'severe';
      var when = urgent ? 'We suggest calling today — the clinic is open till 10 PM.'
        : c.urgency === 'soon' ? 'We suggest calling in the next few days to plan a visit.'
        : 'Call whenever suits you — open every day, 9 AM to 10 PM.';
      var sayThis = '“Namaste, mujhe ' + c.label.toLowerCase() + ' ki problem hai' +
        (state.duration === 'today' ? ', kal/aaj se shuru hua hai' :
         state.duration === 'days' ? ', kuch din se hai' :
         state.duration === 'weeks' ? ', kuch hafton se hai' : ', aata-jata rehta hai') +
        '. Appointment ke liye time bata dijiye.”';
      stage.innerHTML = '<div class="tool-step"><div class="tool-card">' +
        '<span class="tool-badge' + (c.verified ? '' : ' confirm') + '">' +
          (c.verified ? 'Mentioned in patient reviews' : 'Confirm availability on call') + '</span>' +
        '<h3>' + esc(c.label) + '</h3>' +
        '<p class="tool-sub" style="margin-bottom:0">A common next step is: <strong style="color:var(--t-ink)">' + esc(c.treatment) + '</strong>.</p>' +
        '<div class="tool-urgency' + (urgent ? ' urgent' : '') + '">' + esc(c.urgencyText) + '<br><strong style="color:var(--t-ink)">' + esc(when) + '</strong></div>' +
        '<p class="tool-note" style="margin-top:0">On the call, you can simply say:<br><em>' + esc(sayThis) + '</em></p>' +
        '<div class="tool-actions">' + callBtn() +
          '<a class="tool-btn" href="' + P(c.path) + '">Read about this treatment</a>' +
          '<a class="tool-btn" href="' + P('planner') + '?concern=' + encodeURIComponent(c.id) + '">Plan my visit</a></div>' +
        '<p class="tool-note">' + esc(DISCLAIMER) + '</p>' +
        '<button type="button" class="tool-back">← Start again</button></div></div>';
      showStep(stage, $('.tool-step', stage));
      $('.tool-back', stage).addEventListener('click', stepConcern);
    }
    stepConcern();
  }

  /* ================================================================
     2) SMILE ASSESSMENT — 6 scored questions, gentle bands.
     Hook: <div data-tool="smile-assessment"></div>
     Score = habits/comfort signals only. Explicitly NOT a health
     score, NOT a diagnosis. Bands: Thriving / Steady / Attention /
     Care soon — always paired with a calm next step.
     ================================================================ */
  var ASSESS_Q = [
    { q: 'How often do you brush?', options: [
      { label: 'Twice a day, every day', s: 3 }, { label: 'Once a day', s: 2 },
      { label: 'Most days, sometimes missed', s: 1 }, { label: 'Irregularly', s: 0 } ] },
    { q: 'When was your last professional cleaning?', options: [
      { label: 'Within 6 months', s: 3 }, { label: '6–12 months ago', s: 2 },
      { label: 'Over a year ago', s: 1 }, { label: 'Never / can’t remember', s: 0 } ] },
    { q: 'Do your gums bleed while brushing?', options: [
      { label: 'Never', s: 3 }, { label: 'Rarely', s: 2 },
      { label: 'Often', s: 1 }, { label: 'Almost every time', s: 0 } ] },
    { q: 'Any tooth pain or sensitivity lately?', options: [
      { label: 'None at all', s: 3 }, { label: 'Occasional sensitivity', s: 2 },
      { label: 'Sensitivity most days', s: 1 }, { label: 'Pain that disturbs eating/sleep', s: 0 } ] },
    { q: 'How confident are you smiling in photos?', options: [
      { label: 'Fully confident', s: 3 }, { label: 'Mostly fine', s: 2 },
      { label: 'I hide my smile sometimes', s: 1 }, { label: 'I avoid smiling in photos', s: 0 } ] },
    { q: 'Any missing, broken or loose teeth?', options: [
      { label: 'No, all good', s: 3 }, { label: 'A small chip', s: 2 },
      { label: 'One missing/broken tooth', s: 1 }, { label: 'Several, eating is difficult', s: 0 } ] }
  ];
  var ASSESS_BANDS = [
    { min: 15, title: 'Thriving smile', body: 'Your habits and comfort signals look strong. Keep the rhythm — a routine check-up and cleaning every six months or so helps it stay that way.' },
    { min: 11, title: 'Steady, with small wins available', body: 'You are doing a lot right. A professional cleaning and a quick review would likely polish the small things before they grow.' },
    { min: 6, title: 'Worth some attention', body: 'A few signals suggest your smile would benefit from a check-up soon — earlier is generally simpler and gentler. One calm visit can map everything out.' },
    { min: 0, title: 'Let’s take care of this together', body: 'Your answers suggest discomfort or concerns that deserve prompt, gentle attention. Please call today — describe what you feel, and the clinic will guide you. You do not need to decide any treatment on the call.' }
  ];

  function initSmileAssessment(root) {
    root.classList.add('tool'); root.setAttribute('aria-live', 'polite');
    var idx = 0, answers = [];
    root.innerHTML = '<p class="tool-eyebrow">Smile Assessment</p>' +
      '<h2>Six questions. A calmer picture.</h2>' +
      '<p class="tool-sub">A gentle self-check of habits and comfort — not a medical score and not a diagnosis.</p>' +
      progressBar() + '<div class="tool-stage"></div>';
    var stage = $('.tool-stage', root);
    function step() {
      setProgress(root, idx / ASSESS_Q.length);
      if (idx >= ASSESS_Q.length) return result();
      var def = ASSESS_Q[idx];
      stage.innerHTML = '<div class="tool-step"><p class="tool-step-count">Question ' + (idx + 1) + ' of ' + ASSESS_Q.length + '</p>' +
        '<h3>' + esc(def.q) + '</h3><div class="tool-options" role="radiogroup" aria-label="' + esc(def.q) + '">' +
        def.options.map(function (o, i) {
          return '<button type="button" class="tool-option" role="radio" aria-checked="false" data-i="' + i + '">' +
            '<span>' + esc(o.label) + '</span><span class="arr" aria-hidden="true">→</span></button>';
        }).join('') + '</div>' + (idx > 0 ? '<button type="button" class="tool-back">← Back</button>' : '') + '</div>';
      showStep(stage, $('.tool-step', stage));
      $$('[data-i]', stage).forEach(function (b) {
        b.addEventListener('click', function () { answers[idx] = def.options[+b.dataset.i].s; idx++; step(); });
      });
      var back = $('.tool-back', stage);
      if (back) back.addEventListener('click', function () { idx--; step(); });
    }
    function result() {
      setProgress(root, 1);
      var score = answers.reduce(function (a, b) { return a + b; }, 0);
      var max = ASSESS_Q.length * 3;
      var band = ASSESS_BANDS.filter(function (b) { return score >= b.min; })[0];
      stage.innerHTML = '<div class="tool-step"><div class="tool-card">' +
        '<span class="tool-badge">Your gentle guidance</span>' +
        '<p class="tool-score">' + score + '<small> / ' + max + ' comfort signals</small></p>' +
        '<h3 style="margin-top:14px">' + esc(band.title) + '</h3>' +
        '<p class="tool-sub" style="margin-bottom:0">' + esc(band.body) + '</p>' +
        '<div class="tool-actions">' + callBtn() +
          '<a class="tool-btn" href="' + P('tools') + '#treatment-finder">Try the Treatment Finder</a></div>' +
        '<p class="tool-note">' + esc(DISCLAIMER) + '</p>' +
        '<button type="button" class="tool-back">← Retake</button></div></div>';
      showStep(stage, $('.tool-step', stage));
      $('.tool-back', stage).addEventListener('click', function () { idx = 0; answers = []; step(); });
    }
    step();
  }

  /* ================================================================
     4) APPOINTMENT PLANNER — builds a call script, books NOTHING.
     Hook: <div data-tool="appointment-planner"></div>
     Optional deep-link: appointment.html?concern=tooth-pain
     Validates: date not in past · time within 9:00–22:00 ·
     today+past-time rejected. Output: printable/shareable summary
     (Web Share API → clipboard fallback) + tel: link.
     ================================================================ */
  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function fmtTime(t) {
    var h = +t.split(':')[0], m = t.split(':')[1];
    var ap = h >= 12 ? 'PM' : 'AM'; var h12 = h % 12 || 12;
    return h12 + ':' + m + ' ' + ap;
  }
  function initPlanner(root) {
    root.classList.add('tool');
    var preselect = new URLSearchParams(location.search).get('concern');
    var today = new Date(); var todayIso = today.toISOString().slice(0, 10);
    root.innerHTML =
      '<p class="tool-eyebrow">Appointment Planner</p>' +
      '<h2>Plan the call. We’ll do the rest.</h2>' +
      '<p class="tool-sub">Choose a preferred day and time, and we’ll prepare exactly what to say. ' +
      'Nothing is booked online — your appointment is confirmed only when you call ' + CFG.phoneDisplay + '.</p>' +
      '<form novalidate>' +
      '<div class="tool-field"><label for="pl-concern">What is the visit for?</label>' +
        '<select class="tool-input" id="pl-concern">' +
        CONCERNS.map(function (c) {
          return '<option value="' + c.id + '"' + (c.id === preselect ? ' selected' : '') + '>' + esc(c.label) + '</option>';
        }).join('') + '</select></div>' +
      '<div class="tool-field"><label for="pl-date">Preferred date</label>' +
        '<input class="tool-input" type="date" id="pl-date" min="' + todayIso + '" value="' + todayIso + '">' +
        '<p class="tool-error" id="pl-date-err" role="alert"></p></div>' +
      '<div class="tool-field"><label for="pl-time">Preferred time <span class="hint">(clinic hours: 9:00 AM – 10:00 PM, every day)</span></label>' +
        '<input class="tool-input" type="time" id="pl-time" min="09:00" max="21:30" step="1800" value="11:00">' +
        '<p class="tool-error" id="pl-time-err" role="alert"></p></div>' +
      '<div class="tool-field"><label for="pl-name">Your name <span class="hint">(optional — only used in your call script)</span></label>' +
        '<input class="tool-input" type="text" id="pl-name" autocomplete="name" placeholder="e.g. Rahul Patil"></div>' +
      '<div class="tool-field"><label for="pl-note">Anything else to mention? <span class="hint">(optional)</span></label>' +
        '<input class="tool-input" type="text" id="pl-note" placeholder="e.g. pain since 2 days, right side"></div>' +
      '<button type="submit" class="tool-btn primary" style="width:100%">Prepare my call summary</button>' +
      '</form><div class="tool-stage" style="min-height:0;margin-top:32px" aria-live="polite"></div>';
    var stage = $('.tool-stage', root);

    $('form', root).addEventListener('submit', function (e) {
      e.preventDefault();
      var concern = concernById[$('#pl-concern', root).value];
      var dateV = $('#pl-date', root).value, timeV = $('#pl-time', root).value;
      var name = $('#pl-name', root).value.trim(), note = $('#pl-note', root).value.trim();
      var dErr = $('#pl-date-err', root), tErr = $('#pl-time-err', root);
      dErr.classList.remove('show'); tErr.classList.remove('show');
      var ok = true;
      if (!dateV) { dErr.textContent = 'Please choose a date.'; dErr.classList.add('show'); ok = false; }
      else if (dateV < todayIso) { dErr.textContent = 'That date has passed — please choose today or a future date.'; dErr.classList.add('show'); ok = false; }
      if (!timeV) { tErr.textContent = 'Please choose a time.'; tErr.classList.add('show'); ok = false; }
      else {
        var mins = (+timeV.split(':')[0]) * 60 + (+timeV.split(':')[1]);
        if (mins < CFG.openHour * 60 || mins >= CFG.closeHour * 60) {
          tErr.textContent = 'The clinic is open 9:00 AM to 10:00 PM — please pick a time within those hours.';
          tErr.classList.add('show'); ok = false;
        } else if (dateV === todayIso && mins <= today.getHours() * 60 + today.getMinutes()) {
          tErr.textContent = 'That time today has already passed — pick a later time, or call now and ask what is available.';
          tErr.classList.add('show'); ok = false;
        }
      }
      if (!ok) { stage.innerHTML = ''; return; }

      var summary =
        'INDURKAR DENTAL CLINIC — Appointment call summary\n' +
        'Taroda Kh. Naka, Nanded · Open daily 9 AM–10 PM\n' +
        'Call: ' + CFG.phoneDisplay + '\n\n' +
        (name ? 'Name: ' + name + '\n' : '') +
        'Concern: ' + concern.label + '\n' +
        'Preferred: ' + fmtDate(dateV) + ' at ' + fmtTime(timeV) + '\n' +
        (note ? 'Note: ' + note + '\n' : '') +
        '\nSay on the call:\n“Namaste' + (name ? ', mera naam ' + name + ' hai' : '') +
        '. Mujhe ' + concern.label.toLowerCase() + ' ke liye appointment chahiye. ' +
        'Kya ' + fmtDate(dateV) + ' ko ' + fmtTime(timeV) + ' baje aa sakta/sakti hoon?' +
        (note ? ' ' + note + '.' : '') + '”\n\n' +
        'Note: This summary does not book an appointment. ' +
        'Your visit is confirmed only after speaking with the clinic.';

      stage.innerHTML = '<div class="tool-step tool-print"><div class="tool-card">' +
        '<span class="tool-badge">Ready to call</span><h3>Your call summary</h3>' +
        '<p class="tool-summary">' + esc(summary) + '</p>' +
        '<div class="tool-actions">' + callBtn('Call now — ' + CFG.phoneDisplay) +
        '<button type="button" class="tool-btn" data-act="share">Share / copy summary</button>' +
        '<button type="button" class="tool-btn" data-act="print">Print</button></div>' +
        '<p class="tool-note" data-act="feedback" aria-live="polite"></p>' +
        '<p class="tool-note">Preferred times are a request, not a booking — the clinic will confirm what is available when you call.</p>' +
        '</div></div>';
      showStep(stage, $('.tool-step', stage));
      stage.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      $('[data-act="print"]', stage).addEventListener('click', function () { window.print(); });
      $('[data-act="share"]', stage).addEventListener('click', function () {
        var fb = $('[data-act="feedback"]', stage);
        if (navigator.share) {
          navigator.share({ title: 'Appointment call summary — Indurkar Dental Clinic', text: summary })
            .catch(function () { /* user dismissed */ });
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(summary).then(function () { fb.textContent = 'Copied — paste it anywhere to save or share.'; });
        } else { fb.textContent = 'Select the summary text above to copy it.'; }
      });
    });
  }

  /* ================================================================
     5) SITE SEARCH — index + UI logic.
     Hooks: <div data-tool="site-search"></div>  (full search block)
            or header pattern: <button data-search-open> + the block
            inside a dialog/overlay the coordinator provides; input
            auto-focuses when it becomes visible via [data-search-input].
     Keyboard: ↑ ↓ Enter Esc. Ranked: title > keywords > body.
     ================================================================ */
  var SEARCH_INDEX = [
    { t: 'Home — Indurkar Dental Clinic, Nanded', u: 'home', type: 'Page', d: 'Painless dentistry at Taroda Kh. Naka. 5.0★ from 1,164 Google reviews, open daily 9 AM–10 PM.', k: 'dentist nanded home taroda' },
    { t: 'All Treatments', u: 'treatments', type: 'Page', d: 'Root canal, implants, cleaning, dentures and more — what patients mention, and what to confirm on call.', k: 'treatments services dental care' },
    { t: 'Painless Root Canal', u: 'rootCanal', type: 'Treatment', d: 'Save a painful or infected tooth. The treatment patients praise most for being painless.', k: 'root canal rct pain infection dard' },
    { t: 'Dental Implants', u: 'implants', type: 'Treatment', d: 'A fixed, natural-feeling replacement for missing teeth.', k: 'implant missing tooth fixed replacement' },
    { t: 'Cleaning & Scaling', u: 'cleaning', type: 'Treatment', d: 'Professional plaque and tartar removal for healthier gums and a fresher smile.', k: 'cleaning scaling polish tartar plaque safai stains breath' },
    { t: 'Dentures', u: 'dentures', type: 'Treatment', d: 'Removable replacements that restore eating, speaking and smiling comfort.', k: 'denture batti nakli daant loose fit' },
    { t: 'Crowns & Bridges — confirm on call', u: 'crowns', type: 'Treatment', d: 'Availability to confirm on call.', k: 'crown bridge cap broken tooth' },
    { t: 'Tooth Fillings — confirm on call', u: 'fillings', type: 'Treatment', d: 'Availability to confirm on call.', k: 'filling cavity decay' },
    { t: 'Tooth Extraction — confirm on call', u: 'extraction', type: 'Treatment', d: 'Availability to confirm on call.', k: 'extraction remove wisdom tooth nikalna' },
    { t: "Kids' Dentistry — confirm on call", u: 'kids', type: 'Treatment', d: 'Availability to confirm on call.', k: 'kids child baccha pediatric' },
    { t: 'Braces & Alignment — confirm on call', u: 'braces', type: 'Treatment', d: 'Availability to confirm on call.', k: 'braces alignment crooked tedhe' },
    { t: 'Teeth Whitening — confirm on call', u: 'whitening', type: 'Treatment', d: 'Availability to confirm on call.', k: 'whitening white stains peele' },
    { t: 'Gum Care — confirm on call', u: 'gum', type: 'Treatment', d: 'Availability to confirm on call.', k: 'gum bleeding masude' },
    { t: 'Smile Tools — Finder & Assessment', u: 'tools', type: 'Tool', d: 'Treatment Finder quiz and Smile Assessment. Gentle guidance before you call.', k: 'quiz finder assessment symptom guide tool' },
    { t: 'Appointment Planner', u: 'planner', type: 'Tool', d: 'Pick a preferred day and time, get a ready-to-read call summary. Call ' + CFG.phoneDisplay + ' to confirm.', k: 'appointment book visit plan time schedule' },
    { t: 'Cost Guide — what affects dental cost', u: 'cost', type: 'Guide', d: 'No guesswork: the factors that shape treatment cost, and how to get an exact figure on call.', k: 'cost price charges fees kitna paisa' },
    { t: 'Patient Guides', u: 'guides', type: 'Guide', d: 'Tooth pain, bleeding gums, sensitivity, missing teeth and more — calm, clear guidance.', k: 'guide symptom pain bleeding sensitivity' },
    { t: 'Meet the Doctors', u: 'doctors', type: 'Page', d: 'Dr Manasi Indurkar and Dr Krishna Indurkar — thanked by name in patient reviews.', k: 'doctor manasi krishna indurkar' },
    { t: 'Patient Reviews — 5.0★ · 1,164', u: 'reviews', type: 'Page', d: 'What Nanded says: painless, clean, caring, reasonable cost.', k: 'reviews rating google 5 star' },
    { t: 'Visit Us — Taroda Kh. Naka, Nanded', u: 'visit', type: 'Page', d: 'Near Shetkari Putla. Open daily 9 AM–10 PM. Wheelchair accessible. Call ' + CFG.phoneDisplay + '.', k: 'visit address directions map location timing hours' },
    { t: 'FAQ', u: 'faq', type: 'Page', d: 'Timings, appointments, cost questions and first-visit guidance.', k: 'faq questions timing appointment cost' }
  ];
  /* Concern guides join the index automatically */
  CONCERNS.forEach(function (c) {
    SEARCH_INDEX.push({ t: 'Guide: ' + c.label, u: c.path, type: 'Guide',
      d: c.sub + '. Common next step: ' + c.treatment + '.', k: c.keywords });
  });

  function searchSite(query, limit) {
    var q = query.trim().toLowerCase(); if (!q) return [];
    var terms = q.split(/\s+/);
    return SEARCH_INDEX.map(function (item) {
      var title = item.t.toLowerCase(), kw = (item.k || '').toLowerCase(), body = item.d.toLowerCase();
      var score = 0;
      terms.forEach(function (term) {
        if (title.indexOf(term) === 0) score += 12;
        else if (title.indexOf(term) > -1) score += 8;
        if (kw.indexOf(term) > -1) score += 5;
        if (body.indexOf(term) > -1) score += 2;
      });
      return { item: item, score: score };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, limit || 8).map(function (r) { return r.item; });
  }
  function highlight(text, q) {
    var out = esc(text);
    q.trim().split(/\s+/).forEach(function (term) {
      if (term.length < 2) return;
      out = out.replace(new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    });
    return out;
  }
  function initSiteSearch(root) {
    root.innerHTML = '<div class="search-wrap" role="search">' +
      '<label class="tool-eyebrow" for="site-search-input" style="display:block">Search the clinic</label>' +
      '<input class="tool-input" id="site-search-input" data-search-input type="search" autocomplete="off" ' +
      'placeholder="Try “root canal”, “bleeding gums”, “cost”…" aria-expanded="false" aria-controls="site-search-results">' +
      '<div class="search-results" id="site-search-results" role="listbox" aria-live="polite"></div></div>';
    var input = $('[data-search-input]', root), box = $('.search-results', root), cursor = -1;
    function render() {
      var q = input.value, hits = searchSite(q);
      cursor = -1; input.setAttribute('aria-expanded', hits.length ? 'true' : 'false');
      if (!q.trim()) { box.innerHTML = ''; return; }
      box.innerHTML = hits.length ? hits.map(function (h) {
        return '<a class="search-hit" role="option" href="' + P(h.u) + '"><b>' + highlight(h.t, q) + '</b>' +
          '<span>' + esc(h.type) + ' · ' + highlight(h.d, q) + '</span></a>';
      }).join('')
      : '<p class="tool-note">Nothing matched “' + esc(q) + '”. Try a symptom (“pain”, “bleeding”) or call ' +
        '<a href="' + CFG.phoneHref + '">' + CFG.phoneDisplay + '</a> — open till 10 PM.</p>';
    }
    var deb;
    input.addEventListener('input', function () { clearTimeout(deb); deb = setTimeout(render, 120); });
    input.addEventListener('keydown', function (e) {
      var hits = $$('.search-hit', box); if (!hits.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        cursor = e.key === 'ArrowDown' ? Math.min(cursor + 1, hits.length - 1) : Math.max(cursor - 1, 0);
        hits.forEach(function (h, i) { h.classList.toggle('is-cursor', i === cursor); });
      } else if (e.key === 'Enter' && cursor >= 0) { e.preventDefault(); hits[cursor].click(); }
      else if (e.key === 'Escape') { input.value = ''; render(); }
    });
  }

  /* ================================================================
     6) COST-GUIDANCE EXPLAINER — factors only, zero prices.
     Hook: <div data-tool="cost-guide"></div>
     Coordinator may also render COST_GUIDE data server-side/static.
     ================================================================ */
  var COST_GUIDE = {
    intro: 'Honest answer: exact cost depends on your tooth, not a price list. ' +
      'Patients describe this clinic’s cost as reasonable in Google reviews — ' +
      'and the exact figure for your case is confirmed on call / at your visit, before treatment begins.',
    factors: [
      { title: 'What the examination finds', body: 'A small cavity and a deep infection can feel similar. Depth, infection and remaining tooth structure decide whether a filling, root canal or crown is the right path — and each path costs differently.' },
      { title: 'How many teeth / sittings', body: 'One tooth vs several, and single-visit vs multi-visit treatment, change the total. Your plan is explained before you commit.' },
      { title: 'Material choices', body: 'Where options exist (for example crown or denture materials), the clinic can explain the trade-offs in durability, look and cost so you choose with open eyes.' },
      { title: 'Supporting steps', body: 'X-rays, a protective crown after root canal, or gum treatment before other work may be recommended in some cases — each is discussed, never assumed.' },
      { title: 'Timing matters', body: 'Treating a small problem early is generally simpler — and usually costs less — than waiting until it becomes pain, swelling or a lost tooth.' }
    ],
    askOnCall: [
      '“Meri problem ke liye approximate cost range kya hoga?”',
      '“Kya cost ek saath dena hoga ya sittings ke hisaab se?”',
      '“Treatment se pehle total estimate milega na?”'
    ],
    closing: 'Call ' + CFG.phoneDisplay + ' (9 AM–10 PM daily), describe your concern, and ask for guidance for your case. No obligation — clarity first.'
  };
  function initCostGuide(root) {
    root.classList.add('tool');
    root.innerHTML = '<p class="tool-eyebrow">Cost Guide</p>' +
      '<h2>What shapes the cost of your treatment</h2>' +
      '<p class="tool-sub">' + esc(COST_GUIDE.intro) + '</p>' +
      COST_GUIDE.factors.map(function (f, i) {
        return '<div class="tool-card" style="margin-bottom:14px"><span class="tool-badge">Factor ' + (i + 1) + '</span>' +
          '<h3>' + esc(f.title) + '</h3><p class="tool-sub" style="margin:0">' + esc(f.body) + '</p></div>';
      }).join('') +
      '<div class="tool-urgency"><strong style="color:var(--t-ink)">Ask on the call:</strong><br>' +
      COST_GUIDE.askOnCall.map(esc).join('<br>') + '</div>' +
      '<p class="tool-sub">' + esc(COST_GUIDE.closing) + '</p>' +
      '<div class="tool-actions">' + callBtn() + '</div>';
  }

  /* Symptom guide renderer — Hook: <div data-tool="symptom-guide"></div>
     Renders all CONCERNS as calm cards linking treatment + planner. */
  function initSymptomGuide(root) {
    root.classList.add('tool'); root.style.maxWidth = '1080px';
    root.innerHTML = '<p class="tool-eyebrow">Symptom Guide</p><h2>What are you feeling?</h2>' +
      '<p class="tool-sub">General guidance for common concerns — what usually helps, and how soon to call.</p>' +
      '<div style="display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">' +
      CONCERNS.map(function (c) {
        return '<article class="tool-card"><span class="tool-badge' + (c.verified ? '' : ' confirm') + '">' +
          (c.verified ? 'In patient reviews' : 'Confirm on call') + '</span>' +
          '<h3>' + esc(c.label) + '</h3><p class="tool-sub" style="margin-bottom:8px">' + esc(c.sub) + '</p>' +
          '<p style="line-height:1.6;margin:0 0 6px"><strong>Common next step:</strong> ' + esc(c.treatment) + '</p>' +
          '<p class="tool-note" style="margin-top:0">' + esc(c.urgencyText) + '</p>' +
          '<div class="tool-actions"><a class="tool-btn" href="' + P(c.path) + '">Read more</a>' +
          '<a class="tool-btn primary" href="' + CFG.phoneHref + '">Call</a></div></article>';
      }).join('') + '</div><p class="tool-note">' + esc(DISCLAIMER) + '</p>';
  }

  /* ---------- Boot + public API ---------- */
  function initAll(scope) {
    injectStyles();
    var map = {
      'treatment-finder': initTreatmentFinder,
      'smile-assessment': initSmileAssessment,
      'appointment-planner': initPlanner,
      'site-search': initSiteSearch,
      'cost-guide': initCostGuide,
      'symptom-guide': initSymptomGuide
    };
    Object.keys(map).forEach(function (name) {
      $$('[data-tool="' + name + '"]', scope).forEach(function (el) {
        if (!el.dataset.toolInit) { el.dataset.toolInit = '1'; map[name](el); }
      });
    });
  }
  window.IndurkarTools = {
    initAll: initAll, config: CFG, concerns: CONCERNS,
    searchIndex: SEARCH_INDEX, search: searchSite, costGuide: COST_GUIDE,
    assessment: { questions: ASSESS_Q, bands: ASSESS_BANDS }, disclaimer: DISCLAIMER
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { initAll(); });
  else initAll();
})();
