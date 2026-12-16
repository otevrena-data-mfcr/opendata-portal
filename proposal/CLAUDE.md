# Portál otevřených dat MF – web

Nový web portálu data.mf.gov.cz (úvod, Průvodce daty, články, Návody a analýzy, API, vyhledávání, textové stránky, 404). Katalog datových sad je samostatný projekt (webová komponenta) se stejným vzhledem; na portálu je vložený do stránky `/catalog`.

- Specifikace: `design/HANDOFF.md` – **přečíst před prací**.
- Návrh stránek (prototypy z Claude Design, ne produkční kód): `design/navrh/*.dc.html`.
- Sdílené tokeny, loga, ikony: `design/shared/`.

## Zásady (platí pro celý portál)

- Jazyk webu: **jen čeština**. Kód a komentáře mohou být anglicky.
- Vzhled: gov.cz design system (designsystem.gov.cz, Figma gov-materials 4.7) s mírou volnosti. Barvy, typografie a rozměry **jen z `design/shared/tokens.css`** – žádné vlastní hex barvy.
- Ikony **výhradně z gov-icons 4.7** (`design/shared/icons/`); výjimka je vlastní obrys ČR. Žádné emoji.
- **Tmavý režim** je povinný pro všechny komponenty (třída `dark` / `[data-theme="dark"]`).
- Přístupnost WCAG 2.1 AA (zákon č. 99/2019 Sb.): sémantické HTML, kontrast ≥ 4,5:1, viditelný focus, dotykové cíle ≥ 44 px, `aria-label` u ikonových tlačítek.
- Mobilní zlom 760 px; stránky musí fungovat od 320 px šířky.
- Loga MF jsou v návrhu jen PNG – **použít oficiální SVG z brandcloudu** (světlé i negativní).
- Nevymýšlet obsah: texty v `[hranatých závorkách]` jsou zástupné a doplní je MF.
- Hlavičku a patičku dodává **jen portál**: stránka katalogu (`/catalog`) je stránka portálu, do které je vložená webová komponenta `<opendata-catalog>` z projektu katalogu. Komponenta hlavičku ani patičku nemá a mít nemá (používají ji i jiné organizace). V projektu katalogu se řeší jen vzhled vnitřku komponenty (tokeny, tmavý režim).
