/* Sticker Pack by Cindy Ly · cindyly.design */
// pixel title: the heading drawn small on a canvas (one canvas pixel per
// block), thresholded to fully on/off, then scaled up with pixelated rendering
// over the real text, which stays (transparent) for layout and screen readers
(function () {
  var el = document.getElementById("sq-head-title");
  if (!el) return;
  var SIZE = 48,
    COLOR = [0x26, 0x26, 0x26],
    THRESHOLD = 0.45; // lower = bolder
  var FONT_FAMILY = '"EditorialNew", "Instrument Serif", Georgia, serif';
  var cv = document.createElement("canvas");
  cv.className = "sq-head-pixels";
  cv.setAttribute("aria-hidden", "true");
  el.appendChild(cv);
  var ctx = cv.getContext("2d", { willReadFrequently: true });

  function cellSize() {
    return (window.devicePixelRatio || 1) >= 2 ? 1.25 : 2;
  }

  function draw() {
    var cell = cellSize();
    var text =
      el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : el.textContent;
    var w = el.offsetWidth,
      h = el.offsetHeight;
    if (!w || !h) return;
    // pad 0.3 x font size on every side (rounded up to whole blocks)
    var padB = Math.ceil((0.3 * SIZE) / cell),
      pad = padB * cell;
    var cols = Math.ceil((w + 2 * pad) / cell) + 1,
      rows = Math.ceil((h + 2 * pad) / cell) + 1;
    cv.width = cols;
    cv.height = rows;
    cv.style.width = cols * cell + "px";
    cv.style.height = rows * cell + "px";

    // baseline as CSS lays it out: half-leading + ascent
    ctx.font = "italic 400 " + SIZE + "px " + FONT_FAMILY;
    var m = ctx.measureText(text);
    var asc = m.fontBoundingBoxAscent != null ? m.fontBoundingBoxAscent : SIZE * 0.8;
    var desc = m.fontBoundingBoxDescent != null ? m.fontBoundingBoxDescent : SIZE * 0.2;
    var lineH = parseFloat(getComputedStyle(el).lineHeight) || SIZE * 1.1;
    var baseline = (lineH - (asc + desc)) / 2 + asc;

    // snap the canvas to the page's block grid
    var r = el.getBoundingClientRect();
    var ox = r.left + window.scrollX - pad,
      oy = r.top + window.scrollY - pad;
    var sx = Math.round(ox / cell) * cell - ox,
      sy = Math.round(oy / cell) * cell - oy;
    cv.style.left = -pad + sx + "px";
    cv.style.top = -pad + sy + "px";

    // draw small: one canvas pixel per block
    ctx.clearRect(0, 0, cols, rows);
    ctx.font = "italic 400 " + SIZE / cell + "px " + FONT_FAMILY;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#000";
    ctx.fillText(text, (pad - sx) / cell, (pad - sy + baseline) / cell);

    // every pixel fully on or off
    var img = ctx.getImageData(0, 0, cols, rows),
      d = img.data,
      cut = THRESHOLD * 255;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] >= cut) {
        d[i] = COLOR[0];
        d[i + 1] = COLOR[1];
        d[i + 2] = COLOR[2];
        d[i + 3] = 255;
      } else d[i + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  var raf = 0;
  function schedule() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }

  // redraw when devicePixelRatio changes (zoom, moving between screens)
  var mq;
  function watchDpr() {
    if (mq) mq.removeEventListener("change", onDpr);
    mq = window.matchMedia("(resolution: " + (window.devicePixelRatio || 1) + "dppx)");
    mq.addEventListener("change", onDpr);
  }
  function onDpr() {
    watchDpr();
    schedule();
  }

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(
    function () {
      draw();
      watchDpr();
      new ResizeObserver(schedule).observe(el);
      window.addEventListener("resize", schedule);
    },
  );
})();
