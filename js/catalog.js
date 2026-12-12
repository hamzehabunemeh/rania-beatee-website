/* Rania Beauté — product catalogue (Closet + Unseen): WhatsApp ordering + lightbox */
(function () {
  "use strict";
  var items = Array.prototype.slice.call(document.querySelectorAll(".prod"));
  if (!items.length) return;
  var PHONE = "962770288888";
  var shop = document.body.classList.contains("theme-unseen") ? "Unseen Hair" : "Rania Beauté Closet";

  function ar() { return document.documentElement.lang === "ar"; }
  function tr(k, en) { var A = window.RB_AR || {}; return ar() && A[k] ? A[k] : en; }
  function abs(p) { try { return new URL(p, location.href).href; } catch (e) { return p; } }

  /* Prefilled WhatsApp message: product code, category and a link to its photo */
  function links() {
    items.forEach(function (it) {
      var a = ar(), d = it.dataset;
      var code = a ? d.codeAr : d.codeEn, cat = a ? d.catAr : d.catEn;
      var msg = a
        ? tr("cat.msg", "") + "\n" + shop + " · " + cat + " · " + code + "\n" + tr("cat.photo", "") + " " + abs(d.full)
        : "Hello, I'd like to order:\n" + shop + " · " + cat + " · " + code + "\nPhoto: " + abs(d.full);
      it.querySelector(".prod__order").href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg);
      var label = (a ? d.catAr : d.catEn) + " · " + code;
      var b = it.querySelector(".prod__media");
      b.setAttribute("aria-label", label); b.querySelector("img").setAttribute("alt", label);
    });
  }

  /* Lightbox */
  var box = document.querySelector(".lightbox"), idx = 0, lastFocus = null;
  var img = box && box.querySelector(".lightbox__img"), count = box && box.querySelector(".lightbox__count");
  function show(i) {
    idx = (i + items.length) % items.length;
    var it = items[idx];
    img.src = it.dataset.full;
    img.alt = it.querySelector(".prod__media").getAttribute("aria-label");
    count.textContent = (idx + 1) + " / " + items.length;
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
  function labels() {
    links();
    if (!box) return;
    box.querySelector(".lightbox__close").setAttribute("aria-label", tr("gal.close", "Close"));
    box.querySelector(".lightbox__nav--prev").setAttribute("aria-label", tr("gal.prev", "Previous"));
    box.querySelector(".lightbox__nav--next").setAttribute("aria-label", tr("gal.next", "Next"));
  }
  document.addEventListener("rb:lang", labels);
  labels();
  if (!box) return;

  items.forEach(function (it, i) { it.querySelector(".prod__media").addEventListener("click", function () { open(i); }); });
  box.querySelector(".lightbox__close").addEventListener("click", close);
  box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { show(idx - 1); });
  box.querySelector(".lightbox__nav--next").addEventListener("click", function () { show(idx + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
  });
  var sx = null;
  box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
})();
