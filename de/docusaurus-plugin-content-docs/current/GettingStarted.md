---
id: gettingstarted
title: Erste Schritte
description: Erstellen Sie ein WebdriverIO-Projekt mit npm init wdio@latest, führen Sie Ihren ersten Test aus und finden Sie den nächsten Leitfaden für Ihre Plattform.
---

Richten Sie WebdriverIO mit einem einzigen Befehl in einem bestehenden oder neuen Projekt ein und führen Sie dann Ihren ersten Test aus. Der Konfigurationsassistent fragt, was Sie testen möchten (Web, Mobile, Desktop oder VS Code-Erweiterungen), welches Framework und welche Reporter verwendet werden sollen, und installiert alles für Sie.

:::info
Dies ist die Dokumentation für WebdriverIO __v10__. Verwenden Sie noch v9? Nutzen Sie die [v9-Dokumentation](https://v9.webdriver.io) oder folgen Sie dem [v10-Migrationsleitfaden](/docs/v10-migration).
:::

:::tip Verwenden Sie einen Coding-Agenten?
Verweisen Sie ihn auf [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) oder verbinden Sie den Docs-MCP-Server unter `https://webdriver.io/mcp`. Siehe [WebdriverIO für Coding-Agenten](/docs/ai-agents).
:::

## Ein WebdriverIO-Setup initiieren {#initiate-a-webdriverio-setup}

Das [WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) fügt einem bestehenden oder neuen Projekt ein vollständiges WebdriverIO-Setup hinzu. Führen Sie im Stammverzeichnis eines bestehenden Projekts Folgendes aus:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

oder wenn Sie ein neues Projekt erstellen möchten:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

Mit Yarn 2 oder höher wird Plug'n'Play nicht unterstützt. Bevor Sie den Assistenten ausführen, fügen Sie `nodeLinker: node-modules` zur Datei `.yarnrc.yml` des Projekts hinzu:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1 wird nicht unterstützt.

:::

```sh
yarn create wdio .
```

oder wenn Sie ein neues Projekt erstellen möchten:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

oder wenn Sie ein neues Projekt erstellen möchten:

```sh
pnpm create wdio@latest ./path/to/new/project
```

Mit pnpm 11 oder höher speichert der Assistent `strictDepBuilds: false` in der Datei `pnpm-workspace.yaml` des Projekts: pnpm überspringt dann die Build-Skripte der installierten Pakete, anstatt an ihnen zu scheitern. WebdriverIO benötigt diese Skripte nicht. Wenn nur ein übergeordneter Ordner eine `pnpm-workspace.yaml`-Datei enthält, ändert der Assistent keine Datei und teilt Ihnen mit, wo Sie die Einstellung hinzufügen müssen.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

oder wenn Sie ein neues Projekt erstellen möchten:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

Dieser einzelne Befehl lädt das WebdriverIO CLI-Tool herunter und startet einen Konfigurationsassistenten, der Ihnen bei der Konfiguration Ihrer Testsuite hilft.

<CreateProjectAnimation />

Der Assistent stellt eine Reihe von Fragen, die Sie durch die Einrichtung führen. Sie können den Parameter `--yes` übergeben, um ein Standard-Setup auszuwählen, das Mocha mit Chrome und dem [Page Object](https://martinfowler.com/bliki/PageObject.html)-Muster verwendet.

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

Fügen Sie mit Yarn 2 oder höher zuerst `nodeLinker: node-modules` zur Datei `.yarnrc.yml` des Projekts hinzu: Plug'n'Play wird nicht unterstützt.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### Den Assistenten mit Flags beantworten {#answer-the-wizard-with-flags}

Jede Frage im Assistenten hat ein Kommandozeilen-Flag. Ein Flag beantwortet die zugehörige Frage, und der Assistent stellt nur noch die übrigen. Zusammen mit `--yes` verwendet der Assistent für den Rest die Standardwerte und fragt nie nach – genau das, was ein Coding-Agent oder ein CI-Job benötigt:

```sh
# Cucumber in JavaScript, with the spec and JUnit reporters
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox and Edge instead of Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# An Android app with Appium
npm init wdio@latest . -- --yes --mobile-environment android

# React component tests
npm init wdio@latest . -- --yes --runner component --preset react

# Write the config, but install the dependencies yourself
npm init wdio@latest . -- --yes --no-npm-install
```

Übergeben Sie die Flags bei Yarn, pnpm und bun ohne das Trennzeichen `--`, z. B. `pnpm create wdio@latest . --yes --framework cucumber`.

Die gängigsten Flags:

| Flag | Werte |
| --- | --- |
| `--runner` | `e2e` (Standard), `component`, `desktop`, `vscode`, `roku` |
| `--framework` | `mocha` (Standard), `jasmine`, `cucumber`, `vitest`, `serenity-mocha`, `serenity-jasmine`, `serenity-cucumber` |
| `--typescript` / `--no-typescript` | TypeScript ist der Standard, wenn das Projekt eine `tsconfig.json` hat |
| `--browsers` | Kommagetrennte Liste aus `chrome` (Standard), `firefox`, `safari`, `edge` |
| `--mobile-environment` | `android`, `ios` |
| `--backend` | `local` (Standard), `saucelabs`, `browserstack`, `experitest`, `grid`, `other` |
| `--preset` | `lit`, `vue`, `svelte`, `solid`, `stencil`, `react`, `preact`, `other`, mit `--runner component` |
| `--desktop-framework` | `electron`, `tauri`, `dioxus`, `macos`, mit `--runner desktop` |
| `--reporters`, `--services`, `--plugins` | Kommagetrennte Kurznamen, z. B. `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | Schreibt den `AGENTS.md`-Abschnitt und den `wdio-session`-Skill (standardmäßig aktiviert) |
| `--npm-install` / `--no-npm-install` | Installiert die Abhängigkeiten (standardmäßig aktiviert) |

`npm init wdio@latest -- --help` listet jedes Flag, die akzeptierten Werte und die Frage, die es beantwortet, auf. Boolesche Flags verwenden ein `--no-`-Präfix. Dieselben Flags funktionieren auch mit `npx wdio config`.

Der Assistent prüft jedes Flag anhand Ihres Setups. Ein unbekannter Wert, ein Flag für eine Frage, die er nicht stellen würde, oder ein Wert, den er für Ihr Setup nicht anbieten würde, führt zum Abbruch mit Exit-Code 2, bevor eine Datei geschrieben wird:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## CLI manuell installieren {#install-cli-manually}

Sie können das CLI-Paket auch manuell zu Ihrem Projekt hinzufügen:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # prints e.g. `8.13.10`

# run configuration wizard
npx wdio config
```

pnpm 11 bricht die Installation bei den Installationsskripten von `edgedriver` und `geckodriver` mit `ERR_PNPM_IGNORED_BUILDS` ab. Diese Skripte laden die Treiber lediglich vorab herunter, und WebdriverIO lädt einen fehlenden Treiber beim Start einer Session herunter. Um sie zu überspringen, fügen Sie sie zu `allowBuilds` in Ihrer `pnpm-workspace.yaml` hinzu. Setzen Sie einen Eintrag stattdessen auf `true`, um den Vorab-Download beizubehalten:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## Test ausführen {#run-test}

Sie können Ihre Testsuite starten, indem Sie den Befehl `run` verwenden und auf die soeben erstellte WebdriverIO-Konfiguration verweisen:

```sh
npx wdio run ./wdio.conf.js
```

Wenn Sie bestimmte Testdateien ausführen möchten, können Sie einen `--spec`-Parameter hinzufügen:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

oder Suites in Ihrer Konfigurationsdatei definieren und nur die in einer Suite definierten Testdateien ausführen:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## In einem Skript ausführen {#run-in-a-script}

Wenn Sie WebdriverIO als Automatisierungs-Engine im [Standalone-Modus](/docs/setuptypes#standalone-mode) innerhalb eines Node.JS-Skripts verwenden möchten, können Sie WebdriverIO auch direkt installieren und als Paket nutzen, z. B. um einen Screenshot einer Website zu erstellen:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__Hinweis:__ Alle WebdriverIO-Befehle sind asynchron und müssen mit [`async/await`](https://javascript.info/async-await) korrekt behandelt werden.

## Tests aufzeichnen {#record-tests}

WebdriverIO bietet Werkzeuge, die Ihnen den Einstieg erleichtern, indem sie Ihre Testaktionen auf dem Bildschirm aufzeichnen und automatisch WebdriverIO-Testskripte generieren. Weitere Informationen finden Sie unter [Tests mit dem Chrome DevTools Recorder aufzeichnen](/docs/record).

## Systemanforderungen {#system-requirements}

Sie benötigen eine Installation von [Node.js](http://nodejs.org).

- Installieren Sie mindestens v22.23.4, v24.22.1 oder v26.12.1 (oder eine spätere Version dieser Linien). Dies sind die ersten Versionen mit dem [aktualisierten CA-Store](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) aufgrund der Kompromittierung der eMudhra-Zwischenzertifizierungsstelle
- Offiziell unterstützt werden nur Versionen, die LTS-Versionen sind oder werden

Falls Node derzeit nicht auf Ihrem System installiert ist, empfehlen wir die Verwendung eines Tools wie [NVM](https://github.com/creationix/nvm) oder [Volta](https://volta.sh/), um mehrere aktive Node.js-Versionen zu verwalten. NVM ist eine beliebte Wahl, aber auch Volta ist eine gute Alternative.

## Die Einführung ansehen {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

Weitere Videos finden Sie auf dem [offiziellen YouTube-Kanal](https://youtube.com/@webdriverio).

## Nächste Schritte {#next-steps}

- Wählen Sie Ihre Plattform: [Webbrowser](/docs/platforms/web), [Mobile Apps](/docs/platforms/mobile), [Desktop-Apps](/docs/platforms/desktop) oder [Erweiterungen & Editoren](/docs/platforms/apps-and-extensions)
- Lernen Sie, wie Sie [Elemente auswählen](/docs/selectors) und [Assertions](/docs/assertion) schreiben
- Konfigurieren Sie den Testrunner in [`wdio.conf.ts`](/docs/configurationfile)
- Holen Sie sich Hilfe auf [Discord](https://discord.webdriver.io)