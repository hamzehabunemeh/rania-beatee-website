/* Rania Beauté — beauty mark spot: names a point on the model photo,
   draws the photo with the mark, and makes a JPG of it for the booking email.
   Photo coordinates: viewBox 0 0 300 375, centre line of the face x = 154.
   The model faces the viewer, so x > 154 is the client's LEFT side. */
(function () {
  "use strict";

  var W = 300, H = 375, CX = 154;
  var PHOTO = "assets/img/mark-model.jpg";
  var MOLE_R = 1.5; /* about the size of a real small mole on this photo */

  function num(v) { v = parseFloat(v); return isFinite(v) ? v : null; }
  function clampPoint(x, y) {
    x = num(x); y = num(y);
    if (x === null || y === null) return null;
    return [Math.max(0, Math.min(W, Math.round(x))), Math.max(0, Math.min(H, Math.round(y)))];
  }

  /* Is the point on skin (face, neck, shoulders)? */
  function onSkin(x, y) {
    if (Math.pow((x - CX) / 62, 2) + Math.pow((y - 156) / 86, 2) <= 1 && y > 78) return true;
    if (y >= 228 && y < 280 && Math.abs(x - CX) < 42) return true;
    if (y >= 268 && y < 330) return true;
    return false;
  }

  /* Name of the area, in English and Arabic */
  function area(x, y) {
    var ax = Math.abs(x - CX);
    if (y >= 268 || (y >= 240 && ax >= 42)) {
      if (ax >= 80) return ["Shoulder", "الكتف"];
      return y < 312 ? ["Collarbone", "عظمة الترقوة"] : ["Chest", "الصدر"];
    }
    if (y >= 236) return ["Neck", "الرقبة"];
    if (y < 100) return ax >= 40 ? ["Temple", "الصدغ"] : ["Forehead", "الجبين"];
    if (y < 130) return ax >= 50 ? ["Temple", "الصدغ"] : ax < 10 ? ["Between the brows", "بين الحاجبين"] : ["Eyebrow", "الحاجب"];
    if (y < 152) return ax < 10 ? ["Bridge of the nose", "أعلى الأنف"] : ax >= 40 ? ["Outer corner of the eye", "طرف العين من برّا"] : ["Under the eye", "تحت العين"];
    if (y < 182) return ax < 10 ? ["Nose", "الأنف"] : ax < 24 ? ["Beside the nose", "جنب الأنف"] : ["Cheek", "الخد"];
    if (y < 193) return ax < 26 ? ["Above the lip", "فوق الشفة"] : ax >= 44 ? ["Jawline", "خط الفك"] : ["Cheek", "الخد"];
    if (y < 216) return ax < 22 ? ["On the lip", "على الشفة"] : ax < 32 ? ["Corner of the mouth", "زاوية الفم"] : ax >= 38 ? ["Jawline", "خط الفك"] : ["Cheek", "الخد"];
    return ax < 28 ? ["Chin", "الذقن"] : ["Jawline", "خط الفك"];
  }

  function side(x) {
    var dx = x - CX;
    if (Math.abs(dx) < 5) return ["centre", "بالنص", "centre", "بالنص"];
    return dx > 0 ? ["client's LEFT side", "الجهة اليسرى من الزبونة", "left side", "الجهة اليسرى"]
                  : ["client's RIGHT side", "الجهة اليمنى من الزبونة", "right side", "الجهة اليمنى"];
  }

  function describe(x, y) {
    var a = area(x, y), s = side(x);
    return { en: a[0] + ", " + s[0], ar: a[1] + "، " + s[1],
      youEn: a[0] + ", " + s[2], youAr: a[1] + "، " + s[3], area: a, side: s };
  }

  /* Several spots in one string: "x-y_x-y" (at most MAX). */
  var MAX = 6;
  function parsePoints(str) {
    if (!str) return [];
    var out = [];
    String(str).split("_").forEach(function (pair) {
      var xy = pair.split("-"), pt = clampPoint(xy[0], xy[1]);
      if (pt && out.length < MAX) out.push(pt);
    });
    return out;
  }
  function pointsParam(pts) { return pts.map(function (p) { return p[0] + "-" + p[1]; }).join("_"); }

  /* Accept svg(x, y, extra) or svg([[x,y],...], extra) */
  function toPts(x, y) {
    if (Array.isArray(x)) return x;
    return (x !== null && x !== undefined && y !== null && y !== undefined) ? [[x, y]] : [];
  }

  /* The photo with the marks, numbered when there are several. */
  function svg(x, y, extra) {
    var pts = toPts(x, y); if (Array.isArray(x)) extra = y;
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '"' + (extra || "") + ">";
    out += '<defs><radialGradient id="mz-mole" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#4a2f27"/><stop offset=".7" stop-color="#3a231d"/><stop offset="1" stop-color="#3a231d" stop-opacity="0"/></radialGradient></defs>';
    out += '<image href="' + PHOTO + '" x="0" y="0" width="' + W + '" height="' + H + '"/>';
    pts.forEach(function (p, i) {
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>';
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="none" stroke="#B50438" stroke-width=".6"/>';
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + MOLE_R + '" fill="url(#mz-mole)"/>';
      if (pts.length > 1) out += '<text x="' + (p[0] + 11) + '" y="' + (p[1] - 7) + '" font-size="11" font-family="Helvetica, Arial, sans-serif" font-weight="700" fill="#fff" stroke="#B50438" stroke-width="2.4" paint-order="stroke">' + (i + 1) + "</text>";
    });
    return out + "</svg>";
  }

  /* JPG of the photo with every mark circled (and numbered), the spots written underneath.
     png(x, y, label, cb) or png([[x,y],...], [label,...], cb). cb(blob|null) */
  function png(x, y, label, cb) {
    var pts, labels;
    if (Array.isArray(x)) { pts = x; labels = y; cb = label; } else { pts = toPts(x, y); labels = [label]; }
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var S = 2, LINE = 34, CW = W * S, CH = H * S + 36 + LINE * Math.max(1, labels.length), c = document.createElement("canvas");
          c.width = CW; c.height = CH;
          var g = c.getContext("2d");
          g.fillStyle = "#FAF6F2"; g.fillRect(0, 0, CW, CH);
          g.drawImage(img, 0, 0, CW, H * S);
          pts.forEach(function (p, i) {
            var px = p[0] * S, py = p[1] * S;
            g.lineWidth = 3; g.strokeStyle = "#fff"; g.beginPath(); g.arc(px, py, 20, 0, 7); g.stroke();
            g.lineWidth = 1.5; g.strokeStyle = "#B50438"; g.beginPath(); g.arc(px, py, 20, 0, 7); g.stroke();
            g.fillStyle = "#3a231d"; g.beginPath(); g.arc(px, py, MOLE_R * S, 0, 7); g.fill();
            if (pts.length > 1) {
              g.font = "700 22px Helvetica, Arial, sans-serif"; g.textAlign = "center";
              g.lineWidth = 5; g.strokeStyle = "#B50438"; g.strokeText(String(i + 1), px + 30, py - 16);
              g.fillStyle = "#fff"; g.fillText(String(i + 1), px + 30, py - 16);
            }
          });
          g.fillStyle = "#2A2224"; g.font = "500 22px Helvetica, Arial, sans-serif"; g.textAlign = "center";
          labels.forEach(function (l, i) {
            g.fillText((labels.length > 1 ? (i + 1) + ". " : "") + l, CW / 2, H * S + 40 + LINE * i);
          });
          c.toBlob(function (b) { cb(b || null); }, "image/jpeg", 0.8);
        } catch (e) { cb(null); }
      };
      img.onerror = function () { cb(null); };
      img.src = PHOTO;
    } catch (e) { cb(null); }
  }

  window.RBMark = { clampPoint: clampPoint, describe: describe, svg: svg, png: png, onSkin: onSkin, parsePoints: parsePoints, pointsParam: pointsParam, MAX: MAX };
})();
