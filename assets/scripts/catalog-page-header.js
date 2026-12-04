// Catalog page (catalog/index.html): the page header shows the catalog's current page.
// The catalog (<opendata-catalog page-header="false">, version 2.0+) doesn't show its own page
// header and sends it in the "page-header-change" event on every page change:
//   event.detail = { title, perex, breadcrumbs: [{ title, url }],
//                    partOf, facts, documentation, guide }
//   breadcrumbs: the trail below "Katalog datových sad", url "#/datasets/…" or null for the
//   current page; empty on the dataset list.
//   The rest of a dataset's header (design Detail.dc.html), null / empty elsewhere:
//   partOf { title, url } ("Součást: …"), facts [{ kind: frequency|files|children, text }],
//   documentation (URL, "Otevřít dokumentaci"), guide { title, url } (Průvodce daty article).
// This script fills the header from _includes/page-header.html:
// - breadcrumbs: Úvod > Katalog datových sad > the catalog's trail
// - title (H1) and the browser tab title ("<title> :: <site title>")
// - perex: the catalog's (e.g. the dataset's description); on the dataset list the portal's own
//   perex from catalog/index.html stays (the catalog's is generic, it serves other
//   organizations too)
// - below the perex: "Součást", facts, documentation, the card of the Průvodce daty article
//   (icons from <template id="catalog-header-icons"> in catalog/index.html)
// Without the event (older catalog, no JavaScript) the header stays as rendered.
// Load it before the catalog's script, so no event is missed.
(function () {
  "use strict";

  var catalog = document.querySelector("opendata-catalog");
  var header = document.querySelector(".page-header__inner");
  if (!catalog || !header) return;

  var list = header.querySelector(".breadcrumbs__list");
  var titleEl = header.querySelector(".page-header__title");
  var perexEl = header.querySelector(".page-header__perex");
  if (!list || !titleEl) return;

  // "Úvod" with its link and chevron, rendered by _includes/breadcrumbs.html
  var home = list.firstElementChild.cloneNode(true);
  var chevron = home.querySelector("svg");

  // The portal's own perex and the site title (part of <title> after " :: ")
  var portalPerex = perexEl ? perexEl.textContent : null;
  var siteTitle = document.title.split(" :: ").pop();

  function crumb(title, url) {
    var li = document.createElement("li");
    li.className = "breadcrumbs__item";
    if (url) {
      var a = document.createElement("a");
      a.className = "breadcrumbs__link";
      a.href = url;
      a.textContent = title; // titles come from the catalog's data: text, never HTML
      li.appendChild(a);
      if (chevron) li.appendChild(chevron.cloneNode(true));
    } else {
      li.setAttribute("aria-current", "page");
      li.textContent = title;
    }
    return li;
  }

  // --- The rest of a dataset's header -------------------------------------------------
  var icons = document.getElementById("catalog-header-icons");
  var FACT_ICONS = { frequency: "clock", files: "file-earmark-text", children: "folder2-open" };
  var extras = [];

  // The theme IRIs are on the production site (themes-prefix, e.g. https://data.mf.gov.cz/topics/)
  var siteOrigin = null;
  try {
    siteOrigin = new URL(catalog.getAttribute("themes-prefix") || "").origin;
  } catch (e) {
    // no prefix: links stay as they are
  }

  // The article on this website: …/topics/monitor (old address, redirected by nginx) and
  // …/pruvodce-daty/monitor/ become /pruvodce-daty/monitor/, so they work locally too
  function localUrl(url) {
    try {
      var parsed = new URL(url);
      if (parsed.origin !== siteOrigin) return url;
      var topic = parsed.pathname.match(/^\/topics\/([^/]+?)(\.html)?\/?$/);
      return topic ? "/pruvodce-daty/" + topic[1] + "/" : parsed.pathname + parsed.hash;
    } catch (e) {
      return url;
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text; // texts come from the catalog's data: text, never HTML
    return node;
  }

  function icon(name) {
    var svg = icons && icons.content.querySelector(".icon-" + name);
    return svg ? svg.cloneNode(true) : document.createTextNode("");
  }

  function setExtras(detail) {
    extras.forEach(function (node) {
      node.remove();
    });
    extras = [];

    if (detail.partOf) {
      var partOf = el("a", "catalog-header__part-of");
      partOf.href = detail.partOf.url;
      partOf.append(icon("folder2-open"), "Součást: " + detail.partOf.title);
      extras.push(partOf);
    }

    var facts = detail.facts || [];
    if (detail.documentation || facts.length) {
      var meta = el("div", "catalog-header__meta");
      if (detail.documentation) {
        var doc = el("a", "button button--outline", "Otevřít dokumentaci");
        doc.href = detail.documentation;
        doc.target = "_blank";
        doc.rel = "noopener";
        doc.append(icon("box-arrow-up-right"));
        meta.append(doc);
      }
      facts.forEach(function (fact) {
        var item = el("span", "catalog-header__fact");
        item.append(icon(FACT_ICONS[fact.kind] || "file-earmark-text"), fact.text);
        meta.append(item);
      });
      extras.push(meta);
    }

    if (detail.guide) {
      var guide = el("a", "catalog-header__guide");
      guide.href = localUrl(detail.guide.url);
      var badge = el("span", "catalog-header__guide-icon");
      badge.append(icon("journal-text"));
      var text = el("span", "catalog-header__guide-text");
      text.append(
        el("span", "catalog-header__guide-label", "Více o těchto datech v Průvodci daty"),
        el("span", "catalog-header__guide-title", detail.guide.title)
      );
      guide.append(badge, text, icon("arrow-right"));
      extras.push(guide);
    }

    extras.forEach(function (node) {
      header.appendChild(node);
    });
  }

  function setPerex(text) {
    if (!text) {
      if (perexEl) perexEl.hidden = true;
      return;
    }
    if (!perexEl) {
      perexEl = document.createElement("p");
      perexEl.className = "page-header__perex";
      titleEl.insertAdjacentElement("afterend", perexEl);
    }
    perexEl.textContent = text;
    perexEl.hidden = false;
  }

  catalog.addEventListener("page-header-change", function (event) {
    var detail = event.detail || {};
    var trail = detail.breadcrumbs || [];
    var onList = trail.length === 0;

    // Breadcrumbs
    var crumbs = [home.cloneNode(true), crumb("Katalog datových sad", onList ? null : "#/")];
    trail.forEach(function (item) {
      crumbs.push(crumb(item.title, item.url));
    });
    list.textContent = "";
    crumbs.forEach(function (li) {
      list.appendChild(li);
    });

    // Title (H1 and browser tab)
    if (detail.title) {
      titleEl.textContent = detail.title;
      document.title = detail.title + " :: " + siteTitle;
    }

    // Perex
    setPerex(onList && portalPerex ? portalPerex : detail.perex);

    // "Součást", facts, documentation, Průvodce daty
    setExtras(detail);
  });
})();
