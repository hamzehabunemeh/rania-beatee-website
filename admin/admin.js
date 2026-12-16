/* Rania Beauté — admin panel for the Closet and Unseen catalogues */
(function () {
  "use strict";

  /* ---------------- text ---------------- */
  var T = {
    ar: {
      dash: "لوحة التحكم", email: "الإيميل", sendCode: "أرسلي رمز الدخول", code: "رمز الدخول", signIn: "دخول",
      resend: "أرسلي رمز جديد", changeEmail: "تغيير الإيميل", codeSent: "بعتنالك رمز من 6 أرقام على {e}. إذا ما وصل، شيّكي على الـ Junk.",
      e_bad_email: "اكتبي إيميل صحيح.", e_not_allowed: "هذا الإيميل ما إله صلاحية دخول.", e_slow_down: "محاولات كثير، استني دقيقة وجرّبي.",
      e_wrong_code: "الرمز غلط، جرّبي مرة ثانية.", e_expired: "انتهت صلاحية الرمز، اطلبي رمز جديد.", e_send_failed: "ما قدرنا نبعت الإيميل، جرّبي كمان شوي.",
      e_net: "في مشكلة بالاتصال، تأكّدي من الإنترنت وجرّبي.", e_server: "صار خطأ، جرّبي كمان مرة.",
      discard: "تراجع", save: "حفظ ونشر", saving: "عم نحفظ…", uploading: "عم نرفع الصور ({n} من {t})…",
      unsaved: "تعديلات غير محفوظة", closetIntro: "اضغطي على أي صورة لتحريكها أو حذفها أو تبديلها. التعديلات بتنحفظ لما تضغطي «حفظ ونشر».",
      unseenIntro: "عدّلي اسم ونوع كل وصلة بالعربي والإنجليزي. التعديلات بتنحفظ لما تضغطي «حفظ ونشر».",
      add: "إضافة صور", addOne: "إضافة صورة", addSec: "إضافة قسم جديد", addItem: "إضافة وصلة جديدة",
      rename: "تعديل الاسم", up: "لفوق", down: "لتحت", del: "حذف", empty: "القسم فاضي. الأقسام الفاضية ما بتظهر على الموقع.",
      secNameAr: "الاسم بالعربي", secNameEn: "الاسم بالإنجليزي", newSec: "قسم جديد", editSec: "تعديل اسم القسم", ok: "تمام", cancel: "إلغاء",
      delSecQ: "حذف قسم «{n}»؟", delSecP: "رح تنحذف كمان {c} صورة من هذا القسم من الموقع.", delSecP0: "القسم فاضي.",
      item: "{s} · رقم {n}", earlier: "قبل", later: "بعد", toFirst: "أول القسم", toLast: "آخر القسم", moveTo: "نقل لقسم ثاني",
      replace: "تبديل الصورة", delItem: "حذف القطعة", delItemQ: "حذف هذه القطعة من الموقع؟", close: "إغلاق",
      nameAr: "الاسم (عربي)", nameEn: "الاسم (English)", typeAr: "النوع (عربي)", typeEn: "النوع (English)", newTag: "جديد",
      needNames: "اكتبي الاسم بالعربي والإنجليزي لكل وصلة قبل الحفظ.", needSecNames: "اكتبي اسم القسم بالعربي والإنجليزي.",
      saved: "انحفظ ✓ الموقع رح يتحدّث خلال دقيقة تقريباً.", live: "صار على الموقع ✓", see: "شوفي الصفحة",
      changed: "صار تعديل من جهاز ثاني. رح نحمّل آخر نسخة، وعيدي تعديلك.", saveFailed: "ما انحفظ. جرّبي مرة ثانية.",
      discardQ: "تتراجعي عن كل التعديلات اللي ما انحفظت؟", logout: "تسجيل خروج", logoutQ: "تسجيل الخروج من هذا الجهاز؟",
      viewSite: "فتح صفحة {p} على الموقع", reload: "تحديث من الموقع", signedOut: "انتهت الجلسة، سجّلي دخول مرة ثانية.",
      installIos: "لتصير اللوحة مثل التطبيق: اضغطي زر المشاركة ⬆︎ وبعدين «إضافة إلى الشاشة الرئيسية»، وسجّلي دخول من الأيقونة.",
      installBtn: "تثبيت", installAndroid: "ثبّتي اللوحة على الشاشة الرئيسية مثل التطبيق.", photoErr: "ما قدرنا نقرأ هذه الصورة.",
      leaveQ: "في تعديلات ما انحفظت.", addedTop: "انضافت {n} صورة بأول القسم. اضغطي «حفظ ونشر» لما تخلصي."
    },
    en: {
      dash: "Dashboard", email: "Email", sendCode: "Send me a sign-in code", code: "Sign-in code", signIn: "Sign in",
      resend: "Send a new code", changeEmail: "Change email", codeSent: "We sent a 6-digit code to {e}. If you can't see it, check Junk.",
      e_bad_email: "Please enter a valid email.", e_not_allowed: "This email can't sign in here.", e_slow_down: "Too many tries. Wait a minute and try again.",
      e_wrong_code: "That code isn't right. Try again.", e_expired: "The code has expired. Ask for a new one.", e_send_failed: "We couldn't send the email. Try again shortly.",
      e_net: "Connection problem. Check the internet and try again.", e_server: "Something went wrong. Please try again.",
      discard: "Undo", save: "Save & publish", saving: "Saving…", uploading: "Uploading photos ({n} of {t})…",
      unsaved: "You have unsaved changes", closetIntro: "Tap any photo to move, replace or delete it. Changes go live when you tap “Save & publish”.",
      unseenIntro: "Edit each extension's name and type in Arabic and English. Changes go live when you tap “Save & publish”.",
      add: "Add photos", addOne: "Add photo", addSec: "Add a new section", addItem: "Add a new extension",
      rename: "Rename", up: "Up", down: "Down", del: "Delete", empty: "This section is empty. Empty sections don't show on the site.",
      secNameAr: "Name in Arabic", secNameEn: "Name in English", newSec: "New section", editSec: "Rename section", ok: "Done", cancel: "Cancel",
      delSecQ: "Delete the “{n}” section?", delSecP: "Its {c} photos will also be removed from the site.", delSecP0: "The section is empty.",
      item: "{s} · No. {n}", earlier: "Earlier", later: "Later", toFirst: "First in section", toLast: "Last in section", moveTo: "Move to another section",
      replace: "Replace photo", delItem: "Delete piece", delItemQ: "Remove this piece from the site?", close: "Close",
      nameAr: "Name (Arabic)", nameEn: "Name (English)", typeAr: "Type (Arabic)", typeEn: "Type (English)", newTag: "New",
      needNames: "Add the Arabic and English name for every extension before saving.", needSecNames: "Enter the section name in Arabic and English.",
      saved: "Saved ✓ The site updates in about a minute.", live: "Live on the site ✓", see: "View page",
      changed: "Something was changed from another device. We'll load the latest version; please redo your edit.", saveFailed: "Not saved. Please try again.",
      discardQ: "Undo all unsaved changes?", logout: "Sign out", logoutQ: "Sign out on this device?",
      viewSite: "Open the {p} page", reload: "Reload from the site", signedOut: "You've been signed out. Please sign in again.",
      installIos: "To use it like an app: tap Share ⬆︎, then “Add to Home Screen”, and sign in from the new icon.",
      installBtn: "Install", installAndroid: "Install the dashboard on your home screen like an app.", photoErr: "We couldn't read this photo.",
      leaveQ: "You have unsaved changes.", addedTop: "{n} photo(s) added at the top of the section. Tap “Save & publish” when you're done."
    }
  };
  var lang = document.documentElement.lang === "en" ? "en" : "ar";
  function t(k, v) { var s = (T[lang][k] || T.en[k] || k); if (v) for (var x in v) s = s.split("{" + x + "}").join(v[x]); return s; }

  /* ---------------- helpers ---------------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  var ICON = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    photo: '<svg viewBox="0 0 24 24"><path d="M4 7h3l2-2h6l2 2h3v12H4z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>'
  };
  function icon(n) { return el("span", { html: ICON[n], "aria-hidden": "true", style: "display:inline-flex" }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function rid() { var a = new Uint8Array(4); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return pad(b.toString(16)).slice(-2); }).join(""); }

  function api(path, opts) {
    opts = opts || {};
    var h = { "x-rb-admin": "1" };
    if (opts.json) h["content-type"] = "application/json";
    if (opts.type) h["content-type"] = opts.type;
    return fetch("/api/admin/" + path, {
      method: opts.method || (opts.json || opts.body ? "POST" : "GET"),
      headers: h, credentials: "same-origin",
      body: opts.json ? JSON.stringify(opts.json) : opts.body
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401 && path !== "me") { signedOut(); }
        if (!r.ok) { var e = new Error(d.error || "server"); e.code = d.error || "server"; e.status = r.status; e.data = d; throw e; }
        return d;
      });
    }, function () { var e = new Error("net"); e.code = "net"; throw e; });
  }
  function errText(e) { var k = "e_" + (e && e.code); return T[lang][k] ? t(k) : t("e_server"); }

  /* ---------------- state ---------------- */
  var S = { cat: null, sha: null, orig: "", tab: "closet", uploads: {}, previews: {}, savedVersion: 0 };
  try { S.tab = localStorage.getItem("rb-admin-tab") === "unseen" ? "unseen" : "closet"; } catch (e) {}
  function dirty() { return S.cat && JSON.stringify(S.cat) !== S.orig; }
  function src(p) { return S.previews[p] || ("/" + p); }

  /* ---------------- language ---------------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(function (n) { n.textContent = t(n.getAttribute("data-t")); });
    document.querySelectorAll("[data-lang-toggle]").forEach(function (b) { b.textContent = lang === "ar" ? "English" : "عربي"; });
    document.title = "Rania Beauté · " + t("dash");
    if (S.cat) render();
    if (!$("#f-code").hidden) $("#code-hint").textContent = t("codeSent", { e: loginState.email || "" });
  }
  document.querySelectorAll("[data-lang-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = lang === "ar" ? "en" : "ar";
      try { localStorage.setItem("rb-admin-lang", lang); } catch (e) {}
      applyLang();
    });
  });

  /* ---------------- sign in ---------------- */
  var loginState = {};
  try { loginState = JSON.parse(localStorage.getItem("rb-admin-login") || "{}"); if (!(loginState.x > Date.now())) loginState = {}; } catch (e) { loginState = {}; }
  function keepLogin() { try { localStorage.setItem("rb-admin-login", JSON.stringify(loginState)); } catch (e) {} }

  function showLogin(msg) {
    $("#app").hidden = true; $("#login").hidden = false;
    var codeStep = !!loginState.token;
    $("#f-email").hidden = codeStep; $("#f-code").hidden = !codeStep;
    if (loginState.email) $("#email").value = loginState.email;
    if (codeStep) $("#code-hint").textContent = t("codeSent", { e: loginState.email });
    $("#login-err").textContent = msg || "";
    (codeStep ? $("#code") : $("#email")).focus();
  }
  function busy(btn, on) {
    if (on) { btn.dataset.label = btn.innerHTML; btn.innerHTML = '<span class="spin"></span>'; btn.disabled = true; }
    else if (btn.dataset.label) { btn.innerHTML = btn.dataset.label; btn.disabled = false; }
  }
  function sendCode() {
    var email = $("#email").value.trim().toLowerCase();
    var btn = $("#f-email button");
    $("#login-err").textContent = "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $("#login-err").textContent = t("e_bad_email"); return; }
    busy(btn, true);
    api("login", { json: { email: email, lang: lang } }).then(function (d) {
      loginState = { email: email, token: d.token, x: Date.now() + 10 * 60e3 }; keepLogin();
      $("#code").value = ""; showLogin();
    }, function (e) { $("#login-err").textContent = errText(e); }).then(function () { busy(btn, false); });
  }
  $("#f-email").addEventListener("submit", function (e) { e.preventDefault(); sendCode(); });
  $("#resend").addEventListener("click", function () { loginState.token = null; showLogin(); sendCode(); });
  $("#change-email").addEventListener("click", function () { loginState = {}; keepLogin(); showLogin(); });
  $("#code").addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 6);
    if (this.value.length === 6) verifyCode();
  });
  $("#f-code").addEventListener("submit", function (e) { e.preventDefault(); verifyCode(); });
  var verifying = false;
  function verifyCode() {
    if (verifying) return;
    var code = $("#code").value.replace(/\D/g, "");
    if (code.length !== 6) { $("#login-err").textContent = t("e_wrong_code"); return; }
    var btn = $("#f-code button[type=submit]");
    verifying = true; busy(btn, true); $("#login-err").textContent = "";
    api("verify", { json: { token: loginState.token, code: code } }).then(function () {
      loginState = {}; keepLogin(); start();
    }, function (e) {
      $("#login-err").textContent = errText(e);
      if (e.code === "expired") { loginState.token = null; keepLogin(); showLogin(errText(e)); }
      $("#code").select();
    }).then(function () { verifying = false; busy(btn, false); });
  }
  function signedOut() { S.cat = null; showLogin(t("signedOut")); }

  /* ---------------- app ---------------- */
  function start() {
    return api("catalog").then(function (d) {
      S.cat = d.catalog; S.sha = d.sha; S.orig = JSON.stringify(d.catalog);
      $("#login").hidden = true; $("#app").hidden = false;
      render(); installHint();
    });
  }
  function boot() {
    applyLang();
    api("me").then(start, function (e) {
      if (e.code === "signed_out") showLogin(); else showLogin(errText(e));
    }).then(function () { var b = $("#boot"); b.classList.add("is-gone"); setTimeout(function () { b.hidden = true; }, 500); });
  }

  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      S.tab = b.dataset.tab; try { localStorage.setItem("rb-admin-tab", S.tab); } catch (e) {}
      render(); window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  function render() {
    document.querySelectorAll(".tabs button").forEach(function (b) { b.classList.toggle("is-on", b.dataset.tab === S.tab); });
    document.body.classList.toggle("unseen-tab", S.tab === "unseen");
    var v = $("#view"); v.innerHTML = "";
    if (S.tab === "closet") renderCloset(v); else renderUnseen(v);
    updateBar();
  }
  function updateBar() {
    var d = dirty();
    $("#savebar").hidden = !d;
    if (d) $("#save-msg").textContent = t("unsaved");
  }
  function changed() { render(); }

  /* ---- Closet ---- */
  function secName(s) { return lang === "ar" ? s.ar : s.en; }
  function renderCloset(v) {
    v.appendChild(el("p", { class: "intro", text: t("closetIntro") }));
    var secs = S.cat.closet.sections;
    secs.forEach(function (s, si) {
      var grid = el("div", { class: "grid" });
      grid.appendChild(el("button", { type: "button", class: "tile tile--add", onclick: function () { pickPhotos(true, function (files) { addClosetPhotos(s, files); }); } }, [icon("plus"), el("span", { text: t("add") })]));
      s.items.forEach(function (it, i) {
        var b = el("button", { type: "button", class: "tile" + (S.uploads[it.full] && S.uploads[it.full].pending ? " is-busy" : ""), "aria-label": t("item", { s: secName(s), n: pad(i + 1) }), onclick: function () { itemSheet(s, i); } },
          [el("img", { src: src(it.sm), alt: "", loading: "lazy", decoding: "async" }), el("span", { class: "tile__n", text: pad(i + 1) }), S.previews[it.sm] ? el("span", { class: "tile__new", text: t("newTag") }) : null]);
        grid.appendChild(b);
      });
      var tools = el("div", { class: "sec__tools" }, [
        el("button", { type: "button", class: "tool", title: t("rename"), "aria-label": t("rename"), onclick: function () { sectionDialog(s); } }, [icon("edit")]),
        el("button", { type: "button", class: "tool", title: t("up"), "aria-label": t("up"), disabled: si === 0, onclick: function () { move(secs, si, si - 1); changed(); } }, [icon("up")]),
        el("button", { type: "button", class: "tool", title: t("down"), "aria-label": t("down"), disabled: si === secs.length - 1, onclick: function () { move(secs, si, si + 1); changed(); } }, [icon("down")]),
        el("button", { type: "button", class: "tool", title: t("del"), "aria-label": t("del"), onclick: function () { deleteSection(si); } }, [icon("trash")])
      ]);
      v.appendChild(el("section", { class: "sec" }, [
        el("div", { class: "sec__head" }, [
          el("div", { class: "sec__title" }, [el("h2", { class: "sec__name", text: secName(s) }), el("div", { class: "sec__alt", text: lang === "ar" ? s.en : s.ar })]),
          el("span", { class: "count", text: String(s.items.length) }), tools
        ]),
        grid,
        s.items.length ? null : el("p", { class: "empty", text: t("empty") })
      ]));
    });
    v.appendChild(el("button", { type: "button", class: "add-sec", onclick: function () { sectionDialog(null); } }, [icon("plus"), el("span", { text: t("addSec") })]));
    v.appendChild(siteLink("closet", "Closet"));
  }
  function siteLink(page, label) {
    return el("p", { style: "text-align:center;margin:22px 0 0" }, [el("a", { class: "link", href: "/" + page, target: "_blank", rel: "noopener", text: t("viewSite", { p: label }) })]);
  }
  function move(arr, from, to) {
    if (to < 0 || to >= arr.length || from === to) return;
    arr.splice(to, 0, arr.splice(from, 1)[0]);
  }

  function itemSheet(s, i) {
    var it = s.items[i], secs = S.cat.closet.sections, n = s.items.length;
    var others = secs.filter(function (x) { return x !== s; });
    var body = el("div", {}, [
      el("img", { class: "sheet__img", src: src(it.full) || src(it.sm), alt: "" }),
      el("h3", { text: t("item", { s: secName(s), n: pad(i + 1) }) }),
      el("div", { class: "sheet__row" }, [
        el("button", { type: "button", class: "btn btn--soft", disabled: i === 0, onclick: function () { move(s.items, i, i - 1); changed(); itemSheet(s, i - 1); } }, [t("earlier")]),
        el("button", { type: "button", class: "btn btn--soft", disabled: i === n - 1, onclick: function () { move(s.items, i, i + 1); changed(); itemSheet(s, i + 1); } }, [t("later")])
      ]),
      el("div", { class: "sheet__row" }, [
        el("button", { type: "button", class: "btn btn--soft", disabled: i === 0, onclick: function () { move(s.items, i, 0); changed(); itemSheet(s, 0); } }, [t("toFirst")]),
        el("button", { type: "button", class: "btn btn--soft", disabled: i === n - 1, onclick: function () { move(s.items, i, n - 1); changed(); itemSheet(s, n - 1); } }, [t("toLast")])
      ]),
      others.length ? el("label", { class: "field", style: "margin-top:10px" }, [el("span", { text: t("moveTo") }), (function () {
        var sel = el("select", { onchange: function () {
          var to = others[+sel.value - 1]; if (!to) return;
          s.items.splice(i, 1); to.items.unshift(it); changed(); closeSheet();
          toast("✓ " + secName(to));
        } }, [el("option", { value: "0", text: "—" })].concat(others.map(function (o, k) { return el("option", { value: String(k + 1), text: secName(o) }); })));
        return sel;
      })()]) : null,
      el("div", { class: "sheet__col", style: "margin-top:6px" }, [
        el("button", { type: "button", class: "btn btn--soft", onclick: function () { pickPhotos(false, function (f) { replacePhoto(it, "closet", f[0]); closeSheet(); }); } }, [icon("photo"), t("replace")]),
        el("button", { type: "button", class: "btn btn--danger", onclick: function () {
          confirmSheet(t("delItemQ"), "", t("delItem"), function () { s.items.splice(i, 1); changed(); });
        } }, [icon("trash"), t("delItem")]),
        el("button", { type: "button", class: "btn btn--ghost", onclick: closeSheet }, [t("close")])
      ])
    ]);
    openSheet(body);
  }

  function sectionDialog(s) {
    var ar = el("input", { type: "text", value: s ? s.ar : "", dir: "rtl", maxlength: "60" });
    var en = el("input", { type: "text", value: s ? s.en : "", dir: "ltr", maxlength: "60" });
    var err = el("p", { class: "login__err", style: "text-align:center;margin:4px 0 8px" });
    var body = el("div", {}, [
      el("h3", { text: s ? t("editSec") : t("newSec") }),
      el("label", { class: "field" }, [el("span", { text: t("secNameAr") }), ar]),
      el("label", { class: "field" }, [el("span", { text: t("secNameEn") }), en]),
      err,
      el("div", { class: "sheet__row" }, [
        el("button", { type: "button", class: "btn btn--ghost", onclick: closeSheet }, [t("cancel")]),
        el("button", { type: "button", class: "btn btn--primary", onclick: function () {
          var a = clean(ar.value), e = clean(en.value);
          if (!a || !e) { err.textContent = t("needSecNames"); return; }
          if (s) { s.ar = a; s.en = e; }
          else {
            var base = e.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "section";
            var id = base, k = 2, ids = S.cat.closet.sections.map(function (x) { return x.id; });
            while (ids.indexOf(id) >= 0) id = base + "-" + (k++);
            S.cat.closet.sections.push({ id: id, key: "cat.s." + id, en: e, ar: a, code: e, items: [] });
          }
          closeSheet(); changed();
          if (!s) setTimeout(function () { var l = document.querySelectorAll(".sec"); if (l.length) l[l.length - 1].scrollIntoView({ behavior: "smooth", block: "center" }); }, 80);
        } }, [t("ok")])
      ])
    ]);
    openSheet(body);
    setTimeout(function () { ar.focus(); }, 350);
  }
  function clean(v) { return String(v || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 60); }
  function deleteSection(si) {
    var s = S.cat.closet.sections[si];
    confirmSheet(t("delSecQ", { n: secName(s) }), s.items.length ? t("delSecP", { c: s.items.length }) : t("delSecP0"), t("del"), function () {
      S.cat.closet.sections.splice(si, 1); changed();
    });
  }

  /* ---- Unseen ---- */
  function renderUnseen(v) {
    v.appendChild(el("p", { class: "intro", text: t("unseenIntro") }));
    var items = S.cat.unseen.items;
    var box = el("section", { class: "sec" });
    items.forEach(function (it, i) {
      function inp(key, label, dir, req) {
        var x = el("input", { type: "text", value: it[key] || "", dir: dir, maxlength: "80", class: req && !it[key] ? "is-bad" : null });
        x.addEventListener("input", function () { it[key] = x.value.replace(/[<>]/g, ""); x.classList.toggle("is-bad", req && !x.value.trim()); updateBar(); });
        return el("label", { class: "field" }, [el("span", { text: label }), x]);
      }
      box.appendChild(el("div", { class: "u-item" }, [
        el("div", { class: "u-media" }, [
          el("div", { class: "tile" + (S.uploads[it.full] && S.uploads[it.full].pending ? " is-busy" : "") }, [el("img", { src: src(it.sm), alt: "" })]),
          el("button", { type: "button", class: "link", onclick: function () { pickPhotos(false, function (f) { replacePhoto(it, "unseen", f[0]); }); } }, [t("replace")])
        ]),
        el("div", {}, [
          el("div", { class: "two" }, [inp("nameAr", t("nameAr"), "rtl", true), inp("nameEn", t("nameEn"), "ltr", true)]),
          el("div", { class: "two" }, [inp("typeAr", t("typeAr"), "rtl"), inp("typeEn", t("typeEn"), "ltr")]),
          el("div", { class: "u-item__tools" }, [
            el("button", { type: "button", class: "tool", disabled: i === 0, onclick: function () { move(items, i, i - 1); changed(); } }, [icon("up"), t("up")]),
            el("button", { type: "button", class: "tool", disabled: i === items.length - 1, onclick: function () { move(items, i, i + 1); changed(); } }, [icon("down"), t("down")]),
            el("button", { type: "button", class: "tool", onclick: function () { confirmSheet(t("delItemQ"), it.nameAr || it.nameEn || "", t("del"), function () { items.splice(i, 1); changed(); }); } }, [icon("trash"), t("del")])
          ])
        ])
      ]));
    });
    v.appendChild(box);
    v.appendChild(el("button", { type: "button", class: "add-sec", onclick: function () {
      pickPhotos(true, function (files) { addUnseenPhotos(files); });
    } }, [icon("plus"), el("span", { text: t("addItem") })]));
    v.appendChild(siteLink("unseen", "Unseen"));
  }

  /* ---------------- photos ---------------- */
  function pickPhotos(multi, cb) {
    var f = $("#file");
    f.value = ""; f.multiple = !!multi;
    f.onchange = function () { var files = Array.prototype.slice.call(f.files || []); if (files.length) cb(files); };
    f.click();
  }
  function loadImage(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: "from-image" }).catch(function () { return createImageBitmap(file); }).catch(function () { return viaImg(file); });
    }
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (res, rej) {
      var i = new Image(), u = URL.createObjectURL(file);
      i.onload = function () { res(i); }; i.onerror = rej; i.src = u;
    });
  }
  function toBlob(img, long, type, q) {
    var w = img.width, h = img.height, r = Math.min(1, long / Math.max(w, h));
    var c = document.createElement("canvas");
    c.width = Math.round(w * r); c.height = Math.round(h * r);
    var x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function (res) { c.toBlob(function (b) { res({ blob: b, w: c.width, h: c.height }); }, type, q); });
  }
  // Same sizes as the existing site photos: big photo up to 1400px, grid photo up to 700px.
  function processPhoto(file, folder) {
    return loadImage(file).then(function (img) {
      return Promise.all([toBlob(img, 1400, "image/jpeg", 0.86), toBlob(img, 700, "image/webp", 0.82)]).then(function (r) {
        var full = r[0], sm = r[1];
        if (!sm.blob || sm.blob.type !== "image/webp") {
          return toBlob(img, 700, "image/jpeg", 0.82).then(function (j) { return { full: full, sm: j, smExt: "jpg" }; });
        }
        return { full: full, sm: sm, smExt: "webp" };
      }).then(function (o) {
        var d = new Date(), base = "assets/img/" + folder + "/p" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + rid();
        var item = { full: base + ".jpg", sm: base + "-sm." + o.smExt, w: o.sm.w, h: o.sm.h };
        S.previews[item.full] = URL.createObjectURL(o.full.blob);
        S.previews[item.sm] = URL.createObjectURL(o.sm.blob);
        queueUpload(item.full, o.full.blob);
        queueUpload(item.sm, o.sm.blob);
        return item;
      });
    });
  }
  function each(files, folder, done) {
    var out = [], k = 0;
    function next() {
      if (k >= files.length) { done(out); return; }
      processPhoto(files[k++], folder).then(function (it) { out.push(it); next(); }, function () { toast(t("photoErr"), "err"); next(); });
    }
    next();
  }
  function addClosetPhotos(s, files) {
    // New pieces go first in the section (newest on top); they can be moved after.
    each(files, "closet", function (items) { Array.prototype.unshift.apply(s.items, items); changed(); if (items.length) toast(t("addedTop", { n: items.length })); });
  }
  function addUnseenPhotos(files) {
    each(files, "unseen", function (items) {
      items.forEach(function (it) { it.nameEn = ""; it.nameAr = ""; it.typeEn = ""; it.typeAr = ""; S.cat.unseen.items.push(it); });
      changed();
      setTimeout(function () { var l = document.querySelectorAll(".u-item"); if (l.length) l[l.length - 1].scrollIntoView({ behavior: "smooth", block: "center" }); }, 80);
    });
  }
  function replacePhoto(it, folder, file) {
    each([file], folder, function (r) { if (!r[0]) return; it.full = r[0].full; it.sm = r[0].sm; it.w = r[0].w; it.h = r[0].h; changed(); });
  }

  // Uploads start right away in the background (two at a time), so saving is quick.
  var queue = [], active = 0;
  function queueUpload(path, blob) {
    var u = S.uploads[path] = { path: path, blob: blob, pending: true, sha: null, tries: 0 };
    u.promise = new Promise(function (res, rej) { u.res = res; u.rej = rej; });
    u.promise.catch(function () {});
    queue.push(u); pump();
  }
  function pump() {
    while (active < 2 && queue.length) (function (u) {
      active++;
      api("upload?path=" + encodeURIComponent(u.path), { body: u.blob, type: u.blob.type }).then(function (d) {
        u.sha = d.sha; u.pending = false; u.res(d.sha);
        document.querySelectorAll(".tile.is-busy").forEach(function (n) { n.classList.remove("is-busy"); });
      }, function (e) {
        if (++u.tries < 3 && e.status !== 401) { queue.push(u); }
        else { u.pending = false; u.failed = true; u.rej(e); }
      }).then(function () { active--; pump(); });
    })(queue.shift());
  }
  function retryFailed(paths) {
    paths.forEach(function (p) {
      var u = S.uploads[p];
      if (u && u.failed) { u.failed = false; u.pending = true; u.tries = 0; u.promise = new Promise(function (res, rej) { u.res = res; u.rej = rej; }); u.promise.catch(function () {}); queue.push(u); }
    });
    pump();
  }

  /* ---------------- save ---------------- */
  function usedPaths() {
    var p = [];
    S.cat.closet.sections.forEach(function (s) { s.items.forEach(function (it) { p.push(it.full, it.sm); }); });
    S.cat.unseen.items.forEach(function (it) { p.push(it.full, it.sm); });
    return p;
  }
  $("#save").addEventListener("click", function () {
    var btn = this;
    var bad = S.cat.unseen.items.some(function (it) { return !String(it.nameAr || "").trim() || !String(it.nameEn || "").trim(); });
    if (bad) { S.tab = "unseen"; render(); toast(t("needNames"), "err"); return; }
    S.cat.unseen.items.forEach(function (it) { ["nameAr", "nameEn", "typeAr", "typeEn"].forEach(function (k) { it[k] = String(it[k] || "").replace(/\s+/g, " ").trim(); }); });
    var need = usedPaths().filter(function (p) { return S.uploads[p]; });
    retryFailed(need);
    busy(btn, true); $("#discard").disabled = true;
    var tick = setInterval(function () {
      var done = need.filter(function (p) { return S.uploads[p].sha; }).length;
      $("#save-msg").textContent = done < need.length ? t("uploading", { n: done, t: need.length }) : t("saving");
    }, 300);
    Promise.all(need.map(function (p) { return S.uploads[p].promise; })).then(function () {
      $("#save-msg").textContent = t("saving");
      return api("save", { json: { catalog: S.cat, sha: S.sha, uploads: need.map(function (p) { return { path: p, sha: S.uploads[p].sha }; }) } });
    }).then(function (d) {
      S.sha = d.sha; S.cat.version = d.version; S.orig = JSON.stringify(S.cat);
      need.forEach(function (p) { delete S.uploads[p]; });
      S.savedVersion = d.version;
      render();
      toast(t("saved"), "ok", 9000);
      watchLive(d.version);
    }, function (e) {
      if (e.code === "changed_elsewhere") {
        toast(t("changed"), "err", 9000);
        start();
      } else if (e.status !== 401) toast(e.code === "net" ? t("e_net") : t("saveFailed"), "err", 7000);
    }).then(function () { clearInterval(tick); busy(btn, false); $("#discard").disabled = false; updateBar(); });
  });
  $("#discard").addEventListener("click", function () {
    confirmSheet(t("discardQ"), "", t("discard"), function () { S.cat = JSON.parse(S.orig); render(); });
  });

  // After saving, watch the public site until the new version is live.
  function watchLive(version) {
    var tries = 0;
    (function poll() {
      if (S.savedVersion !== version || tries++ > 60) return;
      fetch("/data/catalog.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
        if ((d.version | 0) >= version) {
          var page = S.tab === "unseen" ? "unseen" : "closet";
          toast(t("live"), "ok", 12000, el("a", { href: "/" + page, target: "_blank", rel: "noopener", text: t("see") }));
        } else setTimeout(poll, 6000);
      }, function () { setTimeout(poll, 8000); });
    })();
  }

  window.addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = t("leaveQ"); } });

  /* ---------------- menu ---------------- */
  $("#menu-btn").addEventListener("click", function () {
    openSheet(el("div", { class: "sheet__col" }, [
      el("h3", { text: t("dash") }),
      el("button", { type: "button", class: "btn btn--soft", onclick: function () { closeSheet(); if (!dirty()) start(); else confirmSheet(t("discardQ"), "", t("reload"), start); } }, [t("reload")]),
      el("a", { class: "btn btn--soft", href: "/", target: "_blank", rel: "noopener", text: "raniabeaute.co" }),
      el("button", { type: "button", class: "btn btn--danger", onclick: function () {
        confirmSheet(t("logoutQ"), "", t("logout"), function () { api("logout", { json: {} }).then(function () { S.cat = null; S.orig = ""; showLogin(); }); });
      } }, [t("logout")]),
      el("button", { type: "button", class: "btn btn--ghost", onclick: closeSheet }, [t("close")])
    ]));
  });

  /* ---------------- sheet / confirm / toast ---------------- */
  var sheet = $("#sheet");
  function openSheet(content) {
    var b = $("#sheet-body"); b.innerHTML = ""; b.appendChild(content);
    if (sheet.hidden) { sheet.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add("is-open"); }); }); }
  }
  function closeSheet() {
    sheet.classList.remove("is-open");
    setTimeout(function () { if (!sheet.classList.contains("is-open")) sheet.hidden = true; }, 380);
  }
  sheet.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) closeSheet(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });
  function confirmSheet(q, p, yes, fn) {
    openSheet(el("div", {}, [
      el("h3", { text: q }), p ? el("p", { text: p }) : null,
      el("div", { class: "sheet__row" }, [
        el("button", { type: "button", class: "btn btn--ghost", onclick: closeSheet }, [t("cancel")]),
        el("button", { type: "button", class: "btn btn--primary", onclick: function () { closeSheet(); fn(); } }, [yes])
      ])
    ]));
  }
  var toastTimer;
  function toast(msg, kind, ms, extra) {
    var n = $("#toast"); n.innerHTML = ""; n.className = "toast" + (kind ? " is-" + kind : "");
    n.appendChild(el("span", { text: msg, style: "flex:1" })); if (extra) n.appendChild(extra);
    n.hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { n.hidden = true; }, ms || 3500);
  }

  /* ---------------- install as app ---------------- */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; installHint(); });
  function installHint() {
    var box = $("#install");
    var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
    var dismissed = false; try { dismissed = localStorage.getItem("rb-admin-install") === "no"; } catch (e) {}
    if (standalone || dismissed || $("#app").hidden) { box.hidden = true; return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    box.innerHTML = "";
    if (ios) box.appendChild(el("p", { text: t("installIos") }));
    else if (deferred) {
      box.appendChild(el("p", { text: t("installAndroid") }));
      box.appendChild(el("button", { type: "button", class: "btn btn--primary", onclick: function () { deferred.prompt(); deferred = null; box.hidden = true; } }, [t("installBtn")]));
    } else { box.hidden = true; return; }
    box.appendChild(el("button", { type: "button", class: "tool", "aria-label": t("close"), onclick: function () { box.hidden = true; try { localStorage.setItem("rb-admin-install", "no"); } catch (e) {} }, html: "×" }));
    box.hidden = false;
  }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/admin/sw.js", { scope: "/admin/" }).catch(function () {});

  boot();
})();
