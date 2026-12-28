// Google Analytics (GA4). Runs only on the live domain, never on previews, localhost or /admin.
// Measurement ID from Google Analytics → Admin → Data streams.
(function () {
  "use strict";
  var ID = "G-XXXXXXXXXX";
  if (!/^(www\.)?raniabeaute\.co$/.test(location.hostname)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // Visit statistics only: no advertising cookies or ad personalisation.
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  gtag("js", new Date());
  gtag("config", ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    user_properties: { site_language: document.documentElement.lang === "ar" ? "Arabic" : "English" }
  });

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(s);

  // WhatsApp taps. Closet/Unseen order buttons also report which item.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    var item = a.closest(".prod");
    if (item) gtag("event", "whatsapp_order", { item_name: (item.dataset.codeEn || "").slice(0, 100) });
    else gtag("event", "whatsapp_click");
  }, true);

  // A booking counts once: the form leaves this flag only after the request was really sent.
  try {
    if (sessionStorage.getItem("rb-booked")) {
      sessionStorage.removeItem("rb-booked");
      gtag("event", "booking_request");
    }
  } catch (err) {}
})();
