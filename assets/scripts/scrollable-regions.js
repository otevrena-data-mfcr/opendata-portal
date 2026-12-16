// Keyboard access to content that scrolls sideways (WCAG 2.1.1): wide tables and code blocks
// in articles and notebooks get tabindex="0", so they can be focused and scrolled with the
// arrow keys, plus role="region" and a name, so screen readers say what they are.
// Only elements that actually overflow are changed; rechecked when the window is resized.
(function () {
  "use strict";

  var SELECTOR = [
    ".prose table:not([class])",
    ".prose table.table",
    ".prose pre",
    ".jupyter .output_subarea"
  ].join(", ");

  function label(el) {
    if (el.tagName === "PRE") return "Ukázka kódu";
    return "Tabulka";
  }

  // Region names must be unique on the page (WCAG landmark names): "Tabulka 1", "Ukázka kódu 2"…
  function update() {
    var els = document.querySelectorAll(SELECTOR);
    var counts = {};
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      // Code blocks scroll on the <pre>; notebook outputs on .output_subarea
      var scrolls = el.scrollWidth > el.clientWidth + 1;
      if (scrolls && !el.hasAttribute("tabindex")) {
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "region");
        var name = label(el);
        counts[name] = (counts[name] || 0) + 1;
        el.setAttribute("aria-label", name + " " + counts[name] + " (posouvejte šipkami do strany)");
        el.setAttribute("data-scroll-region", "true");
      } else if (!scrolls && el.getAttribute("data-scroll-region") === "true") {
        el.removeAttribute("tabindex");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-scroll-region");
      }
    }
  }

  var timer = null;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  });
  window.addEventListener("load", update);
  document.addEventListener("DOMContentLoaded", update);
})();
