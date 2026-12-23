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
    updatePinnedProjects();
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

  /* ---------- pinned projects showcase (vertical scroll drives horizontal cards) ---------- */
  var pinSection = document.querySelector("[data-projects-pin]");
  var pinStage = pinSection ? pinSection.querySelector(".projects-stage") : null;
  var pinViewport = pinSection ? pinSection.querySelector(".projects-viewport") : null;
  var pinTrack = pinSection ? pinSection.querySelector("[data-projects-grid]") : null;
  var pinBar = pinSection ? pinSection.querySelector("[data-projects-pin-bar]") : null;
  var pinIndex = pinSection ? pinSection.querySelector("[data-projects-pin-index]") : null;
  var pinTotal = pinSection ? pinSection.querySelector("[data-projects-pin-total]") : null;
  var pinTop = 68;
  var pinTravel = 0;
  var pinQuery = window.matchMedia
    ? window.matchMedia(
        "(min-width: 1024px) and (min-height: 600px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
      )
    : null;

  function pinEnabled() {
    if (!pinSection || !pinStage || !pinViewport || !pinTrack || reduceMotion) return false;
    if (!pinQuery || !pinQuery.matches) return false;
    return pinTrack.querySelectorAll(".project").length > 1;
  }

  function updatePinnedProjects() {
    if (!pinSection || !pinSection.classList.contains("is-pinned")) return;
    var rect = pinSection.getBoundingClientRect();
    var p = pinTravel > 0 ? (pinTop - rect.top) / pinTravel : 0;
    p = Math.max(0, Math.min(1, p));
    pinTrack.style.setProperty("--pin-x", (-p * pinTravel).toFixed(2) + "px");
    pinSection.style.setProperty("--pin-progress", p.toFixed(4));
    /* keep the growing heading rule tied to the pinned distance */
    pinSection.style.setProperty("--sp", p.toFixed(3));
    if (pinBar) pinBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (pinIndex) {
      var count = pinTrack.querySelectorAll(".project").length;
      var current = count > 1 ? Math.round(p * (count - 1)) + 1 : 1;
      var label = String(current).padStart(2, "0");
      if (pinIndex.textContent !== label) pinIndex.textContent = label;
    }
  }

  function refreshPinnedProjects() {
    if (!pinSection) return;
    var on = pinEnabled();
    pinSection.classList.toggle("is-pinned", on);
    if (!on) {
      pinTravel = 0;
      pinSection.style.removeProperty("height");
      pinSection.style.removeProperty("--pin-top");
      pinSection.style.removeProperty("--pin-progress");
      if (pinTrack) pinTrack.style.removeProperty("--pin-x");
      if (pinBar) pinBar.style.transform = "scaleX(0)";
      if (pinIndex) pinIndex.textContent = "01";
      return;
    }
    var siteHeader = document.querySelector(".site-header");
    pinTop = siteHeader && siteHeader.offsetHeight ? siteHeader.offsetHeight : 68;
    pinSection.style.setProperty("--pin-top", pinTop + "px");
    pinTrack.style.setProperty("--pin-x", "0px");
    /*
     * Travel is measured from the last card's real right edge, not from
     * pinTrack.scrollWidth: Firefox resolves width:max-content on this flex
     * track to the sum of the cards' max-content text widths (~3x wider than
     * the laid-out cards), which made the pin scroll far past the last card
     * and leave a blank stage.
     */
    var cards = pinTrack.querySelectorAll(".project");
    var lastCard = cards.length ? cards[cards.length - 1] : null;
    var padRight = 0;
    if (window.getComputedStyle) {
      padRight = parseFloat(window.getComputedStyle(pinTrack).paddingRight) || 0;
    }
    if (lastCard && pinViewport.getBoundingClientRect) {
      var lastRect = lastCard.getBoundingClientRect();
      var viewportRect = pinViewport.getBoundingClientRect();
      pinTravel = Math.max(
        0,
        lastRect.right - viewportRect.left + padRight - pinViewport.clientWidth
      );
    } else {
      pinTravel = Math.max(0, pinTrack.scrollWidth - pinViewport.clientWidth);
    }
    var count = cards.length;
    if (pinTotal) pinTotal.textContent = String(count).padStart(2, "0");
    var stageHeight = Math.max(0, window.innerHeight - pinTop);
    pinSection.style.height = stageHeight + pinTravel + "px";
    updatePinnedProjects();
  }

  if (pinTrack) {
    pinTrack.addEventListener("focusin", function (e) {
      if (!pinSection.classList.contains("is-pinned") || !pinTravel) return;
      var target = e.target;
      var card = target && target.closest ? target.closest(".project") : null;
      if (!card) return;
      var keyboard = false;
      try {
        keyboard = !!(target.matches && target.matches(":focus-visible"));
      } catch (err) {}
      if (!keyboard) return;
      var first = pinTrack.querySelector(".project");
      if (!first) return;
      var p = Math.max(0, Math.min(1, (card.offsetLeft - first.offsetLeft) / pinTravel));
      var targetY =
        pinSection.getBoundingClientRect().top + window.scrollY - pinTop + p * pinTravel;
      animateTo(targetY);
    });
  }
  if (!pinSection) {
    /* no pinned section on detail pages */
  } else if (pinQuery && pinQuery.addEventListener) {
    pinQuery.addEventListener("change", refreshPinnedProjects);
  }
  window.PortfolioProjectsPin = { refresh: refreshPinnedProjects };

  /* ---------- winding section paths (Skills / Experience / Projects) ---------- */
  var pathScenes = [];
  var PATH_MIDS_WIDE = [
    [0.94, 0.09], [0.87, 0.17], [0.73, 0.16], [0.59, 0.23], [0.44, 0.2],
    [0.3, 0.24], [0.16, 0.28], [0.07, 0.37], [0.1, 0.47], [0.23, 0.49],
    [0.37, 0.45], [0.51, 0.49], [0.65, 0.45], [0.79, 0.49], [0.91, 0.54],
    [0.95, 0.64], [0.88, 0.72], [0.75, 0.71], [0.61, 0.68], [0.47, 0.72],
    [0.33, 0.68], [0.19, 0.72], [0.08, 0.78], [0.07, 0.88], [0.18, 0.93],
    [0.33, 0.9], [0.47, 0.925], [0.64, 0.89], [0.82, 0.87], [0.91, 0.86],
    [0.932, 0.91]
  ];
  var PATH_MIDS_NARROW = [
    [0.86, 0.04], [0.7, 0.08], [0.44, 0.06], [0.22, 0.1], [0.12, 0.16],
    [0.28, 0.21], [0.55, 0.17], [0.78, 0.21], [0.88, 0.27], [0.7, 0.32],
    [0.44, 0.29], [0.2, 0.33], [0.12, 0.39], [0.3, 0.44], [0.56, 0.41],
    [0.79, 0.45], [0.88, 0.51], [0.7, 0.56], [0.44, 0.53], [0.2, 0.57],
    [0.12, 0.63], [0.3, 0.68], [0.56, 0.65], [0.79, 0.69], [0.88, 0.75],
    [0.7, 0.8], [0.44, 0.77], [0.2, 0.81], [0.12, 0.87], [0.3, 0.92],
    [0.58, 0.9], [0.78, 0.94]
  ];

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

  function fullWidthAnchors(w, h, edgeX, margin) {
    var wide = h <= w * 1.05 && w >= 760;
    var mids = wide ? PATH_MIDS_WIDE : PATH_MIDS_NARROW;
    var xMin = margin;
    var xMax = w - margin;
    if (xMax - xMin < w * 0.5) {
      var mid0 = w / 2;
      xMin = mid0 - w * 0.25;
      xMax = mid0 + w * 0.25;
    }
    var pts = [{ x: edgeX, y: 0 }];
    for (var i = 0; i < mids.length; i++) {
      pts.push({ x: xMin + mids[i][0] * (xMax - xMin), y: mids[i][1] * h });
    }
    pts.push({ x: edgeX, y: h });
    return pts;
  }

  /* Vertical winding route for the pinned Experience / Projects side columns.
     Segment count adapts to the number of round nodes so they keep a calm
     spacing instead of bunching up or drifting apart. */
  function columnAnchors(w, h, edgeX, radii, minSegs) {
    var n = radii.length;
    var maxHalf = 30;
    var i;
    for (i = 0; i < n; i++) maxHalf = Math.max(maxHalf, radii[i]);
    var minX = maxHalf + 8;
    var maxX = w - maxHalf - 8;
    if (maxX - minX < 64) {
      minX = Math.max(22, w * 0.14);
      maxX = Math.min(w - 22, w * 0.86);
    }
    var gap = 14;
    var need = radii[0] + 10 + radii[n - 1] + 10;
    for (i = 1; i < n; i++) need += radii[i - 1] + radii[i] + gap;
    var amp = Math.max(36, Math.min((maxX - minX) * 0.9, h * 0.34));
    /* Pick the fewest smooth S-waves whose route is at least ~1.28x the
       space the nodes themselves need, so neighbouring circles breathe. */
    var floorSegs = minSegs || 4;
    var segs = 18;
    for (var cand = 4; cand <= 18; cand += 2) {
      var est = Math.sqrt(h * h + Math.pow(cand * amp, 2));
      if (est >= need * 1.3) {
        segs = cand;
        break;
      }
    }
    if (segs < floorSegs) segs = floorSegs;
    if (segs > 18) segs = 18;
    var center = (minX + maxX) / 2;
    var lo = Math.max(minX, center - amp / 2);
    var hi = Math.min(maxX, center + amp / 2);
    var lowJit = [0, 0.12, 0.04, 0.18, 0.08, 0.02, 0.15, 0.06, 0.1, 0.03, 0.16, 0.07, 0.01, 0.13, 0.05, 0.11];
    var highJit = [0, 0.08, 0.03, 0.15, 0.06, 0.01, 0.12, 0.05, 0.09, 0.02, 0.14, 0.04, 0.11, 0.07, 0, 0.13];
    var yJit = [0.92, 1.08, 0.96, 1.04, 0.9, 1.1, 0.95, 1.06, 0.93, 1.07, 0.97, 1.03, 0.91, 1.09, 0.98, 1.02];
    var step = h / segs;
    var pts = [{ x: edgeX, y: 0 }];
    for (var s = 1; s < segs; s++) {
      var low = s % 2 === 1;
      var j = low ? lowJit[(s - 1) % lowJit.length] : highJit[(s - 1) % highJit.length];
      var x = low ? lo + (hi - lo) * j : hi - (hi - lo) * j;
      var y = (s + (yJit[(s - 1) % yJit.length] - 1) * 0.4) * step;
      pts.push({ x: x, y: y });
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

  /* Like the Catmull-Rom curve above, but every control point shares the
     anchors' x so the column route never overshoots past the side gutters. */
  function smoothColumnD(pts) {
    if (pts.length < 2) return "";
    var d = "M" + pts[0].x.toFixed(2) + " " + pts[0].y.toFixed(2);
    var k = 0.26;
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var c1x = p1.x;
      var c1y = p1.y + (p2.y - p0.y) * k;
      var c2x = p2.x;
      var c2y = p2.y - (p3.y - p1.y) * k;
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
     (edge insets, chord walking, node placement) works on that array. */
  function curveSegments(pts, column) {
    var segs = [];
    var k = 0.26;
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      if (column) {
        segs.push([
          p1,
          { x: p1.x, y: p1.y + (p2.y - p0.y) * k },
          { x: p2.x, y: p2.y - (p3.y - p1.y) * k },
          p2
        ]);
      } else {
        segs.push([
          p1,
          { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
          { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
          p2
        ]);
      }
    }
    return segs;
  }

  function sampleCurve(pts, column, step) {
    var segs = curveSegments(pts, column);
    var fineX = [];
    var fineY = [];
    var sub = 36;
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

  /* Even arc-length spacing is not enough on the bends of a winding column:
     circles on either side of a bend end up closer than their radii allow.
     First walk the route with the minimum chord between neighbours, then
     binary-search how much extra chord every step can claim before the last
     circle would pass the end joint. Scaling the finished positions would
     undo the clearance, so each trial re-walks the whole column. */
  function chordWalk(samples, radii, startIdx, gap, extra) {
    var xs = samples.xs;
    var ys = samples.ys;
    var last = xs.length - 1;
    var idx = Math.max(0, Math.min(last, startIdx));
    var pos = [idx];
    var prevX = xs[idx];
    var prevY = ys[idx];
    for (var i = 1; i < radii.length; i++) {
      var need = radii[i - 1] + radii[i] + gap + extra;
      var need2 = need * need;
      var j = idx;
      while (j < last) {
        j++;
        var dx = xs[j] - prevX;
        var dy = ys[j] - prevY;
        if (dx * dx + dy * dy >= need2) break;
      }
      idx = j;
      prevX = xs[j];
      prevY = ys[j];
      pos.push(j);
    }
    return pos;
  }

  function indicesToArcs(samples, indices) {
    var last = samples.xs.length - 1;
    return indices.map(function (idx) {
      return idx >= last ? samples.len : idx * samples.step;
    });
  }

  function chordSpacing(samples, radii, startIdx, endIdx, gap) {
    var n = radii.length;
    if (endIdx <= startIdx) return { positions: null, fits: false };
    var base = chordWalk(samples, radii, startIdx, gap, 0);
    if (base[n - 1] > endIdx) return { positions: indicesToArcs(samples, base), fits: false };
    var lo = 0;
    var hi = Math.max(16, ((endIdx - base[n - 1]) * samples.step / Math.max(1, n - 1)) * 1.5);
    var guard = 0;
    while (guard < 12) {
      var mid = (lo + hi) / 2;
      var trial = chordWalk(samples, radii, startIdx, gap, mid);
      if (trial[n - 1] <= endIdx) {
        lo = mid;
        base = trial;
      } else {
        hi = mid;
      }
      guard++;
    }
    return { positions: indicesToArcs(samples, base), fits: true };
  }

  /* Walk the first/last node inward from the joints until its box sits
     fully inside the scene; curved ends can still poke past otherwise. */
  function pathInsets(samples, w, h, hw0, hh0, hw1, hh1, r0, r1, column) {
    var xs = samples.xs;
    var ys = samples.ys;
    var step = samples.step;
    var last = xs.length - 1;
    var edgePad = column ? Math.max(16, h * 0.065) : 8;
    var cap = Math.max(1, Math.floor(last * 0.45));
    var startIdx = Math.min(last, Math.ceil((r0 + edgePad) / step));
    var guard = 0;
    while (guard < 400 && startIdx < cap) {
      var sx = xs[startIdx];
      var sy = ys[startIdx];
      if (sx >= hw0 + 6 && sx <= w - hw0 - 6 && sy >= hh0 + 6 && sy <= h - hh0 - 6) break;
      startIdx++;
      guard++;
    }
    if (startIdx > cap) startIdx = cap;
    var back = Math.min(last, Math.ceil((r1 + edgePad) / step));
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
      /* The label is already 100% of the circle's content box, so any
         scrollWidth beyond its own clientWidth is an unbreakable word that
         would spill out; shrink the font just enough to pull it back in. */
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
    pathScenes = Array.prototype.slice.call(document.querySelectorAll("[data-path-scene]"));
    for (var s = 0; s < pathScenes.length; s++) {
      var scene = pathScenes[s];
      if (!scene || !scene.isConnected) continue;
      scene.setAttribute("data-path-ready", "false");
      var rect = scene.getBoundingClientRect ? scene.getBoundingClientRect() : null;
      var w = scene.clientWidth || (rect ? rect.width : 0);
      var h = scene.clientHeight || (rect ? rect.height : 0);
      if (!w || !h) continue;
      var key = scene.getAttribute("data-path-key") || "skills";
      var items = Array.prototype.slice.call(scene.querySelectorAll("[data-path-item]"));
      if (!items.length) continue;
      var svg = scene.querySelector(".path-svg");
      var lines = scene.querySelectorAll("[data-path-line]");
      if (!lines.length) continue;
      /* Endpoints sit on the outer right edge of the stage, so pinned
         sections hand off the route at the same x and gradient color. */
      var stage = scene.offsetParent || scene.parentElement || scene;
      var stageWidth = stage.clientWidth || w;
      var edgeX = w - pathEdgeOffset(stageWidth);
      if (edgeX < 24) edgeX = Math.max(12, w - Math.min(w * 0.2, 40));
      fitPathNodes(items);
      var maxHalfW = 0;
      var halfWs = [];
      var halfHs = [];
      var radii = items.map(function (el) {
        var rr = el.getBoundingClientRect ? el.getBoundingClientRect() : { width: 0, height: 0 };
        var iw = el.offsetWidth || rr.width || 52;
        var ih = el.offsetHeight || rr.height || 52;
        halfWs.push(iw / 2);
        halfHs.push(ih / 2);
        if (iw / 2 > maxHalfW) maxHalfW = iw / 2;
        return Math.max(iw, ih) / 2;
      });
      var n = items.length;
      var column = key !== "skills" && pathScenePinned(scene);
      var pts = null;
      var positions = null;
      var samples = null;
      var i;
      if (column) {
        /* Every extra wave lengthens the column; if the circles cannot fit
           with their minimum chord gap, add a wave and lay the route again. */
        var minSegs = 4;
        for (var attempt = 0; attempt < 8; attempt++) {
          var cpts = columnAnchors(w, h, edgeX, radii, minSegs);
          if (cpts.length < 2) break;
          var cs = sampleCurve(cpts, true, 4);
          if (!cs.len) break;
          var ci = pathInsets(cs, w, h, halfWs[0], halfHs[0], halfWs[n - 1], halfHs[n - 1], radii[0], radii[n - 1], true);
          var fit = chordSpacing(cs, radii, ci.startIdx, ci.endIdx, 12);
          if (!fit.positions) break;
          pts = cpts;
          samples = cs;
          positions = fit.positions;
          if (fit.fits) break;
          minSegs += 2;
          if (minSegs > 18) break;
        }
      } else {
        pts = fullWidthAnchors(w, h, edgeX, Math.ceil(maxHalfW) + 12);
        if (pts.length < 2) continue;
        samples = sampleCurve(pts, false, 4);
        if (!samples.len) continue;
        var ins = pathInsets(samples, w, h, halfWs[0], halfHs[0], halfWs[n - 1], halfHs[n - 1], radii[0], radii[n - 1], false);
        var step = samples.step;
        var last = samples.xs.length - 1;
        var startArc = ins.startIdx >= last ? samples.len : ins.startIdx * step;
        var endArc = ins.endIdx >= last ? samples.len : ins.endIdx * step;
        var gap = 10;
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
        positions = [startArc];
        for (var q = 1; q < n; q++) {
          positions.push(positions[q - 1] + (weights[q - 1] / totalWeight) * avail);
        }
      }
      if (!pts || !samples || !positions) continue;
      if (svg) {
        svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        svg.setAttribute("preserveAspectRatio", "none");
      }
      var d = column ? smoothColumnD(pts) : smoothPathD(pts);
      for (var l = 0; l < lines.length; l++) lines[l].setAttribute("d", d);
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
      for (i = 0; i < n; i++) {
        var pt = sampleAt(samples, positions[i]);
        items[i].style.left = pt.x.toFixed(1) + "px";
        items[i].style.top = pt.y.toFixed(1) + "px";
      }
      scene.setAttribute("data-path-ready", "true");
    }
  }
  window.PortfolioPaths = { refresh: refreshPathScenes };

  /* ---------- pinned story sections (scroll progress drives inner motion) ---------- */
  var pinItems = [];
  Array.prototype.forEach.call(document.querySelectorAll("[data-pin-section]"), function (sec) {
    var stage = sec.querySelector(".pin-stage");
    var inner = stage ? stage.querySelector(".container") : null;
    if (!stage || !inner) return;
    var entries = sec.hasAttribute("data-pin-steps")
      ? Array.prototype.slice.call(inner.querySelectorAll(".timeline-track .entry"))
      : [];
    pinItems.push({
      sec: sec,
      stage: stage,
      inner: inner,
      entries: entries,
      offsets: [],
      travel: 0,
      stepBar: inner.querySelector("[data-pin-step-bar]"),
      stepIndex: inner.querySelector("[data-pin-step-index]"),
      stepTotal: inner.querySelector("[data-pin-step-total]")
    });
  });

  function disablePinnedSection(it) {
    it.travel = 0;
    it.offsets = [];
    it.sec.classList.remove("is-pinned");
    it.sec.style.removeProperty("height");
    it.sec.style.removeProperty("--pin-top");
    it.sec.style.removeProperty("--pin-p");
    it.sec.style.removeProperty("--pin-step-h");
    it.sec.style.removeProperty("--pin-step-y");
    if (it.stepBar) it.stepBar.style.transform = "scaleX(0)";
    if (it.stepIndex) it.stepIndex.textContent = "01";
  }

  function pinStepPosition(p, count) {
    if (count <= 1) return 0;
    var transitions = count - 1;
    var holdStart = 0.05;
    var holdBetween = 0.08;
    var holdEnd = 0.04;
    var usable = 1 - holdStart - holdEnd - holdBetween * (count - 2);
    if (usable <= 0) usable = 1;
    var trans = usable / transitions;
    var t = Math.max(0, Math.min(1, p));
    if (t <= holdStart) return 0;
    t -= holdStart;
    for (var i = 0; i < transitions; i++) {
      if (t <= trans) {
        var f = trans > 0 ? Math.max(0, Math.min(1, t / trans)) : 1;
        f = f * f * (3 - 2 * f);
        return i + f;
      }
      t -= trans;
      if (i < transitions - 1) {
        if (t <= holdBetween) return i + 1;
        t -= holdBetween;
      } else {
        return transitions;
      }
    }
    return transitions;
  }

  function refreshPinnedSections() {
    if (!pinItems.length) return;
    var siteHeader = document.querySelector(".site-header");
    pinTop = siteHeader && siteHeader.offsetHeight ? siteHeader.offsetHeight : pinTop;
    var allow = !!(pinQuery && pinQuery.matches) && !reduceMotion;
    var vh = window.innerHeight || 1;
    var stageHeight = Math.max(0, vh - pinTop);
    /* matches the stage's clamp(1rem, 2.4vh, 1.9rem) vertical padding */
    var pad = Math.min(Math.max(vh * 0.024, 16), 30.4) * 2;
    var i;
    for (i = 0; i < pinItems.length; i++) {
      var it = pinItems[i];
      var sec = it.sec;
      if (it.stepTotal) it.stepTotal.textContent = String(it.entries.length).padStart(2, "0");
      /* reset pinned layout so natural content heights can be re-measured */
      sec.classList.remove("is-pinned");
      sec.style.removeProperty("height");
      sec.style.removeProperty("--pin-step-h");
      if (!allow) {
        disablePinnedSection(it);
        continue;
      }
      sec.style.setProperty("--pin-top", pinTop + "px");
      sec.classList.add("is-pinned");
      /* Measure the role cards after pinning so their heights reflect the
         pinned column width (the path scene takes the right 40% of the stage). */
      if (it.entries.length) {
        var maxH = 0;
        for (var m = 0; m < it.entries.length; m++) {
          maxH = Math.max(maxH, it.entries[m].offsetHeight);
        }
        sec.style.setProperty("--pin-step-h", maxH + "px");
      }
      if (it.inner.offsetHeight + pad + 8 > stageHeight) {
        disablePinnedSection(it);
        continue;
      }
      var factor = parseFloat(sec.getAttribute("data-pin-travel") || "0.5");
      if (!isFinite(factor) || factor <= 0) factor = 0.5;
      it.travel = Math.max(180, Math.round(vh * factor));
      sec.style.height = stageHeight + it.travel + "px";
      if (it.entries.length) {
        it.offsets = it.entries.map(function (entry) {
          return entry.offsetTop;
        });
      } else {
        it.offsets = [];
      }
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
      var state = { it: it, p: p };
      if (it.entries.length > 1) {
        var s = pinStepPosition(p, it.entries.length);
        var lo = Math.floor(s);
        if (lo > it.entries.length - 1) lo = it.entries.length - 1;
        var hi = Math.min(lo + 1, it.entries.length - 1);
        var frac = s - lo;
        state.y = (it.offsets[lo] || 0) * (1 - frac) + (it.offsets[hi] || 0) * frac;
        state.active = Math.max(0, Math.min(it.entries.length - 1, Math.round(s)));
      }
      states.push(state);
    }
    for (k = 0; k < states.length; k++) {
      var st = states[k];
      st.it.sec.style.setProperty("--pin-p", st.p.toFixed(4));
      st.it.sec.style.setProperty("--sp", st.p.toFixed(3));
      if (st.y !== undefined) {
        st.it.sec.style.setProperty("--pin-step-y", st.y.toFixed(2) + "px");
        if (st.it.stepBar) st.it.stepBar.style.transform = "scaleX(" + st.p.toFixed(4) + ")";
        if (st.it.stepIndex) {
          var label = String(st.active + 1).padStart(2, "0");
          if (st.it.stepIndex.textContent !== label) st.it.stepIndex.textContent = label;
        }
      }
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
    refreshPinnedProjects();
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
    refreshPinnedProjects();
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
