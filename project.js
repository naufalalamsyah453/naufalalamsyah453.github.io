import {enableGitaraPreview} from './core/preview.js';
enableGitaraPreview();
import { setupProject, feature, settings, webURL } from './core/portfolio.js?v=studio1';
import { inline, paragraphs, plain } from './core/rich.js';
/* Renders the per-project detail page (project.html?p=<slug>):
   description, source-code analysis, an SVG software-workflow flowchart,
   tech stack and prev/next navigation. Bilingual (EN / ID). */
(function () {
  "use strict";

  var root = document.getElementById("project-root");
  if (!root) return;

  var I18N = window.PortfolioI18n || {
    lang: "en",
    t: function (obj) {
      if (obj == null) return "";
      if (typeof obj === "string") return obj;
      return obj.en;
    },
    on: function () {}
  };
  var projects = [];
  var loaded = false;
  var loadFailed = false;
  var FONT =
    '600 12.5px ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

  var UI = {
    all: { en: "All projects", id: "Semua proyek" },
    about: { en: "About this project", id: "Tentang proyek ini" },
    analysis: { en: "Source-code analysis", id: "Analisis source code" },
    workflow: { en: "Software workflow", id: "Alur kerja software" },
    stack: { en: "Tech stack", id: "Tech stack" },
    steps: { en: "How it flows, step by step", id: "Alurnya, langkah demi langkah" },
    updated: { en: "Updated", id: "Diperbarui" },
    previous: { en: "Previous project", id: "Proyek sebelumnya" },
    next: { en: "Next project", id: "Proyek berikutnya" },
    open: { en: "Open project", id: "Buka proyek" },
    start: { en: "Start", id: "Mulai" },
    input: { en: "Input", id: "Masukan" },
    process: { en: "Process", id: "Proses" },
    decision: { en: "Decision", id: "Keputusan" },
    output: { en: "Output", id: "Keluaran" },
    end: { en: "End", id: "Selesai" },
    usecases: { en: "Use cases", id: "Contoh penggunaan" },
    notFoundTitle: { en: "Project not found", id: "Proyek tidak ditemukan" },
    notFoundBody: {
      en: "This project link doesn't match any of the five featured projects. Head back to the project list to pick one.",
      id: "Tautan proyek ini tidak cocok dengan lima proyek unggulan. Kembali ke daftar proyek untuk memilih salah satunya."
    },
    loadErrorTitle: { en: "Projects unavailable", id: "Proyek tidak tersedia" },
    loadErrorBody: {
      en: "The project data could not be loaded. Check your connection and refresh the page to try again.",
      id: "Data proyek tidak dapat dimuat. Periksa koneksi lalu muat ulang halaman untuk mencoba lagi."
    },
    backProjects: { en: "Back to projects", id: "Kembali ke proyek" },
    viewRepo: { en: "Open repository", id: "Buka repositori" }
  };

  function t(obj) {
    return I18N.t(obj);
  }
  function hasText(value) {
    return value !== undefined && value !== null && String(value).trim() !== "";
  }
  function localized(obj, key) {
    if (!obj) return "";
    var lang = I18N.lang === "id" ? "id" : "en";
    var other = lang === "id" ? "en" : "id";
    var flat = obj[key + "_" + lang];
    if (hasText(flat)) return flat;
    var flatOther = obj[key + "_" + other];
    if (hasText(flatOther)) return flatOther;
    var val = obj[key];
    if (val && typeof val === "object") {
      if (hasText(val[lang])) return val[lang];
      if (hasText(val[other])) return val[other];
      return val.en === undefined || val.en === null ? "" : val.en;
    }
    return val === undefined || val === null ? "" : val;
  }
  function localizedList(obj, key) {
    var value = localized(obj, key);
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
      return value.split(/\r?\n/).map(function (line) {
        return line.trim();
      }).filter(Boolean);
    }
    return [];
  }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function formatDate(iso) {
    try {
      var d = new Date(iso + "T00:00:00");
      if (isNaN(d.getTime())) return iso;
      return new Intl.DateTimeFormat(I18N.lang === "id" ? "id-ID" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(d);
    } catch (e) {
      return iso;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Flowchart → SVG                                                     */
  /* ------------------------------------------------------------------ */
  var measure = null;
  function measureText(text) {
    if (!measure) {
      var canvas = document.createElement("canvas");
      measure = canvas.getContext && canvas.getContext("2d");
      if (measure) measure.font = FONT;
    }
    if (!measure) return String(text).length * 6.9;
    measure.font = FONT;
    return measure.measureText(String(text)).width;
  }

  function wrapLabel(text, maxWidth) {
    var words = String(text).split(/\s+/).filter(Boolean);
    var lines = [];
    var line = "";
    words.forEach(function (word) {
      var candidate = line ? line + " " + word : word;
      if (line && measureText(candidate) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  /* Shape vocabulary shared by the SVG renderer and the legend:
     start/end = pill, input/output = parallelogram, process = rounded
     rectangle, decision = diamond. */
  function shapeFor(type, boxW) {
    if (type === "start" || type === "end") {
      return { kind: "pill", wrapInset: 26, minH: 46, extra: 30, portInset: 0 };
    }
    if (type === "input" || type === "output") {
      return { kind: "para", wrapInset: 22, minH: 52, extra: 23, portInset: 9 };
    }
    if (type === "decision") {
      return {
        kind: "diamond",
        wrapInset: Math.round(boxW * 0.24),
        minH: 86,
        extra: 58,
        portInset: 0
      };
    }
    return { kind: "rounded", wrapInset: 14, minH: 52, extra: 23, portInset: 0 };
  }

  function buildFlowchart(project) {
    var wf = project.workflow || {};
    var nodes = wf.nodes || [];
    var edges = wf.edges || [];
    if (!nodes.length) return "";

    var cols = 1;
    var rows = 1;
    nodes.forEach(function (n) {
      cols = Math.max(cols, (n.col || 0) + 1);
      rows = Math.max(rows, (n.row || 0) + 1);
    });

    var colW = cols >= 3 ? 258 : cols === 2 ? 300 : 320;
    var boxW = colW - 46;
    var skew = 18;
    var rowGap = 36;
    var lineH = 16.5;
    var padTop = 18;
    var padLeft = 20;
    var padRight = 20;
    var hasOuter = edges.some(function (e) {
      return e.via === "outerRight";
    });
    var outerPad = hasOuter ? 56 : 0;
    var width = padLeft + (cols - 1) * colW + boxW + padRight + outerPad;
    var xoutMax = padLeft + (cols - 1) * colW + boxW + 36;

    /* Measure every node first: each shape has its own text inset and height. */
    var map = {};
    var r;
    nodes.forEach(function (n) {
      var type = n.type || "process";
      var shape = shapeFor(type, boxW);
      var lines = wrapLabel(t(n.label), boxW - shape.wrapInset * 2);
      var h = Math.max(shape.minH, lines.length * lineH + shape.extra);
      map[n.id] = {
        id: n.id,
        type: type,
        shape: shape,
        lines: lines,
        h: h,
        col: n.col || 0,
        row: n.row || 0
      };
    });

    /* Row heights follow the tallest node in each row so nothing overlaps. */
    var rowH = [];
    for (r = 0; r < rows; r++) rowH[r] = 0;
    nodes.forEach(function (n) {
      var node = map[n.id];
      rowH[node.row] = Math.max(rowH[node.row], node.h + rowGap);
    });
    var rowTop = [];
    var yCursor = padTop;
    for (r = 0; r < rows; r++) {
      rowTop[r] = yCursor;
      yCursor += rowH[r];
    }
    var height = yCursor - rowGap + padTop;

    nodes.forEach(function (n) {
      var node = map[n.id];
      var left = padLeft + node.col * colW;
      var top = rowTop[node.row] + (rowH[node.row] - rowGap - node.h) / 2;
      node.cx = left + boxW / 2;
      node.cy = top + node.h / 2;
      node.left = left;
      node.right = left + boxW;
      node.top = top;
      node.bottom = top + node.h;
    });

    function port(node, name) {
      var inset = node.shape.portInset || 0;
      if (name === "top") return { x: node.cx, y: node.top };
      if (name === "bottom") return { x: node.cx, y: node.bottom };
      if (name === "left") return { x: node.left + inset, y: node.cy };
      return { x: node.right - inset, y: node.cy };
    }

    function pathFor(a, b, edge) {
      var sameCol = a.cx === b.cx;
      var fromPort = edge.fromPort || (sameCol ? "bottom" : "right");
      var toPort = edge.toPort || (sameCol ? "top" : "left");
      var p1 = port(a, fromPort);
      var p2 = port(b, toPort);
      var d;
      var label = null;

      if (edge.via === "outerRight") {
        var xout = xoutMax;
        var r = 12;
        var down = p2.y >= p1.y;
        d =
          "M " + p1.x + " " + p1.y +
          " H " + (xout - r) +
          " Q " + xout + " " + p1.y + " " + xout + " " + (p1.y + (down ? r : -r)) +
          " V " + (p2.y + (down ? -r : r)) +
          " Q " + xout + " " + p2.y + " " + (xout - r) + " " + p2.y +
          " H " + (p2.x + 3);
        label = { x: xout, y: (p1.y + p2.y) / 2 + 3.5, anchor: "middle" };
        return { d: d, label: label };
      }

      var horizontal = fromPort === "left" || fromPort === "right";
      if (horizontal) {
        var dx = Math.max(28, Math.abs(p2.x - p1.x) * 0.5);
        d =
          "M " + p1.x + " " + p1.y +
          " C " + (p1.x + dx * (p2.x >= p1.x ? 1 : -1)) + " " + p1.y +
          " " + (p2.x - dx * (p2.x >= p1.x ? 1 : -1)) + " " + p2.y +
          " " + (p2.x - (p2.x >= p1.x ? 3 : -3)) + " " + p2.y;
        label = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 - 7, anchor: "middle" };
      } else if (Math.abs(p2.x - p1.x) < 1) {
        d = "M " + p1.x + " " + p1.y + " L " + p2.x + " " + (p2.y - (p2.y > p1.y ? 3 : -3));
        label = { x: p1.x + 9, y: (p1.y + p2.y) / 2 + 3.5, anchor: "start" };
      } else {
        var dy = (p2.y - p1.y) * 0.5;
        d =
          "M " + p1.x + " " + p1.y +
          " C " + p1.x + " " + (p1.y + dy) +
          " " + p2.x + " " + (p2.y - dy) +
          " " + p2.x + " " + (p2.y - (p2.y > p1.y ? 3 : -3));
        label = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 + 4, anchor: "middle" };
      }
      return { d: d, label: label };
    }

    var parts = [];
    parts.push(
      '<svg class="fc-svg" viewBox="0 0 ' + width + " " + height + '" width="' + width +
        '" height="' + height + '" role="img" aria-label="' + esc(t(wf.title)) + '">'
    );
    parts.push(
      '<defs><marker id="fc-arrow" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">' +
        '<path d="M0 0 L10 5 L0 10 Z" fill="var(--accent)"/></marker></defs>'
    );

    /* edges first so nodes sit on top */
    edges.forEach(function (edge, i) {
      var a = map[edge.from];
      var b = map[edge.to];
      if (!a || !b) return;
      var res = pathFor(a, b, edge);
      parts.push(
        '<path class="fc-edge" style="--i:' + i + '" d="' + res.d + '" pathLength="1" marker-end="url(#fc-arrow)"/>'
      );
      parts.push('<path class="fc-flow" style="--i:' + i + '" d="' + res.d + '" pathLength="100"/>');
      if (edge.label) {
        parts.push(
          '<text data-flow-key="workflow.edges.' + i + '" class="fc-label"  x="' + res.label.x + '" y="' + res.label.y +
            '" text-anchor="' + res.label.anchor + '">' + esc(t(edge.label)) + "</text>"
        );
      }
    });

    function shapeMarkup(node) {
      var x = node.left;
      var y = node.top.toFixed(2);
      var bottom = (node.top + node.h).toFixed(2);
      var mid = node.cy.toFixed(2);
      if (node.shape.kind === "pill") {
        return (
          '<rect class="fc-shape" x="' + x + '" y="' + y + '" width="' + boxW + '" height="' +
          node.h.toFixed(2) + '" rx="' + (node.h / 2).toFixed(2) + '"/>'
        );
      }
      if (node.shape.kind === "diamond") {
        return (
          '<path class="fc-shape" d="M ' + node.cx + " " + y + " L " + (x + boxW) + " " + mid +
          " L " + node.cx + " " + bottom + " L " + x + " " + mid + ' Z"/>'
        );
      }
      if (node.shape.kind === "para") {
        return (
          '<path class="fc-shape" d="M ' + (x + skew) + " " + y + " H " + (x + boxW) + " L " +
          (x + boxW - skew) + " " + bottom + " H " + x + ' Z"/>'
        );
      }
      return (
        '<rect class="fc-shape" x="' + x + '" y="' + y + '" width="' + boxW + '" height="' +
        node.h.toFixed(2) + '" rx="12"/>'
      );
    }

    /* nodes */
    nodes.forEach(function (n, i) {
      var node = map[n.id];
      if (!node) return;
      var text =
        '<text class="fc-text" x="' + node.cx + '" text-anchor="middle">' +
        node.lines
          .map(function (line, li) {
            var y = node.cy - ((node.lines.length - 1) * lineH) / 2 + 4.4 + li * lineH;
            return '<tspan x="' + node.cx + '" y="' + y.toFixed(2) + '">' + esc(line) + "</tspan>";
          })
          .join("") +
        "</text>";
      parts.push(
        '<g data-flow-key="workflow.nodes.' + i + '" class="fc-node is-' + node.type + '" style="--i:' + i + '">' +
          shapeMarkup(node) +
          text +
        "</g>"
      );
    });

    parts.push("</svg>");
    return (
      '<div class="flowchart-scroll" tabindex="0"><div class="flowchart" style="width:' + width + 'px">' +
      parts.join("") +
      "</div></div>"
    );
  }

  var ICONS = {
    left: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
    right: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>',
    upRight: '<svg class="icon icon-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>'
  };

  /* ------------------------------------------------------------------ */
  /* Page views                                                          */
  /* ------------------------------------------------------------------ */
  function renderNotFound() {
    document.title = t(UI.notFoundTitle) + " — Naufal Alamsyah";
    root.innerHTML =
      '<div class="pd">' +
      '<div class="pd-notfound panel" data-reveal>' +
      '<span class="badge">404</span>' +
      "<h1>" + esc(t(UI.notFoundTitle)) + "</h1>" +
      "<p>" + esc(t(UI.notFoundBody)) + "</p>" +
      '<div class="pd-actions"><a class="btn btn-primary" href="index.html#projects">' + ICONS.left + " " +
      esc(t(UI.backProjects)) + "</a></div>" +
      "</div></div>";
  }

  function renderProject(project, index) {
    var n = projects.length;
    var prev = projects[(index - 1 + n) % n];
    var next = projects[(index + 1) % n];
    var wf = project.workflow || { nodes: [], edges: [], steps: {} };

    document.title = project.name + " — Naufal Alamsyah";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", plain(localized(project, "blurb")));

    var facts = (feature('projects','facts') ? project.facts || [] : [])
      .map(function (f) {
        return '<li><strong>' + esc(f.value) + "</strong><span>" + esc(localized(f,"label")) + "</span></li>";
      })
      .join("");

    var metaBits = [project.language, project.license, t(UI.updated) + " " + formatDate(project.pushed)]
      .filter(Boolean)
      .map(function (bit, i) {
        return (i ? '<span class="pd-dot" aria-hidden="true">·</span>' : "") + "<span>" + esc(bit) + "</span>";
      })
      .join("");

    var actions = (feature('projects','links') ? project.links || [] : []).filter(link=>webURL(link.url))
      .map(function (link) {
        return (
          '<a class="btn ' + (link.primary ? "btn-primary" : "btn-ghost") + '" href="' + esc(link.url) +
          '" target="_blank" rel="noopener">' + esc(localized(link,"label")) +
          " " + ICONS.upRight + "</a>"
        );
      })
      .join("");

    var about = paragraphs(localized(project, "about"));

    var analysisList = (project.analysis && (project.analysis[I18N.lang] || project.analysis.en)) || [];
    var analysis = analysisList
      .map(function (point, i) {
        return (
          '<article class="panel pd-point" data-reveal="' + (i % 2 ? "right" : "left") + '" style="--reveal-delay:' + (i * 55) + 'ms">' +
          '<span class="pd-point-num" aria-hidden="true">' + String(i + 1).padStart(2, "0") + "</span>" +
          "<h3>" + esc(point.title) + "</h3>" +
          "<p>" + esc(point.text) + "</p></article>"
        );
      })
      .join("");

    var steps = ((wf.steps && (wf.steps[I18N.lang] || wf.steps.en)) || [])
      .map(function (step) {
        return "<li>" + esc(step) + "</li>";
      })
      .join("");

    var usecases = ((wf.usecases && (wf.usecases[I18N.lang] || wf.usecases.en)) || [])
      .map(function (item) {
        return "<li>" + esc(item) + "</li>";
      })
      .join("");

    var tech = (project.tech || [])
      .map(function (item) {
        return '<li class="chip">' + esc(item) + "</li>";
      })
      .join("");

    var presentTypes = {};
    (wf.nodes || []).forEach(function (node) {
      presentTypes[node.type || "process"] = true;
    });
    var legend = ["start", "input", "process", "decision", "output", "end"]
      .filter(function (type) {
        return presentTypes[type];
      })
      .map(function (type) {
        var mark;
        if (type === "start" || type === "end") {
          mark = '<rect class="sw-' + type + '" x="1" y="1.2" width="16" height="9.6" rx="4.8"/>';
        } else if (type === "input" || type === "output") {
          mark = '<path class="sw-' + type + '" d="M5 1.2h13l-3 9.6H2Z"/>';
        } else if (type === "decision") {
          mark = '<path class="sw-' + type + '" d="M9 0.6 17.6 6 9 11.4 0.4 6Z"/>';
        } else {
          mark = '<rect class="sw-' + type + '" x="1" y="1.2" width="16" height="9.6" rx="2.4"/>';
        }
        return (
          '<li><svg class="fc-swatch" viewBox="0 0 18 12" aria-hidden="true">' + mark + "</svg>" +
          esc(t(UI[type])) + "</li>"
        );
      })
      .join("");

    root.innerHTML =
      '<div class="pd">' +
      /* ---------- hero ---------- */
      '<header class="pd-hero">' +
      '<div class="pd-art" data-parallax data-speed="-0.08" aria-hidden="true">' +
      '<svg class="pd-orbit" viewBox="0 0 240 240" fill="none">' +
      '<circle class="orbit-ring orbit-ring--a" cx="120" cy="120" r="108"/>' +
      '<circle class="orbit-ring orbit-ring--b" cx="120" cy="120" r="78"/>' +
      '<circle class="orbit-ring orbit-ring--c" cx="120" cy="120" r="46"/>' +
      '<g class="orbit-spin"><circle class="orbit-dot" cx="120" cy="12" r="3.5"/><path class="orbit-tick" d="M120 2v18M228 120h-18M120 238v-18M12 120h18"/></g>' +
      '<g class="orbit-spin orbit-spin--rev"><circle class="orbit-dot orbit-dot--sm" cx="120" cy="42" r="2.4"/></g>' +
      '<g class="orbit-spin orbit-spin--slow"><path class="orbit-node" d="M120 120l34-34 32 10"/><circle class="orbit-dot" cx="154" cy="86" r="3.5"/><circle class="orbit-dot orbit-dot--sm" cx="186" cy="96" r="2.8"/></g>' +
      '</svg>' +
      '</div>' +
      
      '<nav class="pd-crumbs" aria-label="Breadcrumb"><a href="index.html#projects">' + ICONS.left + " " +
      esc(t(UI.all)) + "</a></nav>" +
      '<span class="badge" data-reveal>' + esc(localized(project, "badge")) + "</span>" +
      '<h1 data-reveal style="--reveal-delay:60ms">' + esc(project.name) + "</h1>" +
      '<p class="pd-tagline" data-reveal style="--reveal-delay:120ms">' + inline(localized(project, "tagline")) + "</p>" +
      '<div class="pd-meta" data-reveal style="--reveal-delay:160ms">' + metaBits + "</div>" +
      '<ul class="pd-facts" data-reveal style="--reveal-delay:200ms">' + facts + "</ul>" +
      '<div class="pd-actions" data-reveal style="--reveal-delay:240ms">' + actions + "</div>" +
      "</header>" +

      /* ---------- about ---------- */
      '<section class="pd-section">' +
      '<span class="section-ghost pd-ghost" data-parallax data-speed="0.07" aria-hidden="true">01</span>' +
      '<h2 class="pd-h2" data-reveal="left"><span class="section-num">01</span>' + esc(t(UI.about)) + "</h2>" +
      '<div class="pd-about" data-reveal="right">' + about + "</div>" +
      "</section>" +

      /* ---------- analysis ---------- */
      '<section class="pd-section">' +
      '<span class="section-ghost pd-ghost" data-parallax data-speed="0.065" aria-hidden="true">02</span>' +
      '<h2 class="pd-h2" data-reveal="left"><span class="section-num">02</span>' + esc(t(UI.analysis)) + "</h2>" +
      '<div class="grid grid-2 pd-analysis">' + analysis + "</div>" +
      "</section>" +

      /* ---------- workflow flowchart ---------- */
      '<section class="pd-section" id="workflow">' +
      '<span class="section-ghost pd-ghost" data-parallax data-speed="0.075" aria-hidden="true">03</span>' +
      '<h2 class="pd-h2" data-reveal="left"><span class="section-num">03</span>' + esc(t(UI.workflow)) + "</h2>" +
      '<p class="pd-sub" data-reveal>' + esc(t(wf.intro)) + "</p>" +
      '<div class="panel flow-panel" data-reveal="scale">' +
      '<div class="flow-head">' +
      "<h3>" + esc(t(wf.title)) + "</h3>" +
      '<ul class="flow-legend" aria-label="Legend">' + legend + "</ul>" +
      "</div>" +
      buildFlowchart(project) +
      (usecases
        ? '<div class="flow-usecases"><h4>' + esc(t(UI.usecases)) + '</h4><ul class="flow-use-list">' +
          usecases + "</ul></div>"
        : "") +
      '<div class="flow-steps-wrap"><h4>' + esc(t(UI.steps)) + "</h4>" +
      '<ol class="flow-steps">' + steps + "</ol></div>" +
      "</div>" +
      "</section>" +

      /* ---------- stack ---------- */
      '<section class="pd-section">' +
      '<span class="section-ghost pd-ghost" data-parallax data-speed="0.07" aria-hidden="true">04</span>' +
      '<h2 class="pd-h2" data-reveal="left"><span class="section-num">04</span>' + esc(t(UI.stack)) + "</h2>" +
      '<ul class="chips pd-tech" data-reveal="scale">' + tech + "</ul>" +
      "</section>" +

      /* ---------- prev / next ---------- */
      '<nav class="pd-pager" aria-label="Project navigation">' +
      '<a class="pd-pager-link is-prev" data-reveal="left" href="project.html?p=' + encodeURIComponent(prev.slug) +
      '" data-cursor-en="' + esc(t(UI.open)) + '" data-cursor-id="' + esc(t(UI.open)) + '">' +
      '<span class="pd-pager-label">' + ICONS.left + " " + esc(t(UI.previous)) + "</span>" +
      "<strong>" + esc(prev.name) + "</strong></a>" +
      '<a class="pd-pager-link is-next" data-reveal="right" href="project.html?p=' + encodeURIComponent(next.slug) +
      '" data-cursor-en="' + esc(t(UI.open)) + '" data-cursor-id="' + esc(t(UI.open)) + '">' +
      '<span class="pd-pager-label">' + esc(t(UI.next)) + " " + ICONS.right + "</span>" +
      "<strong>" + esc(next.name) + "</strong></a>" +
      "</nav>" +
      "</div>";
  }

  function activateReveal() {
    var els = root.querySelectorAll("[data-reveal]");
    var reduce =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add("will-reveal");
      } else {
        el.classList.add("will-reveal");
        io.observe(el);
      }
    });
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          els.forEach(function (el) {
            if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
              el.classList.add("is-visible");
            }
          });
        });
      });
    }
  }

  function renderLoadError() {
    document.title = t(UI.loadErrorTitle) + " — Naufal Alamsyah";
    root.innerHTML =
      '<div class="pd">' +
      '<div class="pd-notfound panel" data-reveal>' +
      '<span class="badge">!</span>' +
      "<h1>" + esc(t(UI.loadErrorTitle)) + "</h1>" +
      "<p>" + esc(t(UI.loadErrorBody)) + "</p>" +
      '<div class="pd-actions"><a class="btn btn-primary" href="index.html#projects">' + ICONS.left + " " +
      esc(t(UI.backProjects)) + "</a></div>" +
      "</div></div>";
  }

  function render() {
    if (!loaded) return;
    if (loadFailed) {
      renderLoadError();
    } else {
      var params = new URLSearchParams(window.location.search);
      var slug = params.get("p") || "";
      var index = -1;
      for (var i = 0; i < projects.length; i++) {
        if (projects[i].slug === slug) {
          index = i;
          break;
        }
      }
      if (index !== -1) {
        renderProject(projects[index], index);
        setupProject(root,projects[index],I18N.lang);
        editDetail(projects[index],index);
      } else {
        /* Unknown or missing ?p= shows an explicit 404 for bad slugs. */
        renderNotFound();
      }
    }
    activateReveal();
    if (window.PortfolioParallax) window.PortfolioParallax.refresh();
    if (window.PortfolioScrollbar) window.PortfolioScrollbar.refresh();
  }

  I18N.on(render);

  // Apply Studio's flat edit keys without replacing sibling translations or layout metadata.
  function setLeaf(project,path,value){
    const parts=path.split('.');
    if(parts.some(k=>['__proto__','prototype','constructor'].includes(k)))return;
    const key=parts.pop();
    let obj=project;
    for(const part of parts){
      if(!obj||!Object.hasOwn(obj,part))return;
      obj=obj[part];
    }
    if(obj&&Object.hasOwn(obj,key)&&typeof obj[key]==='string')obj[key]=value;
  }

  function editDetail(project,index){
    const row=window.__gitaraProjects?.[index];
    if(!row||new URLSearchParams(location.search).get('gitara-mode')!=='edit')return;
    const lang=I18N.lang==='id'?'id':'en';
    function bind(el,path){
      if(!el||typeof row[path]!=='string')return;
      el.dataset.gitara=path;
      el.addEventListener('input',()=>setLeaf(project,path,row[path]=el.innerText));
    }
    const meta=Array.from(root.querySelectorAll('.pd-meta span:not(.pd-dot)'));
    for(const key of ['language','license','pushed']){
      if(project[key]||key==='pushed')bind(meta.shift(),key);
    }
    root.querySelectorAll('.pd-facts li').forEach((li,i)=>{
      bind(li.querySelector('strong'),'facts.'+i+'.value');
      bind(li.querySelector('span'),'facts.'+i+'.label_'+lang);
    });
    const links=Array.from(root.querySelectorAll('.pd-actions a'));
    (project.links||[]).forEach((link,i)=>{
      if(!webURL(link.url))return;
      const anchor=links.shift();
      if(!anchor)return;
      const label=document.createElement('span');
      if(anchor.firstChild?.nodeType===Node.TEXT_NODE)anchor.firstChild.replaceWith(label);
      else anchor.prepend(label);
      label.textContent=localized(link,'label');
      bind(label,'links.'+i+'.label_'+lang);
      const path='links.'+i+'.url';
      if(typeof row[path]!=='string')return;
      const url=document.createElement('span');
      url.style.cssText='flex-basis:100%;overflow-wrap:anywhere;font:14px monospace';
      url.setAttribute('aria-label','URL · '+label.textContent);
      url.textContent=link.url;
      bind(url,path);
      anchor.after(url);
    });
    root.querySelectorAll('.pd-point').forEach((card,i)=>{
      const base='analysis.'+lang+'.'+i+'.';
      bind(card.querySelector('h3'),base+'title');
      bind(card.querySelector('p'),base+'text');
    });
    bind(root.querySelector('#workflow .pd-sub'),'workflow.intro.'+lang);
    bind(root.querySelector('.flow-head h3'),'workflow.title.'+lang);
    for(const [selector,base] of [['.flow-steps','workflow.steps.'+lang],['.flow-use-list','workflow.usecases.'+lang],['.pd-tech','tech']]){
      root.querySelectorAll(selector+' li').forEach((li,i)=>bind(li,base+'.'+i));
    }
    // HTML overlay keeps SVG symbols and connectors intact while typing.
    editChart();
    function editChart(){
      const chart=root.querySelector('.flowchart');
      if(!chart)return;
      chart.style.position='relative';
      chart.querySelectorAll('[data-flow-key]').forEach(shape=>{
        const path=shape.dataset.flowKey+'.label.'+lang;
        if(typeof row[path]!=='string')return;
        const editor=document.createElement('span');
        editor.style.cssText='position:absolute;display:none;background:Canvas;color:CanvasText;padding:6px;overflow-wrap:anywhere;z-index:3';
        chart.append(editor);
        bind(editor,path);
        shape.style.cssText+=';cursor:text;pointer-events:all';
        shape.setAttribute('tabindex','0');
        function edit(){
          const rect=shape.getBoundingClientRect(),box=chart.getBoundingClientRect();
          const width=Math.max(140,rect.width);
          Object.assign(editor.style,{display:'block',width:width+'px',left:Math.max(0,Math.min(box.width-width,rect.left-box.left))+'px',top:(rect.top-box.top)+'px'});
          editor.focus();
        }
        shape.onclick=edit;
        shape.onkeydown=e=>{if(e.key==='Enter')edit()};
        editor.onblur=()=>{
          editor.style.display='none';
          const scroll=chart.parentElement,offset=scroll.scrollLeft;
          scroll.outerHTML=buildFlowchart(project);
          root.querySelector('.flowchart-scroll').scrollLeft=offset;
          editChart();
        };
      });
    }
  }

  function applyDraft(){
    if(!Array.isArray(window.__gitaraProjects))return
    const original=new Map(projects.map(row=>[row.slug,row]))
    projects=window.__gitaraProjects.map(row=>{
      const project=structuredClone(original.get(row.slug)||{});
      for(const [key,value] of Object.entries(row)){
        if(key.includes('.'))setLeaf(project,key,value);
        else project[key]=value;
      }
      return project;
    })
  }
  if(window.parent!==window)window.addEventListener('gitara:projects',()=>{
    if(loaded){applyDraft();render()}
  })
  var projectData = window.PortfolioData;
  if (projectData && projectData.load) {
    Promise.all([projectData.load(),settings])
      .then(function ([list]) {
        projects = Array.isArray(list) ? list : [];
        applyDraft();
        loaded = true;
        render();
      })
      .catch(function () {
        loadFailed = true;
        loaded = true;
        render();
      });
  } else {
    loadFailed = true;
    loaded = true;
    render();
  }
})();
