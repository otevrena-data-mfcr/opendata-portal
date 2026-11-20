// Site-wide search results (hledat/index.html, proposal/design/navrh/Vyhledavani.dc.html).
// - Portal content (Průvodce daty, Návody a analýzy, API a ostatní stránky) from /hledat/index.json
// - Datasets from the catalog via SPARQL
// - "V datech": values inside selected datasets, from the search service /lod/search (BETA).
//   It is same-origin only (no CORS), so locally it shows an error; it works on data.mf.gov.cz.
// Matching ignores case and diacritics and compares word stems, so Czech inflections match
// ("dotací" finds "dotace"); every word of the query has to match. Title matches rank higher
// than matches in the description or text (HANDOFF.md, section 5).
(function () {
  "use strict";

  var panel = document.querySelector("[data-search-panel]");
  if (!panel || !window.fetch) return;

  var SPARQL_URL = panel.getAttribute("data-sparql");
  var CATALOG_URL = panel.getAttribute("data-catalog") || "/catalog";
  var summaryEl = document.querySelector("[data-search-summary]");
  var tablist = document.querySelector("[data-search-tabs]");
  var tabs = tablist ? Array.prototype.slice.call(tablist.querySelectorAll("[role=tab]")) : [];

  var GROUPS = [
    { key: "datove-sady", label: "Datové sady" },
    { key: "pruvodce", label: "Průvodce daty" },
    { key: "navody", label: "Návody a analýzy" },
    { key: "ostatni", label: "API a ostatní stránky" },
    { key: "data", label: "Nalezeno v datech" }
  ];
  var IN_DATA_LIMIT = 100; // the service returns at most 100 matches
  var TYPE_ICON = { "Průvodce daty": "pruvodce", "Návod": "navod", "Analýza": "analyza", "API": "api", "Stránka": "stranka" };
  var TYPE_CLASS = { "Průvodce daty": "pruvodce", "Návod": "navod", "Analýza": "analyza", "API": "api", "Stránka": "stranka" };
  var FORMAT_GROUPS = {
    CSV: "table", XLSX: "table", XLS: "table",
    JSON: "machine", XML: "machine", RDF: "machine", JSON_LD: "machine",
    HTML: "doc", PDF: "doc", DOCX: "doc", BIN: "doc"
  };
  var FORMAT_ORDER = { table: 0, machine: 1, doc: 2 };

  var params = new URLSearchParams(window.location.search);
  var query = (params.get("q") || "").trim();
  var TAB_FROM_URL = { "datove-sady": 1, pruvodce: 1, navody: 1, ostatni: 1, data: 1 };
  var state = {
    tab: TAB_FROM_URL[params.get("typ")] ? params.get("typ") : "vse",
    results: { "datove-sady": [], pruvodce: [], navody: [], ostatni: [], data: [] },
    datasets: "loading", // "loading" | "ok" | "error"
    inData: "loading",
    startedAt: Date.now()
  };

  // --- Text matching ------------------------------------------------------------------
  function fold(s) {
    return (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  // Query words -> stems: longer words lose their last two letters (Czech endings)
  function stems(q) {
    return fold(q)
      .split(/[^a-z0-9]+/)
      .filter(function (w) { return w.length >= 2; })
      .map(function (w) { return w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w; });
  }

  function scoreItem(item, terms) {
    var title = fold(item.title + " " + (item.fullTitle || ""));
    var desc = fold(item.desc);
    var extra = fold(item.tags || "");
    var text = fold(item.text);
    var score = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var s = 0;
      if (title.indexOf(t) !== -1) s += new RegExp("(^|[^a-z0-9])" + t).test(title) ? 12 : 8;
      if (desc.indexOf(t) !== -1) s += 4;
      if (extra.indexOf(t) !== -1) s += 3;
      if (text.indexOf(t) !== -1) s += 1;
      if (!s) return 0; // every word has to match somewhere
      score += s;
    }
    return score;
  }

  // --- Rendering helpers ----------------------------------------------------------------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    var t = document.querySelector('template[data-icon="' + name + '"]');
    return t ? t.content.cloneNode(true) : document.createTextNode("");
  }

  // Text with the matched stems wrapped in <mark> (accent-insensitive, keeps the original text)
  function highlighted(text, terms) {
    var frag = document.createDocumentFragment();
    text = text || "";
    var folded = "";
    for (var i = 0; i < text.length; i++) folded += fold(text[i]).charAt(0) || text[i];
    var marks = [];
    terms.forEach(function (t) {
      var from = 0, at;
      while (t && (at = folded.indexOf(t, from)) !== -1) {
        marks.push([at, at + t.length]);
        from = at + t.length;
      }
    });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var pos = 0;
    marks.forEach(function (m) {
      if (m[0] < pos) return;
      // extend to the end of the word, so "dota" marks the whole "dotací"
      var end = m[1];
      while (end < text.length && /[0-9A-Za-zÀ-ž]/.test(text[end])) end++;
      frag.appendChild(document.createTextNode(text.slice(pos, m[0])));
      frag.appendChild(el("mark", null, text.slice(m[0], end)));
      pos = end;
    });
    frag.appendChild(document.createTextNode(text.slice(pos)));
    return frag;
  }

  function plural(n, one, few, many) {
    return n === 1 ? one : n >= 2 && n <= 4 ? few : many;
  }

  function contentCard(item, terms) {
    var li = el("li");
    var a = el("a", "result-card");
    a.href = item.url;
    var main = el("span", "result-card__main");
    var meta = el("span", "result-card__meta");
    var pill = el("span", "story-type story-type--" + (TYPE_CLASS[item.type] || "stranka"));
    pill.appendChild(icon(TYPE_ICON[item.type] || "stranka"));
    pill.appendChild(document.createTextNode(item.type));
    meta.appendChild(pill);
    if (item.meta) meta.appendChild(el("span", "result-card__byline", item.meta));
    main.appendChild(meta);
    var title = el("span", "result-card__title");
    title.title = item.title;
    title.appendChild(highlighted(item.title, terms));
    main.appendChild(title);
    var desc = el("span", "result-card__desc");
    desc.appendChild(highlighted(item.desc || "", terms));
    main.appendChild(desc);
    a.appendChild(main);
    a.appendChild(icon("chevron"));
    li.appendChild(a);
    return li;
  }

  function datasetCard(item, terms) {
    var li = el("li");
    var a = el("a", "result-card result-card--dataset");
    a.href = CATALOG_URL + "/#/iri/" + encodeURIComponent(item.iri);
    var main = el("span", "result-card__main");
    var title = el("span", "result-card__title");
    title.title = item.title;
    title.appendChild(highlighted(item.title, terms));
    main.appendChild(title);
    var desc = el("span", "result-card__desc");
    desc.appendChild(highlighted(item.desc || "", terms));
    main.appendChild(desc);
    if (item.parent) {
      var meta = el("span", "result-card__meta result-card__meta--bottom");
      meta.appendChild(document.createTextNode("Součást: "));
      meta.appendChild(el("strong", null, item.parent));
      main.appendChild(meta);
    }
    a.appendChild(main);
    var side = el("span", "result-card__side");
    var tags = el("span", "result-card__tags");
    item.formats
      .filter(function (f) { return FORMAT_GROUPS[f]; })
      .sort(function (x, y) { return FORMAT_ORDER[FORMAT_GROUPS[x]] - FORMAT_ORDER[FORMAT_GROUPS[y]] || x.localeCompare(y); })
      .forEach(function (f) {
        tags.appendChild(el("span", "format-tag format-tag--" + FORMAT_GROUPS[f], f === "JSON_LD" ? "JSON-LD" : f));
      });
    side.appendChild(tags);
    side.appendChild(icon("chevron"));
    a.appendChild(side);
    li.appendChild(a);
    return li;
  }

  // A value found inside a dataset: dataset name, record number and field, the value
  function dataCard(item, terms) {
    var li = el("li");
    var a = el("a", "result-card result-card--data");
    a.href = CATALOG_URL + "/#/iri/" + encodeURIComponent(item.iri);
    var main = el("span", "result-card__main");
    var meta = el("span", "result-card__meta");
    var pill = el("span", "story-type story-type--data");
    pill.appendChild(icon("database"));
    pill.appendChild(document.createTextNode("V datech"));
    meta.appendChild(pill);
    meta.appendChild(el("span", "result-card__byline", "Záznam č. " + item.index + " · pole „" + item.property + "“"));
    main.appendChild(meta);
    var title = el("span", "result-card__title", item.name);
    title.title = item.name;
    main.appendChild(title);
    var value = el("span", "result-card__desc");
    value.appendChild(highlighted(item.value, terms));
    main.appendChild(value);
    a.appendChild(main);
    a.appendChild(icon("chevron"));
    li.appendChild(a);
    return li;
  }

  function groupItems(key, terms, limit) {
    var list = el("ul", "result-list");
    var items = state.results[key];
    (limit ? items.slice(0, limit) : items).forEach(function (item) {
      list.appendChild(key === "datove-sady" ? datasetCard(item, terms) : key === "data" ? dataCard(item, terms) : contentCard(item, terms));
    });
    return list;
  }

  // Loading: gov.cz spinner with a text (+ card placeholders for datasets); after 5 s the text
  // says it takes longer, so the page doesn't look frozen (assets/scripts/loading.js)
  var SLOW_AFTER = 5000;
  function isSlow() { return Date.now() - state.startedAt > SLOW_AFTER; }

  function loadingStatus(text, slowText, cards) {
    var L = window.PortalLoading;
    if (!L) return el("p", "message message--info", text);
    var wrap = document.createDocumentFragment();
    wrap.appendChild(L.spinner(isSlow() ? slowText : text));
    if (cards) wrap.appendChild(L.skeletonCards(cards));
    return wrap;
  }

  function asyncStatus(key) {
    if (key === "data") {
      if (state.inData === "loading") return loadingStatus("Hledáme v datech…", "Hledání v datech trvá déle než obvykle, ještě chvíli počkejte…", state.tab === "data" ? 2 : 0);
      if (state.inData === "error") return el("p", "message message--warning", "Hledání v datech teď není dostupné. Zkuste to prosím později.");
      return null;
    }
    if (key !== "datove-sady") return null;
    if (state.datasets === "loading") return loadingStatus("Hledáme v katalogu datových sad…", "Katalog datových sad odpovídá pomaleji než obvykle, ještě chvíli počkejte…", state.tab === "vse" ? 1 : 3);
    if (state.datasets === "error") {
      var p = el("p", "message message--warning", "Datové sady se teď nepodařilo vyhledat. Zkuste to prosím později nebo procházejte ");
      var link = el("a", null, "katalog datových sad");
      link.href = CATALOG_URL;
      p.appendChild(link);
      p.appendChild(document.createTextNode("."));
      return p;
    }
    return null;
  }

  function total() {
    return GROUPS.reduce(function (sum, g) { return sum + state.results[g.key].length; }, 0);
  }

  // --- Render ---------------------------------------------------------------------------
  function render() {
    var terms = stems(query);
    var n = total();
    var stillLoading = state.datasets === "loading" || state.inData === "loading";

    // Summary (role="status", announced by screen readers)
    if (!query) summaryEl.textContent = "Zadejte, co hledáte.";
    else if (stillLoading && !n) summaryEl.textContent = "Hledáme „" + query + "“…";
    else if (n) summaryEl.textContent = "Pro „" + query + "“ jsme našli " + n + " " + plural(n, "výsledek", "výsledky", "výsledků") + ".";
    else if (stillLoading) summaryEl.textContent = "Hledáme „" + query + "“…";
    else summaryEl.textContent = "Pro „" + query + "“ jsme nenašli žádný výsledek.";

    // Tabs: counts and selection
    tabs.forEach(function (tab) {
      var key = tab.getAttribute("data-tab");
      var count = key === "vse" ? n : state.results[key].length;
      var loading = (key === "datove-sady" && state.datasets === "loading") || (key === "data" && state.inData === "loading");
      var failed = (key === "datove-sady" && state.datasets === "error") || (key === "data" && state.inData === "error");
      var countEl = tab.querySelector("[data-count]");
      countEl.textContent = loading ? "" : key === "data" && count >= IN_DATA_LIMIT ? IN_DATA_LIMIT + "+" : count;
      if (loading && window.PortalLoading) countEl.appendChild(window.PortalLoading.spinnerIcon("s"));
      else if (loading) countEl.textContent = "…";
      countEl.classList.toggle("is-loading", loading);
      tab.classList.toggle("is-empty", count === 0 && !loading && !failed);
      var selected = key === state.tab;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", "tab-" + state.tab);
    panel.setAttribute("aria-busy", stillLoading ? "true" : "false");

    panel.innerHTML = "";
    if (!query) return;

    var keys = state.tab === "vse" ? GROUPS.map(function (g) { return g.key; }) : [state.tab];
    var shown = 0;
    keys.forEach(function (key) {
      var group = GROUPS.filter(function (g) { return g.key === key; })[0];
      var items = state.results[key];
      var status = asyncStatus(key);
      if (!items.length && !status) return;
      if (key === "data" && state.tab === "vse" && !items.length) return;

      var section = el("section", "result-group");
      if (state.tab === "vse") {
        var h = el("h2", "result-group__title", group.label + " ");
        if (items.length) h.appendChild(el("span", "result-group__count", "(" + items.length + ")"));
        section.appendChild(h);
      }
      if (key === "data" && state.tab === "data") {
        section.appendChild(document.querySelector("template[data-in-data-info]").content.cloneNode(true));
      }
      if (status) section.appendChild(status);
      if (key === "datove-sady" && state.tab === "datove-sady" && items.length) {
        var hint = el("p", "message message--info", "Potřebujete výsledky filtrovat podle tématu, poskytovatele nebo formátu? ");
        var link = el("a", null, "Otevřít katalog datových sad");
        link.href = CATALOG_URL;
        hint.appendChild(link);
        section.appendChild(hint);
      }
      if (items.length) {
        section.appendChild(groupItems(key, terms, state.tab === "vse" ? 3 : 0));
        shown += items.length;
      }
      if (state.tab === "vse" && items.length > 3) {
        var more = el("button", "result-group__more", "Zobrazit všechny výsledky (" + items.length + ")");
        more.type = "button";
        more.appendChild(icon("arrow"));
        more.addEventListener("click", function () { select(key, true); });
        section.appendChild(more);
      }
      panel.appendChild(section);
    });

    // Nothing found (once everything has loaded): the empty state with links, shown first, also
    // when the dataset search failed (its note stays below)
    if (!total() && !stillLoading) {
      var empty = document.querySelector("template[data-empty]").content.cloneNode(true);
      empty.querySelector("[data-empty-title]").textContent = "Pro „" + query + "“ jsme nic nenašli";
      panel.insertBefore(empty, panel.firstChild);
    } else if (!shown && state.tab !== "vse" && !panel.childNodes.length) {
      // An empty tab while other tabs have results
      panel.appendChild(el("p", "message message--info", "V této kategorii jsme pro „" + query + "“ nic nenašli. Podívejte se na ostatní záložky."));
    }
  }

  function select(key, focusPanel) {
    state.tab = key;
    params.set("q", query);
    if (key === "vse") params.delete("typ");
    else params.set("typ", key);
    history.replaceState(null, "", window.location.pathname + "?" + params.toString());
    render();
    if (focusPanel) {
      var tab = document.getElementById("tab-" + key);
      if (tab) tab.focus();
    }
  }

  // ARIA tabs: click, arrow keys, Home / End
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(tab.getAttribute("data-tab"), false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        select(next.getAttribute("data-tab"), true);
      }
    });
  });

  // --- Data -----------------------------------------------------------------------------
  function searchContent(terms) {
    return fetch("/hledat/index.json")
      .then(function (r) {
        if (!r.ok) throw new Error("index.json: " + r.status);
        return r.json();
      })
      .then(function (items) {
        items
          .map(function (item) { return { item: item, score: scoreItem(item, terms) }; })
          .filter(function (x) { return x.score > 0; })
          .sort(function (a, b) { return b.score - a.score || a.item.title.localeCompare(b.item.title, "cs"); })
          .forEach(function (x) { state.results[x.item.group].push(x.item); });
      });
  }

  function regexEscape(s) {
    return s.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&").replace(/"/g, '\\"');
  }

  // Datasets: every word (stem, as typed incl. diacritics) has to be in the title or description
  function searchDatasets(q) {
    var words = q.toLowerCase().split(/[^0-9a-zà-ž]+/i).filter(function (w) { return w.length >= 2; })
      .map(function (w) { return w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w; });
    if (!words.length) return Promise.resolve();
    var filters = words.map(function (w) {
      var re = regexEscape(w);
      return 'FILTER(REGEX(?title, "' + re + '", "i") || REGEX(COALESCE(?desc, ""), "' + re + '", "i"))';
    }).join("\n  ");
    var sparql =
      "PREFIX dct: <http://purl.org/dc/terms/>\n" +
      "PREFIX dcat: <http://www.w3.org/ns/dcat#>\n" +
      "SELECT ?d ?title (SAMPLE(?desc) AS ?description) (SAMPLE(?parentTitle) AS ?parent) (GROUP_CONCAT(DISTINCT ?format; separator=\" \") AS ?formats) WHERE {\n" +
      "  ?d a dcat:Dataset ; dct:title ?title . FILTER(LANG(?title) = 'cs')\n" +
      "  OPTIONAL { ?d dct:description ?desc . FILTER(LANG(?desc) = 'cs') }\n" +
      "  " + filters + "\n" +
      "  OPTIONAL { ?d dct:isPartOf/dct:title ?parentTitle . FILTER(LANG(?parentTitle) = 'cs') }\n" +
      "  OPTIONAL { ?d dcat:distribution/dct:format ?format }\n" +
      "} GROUP BY ?d ?title LIMIT 300";

    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
    return fetch(SPARQL_URL + "?query=" + encodeURIComponent(sparql), {
      headers: { Accept: "application/sparql-results+json" },
      signal: controller ? controller.signal : undefined
    })
      .then(function (r) {
        if (!r.ok) throw new Error("SPARQL: " + r.status);
        return r.json();
      })
      .then(function (result) {
        clearTimeout(timer);
        var terms = stems(q);
        state.results["datove-sady"] = result.results.bindings
          .map(function (b) {
            var item = {
              iri: b.d.value,
              title: b.title.value,
              desc: b.description ? b.description.value : "",
              parent: b.parent ? b.parent.value : "",
              formats: b.formats && b.formats.value ? b.formats.value.split(" ").map(function (f) { return f.split("/").pop(); }) : []
            };
            return { item: item, score: scoreItem({ title: item.title, desc: item.desc }, terms) };
          })
          .sort(function (a, b) { return b.score - a.score || a.item.title.localeCompare(b.item.title, "cs"); })
          .map(function (x) { return x.item; });
        state.datasets = "ok";
      })
      .catch(function () {
        clearTimeout(timer);
        state.datasets = "error";
      });
  }

  // Values inside datasets (BETA service): [{ source: { iri, name }, index, property, value }]
  function searchInData(q) {
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
    return fetch("/lod/search?q=" + encodeURIComponent(q), { signal: controller ? controller.signal : undefined })
      .then(function (r) {
        if (!r.ok) throw new Error("lod/search: " + r.status);
        return r.json();
      })
      .then(function (results) {
        clearTimeout(timer);
        state.results.data = (results || []).map(function (r) {
          return { iri: r.source.iri, name: r.source.name, index: r.index, property: r.property, value: String(r.value) };
        });
        state.inData = "ok";
      })
      .catch(function () {
        clearTimeout(timer);
        state.inData = "error";
      });
  }

  // --- Start ----------------------------------------------------------------------------
  var input = document.getElementById("site-search");
  if (input) input.value = query;
  if (tablist) tablist.hidden = !query;

  if (!query) {
    render();
    if (input) input.focus();
    return;
  }

  var terms = stems(query);
  render();
  setTimeout(function () {
    if (state.datasets === "loading" || state.inData === "loading") render();
  }, SLOW_AFTER + 50);
  searchContent(terms)
    .catch(function () {
      summaryEl.textContent = "Vyhledávání se nepodařilo načíst. Zkuste to prosím později.";
    })
    .then(render);
  searchDatasets(query).then(render);
  searchInData(query).then(render);
})();
