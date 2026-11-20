// Stories: wide output tables of Jupyter notebooks scroll sideways in the 800 px column.
// Tables that don't fit get a button "Zobrazit celou tabulku", which opens the table in a
// full screen dialog (<dialog>, closes with Escape, the close button or a click outside).
(function () {
  "use strict";

  var outputs = document.querySelectorAll(".jupyter .output_subarea");

  // pandas leaves the header of the index column empty; give it a name for screen readers
  var emptyHeaders = document.querySelectorAll(".jupyter thead th:empty");
  for (var h = 0; h < emptyHeaders.length; h++) {
    var hidden = document.createElement("span");
    hidden.className = "visually-hidden";
    hidden.textContent = "Řádek";
    emptyHeaders[h].appendChild(hidden);
  }
  var dialogSupported = typeof HTMLDialogElement === "function";
  if (!outputs.length || !dialogSupported) return;

  var dialog = null;
  var dialogTitle = null;
  var dialogBody = null;
  var lastTrigger = null;

  function createDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "table-dialog";
    dialog.setAttribute("aria-labelledby", "table-dialog-title");

    var bar = document.createElement("div");
    bar.className = "table-dialog__bar";
    dialogTitle = document.createElement("h2");
    dialogTitle.className = "table-dialog__title";
    dialogTitle.id = "table-dialog-title";
    var close = document.createElement("button");
    close.type = "button";
    close.className = "table-dialog__close";
    close.setAttribute("aria-label", "Zavřít");
    var icon = document.querySelector(".site-header .icon-x-lg"); // reuse the header's x icon
    if (icon) close.appendChild(icon.cloneNode(true));
    else close.textContent = "×";
    close.addEventListener("click", function () {
      dialog.close();
    });
    bar.appendChild(dialogTitle);
    bar.appendChild(close);

    // Same wrappers as in the article, so the table keeps its styles
    dialogBody = document.createElement("div");
    dialogBody.className = "table-dialog__body prose";

    dialog.appendChild(bar);
    dialog.appendChild(dialogBody);

    // Click on the backdrop (outside the dialog box) closes it
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      dialogBody.innerHTML = "";
      if (lastTrigger) lastTrigger.focus();
    });
    document.body.appendChild(dialog);
  }

  function open(output, trigger) {
    if (!dialog) createDialog();
    var prompt = output.parentNode.querySelector(".output_prompt");
    var label = prompt ? prompt.textContent.replace(/ /g, " ").trim().replace(/:$/, "") : "";
    dialogTitle.textContent = "Celá tabulka" + (label ? " – " + label : "");

    var wrap = document.createElement("div");
    wrap.className = "jupyter";
    var inner = document.createElement("div");
    inner.className = "output_html rendered_html";
    inner.appendChild(output.querySelector("table").cloneNode(true));
    wrap.appendChild(inner);
    dialogBody.appendChild(wrap);

    lastTrigger = trigger;
    dialog.showModal();
  }

  // Show the button only for tables wider than the column; recheck when the window resizes
  var items = [];
  for (var i = 0; i < outputs.length; i++) {
    if (!outputs[i].querySelector("table")) continue;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "table-expand";
    button.textContent = "Zobrazit celou tabulku";
    button.hidden = true;
    button.addEventListener("click", (function (output) {
      return function () {
        open(output, this);
      };
    })(outputs[i]));
    outputs[i].parentNode.insertBefore(button, outputs[i].nextSibling);
    items.push({ output: outputs[i], button: button });
  }

  function update() {
    for (var j = 0; j < items.length; j++) {
      items[j].button.hidden = items[j].output.scrollWidth <= items[j].output.clientWidth + 1;
    }
  }

  var timer = null;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(update, 150);
  });
  window.addEventListener("load", update);
  update();
})();
