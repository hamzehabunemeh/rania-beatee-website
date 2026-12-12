/* Rania Beauté — life: ink thread, beauty mark studio, fading tattoo, route, page tint */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var AR = window.RB_AR || {};
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function isAr() { return doc.lang === "ar"; }
  function t(key, en) { return isAr() && AR[key] ? AR[key] : en; }

  /* Progress of an element through the viewport: 0 when its top meets the
     bottom of the screen, 1 when its bottom meets the top. */
  function progress(el, start, end) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh - r.top) / (vh + r.height);
    return clamp((p - (start || 0)) / ((end || 1) - (start || 0)), 0, 1);
  }

  /* ------------------------------------------------------------------
     1. Ink thread
     ------------------------------------------------------------------ */
  var main = $("main.has-thread");
  var thread = $(".thread");
  var tPath = $(".thread__path"), tGhost = $(".thread__ghost"), tTip = $(".thread__tip");
  var tLen = 0, tStart = 0, tEnd = 0;

  function buildThread() {
    if (!thread) return;
    var startEl = $("#about"), endEl = $(".cta-band");
    if (!startEl || !endEl) return;
    var W = main.clientWidth;
    var mainTop = main.getBoundingClientRect().top + window.scrollY;
    tStart = startEl.getBoundingClientRect().top + window.scrollY - mainTop + 40;
    tEnd = endEl.getBoundingClientRect().top + window.scrollY - mainTop + 60;
    var maxw = 1320, gutter = Math.max(20, Math.min(72, W * 0.05));
    var side = Math.max(gutter * 0.5, (W - Math.min(W, maxw)) / 2 + gutter * 0.45);
    var amp = Math.max(4, Math.min(side - 6, 22));
    var rtl = doc.dir === "rtl";
    function X(x) { return rtl ? W - x : x; }
    var y = tStart, wave = Math.max(260, Math.min(520, W * 0.35)), i = 0;
    var d = "M" + X(side) + " " + y;
    while (y < tEnd - wave) {
      var dir = i % 2 ? -1 : 1;
      d += " C" + X(side + amp * dir) + " " + (y + wave * 0.3) + " " + X(side + amp * dir) + " " + (y + wave * 0.7) + " " + X(side) + " " + (y + wave);
      y += wave; i++;
    }
    /* Final swoop toward the centre of the booking band */
    d += " C" + X(side) + " " + (y + 80) + " " + (W / 2) + " " + (tEnd - 120) + " " + (W / 2) + " " + tEnd;
    thread.setAttribute("viewBox", "0 0 " + W + " " + main.scrollHeight);
    thread.style.height = main.scrollHeight + "px";
    tPath.setAttribute("d", d); tGhost.setAttribute("d", d);
    tLen = tPath.getTotalLength();
    tPath.style.strokeDasharray = tLen;
    updateThread();
  }

  function updateThread() {
    if (!tLen) return;
    var mainTop = main.getBoundingClientRect().top;
    /* The pen sits about 65% down the screen */
    var penY = window.innerHeight * 0.65 - mainTop;
    var p = reduce ? 1 : clamp((penY - tStart) / (tEnd - tStart), 0, 1);
    tPath.style.strokeDashoffset = tLen * (1 - p);
    var pt = tPath.getPointAtLength(tLen * p);
    tTip.setAttribute("cx", pt.x); tTip.setAttribute("cy", pt.y);
    tTip.style.opacity = p > 0.002 && p < 0.998 ? 1 : 0;
  }

  /* ------------------------------------------------------------------
     2. Beauty mark studio
     ------------------------------------------------------------------ */
  var studio = $("[data-mark-studio]");
  var spotNames = {
    lip: ["mark.lip", "Above the lip"], cheek: ["mark.cheek", "Cheek"],
    eye: ["mark.eye", "Corner of the eye"], chin: ["mark.chin", "Chin"],
    jaw: ["mark.jaw", "Jawline"], neck: ["mark.neck", "Neck"],
    collar: ["mark.collar", "Collarbone"], shoulder: ["mark.shoulder", "Shoulder"]
  };
  /* Several spots can be chosen at once; tap a chosen spot again to remove it. */
  var marks = [], MAXM = (window.RBMark && window.RBMark.MAX) || 6, SVGNS = "http://www.w3.org/2000/svg";

  function toggleMark(x, y, spot) {
    x = Math.round(x); y = Math.round(y);
    var hit = -1;
    marks.forEach(function (m, i) {
      if ((spot && m.spot === spot) || Math.hypot(m.x - x, m.y - y) < 7) hit = i;
    });
    var added = null;
    if (hit >= 0) marks.splice(hit, 1);
    else if (marks.length < MAXM) { added = { x: x, y: y, spot: spot || null }; marks.push(added); }
    else { var n = $(".mark-studio__name", studio); n.removeAttribute("data-i18n"); n.textContent = t("mark.max", "You've reached the limit (6 spots)"); return; }
    drawMarks(added);
    renderChoice();
  }

  function drawMarks(added) {
    var svgEl = $(".mark-face", studio), ring = $(".mark-ring", studio);
    $$(".mark-sel", studio).forEach(function (c) { c.parentNode.removeChild(c); });
    marks.forEach(function (m) {
      var c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("class", "mark-dot mark-sel" + (m === added ? " is-new" : ""));
      c.setAttribute("cx", m.x); c.setAttribute("cy", m.y); c.setAttribute("r", "1.5");
      c.setAttribute("fill", "url(#mole)");
      svgEl.appendChild(c);
    });
    if (added) {
      ring.setAttribute("cx", added.x); ring.setAttribute("cy", added.y);
      ring.classList.remove("is-new"); void ring.getBBox(); ring.classList.add("is-new");
      svgEl.appendChild(ring);
    }
    studio.classList.toggle("has-mark", marks.length > 0);
    var on = marks.map(function (m) { return m.spot; });
    $$(".mark-spot", studio).forEach(function (b) { var i = on.indexOf(b.dataset.spot) >= 0; b.classList.toggle("is-on", i); b.setAttribute("aria-pressed", i ? "true" : "false"); });
    $$(".mark-hints [data-spot]", studio).forEach(function (g) { g.classList.toggle("is-on", on.indexOf(g.dataset.spot) >= 0); });
  }

  function markName(m, ar) {
    if (m.spot) return t(spotNames[m.spot][0], spotNames[m.spot][1]);
    return window.RBMark ? window.RBMark.describe(m.x, m.y).area[ar ? 1 : 0] : t("mark.custom", "Your own spot");
  }

  function renderChoice() {
    if (!studio) return;
    var ar = document.documentElement.lang === "ar";
    var nameEl = $(".mark-studio__name", studio), cta = $(".mark-studio__cta", studio);
    if (!marks.length) {
      nameEl.setAttribute("data-i18n", "mark.none");
      nameEl.textContent = t("mark.none", "not chosen yet");
      cta.setAttribute("href", "booking.html?service=beautymark");
      return;
    }
    nameEl.removeAttribute("data-i18n");
    nameEl.textContent = marks.map(function (m) { return markName(m, ar); }).join(ar ? "، " : ", ");
    var pts = marks.map(function (m) { return [m.x, m.y]; });
    cta.setAttribute("href", "booking.html?service=beautymark&m=" + (window.RBMark ? window.RBMark.pointsParam(pts) : pts.map(function (p) { return p.join("-"); }).join("_")));
  }

  if (studio) {
    var svg = $(".mark-face", studio);
    var hints = {};
    $$(".mark-hints [data-spot]", studio).forEach(function (g) {
      var m = /translate\(([\d.]+)[ ,]+([\d.]+)\)/.exec(g.getAttribute("transform"));
      hints[g.dataset.spot] = [+m[1], +m[2]];
    });
    $$(".mark-spot", studio).forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { var h = hints[b.dataset.spot]; toggleMark(h[0], h[1], b.dataset.spot); });
    });
    svg.addEventListener("click", function (e) {
      var hit = e.target.closest && e.target.closest(".mark-hints [data-spot]");
      if (hit) { var h = hints[hit.dataset.spot]; toggleMark(h[0], h[1], hit.dataset.spot); return; }
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var m = svg.getScreenCTM(); if (!m) return;
      var p = pt.matrixTransform(m.inverse());
      /* Only on skin: face, neck and shoulders */
      if (window.RBMark && !window.RBMark.onSkin(p.x, p.y)) return;
      var nearest = null;
      Object.keys(hints).forEach(function (k) { if (Math.hypot(hints[k][0] - p.x, hints[k][1] - p.y) < 6) nearest = k; });
      if (nearest) { toggleMark(hints[nearest][0], hints[nearest][1], nearest); return; }
      toggleMark(p.x, p.y, null);
    });
    document.addEventListener("rb:lang", renderChoice);
  }

  /* ------------------------------------------------------------------
     3. Fading tattoo: the word breaks into dots and lets go
     ------------------------------------------------------------------ */
  var ink = $("[data-ink-fade]"), inkWord = ink && $(".ink-fade__word", ink);
  function updateInk() {
    if (!inkWord) return;
    var p = reduce ? 0.45 : progress(inkWord, 0.3, 0.7);
    inkWord.style.setProperty("--r", (9 * (1 - p)).toFixed(2));
  }

  /* ------------------------------------------------------------------
     4. Travel route
     ------------------------------------------------------------------ */
  var route = $(".route");
  var rFar = route && $(".route__draw--far", route), rNear = route && $(".route__draw--near", route), plane = route && $(".route__plane", route);
  var lenFar = 0, lenNear = 0;
  if (route) {
    lenFar = rFar.getTotalLength(); lenNear = rNear.getTotalLength();
    rFar.style.strokeDasharray = lenFar; rNear.style.strokeDasharray = lenNear;
  }
  function updateRoute() {
    if (!route) return;
    var p = reduce ? 1 : progress(route, 0.15, 0.6);
    var pn = clamp(p / 0.3, 0, 1), pf = clamp((p - 0.25) / 0.75, 0, 1);
    rNear.style.strokeDashoffset = lenNear * (1 - pn);
    rFar.style.strokeDashoffset = lenFar * (1 - pf);
    var pt = rFar.getPointAtLength(lenFar * pf);
    plane.setAttribute("cx", pt.x); plane.setAttribute("cy", pt.y);
    plane.style.opacity = pf > 0.01 && pf < 0.99 ? 1 : 0;
  }

  /* ------------------------------------------------------------------
     5. Page tint: from morning ivory to a warm evening blush
     ------------------------------------------------------------------ */
  var stops = [[250, 246, 242], [248, 238, 233], [243, 228, 222]];
  function updateTint() {
    if (reduce) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    var seg = p < 0.5 ? 0 : 1, f = p < 0.5 ? p / 0.5 : (p - 0.5) / 0.5;
    var a = stops[seg], b = stops[seg + 1];
    var c = a.map(function (v, i) { return Math.round(v + (b[i] - v) * f); });
    doc.style.setProperty("--page-bg", "rgb(" + c.join(",") + ")");
  }

  /* ------------------------------------------------------------------
     Signature
     ------------------------------------------------------------------ */
  var sig = $(".signature");
  if (sig) {
    if (reduce || !("IntersectionObserver" in window)) sig.classList.add("is-in");
    else new IntersectionObserver(function (en, o) {
      en.forEach(function (e) { if (e.isIntersecting) { sig.classList.add("is-in"); o.disconnect(); } });
    }, { threshold: 0.6 }).observe(sig);
  }

  /* ------------------------------------------------------------------
     6. Service cards: count the numbers in; stack the deck on phones
     ------------------------------------------------------------------ */
  var cards = $$(".services .service");
  var phone = window.matchMedia("(max-width: 860px)");
  cards.forEach(function (c, i) { c.style.setProperty("--i", i); });
  if (!reduce && "IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        nio.unobserve(e.target);
        var num = $(".service__num", e.target), target = parseInt(num.dataset.n, 10), n = 0;
        (function tick() { n++; num.textContent = (n < 10 ? "0" : "") + n; if (n < target) setTimeout(tick, 120); })();
      });
    }, { threshold: 0.4 });
    cards.forEach(function (c) { var num = $(".service__num", c); num.dataset.n = num.textContent; num.textContent = "00"; nio.observe(c); });
  }
  function updateDeck() {
    var on = !reduce && phone.matches;
    cards.forEach(function (c, i) {
      var next = cards[i + 1], cover = 0;
      if (on && next) {
        var a = c.getBoundingClientRect(), b = next.getBoundingClientRect();
        cover = clamp(1 - (b.top - a.top) / a.height, 0, 1);
      }
      c.style.setProperty("--s", (1 - cover * 0.07).toFixed(4));
      c.style.setProperty("--b", (1 - cover * 0.12).toFixed(4));
    });
  }

  /* ------------------------------------------------------------------
     Loop
     ------------------------------------------------------------------ */
  var ticking = false;
  function frame() { ticking = false; updateThread(); updateInk(); updateRoute(); updateTint(); updateDeck(); }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", request, { passive: true });
  var rt;
  function rebuild() { clearTimeout(rt); rt = setTimeout(function () { buildThread(); request(); }, 150); }
  window.addEventListener("resize", rebuild);
  window.addEventListener("load", rebuild);
  document.addEventListener("rb:lang", function () { setTimeout(rebuild, 400); });
  if ("ResizeObserver" in window && main) new ResizeObserver(rebuild).observe(main);
  buildThread(); frame();
})();
