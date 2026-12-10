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

  /* The photo with the mark. Used on the booking page and the map page. */
  function svg(x, y, extra) {
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '"' + (extra || "") + ">";
    out += '<defs><radialGradient id="mz-mole" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#4a2f27"/><stop offset=".7" stop-color="#3a231d"/><stop offset="1" stop-color="#3a231d" stop-opacity="0"/></radialGradient></defs>';
    out += '<image href="' + PHOTO + '" x="0" y="0" width="' + W + '" height="' + H + '"/>';
    if (x !== null && y !== null && x !== undefined) {
      out += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>';
      out += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="#B50438" stroke-width=".6"/>';
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + MOLE_R + '" fill="url(#mz-mole)"/>';
    }
    return out + "</svg>";
  }

  /* JPG of the photo with the mark circled, the spot written underneath. cb(blob|null) */
  function png(x, y, label, cb) {
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var S = 2, CW = W * S, CH = H * S + 70, c = document.createElement("canvas");
          c.width = CW; c.height = CH;
          var g = c.getContext("2d");
          g.fillStyle = "#FAF6F2"; g.fillRect(0, 0, CW, CH);
          g.drawImage(img, 0, 0, CW, H * S);
          var px = x * S, py = y * S;
          g.lineWidth = 3; g.strokeStyle = "#fff"; g.beginPath(); g.arc(px, py, 20, 0, 7); g.stroke();
          g.lineWidth = 1.5; g.strokeStyle = "#B50438"; g.beginPath(); g.arc(px, py, 20, 0, 7); g.stroke();
          g.fillStyle = "#3a231d"; g.beginPath(); g.arc(px, py, MOLE_R * S, 0, 7); g.fill();
          g.fillStyle = "#2A2224"; g.font = "500 22px Helvetica, Arial, sans-serif"; g.textAlign = "center";
          g.fillText(label, CW / 2, H * S + 44);
          c.toBlob(function (b) { cb(b || null); }, "image/jpeg", 0.9);
        } catch (e) { cb(null); }
      };
      img.onerror = function () { cb(null); };
      img.src = PHOTO;
    } catch (e) { cb(null); }
  }

  window.RBMark = { clampPoint: clampPoint, describe: describe, svg: svg, png: png, onSkin: onSkin };
})();
