---
id: snapshots
title: Migawki i refy
description: Odczytaj stronę za pomocą wdio session snapshot, a następnie wykonuj akcje na wypisanych refach.
---

Zrób migawkę, zanim klikniesz. Migawka to lista elementów, na których możesz wykonywać akcje. Każda interaktywna linia kończy się refem, np. `[ref=e3]`.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

Linia wygląda tak: `button "Add to cart" [ref=e3]`. Kolejne polecenie używa tego refa:

```sh
npx wdio session click e3
```

Refy pochodzą z najnowszej migawki. Po nawigacji zrób migawkę ponownie. Stary ref kończy się błędem `REF_STALE`. Nieznany ref kończy się błędem `REF_NOT_FOUND`.

:::caution Eksperymentalne

Tekstowy układ migawki oraz kształt, który wypisuje dla niej `--json`, są eksperymentalne: wydanie minor może je zmienić, na przykład po to, aby współdzielić jeden silnik migawek ze [śladem DevTools](/docs/devtools/wdio/trace-mode). Składnia refów (`e3`, `@e3`), akcje przyjmujące ref oraz kod, który rejestrują, pozostają stabilne. Pobieraj refy z migawki i nie parsuj pozostałej części jej linii.

:::

## Co uruchomić {#what-to-run}

| Polecenie | Do czego służy |
| --- | --- |
| `snapshot --interactive` | Elementy, na których możesz wykonywać akcje, każdy z refem |
| `find "Add to cart"` | Każde dopasowanie wraz z otaczającym je węzłem, np. całym elementem listy, dzięki czemu wartość obok dopasowania również zostaje pokazana. `-A`, `-B` i `-C` wypisują zwykły kontekst linii, jak grep |
| `diff`, `snapshot --diff` | Co zmieniło się od poprzedniej migawki. W przypadku `snapshot --diff` wartość `--offset` większa niż 1 oraz webowy `--viewport` są błędami użycia, a diff dłuższy niż `--max-chars` jest ucinany na granicy linii i podaje nazwę pliku migawki |
| `screenshot` | Układ. Pomiń go, gdy migawka odpowiada na pytanie |
| `source` | HTML strony lub natywny XML |

`snapshot` bez `--interactive` obejmuje większą część drzewa. Preferuj `--interactive`, gdy zamierzasz kliknąć lub coś wpisać.

## Co zmieniła akcja {#what-an-action-changed}

W sesji webowej `open` wypisuje interaktywną migawkę otwartej strony, a każda akcja, która może zmienić stronę (`click`, `fill`, `type`, `press`, `select`, `check`, `navigate`, `frame`, …), raportuje, co się zmieniło:

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

Gdy akcja otworzyła kartę, raport o tym informuje (`Opened a new tab [1]: https://…`); sesja pozostaje na bieżącej karcie, dopóki nie uruchomisz `tabs switch`. Gdy strona jest weryfikacją antybotową (Cloudflare, DataDome, Akamai, …), a nie właściwą witryną, raport również o tym informuje, raz na stronę. Sesja nie próbuje jej obejść; w przeglądarce headless sugeruje ponowne otwarcie z `--headed`.

Na tej samej stronie otrzymujesz nowe lub zmienione linie wraz z ich refami, w tym tekst, który nie jest interaktywny, jak powyższy status. Po nawigacji otrzymujesz interaktywne elementy nowej strony, a w przypadku dużej strony jednolinijkowe podsumowanie odsyłające do `find`. Dlatego rzadko potrzebujesz osobnego `snapshot` po akcji. Ustaw `WDIO_SESSION_CHANGES=0`, aby wyłączyć raport, i przekaż `open --no-snapshot`, aby pominąć migawkę po `open`.

## Ramki {#frames}

W sesji WebDriver BiDi migawka pokazuje zawartość ramek iframe strony, w tym tych z innych originów, pod ramką iframe, w której się znajdują:

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

Akcje na tych refach wchodzą do ramki, wykonują działanie i wracają do strony, a wypisany kod robi to samo. Wyświetlanych jest do pięciu ramek iframe, każda ucięta na 300 elementach; `frame e4` i `snapshot` pokazują całość ramki, która została ucięta. Ramki iframe mniejsze niż 100 pikseli kwadratowych, takie jak piksele śledzące, są pomijane.

## Shadow DOM i klikalne elementy bez roli {#shadow-dom-and-clickable-elements-without-a-role}

W WebDriver BiDi migawka obejmuje także zamknięte shadow rooty, a elementy, które mają jedynie listener kliknięcia (ikona podpięta za pomocą `addEventListener`), otrzymują ref. Taki element nie ma nazwy dostępnej, więc migawka go opisuje:

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

Na Androidzie, iOS, macOS i Windows migawka pochodzi ze źródła strony Appium. Dwie kontrolki, które współdzielą accessibility id, pozostają osobnymi refami, gdy pozostałe części ich selektorów się różnią. `snapshot --scope e3` ogranicza drzewo do tego refa.

## Powtarzające się kontrolki {#repeated-controls}

Gdy kilka kontrolek ma tę samą rolę i nazwę, np. przycisk „Add to cart” w każdym wierszu tabeli produktów, linia refa kończy się `∈ "<text>"`, czyli tekstem wiersza, karty lub elementu listy, który zawiera tę kontrolkę i żadnej innej o tej samej nazwie:

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

Tekst jest ucinany na 80 znakach. Kontrolka, której elementem jest landmark strony (link „Sign in” zarówno w nagłówku, jak i w stopce), nie otrzymuje go. Etykieta widocznej kontrolki formularza nie jest wymieniana: nazwę niesie sama kontrolka.

## Natywne dotknięcia {#native-taps}

Sesje webowe używają `click`. Sesje mobilne i natywne desktopowe używają `tap` na tym samym refie:

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## Rozwiązywanie problemów {#troubleshooting}

| Komunikat | Co zrobić |
| --- | --- |
| `REF_STALE` | Element z ostatniej migawki zniknął. Uruchom `snapshot` i użyj nowego refa. |
| `REF_NOT_FOUND` | Tego id nigdy nie było w tej sesji. Ref w twoim poleceniu nie pasuje do najnowszej migawki. |
| `NO_MATCH` | `find` nie znalazł tego tekstu. Zrób migawkę i odczytaj nazwy, które faktycznie tam są. |
| `NOT_EDITABLE` | Cel `fill` nie jest polem edytowalnym i nie zawiera pojedynczego pola edytowalnego (ani za `aria-controls`/`aria-owns`/etykietą). Uruchom `snapshot --scope <target>` i wypełnij ref pola. |

## Następne kroki {#next-steps}

- [Uruchamianie kodu](/docs/session/exec) — asercje i kroki, które wykraczają poza jedno polecenie
- [Polecenia](/docs/session-commands) — flagi `snapshot`, `find`, `diff`, `screenshot` i `source`