// Catalog page (catalog/index.html): the page header shows the catalog's current page.
// The catalog (<opendata-catalog page-header="false">, version 2.0+) doesn't show its own page
// header and sends it in the "page-header-change" event on every page change:
//   event.detail = { title, perex, breadcrumbs: [{ title, url }] }
//   breadcrumbs: the trail below "Katalog datových sad", url "#/datasets/…" or null for the
//   current page; empty on the dataset list.
// This script fills the header from _includes/page-header.html:
// - breadcrumbs: Úvod > Katalog datových sad > the catalog's trail
// - title (H1) and the browser tab title ("<title> :: <site title>")
// - perex: the catalog's (e.g. the dataset's description); on the dataset list the portal's own
//   perex from catalog/index.html stays (the catalog's is generic, it serves other
//   organizations too)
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
  });
})();
