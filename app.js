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

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- theme toggle ---------- */
  var toggle = document.querySelector(".theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f6f8fb" : "#070a0f");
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
  if (window.matchMedia) {
    var schemeMq = window.matchMedia("(prefers-color-scheme: light)");
    var onScheme = function (e) {
      try {
        if (localStorage.getItem("theme")) return;
      } catch (err) {}
      root.dataset.theme = e.matches ? "light" : "dark";
    };
    if (schemeMq.addEventListener) schemeMq.addEventListener("change", onScheme);
    else if (schemeMq.addListener) schemeMq.addListener(onScheme);
  }

  /* ---------- scroll progress / header / to-top ---------- */
  var progress = document.querySelector(".scroll-progress span");
  var header = document.querySelector(".site-header");
  var toTop = document.querySelector(".to-top");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = Math.min(100, Math.max(0, pct)) + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 560);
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
    if (!scroller.running) scroller.target = Math.min(scroller.target, maxScroll());
    onScroll();
  });
  onScroll();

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
        if (anchor) animateTo(anchor.getBoundingClientRect().top + window.scrollY - 84);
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
        if (selfAnchor) animateTo(selfAnchor.getBoundingClientRect().top + window.scrollY - 84);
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
          animateTo(el.getBoundingClientRect().top + window.scrollY - 84);
          if (history.replaceState) history.replaceState(null, "", pendingHash);
        }
      },
      reduceMotion ? 0 : 520
    );
  }

  /* ---------- reveal on scroll ---------- */
  var revealables = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealables.forEach(function (el) {
      el.classList.add("will-reveal");
      io.observe(el);
    });
  }

  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty("--reveal-delay", Math.min(i * 70, 360) + "ms");
    });
  });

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

  /* ---------- hero title letter split ---------- */
  var splitTarget = document.querySelector("[data-split]");
  if (splitTarget && !reduceMotion) {
    var label = splitTarget.textContent;
    splitTarget.setAttribute("aria-label", label);
    splitTarget.textContent = "";
    label.split("").forEach(function (char, i) {
      var span = document.createElement("span");
      span.className = "split-char";
      span.setAttribute("aria-hidden", "true");
      span.style.transitionDelay = 80 + i * 18 + "ms";
      span.textContent = char === " " ? "\u00a0" : char;
      splitTarget.appendChild(span);
    });
    raf(function () {
      raf(function () {
        splitTarget.classList.add("is-split");
      });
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
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    body.appendChild(glow);
    body.appendChild(dot);
    body.appendChild(ring);
    root.classList.add("has-cursor");

    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    var dx = x;
    var dy = y;
    var rx = x;
    var ry = y;
    var gx = x;
    var gy = y;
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
      glow.classList.toggle("is-active", flag);
    }
    window.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        x = e.clientX;
        y = e.clientY;
        lastTarget = e.target;
        if (!visible) {
          dx = rx = gx = x;
          dy = ry = gy = y;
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
      if (visible === false) show(true);
    });

    (function loop() {
      dx += (x - dx) * 0.6;
      dy += (y - dy) * 0.6;
      rx += (x - rx) * 0.17;
      ry += (y - ry) * 0.17;
      gx += (x - gx) * 0.07;
      gy += (y - gy) * 0.07;
      dot.style.transform = "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0)";
      ring.style.transform = "translate3d(" + rx.toFixed(2) + "px," + ry.toFixed(2) + "px,0)";
      glow.style.transform = "translate3d(" + gx.toFixed(2) + "px," + gy.toFixed(2) + "px,0)";
      raf(loop);
    })();
  }
  initCursor();

  /* ---------- project card tilt ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".project").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", (-py * 3).toFixed(2) + "deg");
        card.style.setProperty("--ry", (px * 3).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var rect = btn.getBoundingClientRect();
        var mx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
        var my = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
        btn.style.transform = "translate(" + (mx * 5).toFixed(2) + "px," + (my * 3).toFixed(2) + "px)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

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
