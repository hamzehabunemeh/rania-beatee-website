/* Rania Beauté — gallery lightbox */
(function () {
  "use strict";
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".gal-tile"));
  var box = document.querySelector(".lightbox");
  if (!tiles.length || !box) return;
  var img = box.querySelector(".lightbox__img"), count = box.querySelector(".lightbox__count");
  var idx = 0, lastFocus = null;

  function ar() { return document.documentElement.lang === "ar"; }
  function tr(k, en) { var A = window.RB_AR || {}; return ar() && A[k] ? A[k] : en; }

  /* Translate alt text and button labels with the language */
  tiles.forEach(function (t) { var i = t.querySelector("img"); t.dataset.enAlt = i.getAttribute("alt"); });
  function labels() {
    tiles.forEach(function (t) {
      var a = tr(t.dataset.i18nAlt, t.dataset.enAlt);
      t.querySelector("img").setAttribute("alt", a); t.setAttribute("aria-label", a);
    });
    box.querySelector(".lightbox__close").setAttribute("aria-label", tr("gal.close", "Close"));
    box.querySelector(".lightbox__nav--prev").setAttribute("aria-label", tr("gal.prev", "Previous"));
    box.querySelector(".lightbox__nav--next").setAttribute("aria-label", tr("gal.next", "Next"));
    if (!box.hidden) show(idx);
  }
  document.addEventListener("rb:lang", labels);
  labels();

  function show(i) {
    idx = (i + tiles.length) % tiles.length;
    var t = tiles[idx];
    img.src = t.dataset.full;
    img.alt = t.getAttribute("aria-label");
    count.textContent = (idx + 1) + " / " + tiles.length;
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i); box.hidden = false;
    requestAnimationFrame(function () { box.classList.add("is-open"); });
    document.documentElement.style.overflow = "hidden";
    box.querySelector(".lightbox__close").focus();
  }
  function close() {
    box.classList.remove("is-open");
    setTimeout(function () { box.hidden = true; img.removeAttribute("src"); }, 350);
    document.documentElement.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function step(d) { show(idx + d); }

  tiles.forEach(function (t, i) { t.addEventListener("click", function () { open(i); }); });
  box.querySelector(".lightbox__close").addEventListener("click", close);
  box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { step(-1); });
  box.querySelector(".lightbox__nav--next").addEventListener("click", function () { step(1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
  });
  /* Swipe on phones */
  var sx = null;
  box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
})();
