/* Renders the lightweight detail page (detail.html?type=<kind>&id=<ref>)
   for stops on the Skills / Experience / Projects paths. Kinds: category,
   skill, experience and stack. Bilingual (EN / ID), no dependencies beyond
   path-data.js and the project list fetched by app.js. */
(function () {
  "use strict";

  var root = document.getElementById("detail-root");
  if (!root) return;

  var I18N = window.PortfolioI18n || {
    lang: "en",
    t: function (obj) {
      if (obj == null) return "";
      if (typeof obj === "string") return obj;
      return obj.en || "";
    },
    on: function () {}
  };
  var UI = {
    kinds: {
      category: { en: "Category", id: "Kategori" },
      skill: { en: "Skill", id: "Keahlian" },
      experience: { en: "Experience", id: "Pengalaman" },
      stack: { en: "Stack", id: "Stack" }
    },
    back: {
      category: { en: "All skills", id: "Semua keahlian" },
      skill: { en: "All skills", id: "Semua keahlian" },
      experience: { en: "All experience", id: "Semua pengalaman" },
      stack: { en: "All projects", id: "Semua proyek" }
    },
    backHome: { en: "Back to portfolio", id: "Kembali ke portofolio" },
    open: { en: "Open", id: "Buka" },
    openProject: { en: "Open project", id: "Buka proyek" },
    openSkill: { en: "Open skill", id: "Buka keahlian" },
    openExperience: { en: "Open experience", id: "Buka pengalaman" },
    skillsIn: { en: "Skills in this category", id: "Keahlian di kategori ini" },
    relatedProjects: { en: "Projects using it", id: "Proyek yang memakainya" },
    relatedExperiences: { en: "Roles using it", id: "Peran yang memakainya" },
    stackProjects: { en: "Projects using this stack", id: "Proyek yang memakai stack ini" },
    responsibilities: { en: "Responsibilities", id: "Tanggung jawab" },
    skillsUsed: { en: "Skills applied", id: "Keahlian yang dipakai" },
    period: { en: "Period", id: "Periode" },
    organization: { en: "Organization", id: "Organisasi" },
    location: { en: "Location", id: "Lokasi" },
    type: { en: "Type", id: "Tipe" },
    skillCount: { en: ["skill", "skills"], id: ["keahlian", "keahlian"] },
    projectCount: { en: ["project", "projects"], id: ["proyek", "proyek"] },
    roleCount: { en: ["role", "roles"], id: ["peran", "peran"] },
    usedIn: { en: "Used in", id: "Dipakai di" },
    noneProjects: { en: "Not linked to a featured project yet.", id: "Belum tertaut ke proyek unggulan." },
    noneRoles: { en: "No roles linked yet.", id: "Belum ada peran yang tertaut." },
    notFoundTitle: { en: "Page not found", id: "Halaman tidak ditemukan" },
    notFoundBody: {
      en: "This detail link doesn't match any category, skill, experience or stack stop. Head back and pick a stop on the path.",
      id: "Tautan detail ini tidak cocok dengan kategori, keahlian, pengalaman, atau stack mana pun. Kembali dan pilih simpul di jalurnya."
    },
    sectionProject: { en: "Project", id: "Proyek" },
    sectionSkill: { en: "Skill", id: "Keahlian" },
    sectionExperience: { en: "Experience", id: "Pengalaman" },
    sectionCategory: { en: "Category", id: "Kategori" },
    sectionStack: { en: "Stack", id: "Stack" }
  };
  var ICONS = {
    left: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
    upRight:
      '<svg class="icon icon-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>'
  };
  var HASH = {
    category: "index.html#skills",
    skill: "index.html#skills",
    experience: "index.html#experience",
    stack: "index.html#projects"
  };
  var ORBIT =
    '<div class="pd-art" data-parallax data-speed="-0.08" aria-hidden="true">' +
    '<svg class="pd-orbit" viewBox="0 0 240 240" fill="none">' +
    '<circle class="orbit-ring orbit-ring--a" cx="120" cy="120" r="108"/>' +
    '<circle class="orbit-ring orbit-ring--b" cx="120" cy="120" r="78"/>' +
    '<circle class="orbit-ring orbit-ring--c" cx="120" cy="120" r="46"/>' +
    '<g class="orbit-spin"><circle class="orbit-dot" cx="120" cy="12" r="3.5"/><path class="orbit-tick" d="M120 2v18M228 120h-18M120 238v-18M12 120h18"/></g>' +
    '<g class="orbit-spin orbit-spin--rev"><circle class="orbit-dot orbit-dot--sm" cx="120" cy="42" r="2.4"/></g>' +
    '<g class="orbit-spin orbit-spin--slow"><path class="orbit-node" d="M120 120l34-34 32 10"/><circle class="orbit-dot" cx="154" cy="86" r="3.5"/><circle class="orbit-dot orbit-dot--sm" cx="186" cy="96" r="2.8"/></g>' +
    "</svg>" +
    "</div>";

  var projects = [];

  function t(obj) {
    return I18N.t(obj);
  }
  function countText(n, forms) {
    var pair = forms[lang()] || forms.en;
    return n + " " + (n === 1 ? pair[0] : pair[1]);
  }
  function lang() {
    return I18N.lang === "id" ? "id" : "en";
  }
  function pick(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return value;
    return value[lang()] !== undefined ? value[lang()] : value.en || "";
  }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function detailHref(type, id) {
    return "detail.html?type=" + encodeURIComponent(type) + "&id=" + encodeURIComponent(id);
  }
  function projectHref(slug) {
    return "project.html?p=" + encodeURIComponent(slug);
  }
  function projectBySlug(slug) {
    for (var i = 0; i < projects.length; i++) {
      if (projects[i] && projects[i].slug === slug) return projects[i];
    }
    return null;
  }
  function projectLink(slug) {
    var p = projectBySlug(slug);
    if (!p) return "";
    return linkCard(
      projectHref(slug),
      t(UI.sectionProject),
      p.name || slug,
      [pick(p.badge), p.language].filter(Boolean).join(" \u00b7 "),
      t(UI.openProject)
    );
  }
  function skillLink(id) {
    var data = window.PortfolioPathData || {};
    var s = data.skills && data.skills[id];
    if (!s) return "";
    var cat = data.categories && data.categories[s.category];
    return linkCard(
      detailHref("skill", id),
      t(UI.sectionSkill),
      s.name || id,
      cat ? pick(cat.name) : "",
      t(UI.openSkill)
    );
  }
  function experienceLink(id) {
    var data = window.PortfolioPathData || {};
    var e = data.experiences && data.experiences[id];
    if (!e) return "";
    return linkCard(
      detailHref("experience", id),
      t(UI.sectionExperience),
      pick(e.title) || id,
      [e.org, pick(e.period)].filter(Boolean).join(" \u00b7 "),
      t(UI.openExperience)
    );
  }
  function linkCard(href, kicker, title, meta, cursor) {
    return (
      '<li class="dt-item" data-reveal>' +
      '<a class="dt-link panel" href="' + esc(href) + '" data-cursor-en="' + esc(cursor) + '" data-cursor-id="' + esc(cursor) + '">' +
      '<span class="dt-link-kicker">' + esc(kicker) + "</span>" +
      "<strong>" + esc(title) + "</strong>" +
      (meta ? '<span class="dt-link-meta">' + esc(meta) + "</span>" : "") +
      '<span class="dt-link-arrow" aria-hidden="true">' + ICONS.upRight + "</span>" +
      "</a></li>"
    );
  }
  function chipLink(href, label) {
    return (
      '<li><a class="dt-chip" href="' + esc(href) + '" data-cursor-en="' + esc(t(UI.openSkill)) +
      '" data-cursor-id="' + esc(t(UI.openSkill)) + '">' + esc(label) + "</a></li>"
    );
  }
  function linkList(items, emptyText) {
    var list = items.filter(Boolean);
    if (!list.length) return '<p class="dt-empty">' + esc(emptyText) + "</p>";
    return '<ul class="dt-list">' + list.join("") + "</ul>";
  }
  function section(num, title, body) {
    return (
      '<section class="pd-section dt-section">' +
      '<span class="section-ghost pd-ghost" data-parallax data-speed="0.07" aria-hidden="true">' + num + "</span>" +
      '<h2 class="pd-h2" data-reveal="left"><span class="section-num">' + num + "</span>" + esc(title) + "</h2>" +
      '<div class="dt-body" data-reveal>' + body + "</div>" +
      "</section>"
    );
  }
  function metaBits(bits) {
    return bits
      .filter(Boolean)
      .map(function (bit, i) {
        return (i ? '<span class="pd-dot" aria-hidden="true">\u2022</span>' : "") + "<span>" + bit + "</span>";
      })
      .join("");
  }
  function factsMarkup(facts) {
    return (
      '<ul class="pd-facts" data-reveal style="--reveal-delay:200ms">' +
      facts
        .filter(function (f) {
          return f && f.value;
        })
        .map(function (f) {
          return "<li><strong>" + esc(f.value) + "</strong><span>" + esc(f.label) + "</span></li>";
        })
        .join("") +
      "</ul>"
    );
  }

  function setBack(kind) {
    var back = document.getElementById("detail-back");
    var label = document.getElementById("detail-back-label");
    if (!back || !label) return;
    var key = kind === "experience" ? "experience" : kind === "stack" ? "stack" : "skill";
    back.setAttribute("href", HASH[key]);
    label.textContent = t(UI.back[key]);
  }

  function setDocumentTitle(title) {
    document.title = title ? title + " - Naufal Alamsyah" : "Detail - Naufal Alamsyah";
  }

  function renderNotFound() {
    setDocumentTitle(t(UI.notFoundTitle));
    setBack("skill");
    root.innerHTML =
      '<div class="pd">' +
      '<div class="pd-notfound panel" data-reveal>' +
      '<span class="badge">404</span>' +
      "<h1>" + esc(t(UI.notFoundTitle)) + "</h1>" +
      "<p>" + esc(t(UI.notFoundBody)) + "</p>" +
      '<div class="pd-actions"><a class="btn btn-primary" href="index.html#skills">' + ICONS.left + " " +
      esc(t(UI.backHome)) + "</a></div>" +
      "</div></div>";
  }

  function shell(kind, backHref, title, badge, summary, metaHtml, factsHtml, actionsHtml, sectionsHtml) {
    return (
      '<div class="pd dt">' +
      '<header class="pd-hero dt-hero">' +
      ORBIT +
      '<nav class="pd-crumbs" aria-label="Breadcrumb"><a href="' + esc(backHref) + '">' + ICONS.left + " " +
      esc(t(UI.back[kind])) + "</a></nav>" +
      '<span class="badge">' + esc(badge) + "</span>" +
      '<h1 data-reveal style="--reveal-delay:60ms">' + esc(title) + "</h1>" +
      (summary ? '<p class="pd-tagline" data-reveal style="--reveal-delay:120ms">' + esc(summary) + "</p>" : "") +
      (metaHtml ? '<div class="pd-meta" data-reveal style="--reveal-delay:160ms">' + metaHtml + "</div>" : "") +
      factsHtml +
      (actionsHtml ? '<div class="pd-actions" data-reveal style="--reveal-delay:240ms">' + actionsHtml + "</div>" : "") +
      "</header>" +
      sectionsHtml +
      "</div>"
    );
  }

  function renderCategory(ref, data) {
    var entry = data.categories && data.categories[ref];
    if (!entry) return renderNotFound();
    var title = pick(entry.name);
    setDocumentTitle(title);
    setBack("category");
    var skills = entry.skills || [];
    var body = linkList(
      skills.map(skillLink),
      ""
    );
    root.innerHTML = shell(
      "category",
      HASH.category,
      title,
      t(UI.kinds.category),
      pick(entry.summary),
      metaBits([countText(skills.length, UI.skillCount)]),
      "",
      "",
      section("01", t(UI.skillsIn), body)
    );
  }

  function renderSkill(ref, data) {
    var entry = data.skills && data.skills[ref];
    if (!entry) return renderNotFound();
    setDocumentTitle(entry.name);
    setBack("skill");
    var cat = data.categories && data.categories[entry.category];
    var meta = [];
    if (cat) {
      meta.push(
        '<a class="dt-inline-link" href="' + detailHref("category", entry.category) + '">' + esc(pick(cat.name)) + "</a>"
      );
    }
    var projCount = (entry.projects || []).length;
    var expCount = (entry.experiences || []).length;
    meta.push(countText(projCount, UI.projectCount));
    if (expCount) meta.push(countText(expCount, UI.roleCount));
    var sections = "";
    var projBody = linkList((entry.projects || []).map(projectLink), t(UI.noneProjects));
    sections += section("01", t(UI.relatedProjects), projBody);
    if (entry.experiences && entry.experiences.length) {
      var expBody = linkList(entry.experiences.map(experienceLink), t(UI.noneRoles));
      sections += section("02", t(UI.relatedExperiences), expBody);
    } else {
      sections += section(
        "02",
        t(UI.relatedExperiences),
        '<p class="dt-empty">' + esc(t(UI.noneRoles)) + "</p>"
      );
    }
    root.innerHTML = shell(
      "skill",
      HASH.skill,
      entry.name,
      t(UI.kinds.skill),
      pick(entry.summary),
      metaBits(meta),
      "",
      "",
      sections
    );
  }

  function renderExperience(ref, data) {
    var entry = data.experiences && data.experiences[ref];
    if (!entry) return renderNotFound();
    var title = pick(entry.title);
    setDocumentTitle(title);
    setBack("experience");
    var period = pick(entry.period);
    var location = pick(entry.location);
    var type = pick(entry.type);
    var facts = factsMarkup([
      { value: period, label: t(UI.period) },
      { value: entry.org, label: t(UI.organization) },
      { value: location, label: t(UI.location) },
      { value: type, label: t(UI.type) }
    ]);
    var bullets = pick(entry.bullets) || [];
    var bulletsHtml = Array.isArray(bullets)
      ? '<ul class="bullets dt-bullets">' + bullets.map(function (b) {
          return "<li>" + esc(b) + "</li>";
        }).join("") + "</ul>"
      : "";
    var skills = entry.skills || [];
    var skillsHtml = '<ul class="dt-chips">' + skills.map(function (id) {
      var s = data.skills && data.skills[id];
      if (!s) return "";
      return chipLink(detailHref("skill", id), s.name || id);
    }).join("") + "</ul>";
    root.innerHTML = shell(
      "experience",
      HASH.experience,
      title,
      t(UI.kinds.experience),
      pick(entry.summary),
      metaBits([esc(entry.org || ""), esc(period)]),
      facts,
      "",
      section("01", t(UI.responsibilities), bulletsHtml) +
        section("02", t(UI.skillsUsed), skillsHtml)
    );
  }

  function renderStack(ref, data) {
    var entry = data.stacks && data.stacks[ref];
    if (!entry) return renderNotFound();
    setDocumentTitle(entry.name);
    setBack("stack");
    var slugs = entry.projects || [];
    var names = slugs
      .map(function (slug) {
        var p = projectBySlug(slug);
        return p ? p.name : slug;
      })
      .filter(Boolean);
    var meta = names.length ? t(UI.usedIn) + " " + names.join(" \u00b7 ") : "";
    var links = slugs.map(projectLink);
    if (!links.length) {
      links = slugs.map(function (slug) {
        return linkCard(projectHref(slug), t(UI.sectionProject), slug, "", t(UI.openProject));
      });
    }
    root.innerHTML = shell(
      "stack",
      HASH.stack,
      entry.name,
      t(UI.kinds.stack),
      pick(entry.summary),
      metaBits([esc(meta)]),
      "",
      "",
      section("01", t(UI.stackProjects), linkList(links, t(UI.noneProjects)))
    );
  }

  function render() {
    var params = new URLSearchParams(window.location.search);
    var type = params.get("type") || "";
    var id = params.get("id") || "";
    var data = window.PortfolioPathData || {};
    if (!type || !id) {
      renderNotFound();
    } else if (type === "category") {
      renderCategory(id, data);
    } else if (type === "skill") {
      renderSkill(id, data);
    } else if (type === "experience") {
      renderExperience(id, data);
    } else if (type === "stack") {
      renderStack(id, data);
    } else {
      renderNotFound();
    }
    activateReveal();
    if (window.PortfolioParallax) window.PortfolioParallax.refresh();
    if (window.PortfolioScrollbar) window.PortfolioScrollbar.refresh();
  }

  function activateReveal() {
    var els = Array.prototype.slice.call(root.querySelectorAll("[data-reveal]"));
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
      el.classList.add("will-reveal");
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add("is-visible");
      } else {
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

  I18N.on(render);

  var projectData = window.PortfolioData;
  if (projectData && projectData.load) {
    projectData
      .load()
      .then(function (list) {
        projects = Array.isArray(list) ? list : [];
        render();
      })
      .catch(function () {
        projects = [];
        render();
      });
  }
  render();
})();
