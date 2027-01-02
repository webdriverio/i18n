---
id: typescript
title: TypeScript-konfiguration
description: "Skriv WebdriverIO-tester i TypeScript med tsx, konfigurera tsconfig.json och lägg till typdefinitioner för ramverk, tjänster och anpassade kommandon."
---

Du kan skriva tester med [TypeScript](http://www.typescriptlang.org) för att få automatisk komplettering och typsäkerhet.

Du behöver ha [`tsx`](https://github.com/privatenumber/tsx) installerat i `devDependencies`, via:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO identifierar automatiskt om dessa beroenden är installerade och kompilerar din konfiguration och dina tester åt dig. Se till att ha en `tsconfig.json` i samma katalog som din WDIO-konfiguration.

#### Anpassad TSConfig {#custom-tsconfig}

Om du behöver ange en annan sökväg för `tsconfig.json`, ange miljövariabeln TSCONFIG_PATH med önskad sökväg, eller använd wdio-konfigurationens [tsConfigPath-inställning](/docs/configurationfile).

Alternativt kan du använda [miljövariabeln](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) för `tsx`.

#### Anpassade exportvillkor {#custom-export-conditions}

Om ett paket använder ett anpassat villkor i sina `exports` eller `imports` i `package.json`, till exempel en monorepo som använder ett `development`-villkor för att läsa in TypeScript-källkod istället för byggd JavaScript, måste du aktivera det villkoret i Node.js när du startar WebdriverIO. Det räcker inte att ange `compilerOptions.customConditions` i din `tsconfig.json`: det konfigurerar bara TypeScripts typupplösning och [`tsx` tar inte hänsyn till det](https://github.com/privatenumber/tsx/issues/574) vid körning.

Skicka istället villkoret via `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

På Windows anger du variabeln med `$env:NODE_OPTIONS = "--conditions=development"` i PowerShell innan du kör kommandot, eller använder ett verktyg som [`cross-env`](https://www.npmjs.com/package/cross-env). För att aktivera mer än ett villkor upprepar du flaggan, t.ex. `--conditions=development --conditions=custom`. Om du redan har angett `NODE_OPTIONS`, lägg till flaggan i det befintliga värdet istället för att ersätta det.

Att ange variabeln i miljön tillämpar villkoret på filen `wdio.conf.ts`, allt den importerar och alla arbetsprocesser. Om endast dina testfiler behöver villkoret och du använder Mocha, Jasmine eller Cucumber kan du istället ange det via `runnerEnv` i din konfiguration:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Observera att `runnerEnv` endast påverkar arbetsprocesser. Det har ingen effekt på konfigurationsfilen eller dess importer, eftersom WebdriverIO måste läsa in konfigurationen innan den kan läsa `runnerEnv`. Det fungerar inte heller med [Vitest-ramverket](vitest-framework): Vitest startar sina egna arbetsprocesser och tar bara emot `runnerEnv` efter att de har startat, vilket är för sent för att Node.js ska kunna tillämpa flaggan. I båda fallen anger du `NODE_OPTIONS` när du startar `wdio` enligt ovan.

Se Node.js-dokumentationen om [att lösa användarvillkor](https://nodejs.org/api/packages.html#resolving-user-conditions) för hur villkor väljer paketexporter.

#### Typkontroll {#type-checking}

Observera att `tsx` inte stöder typkontroll – om du vill kontrollera dina typer måste du göra detta i ett separat steg med `tsc`.

## Ramverkskonfiguration {#framework-setup}

Din `tsconfig.json` behöver följande:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Undvik att importera `webdriverio` eller `@wdio/sync` explicit.
Typerna `WebdriverIO` och `WebDriver` är tillgängliga överallt när de har lagts till i `types` i `tsconfig.json`. Om du använder ytterligare WebdriverIO-tjänster, plugins eller automatiseringspaketet `devtools`, lägg även till dem i `types`-listan eftersom många tillhandahåller ytterligare typningar.

## Ramverkstyper {#framework-types}

Beroende på vilket ramverk du använder behöver du lägga till typerna för det ramverket i egenskapen types i din `tsconfig.json`, samt installera dess typdefinitioner. Detta är särskilt viktigt om du vill ha typstöd för det inbyggda assertionsbiblioteket [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Om du till exempel väljer att använda Mocha-ramverket behöver du installera `@types/mocha` och lägga till det så här för att ha alla typer globalt tillgängliga:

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

`jasmine` läser in `@types/jasmine`, som ger `jasmine`, `spyOn` och `expectAsync`. Med `@wdio/jasmine-framework` returnerar det globala `expect` `void` för Jasmines synkrona matchers och ett `Promise` för WebdriverIO-matchers och Jasmines asynkrona matchers. `expectAsync` har även WebdriverIO-matchers. `expect`-exporten från `expect-webdriverio` behåller sina Jest-matchers.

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

## Tjänster {#services}

Om du använder tjänster som lägger till kommandon i webbläsarens scope behöver du också inkludera dessa i din `tsconfig.json`. Om du till exempel använder `@wdio/lighthouse-service`, se till att du även lägger till den i `types`, t.ex.:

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

Att lägga till tjänster och reporters i din TypeScript-konfiguration stärker även typsäkerheten i din WebdriverIO-konfigurationsfil.

## Typdefinitioner {#type-definitions}

När du kör WebdriverIO-kommandon är alla egenskaper vanligtvis typade så att du inte behöver importera ytterligare typer. Det finns dock fall där du vill definiera variabler i förväg. För att säkerställa att dessa är typsäkra kan du använda alla typer som definieras i paketet [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Om du till exempel vill definiera remote-alternativet för `webdriverio` kan du göra så här:

```ts
import type { Options } from '@wdio/types'

// Här är ett exempel där du kanske vill importera typerna direkt
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Fel: Typen 'string' kan inte tilldelas till typen 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// I andra fall kan du använda namnrymden `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Andra konfigurationsalternativ
}
```

## Tips och råd {#tips-and-hints}

### Kompilera & linta {#compile--lint}

För att vara helt säker kan du överväga att följa bästa praxis: kompilera din kod med TypeScript-kompilatorn (kör `tsc` eller `npx tsc`) och låt [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) köras i en [pre-commit hook](https://github.com/typicode/husky).