---
id: session
title: wdio session
description: Steruj przeglądarką, aplikacją mobilną lub desktopową z poziomu powłoki za pomocą krótkich poleceń wdio session, a następnie wyeksportuj kroki jako test.
---

`wdio session` utrzymuje jedną sesję WebdriverIO przez wiele krótkich poleceń powłoki. Używaj go do eksplorowania interfejsu użytkownika, sprawdzania zmian i przekształcania kroków, które zadziałały, w test. Jest częścią `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Sesja ma nazwę `default`. Przekaż `-s <name>` tylko wtedy, gdy potrzebujesz dwóch sesji jednocześnie. Strona [targets](/docs/session/targets) steruje jedną aplikacją testową Expo w widocznym oknie Chrome oraz w oknie Electron, obie w rozmiarze desktopowym. Polecenia dla Androida i iOS dla tej samej aplikacji znajdują się na tej stronie.

## Instalacja {#install}

`wdio session` jest częścią WebdriverIO CLI. `npx wdio` instaluje pakiet [`wdio`](https://www.npmjs.com/package/wdio) bez zakresu (unscoped) i uruchamia to CLI. Nie instalujesz `@wdio/session` samodzielnie.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` wyświetla przepływ pracy, akcje pogrupowane według kategorii, flagi globalne i kody wyjścia. `<action> --help` wyświetla argumenty, flagi, platformy, przykłady i powiązane akcje danej akcji. Ten sam tekst znajduje się na stronie [commands](/docs/session-commands). Umiejętność (skill) agenta zawiera tylko podstawową pętlę i odsyła agentów do `--help` po resztę, dzięki czemu nie dezaktualizuje się, gdy CLI się zmienia.

Utwórz szkielet projektu za pomocą:

```sh
npm init wdio@latest
```

Zaakceptuj „Set up coding agent support”, aby zapisać `.agents/skills/wdio-session/SKILL.md`, sekcję `AGENTS.md` oraz wpis `.wdio/session/` w gitignore. Umiejętność możesz zainstalować później za pomocą:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` sprawdza Node.js, przeglądarkę, Appium, SDK i dane uwierzytelniające chmury. `doctor <target>` sprawdza tylko to, czego potrzebuje dany cel. Proces kończy się kodem 1, gdy któreś sprawdzenie się nie powiedzie.

## Otwórz stronę i wykonuj na niej akcje {#open-a-page-and-act-on-it}

Otwórz Chrome w trybie headless (dodaj `--headed`, aby wyświetlić okno). `open` wypisuje interaktywne elementy strony:

```sh
npx wdio session open chrome http://localhost:3000
```

Element wygląda jak `button "Add to cart" [ref=e3]`. Użyj tego ref. Każda akcja raportuje, co zmieniła na stronie, wraz z refami dla nowych elementów, więc rzadko potrzebujesz osobnego `snapshot`:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` i `open safari` przyjmują ten sam URL. Chrome, Firefox i Edge są pobierane przy pierwszym użyciu, jeśli nie są zainstalowane. Lokalne Safari wymaga macOS. Safari w chmurze lub zdalne działa z dowolnego hosta.

### Android {#android}

Android i iOS działają przez Appium 3. `doctor android` zgłasza brakujący serwer lub sterownik wraz z poleceniem instalacji.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Natywne aplikacje desktopowe: `open macos --bundle-id com.example.shop` oraz `open windows --app Root`.

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` i `open dioxus ./my-app` wymagają, aby ich sterownik znajdował się w `PATH`. W systemie Linux bez `DISPLAY` lub `WAYLAND_DISPLAY` zainstaluj Xvfb lub weston.

## Obserwacja i refy {#observation-and-refs}

| Polecenie | Do czego służy |
| --- | --- |
| `snapshot --interactive` | Elementy, na których możesz wykonywać akcje, każdy z refem |
| `snapshot --compact` | To samo drzewo z usuniętymi pustymi kontenerami bez nazwy |
| `snapshot --urls` | Adresy linków przy każdym linku |
| `find "Add to cart"` | Wiersz ze świeżego snapshotu |
| `diff`, `snapshot --diff` | Co zmieniło się od poprzedniego snapshotu |
| `screenshot` | Układ strony. Pomiń go, gdy snapshot odpowiada na pytanie |
| `pdf` | PDF bieżącej strony (`pdf report.pdf`). Sesje BiDi drukują zarówno w trybie headed, jak i headless |
| `source` | HTML strony lub natywny XML |

Refy pochodzą z najnowszego snapshotu. Po nawigacji wykonaj snapshot ponownie. Stary ref kończy się błędem `REF_STALE`. Nieznany ref kończy się błędem `REF_NOT_FOUND`.

## `exec` {#exec}

`exec` uruchamia kod WebdriverIO. Zawsze używaj `await` przy poleceniach. `$` zwraca jeden element i rzuca wyjątek, gdy go brakuje. Nie ma trybu synchronicznego ani `browser.element`.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Umieszczaj asercje w `exec` z użyciem `expect-webdriverio`. Użyj `visual check <tag>` (wymaga `@wdio/visual-service`), gdy pytanie dotyczy wyglądu ekranu.

## Eksport {#export}

`export` zapisuje specyfikację z nagranych kroków. Refy są zastępowane stabilnymi selektorami.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` i `open safari` przyjmują ten sam URL. Inne cele, snapshoty, `exec`, eksport i wstrzymane uruchomienie testu są opisane na osobnych stronach w tej sekcji.

## Ta sekcja {#this-section}

| Strona | Do czego służy |
| --- | --- |
| [Cele](/docs/session/targets) | Przeglądarki, Android, iOS, desktop, Electron, Tauri, Dioxus i urządzenia w chmurze, w tym aplikacja demonstracyjna w Chrome, na Androidzie i w Electron |
| [Snapshoty i refy](/docs/session/snapshots) | Co jest na ekranie i refy, które klikasz |
| [Uruchamianie kodu](/docs/session/exec) | `exec`, asercje i sprawdzenia wizualne |
| [Eksport testu](/docs/session/export) | Specyfikacje, page objecty i `.wdio/helpers` |
| [Debugowanie testu](/docs/session/debug) | `wdio run --debug=agent` i `wdio repl --session` |
| [Polecenia](/docs/session-commands) | Każda akcja i flaga |

## Rozwiązywanie problemów {#troubleshooting}

| Komunikat | Co zrobić |
| --- | --- |
| `SESSION_EXISTS` | Sesja o tej nazwie już działa. Użyj `-s` z inną nazwą lub `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | Uruchom ponownie `snapshot` i użyj refa z tego wyniku. |
| `NOT_EDITABLE` | Cel `fill` nie jest polem edytowalnym i nie zawiera w sobie pojedynczego pola edytowalnego (ani za `aria-controls`/`aria-owns`/etykietą). Uruchom `snapshot --scope <target>` i wypełnij ref pola. |
| `MISSING_DEPENDENCY` | Zainstaluj pakiet wskazany w błędzie lub uruchom `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | Uruchom wiersz `npx appium driver install …` z komunikatu błędu. |
| `MISSING_CREDENTIALS` | Wyeksportuj wskazane zmienne. Doctor nigdy nie wyświetla ich wartości. |
| `Session closed from wdio session` | Sesja debugowania została zamknięta. Użyj wznowienia zamiast zamknięcia, gdy test ma być kontynuowany. |

Kody wyjścia: 0 sukces, 1 akcja się nie powiodła, 2 nieprawidłowe użycie, 3 brakująca zależność lub dane uwierzytelniające, 4 brak sesji o tej nazwie.

## Kolejne kroki {#next-steps}

- [Cele](/docs/session/targets) — otwórz przeglądarkę, aplikację na Androida lub iOS albo okno Electron
- [WebdriverIO dla agentów kodujących](/docs/ai-agents) — umiejętność, dokumentacja i reguły projektu
- [Polecenia wdio session](/docs/session-commands) — każda akcja i flaga