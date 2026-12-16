---
---
{%- capture loader_svg %}{% include icons/loader.svg %}{% endcapture -%}
// Shared loading indicators (gov.cz design system: gov-loading spinner, gov-skeleton).
// Styles: _sass/components/loading.scss. Used by search, the homepage and the article template.
//
//   PortalLoading.spinner("Hledáme v katalogu…")  -> info message with the spinner (message.scss)
//   PortalLoading.skeletonCards(3)                -> <ul> of card-shaped placeholders
//   PortalLoading.skeletonLine("60%")             -> one placeholder line
//   PortalLoading.slow(note, "Odpovídá pomaleji…", 5000) -> change the text if it takes long
//   PortalLoading.fetch(url, options, 20000)       -> fetch that fails after a time limit, so
//                                                     placeholders never stay forever
// Placeholders are hidden from screen readers; the note text says what is happening.
(function () {
  "use strict";

  var LOADER_SVG = {{ loader_svg | jsonify }};

  function spinnerIcon(size) {
    var span = document.createElement("span");
    span.className = "loader" + (size ? " loader--" + size : "");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = LOADER_SVG;
    return span;
  }

  function spinner(text) {
    var p = document.createElement("p");
    p.className = "message message--info message--loading";
    p.appendChild(spinnerIcon());
    var label = document.createElement("span");
    label.className = "loading-note__text";
    label.textContent = text;
    p.appendChild(label);
    return p;
  }

  function skeletonLine(width, className) {
    var span = document.createElement("span");
    span.className = "skeleton" + (className ? " " + className : "");
    span.setAttribute("aria-hidden", "true");
    if (width) span.style.width = width;
    return span;
  }

  // Card-shaped placeholders matching the result / row cards (same height, so nothing jumps)
  function skeletonCards(count, variant) {
    var ul = document.createElement("ul");
    ul.className = "skeleton-list";
    ul.setAttribute("aria-hidden", "true");
    for (var i = 0; i < count; i++) {
      var li = document.createElement("li");
      li.className = "skeleton-card" + (variant ? " skeleton-card--" + variant : "");
      li.appendChild(skeletonLine("40%", "skeleton--small"));
      li.appendChild(skeletonLine(["70%", "55%", "62%"][i % 3], "skeleton--title"));
      li.appendChild(skeletonLine("95%"));
      li.appendChild(skeletonLine("80%"));
      ul.appendChild(li);
    }
    return ul;
  }

  // Change the note's text when the wait gets long; returns a function that cancels it
  function slow(note, text, delay) {
    var timer = setTimeout(function () {
      var label = note.querySelector(".loading-note__text");
      if (label) label.textContent = text;
    }, delay || 5000);
    return function () { clearTimeout(timer); };
  }

  function fetchWithTimeout(url, options, ms) {
    options = options || {};
    if (!window.AbortController) return fetch(url, options);
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, ms || 20000);
    options.signal = controller.signal;
    return fetch(url, options).then(
      function (response) { clearTimeout(timer); return response; },
      function (error) { clearTimeout(timer); throw error; }
    );
  }

  window.PortalLoading = {
    fetch: fetchWithTimeout,
    spinner: spinner,
    spinnerIcon: spinnerIcon,
    skeletonLine: skeletonLine,
    skeletonCards: skeletonCards,
    slow: slow
  };
})();
