---
id: web
title: Przeglądarki internetowe
description: Skonfiguruj i uruchamiaj testy end-to-end, komponentowe, wizualne oraz testy dostępności WebdriverIO w przeglądarkach Chrome, Firefox, Microsoft Edge i Safari.
---

WebdriverIO automatyzuje przeglądarki desktopowe (Chrome, Chromium, Firefox, Microsoft Edge i Safari) za pomocą standardowych sterowników przeglądarek. Domyślnie próbuje otworzyć sesję [WebDriver BiDi](/docs/automationProtocols), czyli dwukierunkowego następcy klasycznego protokołu WebDriver. BiDi umożliwia korzystanie z takich funkcji jak mockowanie sieci i emulacja Web API. Aby z tego zrezygnować, ustaw `wdio:enforceWebDriverClassic: true` w swoich capabilities. Nie musisz samodzielnie instalować sterowników: wystarczy ustawić `browserName`, a WebdriverIO pobierze i uruchomi odpowiedni Chromedriver, Geckodriver lub Edgedriver. Instaluje również Chrome, Chromium lub Firefox, jeśli nie znajdzie lokalnej instalacji. Microsoft Edge musi być już zainstalowany, a Safaridriver jest dostarczany razem z macOS. Ten sam testrunner może również uruchamiać testy wewnątrz przeglądarki za pomocą Browser Runnera. Obejmuje to testy jednostkowe i komponentowe dla React, Vue, Svelte, SolidJS, Preact, Lit i Stencil.

## Szybki start {#quick-start}

Utwórz szkielet projektu interaktywnie za pomocą `npm init wdio@latest .`. Przekazanie `--yes` wybiera ustawienia domyślne: Mocha, Chrome i page objects. Aby skonfigurować projekt ręcznie, zainstaluj testrunner, adapter frameworka, reporter oraz `tsx` dla TypeScript:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

Każda capability otrzymuje własne procesy robocze (workery), więc spec zostanie uruchomiony zarówno w Chrome, jak i w Firefox. Inne prawidłowe wartości `browserName` to `chromium`, `msedge` i `safari`. Aby uruchomić przeglądarkę w trybie headless, dodaj argumenty przeglądarki, takie jak `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. Informacje dla Firefox i Edge znajdziesz w sekcji [Uruchamianie przeglądarki w trybie headless](/docs/capabilities#run-browser-headless); Safari nie ma trybu headless.

## Wybierz swoją ścieżkę {#choose-your-path}

Testy end-to-end w różnych przeglądarkach:

- [Capabilities](/docs/capabilities): opcje przeglądarki, tryb headless, kanały przeglądarek (Canary, Nightly, Safari Technology Preview) oraz opcje sterowników `wdio:*`.
- [Pliki binarne sterowników](/docs/driverbinaries): jak działa automatyczna konfiguracja przeglądarek i sterowników oraz jak wskazać własne pliki binarne.
- [Protokoły automatyzacji](/docs/automationProtocols): WebDriver a WebDriver BiDi.
- [Polecenia WebDriver BiDi](/docs/api/webdriverBidi): surowe polecenia protokołu BiDi dostępne w obiekcie `browser`.
- [Selektory](/docs/selectors): selektory CSS, tekstowe, ARIA, głębokie (shadow DOM) oraz React.
- [Automatyczne oczekiwanie](/docs/autowait) i [Limity czasu](/docs/timeouts): jak WebdriverIO czeka na elementy i co można dostroić.
- [Multi-remote](/docs/multiremote): sterowanie kilkoma przeglądarkami w jednym teście, np. w aplikacjach czatowych lub WebRTC.

Możliwości przeglądarek wymagające WebDriver BiDi (Chrome, Edge i Firefox; nie Safari):

- [Mocki i szpiegowanie żądań](/docs/mocksandspies): przechwytywanie, modyfikowanie lub zastępowanie żądań sieciowych za pomocą `browser.mock()`. Zobacz także [obiekt Mock](/docs/api/mock).
- [Emulacja](/docs/emulation): emulacja geolokalizacji, funkcji mediów, user agenta, trybu offline, ustawień regionalnych, strefy czasowej, ekranu i urządzeń za pomocą `browser.emulate()`.

Testy komponentowe i jednostkowe w prawdziwej przeglądarce:

- [Testowanie komponentów](/docs/component-testing): jak działa oparty na Vite [Browser Runner](/docs/runner#browser-runner) i jak go skonfigurować.
- Przewodniki dla frameworków: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- [Mockowanie](/docs/component-testing/mocking) i [Pokrycie kodu](/docs/component-testing/coverage) w testach komponentowych.

Testy wizualne i testy dostępności:

- [Testy wizualne](/docs/visual-testing): porównywanie obrazów ekranu, elementów i całych stron za pomocą `@wdio/visual-service`.
- [Snapshot](/docs/snapshot): asercje snapshotów DOM i obiektów.
- [Axe Core](/docs/accessibility-testing/axe-core): uruchamianie skanów dostępności Deque axe z poziomu testów.

Skalowanie:

- [Selenium Grid](/docs/seleniumgrid), [Usługi chmurowe](/docs/cloudservices) i [Docker](/docs/docker): zdalne uruchamianie przeglądarek.
- [Sharding](/docs/sharding): podział zestawu testów między maszyny CI.

Test komponentowy korzysta z tego samego pliku konfiguracyjnego, ale z innym runnerem. Na przykład, aby użyć presetu React:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner wymaga `@wdio/browser-runner`. Preset React potrzebuje również `@vitejs/plugin-react`, a przewodniki zalecają `@testing-library/react` do renderowania. Presety istnieją dla `vue`, `svelte`, `solid`, `react`, `preact` i `stencil`. W pozostałych przypadkach użyj zamiast tego `viteConfig`.

## Rozwiązywanie problemów {#troubleshooting}

- Chrome nie uruchamia się w CI z komunikatem "user data directory is already in use" lub "DevToolsActivePort file doesn't exist": zobacz [Tryb headless i serwery wyświetlania](/docs/headless-and-display-servers#troubleshooting).
- Testy z hoverem lub `moveTo()` sporadycznie kończą się niepowodzeniem przy przeglądarce z interfejsem graficznym i równoległych workerach, w systemie Windows lub pod Xvfb w Linuksie: gdy okno przeglądarki innego workera otwiera się lub zamyka pod kursorem systemowym, strona znajdująca się pod nim otrzymuje rzeczywiste zdarzenia myszy. Uruchamiaj testy w trybie headless, za pomocą `wdio run --headless` lub argumentów opisanych w sekcji [Uruchamianie przeglądarki w trybie headless](/docs/capabilities#run-browser-headless). W Linuksie problemu pozwala również uniknąć [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`).
- `browser.mock()` lub `browser.emulate()` nie działa: sesja nie korzysta z WebDriver BiDi. Sprawdź swoją przeglądarkę (Safari nie obsługuje BiDi), dostawcę usług chmurowych oraz `wdio:enforceWebDriverClassic`.
- Nie można pobrać sterowników lub przeglądarek za serwerem proxy: zobacz [Własny host pobierania sterowników](/docs/capabilities#custom-driver-download-host) i [Konfiguracja proxy](/docs/proxy).
- Niestabilne testy: zobacz [Ponawianie niestabilnych testów](/docs/retry) i [Debugowanie](/docs/debugging).

## Kolejne kroki {#next-steps}

- Dokumentacja [Konfiguracji](/docs/configuration) opisująca każdą opcję `wdio.conf.ts`.
- [Konfiguracja TypeScript](/docs/typescript) i [Frameworki](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- [Wzorzec Page Object](/docs/pageobjects) do strukturyzowania większych zestawów testów.
- [MCP](/docs/mcp), aby pozwolić agentowi AI sterować sesją przeglądarki za pośrednictwem WebdriverIO.
- Inne platformy: [Aplikacje mobilne](/docs/platforms/mobile), [Aplikacje desktopowe](/docs/platforms/desktop), [Rozszerzenia i edytory](/docs/platforms/apps-and-extensions).