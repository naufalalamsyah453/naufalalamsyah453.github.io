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
  var reduceMotion = (window.parent !== window && ["edit", "layout"].includes(new URLSearchParams(location.search).get("gitara-mode"))) || mq("(prefers-reduced-motion: reduce)");
  var finePointer = mq("(pointer: fine)");
  var hasHover = mq("(hover: hover)");

  /* ---------- shared project data (data/projects.json) ---------- */
  var projectsPromise = null;
  window.PortfolioData = {
    projects: [],
    load: function () {
      if (projectsPromise) return projectsPromise;
      projectsPromise = fetch("data/projects.json?t=" + Date.now())
        .then(function (response) {
          if (response.ok) return response.json();
          /* legacy fallback for older deployments */
          return fetch("projects.json?t=" + Date.now()).then(function (legacy) {
            if (!legacy.ok) throw new Error("data/projects.json: HTTP " + response.status);
            return legacy.json();
          });
        })
        .then(function (json) {
          var list = Array.isArray(json) ? json : json && Array.isArray(json.projects) ? json.projects : [];
          window.PortfolioData.projects = list;
          return list;
        });
      return projectsPromise;
    }
  };

  /* ---------- contact endpoints (updated by data/profile.json hydration) ---------- */
  var contactConfig = {
    email: "naufalalamsyah453@gmail.com",
    whatsappUrl: "https://wa.me/628138187989"
  };
  window.PortfolioContactConfig = window.PortfolioContactConfig || contactConfig;
  function getContactConfig() {
    var live = window.PortfolioContactConfig || {};
    return {
      email: live.email || "naufalalamsyah453@gmail.com",
      whatsappUrl: live.whatsappUrl || "https://wa.me/628138187989"
    };
  }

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
    if (deck && deck.active) return;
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
      /* touch screens get a slightly stronger drift so the layer motion reads clearly */
      if (!finePointer && !el.classList.contains("section-ghost")) shift *= 1.35;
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
    ? window.matchMedia("(prefers-reduced-motion: no-preference)")
    : null;

  function pinEnabled() {
    if (!pinSection || !pinStage || !pinViewport || !pinTrack || reduceMotion) return false;
    if (!pinQuery || !pinQuery.matches) return false;
    return pinTrack.querySelectorAll(".project").length > 1;
  }

  function updatePinnedProjects() {
    if (deck && deck.active) return;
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
    if (deck && deck.active) {
      deckMeasure();
      return;
    }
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
      if (deck && deck.active) {
        deckFocusProject(card, first);
        return;
      }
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
    /* hydration may replace .timeline-track entries; always re-read them */
    for (var r = 0; r < pinItems.length; r++) {
      var pinItem = pinItems[r];
      if (pinItem.sec.hasAttribute("data-pin-steps")) {
        pinItem.entries = Array.prototype.slice.call(
          pinItem.inner.querySelectorAll(".timeline-track .entry")
        );
      }
    }
    if (deck && deck.active) {
      deckMeasure();
      return;
    }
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
    if (deck && deck.active) return;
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
  var battery = document.querySelector(".scroll-battery");
  var batteryFill = battery ? battery.querySelector(".battery-fill") : null;
  var batteryPct = battery ? battery.querySelector(".battery-pct") : null;
  var header = document.querySelector(".site-header");
  var toTop = document.querySelector(".to-top");
  var paintPageBar = function () {};

  /* ---------- contact popup (collaboration invitation) ---------- */
  var contactModal = document.querySelector(".contact-modal");
  var contactClose = contactModal ? contactModal.querySelector(".contact-close") : null;
  var paperPeek = document.querySelector(".paper-peek");
  var paperSvg = paperPeek ? paperPeek.querySelector(".paper-peek-svg") : null;
  var paperBlob = paperSvg ? paperSvg.querySelector("#paper-blob") : null;
  var paperFold = paperSvg ? paperSvg.querySelector("#paper-fold") : null;
  var paperDots = paperSvg ? paperSvg.querySelector("#paper-dots") : null;
  var paperLabel = paperPeek ? paperPeek.querySelector(".paper-peek-label") : null;
  var paperP = 0;
  var paperPv = 0;
  var paperTarget = 0;
  var paperX = 0;
  var paperXv = 0;
  var paperXTarget = 0;
  var paperRaf = 0;
  var contactLastFocus = null;
  var invitePull = 0;
  var invitePullTimer = null;
  function paintInvitePull() {
    root.style.setProperty("--peek-pull", invitePull.toFixed(3));
    root.classList.add("is-pulling");
    paperTarget = invitePull;
    kickPaper();
    if (invitePullTimer) clearTimeout(invitePullTimer);
    /* pause after the last scroll push before springing back to 95% */
    invitePullTimer = window.setTimeout(function () {
      invitePullTimer = null;
      root.classList.remove("is-pulling");
      if (!contactIsOpen()) resetInvitePull();
    }, 250);
    onScroll();
  }
  function resetInvitePull() {
    if (invitePullTimer) {
      clearTimeout(invitePullTimer);
      invitePullTimer = null;
    }
    invitePull = 0;
    root.classList.remove("is-pulling");
    root.style.setProperty("--peek-pull", "0");
    paperTarget = 0;
    kickPaper();
    onScroll();
  }
  /* paper sheet shape: same curve as the standalone pull demo, driven by
     the scroll pull value (0 = rest peek, 1 = full-page sheet) */
  function drawPaper() {
    if (!paperSvg || !paperBlob) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    paperSvg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var p = Math.max(0, Math.min(1, paperP));
    var k = p * p * (3 - 2 * p);
    var c = w / 2 + paperX * (1 - k);
    var base = h + 30;
    var tip = h - 105 - p * h * 0.92 * 1.35 - 100 * k;
    var b = 110 + (w * 0.75 - 110) * k;
    var q = Math.max(0, Math.min(1, (p - 0.78) / 0.22));
    var m = q * q * (3 - 2 * q);
    var B = b + (w * 2 - b) * m;
    var T = tip - h * 2.8 * m;
    var L = c - B;
    var R = c + B;
    var d;
    if (p >= 0.999) {
      d = "M -50 -80 H " + (w + 50) + " V " + base + " H -50 Z";
    } else {
      d =
        "M " + L + " " + base +
        " C " + (c - B * 0.65) + " " + (base - (base - T) * 0.24) +
        " " + (c - 12) + " " + (T + 22) + " " + c + " " + T +
        " C " + (c + 12) + " " + (T + 22) +
        " " + (c + B * 0.65) + " " + (base - (base - T) * 0.24) +
        " " + R + " " + base + " Z";
    }
    paperBlob.setAttribute("d", d);
    if (paperDots) {
      paperDots.setAttribute("d", d);
      paperDots.style.opacity = m.toFixed(3);
    }
    if (paperFold) {
      paperFold.setAttribute(
        "d",
        "M " + c + " " + T +
          " Q " + (c + 12 + paperX * 0.15) + " " + (T + (base - T) * 0.45) +
          " " + (c + B * 0.38) + " " + base +
          " L " + (c + B * 0.65) + " " + base +
          " Q " + (c + 24) + " " + (T + (base - T) * 0.4) + " " + c + " " + T + " Z"
      );
      paperFold.style.opacity = (Math.max(0, Math.sin(Math.PI * p)) * 0.45 * (1 - m)).toFixed(3);
    }
    paperBlob.style.filter = "drop-shadow(0 -5px " + (12 * (1 - k)).toFixed(1) + "px rgba(0,0,0,0.31))";
    if (paperLabel) paperLabel.style.opacity = Math.max(0, 1 - p * 6).toFixed(2);
  }
  function paperTick() {
    paperRaf = 0;
    if (reduceMotion) {
      paperP = paperTarget;
      paperX = paperXTarget;
      drawPaper();
      return;
    }
    paperPv = (paperPv + (paperTarget - paperP) * 0.065) * 0.72;
    paperP += paperPv;
    paperXv = (paperXv + (paperXTarget - paperX) * 0.09) * 0.76;
    paperX += paperXv;
    drawPaper();
    var settledP = Math.abs(paperTarget - paperP) < 0.0008 && Math.abs(paperPv) < 0.0008;
    var settledX = Math.abs(paperXTarget - paperX) < 0.01 && Math.abs(paperXv) < 0.01;
    if (!settledP || !settledX) {
      paperRaf = raf(paperTick);
    } else {
      paperP = paperTarget;
      paperX = paperXTarget;
      paperPv = 0;
      paperXv = 0;
      drawPaper();
    }
  }
  function kickPaper() {
    if (!paperSvg) return;
    if (reduceMotion) {
      paperTick();
      return;
    }
    if (!paperRaf) paperRaf = raf(paperTick);
  }
  function contactIsOpen() {
    return !!(contactModal && contactModal.classList.contains("is-open"));
  }
  function atPageEnd() {
    var max = maxScroll();
    if (max <= 0) return false;
    return window.scrollY >= max - 2 || scroller.target >= max - 2;
  }
  function openContact() {
    if (!contactModal || contactIsOpen()) return;
    contactLastFocus = document.activeElement;
    if (invitePullTimer) {
      clearTimeout(invitePullTimer);
      invitePullTimer = null;
    }
    invitePull = 0;
    root.classList.remove("is-pulling");
    root.style.setProperty("--peek-pull", "0");
    /* the paper sheet itself expands to become the green contact page */
    paperTarget = 1;
    if (paperP < 0.999) paperPv = Math.max(paperPv, 0.11);
    kickPaper();
    contactModal.classList.add("is-open");
    contactModal.setAttribute("aria-hidden", "false");
    root.classList.remove("peek-on");
    root.classList.add("contact-open");
    if (contactClose) {
      try {
        contactClose.focus({ preventScroll: true });
      } catch (err) {
        contactClose.focus();
      }
    }
    onScroll();
  }
  function closeContact() {
    if (!contactModal || !contactIsOpen()) return;
    contactModal.classList.remove("is-open");
    contactModal.setAttribute("aria-hidden", "true");
    root.classList.remove("contact-open");
    /* the same paper sheet springs back down to the peek */
    paperTarget = 0;
    paperPv = Math.min(paperPv, -0.1);
    kickPaper();
    if (contactLastFocus && contactLastFocus.focus) {
      try {
        contactLastFocus.focus({ preventScroll: true });
      } catch (err) {
        contactLastFocus.focus();
      }
    }
    contactLastFocus = null;
    onScroll();
  }
  if (contactModal) {
    contactModal.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-contact-close]")) {
        e.preventDefault();
        closeContact();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && contactIsOpen()) closeContact();
    });
    /* full-page drifting particles behind the invite sheet */
    var particleHost = contactModal.querySelector(".contact-particles");
    if (particleHost) {
      for (var pi = 0; pi < 44; pi++) {
        var dot = document.createElement("span");
        var size = 4 + Math.random() * 11;
        dot.style.left = (Math.random() * 100).toFixed(2) + "%";
        dot.style.width = size.toFixed(1) + "px";
        dot.style.height = size.toFixed(1) + "px";
        dot.style.animationDuration = (7 + Math.random() * 10).toFixed(2) + "s";
        dot.style.animationDelay = (-Math.random() * 16).toFixed(2) + "s";
        dot.style.setProperty("--drift", ((Math.random() * 2 - 1) * 70).toFixed(0) + "px");
        dot.style.setProperty("--p-op", (0.25 + Math.random() * 0.5).toFixed(2));
        if (pi % 4 === 0) dot.className = "is-accent";
        else if (pi % 3 === 0) dot.className = "is-square";
        particleHost.appendChild(dot);
      }
    }
  }
  /* contact form: auto-send to email through FormSubmit (with a mailto
     fallback), or open WhatsApp with the composed message */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    var contactStatus = contactForm.querySelector(".contact-status");
    var contactSubmit = contactForm.querySelector(".contact-submit");
    var setContactStatus = function (msg, kind) {
      if (!contactStatus) return;
      contactStatus.textContent = msg || "";
      contactStatus.classList.toggle("is-ok", kind === "ok");
      contactStatus.classList.toggle("is-error", kind === "error");
    };
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var isId = root.lang === "id";
      var fd = new FormData(contactForm);
      var name = String(fd.get("name") || "").trim();
      var email = String(fd.get("email") || "").trim();
      var message = String(fd.get("message") || "").trim();
      var channel = String(fd.get("channel") || "email");
      if (!name || !email || !message) {
        setContactStatus(isId ? "Lengkapi nama, email, dan pesan." : "Please fill in your name, email and message.", "error");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setContactStatus(isId ? "Format email belum benar." : "Please enter a valid email address.", "error");
        return;
      }
      var contactCfg = getContactConfig();
      var subject = (isId ? "Kolaborasi dari " : "Collaboration from ") + name;
      var text = message + "\n\n\u2014 " + name + " (" + email + ")";
      if (channel === "whatsapp") {
        /* anchor click opens a new tab/app more reliably than window.open */
        var waSep = contactCfg.whatsappUrl.indexOf("?") === -1 ? "?text=" : "&text=";
        var waUrl = contactCfg.whatsappUrl + waSep + encodeURIComponent(text);
        var waLink = document.createElement("a");
        waLink.href = waUrl;
        waLink.target = "_blank";
        waLink.rel = "noopener";
        waLink.style.display = "none";
        document.body.appendChild(waLink);
        waLink.click();
        document.body.removeChild(waLink);
        if (contactSubmit) contactSubmit.disabled = false;
        setContactStatus(isId ? "Membuka WhatsApp..." : "Opening WhatsApp...", "ok");
        return;
      }
      setContactStatus(isId ? "Mengirim..." : "Sending...", "");
      if (contactSubmit) contactSubmit.disabled = true;
      /* never leave the form stuck on "Sending..." if FormSubmit is slow
         or blocked: abort after 12 seconds and fall back to mailto */
      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var sendTimer = controller
        ? window.setTimeout(function () {
            controller.abort();
          }, 12000)
        : null;
      var finishSend = function () {
        if (sendTimer) window.clearTimeout(sendTimer);
        if (contactSubmit) contactSubmit.disabled = false;
      };
      fetch("https://formsubmit.co/ajax/" + contactCfg.email, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: name,
          email: email,
          message: message,
          _subject: subject,
          _template: "table",
          _captcha: "false"
        }),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function () {
          finishSend();
          setContactStatus(isId ? "Pesan terkirim. Terima kasih!" : "Message sent. Thank you!", "ok");
          contactForm.reset();
        })
        .catch(function () {
          finishSend();
          setContactStatus(
            isId ? "Gagal mengirim otomatis. Membuka aplikasi email..." : "Auto-send failed. Opening your mail app...",
            "error"
          );
          window.location.href =
            "mailto:" + contactCfg.email + "?subject=" +
            encodeURIComponent(subject) +
            "&body=" +
            encodeURIComponent(text);
        });
    });
  }
  if (paperPeek) {
    paperPeek.addEventListener("click", function () {
      openContact();
    });
  }

  function onScroll() {
    if (deck && deck.active) deckUpdate();
    else parallaxTick();
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var raw = max > 0 ? (window.scrollY / max) * 100 : 0;
    raw = Math.min(100, Math.max(0, raw));
    /* The normal page ends at Education = 95%. The invite adds the last 5%. */
    var pct = raw;
    if (contactModal) {
      /* 95% at the page end; pulling the paper tip adds the last 5% */
      pct = contactIsOpen() ? 100 : Math.min(100, raw * 0.95 + invitePull * 5);
      root.classList.toggle("peek-on", raw >= 99.2 && !contactIsOpen());
    }
    if (batteryFill) {
      batteryFill.style.width = pct.toFixed(1) + "%";
      /* battery colour runs red (0%) → green (100%) */
      var hue = Math.round(4 + (pct / 100) * 128);
      var light = root.dataset.theme === "dark" ? "54%" : "44%";
      batteryFill.style.backgroundColor = "hsl(" + hue + " 72% " + light + ")";
    }
    if (batteryPct) {
      var label = Math.round(pct) + "%";
      if (batteryPct.textContent !== label) batteryPct.textContent = label;
    }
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
      var lang = i18n.lang === "id" ? "id" : "en";
      var other = lang === "id" ? "en" : "id";
      var primary = obj[lang];
      if (primary !== undefined && primary !== null && String(primary).trim() !== "") return primary;
      var fallback = obj[other];
      if (fallback !== undefined && fallback !== null && String(fallback).trim() !== "") return fallback;
      if (primary !== undefined && primary !== null) return primary;
      return obj.en !== undefined && obj.en !== null ? obj.en : "";
    },
    on: function (fn) {
      if (typeof fn === "function") i18n.listeners.push(fn);
    },
    refreshTypewriter: function () {
      startTypewriter();
    }
  };

  function applyLang(lang, initial) {
    var restored = false;
    lang = lang === "id" ? "id" : "en";
    root.lang = lang;
    /* hydration can add or replace bilingual nodes after startup */
    langNodes = Array.prototype.slice.call(document.querySelectorAll("[data-id]"));
    langNodes.forEach(function (el) {
      var en = el.dataset.en;
      var id = el.dataset.id;
      if (lang === "id") {
        if (en === undefined) {
          en = el.innerHTML;
          el.dataset.en = en;
        }
        var idValue = id !== undefined && String(id).trim() !== "" ? id : en;
        el.innerHTML = idValue === undefined ? "" : idValue;
      } else if (en !== undefined) {
        var enValue = String(en).trim() !== "" ? en : (id !== undefined ? id : "");
        el.innerHTML = enValue;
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
        /* invite sheet: forcing scroll past the paper edge opens it; scrolling
           up closes it and lets the page scroll back normally */
        if (contactModal) {
          if (contactIsOpen()) {
            e.preventDefault();
            /* let the paper fall back down before normal scrolling resumes */
            if (e.deltaY < 0) closeContact();
            return;
          } else if (atPageEnd()) {
            if (e.deltaY > 0) {
              /* past 95% the paper tip pulls up heavily; letting go springs
                 it back, pulling all the way opens the invite sheet */
              e.preventDefault();
              invitePull = Math.min(1, invitePull + e.deltaY * 0.00065);
              paintInvitePull();
              if (invitePull >= 1) {
                resetInvitePull();
                openContact();
              }
              return;
            } else if (invitePull > 0) {
              /* first scroll up cancels the pull, then normal scroll resumes */
              resetInvitePull();
            }
          }
        }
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
  /* touch drags can delay scroll events on mobile browsers; tick the parallax
     layers on the next frame so they still move under the finger */
  var touchFrame = 0;
  function queueTouchTick() {
    if (touchFrame) return;
    touchFrame = raf(function () {
      touchFrame = 0;
      if (deck && deck.active) return;
      parallaxTick();
    });
  }
  if (!reduceMotion) {
    window.addEventListener("touchstart", queueTouchTick, { passive: true });
    window.addEventListener("touchmove", queueTouchTick, { passive: true });
  }
  /* touch invite gesture: swipe up at the paper edge opens the sheet, swipe
     down closes it again */
  var contactTouchY = null;
  if (contactModal && !reduceMotion) {
    window.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches && e.touches.length === 1) contactTouchY = e.touches[0].clientY;
      },
      { passive: true }
    );
    window.addEventListener(
      "touchmove",
      function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        var y = e.touches[0].clientY;
        if (contactTouchY === null) {
          contactTouchY = y;
          return;
        }
        var dy = y - contactTouchY;
        if (contactIsOpen()) {
          var card = e.target && e.target.closest ? e.target.closest(".contact-card") : null;
          if (card && card.scrollTop > 0) return;
          if (dy > 36) {
            closeContact();
            contactTouchY = y;
          }
        } else if (atPageEnd()) {
          if (dy < -12) {
            /* pull the paper tip up; 230px of drag reaches the invite */
            invitePull = Math.max(0, Math.min(1, (-dy - 12) / 230));
            paintInvitePull();
            if (invitePull >= 1) {
              resetInvitePull();
              openContact();
              contactTouchY = y;
            }
          } else if (dy > 10 && invitePull > 0) {
            resetInvitePull();
          }
        }
      },
      { passive: true }
    );
    window.addEventListener(
      "touchend",
      function () {
        contactTouchY = null;
        if (!contactIsOpen()) resetInvitePull();
      },
      { passive: true }
    );
  }
  window.addEventListener("resize", function () {
    refreshPinnedProjects();
    refreshPinnedSections();
    if (!scroller.running) scroller.target = Math.min(scroller.target, maxScroll());
    if (paperSvg && !paperRaf) drawPaper();
    onScroll();
  });
  drawPaper();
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

  /* ---------- deck mode: one fixed screen per section ----------
     Wide, fine-pointer screens keep a single full-viewport stage. Scroll
     never moves the page itself; each scroll slice swaps the active scene
     (old content slides up and fades, new content rises in) and drives the
     inner motion of that scene. Small screens and reduced motion keep the
     normal scrolling page. */
  var deckQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: no-preference)")
    : null;
  var deckTicker = document.querySelector("main > .ticker");
  var deck = {
    active: false,
    scenes: [],
    spacer: null,
    vh: 0,
    top: 68,
    gap: 0.22 /* width of the scene swap, in viewport heights */,
    projTravel: 0,
    expEntries: [],
    expOffsets: [],
    current: -1,
    lastU: -1
  };

  function deckClamp01(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function deckSmooth(t) {
    t = deckClamp01(t);
    return t * t * (3 - 2 * t);
  }
  function deckAllowed() {
    return !!(deckQuery && deckQuery.matches) && !reduceMotion;
  }
  function deckIndexFor(el) {
    if (!el || !deck.active || !deck.scenes.length) return -1;
    for (var i = 0; i < deck.scenes.length; i++) {
      var sc = deck.scenes[i];
      if (sc === el || (sc.contains && sc.contains(el))) return i;
    }
    return -1;
  }
  function deckScrollTarget(el) {
    var i = deckIndexFor(el);
    return i < 0 ? null : i * (deck.vh || window.innerHeight || 1);
  }
  function deckFocusProject(card, first) {
    var idx = deckIndexFor(pinSection);
    if (idx < 0 || !deck.projTravel) return;
    var p = deckClamp01((card.offsetLeft - first.offsetLeft) / deck.projTravel);
    animateTo((idx + p * (1 - deck.gap)) * (deck.vh || window.innerHeight || 1));
  }

  function setupDeck() {
    if (deck.active) return;
    /* landing page only: it has the hero scene and the pinned projects band */
    if (!document.querySelector("main > .hero") || !pinSection) return;
    var scenes = [];
    Array.prototype.forEach.call(document.querySelectorAll("main > *"), function (el) {
      if (el !== deckTicker) scenes.push(el);
    });
    /* The footer stays in normal flow after the deck scroll space: you scroll
       from Contact into it like an ordinary page end, with no parallax. */
    if (scenes.length < 2) return;

    deck.scenes = scenes;
    deck.active = true;
    root.classList.add("deck-mode");

    /* reveal-on-scroll would fire all at once on fixed scenes; the deck
       drives its own motion instead, so show every revealed block. */
    if (revealObserver) revealObserver.disconnect();
    Array.prototype.forEach.call(document.querySelectorAll("[data-reveal]"), function (el) {
      el.classList.remove("will-reveal");
      el.classList.add("is-visible");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-parallax]"), function (el) {
      el.style.transform = "";
    });

    if (!deck.spacer) {
      deck.spacer = document.createElement("div");
      deck.spacer.className = "deck-spacer";
      deck.spacer.setAttribute("aria-hidden", "true");
      body.appendChild(deck.spacer);
    }

    scenes.forEach(function (scene, i) {
      scene.setAttribute("data-deck-scene", String(i));
      if (scene.classList.contains("pin-section") || scene.hasAttribute("data-projects-pin")) {
        scene.classList.add("is-pinned");
        scene.style.removeProperty("height");
        scene.style.removeProperty("--pin-top");
      }
    });
    if (deckTicker) deckTicker.classList.add("deck-ticker");

    deckMeasure();
  }

  function deckMeasure() {
    if (!deck.active) return;
    var headerEl = document.querySelector(".site-header");
    deck.top = headerEl && headerEl.offsetHeight ? headerEl.offsetHeight : 68;
    root.style.setProperty("--deck-top", deck.top + "px");
    deck.vh = window.innerHeight || 1;
    /* header keeps its own height in flow, so take it out of the spacer.
       The last scene (Education) gets its own travel slice so its pinned
       reveal finishes at full contrast before the page ends. */
    var lastSpan = 1 - deck.gap;
    deck.spacer.style.height =
      Math.max(deck.vh, (deck.scenes.length + lastSpan) * deck.vh - deck.top) + "px";
    if (pageBar) paintPageBar(false);

    var exp = document.getElementById("experience");
    if (exp) {
      var entries = Array.prototype.slice.call(exp.querySelectorAll(".timeline-track .entry"));
      var maxH = 0;
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].offsetHeight > maxH) maxH = entries[e].offsetHeight;
      }
      deck.expEntries = entries;
      exp.style.setProperty("--pin-step-h", maxH + "px");
      var total = exp.querySelector("[data-pin-step-total]");
      if (total) total.textContent = String(entries.length).padStart(2, "0");
      deck.expOffsets = entries.map(function (en) {
        return en.offsetTop;
      });
    }

    if (pinSection && pinTrack && pinViewport) {
      pinTrack.style.setProperty("--pin-x", "0px");
      var cards = pinTrack.querySelectorAll(".project");
      var lastCard = cards.length ? cards[cards.length - 1] : null;
      var padRight = 0;
      if (window.getComputedStyle) {
        padRight = parseFloat(window.getComputedStyle(pinTrack).paddingRight) || 0;
      }
      pinTravel = lastCard
        ? Math.max(0, lastCard.offsetLeft + lastCard.offsetWidth + padRight - pinViewport.clientWidth)
        : 0;
      deck.projTravel = pinTravel;
      if (pinTotal) pinTotal.textContent = String(cards.length).padStart(2, "0");
    }

    deckFitScenes();
    deck.lastU = -1;
    deckUpdate(true);
  }

  /* Narrow screens keep the same one-screen deck as desktop. If a scene is
     taller than the screen, scale that whole scene down a little so nothing
     is cropped. */
  function deckFitScenes() {
    if (!deck.active) return;
    var narrow = window.innerWidth < 900;
    var avail = Math.max(200, deck.vh - deck.top - 58);
    var heroAvail = Math.max(120, deck.vh - deck.top - 68);
    var i, j;
    for (i = 0; i < deck.scenes.length; i++) {
      deck.scenes[i].style.removeProperty("--fit-scale");
      deck.scenes[i].style.removeProperty("--fit-inv");
      deck.scenes[i].style.removeProperty("--fit-left");
      deck.scenes[i].style.removeProperty("--fit-top");
    }
    if (!narrow) return;
    for (i = 0; i < deck.scenes.length; i++) {
      var scene = deck.scenes[i];
      var parts = scene.querySelectorAll(
        ".hero-copy, .hero-art, .pin-stage > .container, .projects-stage > .container"
      );
      var total = 0;
      var maxPart = 0;
      var found = false;
      for (j = 0; j < parts.length; j++) {
        var h = parts[j].getBoundingClientRect().height;
        if (!h) continue;
        found = true;
        maxPart = Math.max(maxPart, h);
        total += h;
      }
      if (!found) continue;
      var need = scene.classList.contains("hero") ? total : maxPart;
      if (scene.classList.contains("hero")) {
        /* Include the margin between the portrait and copy so the hero does
           not tuck under the header or ticker after scaling. */
        var minTop = Infinity;
        var maxBottom = -Infinity;
        for (j = 0; j < parts.length; j++) {
          if (!parts[j].offsetHeight) continue;
          if (parts[j].offsetTop < minTop) minTop = parts[j].offsetTop;
          var partBottom = parts[j].offsetTop + parts[j].offsetHeight;
          if (partBottom > maxBottom) maxBottom = partBottom;
        }
        if (maxBottom > minTop) need = maxBottom - minTop;
      }
      var target = scene.classList.contains("hero") ? heroAvail : avail;
      var fit = need > target ? Math.max(0.45, target / need) : 1;
      var inv = 1 / fit;
      scene.style.setProperty("--fit-scale", fit.toFixed(3));
      /* Grow the scene by the inverse scale so it still fills the viewport
         after scaling down. Its padding is scaled up by the same factor, so
         the content keeps the same visual gutter and centred composition
         instead of drifting inwards or leaving letterbox bands. */
      scene.style.setProperty("--fit-inv", inv.toFixed(4));
      scene.style.setProperty("--fit-left", ((1 - inv) * 50).toFixed(3) + "%");
      scene.style.setProperty("--fit-top", ((1 - inv) * 50).toFixed(3) + "%");
    }
  }

  /* Each scene gets its own way of arriving and leaving, so the deck never
     feels like the same slide repeated. x is in vw, y in vh, r in degrees. */
  var DECK_MOVE = {
    hero: { in: { x: 0, y: 0, r: 0, s: 1 }, out: { x: 0, y: -8, r: 0, s: 0.96 } },
    about: { in: { x: 7, y: 0, r: 1.4, s: 0.97 }, out: { x: 0, y: -7, r: 0, s: 0.97 } },
    skills: { in: { x: 0, y: 8, r: 0, s: 0.96 }, out: { x: -7, y: 0, r: -1.3, s: 0.97 } },
    experience: { in: { x: -7, y: 0, r: -1.3, s: 0.97 }, out: { x: 0, y: -8, r: 0, s: 0.96 } },
    projects: { in: { x: 8, y: 0, r: 0, s: 0.95 }, out: { x: -8, y: 0, r: 0, s: 0.95 } },
    organization: { in: { x: 0, y: 8, r: 0.7, s: 0.97 }, out: { x: 7, y: 0, r: 1.2, s: 0.97 } },
    education: { in: { x: 6, y: 0, r: 1.2, s: 0.97 }, out: { x: 0, y: -7, r: 0, s: 0.97 } },
    contact: { in: { x: 0, y: 8, r: 0, s: 0.94 }, out: { x: 0, y: 0, r: 0, s: 1 } }
  };
  var DECK_MOVE_DEFAULT = {
    in: { x: 0, y: 8, r: 0, s: 0.96 },
    out: { x: 0, y: -7, r: 0, s: 0.97 }
  };

  function deckUpdate(force) {
    if (!deck.active) return;
    var vw = window.innerWidth || 1;
    var vh = deck.vh || window.innerHeight || 1;
    var u = (window.scrollY || 0) / vh;
    if (!force && Math.abs(u - deck.lastU) < 0.0002) return;
    deck.lastU = u;
    var scenes = deck.scenes;
    var N = scenes.length;
    var gap = deck.gap;
    var half = gap / 2;
    var i;

    for (i = 0; i < N; i++) {
      var scene = scenes[i];
      var arrive = deckSmooth((u - (i - gap)) / gap);
      var leave = i < N - 1 ? deckSmooth((u - (i + 1 - gap)) / gap) : 0;
      var show = arrive > 0.001 && leave < 0.999;
      if (!show) {
        if (scene.style.visibility !== "hidden") {
          scene.style.visibility = "hidden";
          scene.style.opacity = "0";
          scene.style.pointerEvents = "none";
        }
        continue;
      }
      var mv = DECK_MOVE[scene.id] || DECK_MOVE_DEFAULT;
      var ia = 1 - arrive;
      var ld = leave;
      var x = ((ia * mv.in.x + ld * mv.out.x) * vw) / 100;
      var y = ((ia * mv.in.y + ld * mv.out.y) * vh) / 100;
      var rot = ia * mv.in.r + ld * mv.out.r;
      var sc = 1 - ia * (1 - mv.in.s) - ld * (1 - mv.out.s);
      scene.style.visibility = "visible";
      scene.style.opacity = (arrive * (1 - leave)).toFixed(3);
      scene.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" +
        rot.toFixed(2) + "deg) scale(" + sc.toFixed(4) + ")";
      scene.style.setProperty("--scene-a", arrive.toFixed(3));
      scene.style.setProperty("--scene-d", leave.toFixed(3));
      scene.style.pointerEvents = arrive >= 0.5 && leave <= 0.5 ? "auto" : "none";
    }

    /* Projects scene: horizontal card travel driven by its own scroll slice. */
    if (pinSection && pinTrack) {
      var pIdx = deckIndexFor(pinSection);
      if (pIdx >= 0) {
        var pq = deckClamp01((u - pIdx) / (1 - gap));
        var travel = deck.projTravel || pinTravel || 0;
        var hold = 0.05;
        var hp = deckClamp01((pq - hold) / (1 - hold * 2));
        pinTrack.style.setProperty("--pin-x", (-hp * travel).toFixed(2) + "px");
        pinSection.style.setProperty("--pin-p", pq.toFixed(4));
        pinSection.style.setProperty("--sp", hp.toFixed(3));
        if (pinBar) pinBar.style.transform = "scaleX(" + hp.toFixed(4) + ")";
        if (pinIndex) {
          var count = pinTrack.querySelectorAll(".project").length;
          var cur = count > 1 ? Math.round(hp * (count - 1)) + 1 : 1;
          var label = String(cur).padStart(2, "0");
          if (pinIndex.textContent !== label) pinIndex.textContent = label;
        }
      }
    }

    /* Pinned story scenes: reuse the --pin-p rules, plus step-through roles. */
    for (var k = 0; k < pinItems.length; k++) {
      var it = pinItems[k];
      var idx = deckIndexFor(it.sec);
      if (idx < 0) continue;
      var q = deckClamp01((u - idx) / (1 - gap));
      it.sec.style.setProperty("--pin-p", q.toFixed(4));
      it.sec.style.setProperty("--sp", q.toFixed(3));
      if (it.entries.length > 1) {
        var s = pinStepPosition(q, it.entries.length);
        var lo = Math.floor(s);
        if (lo > it.entries.length - 1) lo = it.entries.length - 1;
        var hi = Math.min(lo + 1, it.entries.length - 1);
        var frac = s - lo;
        var yStep =
          (deck.expOffsets[lo] || 0) * (1 - frac) + (deck.expOffsets[hi] || 0) * frac;
        it.sec.style.setProperty("--pin-step-y", yStep.toFixed(2) + "px");
        if (it.stepBar) it.stepBar.style.transform = "scaleX(" + q.toFixed(4) + ")";
        var shown = Math.max(0, Math.min(it.entries.length - 1, Math.round(s)));
        for (var n = 0; n < it.entries.length; n++) {
          it.entries[n].classList.toggle("is-current", n === shown);
        }
        if (it.stepIndex) {
          var active = Math.max(0, Math.min(it.entries.length - 1, Math.round(s)));
          var lbl = String(active + 1).padStart(2, "0");
          if (it.stepIndex.textContent !== lbl) it.stepIndex.textContent = lbl;
        }
      }
    }

    /* Opening scene: layer parallax + ticker strip that leaves with it. */
    var hero = scenes[0];
    if (hero) {
      hero.style.setProperty("--scene-p", deckClamp01(u / (1 - gap)).toFixed(3));
    }
    if (deckTicker) {
      var heroLeave = N > 1 ? deckSmooth((u - (1 - gap)) / gap) : 0;
      deckTicker.style.opacity = (1 - heroLeave).toFixed(3);
      deckTicker.style.transform = "translate3d(0," + (heroLeave * 46).toFixed(1) + "px,0)";
    }

    /* Active nav link follows the scene that owns the screen. */
    var current = Math.max(0, Math.min(N - 1, Math.floor(u + half)));
    if (current !== deck.current) {
      deck.current = current;
      var id = scenes[current].id;
      Array.prototype.forEach.call(document.querySelectorAll(".nav-links a[href^='#']"), function (link) {
        link.classList.toggle("is-active", !!id && link.getAttribute("href") === "#" + id);
      });
    }
  }

  function teardownDeck() {
    if (!deck.active) return;
    deck.active = false;
    deck.current = -1;
    root.classList.remove("deck-mode");
    root.style.removeProperty("--deck-top");
    if (deck.spacer && deck.spacer.parentNode) deck.spacer.parentNode.removeChild(deck.spacer);
    if (deckTicker) {
      deckTicker.classList.remove("deck-ticker");
      deckTicker.style.opacity = "";
      deckTicker.style.transform = "";
    }
    for (var i = 0; i < deck.scenes.length; i++) {
      var scene = deck.scenes[i];
      scene.removeAttribute("data-deck-scene");
      ["visibility", "opacity", "transform", "pointer-events", "--pin-p", "--sp", "--scene-p",
        "--scene-a", "--scene-d", "--fit-scale", "--fit-inv", "--fit-left", "--fit-top", "padding-bottom", "--pin-step-y", "--pin-step-h", "--pin-x", "height", "--pin-top"].forEach(function (prop) {
        scene.style.removeProperty(prop);
      });
      if (scene.classList.contains("pin-section") || scene.hasAttribute("data-projects-pin")) {
        scene.classList.remove("is-pinned");
      }
    }
    deck.scenes = [];
    deck.lastU = -1;
    Array.prototype.forEach.call(document.querySelectorAll("[data-reveal]"), function (el) {
      el.classList.remove("is-visible");
    });
    refreshPinnedProjects();
    refreshPinnedSections();
    observeReveal(document.querySelectorAll("[data-reveal]"));
    if (window.PortfolioParallax) window.PortfolioParallax.refresh();
    refreshScrollbars();
    onScroll();
  }

  function deckSync() {
    if (deckAllowed()) setupDeck();
    else teardownDeck();
  }

  window.PortfolioDeck = {
    sync: deckSync,
    update: function () {
      deckUpdate(true);
    }
  };
  if (deckQuery && deckQuery.addEventListener) {
    deckQuery.addEventListener("change", deckSync);
  }
  deckSync();
  // Only move complete home scenes. Keep the original nodes, IDs and animation hooks.
  var home = document.querySelector('main > .hero')?.parentElement;
  if (home && deckTicker && pinSection) {
    const movable = ['about','skills','experience','projects','organization','education'];
    const sceneById = new Map(movable.map(id => [id, document.getElementById(id)]));
    let draftOrder = false;
    function arrangeHome(order) {
      const ids = order?.sections;
      if (!Array.isArray(ids) || ids.length !== movable.length + 2 ||
          ids[0] !== 'hero' || ids[1] !== 'ticker' || new Set(ids).size !== ids.length ||
          !ids.slice(2).every(id => sceneById.get(id)?.parentElement === home) ||
          home.children.length !== ids.length || home.children[1] !== deckTicker) {
        throw Error('Susunan halaman tidak cocok dengan section yang tersedia.');
      }
      const list = ids.slice(2).map(id => sceneById.get(id));
      if (list.every((node,i) => home.children[i+2] === node)) return;
      const nav = document.querySelector('.nav-links');
      const contact = nav?.querySelector('a[href="#contact"]');
      list.forEach((node,i) => {
        if (home.children[i+2] !== node) home.insertBefore(node,home.children[i+2]);
        node.querySelectorAll('.section-num,.section-ghost').forEach(label => {
          label.textContent = String(i+1).padStart(2,'0');
        });
        const link = nav?.querySelector('a[href="#'+node.id+'"]');
        if (link && contact) nav.insertBefore(link,contact);
      });
      if (deck.active) {
        deck.scenes = [home.children[0],...list];
        deck.scenes.forEach((node,i) => node.dataset.deckScene = String(i));
        deck.current = -1;
        deckMeasure();
        const anchor = document.getElementById(location.hash.slice(1));
        const y = deckScrollTarget(anchor);
        if (y !== null) window.scrollTo(0,y);
        deckUpdate(true);
      } else {
        refreshPinnedSections();
        refreshPinnedProjects();
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      }
      window.PortfolioParallax?.refresh();
      refreshScrollbars();
    }
    if (window.parent !== window) {
      window.applyPortfolioOrder = order => {
        draftOrder = true;
        arrangeHome(order);
      };
    }
    fetch('./data/layout.json',{cache:'no-cache'}).then(r => r.ok ? r.json() : null)
      .then(order => { if (order && !draftOrder) arrangeHome(order); })
      .catch(() => {}); // Preserve the static fallback on offline or invalid layout.
  }

  if (deck.active && location.hash) {
    var deepEl = null;
    try {
      deepEl = document.querySelector(location.hash);
    } catch (err) {}
    var deepY = deckScrollTarget(deepEl);
    if (deepY !== null && deepY > 0) {
      window.scrollTo(0, deepY);
      deckUpdate(true);
    }
  }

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
        if (anchor) {
          if (anchor.classList && anchor.classList.contains("contact-modal")) {
            openContact();
            if (history.replaceState) history.replaceState(null, "", href);
            return;
          }
          var deckY = deckScrollTarget(anchor);
          animateTo(deckY !== null ? deckY : anchorScrollY(anchor));
        }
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
        if (selfAnchor) {
          if (selfAnchor.classList && selfAnchor.classList.contains("contact-modal")) {
            openContact();
          } else {
            var selfDeckY = deckScrollTarget(selfAnchor);
            animateTo(selfDeckY !== null ? selfDeckY : anchorScrollY(selfAnchor));
          }
        }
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
          if (el.classList && el.classList.contains("contact-modal")) {
            openContact();
          } else {
            var pendingDeckY = deckScrollTarget(el);
            var head = document.querySelector(".site-header");
            var offset = el.hasAttribute("data-projects-pin") || el.hasAttribute("data-pin-section")
              ? (head && head.offsetHeight ? head.offsetHeight : pinTop)
              : 84;
            animateTo(
              pendingDeckY !== null
                ? pendingDeckY
                : el.getBoundingClientRect().top + window.scrollY - offset
            );
          }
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
    if (reduceMotion || (deck && deck.active) || !("IntersectionObserver" in window)) {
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
    initCounters(scope);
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
        if (deck && deck.active) return;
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
  function initCounters(scope) {
    var rootScope = scope || document;
    if (!rootScope.querySelectorAll) return;
    var list = Array.prototype.slice.call(rootScope.querySelectorAll(".count")).filter(function (el) {
      if (el._countBound) return false;
      el._countBound = true;
      return true;
    });
    if (!list.length) return;
    if (!("IntersectionObserver" in window)) {
      list.forEach(animateCount);
      return;
    }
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
    list.forEach(function (el) {
      countObserver.observe(el);
    });
  }
  initCounters(document);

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

/* Block the right-click / long-press context menu. */
document.addEventListener("contextmenu", function (event) {
  event.preventDefault();
});

/* Inline CV preview in About, animated both ways. */
(function () {
  var button = document.querySelector(".cv-toggle");
  var panel = document.getElementById("cv-preview");
  if (!button || !panel) return;
  var about = document.getElementById("about");
  var text = about.querySelector(".about-text");
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wide = window.matchMedia("(min-width: 981px)");
  var busy = false;
  var EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

  /* Wide screens slide the sheet in from the right; narrow ones unfold it downward. */
  function closedFrame() {
    return wide.matches
      ? { opacity: 0, transform: "translateX(64px) scale(0.96)" }
      : { opacity: 0, height: "0px", marginTop: "0px" };
  }
  function openFrame() {
    return wide.matches
      ? { opacity: 1, transform: "none" }
      : { opacity: 1, height: panel.offsetHeight + "px", marginTop: getComputedStyle(panel).marginTop };
  }
  function fadeText() {
    text.animate(
      [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
      { duration: 380, easing: EASE }
    );
  }
  function setOpen(open) {
    panel.hidden = !open;
    about.classList.toggle("cv-open", open);
    window.dispatchEvent(new Event("resize"));
  }

  button.addEventListener("click", function () {
    if (busy) return;
    var open = panel.hidden;
    button.setAttribute("aria-expanded", String(open));
    if (motion.matches || !panel.animate) {
      setOpen(open);
      return;
    }
    busy = true;
    if (open) {
      setOpen(true);
      fadeText();
      panel.animate([closedFrame(), openFrame()], { duration: 520, easing: EASE }).onfinish = function () {
        busy = false;
        window.dispatchEvent(new Event("resize"));
      };
    } else {
      var out = panel.animate([openFrame(), closedFrame()], { duration: 300, easing: "ease-in", fill: "forwards" });
      out.onfinish = function () {
        setOpen(false);
        out.cancel();
        fadeText();
        busy = false;
      };
    }
  });
})();
