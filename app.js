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
      if (it.entries.length) {
        var maxH = 0;
        for (var m = 0; m < it.entries.length; m++) {
          maxH = Math.max(maxH, it.entries[m].offsetHeight);
        }
        sec.style.setProperty("--pin-step-h", maxH + "px");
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
      if (it.entries.length) {
        it.offsets = it.entries.map(function (entry) {
          return entry.offsetTop;
        });
      } else {
        it.offsets = [];
      }
    }
    updatePinnedSections();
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
