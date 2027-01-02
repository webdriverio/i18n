---
id: typescript
title: Konfiguracja TypeScript
description: "Pisz testy WebdriverIO w TypeScript z użyciem tsx, skonfiguruj tsconfig.json i dodaj definicje typów dla frameworków, usług i niestandardowych komend."
---

Możesz pisać testy przy użyciu [TypeScript](http://www.typescriptlang.org), aby uzyskać autouzupełnianie i bezpieczeństwo typów.

Będziesz potrzebować [`tsx`](https://github.com/privatenumber/tsx) zainstalowanego w `devDependencies`, za pomocą:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO automatycznie wykryje, czy te zależności są zainstalowane, i skompiluje za Ciebie konfigurację oraz testy. Upewnij się, że plik `tsconfig.json` znajduje się w tym samym katalogu co konfiguracja WDIO.

#### Niestandardowy TSConfig {#custom-tsconfig}

Jeśli potrzebujesz ustawić inną ścieżkę dla `tsconfig.json`, ustaw zmienną środowiskową TSCONFIG_PATH na wybraną ścieżkę lub użyj [ustawienia tsConfigPath](/docs/configurationfile) w konfiguracji wdio.

Alternatywnie możesz użyć [zmiennej środowiskowej](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) dla `tsx`.

#### Niestandardowe warunki eksportu {#custom-export-conditions}

Jeśli pakiet używa niestandardowego warunku w polach `exports` lub `imports` swojego `package.json`, na przykład monorepo, które używa warunku `development` do ładowania źródeł TypeScript zamiast zbudowanego JavaScriptu, musisz włączyć ten warunek w Node.js podczas uruchamiania WebdriverIO. Ustawienie `compilerOptions.customConditions` w `tsconfig.json` nie wystarczy: konfiguruje ono jedynie rozwiązywanie typów przez TypeScript, a [`tsx` go nie uwzględnia](https://github.com/privatenumber/tsx/issues/574) w czasie wykonywania.

Zamiast tego przekaż warunek przez `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

W systemie Windows ustaw zmienną poleceniem `$env:NODE_OPTIONS = "--conditions=development"` w PowerShell przed uruchomieniem komendy lub użyj narzędzia takiego jak [`cross-env`](https://www.npmjs.com/package/cross-env). Aby włączyć więcej niż jeden warunek, powtórz flagę, np. `--conditions=development --conditions=custom`. Jeśli już ustawiasz `NODE_OPTIONS`, dopisz flagę do istniejącej wartości zamiast ją zastępować.

Ustawienie zmiennej w środowisku stosuje warunek do pliku `wdio.conf.ts`, wszystkiego, co on importuje, oraz wszystkich procesów roboczych. Jeśli warunek jest potrzebny tylko w plikach testowych i używasz Mocha, Jasmine lub Cucumber, możesz zamiast tego ustawić go przez `runnerEnv` w konfiguracji:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Pamiętaj, że `runnerEnv` wpływa tylko na procesy robocze. Nie ma wpływu na plik konfiguracyjny ani jego importy, ponieważ WebdriverIO musi załadować konfigurację, zanim będzie mógł odczytać `runnerEnv`. Nie działa to również z [frameworkiem Vitest](vitest-framework): Vitest uruchamia własne procesy robocze i otrzymuje `runnerEnv` dopiero po ich uruchomieniu, co jest zbyt późno, aby Node.js mógł zastosować flagę. W obu przypadkach ustaw `NODE_OPTIONS` podczas uruchamiania `wdio`, jak pokazano powyżej.

Zobacz dokumentację Node.js dotyczącą [rozwiązywania warunków użytkownika](https://nodejs.org/api/packages.html#resolving-user-conditions), aby dowiedzieć się, jak warunki wybierają eksporty pakietu.

#### Sprawdzanie typów {#type-checking}

Pamiętaj, że `tsx` nie obsługuje sprawdzania typów - jeśli chcesz sprawdzać typy, musisz to zrobić w osobnym kroku za pomocą `tsc`.

## Konfiguracja frameworka {#framework-setup}

Twój `tsconfig.json` potrzebuje następujących ustawień:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Unikaj jawnego importowania `webdriverio` lub `@wdio/sync`.
Typy `WebdriverIO` i `WebDriver` są dostępne z dowolnego miejsca po dodaniu ich do `types` w `tsconfig.json`. Jeśli używasz dodatkowych usług WebdriverIO, wtyczek lub pakietu automatyzacji `devtools`, dodaj je również do listy `types`, ponieważ wiele z nich udostępnia dodatkowe typy.

## Typy frameworków {#framework-types}

W zależności od używanego frameworka musisz dodać typy tego frameworka do właściwości types w `tsconfig.json`, a także zainstalować jego definicje typów. Jest to szczególnie ważne, jeśli chcesz mieć obsługę typów dla wbudowanej biblioteki asercji [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Na przykład, jeśli zdecydujesz się użyć frameworka Mocha, musisz zainstalować `@types/mocha` i dodać go w ten sposób, aby wszystkie typy były dostępne globalnie:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` ładuje `@types/jasmine`, który udostępnia `jasmine`, `spyOn` i `expectAsync`. Z `@wdio/jasmine-framework` globalne `expect` zwraca `void` dla synchronicznych matcherów Jasmine oraz `Promise` dla matcherów WebdriverIO i asynchronicznych matcherów Jasmine. `expectAsync` również zawiera matchery WebdriverIO. Eksport `expect` z `expect-webdriverio` zachowuje swoje matchery Jest.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Usługi {#services}

Jeśli używasz usług, które dodają komendy do zakresu przeglądarki, musisz je również uwzględnić w `tsconfig.json`. Na przykład, jeśli używasz `@wdio/lighthouse-service`, upewnij się, że dodałeś ją również do `types`, np.:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

Dodanie usług i reporterów do konfiguracji TypeScript wzmacnia również bezpieczeństwo typów pliku konfiguracyjnego WebdriverIO.

## Definicje typów {#type-definitions}

Podczas uruchamiania komend WebdriverIO wszystkie właściwości są zazwyczaj otypowane, więc nie musisz importować dodatkowych typów. Istnieją jednak przypadki, w których chcesz zdefiniować zmienne z wyprzedzeniem. Aby zapewnić ich bezpieczeństwo typów, możesz użyć wszystkich typów zdefiniowanych w pakiecie [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Na przykład, jeśli chcesz zdefiniować opcje zdalne dla `webdriverio`, możesz zrobić:

```ts
import type { Options } from '@wdio/types'

// Oto przykład, w którym możesz chcieć zaimportować typy bezpośrednio
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// W innych przypadkach możesz użyć przestrzeni nazw `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Inne opcje konfiguracji
}
```

## Wskazówki i porady {#tips-and-hints}

### Kompilacja i linting {#compile--lint}

Aby mieć całkowitą pewność, możesz rozważyć stosowanie najlepszych praktyk: kompiluj swój kod kompilatorem TypeScript (uruchom `tsc` lub `npx tsc`) i uruchamiaj [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) w [hooku pre-commit](https://github.com/typicode/husky).