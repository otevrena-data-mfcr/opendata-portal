---
layout: page
title: Prohlášení o přístupnosti
description: Prohlášení o přístupnosti Portálu otevřených dat Ministerstva financí podle zákona č. 99/2019 Sb.
redirect_from:
  - /pages/accessibility.html
---
{% comment %}
  Structure and fixed texts from proposal/design/navrh/Pristupnost.dc.html, which follows the
  model statement required by vyhláška č. 523/2020 Sb.
  The assessment below is a self-assessment made during the redesign on 20. 11. 2026: automated
  testing with axe-core (WCAG 2.1 A/AA) of 17 page types in light and dark mode and on mobile,
  plus scripted checks of reflow at 320 px, headings, keyboard focus and target sizes. Issues in
  the portal's own code were fixed; what remains is listed under "Nepřístupný obsah".
  Before publishing, MF should confirm it (manual testing with screen readers and keyboard is
  still to be done) and verify the contact e-mail.
{% endcomment %}

Ministerstvo financí se zavazuje zpřístupnit Portál otevřených dat v souladu se zákonem č. 99/2019 Sb., o přístupnosti internetových stránek a mobilních aplikací.

Toto prohlášení o přístupnosti se vztahuje na internetové stránky data.mf.gov.cz, včetně katalogu datových sad.

# Stav souladu

<p class="callout" role="note"><strong>Stav souladu:</strong> Tyto internetové stránky jsou částečně v souladu se zákonem č. 99/2019 Sb., a to z důvodu nesouladu uvedeného níže.</p>

Posouzení vychází z normy EN 301 549 a požadavků WCAG 2.1 úrovně A a AA.

# Nepřístupný obsah

Níže uvedený obsah není přístupný z důvodu nesouladu se zákonem o přístupnosti:

- Interaktivní dokumentace REST API (nástroj Swagger UI) na stránce [REST API datových sad](/api/api-v1.html) obsahuje vnořené ovládací prvky, které čtečky obrazovky nemusí správně ohlásit (kritérium 4.1.2 Název, role, hodnota).
- Konzole pro dotazy SPARQL (nástroj YASGUI) na stránce [Katalog datových sad – SPARQL endpoint](/api/katalog.html) má pole bez popisku a záložky bez správné struktury pro asistivní technologie (kritéria 1.3.1 Informace a vztahy, 4.1.2 Název, role, hodnota), barevně zvýrazněný text v editoru dotazů s nedostatečným kontrastem (kritérium 1.4.3 Kontrast) a oblast s výsledky, kterou nelze posouvat klávesnicí (kritérium 2.1.1 Klávesnice).
- Záložky s výsledky na stránce Vyhledávání nemají správnou strukturu pro asistivní technologie (kritéria 1.3.1 Informace a vztahy, 4.1.2 Název, role, hodnota). Nedostatek odstraní připravovaná nová podoba vyhledávání.

Swagger UI a YASGUI jsou nástroje třetích stran vložené do portálu; jejich vnitřní kód ministerstvo neupravuje.

# Náhradní řešení

Dokumentace REST API je k dispozici také jako strojově čitelné schéma OpenAPI na adrese [https://data.mf.gov.cz/api/v1](https://data.mf.gov.cz/api/v1). Dotazy na katalog datových sad lze posílat přímo na SPARQL endpoint [https://data.mf.gov.cz/lod/sparql](https://data.mf.gov.cz/lod/sparql) bez použití konzole a datové sady lze procházet v [Katalogu datových sad](/catalog). Pokud potřebujete obsah v jiné formě, napište nám na [otevrenadata@mf.gov.cz](mailto:otevrenadata@mf.gov.cz).

# Vypracování prohlášení

Toto prohlášení bylo vypracováno dne 20. 11. 2026 na základě vlastního posouzení. Prohlášení bylo naposledy aktualizováno dne 20. 11. 2026.

# Zpětná vazba a kontaktní údaje

Nedostatky v přístupnosti nebo žádost o zpřístupnění obsahu nám můžete poslat na [otevrenadata@mf.gov.cz](mailto:otevrenadata@mf.gov.cz).
{% comment %}
  The design leaves the address as a placeholder; this is the portal's contact address from the
  footer, which still has to be verified (HANDOFF.md, section 7).
{% endcomment %}

# Postupy pro prosazování práva

Pokud nebudete spokojeni s odpovědí na oznámení nebo žádost týkající se přístupnosti, můžete se obrátit na Digitální a informační agenturu, [pristupnost@dia.gov.cz](mailto:pristupnost@dia.gov.cz).
