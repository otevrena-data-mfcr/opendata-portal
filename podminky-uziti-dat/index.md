---
layout: page
title: Podmínky užití dat
description: Za jakých podmínek můžete užívat otevřená data zveřejněná na Portálu otevřených dat Ministerstva financí.
---
{% comment %}
  Structure from proposal/design/navrh/Stranka.dc.html (variant "Podmínky užití dat"); the
  paragraph about the terms of individual distributions is the design's text.
  DRAFT FOR LEGAL REVIEW: the general terms, attribution and liability below are a proposal
  written during the redesign, not texts approved by MF. MF must approve the text before launch.

  Facts checked against the catalog (SPARQL, 4. 12. 2026): all 2 056 distributions carry the NKOD
  terms-of-use specification (pu:specifikace).
  - 1 561 distributions (798 of 1 172 datasets, the MONITOR data) point for both database rights
    to https://monitor.statnipokladna.gov.cz/datovy-katalog/licence. Those terms require
    attribution to MF without implying endorsement, forbid modifying or altering the data and
    require a link to the terms when sharing. The section "Data z portálu MONITOR" summarises
    them; the linked text is binding. For legal review: whether the MONITOR terms (no
    modification) are compatible with publishing the data as open data.
  - 469 distributions: no copyrighted works, no protected database, no personal data.
  - 24 distributions declare personal data (e.g. invoices, orders and contracts of MF, ARES,
    DotInfo, CRAB).
  - 8 specifications are empty (a catalog data quality issue).
  Other facts: open data under zákon č. 106/1999 Sb.; anonymisation before publishing
  (Výroční zpráva 2025); the REST API runs without an SLA (/api/api-v1.html).
{% endcomment %}

Data zveřejněná na Portálu otevřených dat Ministerstva financí jsou otevřená data ve smyslu zákona č. 106/1999 Sb. Jsou zdarma, ve strojově čitelných formátech a můžete je užívat ke komerčním i nekomerčním účelům. Přesné podmínky se liší podle datové sady, proto se vždy řiďte podmínkami uvedenými u distribuce, kterou používáte.

# Podmínky užití u jednotlivých datových sad

U každé distribuce v [katalogu datových sad](/catalog) je uvedeno, zda obsahuje autorská díla, zda jde o autorskoprávně chráněnou databázi, zda je chráněna zvláštním právem pořizovatele databáze a zda obsahuje osobní údaje.

Pokud se podmínky u distribuce liší od obecných podmínek na této stránce, platí podmínky uvedené u distribuce.

# Data bez omezení

U distribucí, které podle katalogu neobsahují autorská díla, nejsou chráněnou databází a nejsou chráněny zvláštním právem pořizovatele databáze, nejsou užívání, šíření, úpravy ani kombinace s jinými daty nijak omezeny.

# Data z portálu MONITOR

Většina datových sad v katalogu pochází z informačního portálu [MONITOR](https://monitor.statnipokladna.gov.cz) Státní pokladny (rozpočty a účetnictví státu a územních samospráv, číselníky). Na tato data se vztahují [Podmínky užívání dat a údajů zveřejněných na informačním portálu MONITOR](https://monitor.statnipokladna.gov.cz/datovy-katalog/licence), na které odkazuje i katalog. Podle nich můžete data užívat, šířit a začleňovat do vlastních děl, například programů nebo databází, a přitom musíte:

- vždy zřetelně uvést, že zdrojem dat je Ministerstvo financí ČR, a nevzbudit dojem, že vás nebo vaše užití dat ministerstvo podporuje,
- data neupravovat ani nepozměňovat a neužívat je způsobem nebo v souvislostech, které by mohly působit klamavě,
- při šíření dat nebo děl, která je využívají, odkázat na uvedené podmínky užívání.

Závazné je úplné znění podmínek na portálu MONITOR.

# Uvádění zdroje

Pokud podmínky užití distribuce vyžadují uvedení zdroje, jako u dat z portálu MONITOR, uveďte jako zdroj Ministerstvo financí ČR a odkaz na datovou sadu nebo portál, například:

> Zdroj: Ministerstvo financí ČR, Portál otevřených dat, data.mf.gov.cz

Uvedení zdroje oceníme i tam, kde to podmínky nevyžadují. Pokud data, u kterých je to dovoleno, upravíte, uveďte, že jde o upravená data.

# Osobní údaje

Data před zveřejněním upravujeme tak, aby neobsahovala osobní údaje, které zveřejnit nelze. Některé datové sady osobní údaje obsahují, například faktury, objednávky a smlouvy ministerstva. U takových distribucí je to v katalogu uvedeno. Při jejich dalším zpracování musíte dodržet předpisy o ochraně osobních údajů, zejména obecné nařízení o ochraně osobních údajů (GDPR).

# Odpovědnost

Ministerstvo financí dbá na správnost, úplnost a aktuálnost zveřejněných dat, nemůže je však zaručit. Za škody vzniklé jejich užitím neodpovídá. Data pocházející od resortních organizací nebo jiných subjektů zveřejňuje v podobě, v jaké je od nich obdrželo.

Aplikační rozhraní (API) jsou poskytována bez záruky dostupnosti. Pokud na dostupnosti dat závisí vaše služba, stáhněte si data předem nebo sledujte [aktuální stav služeb]({{ site.data.settings.status_url }}).

# Kontakt

S dotazy k podmínkám užití se obracejte na [otevrenadata@mf.gov.cz](mailto:otevrenadata@mf.gov.cz).
