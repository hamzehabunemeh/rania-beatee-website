/* Rania Beauté — beauty mark spot: names a point on the face drawing,
   draws the face with the dot, and makes a PNG of it for the booking email.
   Face drawing coordinates: viewBox 0 0 300 390, centre line x = 150.
   The drawing faces the viewer, so x > 150 is the client's LEFT side. */
(function () {
  "use strict";

  var LINES = [
    ["hair", "M150 22C70 18 30 92 40 190c4 60-10 110-22 150"],
    ["hair", "M150 22c80-4 120 70 110 168-4 60 10 110 22 150"],
    ["hair", "M150 22c-12 20-34 34-60 62"],
    ["face", "M150 34C84 34 60 98 62 166c3 74 36 146 88 176 52-30 85-102 88-176 2-68-22-132-88-132z"],
    ["brow", "M90 150c14-12 32-14 46-8"],
    ["brow", "M164 142c14-6 32-4 46 8"],
    ["", "M94 172c12 10 30 10 40 0M100 178l-4 6M110 181l-2 6M122 180l1 6"],
    ["", "M166 172c10 10 28 10 40 0M200 178l4 6M190 181l2 6M178 180l-1 6"],
    ["", "M150 164c-2 28-6 48-10 58 6 6 14 6 20 2"],
    ["lip", "M124 264c12-8 20-10 26-4 6-6 14-4 26 4-12 6-40 6-52 0z"],
    ["lip", "M124 264c12 18 40 18 52 0"],
    ["", "M120 330c2 20 0 40-6 52M180 330c-2 20 0 40 6 52"]
  ];
  var STYLE = {
    hair: 'stroke="#6E0A26" stroke-opacity=".55" stroke-width="1.3" fill="none"',
    face: 'stroke="#2A2224" stroke-opacity=".85" stroke-width="1.3" fill="none"',
    brow: 'stroke="#2A2224" stroke-opacity=".85" stroke-width="2.2" fill="none"',
    lip: 'stroke="#B50438" stroke-width="1.3" fill="#B50438" fill-opacity=".18"',
    "": 'stroke="#2A2224" stroke-opacity=".85" stroke-width="1.3" fill="none"'
  };

  function num(v) { v = parseFloat(v); return isFinite(v) ? v : null; }
  function clampPoint(x, y) {
    x = num(x); y = num(y);
    if (x === null || y === null) return null;
    return [Math.max(0, Math.min(300, Math.round(x))), Math.max(0, Math.min(390, Math.round(y)))];
  }

  /* Name of the area, in English and Arabic */
  function area(x, y) {
    var ax = Math.abs(x - 150);
    if (y < 140) return ax >= 60 ? ["Temple", "الصدغ"] : ["Forehead", "الجبين"];
    if (y < 160) return ax >= 62 ? ["Temple", "الصدغ"] : ax < 14 ? ["Between the brows", "بين الحاجبين"] : ["Eyebrow", "الحاجب"];
    if (y < 200) return ax < 14 ? ["Bridge of the nose", "أعلى الأنف"] : ax >= 58 ? ["Outer corner of the eye", "طرف العين من برّا"] : ["Under the eye", "تحت العين"];
    if (y < 235) return ax < 12 ? ["Nose", "الأنف"] : ax < 38 ? ["Beside the nose", "جنب الأنف"] : ["Cheekbone", "عظمة الخد"];
    if (y < 258) return ax < 32 ? ["Above the lip", "فوق الشفة"] : ["Cheek", "الخد"];
    if (y < 280) return ax < 26 ? ["On the lip", "على الشفة"] : ax < 45 ? ["Corner of the mouth", "زاوية الفم"] : ["Cheek", "الخد"];
    return ax < 34 ? ["Chin", "الذقن"] : ["Jawline", "خط الفك"];
  }

  function side(x) {
    var dx = x - 150;
    if (Math.abs(dx) < 6) return ["centre of the face", "بنص الوجه", "centre of your face", "بنص وجهك"];
    return dx > 0 ? ["client's LEFT side", "الجهة اليسرى من وجه الزبونة", "left side of your face", "الجهة اليسرى من وجهك"]
                  : ["client's RIGHT side", "الجهة اليمنى من وجه الزبونة", "right side of your face", "الجهة اليمنى من وجهك"];
  }

  function describe(x, y) {
    var a = area(x, y), s = side(x);
    return { en: a[0] + ", " + s[0], ar: a[1] + "، " + s[1],
      youEn: a[0] + ", " + s[2], youAr: a[1] + "، " + s[3], area: a, side: s };
  }

  function svg(x, y, extra) {
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 390" width="300" height="390"' + (extra || "") + ">";
    LINES.forEach(function (l) { out += '<path d="' + l[1] + '" ' + STYLE[l[0]] + ' stroke-linecap="round" stroke-linejoin="round"/>'; });
    if (x !== null && y !== null && x !== undefined) {
      out += '<circle cx="' + x + '" cy="' + y + '" r="12" fill="none" stroke="#B50438" stroke-width="1.4"/>';
      out += '<circle cx="' + x + '" cy="' + y + '" r="4.6" fill="#3B2629"/>';
    }
    return out + "</svg>";
  }

  /* PNG of the face with the dot, with the spot written underneath. cb(blob|null) */
  function png(x, y, label, cb) {
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var W = 600, H = 860, c = document.createElement("canvas");
          c.width = W; c.height = H;
          var g = c.getContext("2d");
          g.fillStyle = "#FAF6F2"; g.fillRect(0, 0, W, H);
          g.drawImage(img, 0, 20, 600, 780);
          g.fillStyle = "#2A2224"; g.font = "500 22px Helvetica, Arial, sans-serif"; g.textAlign = "center";
          g.fillText(label, W / 2, 832);
          c.toBlob(function (b) { cb(b || null); }, "image/png");
        } catch (e) { cb(null); }
      };
      img.onerror = function () { cb(null); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(x, y));
    } catch (e) { cb(null); }
  }

  window.RBMark = { clampPoint: clampPoint, describe: describe, svg: svg, png: png };
})();
