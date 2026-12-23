(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var mq = function (query) {
    return !!(window.matchMedia && window.matchMedia(query).matches);
  };
  var raf =
    window.requestAnimationFrame ||
    function (cb) {
      return window.setTimeout(function () {
        cb(Date.now());
      }, 16);
    };
  var reduceMotion = mq("(prefers-reduced-motion: reduce)");
  var finePointer = mq("(pointer: fine)");
  var hasHover = mq("(hover: hover)");

  /* ---------- shared project data (projects.json) ---------- */
  var projectsPromise = null;
  window.PortfolioData = {
    projects: [],
    load: function () {
      if (projectsPromise) return projectsPromise;
      projectsPromise = fetch("projects.json")
        .then(function (response) {
          if (!response.ok) throw new Error("projects.json: HTTP " + response.status);
          return response.json();
        })
        .then(function (json) {
          var list = Array.isArray(json) ? json : json && Array.isArray(json.projects) ? json.projects : [];
          window.PortfolioData.projects = list;
          return list;
        });
      return projectsPromise;
    }
  };

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- theme toggle ---------- */
  var toggle = document.querySelector(".theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f4f1e8" : "#11130f");
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "light" ? "dark" : "light";
      root.classList.add("theme-anim");
      applyTheme(next);
      toggle.classList.remove("is-spin");
      void toggle.offsetWidth;
      toggle.classList.add("is-spin");
      window.setTimeout(function () {
        root.classList.remove("theme-anim");
      }, 420);
    });
  }

  /* ---------- parallax layers + section progress (scroll-linked) ---------- */
  var parallaxEls = [];
  var scrollTargets = [];
  function collectParallax() {
    parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  }
  function collectScrollTargets() {
    scrollTargets = Array.prototype.slice.call(
      document.querySelectorAll(".section, .pd-section, .pd-hero")
    );
  }
  function parallaxTick() {
    if (reduceMotion) return;
    var vh = window.innerHeight || 1;
    var i;
    for (i = 0; i < parallaxEls.length; i++) {
      var el = parallaxEls[i];
      var ref = el.parentElement || el;
      var rect = ref.getBoundingClientRect();
      if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) continue;
      var speed = parseFloat(el.getAttribute("data-speed") || "0");
      if (!speed) continue;
      var offset = rect.top + rect.height / 2 - vh / 2;
      var shift = -offset * speed;
      /* background numerals stay inside their section's padding / margin zone */
      if (el.classList.contains("section-ghost")) {
        shift = Math.max(-30, Math.min(30, shift));
      }
      el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    }
    /* --sp runs 0 → 1 as a section crosses the viewport: it grows the
       heading rules, drifts the ghost numerals and accents other details. */
    for (i = 0; i < scrollTargets.length; i++) {
      var sec = scrollTargets[i];
      var r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      var span = r.height + vh;
      var p = span > 0 ? (vh - r.top) / span : 1;
      p = Math.max(0, Math.min(1, p));
      sec.style.setProperty("--sp", p.toFixed(3));
    }
    updatePinnedSections();
  }
  window.PortfolioParallax = {
    refresh: function () {
      collectParallax();
      collectScrollTargets();
      parallaxTick();
    }
  };
  collectParallax();
  collectScrollTargets();

  /* ---------- winding section paths (Skills / Experience / Projects) ---------- */
  var pathScenes = [];
  var pathStates = [];
  var PATH_NS = "http://www.w3.org/2000/svg";

  function pathEdgeOffset(w) {
    return Math.max(56, Math.min(112, w * 0.068));
  }

  function pathScenePinned(scene) {
    var node = scene;
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains("is-pinned")) return true;
      node = node.parentElement;
    }
    return false;
  }

  /* Deterministic little offsets keep the rows from looking machine-ruled
     without moving any stop out of reading order. */
  var PATH_JIT_X = [0.2, -0.85, 0.55, -0.35, 0.9, -0.6, 0.15, -0.95, 0.45, -0.25, 0.75, -0.5];
  var PATH_JIT_Y = [0.1, -0.5, 0.35, -0.2, 0.55, -0.4, 0.25, -0.6, 0.45, -0.15, 0.5, -0.3];

  /*
   * Full-stage winding route. The scene is a stack of even-numbered
   * serpentine sweeps: one row left-to-right, the next back again, so the
   * start and the end always meet the right edge and hand off to the next
   * section at the same x. Row count follows the number of stops so sparse
   * paths stay airy and dense ones keep calm node spacing.
   */
  function fullWidthAnchors(w, h, edgeX, margin, count, topClear) {
    var n = Math.max(1, count || 1);
    var wide = w >= 760 && h <= w * 1.08;
    var rows;
    if (wide) {
      rows = 2 * Math.max(1, Math.round(n / 12));
    } else {
      /* Narrow scenes trade width for rows: role-heavy lists get four rows
         so pill stops are not squeezed into one crowded sweep. */
      rows = n >= 22 ? 6 : n >= 8 ? 4 : 2;
    }
    rows = Math.max(2, Math.min(6, rows));
    var xMin = margin;
    var xMax = w - margin;
    if (xMax - xMin < w * 0.46) {
      var mid0 = w / 2;
      xMin = mid0 - w * 0.23;
      xMax = mid0 + w * 0.23;
    }
    /* On a pinned stage the heading floats over the scene, so the first
       row drops below it; the route still starts and ends on the right edge. */
    var topBase = Math.max(h * 0.1, topClear || 0);
    var bottomBase = h * 0.9;
    var pitch = Math.max(1, (bottomBase - topBase) / (rows - 1));
    var amp = Math.min(h * 0.13, pitch * (rows > 4 ? 0.14 : 0.2));
    var top = topBase + amp;
    var bottom = bottomBase - amp;
    var rowSpan = (bottom - top) / (rows - 1);
    var midsPerRow = Math.min(10, Math.max(3, Math.ceil(n / rows) + 1));
    var pts = [{ x: edgeX, y: 0 }];
    var spanX = xMax - xMin;
    for (var r = 0; r < rows; r++) {
      var center = top + rowSpan * r;
      var leftward = r % 2 === 0;
      var x0 = leftward ? xMax : xMin;
      var x1 = leftward ? xMin : xMax;
      var stepX = (x1 - x0) / (midsPerRow - 1);
      for (var j = 0; j < midsPerRow; j++) {
        var t = j / (midsPerRow - 1);
        var ji = (r * 5 + j * 3) % PATH_JIT_X.length;
        var x = x0 + (x1 - x0) * t;
        /* Keep the first and last strokes of a row near the turning edge,
           and let the stops in between drift a little sideways. */
        if (j > 0 && j < midsPerRow - 1) {
          x += PATH_JIT_X[ji] * Math.abs(stepX) * 0.4;
        } else {
          var inward = j === 0 ? (leftward ? -1 : 1) : (leftward ? 1 : -1);
          x += inward * Math.abs(PATH_JIT_X[ji]) * spanX * 0.012;
        }
        x = Math.max(xMin, Math.min(xMax, x));
        var y = center + amp * (2 * t - 1) + PATH_JIT_Y[ji] * amp * 0.12;
        y = Math.max(h * 0.035, Math.min(h * 0.965, y));
        pts.push({ x: x, y: y });
      }
    }
    pts.push({ x: edgeX, y: h });
    return pts;
  }

  function smoothPathD(pts) {
    if (pts.length < 2) return "";
    var d = "M" + pts[0].x.toFixed(2) + " " + pts[0].y.toFixed(2);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var c1x = p1.x + (p2.x - p0.x) / 6;
      var c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6;
      var c2y = p2.y - (p3.y - p1.y) / 6;
      d +=
        " C" + c1x.toFixed(2) + " " + c1y.toFixed(2) +
        " " + c2x.toFixed(2) + " " + c2y.toFixed(2) +
        " " + p2.x.toFixed(2) + " " + p2.y.toFixed(2);
    }
    return d;
  }

  /* ---- pure-maths route sampler -------------------------------------
     The winding route is a chain of cubic Beziers generated from the
     anchors, so it can be measured without asking the SVG DOM (each
     getPointAtLength call is surprisingly costly). The curve is baked into
     a dense polyline, re-spaced at a fixed arc step, and every later step
     (edge insets, node placement) works on that array. */
  function curveSegments(pts) {
    var segs = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      segs.push([
        p1,
        { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
        { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
        p2
      ]);
    }
    return segs;
  }

  function sampleCurve(pts, step) {
    var segs = curveSegments(pts);
    var fineX = [];
    var fineY = [];
    var sub = 30;
    for (var s = 0; s < segs.length; s++) {
      var b = segs[s];
      var from = s === 0 ? 0 : 1;
      for (var j = from; j <= sub; j++) {
        var t = j / sub;
        var mt = 1 - t;
        var a = mt * mt * mt;
        var c = 3 * mt * mt * t;
        var d = 3 * mt * t * t;
        var e = t * t * t;
        fineX.push(a * b[0].x + c * b[1].x + d * b[2].x + e * b[3].x);
        fineY.push(a * b[0].y + c * b[1].y + d * b[2].y + e * b[3].y);
      }
    }
    var count = fineX.length;
    var cum = [0];
    for (var f = 1; f < count; f++) {
      var dx = fineX[f] - fineX[f - 1];
      var dy = fineY[f] - fineY[f - 1];
      cum.push(cum[f - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    var total = cum[count - 1];
    var xs = [];
    var ys = [];
    var seg = 0;
    for (var target = 0; target < total; target += step) {
      while (seg < count - 2 && cum[seg + 1] < target) seg++;
      var span = cum[seg + 1] - cum[seg];
      var f2 = span > 0 ? (target - cum[seg]) / span : 0;
      xs.push(fineX[seg] + (fineX[seg + 1] - fineX[seg]) * f2);
      ys.push(fineY[seg] + (fineY[seg + 1] - fineY[seg]) * f2);
    }
    xs.push(fineX[count - 1]);
    ys.push(fineY[count - 1]);
    return { xs: xs, ys: ys, step: step, len: total };
  }

  function sampleAt(samples, arc) {
    var xs = samples.xs;
    var ys = samples.ys;
    var last = xs.length - 1;
    var s = Math.max(0, Math.min(samples.len, arc));
    var pos = s / samples.step;
    var idx = Math.floor(pos);
    if (idx >= last) return { x: xs[last], y: ys[last] };
    var f = pos - idx;
    return {
      x: xs[idx] + (xs[idx + 1] - xs[idx]) * f,
      y: ys[idx] + (ys[idx + 1] - ys[idx]) * f
    };
  }

  /* Walk the first/last node inward from the joints until its box sits
     fully inside the scene; curved ends can still poke past otherwise. */
  function pathInsets(samples, w, h, hw0, hh0, hw1, hh1, r0, r1, tail, lead) {
    var xs = samples.xs;
    var ys = samples.ys;
    var step = samples.step;
    var last = xs.length - 1;
    var edgePad = 10;
    var cap = Math.max(1, Math.floor(last * 0.45));
    var startIdx = Math.min(last, Math.ceil((r0 + edgePad + (lead || 0)) / step));
    var guard = 0;
    while (guard < 400 && startIdx < cap) {
      var sx = xs[startIdx];
      var sy = ys[startIdx];
      if (sx >= hw0 + 6 && sx <= w - hw0 - 6 && sy >= hh0 + 6 && sy <= h - hh0 - 6) break;
      startIdx++;
      guard++;
    }
    if (startIdx > cap) startIdx = cap;
    /* Leave a small tail before the final joint so the last stop never sits
       underneath the fixed back-to-top button in the bottom-right corner. */
    var back = Math.min(last, Math.ceil((r1 + edgePad + (tail || 0)) / step));
    guard = 0;
    while (guard < 400 && back < cap) {
      var ei = Math.max(0, last - back);
      var ex = xs[ei];
      var ey = ys[ei];
      if (ex >= hw1 + 6 && ex <= w - hw1 - 6 && ey >= hh1 + 6 && ey <= h - hh1 - 6) break;
      back++;
      guard++;
    }
    if (back > cap) back = cap;
    return { startIdx: startIdx, endIdx: Math.min(last, Math.max(startIdx + 1, last - back)) };
  }

  /* Shrink a round node's label just enough that no word is broken mid-word
     or spills outside the circle. */
  function fitPathNodes(items) {
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (item.classList && item.classList.contains("path-tag")) continue;
      var label = item.querySelector ? item.querySelector(".path-node-text") : null;
      if (!label || !item.clientWidth) continue;
      label.style.fontSize = "";
      var labelCs = window.getComputedStyle ? window.getComputedStyle(label) : null;
      var baseFs = labelCs ? parseFloat(labelCs.fontSize) : 10;
      if (!baseFs || !isFinite(baseFs)) continue;
      if (!label.clientWidth) continue;
      var fs = baseFs;
      var guard = 0;
      while (label.scrollWidth > label.clientWidth + 1 && fs > 5.5 && guard < 40) {
        fs -= 0.25;
        label.style.fontSize = fs.toFixed(2) + "px";
        guard++;
      }
    }
  }

  function refreshPathScenes() {
    hidePathPopover();
    pathScenes = Array.prototype.slice.call(document.querySelectorAll("[data-path-scene]"));
    pathStates = [];
    for (var s = 0; s < pathScenes.length; s++) {
      var scene = pathScenes[s];
      if (!scene || !scene.isConnected) continue;
      scene.setAttribute("data-path-ready", "false");
      var rect = scene.getBoundingClientRect ? scene.getBoundingClientRect() : null;
      var w = scene.clientWidth || (rect ? rect.width : 0);
      var h = scene.clientHeight || (rect ? rect.height : 0);
      if (!w || !h) continue;
      var items = Array.prototype.slice.call(scene.querySelectorAll("[data-path-item]"));
      if (!items.length) continue;
      var svg = scene.querySelector(".path-svg");
      var lines = scene.querySelectorAll("[data-path-line]");
      if (!lines.length) continue;
      /* Endpoints sit on the outer right edge of the stage, so pinned
         sections hand off the route at the same x and gradient colour. */
      var stage = scene.offsetParent || scene.parentElement || scene;
      var stageWidth = stage.clientWidth || w;
      var edgeX = w - pathEdgeOffset(stageWidth);
      if (edgeX < 24) edgeX = Math.max(12, w - Math.min(w * 0.2, 40));
      fitPathNodes(items);
      var maxHalfW = 0;
      var maxHalfH = 0;
      var halfWs = [];
      var halfHs = [];
      var radii = items.map(function (el) {
        var rr = el.getBoundingClientRect ? el.getBoundingClientRect() : { width: 0, height: 0 };
        var iw = el.offsetWidth || rr.width || 52;
        var ih = el.offsetHeight || rr.height || 52;
        halfWs.push(iw / 2);
        halfHs.push(ih / 2);
        if (iw / 2 > maxHalfW) maxHalfW = iw / 2;
        if (ih / 2 > maxHalfH) maxHalfH = ih / 2;
        return Math.max(iw, ih) / 2;
      });
      /* Pinned stages float their heading over the scene; keep the route's
         first row clear of the heading block (and its hint copy). */
      var topClear = 0;
      if (pathScenePinned(scene)) {
        var pinStage = scene.closest ? scene.closest(".pin-stage") : null;
        var head = pinStage ? pinStage.querySelector(".path-head") : null;
        if (head && head.getBoundingClientRect) {
          var headBottom = head.getBoundingClientRect().bottom - scene.getBoundingClientRect().top;
          if (headBottom > 0) topClear = headBottom + Math.ceil(maxHalfH) + 12;
        }
      }
      var n = items.length;
      /* The Catmull-Rom shoulders can overshoot the outer columns by a few
         pixels on wide turns, so reserve a little extra side room there. */
      var overshootPad = w >= 560 ? Math.min(26, Math.max(12, w * 0.024)) : 0;
      var pts = fullWidthAnchors(w, h, edgeX, Math.ceil(maxHalfW) + 12 + overshootPad, n, topClear);
      if (pts.length < 2) continue;
      var samples = sampleCurve(pts, 4);
      if (!samples.len) continue;
      var tail = Math.round(Math.min(120, Math.max(56, h * 0.09)));
      /* Pinned stages also lead in past the floating heading before the
         first stop, so no node starts on top of the heading block. */
      var lead = pathScenePinned(scene) && topClear > 0 ? Math.round(topClear) : tail;
      var ins = pathInsets(samples, w, h, halfWs[0], halfHs[0], halfWs[n - 1], halfHs[n - 1], radii[0], radii[n - 1], tail, lead);
      var step = samples.step;
      var last = samples.xs.length - 1;
      var startArc = ins.startIdx >= last ? samples.len : ins.startIdx * step;
      var endArc = ins.endIdx >= last ? samples.len : ins.endIdx * step;
      /* Narrow scenes turn tightly, so consecutive stops need a little more
         clearance there to keep their boxes apart on the U-turns. */
      var gap = w < 760 ? 18 : 10;
      var avail = endArc - startArc;
      if (avail < 0) {
        startArc = 0;
        endArc = samples.len;
        avail = samples.len;
        gap = 2;
      }
      var weights = [];
      var totalWeight = 0;
      for (var k = 1; k < n; k++) {
        var wt = radii[k - 1] + radii[k] + gap;
        weights.push(wt);
        totalWeight += wt;
      }
      /* Place stops at arc positions proportional to their size, then walk
         forward whenever a tight bend would make two boxes touch. If the
         pushes overrun the end, compress the targets a little and retry. */
      function placeStops(scale) {
        var ptsOut = [];
        var arcs = [];
        var first = sampleAt(samples, startArc);
        ptsOut.push(first);
        arcs.push(startArc);
        var prevArc = startArc;
        var cum = 0;
        for (var i = 1; i < n; i++) {
          cum += weights[i - 1];
          var target = startArc + (cum / (totalWeight || 1)) * avail * scale;
          var minArc = prevArc + radii[i - 1] + radii[i] + 6;
          var cand = Math.ceil(Math.max(target, minArc) / step) * step;
          var hw = halfWs[i];
          var hh = halfHs[i];
          var found = false;
          while (cand <= endArc + 0.01) {
            var p = sampleAt(samples, cand);
            if (p.x - hw >= 3 && p.x + hw <= w - 3 && p.y - hh >= 3 && p.y + hh <= h - 3) {
              var hit = false;
              for (var j = 0; j < i; j++) {
                var q = ptsOut[j];
                if (
                  Math.abs(p.x - q.x) < hw + halfWs[j] + 4 &&
                  Math.abs(p.y - q.y) < hh + halfHs[j] + 4
                ) {
                  hit = true;
                  break;
                }
              }
              if (!hit) {
                ptsOut.push(p);
                arcs.push(cand);
                prevArc = cand;
                found = true;
                break;
              }
            }
            cand += step;
          }
          if (!found) return null;
        }
        return { pts: ptsOut, arcs: arcs };
      }
      var placed = null;
      for (var sc = 1; sc >= 0.6 && !placed; sc -= 0.04) placed = placeStops(sc);
      var nodePts = [];
      var nodeArcs = [];
      if (placed) {
        nodePts = placed.pts;
        nodeArcs = placed.arcs;
      } else {
        /* Last resort: the original proportional fit. */
        var prevPos = startArc;
        nodePts.push(sampleAt(samples, prevPos));
        nodeArcs.push(prevPos);
        for (var q = 1; q < n; q++) {
          prevPos += (weights[q - 1] / (totalWeight || 1)) * avail;
          nodePts.push(sampleAt(samples, prevPos));
          nodeArcs.push(prevPos);
        }
      }
      if (svg) {
        svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        svg.setAttribute("preserveAspectRatio", "none");
      }
      var d = smoothPathD(pts);
      for (var l = 0; l < lines.length; l++) lines[l].setAttribute("d", d);
      /* Progressive draw: a white copy of the route masks the three stroke
         layers, so uncovering it reveals the gradient line, beads and
         comet streaks together from the first stop to the last. */
      var maskPath = null;
      var maskId = "";
      if (svg) {
        var defs = svg.querySelector("defs");
        maskId = "path-mask-" + (scene.getAttribute("data-path-key") || s);
        if (defs) {
          var maskEl = null;
          var masks = defs.querySelectorAll("mask");
          for (var mi = 0; mi < masks.length; mi++) {
            if (masks[mi].id === maskId) maskEl = masks[mi];
          }
          if (!maskEl) {
            maskEl = document.createElementNS(PATH_NS, "mask");
            maskEl.setAttribute("id", maskId);
            maskEl.setAttribute("class", "path-mask");
            maskEl.setAttribute("maskUnits", "userSpaceOnUse");
            maskPath = document.createElementNS(PATH_NS, "path");
            maskPath.setAttribute("class", "path-mask-line");
            maskPath.setAttribute("fill", "none");
            maskPath.setAttribute("stroke", "#fff");
            maskPath.setAttribute("stroke-width", "28");
            maskPath.setAttribute("stroke-linecap", "round");
            maskPath.setAttribute("stroke-linejoin", "round");
            maskPath.setAttribute("pathLength", "1");
            maskPath.setAttribute("stroke-dasharray", "1 1");
            maskPath.setAttribute("stroke-dashoffset", "1");
            maskEl.appendChild(maskPath);
            defs.appendChild(maskEl);
          } else {
            maskPath = maskEl.querySelector(".path-mask-line");
          }
          maskEl.setAttribute("x", "-6");
          maskEl.setAttribute("y", "-6");
          maskEl.setAttribute("width", String(w + 12));
          maskEl.setAttribute("height", String(h + 12));
          if (maskPath) maskPath.setAttribute("d", d);
        }
      }
      var tip = scene.querySelector(".path-tip");
      if (!tip) {
        tip = document.createElement("span");
        tip.className = "path-tip";
        tip.setAttribute("aria-hidden", "true");
        scene.appendChild(tip);
      }
      var jointStart = scene.querySelector('[data-path-joint="start"]');
      var jointEnd = scene.querySelector('[data-path-joint="end"]');
      if (jointStart) {
        jointStart.setAttribute("cx", pts[0].x.toFixed(2));
        jointStart.setAttribute("cy", pts[0].y.toFixed(2));
      }
      if (jointEnd) {
        jointEnd.setAttribute("cx", pts[pts.length - 1].x.toFixed(2));
        jointEnd.setAttribute("cy", pts[pts.length - 1].y.toFixed(2));
      }
      for (var i = 0; i < n; i++) {
        var pt = nodePts[i] || sampleAt(samples, startArc);
        items[i].style.left = pt.x.toFixed(1) + "px";
        items[i].style.top = pt.y.toFixed(1) + "px";
      }
      /* Scroll-driven flow: the route is uncovered until the tip reaches
         each stop, so a stop wakes when the flow touches its rim and goes
         quiet again on the way back up. Reduced motion keeps it all lit. */
      var progressive = !reduceMotion && !!maskPath;
      for (var l2 = 0; l2 < lines.length; l2++) {
        if (progressive) lines[l2].setAttribute("mask", "url(#" + maskId + ")");
        else lines[l2].removeAttribute("mask");
      }
      scene.classList.toggle("is-flowing", progressive);
      var totalLen = samples.len || 1;
      var enters = [];
      for (var e = 0; e < n; e++) {
        enters.push(Math.max(0, Math.min(1, (nodeArcs[e] - radii[e] - 3) / totalLen)));
      }
      if (!progressive) {
        scene.classList.remove("has-started", "is-complete");
        for (var u = 0; u < n; u++) items[u].removeAttribute("data-path-state");
      } else {
        /* Leave a short lead of route visible before scrolling starts so the
           incoming wire keeps the handoff from the previous section. */
        var base = Math.max(0.016, enters[0] * 0.86);
        base = Math.min(base, 0.2);
        pathStates.push({
          scene: scene,
          items: items,
          enters: enters,
          samples: samples,
          len: totalLen,
          base: base,
          maskPath: maskPath,
          tip: tip,
          p: -1,
          current: -2,
          started: null,
          complete: null
        });
      }
      scene.setAttribute("data-path-ready", "true");
    }
    updatePathFlow(true);
  }

  /* How far the flow has travelled: pinned stages use their scroll travel,
     smaller screens let the route draw while the scene crosses the viewport. */
  function pathProgressFor(st) {
    var scene = st.scene;
    var sec = scene.closest ? scene.closest("[data-pin-section]") : null;
    if (sec && sec.classList.contains("is-pinned")) {
      var travel = 0;
      if (typeof pinItems !== "undefined" && pinItems) {
        for (var k = 0; k < pinItems.length; k++) {
          if (pinItems[k].sec === sec) {
            travel = pinItems[k].travel;
            break;
          }
        }
      }
      if (!travel) {
        var vh0 = window.innerHeight || 1;
        var factor = parseFloat(sec.getAttribute("data-pin-travel") || "0.5");
        if (!isFinite(factor) || factor <= 0) factor = 0.5;
        travel = Math.max(180, Math.round(vh0 * factor));
      }
      var sr = sec.getBoundingClientRect();
      var sp = (pinTop - sr.top) / travel;
      return Math.max(0, Math.min(1, sp));
    }
    var vh = window.innerHeight || 1;
    var rect = scene.getBoundingClientRect();
    if (rect.top > vh) return 0;
    if (rect.bottom < 0) return 1;
    var start = vh * 0.86;
    var span = rect.height + vh * 0.42;
    return Math.max(0, Math.min(1, (start - rect.top) / (span || 1)));
  }

  function updatePathFlow(force) {
    if (!pathStates.length) return;
    for (var s = 0; s < pathStates.length; s++) {
      var st = pathStates[s];
      var scene = st.scene;
      if (!scene || !scene.isConnected) continue;
      if (!scene.classList.contains("is-flowing")) continue;
      if (scene.getAttribute("data-path-ready") !== "true") continue;
      var p = pathProgressFor(st);
      if (!force && Math.abs(p - st.p) < 0.0004) continue;
      st.p = p;
      var tipP = st.base + (1 - st.base) * p;
      if (st.maskPath) st.maskPath.style.strokeDashoffset = (1 - tipP).toFixed(4);
      var started = p > 0.006;
      var complete = p >= 0.996;
      if (started !== st.started) {
        st.started = started;
        scene.classList.toggle("has-started", started);
      }
      if (complete !== st.complete) {
        st.complete = complete;
        scene.classList.toggle("is-complete", complete);
      }
      if (st.tip) {
        var tip = sampleAt(st.samples, tipP * st.len);
        st.tip.style.left = tip.x.toFixed(1) + "px";
        st.tip.style.top = tip.y.toFixed(1) + "px";
      }
      var n = st.items.length;
      var reached = 0;
      while (reached < n && st.enters[reached] <= tipP + 0.0005) reached++;
      var current = reached >= n ? n - 1 : reached;
      if (current !== st.current) {
        st.current = current;
        for (var i = 0; i < n; i++) {
          var state = i < current ? "past" : i === current ? "current" : "pending";
          if (st.items[i].getAttribute("data-path-state") !== state) {
            st.items[i].setAttribute("data-path-state", state);
          }
        }
      }
    }
  }
  window.PortfolioPaths = { refresh: refreshPathScenes, update: updatePathFlow };

  /* ---------- hover / focus detail card for path stops ---------- */
  var pathPop = null;
  var pathPopItem = null;
  var ARROW_SVG =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>';

  function pathEsc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function pathLang() {
    return i18n && i18n.lang === "id" ? "id" : "en";
  }
  function pathTr(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[pathLang()] !== undefined ? obj[pathLang()] : obj.en || "";
  }
  function pathKindLabel(kind) {
    var labels = {
      skill: { en: "Skill", id: "Keahlian" },
      category: { en: "Category", id: "Kategori" },
      experience: { en: "Experience", id: "Pengalaman" },
      project: { en: "Project", id: "Proyek" },
      stack: { en: "Stack", id: "Stack" }
    };
    return pathTr(labels[kind] || { en: "Stop", id: "Titik" });
  }
  function pathProjectList() {
    return (window.PortfolioData && window.PortfolioData.projects) || [];
  }
  function pathProjectName(slug) {
    var list = pathProjectList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].slug === slug) return list[i].name || slug;
    }
    return "";
  }
  function pathSkillName(ref) {
    var data = window.PortfolioPathData || {};
    var skill = data.skills && data.skills[ref];
    return skill && skill.name ? skill.name : "";
  }
  function pathChipsFrom(names) {
    var seen = {};
    var out = [];
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      if (!name || seen[name]) continue;
      seen[name] = true;
      out.push(name);
    }
    return out;
  }

  function buildPathInfo(kind, ref) {
    var data = window.PortfolioPathData || {};
    var info = { kind: pathKindLabel(kind), title: "", meta: "", text: "", chips: [], cta: { en: "Open page", id: "Buka halaman" } };
    var entry, i;
    if (kind === "skill") {
      entry = data.skills && data.skills[ref];
      if (!entry) return null;
      var cat = data.categories && data.categories[entry.category];
      info.title = entry.name;
      info.meta = cat ? pathTr(cat.name) : "";
      info.text = pathTr(entry.summary);
      var related = [];
      (entry.projects || []).forEach(function (slug) {
        var name = pathProjectName(slug);
        if (name) related.push(name);
      });
      (entry.experiences || []).forEach(function (id) {
        var exp = data.experiences && data.experiences[id];
        if (exp) related.push(pathTr(exp.title));
      });
      info.chips = pathChipsFrom(related);
      info.cta = { en: "Open skill", id: "Buka keahlian" };
      return info;
    }
    if (kind === "category") {
      entry = data.categories && data.categories[ref];
      if (!entry) return null;
      info.title = pathTr(entry.name);
      info.meta = (entry.skills || []).length + " " + pathTr({ en: "skills", id: "keahlian" });
      info.text = pathTr(entry.summary);
      info.chips = pathChipsFrom((entry.skills || []).map(pathSkillName));
      info.cta = { en: "Open category", id: "Buka kategori" };
      return info;
    }
    if (kind === "experience") {
      entry = data.experiences && data.experiences[ref];
      if (!entry) return null;
      info.title = pathTr(entry.title);
      info.meta = entry.org + " \u00b7 " + pathTr(entry.period);
      info.text = pathTr(entry.summary);
      info.chips = pathChipsFrom((entry.skills || []).map(pathSkillName));
      info.cta = { en: "Open experience", id: "Buka pengalaman" };
      return info;
    }
    if (kind === "project") {
      var list = pathProjectList();
      entry = null;
      for (i = 0; i < list.length; i++) {
        if (list[i] && list[i].slug === ref) {
          entry = list[i];
          break;
        }
      }
      if (!entry) return null;
      info.title = entry.name;
      info.meta = [pathTr(entry.badge), entry.language].filter(Boolean).join(" \u00b7 ");
      info.text = pathTr(entry.blurb);
      info.chips = pathChipsFrom(entry.cardChips || entry.tech || []);
      info.cta = { en: "Open project page", id: "Buka halaman proyek" };
      return info;
    }
    if (kind === "stack") {
      entry = data.stacks && data.stacks[ref];
      if (!entry) return null;
      info.title = entry.name;
      var usedIn = (entry.projects || []).map(pathProjectName).filter(Boolean);
      info.meta = pathTr({ en: "Used in", id: "Dipakai di" }) + " " + usedIn.join(" \u00b7 ");
      info.text = pathTr(entry.summary);
      info.chips = [];
      info.cta = { en: "Open stack page", id: "Buka halaman stack" };
      return info;
    }
    return null;
  }

  function ensurePathPop() {
    if (pathPop) return pathPop;
    pathPop = document.createElement("aside");
    pathPop.className = "path-pop";
    pathPop.id = "path-pop";
    pathPop.setAttribute("role", "tooltip");
    pathPop.setAttribute("aria-hidden", "true");
    document.body.appendChild(pathPop);
    return pathPop;
  }

  function positionPathPopover(item) {
    if (!pathPop || !item || !item.isConnected) return;
    var r = item.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var onScreen = r.bottom > -4 && r.top < vh + 4 && r.right > -4 && r.left < vw + 4;
    if (!onScreen) {
      pathPop.classList.remove("is-visible");
      return;
    }
    pathPop.classList.add("is-visible");
    var pw = pathPop.offsetWidth || 300;
    var ph = pathPop.offsetHeight || 180;
    var pad = 14;
    var gap = 16;
    var left;
    var top;
    if (r.right + gap + pw <= vw - pad) {
      left = r.right + gap;
      top = r.top + r.height / 2 - ph / 2;
    } else if (r.left - gap - pw >= pad) {
      left = r.left - gap - pw;
      top = r.top + r.height / 2 - ph / 2;
    } else {
      left = r.left + r.width / 2 - pw / 2;
      left = Math.max(pad, Math.min(vw - pw - pad, left));
      top = r.top - ph - gap;
      if (top < pad) top = r.bottom + gap;
    }
    top = Math.max(pad, Math.min(vh - ph - pad, top));
    pathPop.style.left = Math.round(left) + "px";
    pathPop.style.top = Math.round(top) + "px";
  }

  function showPathPopover(item) {
    if (!item) return;
    var info = buildPathInfo(item.getAttribute("data-path-kind"), item.getAttribute("data-path-ref"));
    if (!info) return;
    var el = ensurePathPop();
    var chips = info.chips.length
      ? '<ul class="path-pop-chips">' + info.chips.map(function (chip) {
          return "<li>" + pathEsc(chip) + "</li>";
        }).join("") + "</ul>"
      : "";
    el.innerHTML =
      '<span class="path-pop-kind"><span class="path-pop-dot" aria-hidden="true"></span>' + pathEsc(info.kind) + "</span>" +
      '<strong class="path-pop-title">' + pathEsc(info.title) + "</strong>" +
      (info.meta ? '<span class="path-pop-meta">' + pathEsc(info.meta) + "</span>" : "") +
      '<p class="path-pop-text">' + pathEsc(info.text) + "</p>" +
      chips +
      '<span class="path-pop-foot"><span>' + pathEsc(pathTr(info.cta)) + "</span>" + ARROW_SVG + "</span>";
    if (pathPopItem && pathPopItem !== item) pathPopItem.classList.remove("is-pop-active");
    pathPopItem = item;
    item.classList.add("is-pop-active");
    el.classList.add("is-visible");
    el.setAttribute("aria-hidden", "false");
    positionPathPopover(item);
  }

  function hidePathPopover() {
    if (pathPop) {
      pathPop.classList.remove("is-visible");
      pathPop.setAttribute("aria-hidden", "true");
    }
    if (pathPopItem) pathPopItem.classList.remove("is-pop-active");
    pathPopItem = null;
  }

  function pathItemFromTarget(target) {
    if (!target || !target.closest) return null;
    var item = target.closest("[data-path-scene] [data-path-item]");
    if (!item || !item.getAttribute("data-path-kind") || !item.getAttribute("data-path-ref")) return null;
    var scene = item.closest("[data-path-scene]");
    if (!scene || scene.getAttribute("data-path-ready") !== "true") return null;
    return item;
  }

  document.addEventListener("pointerover", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var item = pathItemFromTarget(e.target);
    if (!item) return;
    if (pathPopItem === item && e.relatedTarget && item.contains(e.relatedTarget)) return;
    showPathPopover(item);
  });
  document.addEventListener("pointerout", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var item = pathItemFromTarget(e.target);
    if (!item || pathPopItem !== item) return;
    var to = e.relatedTarget;
    if (to && item.contains(to)) return;
    hidePathPopover();
  });
  document.addEventListener("focusin", function (e) {
    var item = pathItemFromTarget(e.target);
    if (!item) return;
    var link = e.target.closest ? e.target.closest("a") : null;
    if (link && link.matches) {
      try {
        if (!link.matches(":focus-visible")) return;
      } catch (err) {}
    }
    showPathPopover(item);
  });
  document.addEventListener("focusout", function (e) {
    var item = pathItemFromTarget(e.target);
    if (!item) return;
    var to = e.relatedTarget;
    if (to && item.contains(to)) return;
    if (pathPopItem === item) hidePathPopover();
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hidePathPopover();
  });
  window.PortfolioPathPopover = { hide: hidePathPopover };


  /* ---------- pinned story sections (scroll progress drives inner motion) ---------- */
  var pinTop = 68;
  var pinQuery = window.matchMedia
    ? window.matchMedia(
        "(min-width: 1024px) and (min-height: 600px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
      )
    : null;
  var pinItems = [];
  Array.prototype.forEach.call(document.querySelectorAll("[data-pin-section]"), function (sec) {
    var stage = sec.querySelector(".pin-stage");
    var inner = stage ? stage.querySelector(".container") : null;
    if (!stage || !inner) return;
    pinItems.push({ sec: sec, stage: stage, inner: inner, travel: 0 });
  });

  function disablePinnedSection(it) {
    it.travel = 0;
    it.sec.classList.remove("is-pinned");
    it.sec.style.removeProperty("height");
    it.sec.style.removeProperty("--pin-top");
    it.sec.style.removeProperty("--pin-p");
  }

  function refreshPinnedSections() {
    if (!pinItems.length) return;
    var siteHeader = document.querySelector(".site-header");
    pinTop = siteHeader && siteHeader.offsetHeight ? siteHeader.offsetHeight : pinTop;
    /* Re-measuring releases section heights for a moment, which shrinks the
       document. Keep the reader's place so a resize / language switch while
       mid-scroll does not clamp the page back up. */
    var keepY = window.scrollY || window.pageYOffset || 0;
    var allow = !!(pinQuery && pinQuery.matches) && !reduceMotion;
    var vh = window.innerHeight || 1;
    var stageHeight = Math.max(0, vh - pinTop);
    /* matches the stage's clamp(1rem, 2.4vh, 1.9rem) vertical padding */
    var pad = Math.min(Math.max(vh * 0.024, 16), 30.4) * 2;
    var i;
    for (i = 0; i < pinItems.length; i++) {
      var it = pinItems[i];
      var sec = it.sec;
      /* reset pinned layout so natural content heights can be re-measured */
      sec.classList.remove("is-pinned");
      sec.style.removeProperty("height");
      if (!allow) {
        disablePinnedSection(it);
        continue;
      }
      sec.style.setProperty("--pin-top", pinTop + "px");
      sec.classList.add("is-pinned");
      if (it.inner.offsetHeight + pad + 8 > stageHeight) {
        disablePinnedSection(it);
        continue;
      }
      var factor = parseFloat(sec.getAttribute("data-pin-travel") || "0.5");
      if (!isFinite(factor) || factor <= 0) factor = 0.5;
      it.travel = Math.max(180, Math.round(vh * factor));
      sec.style.height = stageHeight + it.travel + "px";
    }
    if (Math.abs((window.scrollY || window.pageYOffset || 0) - keepY) > 0.5) {
      window.scrollTo(0, keepY);
    }
    updatePinnedSections();
    refreshPathScenes();
  }

  function updatePinnedSections() {
    if (!pinItems || !pinItems.length) return;
    /* read every section before writing any custom property (avoids layout thrash) */
    var states = [];
    var k;
    for (k = 0; k < pinItems.length; k++) {
      var it = pinItems[k];
      if (!it.sec.classList.contains("is-pinned")) continue;
      var rect = it.sec.getBoundingClientRect();
      var p = it.travel > 0 ? (pinTop - rect.top) / it.travel : 0;
      p = Math.max(0, Math.min(1, p));
      states.push({ it: it, p: p });
    }
    for (k = 0; k < states.length; k++) {
      var st = states[k];
      st.it.sec.style.setProperty("--pin-p", st.p.toFixed(4));
      st.it.sec.style.setProperty("--sp", st.p.toFixed(3));
    }
  }

  window.PortfolioSectionsPin = { refresh: refreshPinnedSections };
  window.addEventListener("load", refreshPinnedSections);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(refreshPinnedSections, function () {});
  }
  if (pinQuery && pinQuery.addEventListener) {
    pinQuery.addEventListener("change", refreshPinnedSections);
  }
  refreshPinnedSections();

  /* ---------- scroll progress / header / to-top ---------- */
  var progress = document.querySelector(".scroll-progress span");
  var header = document.querySelector(".site-header");
  var toTop = document.querySelector(".to-top");
  var paintPageBar = function () {};
  function onScroll() {
    parallaxTick();
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = Math.min(100, Math.max(0, pct)) + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 560);
    if (pathPopItem) positionPathPopover(pathPopItem);
    updatePathFlow();
    paintPageBar(true);
  }

  /* ---------- language / i18n ---------- */
  var langBtn = document.querySelector(".lang-toggle");
  var langNodes = Array.prototype.slice.call(document.querySelectorAll("[data-id]"));
  var i18n = { lang: root.lang === "id" ? "id" : "en", listeners: [] };
  var refreshCursorLabel = function () {};

  function finalizeCounts() {
    document.querySelectorAll(".count").forEach(function (el) {
      var target = parseFloat(el.dataset.count);
      var decimals = parseInt(el.dataset.decimals || "0", 10);
      if (!isNaN(target)) el.textContent = target.toFixed(decimals);
    });
  }

  window.PortfolioI18n = {
    get lang() {
      return i18n.lang;
    },
    t: function (obj) {
      if (obj === null || obj === undefined) return "";
      if (typeof obj === "string") return obj;
      return obj[i18n.lang] !== undefined ? obj[i18n.lang] : obj.en;
    },
    on: function (fn) {
      if (typeof fn === "function") i18n.listeners.push(fn);
    }
  };

  function applyLang(lang, initial) {
    var restored = false;
    lang = lang === "id" ? "id" : "en";
    root.lang = lang;
    langNodes.forEach(function (el) {
      if (lang === "id") {
        if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
        el.innerHTML = el.dataset.id;
      } else if (el.dataset.en !== undefined) {
        el.innerHTML = el.dataset.en;
        restored = true;
      }
    });
    if (restored) finalizeCounts();
    if (langBtn) langBtn.textContent = lang === "id" ? "EN" : "ID";
    try {
      localStorage.setItem("lang", lang);
    } catch (e) {}
    i18n.lang = lang;
    i18n.listeners.forEach(function (fn) {
      try {
        fn(lang);
      } catch (err) {
        window.setTimeout(function () {
          throw err;
        });
      }
    });
    refreshCursorLabel();
    refreshPinnedSections();
    if (!initial) refreshScrollbars();
    if (!initial) startTypewriter();
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      if (body.classList.contains("lang-fade")) return;
      body.classList.add("lang-fade");
      window.setTimeout(function () {
        applyLang(i18n.lang === "id" ? "en" : "id", false);
        raf(function () {
          raf(function () {
            body.classList.remove("lang-fade");
          });
        });
      }, 150);
    });
  }
  applyLang(i18n.lang, true);

  /* ---------- typewriter ---------- */
  var typewriter = document.querySelector(".typewriter");
  var twWords = [];
  var twWordIndex = 0;
  var twCharIndex = 0;
  var twDeleting = false;
  var twTimer = null;
  function stopTypewriter() {
    if (twTimer) {
      clearTimeout(twTimer);
      twTimer = null;
    }
  }
  function startTypewriter() {
    if (!typewriter) return;
    stopTypewriter();
    var attr = root.lang === "id" ? "data-words-id" : "data-words";
    twWords = (typewriter.getAttribute(attr) || "").split("|").filter(Boolean);
    twWordIndex = 0;
    twCharIndex = 0;
    twDeleting = false;
    if (reduceMotion || twWords.length <= 1) {
      typewriter.textContent = twWords[0] || "";
      return;
    }
    var tick = function () {
      var word = twWords[twWordIndex];
      twCharIndex += twDeleting ? -1 : 1;
      typewriter.textContent = word.slice(0, twCharIndex);
      var delay = twDeleting ? 34 : 68;
      if (!twDeleting && twCharIndex === word.length) {
        twDeleting = true;
        delay = 1900;
      } else if (twDeleting && twCharIndex === 0) {
        twDeleting = false;
        twWordIndex = (twWordIndex + 1) % twWords.length;
        delay = 360;
      }
      twTimer = setTimeout(tick, delay);
    };
    typewriter.textContent = "";
    twTimer = setTimeout(tick, 420);
  }
  startTypewriter();

  /* ---------- smooth (lerped) wheel scrolling ---------- */
  function maxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }
  var scroller = {
    target: window.scrollY,
    current: window.scrollY,
    running: false
  };
  function scrollTick() {
    var diff = scroller.target - scroller.current;
    if (Math.abs(diff) < 0.4) {
      scroller.current = scroller.target;
      window.scrollTo(0, scroller.current);
      scroller.running = false;
      onScroll();
      return;
    }
    scroller.current += diff * 0.14;
    window.scrollTo(0, scroller.current);
    raf(scrollTick);
  }
  function animateTo(y) {
    var clamped = Math.max(0, Math.min(maxScroll(), y));
    if (reduceMotion) {
      window.scrollTo(0, clamped);
      return;
    }
    scroller.target = clamped;
    if (!scroller.running) {
      var startY = window.scrollY;
      if (Math.abs(clamped - startY) > maxScroll() * 0.55) {
        /* very long jumps: still lerp, just a bit snappier by starting near */
        scroller.current = startY;
      } else {
        scroller.current = startY;
      }
      scroller.running = true;
      raf(scrollTick);
    }
  }
  if (finePointer && !reduceMotion) {
    window.addEventListener(
      "wheel",
      function (e) {
        if (e.ctrlKey || e.metaKey) return;
        var t = e.target;
        if (t && t.closest && t.closest("[data-native-scroll]")) return;
        /* horizontal trackpad pan over a flowchart stays native */
        if (
          t && t.closest && t.closest(".flowchart-scroll") &&
          Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ) {
          return;
        }
        e.preventDefault();
        var delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 32;
        else if (e.deltaMode === 2) delta *= window.innerHeight;
        if (!scroller.running) {
          scroller.current = window.scrollY;
          scroller.target = window.scrollY;
          scroller.running = true;
          raf(scrollTick);
        }
        scroller.target = Math.max(0, Math.min(maxScroll(), scroller.target + delta));
      },
      { passive: false }
    );
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!scroller.running) {
        scroller.current = window.scrollY;
        scroller.target = window.scrollY;
      }
      onScroll();
    },
    { passive: true }
  );
  window.addEventListener("resize", function () {
    refreshPinnedSections();
    if (!scroller.running) scroller.target = Math.min(scroller.target, maxScroll());
    onScroll();
  });
  onScroll();

  /* ---------- custom scrollbars (native ones are hidden in CSS) ---------- */
  var pageBar = null;
  var xBars = [];

  function initPageScrollbar() {
    if (!finePointer || pageBar) return;
    pageBar = document.createElement("div");
    pageBar.className = "cscroll cscroll-page";
    pageBar.setAttribute("aria-hidden", "true");
    var thumb = document.createElement("span");
    thumb.className = "cscroll-thumb";
    pageBar.appendChild(thumb);
    body.appendChild(pageBar);

    var drag = null;
    var idleTimer = null;
    var hot = false;

    function metrics() {
      var doc = document.documentElement;
      var max = Math.max(0, doc.scrollHeight - window.innerHeight);
      var track = pageBar.clientHeight || 1;
      var thumbH =
        max > 0
          ? Math.max(34, Math.min(track, (window.innerHeight / doc.scrollHeight) * track))
          : track;
      return { max: max, track: track, thumb: thumbH };
    }

    paintPageBar = function (bump) {
      if (!pageBar) return;
      var m = metrics();
      var y = Math.max(0, Math.min(m.max, window.scrollY || 0));
      var pos = m.max > 0 ? (y / m.max) * (m.track - m.thumb) : 0;
      thumb.style.height = m.thumb.toFixed(2) + "px";
      thumb.style.transform = "translate3d(0," + pos.toFixed(2) + "px,0)";
      if (bump) {
        pageBar.classList.add("is-active");
        hot = true;
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = window.setTimeout(function () {
          hot = false;
          if (!drag) pageBar.classList.remove("is-active");
        }, 900);
      }
    };

    pageBar.addEventListener("pointerdown", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      var m = metrics();
      if (m.max <= 0) return;
      var rect = pageBar.getBoundingClientRect();
      var thumbTop = thumb.getBoundingClientRect().top - rect.top;
      var onThumb = e.clientY >= thumbTop && e.clientY <= thumbTop + m.thumb;
      if (onThumb) {
        drag = {
          startY: e.clientY,
          startScroll: window.scrollY,
          ratio: m.max / Math.max(1, m.track - m.thumb)
        };
        pageBar.classList.add("is-dragging", "is-active");
        try {
          pageBar.setPointerCapture(e.pointerId);
        } catch (err) {}
      } else {
        var frac = (e.clientY - rect.top - m.thumb / 2) / Math.max(1, m.track - m.thumb);
        animateTo(Math.max(0, Math.min(1, frac)) * m.max);
      }
    });
    pageBar.addEventListener("pointermove", function (e) {
      if (!drag) return;
      e.preventDefault();
      var clamped = drag.startScroll + (e.clientY - drag.startY) * drag.ratio;
      var top = Math.max(0, Math.min(metrics().max, clamped));
      /* keep the lerped wheel scroller in sync while dragging */
      scroller.current = top;
      scroller.target = top;
      scroller.running = false;
      window.scrollTo(0, top);
    });
    function endDrag(e) {
      if (!drag) return;
      drag = null;
      pageBar.classList.remove("is-dragging");
      if (!hot) pageBar.classList.remove("is-active");
      if (e && e.pointerId !== undefined) {
        try {
          pageBar.releasePointerCapture(e.pointerId);
        } catch (err) {}
      }
    }
    pageBar.addEventListener("pointerup", endDrag);
    pageBar.addEventListener("pointercancel", endDrag);

    paintPageBar(false);
  }

  function initXBar(host) {
    if (!host || host._cscroll || !host.parentNode) return;
    var bar = document.createElement("div");
    bar.className = "cscroll cscroll-x";
    bar.setAttribute("aria-hidden", "true");
    var thumb = document.createElement("span");
    thumb.className = "cscroll-thumb";
    bar.appendChild(thumb);
    host.parentNode.insertBefore(bar, host.nextSibling);

    var entry = { host: host, bar: bar, thumb: thumb, drag: null, timer: null };
    host._cscroll = entry;
    xBars.push(entry);

    function metrics() {
      var track = bar.clientWidth || 1;
      var max = Math.max(0, host.scrollWidth - host.clientWidth);
      var ratio = host.scrollWidth > 0 ? host.clientWidth / host.scrollWidth : 1;
      var thumbW = max > 0 ? Math.max(30, Math.min(track, ratio * track)) : track;
      return { max: max, track: track, thumbW: thumbW };
    }

    function paint(bump) {
      var m = metrics();
      bar.style.width = host.clientWidth + "px";
      bar.classList.toggle("is-idle", m.max <= 1);
      var left = m.max > 0 ? (host.scrollLeft / m.max) * (m.track - m.thumbW) : 0;
      thumb.style.width = m.thumbW.toFixed(2) + "px";
      thumb.style.transform = "translate3d(" + left.toFixed(2) + "px,0,0)";
      if (bump) {
        bar.classList.add("is-active");
        if (entry.timer) clearTimeout(entry.timer);
        entry.timer = window.setTimeout(function () {
          if (!entry.drag) bar.classList.remove("is-active");
        }, 900);
      }
    }
    entry.paint = paint;

    host.addEventListener(
      "scroll",
      function () {
        paint(true);
      },
      { passive: true }
    );
    bar.addEventListener("pointerdown", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      var m = metrics();
      if (m.max <= 1) return;
      var rect = bar.getBoundingClientRect();
      var left = thumb.getBoundingClientRect().left - rect.left;
      var onThumb = e.clientX >= left && e.clientX <= left + m.thumbW;
      if (onThumb) {
        entry.drag = {
          startX: e.clientX,
          startLeft: host.scrollLeft,
          ratio: m.max / Math.max(1, m.track - m.thumbW)
        };
        bar.classList.add("is-dragging", "is-active");
        try {
          bar.setPointerCapture(e.pointerId);
        } catch (err) {}
      } else {
        var frac = (e.clientX - rect.left - m.thumbW / 2) / Math.max(1, m.track - m.thumbW);
        var target = Math.max(0, Math.min(1, frac)) * m.max;
        try {
          host.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
        } catch (err) {
          host.scrollLeft = target;
        }
      }
    });
    bar.addEventListener("pointermove", function (e) {
      if (!entry.drag) return;
      e.preventDefault();
      var max = metrics().max;
      var target = entry.drag.startLeft + (e.clientX - entry.drag.startX) * entry.drag.ratio;
      host.scrollLeft = Math.max(0, Math.min(max, target));
    });
    function endDrag(e) {
      if (!entry.drag) return;
      entry.drag = null;
      bar.classList.remove("is-dragging");
      if (e && e.pointerId !== undefined) {
        try {
          bar.releasePointerCapture(e.pointerId);
        } catch (err) {}
      }
      paint(false);
      /* even a plain click on the thumb fades the active highlight back out */
      if (entry.timer) clearTimeout(entry.timer);
      entry.timer = window.setTimeout(function () {
        if (!entry.drag) bar.classList.remove("is-active");
      }, 900);
    }
    bar.addEventListener("pointerup", endDrag);
    bar.addEventListener("pointercancel", endDrag);

    paint(false);
  }

  function refreshScrollbars() {
    if (!finePointer) return;
    initPageScrollbar();
    if (pageBar) paintPageBar(false);
    var i;
    for (i = xBars.length - 1; i >= 0; i--) {
      if (!xBars[i].host.isConnected || !xBars[i].bar.isConnected) xBars.splice(i, 1);
    }
    var hosts = document.querySelectorAll(".flowchart-scroll");
    for (i = 0; i < hosts.length; i++) initXBar(hosts[i]);
    for (i = 0; i < xBars.length; i++) xBars[i].paint(false);
  }
  window.PortfolioScrollbar = { refresh: refreshScrollbars };

  window.addEventListener("resize", function () {
    if (!finePointer) return;
    for (var i = 0; i < xBars.length; i++) xBars[i].paint(false);
  });
  window.addEventListener("load", refreshScrollbars);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(refreshScrollbars, function () {});
  }
  refreshScrollbars();

  /* ---------- page transitions (curtain) ---------- */
  var curtain = document.querySelector(".page-curtain");
  var transitioning = false;

  function navigateWithTransition(url, hash) {
    if (reduceMotion || !curtain) {
      if (hash) {
        try {
          sessionStorage.setItem("pt-hash", hash);
        } catch (e) {}
      }
      location.href = url + (hash || "");
      return;
    }
    if (transitioning) return;
    transitioning = true;
    if (hash) {
      try {
        sessionStorage.setItem("pt-hash", hash);
      } catch (e) {}
    }
    curtain.classList.remove("is-hidden");
    window.setTimeout(function () {
      location.href = url;
    }, 420);
  }

  document.addEventListener("click", function (e) {
    var offset = 84;
    function anchorScrollY(el) {
      if (!el || !el.hasAttribute) return offset;
      /* pinned stages sit directly under the sticky header */
      if (el.hasAttribute("data-projects-pin") || el.hasAttribute("data-pin-section")) {
        return el.getBoundingClientRect().top + window.scrollY -
          (header && header.offsetHeight ? header.offsetHeight : pinTop);
      }
      return el.getBoundingClientRect().top + window.scrollY - offset;
    }
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;
    var href = link.getAttribute("href");
    if (!href || /^(mailto:|tel:|javascript:)/i.test(href)) return;

    /* same-page anchors */
    if (href.charAt(0) === "#") {
      e.preventDefault();
      if (href === "#top" || href === "#") {
        animateTo(0);
      } else {
        var anchor = null;
        try {
          anchor = document.querySelector(href);
        } catch (err) {}
        if (anchor) animateTo(anchorScrollY(anchor));
      }
      if (history.replaceState) history.replaceState(null, "", href);
      return;
    }

    var url;
    try {
      url = new URL(href, location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== location.origin) return;

    if (url.pathname === location.pathname && url.search === location.search) {
      if (url.hash) {
        e.preventDefault();
        var selfAnchor = document.querySelector(url.hash);
        if (selfAnchor) animateTo(anchorScrollY(selfAnchor));
        if (history.replaceState) history.replaceState(null, "", url.hash);
      }
      return;
    }

    e.preventDefault();
    var hash = url.hash || "";
    url.hash = "";
    navigateWithTransition(url.href, hash);
  });

  /* pending cross-page hash scroll (e.g. project page -> index.html#projects) */
  var pendingHash = null;
  try {
    pendingHash = sessionStorage.getItem("pt-hash");
    if (pendingHash) sessionStorage.removeItem("pt-hash");
  } catch (e) {}
  if (pendingHash) {
    window.setTimeout(
      function () {
        var el = null;
        try {
          el = document.querySelector(pendingHash);
        } catch (err) {}
        if (el) {
          var head = document.querySelector(".site-header");
          var offset = el.hasAttribute("data-projects-pin") || el.hasAttribute("data-pin-section")
            ? (head && head.offsetHeight ? head.offsetHeight : pinTop)
            : 84;
          animateTo(el.getBoundingClientRect().top + window.scrollY - offset);
          if (history.replaceState) history.replaceState(null, "", pendingHash);
        }
      },
      reduceMotion ? 0 : 520
    );
  }

  /* Align a hash target under the header; pinned scenes sit flush below it. */
  function alignHashNow(hash) {
    var el = null;
    try {
      el = hash && hash.length > 1 ? document.querySelector(hash) : null;
    } catch (err) {}
    if (!el || !el.getBoundingClientRect) return;
    var head = document.querySelector(".site-header");
    var off = el.hasAttribute("data-projects-pin") || el.hasAttribute("data-pin-section")
      ? (head && head.offsetHeight ? head.offsetHeight : pinTop)
      : 84;
    var y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - off);
    if (Math.abs(window.scrollY - y) < 1) return;
    window.scrollTo(0, y);
    if (scroller && !scroller.running) {
      scroller.current = window.scrollY;
      scroller.target = window.scrollY;
    }
    onScroll();
  }

  /* Hash edits and browser history moves that bypass our click handling. */
  window.addEventListener("hashchange", function () {
    alignHashNow(location.hash);
  });

  /* Direct deep links (shared /index.html#experience): the browser jumps to
     the anchor before pinned scenes take their scroll travel, so sections
     above push the target off screen. Re-align once layout and fonts settle;
     in-site navigation uses pt-hash above and never reaches this branch. */
  if (!pendingHash && location.hash && location.hash.length > 1) {
    var initialHash = location.hash;
    var hashInputSeen = false;
    var noteHashInput = function () {
      hashInputSeen = true;
    };
    ["wheel", "touchstart", "pointerdown"].forEach(function (evt) {
      window.addEventListener(evt, noteHashInput, { passive: true });
    });
    window.addEventListener("keydown", noteHashInput);
    var alignInitialHash = function () {
      if (!hashInputSeen) alignHashNow(initialHash);
    };
    alignInitialHash();
    /* Web fonts can swap in after load and nudge content heights; keep
       re-aligning until fonts settle unless the visitor starts scrolling. */
    var realignAfterFonts = function () {
      alignInitialHash();
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(alignInitialHash, function () {});
      }
    };
    window.addEventListener("load", realignAfterFonts);
    if (document.fonts && document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", alignInitialHash);
    }
    window.addEventListener("load", function () {
      window.setTimeout(alignInitialHash, 350);
      window.setTimeout(alignInitialHash, 1200);
    });
  }

  /* ---------- reveal on scroll (static + dynamically mounted cards) ---------- */
  var revealObserver = null;
  function observeReveal(nodes) {
    var list = Array.prototype.slice.call(nodes || []).filter(function (el) {
      return !el.classList.contains("will-reveal") && !el.classList.contains("is-visible");
    });
    if (!list.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      list.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
      );
    }
    list.forEach(function (el) {
      el.classList.add("will-reveal");
      revealObserver.observe(el);
    });
  }

  function applyStagger(groups) {
    Array.prototype.forEach.call(groups || [], function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty("--reveal-delay", Math.min(i * 70, 360) + "ms");
      });
    });
  }

  function staggerGroups(scope) {
    if (!scope) return [];
    var groups = [];
    if (scope.matches && scope.matches("[data-stagger]")) groups.push(scope);
    if (scope.querySelectorAll) {
      Array.prototype.push.apply(groups, scope.querySelectorAll("[data-stagger]"));
    }
    return groups;
  }

  function mountScope(scope) {
    if (!scope) return;
    applyStagger(staggerGroups(scope));
    refreshPinnedSections();
    observeReveal(scope.querySelectorAll ? scope.querySelectorAll("[data-reveal]") : []);
    bindProjectTilt(scope);
    if (window.PortfolioParallax) window.PortfolioParallax.refresh();
    refreshScrollbars();
    refreshCursorLabel();
  }
  applyStagger(document.querySelectorAll("[data-stagger]"));
  observeReveal(document.querySelectorAll("[data-reveal]"));

  /* ---------- active nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);
  if (sections.length && "IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-40% 0px -52% 0px" }
    );
    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- count up ---------- */
  var counters = document.querySelectorAll(".count");
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    var start = performance.now ? performance.now() : Date.now();
    var duration = 1100;
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) raf(frame);
      else el.textContent = target.toFixed(decimals);
    }
    raf(frame);
  }
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
    } else {
      var countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach(function (el) {
        countObserver.observe(el);
      });
    }
  }

  /* ---------- custom cursor ---------- */
  function initCursor() {
    if (!finePointer || !hasHover || reduceMotion) return;
    var dot = document.createElement("div");
    dot.className = "cursor-dot";
    dot.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div");
    ring.className = "cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    var label = document.createElement("span");
    label.className = "cursor-label";
    ring.appendChild(label);
    body.appendChild(dot);
    body.appendChild(ring);
    root.classList.add("has-cursor");

    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    var dx = x;
    var dy = y;
    var rx = x;
    var ry = y;
    var visible = false;
    var lastTarget = null;

    function labelFor(el) {
      if (!el || !el.closest) return null;
      var view = el.closest("[data-cursor-en], [data-cursor-id], [data-cursor]");
      if (view) {
        var lang = i18n.lang;
        return {
          type: "view",
          label: view.getAttribute("data-cursor-" + lang) || view.getAttribute("data-cursor") || "View"
        };
      }
      if (el.closest("a, button, [role='button'], summary, label, .chip")) return { type: "hover", label: "" };
      return null;
    }
    function updateHover(el) {
      var info = labelFor(el);
      if (info && info.type === "view") {
        ring.classList.add("is-view");
        ring.classList.remove("is-hover");
        if (label.textContent !== info.label) label.textContent = info.label;
      } else if (info) {
        ring.classList.add("is-hover");
        ring.classList.remove("is-view");
        label.textContent = "";
      } else {
        ring.classList.remove("is-hover", "is-view");
        label.textContent = "";
      }
    }
    refreshCursorLabel = function () {
      if (lastTarget) updateHover(lastTarget);
    };

    function show(flag) {
      visible = flag;
      dot.classList.toggle("is-active", flag);
      ring.classList.toggle("is-active", flag);
    }
    window.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        x = e.clientX;
        y = e.clientY;
        lastTarget = e.target;
        if (!visible) {
          dx = rx = x;
          dy = ry = y;
          show(true);
        }
        updateHover(e.target);
      },
      { passive: true }
    );
    window.addEventListener("pointerdown", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      ring.classList.add("is-down");
      dot.classList.add("is-down");
    });
    window.addEventListener("pointerup", function () {
      ring.classList.remove("is-down");
      dot.classList.remove("is-down");
    });
    document.addEventListener("pointerleave", function () {
      show(false);
    });
    document.addEventListener("pointerenter", function () {
      if (!visible) show(true);
    });

    (function loop() {
      dx += (x - dx) * 0.65;
      dy += (y - dy) * 0.65;
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      dot.style.transform = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0)";
      ring.style.transform = "translate3d(" + rx.toFixed(2) + "px," + ry.toFixed(2) + "px,0)";
      raf(loop);
    })();
  }
  initCursor();

  /* ---------- project card tilt (subtle) ---------- */
  function bindProjectTilt(scope) {
    if (!finePointer || reduceMotion) return;
    var rootScope = scope || document;
    if (!rootScope.querySelectorAll) return;
    Array.prototype.forEach.call(rootScope.querySelectorAll(".project"), function (card) {
      if (card._tiltBound) return;
      card._tiltBound = true;
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", (-py * 2).toFixed(2) + "deg");
        card.style.setProperty("--ry", (px * 2).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      });
    });
  }
  bindProjectTilt();

  /* Cards injected from projects.json call this once they are in the DOM. */
  window.PortfolioApp = { mount: mountScope };

  /* ---------- konami easter egg ---------- */
  var konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var konamiIndex = 0;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") return;
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[konamiIndex]) {
      konamiIndex += 1;
      if (konamiIndex === konami.length) {
        konamiIndex = 0;
        body.classList.add("konami");
        setTimeout(function () {
          body.classList.remove("konami");
        }, 3200);
      }
    } else {
      konamiIndex = key === konami[0] ? 1 : 0;
    }
  });

  /* ---------- reveal initial curtain ---------- */
  function hideCurtain() {
    if (curtain) curtain.classList.add("is-hidden");
    root.classList.remove("preload");
  }
  if (reduceMotion) {
    hideCurtain();
  } else {
    raf(function () {
      raf(hideCurtain);
    });
  }

  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    transitioning = false;
    hideCurtain();
    if (curtain) curtain.classList.add("is-hidden");
    body.classList.remove("lang-fade");
  });
})();
