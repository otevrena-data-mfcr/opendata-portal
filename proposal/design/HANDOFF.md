# Předání návrhu – Portál otevřených dat MF (web)

Tento projekt obsahuje **web portálu**: úvodní stránku, Průvodce daty, články, Návody a analýzy, API, vyhledávání a textové stránky. **Katalog datových sad** (výpis, detail datové sady, nadřazená datová sada) je **samostatný projekt** – oba ale musí vypadat jako jeden web (stejná hlavička, patička, barvy, tmavý režim).

> **Poznámka z implementace:** katalog je webová komponenta `<opendata-catalog>`, kterou portál vkládá do své stránky `/catalog` (`catalog/index.html`). Hlavičku a patičku katalogu tedy dodává portál a v projektu katalogu se neimplementují; komponenta je navíc sdílená s dalšími organizacemi. V projektu katalogu se řeší jen vnitřek komponenty (výpis, detail datové sady) – barvy z tokenů a tmavý režim.

## 0. První úkol

**Loga MF:** v návrhu jsou obě loga (světlé i negativní) jen jako PNG v `design/shared/assets/`. Stáhnout oficiální **SVG obou verzí z brandcloudu** a použít je.

## 1. Zadání a zásady

- Redesign data.mf.gov.cz; moderní a přehledný. Cílová skupina hlavně úředníci, ale musí být srozumitelný i pro veřejnost.
- **Jen čeština** (bez přepínače jazyka). **Tmavý režim zachovat** (přepínač v hlavičce; výchozí podle systému je možné doplnit).
- Design: gov.cz design system s mírou volnosti, komponenty dle gov-materials 4.7, ikony **výhradně** z gov-icons 4.7 (výjimka: vlastní obrys ČR).
- Přístupnost: WCAG 2.1 AA (zákon č. 99/2019 Sb.); kontrast min. 4,5:1, skutečné `<button>`/`<a>`/`<label>`, `aria-label` u ikonových tlačítek.
- Barvy, typografie a ikony: `design/shared/` (viz README tam).

## 2. Jak číst návrh

`design/navrh/*.dc.html` jsou **prototypy z Claude Design**, ne produkční kód:
- markup se šablonou: `{{hodnota}}`, `<sc-if>` (podmínka), `<sc-for>` (cyklus); logika a ukázková data jsou ve `<script type="text/x-dc">` (`renderVals()`),
- styly jsou většinou inline; barvy přes CSS proměnné z `tokens.css`; mobilní pravidla v `<helmet><style>` (`@media (max-width: 760px)`),
- tmavý režim = třída `dark` na kořenovém prvku,
- `[text v hranatých závorkách]` = zástupný text, který musí dodat MF,
- data (datové sady, data aktualizací, počty) jsou ukázková,
- odkazy mezi stránkami (`href="Katalog.dc.html"`) slouží jen pro proklik v návrhu.

## 3. Stránky

| Soubor | Stránka | Navržená URL |
| --- | --- | --- |
| `Main.dc.html` | Úvodní stránka | `/` |
| `Pruvodce.dc.html` | Průvodce daty – rozcestník článků | `/pruvodce-daty` |
| `Clanek.dc.html` | Šablona článku (tweak „Článek“: Sazby stravného, ARES, MONITOR, Návod) | `/pruvodce-daty/<slug>`, `/navody-a-analyzy/<slug>` |
| `Navody.dc.html` | Návody a analýzy – výpis | `/navody-a-analyzy` |
| `Api.dc.html` | Aplikační rozhraní – výpis | `/api` |
| `Vyhledavani.dc.html` | Výsledky celostránkového vyhledávání | `/hledat?q=` |
| `Pristupnost.dc.html` | Prohlášení o přístupnosti | `/prohlaseni-o-pristupnosti` |
| `Stranka.dc.html` | Textová stránka (tweak: O portálu, Podmínky užití dat, Mapa stránek) | `/o-portalu`, `/podminky-uziti-dat`, `/mapa-stranek` |
| `Chyba404.dc.html` | Stránka nenalezena | 404 |

Katalog běží jinde (projekt katalogu), odkazy z webu na něj: `/katalog`, detail datové sady, nadřazená datová sada.

## 4. Společné prvky (portál je dodává i stránce katalogu)

**Hlavička**
- Logo + „Portál otevřených dat“ → úvodní stránka (`aria-label="Portál otevřených dat Ministerstva financí – úvodní stránka"`).
- Hlavní navigace: Katalog datových sad · Průvodce daty · Návody a analýzy · API · O portálu. **„Úvod“ v navigaci není** (vede tam logo). Aktivní položka modrá s podtržením 3 px.
- Celostránkové vyhledávání „Hledat na celém portálu“ (vede na `/hledat`). Křížek pro vymazání = nativní, obarvený ikonou `x-lg` v `--color-link`.
- Přepínač tmavého režimu (`role="switch"`), ikony slunce/měsíc.
- Mobil: hamburger menu s vyhledáváním, odkazy a přepínačem režimu.

**Drobečková navigace** na všech stránkách kromě úvodní: vždy začíná „Úvod“.

**Patička** (tmavě modrá): Kontakt (Ministerstvo financí ČR, Letenská 15, 118 10 Praha 1, **otevrenadata@mf.gov.cz** – adresu ověřit), Portál, Informační systémy (ARES, MONITOR, Registr dotací, Faktury a smlouvy), O portálu (Prohlášení o přístupnosti, Podmínky užití dat, Aktuální stav služeb, Mapa stránek). Odkaz na síť X byl odstraněn.

## 5. Stránky podrobně

### Úvodní stránka
1. Hero: nadtitulek „Otevřená data Ministerstva financí“, nadpis, perex, tlačítka (Procházet katalog datových sad / Jak pracovat s daty?), fotografie „do ztracena“ (volitelně s obrysy grafů), karta se statistikami (počet datových sad, organizací, objem dat; volitelně datum poslední aktualizace) – čísla ze SPARQL.
2. **Průvodce daty** – 9 článků jako karty (ikona, název, popis, počet datových sad), odkaz „Všechny články“.
3. **Naposledy aktualizované datové sady** – vlevo nadpis, číslo „[N] datových sad aktualizováno za posledních 30 dní“ a odkaz do katalogu; vpravo seznam 6 posledních změn (datum, název, téma, štítky formátů). Data ze SPARQL (řazení podle data změny).
4. **Informační systémy** – karty ARES, MONITOR, Registr dotací, Faktury a smlouvy → vedou na **detail systému na portálu** (šablona článku), ne přímo ven.

### Průvodce daty a články
- Průvodce = 21 článků (seznam na stránce). Témata na webu jsou **články**, které vysvětlují souvislosti; katalogová témata (ze SPARQL) zůstávají beze změny.
- Článek: text (max. 800 px), pravý sloupec jen s bloky, které článek má: **Datové sady** (název → detail; štítky formátů jen informativní, bez přímého stažení), **Související témata**, **Další zdroje** (vnější odkazy).
- Návod: štítek Návod, datum, autor, odkaz „Zdrojový kód: GitHub“, štítky nástrojů; box „Upozornění“; buňky kódu `In [n]:` a výstupní tabulka `Out [n]:` (posun do strany).
- Detail informačního systému = šablona článku (volitelně tlačítko „Přejít do systému X“ v záhlaví).
- Detail datové sady v katalogu zobrazí odkaz na článek, pokud na ni článek odkazuje → **vazba článek ↔ datová sada se ukládá na straně webu (CMS)** a musí být katalogu dostupná.

### Návody a analýzy
Řádkové karty (pevná výška 156 px, mobil 232 px): štítek typu (Návod modře / Analýza zeleně), datum · autor, název (1 řádek), popis (2 řádky), štítky nástrojů. Filtr Vše / Návody / Analýzy s počty. Řazení od nejnovějších.

### API
Řádkové karty (124 px): název, popis, šipka. Bez ikon, bez štítků technologií.

### Vyhledávání
- Záložky s počty: Vše · Datové sady · Průvodce daty · Návody a analýzy · API a ostatní stránky.
- „Vše“ = skupiny, každá max. 3 výsledky + „Zobrazit všechny výsledky (N)“.
- Datové sady stejné karty jako v katalogu; ostatní obsah karta se štítkem typu.
- Shoda v názvu výš než shoda jen v popisu; ideálně zvýraznit hledané slovo; české skloňování řeší vyhledávač.
- Prázdný výsledek: hláška + tlačítka Katalog datových sad / Průvodce daty.

### Textové stránky a 404
- O portálu, Podmínky užití dat, Mapa stránek, Prohlášení o přístupnosti – texty v `[závorkách]` doplní MF (přístupnost až po posouzení nového webu; dozorový orgán Digitální a informační agentura, pristupnost@dia.gov.cz).
- 404: „Tuto stránku jsme nenašli“, odkaz na vyhledávání v záhlaví, tip pro staré stránky témat → Průvodce daty. Kvůli zaniklým adresám nastavit **přesměrování starých URL**.

## 6. Rozhodnutí z návrhu

- Stránka **Aplikace** se neruší bez náhrady: MONITOR → detail informačního systému, CityVizor → box v článku **Hospodaření obcí**.
- Odkaz „Aktuální stav služeb“ – rozhodnout, zda externí stránka, nebo vlastní.
- Drobečková navigace zůstává i na stránkách první úrovně.

## 7. Otevřené úkoly

- [ ] Oficiální SVG loga (světlé + negativní) z brandcloudu
- [ ] Ověřit e-mail otevrenadata@mf.gov.cz
- [ ] Texty O portálu, Podmínky užití dat, Prohlášení o přístupnosti
- [ ] Box s CityVizorem v článku Hospodaření obcí; text o MONITORu na detail informačního systému
- [ ] Zástupné hodnoty na úvodní stránce ([N], [POČET], [DATUM], [Krátký popis …])
- [ ] Cíl odkazu „Aktuální stav služeb“
- [ ] Zvýraznění hledaného slova ve výsledcích
- [ ] Přesměrování starých URL (témata, Aplikace)
- [ ] Ověřit práva k fotografii v hero
