// Site header: mobile menu toggle, and the search query in the search field.
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector("[data-menu-toggle]");
    var menu = button && document.getElementById(button.getAttribute("aria-controls"));

    if (button && menu) {
      var setOpen = function (open) {
        button.setAttribute("aria-expanded", open ? "true" : "false");
        button.setAttribute("aria-label", open ? "Zavřít menu" : "Otevřít menu");
        menu.hidden = !open;
      };

      button.addEventListener("click", function () {
        setOpen(button.getAttribute("aria-expanded") !== "true");
      });

      // Escape closes the menu and returns focus to the button
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          button.focus();
        }
      });

      // Close the menu when the layout switches to desktop
      var desktop = window.matchMedia("(min-width: 761px)");
      var onChange = function (e) {
        if (e.matches) setOpen(false);
      };
      if (desktop.addEventListener) desktop.addEventListener("change", onChange);
      else if (desktop.addListener) desktop.addListener(onChange);
    }

    // Keep the current query in the search fields (e.g. on the search results page)
    var query = new URLSearchParams(window.location.search).get("q");
    if (query) {
      var inputs = document.querySelectorAll(".search-form__input");
      for (var i = 0; i < inputs.length; i++) inputs[i].value = query;
    }

    initPinnedHeader(button);
  });

  // Pinned header ("headroom" pattern): the header scrolls away with the page; when the user
  // scrolls up again, it slides back in from the top, and hides again on scrolling down.
  // Disabled on low viewports (e.g. high zoom), where a pinned header would cover too much.
  function initPinnedHeader(menuButton) {
    var wrap = document.querySelector("[data-site-header-wrap]");
    var header = document.querySelector("[data-site-header]");
    if (!wrap || !header || !window.requestAnimationFrame) return;

    var enabledQuery = window.matchMedia("(min-height: 600px)");
    var THRESHOLD = 8; // px of scrolling before reacting, ignores small jitter
    var lastY = window.scrollY;
    var fixed = false;
    var visible = false;
    var ticking = false;

    function menuOpen() {
      return menuButton && menuButton.getAttribute("aria-expanded") === "true";
    }

    // The wrapper keeps the full header height, so the page doesn't jump when it's pinned
    function measure() {
      if (!fixed && !menuOpen()) wrap.style.minHeight = header.offsetHeight + "px";
    }

    function setStatic() {
      fixed = visible = false;
      header.classList.remove("is-fixed", "is-visible");
    }

    function show() {
      if (!fixed) {
        fixed = true;
        header.classList.add("is-fixed");
        header.getBoundingClientRect(); // apply the hidden position first, so it slides in
      }
      visible = true;
      header.classList.add("is-visible");
    }

    function hide() {
      visible = false;
      header.classList.remove("is-visible");
    }

    function update() {
      ticking = false;
      var y = window.scrollY;
      var delta = y - lastY;

      if (!enabledQuery.matches || y <= 0) {
        setStatic();
      } else if (Math.abs(delta) >= THRESHOLD) {
        var pastHeader = y > wrap.offsetHeight;
        if (delta < 0 && (fixed || pastHeader)) show();
        else if (delta > 0 && fixed && !menuOpen() && !header.contains(document.activeElement)) hide();
        // Hidden and back within the header's own area: return it to the page
        if (fixed && !visible && !pastHeader) setStatic();
      } else {
        return; // too small a move: keep lastY so small steps add up
      }
      lastY = y;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    // Keyboard users: show the header when focus moves into it
    header.addEventListener("focusin", function () {
      if (fixed && !visible) show();
    });

    window.addEventListener("resize", measure);
    window.addEventListener("load", measure); // after fonts and logo images
    if (enabledQuery.addEventListener) enabledQuery.addEventListener("change", update);
    measure();
  }
})();
