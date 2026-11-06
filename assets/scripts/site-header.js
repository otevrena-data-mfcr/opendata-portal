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
  });
})();
