// Article template: fill the "Datové sady" boxes with title, description and formats from
// SPARQL (_layouts/topic.html). One query for all datasets of the page. Without JavaScript,
// or if a dataset isn't found, the box keeps its link "Datová sada v katalogu".
(function () {
  "use strict";

  var list = document.querySelector("[data-article-datasets]");
  if (!list || !window.fetch) return;

  var boxes = list.querySelectorAll("[data-iri]");
  var iris = [];
  for (var i = 0; i < boxes.length; i++) iris.push(boxes[i].getAttribute("data-iri"));
  if (!iris.length) return;

  // Format groups and order as in the tokens README (tables > machine-readable > documents)
  var GROUPS = {
    CSV: "table", XLSX: "table", XLS: "table",
    JSON: "machine", XML: "machine", RDF: "machine", JSON_LD: "machine",
    HTML: "doc", PDF: "doc", DOCX: "doc", BIN: "doc"
  };
  var ORDER = { table: 0, machine: 1, doc: 2 };

  var query =
    "PREFIX dct: <http://purl.org/dc/terms/>\n" +
    "PREFIX dcat: <http://www.w3.org/ns/dcat#>\n" +
    "SELECT ?d ?title ?desc ?format WHERE {\n" +
    "  VALUES ?d { " + iris.map(function (iri) { return "<" + iri + ">"; }).join(" ") + " }\n" +
    "  ?d dct:title ?title . FILTER(LANG(?title) = 'cs')\n" +
    "  OPTIONAL { ?d dct:description ?desc . FILTER(LANG(?desc) = 'cs') }\n" +
    "  OPTIONAL { ?d dcat:distribution/dct:format ?format }\n" +
    "}";

  fetch(list.getAttribute("data-sparql") + "?query=" + encodeURIComponent(query), {
    headers: { Accept: "application/sparql-results+json" }
  })
    .then(function (response) {
      if (!response.ok) throw new Error("SPARQL: " + response.status);
      return response.json();
    })
    .then(function (result) {
      var data = {};
      result.results.bindings.forEach(function (row) {
        var item = data[row.d.value] || (data[row.d.value] = { title: row.title.value, desc: "", formats: {} });
        if (row.desc) item.desc = row.desc.value;
        if (row.format) item.formats[row.format.value.split("/").pop()] = true;
      });

      for (var i = 0; i < boxes.length; i++) {
        var item = data[boxes[i].getAttribute("data-iri")];
        if (!item) continue;
        boxes[i].querySelector("[data-dataset-title]").textContent = item.title;
        boxes[i].querySelector("[data-dataset-desc]").textContent = item.desc;

        var formats = boxes[i].querySelector("[data-dataset-formats]");
        Object.keys(item.formats)
          .filter(function (code) { return GROUPS[code]; })
          .sort(function (a, b) { return ORDER[GROUPS[a]] - ORDER[GROUPS[b]] || a.localeCompare(b); })
          .forEach(function (code) {
            var tag = document.createElement("span");
            tag.className = "format-tag format-tag--" + GROUPS[code];
            tag.textContent = code === "JSON_LD" ? "JSON-LD" : code;
            formats.appendChild(tag);
          });
      }
    })
    .catch(function () {
      // Keep the fallback links
    });
})();
