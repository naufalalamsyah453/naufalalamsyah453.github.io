/* Renders the project stops (and their stack stops) on the winding Projects
   path in index.html from projects.json. Each project node links to its case
   study at project.html?p=<slug>; stack nodes link to detail.html. The list
   order is fixed so the five projects read in the same order as before. */
(function () {
  "use strict";

  var listEl = document.querySelector("[data-project-path-items]");
  if (!listEl) return;
  var emptyEl = document.querySelector("[data-project-path-empty]");

  var I18N = window.PortfolioI18n || {
    lang: "en",
    t: function (obj) {
      if (obj == null) return "";
      if (typeof obj === "string") return obj;
      return obj.en;
    },
    on: function () {}
  };

  /* One group per project: the project stop first, then the stack stops that
     belong to it. Sizes follow the .path-node-sm / -md / -lg classes. */
  var GROUPS = [
    { slug: "winrust-refork", stack: [["rust", "lg"], ["win32-api", "md"], ["direct2d", "md"]] },
    { slug: "kodequest", stack: [["nextjs-16", "md"], ["react-19", "md"], ["pyodide", "md"]] },
    { slug: "appimage-manager", stack: [["bash", "sm"], ["linux", "md"], ["appimage", "lg"]] },
    { slug: "material3", stack: [["gjs", "sm"], ["gtk-4", "md"]] },
    { slug: "dokulens", stack: [["vite-8", "sm"], ["tesseract-js", "lg"], ["pwa", "sm"]] }
  ];

  var UI = {
    openProject: { en: "Open project", id: "Buka proyek" },
    openStack: { en: "Open stack", id: "Buka stack" },
    projectKind: { en: "Project", id: "Proyek" }
  };

  var nodes = [];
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
  function lang() {
    return I18N.lang === "id" ? "id" : "en";
  }
  function errorMessage() {
    return lang() === "id"
      ? "Simpul proyek tidak dapat dimuat saat ini. Buka repositori langsung di GitHub."
      : "The project stops could not be loaded right now. Browse the repositories directly on GitHub.";
  }

  /* Allow long names containing dots to wrap after the dot inside a circle. */
  function softLabel(text) {
    return esc(text).replace(/\./g, ".<wbr>");
  }

  function projectMarkup(project, index) {
    var slug = encodeURIComponent(project.slug || "");
    return (
      '<li class="path-node path-node-xl path-node-project" data-path-item data-path-kind="project" data-path-ref="' +
        esc(project.slug || "") + '">' +
        '<a class="path-node-link" href="project.html?p=' + slug + '"' +
          ' data-cursor-en="' + esc(UI.openProject.en) + '" data-cursor-id="' + esc(UI.openProject.id) + '">' +
          '<span class="path-node-text">' + softLabel(project.name) + "</span>" +
          '<small data-card="kind">' + esc(t(UI.projectKind)) + " " + String(index + 1).padStart(2, "0") + "</small>" +
        "</a>" +
      "</li>"
    );
  }

  function stackMarkup(ref, size, stackData) {
    var name = stackData && stackData.name ? stackData.name : ref;
    return (
      '<li class="path-node path-node-' + size + '" data-path-item data-path-kind="stack" data-path-ref="' + esc(ref) + '">' +
        '<a class="path-node-link" href="detail.html?type=stack&amp;id=' + encodeURIComponent(ref) + '"' +
          ' data-cursor-en="' + esc(UI.openStack.en) + '" data-cursor-id="' + esc(UI.openStack.id) + '">' +
          '<span class="path-node-text">' + softLabel(name) + "</span>" +
        "</a>" +
      "</li>"
    );
  }

  function refreshLanguage() {
    if (loadFailed) {
      if (emptyEl) emptyEl.textContent = errorMessage();
      return;
    }
    nodes.forEach(function (entry) {
      if (!entry.li || !entry.li.isConnected) return;
      var link = entry.li.querySelector(".path-node-link");
      if (link) {
        if (entry.kind === "project") {
          link.setAttribute("data-cursor-en", UI.openProject.en);
          link.setAttribute("data-cursor-id", UI.openProject.id);
        } else {
          link.setAttribute("data-cursor-en", UI.openStack.en);
          link.setAttribute("data-cursor-id", UI.openStack.id);
        }
      }
      if (entry.kindEl) {
        entry.kindEl.textContent = t(UI.projectKind) + " " + String(entry.index + 1).padStart(2, "0");
      }
    });
  }

  function renderError() {
    loadFailed = true;
    nodes = [];
    listEl.innerHTML = "";
    listEl.removeAttribute("aria-busy");
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent = errorMessage();
    }
    if (window.PortfolioPathPopover) window.PortfolioPathPopover.hide();
  }

  function render(projects) {
    var list = Array.isArray(projects) ? projects : [];
    if (!list.length) {
      renderError();
      return;
    }
    var pathData = window.PortfolioPathData || {};
    var stacks = pathData.stacks || {};
    var bySlug = {};
    list.forEach(function (project) {
      if (project && project.slug) bySlug[project.slug] = project;
    });
    var markup = [];
    nodes = [];
    GROUPS.forEach(function (group) {
      var project = bySlug[group.slug];
      if (!project) return;
      var index = list.indexOf(project);
      markup.push(projectMarkup(project, index));
      group.stack.forEach(function (pair) {
        markup.push(stackMarkup(pair[0], pair[1], stacks[pair[0]]));
      });
    });
    if (!markup.length) {
      renderError();
      return;
    }
    loadFailed = false;
    if (emptyEl) {
      emptyEl.hidden = true;
      emptyEl.textContent = "";
    }
    listEl.innerHTML = markup.join("");
    nodes = Array.prototype.map.call(listEl.querySelectorAll("[data-path-item]"), function (li) {
      var kind = li.getAttribute("data-path-kind");
      var link = li.querySelector(".path-node-link");
      return {
        li: li,
        kind: kind,
        index: kind === "project" ? list.findIndex(function (p) {
          return p && p.slug === li.getAttribute("data-path-ref");
        }) : -1,
        kindEl: li.querySelector('[data-card="kind"]'),
        link: link
      };
    });
    listEl.removeAttribute("aria-busy");
    if (window.PortfolioPaths && window.PortfolioPaths.refresh) {
      window.PortfolioPaths.refresh();
    }
  }

  I18N.on(refreshLanguage);

  var data = window.PortfolioData;
  if (data && data.load) {
    data.load().then(render).catch(renderError);
  } else {
    renderError();
  }
})();
