---
---
// Links to other websites open in a new window (tab). Internal: relative links, the current
// host (e.g. localhost) and the portal's own domain, which also serves the catalog
// (/catalog), so moving between the portal and the catalog stays in the same window.
// Screen readers get "(otevře se v novém okně)" (WCAG: warn before opening a new window).
(function () {
  "use strict";

  var SITE_HOST = new URL("{{ site.site_url }}").hostname; // data.mf.gov.cz
  var NOTE = " (otevře se v novém okně)";
  // The note is for screen readers only. Hidden by an inline style, not only by the class: the
  // portal's CSS doesn't reach links inside the catalog's shadow DOM, where it showed up.
  var HIDDEN = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;" +
    "clip:rect(0,0,0,0);white-space:nowrap;border:0";

  function isExternal(link) {
    if (!link.href || link.hasAttribute("download")) return false;
    var url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (e) {
      return false;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") return false; // mailto:, tel:…
    return url.hostname !== window.location.hostname && url.hostname !== SITE_HOST;
  }

  function mark(link) {
    if (link.getAttribute("data-external-done") === "true") return;
    link.setAttribute("data-external-done", "true");
    if (!link.target) link.target = "_blank";
    var rel = (link.getAttribute("rel") || "").split(/\s+/);
    ["noopener", "noreferrer"].forEach(function (value) {
      if (rel.indexOf(value) === -1) rel.push(value);
    });
    link.setAttribute("rel", rel.join(" ").trim());

    // Templates may already have a hidden "(jiný web)" note: extend it instead of adding another
    var note = link.querySelector("[data-external-note]");
    if (note) {
      note.textContent = " (jiný web, otevře se v novém okně)";
    } else {
      var span = document.createElement("span");
      span.className = "visually-hidden";
      span.style.cssText = HIDDEN;
      span.textContent = NOTE;
      link.appendChild(span);
    }
  }

  function markAll(root) {
    var links = root.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      if (isExternal(links[i])) mark(links[i]);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    markAll(document);
  });

  // Links added later (e.g. by the catalog component or Swagger UI): mark them on click
  document.addEventListener(
    "click",
    function (e) {
      var path = e.composedPath ? e.composedPath() : [];
      var link = null;
      for (var i = 0; i < path.length; i++) {
        if (path[i].tagName === "A" && path[i].href) {
          link = path[i];
          break;
        }
      }
      if (!link && e.target.closest) link = e.target.closest("a[href]");
      if (link && isExternal(link)) mark(link);
    },
    true
  );
})();
