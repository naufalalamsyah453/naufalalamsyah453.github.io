import { inline, paragraphs, plain } from './core/rich.js';
/* Renders the featured project cards on index.html from projects.json.
   The JSON file is the single source of truth shared with project.js
   (detail pages). Cards follow the active language (EN / ID) and are
   re-labelled in place when the language is toggled. */
(function () {
  "use strict";

  var grid = document.querySelector("[data-projects-grid]");
  if (!grid) return;

  var I18N = window.PortfolioI18n || {
    lang: "en",
    t: function (obj) {
      if (obj == null) return "";
      if (typeof obj === "string") return obj;
      return obj[this.lang] !== undefined ? obj[this.lang] : obj.en;
    },
    on: function () {}
  };

  var CTA = { en: "View details", id: "Lihat detail" };
  var ARROW =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>';
  var cards = [];
  var errorEl = null;
  var loadFailed = false;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function t(obj) {
    return I18N.t(obj);
  }
  function hasText(value) {
    return value !== undefined && value !== null && String(value).trim() !== "";
  }
  function localized(project, key) {
    if (!project) return "";
    var lang = I18N.lang === "id" ? "id" : "en";
    var other = lang === "id" ? "en" : "id";
    var flat = project[key + "_" + lang];
    if (hasText(flat)) return flat;
    var flatOther = project[key + "_" + other];
    if (hasText(flatOther)) return flatOther;
    var val = project[key];
    if (val && typeof val === "object") {
      if (hasText(val[lang])) return val[lang];
      if (hasText(val[other])) return val[other];
      return val.en === undefined || val.en === null ? "" : val.en;
    }
    return val === undefined || val === null ? "" : val;
  }
  function formatDate(iso) {
    try {
      var d = new Date(String(iso) + "T00:00:00");
      if (isNaN(d.getTime())) return String(iso);
      return new Intl.DateTimeFormat(I18N.lang === "id" ? "id-ID" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(d);
    } catch (e) {
      return String(iso);
    }
  }
  function metaText(project) {
    return formatDate(project.pushed) + " · " + (project.language || "");
  }
  function ctaText() {
    return CTA[I18N.lang] || CTA.en;
  }
  function errorMessage() {
    return I18N.lang === "id"
      ? "Daftar proyek tidak dapat dimuat saat ini. Lihat repositori langsung di GitHub."
      : "Project cards could not be loaded right now. Browse the repositories directly on GitHub.";
  }

  function cardMarkup(project, index) {
    var slug = encodeURIComponent(project.slug || "");
    var chips = (project.cardChips || project.tech || [])
      .map(function (chip) {
        return '<li class="chip">' + esc(chip) + "</li>";
      })
      .join("");
    return (
      '<article class="project" data-reveal data-slug="' + esc(project.slug || "") +
        '" data-cursor-en="' + esc(CTA.en) + '" data-cursor-id="' + esc(CTA.id) + '">' +
        '<div class="project-top">' +
          '<span class="project-index">' + String(index + 1).padStart(2, "0") + "</span>" +
          '<span class="badge" data-card="badge">' + esc(localized(project, "badge")) + "</span>" +
        "</div>" +
        '<h3 class="project-title">' +
          '<a class="project-link" href="project.html?p=' + slug + '">' + esc(project.name) + "</a>" +
        "</h3>" +
        '<p class="project-blurb" data-card="blurb">' + inline(localized(project, "blurb")) + "</p>" +
        '<ul class="chips chips-sm">' + chips + "</ul>" +
        '<div class="project-foot">' +
          '<span class="project-meta" data-card="meta">' + esc(metaText(project)) + "</span>" +
          '<span class="project-cta">' +
            '<span data-card="cta">' + esc(ctaText()) + "</span>" +
            '<span class="cta-arrow" aria-hidden="true">' + ARROW + "</span>" +
          "</span>" +
        "</div>" +
      "</article>"
    );
  }

  function refreshLanguage() {
    if (loadFailed) {
      if (errorEl) errorEl.textContent = errorMessage();
      return;
    }
    cards.forEach(function (entry) {
      var card = entry.card;
      var project = entry.project;
      if (!card || !card.isConnected) return;
      var badge = card.querySelector('[data-card="badge"]');
      var blurb = card.querySelector('[data-card="blurb"]');
      var meta = card.querySelector('[data-card="meta"]');
      var cta = card.querySelector('[data-card="cta"]');
      if (badge) badge.textContent = localized(project, "badge");
      if (blurb) blurb.innerHTML = inline(localized(project, "blurb"));
      if (meta) meta.textContent = metaText(project);
      if (cta) cta.textContent = ctaText();
    });
    if (window.PortfolioProjectsPin && window.PortfolioProjectsPin.refresh) {
      window.PortfolioProjectsPin.refresh();
    }
  }

  function renderError() {
    loadFailed = true;
    cards = [];
    grid.innerHTML = '<p class="projects-empty" data-card="error"></p>';
    errorEl = grid.querySelector('[data-card="error"]');
    if (errorEl) errorEl.textContent = errorMessage();
    grid.removeAttribute("aria-busy");
    if (window.PortfolioProjectsPin && window.PortfolioProjectsPin.refresh) {
      window.PortfolioProjectsPin.refresh();
    }
  }

  function render(projects) {
    var list = Array.isArray(projects) ? projects : [];
    if (!list.length) {
      renderError();
      return;
    }
    grid.innerHTML = list.map(cardMarkup).join("");
    cards = Array.prototype.map.call(grid.querySelectorAll(".project"), function (card, i) {
      return { card: card, project: list[i] };
    });
    grid.removeAttribute("aria-busy");
    if (window.PortfolioApp && window.PortfolioApp.mount) {
      window.PortfolioApp.mount(grid);
    } else {
      /* app.js should always be present; keep cards readable if it is not. */
      cards.forEach(function (entry) {
        entry.card.classList.add("is-visible");
      });
    }
  }

  I18N.on(refreshLanguage);

  if (window.parent !== window) {
    window.addEventListener('gitara:projects', function () {
      if (window.__gitaraProjects) render(window.__gitaraProjects);
    });
  }
  var data = window.PortfolioData;
  if (data && data.load) {
    data.load().then(function (rows) { render(window.__gitaraProjects || rows); }).catch(renderError);
  } else {
    renderError();
  }
})();
