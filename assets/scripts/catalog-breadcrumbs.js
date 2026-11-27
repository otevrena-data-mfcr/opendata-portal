// Catalog page (catalog/index.html): the breadcrumbs in the page header continue with the
// catalog's own trail, e.g. Úvod > Katalog datových sad > MONITOR Státní pokladny > Příloha.
// The catalog (<opendata-catalog breadcrumbs="false">, version 2.0+) doesn't show its own
// breadcrumbs and sends its trail in the "breadcrumbs-change" event on every page change:
// event.detail.items = [{ title, url }], url "#/datasets/…" or null for the current page,
// empty on the dataset list. Without the event (older catalog, no JavaScript) the page keeps
// its breadcrumbs from _includes/breadcrumbs.html: Úvod > Katalog datových sad.
// Load it before the catalog's script, so no event is missed.
(function () {
  "use strict";

  var catalog = document.querySelector("opendata-catalog");
  var list = document.querySelector(".page-header .breadcrumbs__list");
  if (!catalog || !list) return;

  // "Úvod" with its link and chevron, rendered by _includes/breadcrumbs.html
  var home = list.firstElementChild.cloneNode(true);
  var chevron = home.querySelector("svg");

  function item(title, url) {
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

  catalog.addEventListener("breadcrumbs-change", function (event) {
    var items = (event.detail && event.detail.items) || [];

    var crumbs = [home.cloneNode(true), item("Katalog datových sad", items.length ? "#/" : null)];
    items.forEach(function (crumb) {
      crumbs.push(item(crumb.title, crumb.url));
    });

    list.textContent = "";
    crumbs.forEach(function (li) {
      list.appendChild(li);
    });
  });
})();
