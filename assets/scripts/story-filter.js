// Návody a analýzy: filter the list by type (stories/index.html).
// The chosen type is kept in the URL (?typ=navody / ?typ=analyzy), so it can be linked
// and survives going back from a story.
(function () {
  "use strict";

  var root = document.querySelector("[data-story-filter]");
  if (!root) return;

  var group = root.querySelector("[data-story-filter-buttons]");
  var buttons = group.querySelectorAll("button[data-type]");
  var items = root.querySelectorAll("li[data-type]");
  var status = root.querySelector("[data-story-filter-status]");

  // URL values (Czech plural) <-> data-type values
  var TO_URL = { navod: "navody", analyza: "analyzy" };
  var FROM_URL = { navody: "navod", analyzy: "analyza" };

  function plural(n) {
    return n === 1 ? "položka" : n >= 2 && n <= 4 ? "položky" : "položek";
  }

  function apply(type, announce) {
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var match = !type || items[i].getAttribute("data-type") === type;
      items[i].hidden = !match;
      if (match) shown++;
    }
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].setAttribute("aria-pressed", buttons[j].getAttribute("data-type") === type ? "true" : "false");
    }
    if (announce) status.textContent = "Zobrazeno " + shown + " " + plural(shown);
  }

  function updateUrl(type) {
    if (!window.history || !history.replaceState) return;
    var params = new URLSearchParams(window.location.search);
    if (type) params.set("typ", TO_URL[type]);
    else params.delete("typ");
    var query = params.toString();
    history.replaceState(null, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
  }

  for (var k = 0; k < buttons.length; k++) {
    buttons[k].addEventListener("click", function () {
      var type = this.getAttribute("data-type");
      apply(type, true);
      updateUrl(type);
    });
  }

  group.hidden = false;
  apply(FROM_URL[new URLSearchParams(window.location.search).get("typ")] || "", false);
})();
