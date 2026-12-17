/* Rania Beauté — interactions */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var AR = window.RB_AR || {};

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function lang() { return doc.lang === "ar" ? "ar" : "en"; }

  /* ------------------------------------------------------------------
     i18n
     ------------------------------------------------------------------ */
  var i18nEls = $$("[data-i18n]");
  i18nEls.forEach(function (el) { el.dataset.en = el.innerHTML; });
  $$("[data-i18n-ph]").forEach(function (el) { el.dataset.enPh = el.getAttribute("placeholder") || ""; });
  $$("[data-i18n-words]").forEach(function (el) { el.dataset.enWords = el.dataset.words; });
  var enTitle = document.title;

  function applyLang(l) {
    doc.lang = l;
    doc.dir = l === "ar" ? "rtl" : "ltr";
    i18nEls.forEach(function (el) {
      var key = el.dataset.i18n;
      /* data-ar-text: plain Arabic text written in the page itself (catalogue items from the admin panel) */
      if (l === "ar" && el.dataset.arText) el.textContent = el.dataset.arText;
      else el.innerHTML = l === "ar" && AR[key] != null ? AR[key] : el.dataset.en;
    });
    $$("[data-i18n-ph]").forEach(function (el) {
      var key = el.dataset.i18nPh;
      el.setAttribute("placeholder", l === "ar" && AR[key] ? AR[key] : el.dataset.enPh);
    });
    $$("[data-i18n-words]").forEach(function (el) {
      el.dataset.words = l === "ar" && AR[el.dataset.i18nWords] ? AR[el.dataset.i18nWords] : el.dataset.enWords;
    });
    $$("[data-i18n-aria]").forEach(function (el) {
      if (el.dataset.enAria == null) el.dataset.enAria = el.getAttribute("aria-label") || "";
      var key = el.dataset.i18nAria;
      el.setAttribute("aria-label", l === "ar" && AR[key] ? AR[key] : el.dataset.enAria);
    });
    var tKey = document.body.dataset.titleAr;
    document.title = l === "ar" && tKey ? tKey : enTitle;
    $$(".lang-toggle").forEach(function (b) {
      b.textContent = l === "ar" ? "English" : "عربي";
      b.setAttribute("aria-label", l === "ar" ? "Switch to English" : "التبديل إلى العربية");
    });
    try { localStorage.setItem("rb-lang", l); } catch (e) {}
    buildSplits();
    buildFill();
    buildRotators();
    document.dispatchEvent(new CustomEvent("rb:lang", { detail: l }));
  }

  /* ------------------------------------------------------------------
     Split text into words (keeps <em> etc.)
     ------------------------------------------------------------------ */
  function wrapWords(node, makeWord) {
    $$(":scope > *", node); // noop for older browsers safety
    var kids = Array.prototype.slice.call(node.childNodes);
    kids.forEach(function (k) {
      if (k.nodeType === 3) {
        var parts = k.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
          frag.appendChild(makeWord(p, node));
        });
        node.replaceChild(frag, k);
      } else if (k.nodeType === 1 && k.tagName !== "BR") {
        wrapWords(k, makeWord);
      }
    });
  }

  function buildSplits() {
    $$(".split").forEach(function (el) {
      var wasIn = el.classList.contains("is-in");
      wrapWords(el, function (word) {
        var w = document.createElement("span"); w.className = "w";
        var i = document.createElement("span"); i.textContent = word;
        w.appendChild(i); return w;
      });
      $$(".w > span", el).forEach(function (s, idx) { s.style.transitionDelay = (idx * 0.07) + "s"; });
      if (wasIn) requestAnimationFrame(function () { el.classList.add("is-in"); });
    });
  }

  function buildFill() {
    $$(".fill-text").forEach(function (el) {
      wrapWords(el, function (word, parent) {
        var w = document.createElement("span"); w.className = "w";
        if (parent.tagName === "EM") w.classList.add("accent");
        w.textContent = word; return w;
      });
      $$("em", el).forEach(function (em) { em.replaceWith.apply(em, Array.prototype.slice.call(em.childNodes)); });
    });
    updateFill();
  }

  function updateFill() {
    var vh = window.innerHeight;
    $$(".fill-text").forEach(function (el) {
      var r = el.getBoundingClientRect();
      var start = vh * 0.85, end = vh * 0.35;
      var p = (start - r.top) / (start - end + r.height * 0.6);
      p = Math.max(0, Math.min(1, p));
      var words = $$(".w", el);
      var n = Math.round(p * words.length);
      if (reduceMotion) n = words.length;
      words.forEach(function (w, i) { w.classList.toggle("is-on", i < n); });
    });
  }

  /* ------------------------------------------------------------------
     Rotating word
     ------------------------------------------------------------------ */
  var rotTimers = [];
  function buildRotators() {
    rotTimers.forEach(clearInterval); rotTimers = [];
    $$(".rotator").forEach(function (el) {
      var words = (el.dataset.words || "").split("|");
      el.innerHTML = "";
      words.forEach(function (w, i) {
        var s = document.createElement("span"); s.textContent = w;
        if (i === 0) s.className = "is-active";
        el.appendChild(s);
      });
      if (reduceMotion || words.length < 2) return;
      var idx = 0, spans = $$("span", el);
      rotTimers.push(setInterval(function () {
        var cur = spans[idx]; idx = (idx + 1) % spans.length; var nxt = spans[idx];
        cur.classList.remove("is-active"); cur.classList.add("is-leaving");
        nxt.classList.remove("is-leaving"); nxt.classList.add("is-active");
        setTimeout(function () { cur.classList.remove("is-leaving"); }, 900);
      }, 2400));
    });
  }

  /* ------------------------------------------------------------------
     Intro
     ------------------------------------------------------------------ */
  var intro = $(".intro");
  function finishIntro() {
    if (intro) intro.classList.add("is-done");
    document.body.classList.add("is-loaded");
    setTimeout(function () { $$(".hero .split, .hero .reveal").forEach(function (el) { el.classList.add("is-in"); }); }, reduceMotion ? 0 : 350);
  }
  if (intro) {
    var mark = $(".intro__mark", intro);
    "RANIA BEAUTÉ".split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.textContent = ch === " " ? " " : ch;
      s.style.animationDelay = (0.15 + i * 0.07) + "s";
      mark.appendChild(s);
    });
    var seen = false;
    try { seen = sessionStorage.getItem("rb-intro") === "1"; sessionStorage.setItem("rb-intro", "1"); } catch (e) {}
    var delay = reduceMotion || seen ? 250 : 1900;
    window.addEventListener("load", function () { setTimeout(finishIntro, delay); });
    setTimeout(finishIntro, 4000); // safety
  } else {
    requestAnimationFrame(finishIntro);
  }

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target;
      /* A very tall element (the booking form) can never show 15% of itself
         on a phone with larger text, so it would stay invisible. Reveal it
         once it fills a good part of the screen instead. */
      if (e.intersectionRatio < 0.15 && e.intersectionRect.height < window.innerHeight * 0.25) return;
      /* The portrait frame starts fully clipped, and a fully clipped element
         never counts as intersecting, so we watch its wrapper instead. */
      if (t.classList.contains("about__photo")) {
        var f = t.querySelector(".about__frame");
        if (f) f.classList.add("is-in");
      } else {
        t.classList.add("is-in");
      }
      io.unobserve(t);
    });
  }, { threshold: [0, 0.05, 0.1, 0.15, 0.25, 0.5], rootMargin: "0px 0px -6% 0px" });
  /* Safety net: anything already on screen after scrolling stops is shown,
     even if the observer missed it (old iOS versions, zoomed text). */
  var revealTimer;
  function revealOnScreen() {
    $$(".reveal:not(.is-in), .split:not(.is-in)").forEach(function (el) {
      if (el.closest(".hero")) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { el.classList.add("is-in"); io.unobserve(el); }
    });
  }
  window.addEventListener("scroll", function () {
    clearTimeout(revealTimer); revealTimer = setTimeout(revealOnScreen, 400);
  }, { passive: true });
  setTimeout(revealOnScreen, 2500);
  function observeReveals() {
    $$(".reveal:not(.is-in), .split:not(.is-in)").forEach(function (el) {
      if (el.closest(".hero")) return;
      io.observe(el);
    });
    $$(".about__photo").forEach(function (el) { io.observe(el); });
  }
  doc.classList.add("anim-ready");
  /* Safety net: never leave the portrait hidden if the observer misses it. */
  setTimeout(function () {
    $$(".about__frame:not(.is-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
    });
  }, 2500);

  /* Counters */
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = null, dur = 1800;
      if (reduceMotion) { el.textContent = to + suf; return; }
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(to * eased) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach(function (el) { cio.observe(el); });

  /* Videos that play only in view */
  var vio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.25 });
  $$("video[data-autoplay-inview]").forEach(function (v) { v.preload = "metadata"; vio.observe(v); });

  /* ------------------------------------------------------------------
     Scroll-driven: header, parallax, fill text, floating WhatsApp
     ------------------------------------------------------------------ */
  var header = $(".header");
  var wa = $(".wa-float");
  var parallaxEls = $$("[data-parallax]");
  var lastY = window.scrollY, ticking = false;

  function onScroll() {
    var y = window.scrollY;
    if (header) {
      var solid = y > 40 || header.classList.contains("header--light");
      header.classList.toggle("is-solid", y > 40);
      header.classList.toggle("is-hidden", y > 400 && y > lastY && !document.body.classList.contains("menu-open"));
    }
    if (wa) wa.classList.toggle("is-shown", y > window.innerHeight * 0.6);
    if (!reduceMotion) {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.dataset.parallax) || 0;
        var center = r.top + r.height / 2 - vh / 2;
        var base = el.tagName === "VIDEO" || el.tagName === "IMG" ? " scale(1.12)" : "";
        el.style.transform = "translate3d(0," + (center * -speed).toFixed(1) + "px,0)" + base;
      });
    }
    updateFill();
    lastY = y; ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  var menuBtn = $(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      doc.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", open);
      $(".mobile-menu").setAttribute("aria-hidden", !open);
    });
    $$(".mobile-menu a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open"); doc.classList.remove("menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------
     Back arrow: go back within the site, otherwise to the home page
     ------------------------------------------------------------------ */
  $$("[data-back]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var same = false;
      try { same = !!document.referrer && new URL(document.referrer).origin === location.origin && document.referrer !== location.href; } catch (err) {}
      if (same && history.length > 1) { e.preventDefault(); history.back(); }
    });
  });

  /* ------------------------------------------------------------------
     Language toggle with a crimson curtain
     ------------------------------------------------------------------ */
  $$(".lang-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = lang() === "ar" ? "en" : "ar";
      if (reduceMotion || !intro) { applyLang(next); return; }
      intro.innerHTML = '<div class="intro__mark"></div>';
      var m = $(".intro__mark", intro);
      m.style.letterSpacing = "0";
      m.style.fontFamily = next === "ar" ? "El Messiri, serif" : "Cormorant Garamond, serif";
      m.style.fontSize = "clamp(28px,5vw,56px)";
      m.innerHTML = '<span style="animation-delay:.05s">' + (next === "ar" ? "أهلاً بكِ" : "Welcome") + "</span>";
      intro.style.transition = "none";
      intro.style.clipPath = "inset(100% 0 0 0)";
      intro.classList.remove("is-done");
      void intro.offsetWidth;
      intro.style.transition = "clip-path .7s cubic-bezier(.16,1,.3,1)";
      intro.style.clipPath = "inset(0 0 0 0)";
      setTimeout(function () {
        applyLang(next);
        $$(".split").forEach(function (el) { el.classList.remove("is-in"); });
        setTimeout(function () {
          intro.style.clipPath = "";
          intro.style.transition = "";
          intro.classList.add("is-done");
          $$(".hero .split, .hero .reveal").forEach(function (el) { el.classList.add("is-in"); });
          observeReveals();
        }, 450);
      }, 750);
    });
  });

  /* ------------------------------------------------------------------
     Service card hover origin
     ------------------------------------------------------------------ */
  $$(".service").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ------------------------------------------------------------------
     Before / After slider
     ------------------------------------------------------------------ */
  $$("[data-ba]").forEach(function (ba) {
    var dragging = false;
    function set(x) {
      var r = ba.getBoundingClientRect();
      var p = Math.max(0, Math.min(100, (x - r.left) / r.width * 100));
      ba.style.setProperty("--pos", p + "%");
    }
    ba.addEventListener("pointerdown", function (e) { dragging = true; ba.setPointerCapture(e.pointerId); set(e.clientX); });
    ba.addEventListener("pointermove", function (e) { if (dragging) set(e.clientX); });
    ba.addEventListener("pointerup", function () { dragging = false; });
    ba.addEventListener("pointercancel", function () { dragging = false; });
    // gentle hint animation when it first appears
    var hio = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || reduceMotion) return;
      hio.disconnect();
      var t0 = null;
      function a(t) {
        if (!t0) t0 = t;
        var k = (t - t0) / 1600; if (k > 1) { ba.style.setProperty("--pos", "50%"); return; }
        ba.style.setProperty("--pos", (50 + Math.sin(k * Math.PI * 2) * 14) + "%");
        requestAnimationFrame(a);
      }
      requestAnimationFrame(a);
    }, { threshold: 0.6 });
    hio.observe(ba);
  });

  /* ------------------------------------------------------------------
     Custom cursor + magnetic buttons (desktop only)
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    var cur = $(".cursor"), dot = $(".cursor-dot");
    if (cur && dot) {
      var mx = -100, my = -100, cx = -100, cy = -100;
      window.addEventListener("pointermove", function (e) {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = "translate(" + mx + "px," + my + "px)";
        var t = e.target;
        cur.classList.toggle("is-hover", !!(t.closest && t.closest("a, button, label, [data-ba], input, select, textarea")));
        cur.classList.toggle("is-light", !!(t.closest && t.closest(".hero, .survivors, .cta-band, .footer, .page-hero--crimson, .center-screen, .mobile-menu")));
      });
      document.addEventListener("mouseleave", function () { cur.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
      document.addEventListener("mouseenter", function () { cur.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); });
      (function loop() {
        cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16;
        cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
        requestAnimationFrame(loop);
      })();
    }
    $$(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.25, y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = "translate(" + x + "px," + y + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* Footer year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  applyLang(lang());
  observeReveals();
  onScroll();
  window.RB = { applyLang: applyLang, lang: lang };
})();
