/* Non-destructive hydration for the portfolio.
   The original HTML stays in place as an instant fallback; once the JSON files
   in data/ are fetched, values are hydrated in place and repeating sections are
   re-rendered from cloned copies of their original DOM elements. */

import { marked, purifier } from "./markdown.js";

// Preserve the two existing paragraph elements and the language switcher's HTML cache.
function setAboutMarkdown(el, profile, key) {
  const render = value => purifier.sanitize(marked.parseInline(String(value ?? ""), { breaks: true }), {
    ALLOWED_TAGS: ["strong", "em", "a", "code", "del", "br"],
    ALLOWED_ATTR: ["href", "title"], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false
  });
  if (profile[key + "_en"] === undefined && profile[key + "_id"] === undefined && profile[key] === undefined) return;
  setBilingualValues(el, render(profile[key + "_en"] ?? profile[key]), render(profile[key + "_id"] ?? profile[key]));
}

function currentLang() {
  var i18n = window.PortfolioI18n;
  if (i18n && i18n.lang) return i18n.lang;
  return document.documentElement.lang === "id" ? "id" : "en";
}

function hasText(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

function setBilingualValues(el, en, id) {
  if (!el) return;
  if (en === undefined && id === undefined) return;
  en = en == null ? "" : String(en);
  id = id == null ? "" : String(id);
  if (!hasText(en) && !hasText(id)) {
    el.dataset.en = "";
    el.dataset.id = "";
    el.innerHTML = "";
    return;
  }
  if (!hasText(en)) en = id;
  if (!hasText(id)) id = en;
  el.dataset.en = en;
  el.dataset.id = id;
  el.innerHTML = currentLang() === "id" ? el.dataset.id : el.dataset.en;
}

function setBilingual(el, obj, base) {
  if (!el || !obj) return;
  var en = obj[base + "_en"];
  var id = obj[base + "_id"];
  if (en === undefined && id === undefined) {
    if (obj[base] === undefined) return;
    en = obj[base];
    id = obj[base];
  }
  setBilingualValues(el, en, id);
}

function setStaticText(el, value) {
  if (!el || value === undefined || value === null) return;
  if (el.isContentEditable && el.dataset.gitara) return;
  el.textContent = String(value);
}

function setStaticAttr(el, attr, value) {
  if (!el || value === undefined || value === null) return;
  el.setAttribute(attr, String(value));
}

function clearNode(el) {
  while (el && el.firstChild) el.removeChild(el.firstChild);
}

function parseLines(value) {
  if (Array.isArray(value)) {
    return value.map(function (item) {
      return String(item).trim();
    }).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(/\r?\n/).map(function (line) {
      return line.trim();
    }).filter(Boolean);
  }
  return [];
}

function parseTags(value) {
  if (Array.isArray(value)) {
    return value.map(function (item) {
      return String(item).trim();
    }).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map(function (item) {
      return item.trim();
    }).filter(Boolean);
  }
  return [];
}

function cleanClone(node, dataReveal) {
  var clone = node.cloneNode(true);
  clone.classList.remove("will-reveal", "is-visible", "is-current");
  if (clone.style) clone.style.removeProperty("--reveal-delay");
  if (dataReveal) clone.setAttribute("data-reveal", dataReveal);
  return clone;
}

function revealDirection(template, index) {
  var base = (template.getAttribute("data-reveal") || "left").toLowerCase();
  var startLeft = base !== "right";
  var left = index % 2 === 0 ? startLeft : !startLeft;
  return left ? "left" : "right";
}

function splitString(value) {
  if (value === undefined || value === null) return "";
  return Array.isArray(value) ? value.join("|") : String(value);
}

/* ------------------------------- profile ------------------------------- */

function applyProfile(profile) {
  if (!profile || typeof profile !== "object") return;

  if (profile.site_name !== undefined) {
    setStaticText(document.querySelector(".brand-text"), profile.site_name);
    var titleRole = hasText(profile.role_en) ? profile.role_en : profile.role_id;
    if (hasText(titleRole)) {
      document.title = profile.site_name + " — " + titleRole;
    } else if (profile.full_name !== undefined) {
      document.title = profile.site_name + " — " + profile.full_name;
    }
  }

  var navMap = {
    about: "nav_about",
    skills: "nav_skills",
    experience: "nav_experience",
    projects: "nav_projects",
    contact: "nav_contact"
  };
  Object.keys(navMap).forEach(function (anchor) {
    setBilingual(
      document.querySelector('.nav-links a[href="#' + anchor + '"]'),
      profile,
      navMap[anchor]
    );
  });

  var heroPhoto = document.querySelector(".hero-photo");
  if (heroPhoto && profile.portrait_image !== undefined) {
    heroPhoto.setAttribute("src", profile.portrait_image);
  }
  if (heroPhoto && profile.full_name !== undefined) {
    heroPhoto.setAttribute("alt", profile.full_name);
  }

  var typewriter = document.querySelector(".typewriter");
  if (typewriter && (profile.typewriter_en !== undefined || profile.typewriter_id !== undefined)) {
    var wordsEn = splitString(profile.typewriter_en);
    var wordsId = splitString(profile.typewriter_id);
    if (!hasText(wordsEn)) wordsEn = wordsId;
    if (!hasText(wordsId)) wordsId = wordsEn;
    typewriter.setAttribute("data-words", wordsEn);
    typewriter.setAttribute("data-words-id", wordsId);
  }

  setStaticText(document.querySelector(".hero-name"), profile.full_name);
  setBilingual(document.querySelector(".hero-copy .lead"), profile, "tagline");
  setBilingual(document.querySelector(".hero-copy .meta"), profile, "location");
  setBilingual(
    document.querySelector(".hero-actions .btn-primary span"),
    profile,
    "hero_cta"
  );

  var heroPrimary = document.querySelector(".hero-actions .btn-primary");
  if (heroPrimary && profile.email !== undefined) {
    heroPrimary.setAttribute("href", "mailto:" + profile.email);
  }
  var heroGithub = document.querySelector('.hero-actions a[href*="github.com"]');
  if (heroGithub && profile.github_url !== undefined) {
    heroGithub.setAttribute("href", profile.github_url);
  }
  var heroLinkedin = document.querySelector('.hero-actions a[href*="linkedin.com"]');
  if (heroLinkedin && profile.linkedin_url !== undefined) {
    heroLinkedin.setAttribute("href", profile.linkedin_url);
  }

  var heroFacts = document.querySelectorAll(".hero-facts li");
  if (heroFacts.length) {
    var fact0 = heroFacts[0];
    if (fact0) {
      setBilingual(fact0.querySelector("strong"), profile, "identity_fact");
      setBilingual(fact0.querySelector("span"), profile, "education_fact");
    }
    var fact1 = heroFacts[1];
    if (fact1) {
      setBilingual(fact1.querySelector("strong"), profile, "currently");
      setStaticText(fact1.querySelector("span"), profile.currently_detail);
    }
    var fact2 = heroFacts[2];
    if (fact2) {
      setBilingual(fact2.querySelector("strong"), profile, "availability");
      setBilingual(fact2.querySelector("span"), profile, "availability_detail");
    }
  }

  setBilingual(
    document.querySelector("#about .section-title [data-id]"),
    profile,
    "about_title"
  );
  var aboutParagraphs = document.querySelectorAll("#about .prose p");
  if (aboutParagraphs.length) {
    setAboutMarkdown(aboutParagraphs[0], profile, "about_lead");
    if (aboutParagraphs.length > 1) {
      setAboutMarkdown(aboutParagraphs[1], profile, "about_body");
    }
  }
  setBilingual(document.querySelector(".cv-show"), profile, "cv_preview");
  setBilingual(document.querySelector(".cv-hide"), profile, "cv_hide");

  var cvDownload = document.querySelector(".cv-actions a[download]");
  if (cvDownload) {
    if (profile.cv_file !== undefined) cvDownload.setAttribute("href", profile.cv_file);
    setBilingual(cvDownload, profile, "cv_download");
  }
  setBilingual(
    document.querySelector("#skills .section-title [data-id]"),
    profile,
    "skills_title"
  );
  setBilingual(
    document.querySelector("#experience .section-title [data-id]"),
    profile,
    "experience_title"
  );
  setBilingual(
    document.querySelector("#projects .section-title [data-id]"),
    profile,
    "projects_title"
  );
  setBilingual(document.querySelector("#projects .section-sub"), profile, "projects_sub");

  var projectsMore = document.querySelector("#projects .projects-more a");
  if (projectsMore && profile.projects_repo_url !== undefined) {
    projectsMore.setAttribute("href", profile.projects_repo_url);
  }
  setBilingual(
    document.querySelector("#projects .projects-more a span"),
    profile,
    "projects_more"
  );

  setBilingual(
    document.querySelector("#organization .section-title [data-id]"),
    profile,
    "organization_title"
  );
  setBilingual(
    document.querySelector("#education .section-title [data-id]"),
    profile,
    "education_title"
  );

  setBilingual(document.querySelector(".contact-eyebrow"), profile, "contact_eyebrow");
  setBilingual(
    document.querySelector("#contact-title [data-id]"),
    profile,
    "contact_title"
  );
  setBilingual(document.querySelector(".contact-card .lead"), profile, "contact_lead");

  var contactFieldLabels = document.querySelectorAll(".contact-form .contact-field span[data-id]");
  if (contactFieldLabels.length) {
    setBilingual(contactFieldLabels[0], profile, "contact_name");
    if (contactFieldLabels.length > 1) {
      setBilingual(contactFieldLabels[1], profile, "contact_message");
    }
  }
  setBilingual(document.querySelector(".contact-channel legend"), profile, "contact_send_via");
  setBilingual(document.querySelector(".contact-submit span[data-id]"), profile, "contact_submit");

  var nameInput = document.querySelector('.contact-form input[name="name"]');
  var emailInput = document.querySelector('.contact-form input[name="email"]');
  var messageInput = document.querySelector('.contact-form textarea[name="message"]');
  if (nameInput && profile.contact_name_placeholder !== undefined) {
    nameInput.setAttribute("placeholder", profile.contact_name_placeholder);
  }
  if (emailInput && profile.contact_email_placeholder !== undefined) {
    emailInput.setAttribute("placeholder", profile.contact_email_placeholder);
  }
  if (messageInput && profile.contact_message_placeholder !== undefined) {
    messageInput.setAttribute("placeholder", profile.contact_message_placeholder);
  }

  var contactItems = document.querySelectorAll(".contact-list li a");
  if (contactItems.length >= 4) {
    if (profile.email !== undefined) {
      contactItems[0].setAttribute("href", "mailto:" + profile.email);
      contactItems[0].textContent = profile.email;
    }
    if (profile.whatsapp_url !== undefined) {
      contactItems[1].setAttribute("href", profile.whatsapp_url);
    }
    if (profile.whatsapp_display !== undefined) {
      contactItems[1].textContent = profile.whatsapp_display;
    }
    if (profile.github_url !== undefined) {
      contactItems[2].setAttribute("href", profile.github_url);
    }
    if (profile.github_display !== undefined) {
      contactItems[2].textContent = profile.github_display;
    }
    if (profile.linkedin_url !== undefined) {
      contactItems[3].setAttribute("href", profile.linkedin_url);
    }
    if (profile.linkedin_display !== undefined) {
      contactItems[3].textContent = profile.linkedin_display;
    }
  }

  if (profile.email !== undefined || profile.whatsapp_url !== undefined) {
    var existing = window.PortfolioContactConfig || {};
    window.PortfolioContactConfig = {
      email: profile.email !== undefined ? profile.email : existing.email,
      whatsappUrl: profile.whatsapp_url !== undefined ? profile.whatsapp_url : existing.whatsappUrl
    };
  }
}

function hydrateTicker(items, track) {
  if (!track) return;
  var list = parseTags(items);
  if (!list.length) return;
  var groups = track.querySelectorAll(".ticker-group");
  if (!groups.length) return;
  var template = groups[0].querySelector("li");
  if (!template) return;
  var tpl = template.cloneNode(true);
  Array.prototype.forEach.call(groups, function (group) {
    clearNode(group);
    list.forEach(function (text) {
      var li = tpl.cloneNode(true);
      li.textContent = text;
      group.appendChild(li);
    });
  });
}

/* -------------------------------- skills ------------------------------- */

function hydrateSkills(items) {
  var section = document.querySelector("#skills");
  if (!section || !Array.isArray(items) || !items.length) return;
  var validItems = items.filter(function (item) {
    if (!item || typeof item !== "object") return false;
    return hasText(item.title_en) || hasText(item.title_id) || hasText(item.title) || parseTags(item.items).length > 0;
  });
  if (!validItems.length) return;
  var container = section.querySelector(".grid");
  if (!container) return;
  var template = container.querySelector(".panel");
  if (!template) return;
  var tplPanel = template.cloneNode(true);
  var tplChip = template.querySelector(".chip");
  tplChip = tplChip ? tplChip.cloneNode(true) : null;
  var frag = document.createDocumentFragment();

  validItems.forEach(function (item, index) {
    var panel = cleanClone(tplPanel, revealDirection(template, index));
    setBilingual(panel.querySelector("h3"), item, "title");
    var ul = panel.querySelector(".chips");
    if (ul) {
      clearNode(ul);
      parseTags(item.items).forEach(function (text) {
        var li = tplChip ? tplChip.cloneNode(true) : document.createElement("li");
        if (!tplChip) li.className = "chip";
        li.textContent = text;
        ul.appendChild(li);
      });
    }
    frag.appendChild(panel);
  });

  clearNode(container);
  container.appendChild(frag);
}

/* ------------------------------ experience ----------------------------- */

function buildBullets(ul, tplBullet, item, key) {
  if (!ul || !item) return;
  var enValue = item[key + "_en"];
  var idValue = item[key + "_id"];
  if (enValue === undefined && idValue === undefined) {
    var legacy = item[key];
    if (legacy === undefined) {
      clearNode(ul);
      ul.hidden = true;
      return;
    }
    enValue = legacy;
    idValue = legacy;
  }
  var enList = parseLines(enValue);
  var idList = parseLines(idValue);
  var count = Math.max(enList.length, idList.length);
  clearNode(ul);
  if (!count) {
    ul.hidden = true;
    return;
  }
  ul.hidden = false;
  for (var i = 0; i < count; i++) {
    if (!hasText(enList[i]) && !hasText(idList[i])) continue;
    var li = tplBullet ? tplBullet.cloneNode(true) : document.createElement("li");
    li.classList.remove("will-reveal", "is-visible");
    setBilingualValues(li, enList[i], idList[i]);
    ul.appendChild(li);
  }
  if (!ul.children.length) ul.hidden = true;
}

function experienceHasContent(item) {
  if (!item || typeof item !== "object") return false;
  var bases = ["role", "period", "org", "tech", "tag"];
  for (var i = 0; i < bases.length; i++) {
    var base = bases[i];
    if (hasText(item[base + "_en"]) || hasText(item[base + "_id"]) || hasText(item[base])) return true;
  }
  return parseLines(item.bullets_en).length > 0 || parseLines(item.bullets_id).length > 0;
}

function hydrateExperience(items) {
  var section = document.querySelector("#experience");
  if (!section || !Array.isArray(items) || !items.length) return;
  var validItems = items.filter(experienceHasContent);
  if (!validItems.length) return;
  var track = section.querySelector(".timeline-track");
  if (!track) return;
  var template = track.querySelector(".entry");
  if (!template) return;
  var tplEntry = template.cloneNode(true);
  var tplBullet = template.querySelector(".bullets li");
  tplBullet = tplBullet ? tplBullet.cloneNode(true) : null;
  var frag = document.createDocumentFragment();

  validItems.forEach(function (item, index) {
    var entry = cleanClone(tplEntry, revealDirection(template, index));
    setBilingual(entry.querySelector("h3"), item, "role");
    setBilingual(entry.querySelector(".entry-period"), item, "period");

    var orgEl = entry.querySelector(".entry-org");
    if (orgEl) {
      var orgSpan = orgEl.querySelector("span:not(.entry-tag)");
      if (!orgSpan) orgSpan = orgEl.querySelector("span");
      if (!orgSpan) {
        orgSpan = document.createElement("span");
        orgEl.appendChild(orgSpan);
      }
      var orgEn = item.org_en !== undefined ? item.org_en : item.org;
      var orgId = item.org_id !== undefined ? item.org_id : orgEn;
      setBilingualValues(orgSpan, orgEn, orgId);

      var tagEl = orgEl.querySelector(".entry-tag");
      var tagEn = item.tag_en || "";
      var tagId = item.tag_id !== undefined ? item.tag_id : tagEn;
      if (tagEn || tagId) {
        if (!tagEl) {
          tagEl = document.createElement("span");
          tagEl.className = "entry-tag";
          orgEl.appendChild(tagEl);
        }
        setBilingualValues(tagEl, tagEn, tagId);
      } else if (tagEl && tagEl.parentNode) {
        tagEl.parentNode.removeChild(tagEl);
      }
    }

    setBilingual(entry.querySelector(".entry-tech"), item, "tech");
    buildBullets(entry.querySelector(".bullets"), tplBullet, item, "bullets");
    frag.appendChild(entry);
  });

  clearNode(track);
  track.appendChild(frag);
}

/* ------------------------ organization / education --------------------- */

function entryHasContent(item) {
  if (!item || typeof item !== "object") return false;
  var bases = ["title", "period", "org", "tech"];
  for (var i = 0; i < bases.length; i++) {
    var base = bases[i];
    if (hasText(item[base + "_en"]) || hasText(item[base + "_id"]) || hasText(item[base])) return true;
  }
  return parseLines(item.bullets_en).length > 0 ||
    parseLines(item.bullets_id).length > 0 ||
    parseLines(item.bullets).length > 0;
}

function hydrateEntries(sectionSelector, items) {
  var section = document.querySelector(sectionSelector);
  if (!section || !Array.isArray(items) || !items.length) return;
  var validItems = items.filter(entryHasContent);
  if (!validItems.length) return;
  var container = section.querySelector(".container");
  if (!container) return;
  var template = container.querySelector("article.entry");
  if (!template) return;
  var tplEntry = template.cloneNode(true);
  var tplBullet = template.querySelector(".bullets li");
  tplBullet = tplBullet ? tplBullet.cloneNode(true) : null;
  var frag = document.createDocumentFragment();

  validItems.forEach(function (item, index) {
    var article = cleanClone(tplEntry, revealDirection(template, index));
    setBilingual(article.querySelector("h3"), item, "title");
    setBilingual(article.querySelector(".entry-period"), item, "period");
    setBilingual(article.querySelector(".entry-org"), item, "org");
    setBilingual(article.querySelector(".entry-tech"), item, "tech");
    buildBullets(article.querySelector(".bullets"), tplBullet, item, "bullets");
    frag.appendChild(article);
  });

  var oldEntries = container.querySelectorAll("article.entry");
  Array.prototype.forEach.call(oldEntries, function (entry) {
    entry.parentNode.removeChild(entry);
  });
  container.appendChild(frag);
}

function waitForAppReady() {
  if (document.readyState !== "loading") return Promise.resolve();
  return new Promise(function (resolve) {
    document.addEventListener("DOMContentLoaded", function () {
      resolve();
    }, { once: true });
  });
}

export async function hydratePortfolio(cms) {
  await waitForAppReady();
  if (!cms || typeof cms.getJSON !== "function") return;

  var results = await Promise.all([
    cms.getJSON("data/profile.json", true).catch(function () { return null; }),
    cms.getJSON("data/projects.json", true).catch(function () { return null; }),
    cms.getJSON("data/skills.json", true).catch(function () { return null; }),
    cms.getJSON("data/experience.json", true).catch(function () { return null; }),
    cms.getJSON("data/organization.json", true).catch(function () { return null; }),
    cms.getJSON("data/education.json", true).catch(function () { return null; })
  ]);

  var profile = results[0];
  var projects = results[1];
  var skills = results[2];
  var experience = results[3];
  var organization = results[4];
  var education = results[5];

  window.PortfolioCMSData = {
    profile: profile,
    projects: projects,
    skills: skills,
    experience: experience,
    organization: organization,
    education: education
  };

  var touched = false;

  if (profile && typeof profile === "object" && !Array.isArray(profile)) {
    applyProfile(profile);
    hydrateTicker(profile.ticker_items, document.querySelector(".ticker-track"));
    if (window.PortfolioI18n && typeof window.PortfolioI18n.on === "function") {
      window.PortfolioI18n.on(function () {
        applyProfile(profile);
      });
    }
    if (window.PortfolioI18n && typeof window.PortfolioI18n.refreshTypewriter === "function") {
      window.PortfolioI18n.refreshTypewriter();
    }
    touched = true;
  }
  if (Array.isArray(skills) && skills.length) {
    hydrateSkills(skills);
    touched = true;
  }
  if (Array.isArray(experience) && experience.length) {
    hydrateExperience(experience);
    touched = true;
  }
  if (Array.isArray(organization) && organization.length) {
    hydrateEntries("#organization", organization);
    touched = true;
  }
  if (Array.isArray(education) && education.length) {
    hydrateEntries("#education", education);
    touched = true;
  }

  if (touched && window.PortfolioApp && typeof window.PortfolioApp.mount === "function") {
    var main = document.querySelector("main");
    if (main) window.PortfolioApp.mount(main);
  }
}
