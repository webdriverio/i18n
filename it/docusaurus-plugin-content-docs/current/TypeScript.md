---
id: typescript
title: Configurazione di TypeScript
description: "Scrivi test WebdriverIO in TypeScript con tsx, configura tsconfig.json e aggiungi le definizioni di tipo per framework, servizi e comandi personalizzati."
---

Puoi scrivere test utilizzando [TypeScript](http://www.typescriptlang.org) per ottenere il completamento automatico e la sicurezza dei tipi.

Dovrai avere [`tsx`](https://github.com/privatenumber/tsx) installato nelle `devDependencies`, tramite:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO rileverà automaticamente se queste dipendenze sono installate e compilerà la tua configurazione e i tuoi test. Assicurati di avere un file `tsconfig.json` nella stessa directory della tua configurazione WDIO.

#### TSConfig personalizzato {#custom-tsconfig}

Se hai bisogno di impostare un percorso diverso per `tsconfig.json`, imposta la variabile d'ambiente TSCONFIG_PATH con il percorso desiderato, oppure usa l'[impostazione tsConfigPath](/docs/configurationfile) della configurazione wdio.

In alternativa, puoi usare la [variabile d'ambiente](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) per `tsx`.

#### Condizioni di export personalizzate {#custom-export-conditions}

Se un pacchetto utilizza una condizione personalizzata negli `exports` o `imports` del suo `package.json`, ad esempio un monorepo che usa una condizione `development` per caricare il sorgente TypeScript invece del JavaScript compilato, devi abilitare tale condizione in Node.js all'avvio di WebdriverIO. Impostare `compilerOptions.customConditions` nel tuo `tsconfig.json` non è sufficiente: configura solo la risoluzione dei tipi di TypeScript e [`tsx` non la recepisce](https://github.com/privatenumber/tsx/issues/574) a runtime.

Passa invece la condizione tramite `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Su Windows, imposta la variabile con `$env:NODE_OPTIONS = "--conditions=development"` in PowerShell prima di eseguire il comando, oppure usa uno strumento come [`cross-env`](https://www.npmjs.com/package/cross-env). Per abilitare più di una condizione, ripeti il flag, ad es. `--conditions=development --conditions=custom`. Se hai già impostato `NODE_OPTIONS`, aggiungi il flag al valore esistente invece di sostituirlo.

Impostare la variabile nell'ambiente applica la condizione al file `wdio.conf.ts`, a tutto ciò che importa e a tutti i processi worker. Se solo i tuoi file di test necessitano della condizione e usi Mocha, Jasmine o Cucumber, puoi invece impostarla tramite `runnerEnv` nella tua configurazione:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Nota che `runnerEnv` influisce solo sui processi worker. Non ha alcun effetto sul file di configurazione o sui suoi import, poiché WebdriverIO deve caricare la configurazione prima di poter leggere `runnerEnv`. Inoltre non funziona con il [framework Vitest](vitest-framework): Vitest avvia i propri worker e riceve `runnerEnv` solo dopo che sono in esecuzione, il che è troppo tardi perché Node.js possa applicare il flag. In entrambi i casi imposta `NODE_OPTIONS` all'avvio di `wdio` come mostrato sopra.

Consulta la documentazione di Node.js sulla [risoluzione delle condizioni utente](https://nodejs.org/api/packages.html#resolving-user-conditions) per capire come le condizioni selezionano gli export dei pacchetti.

#### Controllo dei tipi {#type-checking}

Nota che `tsx` non supporta il controllo dei tipi: se desideri verificare i tuoi tipi, dovrai farlo in un passaggio separato con `tsc`.

## Configurazione del framework {#framework-setup}

Il tuo `tsconfig.json` necessita di quanto segue:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Evita di importare esplicitamente `webdriverio` o `@wdio/sync`.
I tipi `WebdriverIO` e `WebDriver` sono accessibili ovunque una volta aggiunti a `types` in `tsconfig.json`. Se utilizzi servizi, plugin aggiuntivi di WebdriverIO o il pacchetto di automazione `devtools`, aggiungili anche alla lista `types`, poiché molti forniscono tipizzazioni aggiuntive.

## Tipi del framework {#framework-types}

A seconda del framework che utilizzi, dovrai aggiungere i tipi di quel framework alla proprietà types del tuo `tsconfig.json`, oltre a installarne le definizioni di tipo. Questo è particolarmente importante se vuoi avere il supporto dei tipi per la libreria di asserzioni integrata [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Ad esempio, se decidi di usare il framework Mocha, devi installare `@types/mocha` e aggiungerlo in questo modo per avere tutti i tipi disponibili globalmente:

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

`jasmine` carica `@types/jasmine`, che fornisce `jasmine`, `spyOn` ed `expectAsync`. Con `@wdio/jasmine-framework`, l'`expect` globale restituisce `void` per i matcher sincroni di Jasmine e una `Promise` per i matcher di WebdriverIO e i matcher asincroni di Jasmine. Anche `expectAsync` dispone dei matcher di WebdriverIO. L'export `expect` di `expect-webdriverio` mantiene i suoi matcher Jest.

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

## Servizi {#services}

Se utilizzi servizi che aggiungono comandi allo scope del browser, devi includerli anche nel tuo `tsconfig.json`. Ad esempio, se usi `@wdio/lighthouse-service`, assicurati di aggiungerlo anche a `types`, ad es.:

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

Aggiungere servizi e reporter alla tua configurazione TypeScript rafforza anche la sicurezza dei tipi del tuo file di configurazione WebdriverIO.

## Definizioni di tipo {#type-definitions}

Quando esegui comandi WebdriverIO, tutte le proprietà sono solitamente tipizzate, quindi non devi occuparti di importare tipi aggiuntivi. Tuttavia, ci sono casi in cui vuoi definire le variabili in anticipo. Per garantire che siano type safe, puoi usare tutti i tipi definiti nel pacchetto [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Ad esempio, se vuoi definire l'opzione remote per `webdriverio`, puoi fare:

```ts
import type { Options } from '@wdio/types'

// Ecco un esempio in cui potresti voler importare i tipi direttamente
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// Per altri casi, puoi usare il namespace `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Altre opzioni di configurazione
}
```

## Suggerimenti e consigli {#tips-and-hints}

### Compilazione e lint {#compile--lint}

Per essere completamente al sicuro, puoi considerare di seguire le best practice: compila il tuo codice con il compilatore TypeScript (esegui `tsc` o `npx tsc`) e fai eseguire [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) su un [hook di pre-commit](https://github.com/typicode/husky).