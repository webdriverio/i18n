---
id: typescript
title: TypeScript-Einrichtung
description: "Schreiben Sie WebdriverIO-Tests in TypeScript mit tsx, richten Sie die tsconfig.json ein und fügen Sie Typdefinitionen für Frameworks, Services und benutzerdefinierte Befehle hinzu."
---

Sie können Tests mit [TypeScript](http://www.typescriptlang.org) schreiben, um Autovervollständigung und Typsicherheit zu erhalten.

Sie müssen [`tsx`](https://github.com/privatenumber/tsx) in den `devDependencies` installiert haben, und zwar über:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO erkennt automatisch, ob diese Abhängigkeiten installiert sind, und kompiliert Ihre Konfiguration und Tests für Sie. Stellen Sie sicher, dass sich eine `tsconfig.json` im selben Verzeichnis wie Ihre WDIO-Konfiguration befindet.

#### Benutzerdefinierte TSConfig {#custom-tsconfig}

Wenn Sie einen anderen Pfad für die `tsconfig.json` festlegen müssen, setzen Sie bitte die Umgebungsvariable TSCONFIG_PATH auf Ihren gewünschten Pfad oder verwenden Sie die [tsConfigPath-Einstellung](/docs/configurationfile) der wdio-Konfiguration.

Alternativ können Sie die [Umgebungsvariable](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) für `tsx` verwenden.

#### Benutzerdefinierte Export-Bedingungen {#custom-export-conditions}

Wenn ein Paket eine benutzerdefinierte Bedingung in den `exports` oder `imports` seiner `package.json` verwendet, zum Beispiel ein Monorepo, das eine `development`-Bedingung nutzt, um TypeScript-Quellcode anstelle von gebautem JavaScript zu laden, müssen Sie diese Bedingung in Node.js aktivieren, wenn Sie WebdriverIO starten. Es reicht nicht aus, `compilerOptions.customConditions` in Ihrer `tsconfig.json` zu setzen: Dies konfiguriert nur die Typauflösung von TypeScript, und [`tsx` berücksichtigt es nicht](https://github.com/privatenumber/tsx/issues/574) zur Laufzeit.

Übergeben Sie die Bedingung stattdessen über `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Unter Windows setzen Sie die Variable in PowerShell mit `$env:NODE_OPTIONS = "--conditions=development"`, bevor Sie den Befehl ausführen, oder verwenden Sie ein Tool wie [`cross-env`](https://www.npmjs.com/package/cross-env). Um mehr als eine Bedingung zu aktivieren, wiederholen Sie das Flag, z. B. `--conditions=development --conditions=custom`. Wenn Sie `NODE_OPTIONS` bereits gesetzt haben, hängen Sie das Flag an den vorhandenen Wert an, anstatt ihn zu ersetzen.

Wenn Sie die Variable in der Umgebung setzen, wird die Bedingung auf die Datei `wdio.conf.ts`, alles, was sie importiert, sowie alle Worker-Prozesse angewendet. Wenn nur Ihre Testdateien die Bedingung benötigen und Sie Mocha, Jasmine oder Cucumber verwenden, können Sie sie stattdessen über `runnerEnv` in Ihrer Konfiguration setzen:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Beachten Sie, dass `runnerEnv` nur Worker-Prozesse betrifft. Es hat keine Auswirkung auf die Konfigurationsdatei oder deren Importe, da WebdriverIO die Konfiguration laden muss, bevor es `runnerEnv` lesen kann. Es funktioniert auch nicht mit dem [Vitest-Framework](vitest-framework): Vitest startet seine eigenen Worker und erhält `runnerEnv` erst, nachdem diese laufen, was zu spät ist, damit Node.js das Flag anwenden kann. Setzen Sie in beiden Fällen `NODE_OPTIONS` beim Starten von `wdio`, wie oben gezeigt.

In der Node.js-Dokumentation zum [Auflösen von Benutzerbedingungen](https://nodejs.org/api/packages.html#resolving-user-conditions) erfahren Sie, wie Bedingungen Paket-Exports auswählen.

#### Typprüfung {#type-checking}

Beachten Sie, dass `tsx` keine Typprüfung unterstützt – wenn Sie Ihre Typen prüfen möchten, müssen Sie dies in einem separaten Schritt mit `tsc` tun.

## Framework-Einrichtung {#framework-setup}

Ihre `tsconfig.json` benötigt Folgendes:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Bitte vermeiden Sie es, `webdriverio` oder `@wdio/sync` explizit zu importieren.
Die Typen `WebdriverIO` und `WebDriver` sind von überall aus zugänglich, sobald sie zu `types` in der `tsconfig.json` hinzugefügt wurden. Wenn Sie zusätzliche WebdriverIO-Services, Plugins oder das Automatisierungspaket `devtools` verwenden, fügen Sie diese bitte ebenfalls zur `types`-Liste hinzu, da viele zusätzliche Typisierungen bereitstellen.

## Framework-Typen {#framework-types}

Abhängig vom verwendeten Framework müssen Sie die Typen für dieses Framework zur `types`-Eigenschaft Ihrer `tsconfig.json` hinzufügen sowie dessen Typdefinitionen installieren. Dies ist besonders wichtig, wenn Sie Typunterstützung für die integrierte Assertion-Bibliothek [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio) haben möchten.

Wenn Sie sich beispielsweise für das Mocha-Framework entscheiden, müssen Sie `@types/mocha` installieren und es wie folgt hinzufügen, damit alle Typen global verfügbar sind:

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

`jasmine` lädt `@types/jasmine`, wodurch `jasmine`, `spyOn` und `expectAsync` bereitgestellt werden. Mit `@wdio/jasmine-framework` gibt das globale `expect` für synchrone Jasmine-Matcher `void` und für WebdriverIO-Matcher sowie asynchrone Jasmine-Matcher ein `Promise` zurück. `expectAsync` verfügt ebenfalls über die WebdriverIO-Matcher. Der `expect`-Export von `expect-webdriverio` behält seine Jest-Matcher.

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

## Services {#services}

Wenn Sie Services verwenden, die Befehle zum Browser-Scope hinzufügen, müssen Sie diese ebenfalls in Ihre `tsconfig.json` aufnehmen. Wenn Sie beispielsweise den `@wdio/lighthouse-service` verwenden, stellen Sie sicher, dass Sie ihn ebenfalls zu den `types` hinzufügen, z. B.:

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

Das Hinzufügen von Services und Reportern zu Ihrer TypeScript-Konfiguration stärkt auch die Typsicherheit Ihrer WebdriverIO-Konfigurationsdatei.

## Typdefinitionen {#type-definitions}

Beim Ausführen von WebdriverIO-Befehlen sind normalerweise alle Eigenschaften typisiert, sodass Sie sich nicht um den Import zusätzlicher Typen kümmern müssen. Es gibt jedoch Fälle, in denen Sie Variablen im Voraus definieren möchten. Um sicherzustellen, dass diese typsicher sind, können Sie alle im Paket [`@wdio/types`](https://www.npmjs.com/package/@wdio/types) definierten Typen verwenden. Wenn Sie beispielsweise die Remote-Option für `webdriverio` definieren möchten, können Sie Folgendes tun:

```ts
import type { Options } from '@wdio/types'

// Hier ist ein Beispiel, bei dem Sie die Typen möglicherweise direkt importieren möchten
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// In anderen Fällen können Sie den `WebdriverIO`-Namespace verwenden
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Weitere Konfigurationsoptionen
}
```

## Tipps und Hinweise {#tips-and-hints}

### Kompilieren & Linten {#compile--lint}

Um ganz sicher zu gehen, können Sie die Best Practices befolgen: Kompilieren Sie Ihren Code mit dem TypeScript-Compiler (führen Sie `tsc` oder `npx tsc` aus) und lassen Sie [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) in einem [Pre-Commit-Hook](https://github.com/typicode/husky) laufen.