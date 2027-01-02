---
id: getting-started
title: Pierwsze kroki
description: "Zainstaluj WebdriverIO DevTools i uruchom swój pierwszy test w trybie na żywo lub w trybie śledzenia, aby odtworzyć DOM, zrzuty ekranu, ruch sieciowy i dane wyjściowe konsoli."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools zapewnia Twoim end-to-endowym testom przeglądarkowym interfejs narzędzi deweloperskich do uruchamiania, debugowania i analizowania automatyzacji — odtwarzanie DOM, zrzuty ekranu dla każdej komendy, przechwytywanie ruchu sieciowego i konsoli oraz nagrania ekranu sesji. Działa w dwóch trybach. **Tryb na żywo** otwiera interaktywny [dashboard](/docs/devtools/dashboard) w oknie przeglądarki podczas wykonywania testów, dzięki czemu możesz je obserwować i ponownie uruchamiać w czasie rzeczywistym. **Tryb śledzenia** pomija interfejs i zapisuje przenośny, działający offline [artefakt śledzenia](/docs/devtools/wdio/trace-mode) (`trace.zip`), który możesz później otworzyć w odtwarzaczu `show-trace` — idealne rozwiązanie dla CI. Ta strona szybko wprowadzi Cię w tryb na żywo; tryb śledzenia to kwestia jednej opcji.

## Instalacja i pierwsze uruchomienie {#install--first-run}

Wybierz swój adapter, zainstaluj go i dodaj poniższą minimalną konfigurację. Uruchom testy jak zwykle — dashboard DevTools otworzy się automatycznie w nowym oknie przeglądarki.

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

Zainstaluj usługę:

```sh
npm install @wdio/devtools-service --save-dev
```

Dodaj ją do konfiguracji test runnera:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

Uruchom testy WebdriverIO jak zwykle — interfejs DevTools otworzy się automatycznie, a testy od razu zaczną być wizualizowane.

</TabItem>
<TabItem value="selenium">

Działa z Mocha, Jest, Cucumber lub zwykłym skryptem `node` — wtyczka automatycznie wykrywa runner. Zainstaluj ją:

```bash
npm install @wdio/selenium-devtools
```

Dodaj jeden import i jedno wywołanie `configure` na początku pliku testowego (przykład dla Mocha):

```js
// tests/example.test.js
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

Uruchom go — interfejs DevTools otworzy się w nowym oknie Chrome:

```bash
mocha --timeout 60000 tests/example.test.js
```

Konfiguracje dla Jest, Cucumber i zwykłego Node znajdziesz na [stronie Selenium](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch">

Zainstaluj adapter:

```bash
npm install @wdio/nightwatch-devtools
```

Podłącz go do konfiguracji Nightwatch poprzez `globals` — bez zmian w plikach testowych:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Wymagane do przechwytywania żądań sieciowych
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Uruchom testy jak zwykle — interfejs DevTools otworzy się automatycznie:

```bash
nightwatch
```

Konfigurację Cucumber/BDD znajdziesz na [stronie Nightwatch](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python">

Wymaga Pythona 3.10+, `selenium>=4.44` oraz Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ w `PATH` (backend dashboardu jest aplikacją Node). Zainstaluj adapter, a następnie jednorazowo backend:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

W przypadku pytest nic nie trafia do plików testowych. Włącz przechwytywanie za pomocą flagi:

```bash
pytest --devtools tests/          # dashboard na żywo
pytest --devtools-trace tests/    # zamiast tego zapisz archiwum śledzenia
```

Zwykłe skrypty, opcje ini i zmienne środowiskowe opisano w zakładkach Python na [stronie Selenium](/docs/devtools/selenium).

</TabItem>
</Tabs>

## Następne kroki {#next-steps}

- **Debugowanie nieudanego testu**: przewodniki krok po kroku dla [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) i [Nightwatch](/docs/devtools/debug-nightwatch-tests), na Twojej maszynie i w CI.
- **[Tryb śledzenia](/docs/devtools/wdio/trace-mode)** — ustaw `mode: 'trace'`, aby pominąć interfejs i wygenerować przenośny, działający offline artefakt śledzenia dla CI.
- **[Dokumentacja konfiguracji](/docs/devtools/reference)**: wszystkie opcje dla wszystkich adapterów.
- **[Testowanie mobilne](/docs/devtools/mobile)**: przechwytywanie sesji Appium.
- **Frameworki** — pełne przewodniki dla poszczególnych adapterów: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).