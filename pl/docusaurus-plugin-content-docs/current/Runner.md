---
id: runner
title: Runner
description: "Wybierz między lokalnym runnerem a runnerem przeglądarkowym i skonfiguruj opcje runnera przeglądarkowego, takie jak presety, konfiguracja Vite i pokrycie kodu."
---

import CodeBlock from '@theme/CodeBlock';

Runner w WebdriverIO koordynuje, jak i gdzie uruchamiane są testy podczas korzystania z testrunnera. WebdriverIO obecnie obsługuje dwa różne typy runnerów: runner lokalny i runner przeglądarkowy.

## Local Runner {#local-runner}

[Local Runner](https://www.npmjs.com/package/@wdio/local-runner) uruchamia Twój framework (np. Mocha, Jasmine lub Cucumber) w procesie roboczym (worker) i wykonuje wszystkie Twoje pliki testowe w środowisku Node.js. Każdy plik testowy jest uruchamiany w osobnym procesie roboczym dla każdej capability, co pozwala na maksymalną współbieżność. Każdy proces roboczy korzysta z jednej instancji przeglądarki i w związku z tym uruchamia własną sesję przeglądarki, co zapewnia maksymalną izolację.

Ponieważ każdy test jest uruchamiany we własnym, odizolowanym procesie, nie jest możliwe współdzielenie danych między plikami testowymi. Istnieją dwa sposoby obejścia tego ograniczenia:

- użyj [`@wdio/shared-store-service`](https://www.npmjs.com/package/@wdio/shared-store-service), aby współdzielić dane między wszystkimi workerami
- grupuj pliki spec (więcej informacji w [Organizowanie zestawu testów](https://webdriver.io/docs/organizingsuites#grouping-test-specs-to-run-sequentially))

Jeśli w `wdio.conf.js` nie zdefiniowano nic innego, Local Runner jest domyślnym runnerem w WebdriverIO.

### Instalacja {#install}

Aby użyć Local Runnera, możesz go zainstalować za pomocą:

```sh
npm install --save-dev @wdio/local-runner
```

### Konfiguracja {#setup}

Local Runner jest domyślnym runnerem w WebdriverIO, więc nie ma potrzeby definiowania go w pliku `wdio.conf.js`. Jeśli chcesz ustawić go jawnie, możesz to zrobić w następujący sposób:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'local',
    // ...
}
```

## Browser Runner {#browser-runner}

W przeciwieństwie do [Local Runnera](https://www.npmjs.com/package/@wdio/local-runner), [Browser Runner](https://www.npmjs.com/package/@wdio/browser-runner) uruchamia i wykonuje framework w przeglądarce. Pozwala to na uruchamianie testów jednostkowych lub testów komponentów w prawdziwej przeglądarce, a nie w JSDOM, jak w przypadku wielu innych frameworków testowych. Pakiet testowy działa w Chrome 90, Edge 90, Firefox 90 i Safari 14.1 lub nowszych. Zobacz [Obsługa przeglądarek](/docs/component-testing#browser-support).

Chociaż [JSDOM](https://www.npmjs.com/package/jsdom) jest powszechnie używany do celów testowych, ostatecznie nie jest prawdziwą przeglądarką, ani nie można za jego pomocą emulować środowisk mobilnych. Dzięki temu runnerowi WebdriverIO umożliwia łatwe uruchamianie testów w przeglądarce i używanie poleceń WebDriver do interakcji z elementami renderowanymi na stronie.

Oto porównanie uruchamiania testów w JSDOM i w Browser Runnerze WebdriverIO

| | JSDOM | WebdriverIO Browser Runner |
|-|-------|----------------------------|
|1.| Uruchamia testy w Node.js, korzystając z ponownej implementacji standardów webowych, w szczególności standardów WHATWG DOM i HTML | Wykonuje test w prawdziwej przeglądarce i uruchamia kod w środowisku, z którego korzystają Twoi użytkownicy |
|2.| Interakcje z komponentami mogą być jedynie imitowane za pomocą JavaScriptu | Możesz używać [API WebdriverIO](api) do interakcji z elementami za pośrednictwem protokołu WebDriver |
|3.| Obsługa Canvas wymaga [dodatkowych zależności](https://www.npmjs.com/package/canvas) i [ma ograniczenia](https://github.com/Automattic/node-canvas/issues) | Masz dostęp do prawdziwego [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) |
|4.| JSDOM ma pewne [zastrzeżenia](https://github.com/jsdom/jsdom#caveats) i nieobsługiwane Web API | Wszystkie Web API są obsługiwane, ponieważ testy są uruchamiane w prawdziwej przeglądarce |
|5.| Niemożliwe jest wykrywanie błędów między przeglądarkami | Obsługa wszystkich przeglądarek, w tym przeglądarek mobilnych |
|6.| __Nie__ można testować pseudostanów elementów | Obsługa pseudostanów, takich jak `:hover` czy `:active` |

Ten runner używa [Vite](https://vitejs.dev/) do kompilowania kodu testów i ładowania go w przeglądarce. Zawiera presety dla następujących frameworków komponentowych:

- React
- Preact
- Vue.js
- Svelte
- SolidJS
- Stencil

Każdy plik testowy / grupa plików testowych jest uruchamiana na jednej stronie, co oznacza, że między poszczególnymi testami strona jest przeładowywana, aby zagwarantować izolację między testami.

### Instalacja {#install-1}

Aby użyć Browser Runnera, możesz go zainstalować za pomocą:

```sh
npm install --save-dev @wdio/browser-runner
```

### Konfiguracja {#setup-1}

Aby użyć Browser Runnera, musisz zdefiniować właściwość `runner` w pliku `wdio.conf.js`, np.:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'browser',
    // ...
}
```

### Opcje runnera {#runner-options}

Browser Runner pozwala na następujące konfiguracje:

#### `preset` {#preset}

Jeśli testujesz komponenty przy użyciu jednego z wymienionych powyżej frameworków, możesz zdefiniować preset, który zapewni, że wszystko będzie skonfigurowane od razu. Tej opcji nie można używać razem z `viteConfig`.

__Typ:__ `vue` | `svelte` | `solid` | `react` | `preact` | `stencil`<br />
__Przykład:__

```js title="wdio.conf.js"
export const {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

#### `viteConfig` {#viteconfig}

Zdefiniuj własną [konfigurację Vite](https://vitejs.dev/config/). Możesz przekazać własny obiekt lub zaimportować istniejący plik `vite.conf.ts`, jeśli używasz Vite.js podczas developmentu. Pamiętaj, że WebdriverIO zachowuje niestandardowe konfiguracje Vite, aby przygotować środowisko testowe.

__Typ:__ `string` lub [`UserConfig`](https://github.com/vitejs/vite/blob/52e64eb43287d241f3fd547c332e16bd9e301e95/packages/vite/src/node/config.ts#L119-L272) lub `(env: ConfigEnv) => UserConfig | Promise<UserConfig>`<br />
__Przykład:__

```js title="wdio.conf.ts"
import viteConfig from '../vite.config.ts'

export const {
    // ...
    runner: ['browser', { viteConfig }],
    // lub po prostu:
    runner: ['browser', { viteConfig: '../vites.config.ts' }],
    // lub użyj funkcji, jeśli Twoja konfiguracja vite zawiera wiele wtyczek,
    // które chcesz rozwiązywać dopiero w momencie odczytu wartości
    runner: ['browser', {
        viteConfig: () => ({
            // ...
        })
    }],
    // ...
}
```

#### `headless` {#headless}

Jeśli ustawiono na `true`, runner zaktualizuje capabilities, aby uruchamiać testy w trybie headless. Domyślnie jest to włączone w środowiskach CI, w których zmienna środowiskowa `CI` jest ustawiona na `'1'` lub `'true'`.

__Typ:__ `boolean`<br />
__Domyślnie:__ `false`, ustawiane na `true`, jeśli ustawiona jest zmienna środowiskowa `CI`

#### `rootDir` {#rootdir}

Katalog główny projektu.

__Typ:__ `string`<br />
__Domyślnie:__ `process.cwd()`

#### `coverage` {#coverage}

WebdriverIO obsługuje raportowanie pokrycia testów za pomocą [`istanbul`](https://istanbul.js.org/). Więcej szczegółów znajdziesz w sekcji [Opcje pokrycia](#coverage-options).

__Typ:__ `object`<br />
__Domyślnie:__ `undefined`

### Opcje pokrycia {#coverage-options}

Poniższe opcje pozwalają skonfigurować raportowanie pokrycia.

#### `enabled` {#enabled}

Włącza zbieranie danych o pokryciu.

__Typ:__ `boolean`<br />
__Domyślnie:__ `false`

#### `include` {#include}

Lista plików uwzględnianych w pokryciu w postaci wzorców glob.

__Typ:__ `string[]`<br />
__Domyślnie:__ `[**]`

#### `exclude` {#exclude}

Lista plików wykluczonych z pokrycia w postaci wzorców glob.

__Typ:__ `string[]`<br />
__Domyślnie:__

```
[
  'coverage/**',
  'dist/**',
  'packages/*/test{,s}/**',
  '**/*.d.ts',
  'cypress/**',
  'test{,s}/**',
  'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
  '**/__tests__/**',
  '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
  '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}',
]
```

#### `extension` {#extension}

Lista rozszerzeń plików, które powinien uwzględniać raport.

__Typ:__ `string | string[]`<br />
__Domyślnie:__ `['.js', '.cjs', '.mjs', '.ts', '.mts', '.cts', '.tsx', '.jsx', '.vue', '.svelte']`

#### `reportsDirectory` {#reportsdirectory}

Katalog, do którego zapisywany jest raport pokrycia.

__Typ:__ `string`<br />
__Domyślnie:__ `./coverage`

#### `reporter` {#reporter}

Reportery pokrycia, które mają być używane. Szczegółową listę wszystkich reporterów znajdziesz w [dokumentacji istanbul](https://istanbul.js.org/docs/advanced/alternative-reporters/).

__Typ:__ `string[]`<br />
__Domyślnie:__ `['text', 'html', 'clover', 'json-summary']`

#### `perFile` {#perfile}

Sprawdza progi dla każdego pliku osobno. Rzeczywiste progi znajdziesz w opcjach `lines`, `functions`, `branches` i `statements`.

__Typ:__ `boolean`<br />
__Domyślnie:__ `false`

#### `clean` {#clean}

Czyści wyniki pokrycia przed uruchomieniem testów. Katalog raportów jest czyszczony tylko wtedy, gdy `enabled` ma wartość `true`, więc istniejące w nim dane pozostają nienaruszone, dopóki pokrycie jest wyłączone.

__Typ:__ `boolean`<br />
__Domyślnie:__ `true`

#### `lines` {#lines}

Próg dla linii.

__Typ:__ `number`<br />
__Domyślnie:__ `undefined`

#### `functions` {#functions}

Próg dla funkcji.

__Typ:__ `number`<br />
__Domyślnie:__ `undefined`

#### `branches` {#branches}

Próg dla gałęzi.

__Typ:__ `number`<br />
__Domyślnie:__ `undefined`

#### `statements` {#statements}

Próg dla instrukcji.

__Typ:__ `number`<br />
__Domyślnie:__ `undefined`

### Ograniczenia {#limitations}

Korzystając z Browser Runnera WebdriverIO, należy pamiętać, że okien dialogowych blokujących wątek, takich jak `alert` czy `confirm`, nie można używać natywnie. Wynika to z faktu, że blokują one stronę internetową, co oznacza, że WebdriverIO nie może kontynuować komunikacji ze stroną, przez co wykonanie się zawiesza.

W takich sytuacjach WebdriverIO dostarcza domyślne mocki z domyślnymi wartościami zwracanymi dla tych API. Dzięki temu, jeśli użytkownik przypadkowo użyje synchronicznych webowych API wyskakujących okien, wykonanie się nie zawiesi. Mimo to nadal zaleca się, aby użytkownik samodzielnie mockował te webowe API dla lepszego doświadczenia. Więcej informacji znajdziesz w sekcji [Mockowanie](/docs/component-testing/mocking).

### Przykłady {#examples}

Koniecznie zapoznaj się z dokumentacją dotyczącą [testowania komponentów](https://webdriver.io/docs/component-testing) i zajrzyj do [repozytorium z przykładami](https://github.com/webdriverio/component-testing-examples), gdzie znajdziesz przykłady wykorzystujące te oraz różne inne frameworki.