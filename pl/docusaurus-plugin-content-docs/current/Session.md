---
id: session
title: wdio session
description: Steruj przeglądarką, aplikacją mobilną lub desktopową z poziomu powłoki za pomocą krótkich poleceń wdio session, a następnie wyeksportuj kroki jako test.
---

`wdio session` utrzymuje jedną sesję WebdriverIO aktywną przez wiele krótkich poleceń powłoki. Używaj go, aby eksplorować interfejs użytkownika, sprawdzić zmianę i zamienić kroki, które zadziałały, w test. Jest częścią `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Sesja nosi nazwę `default`. Przekazuj `-s <name>` tylko wtedy, gdy potrzebujesz dwóch sesji jednocześnie. Strona [targets](/docs/session/targets) steruje jedną aplikacją testową Expo (guinea pig) w widocznym oknie Chrome oraz w oknie Electron, w obu przypadkach w rozmiarze desktopowym. Polecenia Android i iOS dla tej samej aplikacji znajdują się na tej stronie.

## Instalacja

`wdio session` jest częścią WebdriverIO CLI. `npx wdio` instaluje pakiet [`wdio`](https://www.npmjs.com/package/wdio) bez zakresu (unscoped) i uruchamia to CLI. Nie instalujesz `@wdio/session` samodzielnie.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` wyświetla przepływ pracy, akcje pogrupowane według kategorii, flagi globalne i kody wyjścia. `<action> --help` wyświetla argumenty danej akcji, flagi, platformy, przykłady i powiązane akcje. Ten sam tekst znajduje się na stronie [commands](/docs/session-commands). Skill agenta zawiera tylko podstawową pętlę i odsyła agentów do `--help` po resztę, dzięki czemu nie dezaktualizuje się, gdy CLI się zmienia.

Utwórz szkielet projektu za pomocą:

```sh
npm init wdio@latest
```

Zaakceptuj „Set up coding agent support”, aby zapisać `.agents/skills/wdio-session/SKILL.md`, sekcję w `AGENTS.md` oraz wpis `.wdio/session/` w gitignore. Zainstaluj skill później za pomocą:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` sprawdza Node.js, przeglądarkę, Appium, SDK i dane uwierzytelniające do chmury. `doctor <target>` sprawdza tylko to, czego potrzebuje dany cel. Proces kończy się kodem 1, gdy któreś sprawdzenie się nie powiedzie.

## Otwórz stronę i wykonaj na niej akcje

Otwórz Chrome w trybie headless (dodaj `--headed`, aby wyświetlić okno). `open` wyświetla interaktywne elementy strony:

```sh
npx wdio session open chrome http://localhost:3000
```

Element wygląda jak `button "Add to cart" [ref=e3]`. Użyj tego refa. Każda akcja raportuje, co zmieniła na stronie, wraz z refami dla nowych elementów, więc rzadko potrzebujesz osobnego `snapshot`:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` i `open safari` przyjmują ten sam URL. Chrome, Firefox i Edge są pobierane przy pierwszym użyciu, jeśli nie są zainstalowane. Safari wymaga macOS.

### Android

Android i iOS działają przez Appium 3. `doctor android` zgłasza brakujący serwer lub sterownik wraz z poleceniem instalacji.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Natywne aplikacje desktopowe: `open macos --bundle-id com.example.shop` oraz `open windows --app Root`.

### Electron

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` i `open dioxus ./my-app` wymagają swojego sterownika w `PATH`. Na Linuksie bez `DISPLAY` lub `WAYLAND_DISPLAY` zainstaluj Xvfb lub weston.

## Obserwacja i refy

| Polecenie | Do czego służy |
| --- | --- |
| `snapshot --interactive` | Elementy, na których możesz wykonywać akcje, każdy z refem |
| `snapshot --compact` | To samo drzewo bez nienazwanych pustych elementów opakowujących |
| `snapshot --urls` | Adresy linków przy każdym linku |
| `find "Add to cart"` | Wiersz ze świeżego snapshotu |
| `diff`, `snapshot --diff` | Co zmieniło się od poprzedniego snapshotu |
| `screenshot` | Układ strony. Pomiń, gdy snapshot odpowiada na pytanie |
| `pdf` | PDF bieżącej strony (`pdf report.pdf`). Sesje BiDi drukują w trybie headed i headless |
| `source` | HTML strony lub natywny XML |

Refy pochodzą z najnowszego snapshotu. Po nawigacji wykonaj snapshot ponownie. Stary ref kończy się błędem `REF_STALE`. Nieznany ref kończy się błędem `REF_NOT_FOUND`.

## `exec`

`exec` uruchamia kod WebdriverIO. Zawsze używaj `await` przy poleceniach. `$` zwraca jeden element i rzuca wyjątek, gdy go brakuje. Nie ma trybu synchronicznego ani `browser.element`.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Umieszczaj asercje w `exec` z użyciem `expect-webdriverio`. Użyj `visual check <tag>` (wymaga `@wdio/visual-service`), gdy pytanie dotyczy wyglądu ekranu.

## Eksport

`export` zapisuje spec na podstawie zarejestrowanych kroków. Refy są zastępowane stabilnymi selektorami.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` i `open safari` przyjmują ten sam URL. Inne cele, snapshoty, `exec`, eksport i wstrzymane uruchomienie testu są opisane na osobnych stronach w tej sekcji.

## Ta sekcja

| Strona | Do czego służy |
| --- | --- |
| [Targets](/docs/session/targets) | Przeglądarki, Android, iOS, desktop, Electron, Tauri, Dioxus i urządzenia w chmurze, w tym aplikacja demonstracyjna w Chrome, Androidzie i Electronie |
| [Snapshots and refs](/docs/session/snapshots) | Co jest na ekranie i refy, które klikasz |
| [Run code](/docs/session/exec) | `exec`, asercje i sprawdzenia wizualne |
| [Export a test](/docs/session/export) | Specy, page objecty i `.wdio/helpers` |
| [Debug a test](/docs/session/debug) | `wdio run --debug=agent` i `wdio repl --session` |
| [Commands](/docs/session-commands) | Każda akcja i flaga |

## Rozwiązywanie problemów

| Komunikat | Co zrobić |
| --- | --- |
| `SESSION_EXISTS` | Sesja o tej nazwie już działa. Użyj `-s` z inną nazwą lub `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | Uruchom ponownie `snapshot` i użyj refa z tego wyniku. |
| `NOT_EDITABLE` | Cel `fill` nie jest polem edytowalnym i nie zawiera pojedynczego pola edytowalnego (ani za `aria-controls`/`aria-owns`/etykietą). Uruchom `snapshot --scope <target>` i wypełnij ref pola. |
| `MISSING_DEPENDENCY` | Zainstaluj pakiet wskazany w błędzie lub uruchom `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | Uruchom wiersz `npx appium driver install …` z komunikatu błędu. |
| `MISSING_CREDENTIALS` | Wyeksportuj wskazane zmienne. Doctor nigdy nie wyświetla ich wartości. |
| `Session closed from wdio session` | Sesja debugowania została zamknięta. Wznów zamiast zamykać, gdy test ma być kontynuowany. |

Kody wyjścia: 0 sukces, 1 akcja się nie powiodła, 2 błędne użycie, 3 brakująca zależność lub dane uwierzytelniające, 4 brak sesji o tej nazwie.

## Następne kroki

- [Targets](/docs/session/targets) — otwórz przeglądarkę, aplikację Android lub iOS albo okno Electron
- [WebdriverIO for Coding Agents](/docs/ai-agents) — skill, dokumentacja i reguły projektu
- [wdio session commands](/docs/session-commands) — każda akcja i flaga