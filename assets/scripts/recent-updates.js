// Homepage section "Naposledy aktualizované datové sady" (_includes/frontpage/updates.html).
(function () {
  "use strict";

  var section = document.querySelector("[data-recent-updates]");
  if (!section || !window.fetch) return;

  var LIMIT = parseInt(section.getAttribute("data-limit"), 10) || 6;
  var DAYS = parseInt(section.getAttribute("data-days"), 10) || 30;
  var SPARQL_URL = section.getAttribute("data-sparql");
  var CATALOG_URL = section.getAttribute("data-catalog") || "/catalog";
  var TOPICS_PREFIX = "https://data.mf.gov.cz/topics/";

  // fetch with a time limit (assets/scripts/loading.js), so the placeholders never stay forever
  var request = window.PortalLoading ? window.PortalLoading.fetch : function (u, o) { return fetch(u, o); };
  var list = section.querySelector("[data-updates-list]");
  var countEl = section.querySelector("[data-updates-count]");
  var countLabelEl = section.querySelector("[data-updates-count-label]");
  var chevron = section.querySelector("[data-updates-chevron]");
  var topicNames = {};
  try {
    topicNames = JSON.parse(section.querySelector("[data-topic-names]").textContent);
  } catch (e) {}

  // ---------------------------------------------------------------------------------------
  // Data source: which datasets changed and when.
  //
  // INTERIM: the catalog has no real modification date (no dct:modified in SPARQL). We use
  // the HTTP Last-Modified of the download files from /stats/distributions.json instead.
  // It is the time the file was written, not the time the data changed: many files are
  // regenerated every morning without new data, so the list and the count are inflated.
  // Replace this function once the stats service publishes real change dates; the rest of
  // the section only needs { iri, modified: Date } items, newest first.
  // ---------------------------------------------------------------------------------------
  function loadChanges() {
    return request("/stats/distributions.json", {}, 20000)
      .then(function (response) {
        if (!response.ok) throw new Error("distributions.json: " + response.status);
        return response.json();
      })
      .then(function (distributions) {
        var latest = {};
        distributions.forEach(function (d) {
          if (!d.lastModified || !d.datasetIri) return;
          var date = new Date(d.lastModified);
          if (isNaN(date)) return;
          if (!latest[d.datasetIri] || date > latest[d.datasetIri]) latest[d.datasetIri] = date;
        });
        return Object.keys(latest)
          .map(function (iri) {
            return { iri: iri, modified: latest[iri] };
          })
          .sort(function (a, b) {
            return b.modified - a.modified;
          });
      });
  }

  // Titles, topics and formats of the given datasets from SPARQL
  function loadDetails(iris) {
    var values = iris
      .map(function (iri) {
        return "<" + iri + ">";
      })
      .join(" ");
    var query =
      "PREFIX dct: <http://purl.org/dc/terms/>\n" +
      "PREFIX dcat: <http://www.w3.org/ns/dcat#>\n" +
      "PREFIX skos: <http://www.w3.org/2004/02/skos/core#>\n" +
      "SELECT ?d ?title ?theme ?themeLabel ?format WHERE {\n" +
      "  VALUES ?d { " + values + " }\n" +
      "  ?d dct:title ?title . FILTER(LANG(?title) = 'cs')\n" +
      "  OPTIONAL { ?d dcat:theme ?theme . OPTIONAL { ?theme skos:prefLabel ?themeLabel . FILTER(LANG(?themeLabel) = 'cs') } }\n" +
      "  OPTIONAL { ?d dcat:distribution/dct:format ?format }\n" +
      "}";
    var url = SPARQL_URL + "?query=" + encodeURIComponent(query);
    return request(url, { headers: { Accept: "application/sparql-results+json" } }, 20000)
      .then(function (response) {
        if (!response.ok) throw new Error("SPARQL: " + response.status);
        return response.json();
      })
      .then(function (result) {
        var details = {};
        result.results.bindings.forEach(function (row) {
          var iri = row.d.value;
          var item = details[iri] || (details[iri] = { title: row.title.value, topic: null, euTheme: null, formats: {} });
          if (row.theme) {
            var theme = row.theme.value;
            if (theme.indexOf(TOPICS_PREFIX) === 0) {
              var slug = theme.slice(TOPICS_PREFIX.length);
              item.topic = topicNames[slug] || (row.themeLabel && row.themeLabel.value) || item.topic;
            } else if (row.themeLabel && !item.euTheme) {
              item.euTheme = row.themeLabel.value;
            }
          }
          if (row.format) item.formats[row.format.value.split("/").pop()] = true;
        });
        return details;
      });
  }

  // --- Formats: label and group (tables > machine-readable > documents), README "Štítky formátů"
  var FORMAT_GROUPS = {
    CSV: "table", XLSX: "table", XLS: "table",
    JSON: "machine", XML: "machine", RDF: "machine", JSON_LD: "machine",
    HTML: "doc", PDF: "doc", DOCX: "doc", BIN: "doc"
  };
  var GROUP_ORDER = { table: 0, machine: 1, doc: 2 };

  function formatTags(formats) {
    return Object.keys(formats)
      .filter(function (code) {
        return FORMAT_GROUPS[code];
      })
      .sort(function (a, b) {
        return GROUP_ORDER[FORMAT_GROUPS[a]] - GROUP_ORDER[FORMAT_GROUPS[b]] || a.localeCompare(b);
      })
      .map(function (code) {
        return { label: code === "JSON_LD" ? "JSON-LD" : code, group: FORMAT_GROUPS[code] };
      });
  }

  // --- Rendering -----------------------------------------------------------------------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function plural(n, one, few, many) {
    return n === 1 ? one : n >= 2 && n <= 4 ? few : many;
  }

  function renderRow(change, detail) {
    var d = change.modified;
    var li = el("li", "recent-updates__item");
    var a = el("a", "recent-updates__row");
    a.href = CATALOG_URL + "/#/iri/" + encodeURIComponent(change.iri);

    var date = el("span", "recent-updates__date");
    var time = el("time");
    time.dateTime = d.toISOString();
    time.appendChild(el("span", "recent-updates__day", d.getDate() + ". " + (d.getMonth() + 1) + "."));
    time.appendChild(el("span", "recent-updates__year", String(d.getFullYear())));
    date.appendChild(time);
    a.appendChild(date);

    var text = el("span", "recent-updates__text");
    var title = el("span", "recent-updates__title", detail.title);
    title.title = detail.title;
    text.appendChild(title);
    var topic = detail.topic || detail.euTheme;
    if (topic) text.appendChild(el("span", "recent-updates__topic", topic));
    a.appendChild(text);

    var formats = el("span", "recent-updates__formats");
    formatTags(detail.formats).forEach(function (f) {
      formats.appendChild(el("span", "format-tag format-tag--" + f.group, f.label));
    });
    a.appendChild(formats);

    if (chevron) a.appendChild(chevron.content.cloneNode(true));
    li.appendChild(a);
    return li;
  }

  // While loading: row-shaped placeholders (gov.cz skeleton) and a hidden text for screen readers
  function showLoading() {
    var L = window.PortalLoading;
    if (!L) return;
    list.innerHTML = "";
    list.appendChild(el("li", "visually-hidden", "Načítání posledních změn…"));
    for (var i = 0; i < LIMIT; i++) {
      var li = el("li", "skeleton-card skeleton-card--row");
      li.setAttribute("aria-hidden", "true");
      li.appendChild(L.skeletonLine(["70%", "55%", "62%"][i % 3], "skeleton--title"));
      li.appendChild(L.skeletonLine("35%", "skeleton--small"));
      list.appendChild(li);
    }
    countEl.textContent = "";
    countEl.appendChild(L.skeletonLine("2.5ch", "skeleton--title skeleton--inline"));
  }

  // Messages in the same box as on the search page; errors highlighted
  function showStatus(message, isError) {
    list.innerHTML = "";
    list.appendChild(el("li", "message " + (isError ? "message--warning" : "message--info"), message));
    list.setAttribute("aria-busy", "false");
  }

  var countLoaded = false;

  showLoading();

  loadChanges()
    .then(function (changes) {
      var since = Date.now() - DAYS * 24 * 60 * 60 * 1000;
      var recent = changes.filter(function (c) {
        return c.modified.getTime() >= since;
      }).length;
      countEl.textContent = recent.toLocaleString("cs");
      countLoaded = true;
      countLabelEl.textContent =
        plural(recent, "datová sada aktualizována", "datové sady aktualizovány", "datových sad aktualizováno") +
        " za posledních " + DAYS + " dní";

      // Ask SPARQL for a few more than needed, in case some datasets are no longer in the catalog
      var candidates = changes.slice(0, LIMIT * 2);
      if (!candidates.length) return showStatus("Zatím tu nejsou žádné změny.");

      return loadDetails(candidates.map(function (c) { return c.iri; })).then(function (details) {
        var rows = candidates
          .filter(function (c) {
            return details[c.iri];
          })
          .slice(0, LIMIT);
        if (!rows.length) return showStatus("Zatím tu nejsou žádné změny.");
        list.innerHTML = "";
        rows.forEach(function (c) {
          list.appendChild(renderRow(c, details[c.iri]));
        });
        list.setAttribute("aria-busy", "false");
      });
    })
    .catch(function () {
      // Keep the count if it loaded and only the list failed
      if (!countLoaded) countEl.textContent = "–";
      showStatus("Seznam změn se teď nepodařilo načíst. Zkuste to prosím později.", true);
    });
})();
