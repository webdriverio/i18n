---
id: visual-testing
title: Testy wizualne
description: "Porównuj zrzuty ekranów, elementów lub całych stron z obrazami bazowymi za pomocą @wdio/visual-service, w tym instalacja i użycie."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Co potrafi? {#what-can-it-do}

WebdriverIO umożliwia porównywanie obrazów ekranów, elementów lub całych stron dla

-   🖥️ przeglądarek desktopowych (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 przeglądarek mobilnych / na tabletach (Chrome na emulatorach Androida / Safari na symulatorach iOS / symulatorach / prawdziwych urządzeniach) przez Appium
-   📱 aplikacji natywnych (emulatory Androida / symulatory iOS / prawdziwe urządzenia) przez Appium (🌟 **NOWOŚĆ** 🌟)
-   📳 aplikacji hybrydowych przez Appium

za pośrednictwem [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service), czyli lekkiej usługi WebdriverIO.

Pozwala to na:

-   zapisywanie lub porównywanie zrzutów **ekranów/elementów/całych stron** z obrazem bazowym
-   automatyczne **tworzenie obrazu bazowego**, gdy go jeszcze nie ma
-   **zasłanianie niestandardowych obszarów**, a nawet **automatyczne wykluczanie** paska stanu i/lub pasków narzędzi (tylko urządzenia mobilne) podczas porównania
-   powiększanie wymiarów zrzutów ekranu elementów
-   **ukrywanie tekstu** podczas porównywania stron internetowych, aby:
    -   **poprawić stabilność** i zapobiec niestabilności wynikającej z renderowania czcionek
    -   skupić się wyłącznie na **układzie** strony
-   korzystanie z **różnych metod porównywania** oraz zestawu **dodatkowych matcherów** dla bardziej czytelnych testów
-   weryfikowanie, jak Twoja strona **obsługuje nawigację klawiszem Tab)**, zobacz także [Nawigacja klawiszem Tab po stronie](#tabbing-through-a-website)
-   i wiele więcej, zobacz opcje [usługi](./visual-testing/service-options) oraz [metod](./visual-testing/method-options)

Usługa jest lekkim modułem służącym do pobierania potrzebnych danych i zrzutów ekranu dla wszystkich przeglądarek/urządzeń. Moc porównywania pochodzi z [Pixelmatch](https://github.com/mapbox/pixelmatch), szybkiej i dokładnej biblioteki do percepcyjnego porównywania obrazów. Od wersji v11 mierzy ona różnice kolorów w przestrzeni barw OKLab przy użyciu odległości HyAB (pixelmatch 8), co jest bliższe temu, jak ludzie postrzegają kolory. Obrazy są przetwarzane za pomocą [fast-png](https://github.com/image-js/fast-png), kodeka PNG bez natywnych zależności.

:::info UWAGA dotycząca aplikacji natywnych/hybrydowych
Metody `saveScreen`, `saveElement`, `checkScreen`, `checkElement` oraz matchery `toMatchScreenSnapshot` i `toMatchElementSnapshot` mogą być używane dla aplikacji natywnych/kontekstu natywnego.

Jeśli chcesz używać ich dla aplikacji hybrydowych, ustaw właściwość `isHybridApp:true` w ustawieniach usługi.
:::

:::caution Aktualizacja z v10?

`@wdio/visual-service` **v11** obsługuje wyłącznie **WebdriverIO v10** (oraz Node.js 22.23.4+, 24.22.1+ lub 26.12.1+). W przypadku WebdriverIO v9 pozostań przy `@wdio/visual-service@10`.

v11 porównuje kolory za pomocą pixelmatch 8 (przestrzeń barw OKLab, odległość HyAB) zamiast YIQ. Skala progu oraz presety `ignore*` nie uległy zmianie, ale **procenty niezgodności mogą nieco różnić się** od v10 dla tych samych obrazów. Twój kod testów nie wymaga zmian. Jeśli jakieś sprawdzenie zależy od dokładnego procentu niezgodności lub wąskiej tolerancji, zweryfikuj je ponownie po aktualizacji.

Niektóre poprawki w v11 mogą również jednorazowo zmienić obraz bazowy:

-   **Zrzuty ekranu dużych elementów na iOS:** dla elementu, który nie mieścił się w całości w obszarze widoku, obraz miał rozmiar całego elementu, ale część poza obszarem widoku była czarna ([appium/appium#22939](https://github.com/appium/appium/issues/22939)). Teraz obraz zawiera tylko widoczną część elementu, tak jak na Androidzie.
-   **Zrzuty ekranu elementów z `biDiOrigin: 'viewport'`:** w sesji WebDriver BiDi zrzut ekranu wycina teraz sam element, także gdy strona jest przewinięta.
-   **Przewijanie z powrotem:** sprawdzenia elementów (z `autoElementScroll`) oraz sprawdzenia całych stron przewijają teraz stronę z powrotem do miejsca, w którym była. Sprawdzenie obszaru widoku uruchomione bezpośrednio po nich może dać inny obraz.

Wszystkie zmiany znajdziesz w [przewodniku migracji do v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

:::

:::caution Aktualizacja z v9 (lub niższej)?

`@wdio/visual-service` **v10** zmieniła silnik porównywania z **ResembleJS** na **[Pixelmatch](https://github.com/mapbox/pixelmatch)**. Pixelmatch używa percepcyjnego modelu kolorów (YIQ) zamiast surowego RGB, więc procenty niezgodności będą się różnić od v9. Oznacza to, że:

-   **Twój kod testów nie wymaga zmian.** Wszystkie nazwy metod, nazwy opcji i matchery są identyczne.
-   **Twoje obrazy bazowe mogą wymagać aktualizacji.** Po aktualizacji uruchom zestaw testów i przejrzyj wszelkie różnice wizualne. Możesz zaktualizować poszczególne niezaliczone obrazy bazowe za pomocą `--update-visual-baseline` lub usunąć cały folder z obrazami bazowymi i pozwolić, aby `autoSaveBaseline` utworzył go od nowa. Szczegóły znajdziesz w [FAQ](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline).

:::

## Instalacja {#installation}

Najprostszym sposobem jest dodanie `@wdio/visual-service` jako zależności deweloperskiej w pliku `package.json`, za pomocą:

```sh
npm install --save-dev @wdio/visual-service
```

To polecenie instaluje v11, która wymaga WebdriverIO v10. W projekcie z WebdriverIO v9 zainstaluj v10 usługi:

```sh
npm install --save-dev @wdio/visual-service@10
```

## Użycie {#usage}

`@wdio/visual-service` może być używana jak zwykła usługa. Możesz ją skonfigurować w pliku konfiguracyjnym w następujący sposób:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Konfiguracja
    // =====
    services: [
        [
            "visual",
            {
                // Niektóre opcje, więcej znajdziesz w dokumentacji
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... więcej opcji
            },
        ],
    ],
    // ...
};
```

Więcej opcji usługi znajdziesz [tutaj](/docs/visual-testing/service-options).

Po skonfigurowaniu w konfiguracji WebdriverIO możesz zacząć dodawać asercje wizualne do [swoich testów](/docs/visual-testing/writing-tests).

### Capabilities {#capabilities}
Aby korzystać z modułu Visual Testing, **nie musisz dodawać żadnych dodatkowych opcji do capabilities**. Jednak w niektórych przypadkach możesz chcieć dodać dodatkowe metadane do testów wizualnych, takie jak `logName`.

`logName` pozwala przypisać niestandardową nazwę do każdego zestawu capabilities, która może następnie zostać uwzględniona w nazwach plików obrazów. Jest to szczególnie przydatne do rozróżniania zrzutów ekranu wykonanych w różnych przeglądarkach, na różnych urządzeniach lub w różnych konfiguracjach.

Aby to włączyć, możesz zdefiniować `logName` w sekcji `capabilities` i upewnić się, że opcja `formatImageName` w usłudze Visual Testing się do niego odwołuje. Oto jak to skonfigurować:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Konfiguracja
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Niestandardowa nazwa logu dla Chrome
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Niestandardowa nazwa logu dla Firefox
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // Niektóre opcje, więcej znajdziesz w dokumentacji
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // Poniższy format użyje `logName` z capabilities
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... więcej opcji
            },
        ],
    ],
    // ...
};
```

#### Jak to działa {#how-it-works}
1. Ustawienie `logName`:

    - W sekcji `capabilities` przypisz unikalny `logName` do każdej przeglądarki lub urządzenia. Na przykład `chrome-mac-15` identyfikuje testy uruchamiane w Chrome na macOS w wersji 15.

2. Niestandardowe nazewnictwo obrazów:

    - Opcja `formatImageName` włącza `logName` do nazw plików zrzutów ekranu. Na przykład, jeśli `tag` to homepage, a rozdzielczość to `1920x1080`, wynikowa nazwa pliku może wyglądać tak:

        `homepage-chrome-mac-15-1920x1080.png`

3. Korzyści z niestandardowego nazewnictwa:

    - Rozróżnianie zrzutów ekranu z różnych przeglądarek lub urządzeń staje się znacznie łatwiejsze, szczególnie podczas zarządzania obrazami bazowymi i debugowania rozbieżności.

4. Uwaga dotycząca wartości domyślnych:

    -Jeśli `logName` nie jest ustawiony w capabilities, opcja `formatImageName` wyświetli go jako pusty ciąg znaków w nazwach plików (`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

Obsługujemy również [multi-remote](https://webdriver.io/docs/multiremote/). Aby działało to poprawnie, upewnij się, że dodajesz `wdio-ics:options` do
swoich capabilities, tak jak pokazano poniżej. Dzięki temu każdy zrzut ekranu będzie miał własną, unikalną nazwę.

[Pisanie testów](/docs/visual-testing/writing-tests) nie będzie się niczym różnić w porównaniu z używaniem [testrunnera](https://webdriver.io/docs/testrunner)

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // TO!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // TO!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### Uruchamianie programowe {#running-programmatically}

Oto minimalny przykład użycia `@wdio/visual-service` za pomocą opcji `remote`:

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// "Uruchom" usługę, aby dodać niestandardowe komendy do `browser`
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// lub użyj tego WYŁĄCZNIE do zapisania zrzutu ekranu
await browser.saveFullPageScreen("examplePaged", {});

// lub użyj tego do walidacji. Obu metod nie trzeba łączyć, zobacz FAQ
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### Nawigacja klawiszem Tab po stronie {#tabbing-through-a-website}

Możesz sprawdzić, czy strona jest dostępna przy użyciu klawisza <kbd>TAB</kbd>. Testowanie tego aspektu dostępności zawsze było czasochłonnym (ręcznym) zadaniem i dość trudnym do zautomatyzowania.
Dzięki metodom `saveTabbablePage` i `checkTabbablePage` możesz teraz rysować linie i kropki na swojej stronie, aby zweryfikować kolejność nawigacji klawiszem Tab.

Pamiętaj, że jest to przydatne tylko dla przeglądarek desktopowych, a **NIE\*\*** dla urządzeń mobilnych. Wszystkie przeglądarki desktopowe obsługują tę funkcję.

:::note

Ta praca została zainspirowana wpisem na blogu [Viva Richardsa](https://github.com/vivrichards600) zatytułowanym ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript).

Sposób wybierania elementów dostępnych przez Tab opiera się na module [tabbable](https://github.com/davidtheclark/tabbable). Jeśli wystąpią jakiekolwiek problemy z nawigacją klawiszem Tab, zapoznaj się z [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md), a zwłaszcza z sekcją [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details.

:::

#### Jak to działa {#how-does-it-work}

Obie metody utworzą element `canvas` na Twojej stronie i narysują linie oraz kropki, aby pokazać, dokąd przeniósłby się fokus po naciśnięciu klawisza TAB przez użytkownika końcowego. Następnie zostanie wykonany zrzut ekranu całej strony, aby dać Ci dobry przegląd przepływu.

:::important

**Używaj `saveTabbablePage` tylko wtedy, gdy potrzebujesz utworzyć zrzut ekranu i NIE chcesz go porównywać **z **obrazem bazowym**.\*\*\*\*

:::

Jeśli chcesz porównać przepływ nawigacji klawiszem Tab z obrazem bazowym, możesz użyć metody `checkTabbablePage`. **NIE** musisz używać obu metod razem. Jeśli obraz bazowy został już utworzony, co może nastąpić automatycznie po podaniu `autoSaveBaseline: true` podczas tworzenia instancji usługi,
`checkTabbablePage` najpierw utworzy obraz _rzeczywisty_, a następnie porówna go z obrazem bazowym.

##### Opcje {#options}

Obie metody używają tych samych opcji co `saveFullPageScreen` lub `compareFullPageScreen`.

#### Przykład {#example}

Oto przykład działania nawigacji klawiszem Tab na naszej [stronie testowej (guinea pig)](https://guinea-pig.webdriver.io/image-compare.html):

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### Automatyczna aktualizacja niezaliczonych migawek wizualnych {#automatically-update-failed-visual-snapshots}

Zaktualizuj obrazy bazowe z poziomu wiersza poleceń, dodając argument `--update-visual-baseline`. Spowoduje to:

-   automatyczne skopiowanie wykonanego rzeczywistego zrzutu ekranu i umieszczenie go w folderze z obrazami bazowymi
-   jeśli wystąpią różnice, test zostanie zaliczony, ponieważ obraz bazowy został zaktualizowany

**Użycie:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Przy uruchomieniu z logami w trybie info/debug zobaczysz następujące dodane wpisy

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Obsługa TypeScript {#typescript-support}

Ten moduł zawiera obsługę TypeScript, dzięki czemu możesz korzystać z autouzupełniania, bezpieczeństwa typów i lepszego doświadczenia programisty podczas używania usługi Visual Testing.

### Krok 1: Dodaj definicje typów {#step-1-add-type-definitions}
Aby TypeScript rozpoznawał typy modułu, dodaj następujący wpis do pola types w pliku tsconfig.json:

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### Krok 2: Włącz bezpieczeństwo typów dla opcji usługi {#step-2-enable-type-safety-for-service-options}
Aby wymusić sprawdzanie typów dla opcji usługi, zaktualizuj konfigurację WebdriverIO:

```ts
// wdio.conf.ts
import { join } from 'node:path';
// Zaimportuj definicję typu
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Konfiguracja
    // =====
    services: [
        [
            "visual",
            {
                // Opcje usługi
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // Zapewnia bezpieczeństwo typów
        ],
    ],
    // ...
};
```

## Wymagania systemowe {#system-requirements}

### Wersja 10 i nowsze (aktualna) {#version-10-and-up-current}

W wersji 10 i nowszych ten moduł nie ma żadnych dodatkowych zależności systemowych poza ogólnymi [wymaganiami projektu](/docs/gettingstarted#system-requirements). Używa [Pixelmatch](https://github.com/mapbox/pixelmatch) do percepcyjnego porównywania obrazów oraz [fast-png](https://github.com/image-js/fast-png) do kodowania/dekodowania obrazów. Obie biblioteki są napisane w czystym JavaScript i nie mają żadnych natywnych zależności.

Wersja 11 wymaga WebdriverIO v10 oraz Node.js 22.23.4+, 24.22.1+ lub 26.12.1+. Wersja 10 działa z WebdriverIO v9 (9.29.1 lub nowszą) i v10.

### Wersje od 5 do 9 (starsze) {#version-5-to-9-legacy}

Wersje od 5 do 9 używały [Jimp](https://github.com/jimp-dev/jimp), biblioteki do przetwarzania obrazów dla Node, napisanej w całości w JavaScript, bez żadnych natywnych zależności. Nie były wymagane żadne dodatkowe zależności systemowe.

### Wersja 4 i starsze {#version-4-and-lower}

W wersji 4 i starszych ten moduł opiera się na [Canvas](https://github.com/Automattic/node-canvas), implementacji canvas dla Node.js. Canvas zależy od [Cairo](https://cairographics.org/).

#### Szczegóły instalacji {#installation-details}

Domyślnie pliki binarne dla macOS, Linux i Windows zostaną pobrane podczas wykonywania `npm install` w Twoim projekcie. Jeśli nie masz obsługiwanego systemu operacyjnego lub architektury procesora, moduł zostanie skompilowany w Twoim systemie. Wymaga to kilku zależności, w tym Cairo i Pango.

Szczegółowe informacje dotyczące instalacji znajdziesz w [wiki node-canvas](https://github.com/Automattic/node-canvas/wiki/_pages). Poniżej znajdują się jednowierszowe instrukcje instalacji dla popularnych systemów operacyjnych. Pamiętaj, że `libgif/giflib`, `librsvg` i `libjpeg` są opcjonalne i potrzebne tylko odpowiednio do obsługi GIF, SVG i JPEG. Wymagane jest Cairo w wersji 1.10.0 lub nowszej.

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     Za pomocą [Homebrew](https://brew.sh/):

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** Jeśli niedawno zaktualizowałeś system do Mac OS X v10.11+ i masz problemy z kompilacją, uruchom następujące polecenie: `xcode-select --install`. Więcej o tym problemie przeczytasz [na Stack Overflow](http://stackoverflow.com/a/32929012/148072).
    Jeśli masz zainstalowany Xcode 10.0 lub nowszy, do budowania ze źródeł potrzebujesz NPM 6.4.1 lub nowszego.

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    Zobacz [wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

</TabItem>
<TabItem value="others">

    Zobacz [wiki](https://github.com/Automattic/node-canvas/wiki)

</TabItem>
</Tabs>