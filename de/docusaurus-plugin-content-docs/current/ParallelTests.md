---
id: parallel-tests
title: Parallele Tests in einer Spec-Datei
description: "Führen Sie die Mocha-Tests oder Cucumber-Szenarien einer Spec-Datei gleichzeitig aus, jeweils in einem eigenen WebDriver-BiDi-Browsing-Context, mit mochaOpts.parallelMode oder cucumberOpts.parallelMode – eine Form des Browser-Poolings, ähnlich wie fullyParallel in Playwright."
---

Seit v10 kann WebdriverIO die Tests einer Spec-Datei gleichzeitig ausführen. Jeder Mocha-`it()`-Test oder jedes Cucumber-Szenario erhält ein eigenes Browserfenster (einen WebDriver-BiDi-[Browsing-Context](https://w3c.github.io/webdriver-bidi/#browsing-context)) in einem Worker und einer Browser-Session. Verwenden Sie dies für Spec-Dateien mit vielen unabhängigen Tests: Sie laufen schneller durch, und Sie brauchen keine zusätzlichen Worker-Prozesse oder Browser-Sessions, weil jeder Test nur das Öffnen eines Fensters kostet.

Es handelt sich um eine Form des Browser-Poolings: Die Tests teilen sich einen Pool von Fenstern in einem Browser, nicht einen Pool von Browsern. Wenn Sie von Playwright kommen, ist `parallelMode: 'userContexts'` das nächste Äquivalent zu [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): Jeder Test erhält einen eigenen isolierten Kontext. Der Unterschied ist, dass Playwright die Tests einer Datei auf Worker-Prozesse mit jeweils eigenem Browser verteilt, während WebdriverIO sie gleichzeitig in einem Worker und einem Browser ausführt.

Dies ist unabhängig von [`maxInstances`](./OrganizingTestSuites.md), das ganze Spec-Dateien parallel ausführt, mit einem Worker und einer Session pro Spec. Sie können beides kombinieren: `maxInstances` legt fest, wie viele Spec-Dateien gleichzeitig laufen, und `maxParallelContexts` legt fest, wie viele Tests innerhalb jeder dieser Dateien gleichzeitig laufen.

:::warning Experimentell
Der parallele Modus erfordert die experimentelle Capability `'wdio:experimentalBiDiCommands'`, die ändert, wie Element-Befehle in jedem Test implementiert sind, nicht nur in parallelen Tests. Siehe [Verhaltensänderungen der BiDi-Element-Befehle](#behavior-changes-of-the-bidi-element-commands).
:::

## Parallelen Modus aktivieren {#enable-parallel-mode}

Sie benötigen:

- eine WebDriver-BiDi-Session (der Standard, sofern Sie nicht `'wdio:enforceWebDriverClassic': true` setzen),
- die Capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` oder `@wdio/cucumber-framework`. Jasmine unterstützt den parallelen Modus nicht. Verwenden Sie mit Vitest `test.concurrent` und [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome und Edge 137 bis 156 werden nach jeder großen BiDi-Nachricht langsamer, z. B. nach einem Screenshot ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Verwenden Sie Chrome 157 bzw. Edge 158 oder neuer.

Wenn die Session kein BiDi verwendet oder die Capability fehlt, protokolliert WebdriverIO eine Warnung und führt die Tests nacheinander aus. Ohne `parallelMode` ändert sich nichts.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Die Spec-Datei benötigt keine Änderungen:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Beide Tests laufen gleichzeitig, jeder in seinem eigenen Fenster. `browser.url()`, `$()` und `expect()` wirken auf das Fenster des Tests, der sie aufruft.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Jedes Szenario einer Feature-Datei läuft in seinem eigenen Fenster. Profile (`cucumberOpts.profiles`, `cucumberOpts.file`), Specs mit Zeilennummern (`--spec ./features/login.feature:5`) sowie die Optionen `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` und `retryTagFilter` funktionieren wie bei einer sequenziellen Ausführung. Features, Szenarien, Steps und Hooks werden wie bei einer sequenziellen Ausführung gemeldet, auch mit `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` und `scenarioLevelReporter`.

## Optionen {#options}

| Option | Werte | Standard | Beschreibung |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | nicht gesetzt (sequenziell) | Schaltet den parallelen Modus ein und legt fest, wie viel die Tests gemeinsam nutzen. |
| `maxParallelContexts` | Zahl | `os.cpus().length` | Wie viele Tests gleichzeitig laufen. |

Setzen Sie beide in `mochaOpts` oder in `cucumberOpts`.

`maxParallelContexts` legt die Anzahl der Slots fest. Jeder Slot führt jeweils einen Test aus, öffnet das Fenster für seinen nächsten Test, während der aktuelle Test läuft, und schließt das vorherige Fenster im Hintergrund. Daher können kurzzeitig bis zu 3 × `maxParallelContexts` Fenster plus das erste Fenster der Session geöffnet sein: Jeder Slot kann ein aktives, ein vorab geöffnetes und ein sich schließendes Fenster halten. Der parallele Modus schließt nur die Fenster, die er selbst geöffnet hat.

## Zwischen `contexts` und `userContexts` wählen {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Fenster pro Test | ja | ja |
| Cookies, `localStorage`, Service Worker | von allen Tests gemeinsam genutzt | pro Test isoliert ([User Context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Login | einmal, wenn die Tests das Session-Cookie wiederverwenden | in jedem Test |
| Treiberunterstützung | jeder BiDi-Browser | benötigt Unterstützung für `browser.createUserContext()`, sonst schlägt die Ausführung fehl |

Wählen Sie standardmäßig `'contexts'`. Wählen Sie `'userContexts'`, wenn Tests die Cookies oder den Speicher anderer Tests nicht sehen dürfen, zum Beispiel Tests, die sich als unterschiedliche Benutzer anmelden. Wie `'contexts'` fällt auch `'userContexts'` mit einer Warnung auf eine sequenzielle Ausführung zurück, wenn die Session kein WebDriver BiDi verwendet oder `'wdio:experimentalBiDiCommands'` in den Capabilities fehlt. Wenn der Treiber `browser.createUserContext` nicht unterstützt, schlägt die Ausführung fehl, statt zurückzufallen.

Ein Tab oder Fenster, das ein Test mit `browser.newWindow(url)` öffnet, wird aus dem Fenster des Tests geöffnet und hat daher die Cookies und den Speicher des Tests. Um ein Fenster außerhalb der Cookie- und Speicherisolation des Tests zu öffnen, erstellen Sie es mit `browser.browsingContextCreate()` und holen Sie seinen Browsing-Context über `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Was jedem Test gehört {#what-each-test-owns}

Innerhalb eines parallelen Tests wirken diese Befehle auf das eigene Fenster des Tests:

- Navigation: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- Element-Befehle: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, die `waitFor*`-Befehle und weitere
- `execute`, `actions`, `addInitScript`
- Cookies: `getCookies`, `setCookies`, `deleteCookies` verwenden die Cookies des Testfensters (bei `'userContexts'` dessen User Context), wie in [Verhaltensänderungen der BiDi-Element-Befehle](#behavior-changes-of-the-bidi-element-commands) beschrieben
- `mock()`: Ein in einem parallelen Test erstellter Mock fängt nur Requests des Fensters dieses Tests und seiner Frames ab und zeichnet nur diese auf, sodass zwei Tests dieselbe URL mocken können. Ein Test kann einen Mock derselben URL überschreiben, den `beforeSuite` in `wdio.conf.ts` erstellt hat: Der Mock des Tests antwortet in dessen Fenster, und der `beforeSuite`-Mock antwortet weiterhin in den anderen Fenstern. Erstellen Sie einen Standard-Mock in `beforeSuite` und überschreiben Sie ihn im Test oder in einem `before()`- oder `beforeEach()`-Hook der Spec-Datei. Siehe [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: nur die Mocks, die der Test erstellt hat, auch in seinem `before()`-Hook und auf von ihm geöffneten Tabs. Mocks, die im `beforeSuite`-Hook in `wdio.conf.ts` außerhalb der Testfenster erstellt wurden, bleiben bestehen
- Screenshots: `saveScreenshot`, `takeElementScreenshot`

## Befehle, die im parallelen Modus einen Fehler werfen {#commands-that-throw-in-parallel-mode}

Einige Befehle wirken auf den gesamten Browser oder die gesamte Session und können daher nicht auf das Fenster eines einzelnen Tests abzielen. Innerhalb eines parallelen Tests werfen sie einen Fehler, statt einen anderen Test zu beeinflussen:

| Befehle | Grund | Stattdessen verwenden |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | das OS-Fenster wird gemeinsam genutzt | verwenden Sie `browser.setViewport()`, um die Seite eines Tests zu dimensionieren. Parallele Tests teilen sich ein OS-Fenster |
| `throttleNetwork`, `throttleCPU` | sie gelten für den gesamten Browser | führen Sie diese Tests ohne parallelen Modus aus |
| `closeWindow`, `switchToParentFrame` | sie ändern das fokussierte Fenster, das alle Tests teilen | belassen Sie jeden Test in seinem eigenen Fenster |
| `reloadSession`, `setTimeout` | sie ändern die Session, die alle Tests teilen | rufen Sie sie im `before`-Hook in `wdio.conf.ts` auf |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | Alerts gehören zu einem Browsing-Context | rufen Sie sie auf dem Kontext auf, den `browser.url()` zurückgibt: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Verwenden Sie `page.acceptAlert(text)` statt `sendAlertText(text)`. `dismissAlert()` und `getAlertText()` funktionieren ebenfalls auf dem Kontext |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi kann sie nicht auslesen | führen Sie diese Tests ohne parallelen Modus aus |

`switchWindow` wurde in v10 für alle WebDriver-BiDi-Sessions entfernt, nicht nur im parallelen Modus. Es wirft ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Behalten Sie das Kontextobjekt, statt zu ihm zu wechseln.

WebdriverIO schließt Prompts automatisch, sofern nichts auf das `dialog`-Event lauscht. Registrieren Sie daher einen Listener (`browser.on('dialog', () => {})`), bevor Sie in einem Test auf einen Prompt antworten.

Jeder andere WebDriver-Classic-Befehl wirft ebenfalls einen Fehler. Nur `status`, `getTimeouts` und `getWindowHandles` sind erlaubt. Wenn ein WebdriverIO-Befehl im parallelen Modus auf WebDriver Classic zurückfällt, ohne dass Sie einen Classic-Befehl aufrufen, [melden Sie dies bitte](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooks und Timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` und `after()` in einer Spec-Datei laufen **einmal pro Test**, nicht einmal pro `describe`, weil jeder Test sein eigenes Fenster hat. Jeder Test führt `before`, `beforeEach`, den Test, `afterEach` und `after` in seinem Fenster aus. Legen Sie ein Setup, das einmal pro Spec-Datei laufen soll, in die Hooks `beforeSuite` / `afterSuite` in `wdio.conf.ts`. Diese laufen einmal, außerhalb jedes Testfensters.
- Da jeder Test seine eigenen Hooks ausführt, betrifft ein fehlschlagender Hook nur seinen eigenen Test. Ein fehlschlagendes `before()` oder `after()` wird einmal für jeden Test gemeldet, nicht einmal für das `describe`, weil der parallele Modus es für jeden Test einmal ausführt. Ein fehlschlagendes `beforeEach()` oder `afterEach()` stoppt die anderen Tests des `describe` nicht. Bei einer sequenziellen Ausführung überspringt Mocha sie. Mit `failHookAffectedTests` (dem Standard) schlägt der Test, den ein fehlgeschlagenes `before()` oder `beforeEach()` überspringt, mit demselben Text fehl wie bei einer sequenziellen Ausführung. Nur der Hook-Titel kann abweichen: Ein fehlgeschlagenes `beforeEach()` nennt den Test seines eigenen Fensters (`"before each" hook for "t2"`), während eine sequenzielle Ausführung für alle den ersten Test nennt.
- Nur `mochaOpts.timeout` gilt. `this.timeout()` in einem Test oder Hook wirft einen Fehler, und `it(...).timeout()` oder ein `describe`-Timeout wird mit einer Warnung ignoriert. Siehe [Mocha-Timeouts und die WebdriverIO-Hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` und Mocha-Retries werden nicht unterstützt und lassen die Ausführung fehlschlagen: `mochaOpts.retries`, `this.retries(n)` in einem `describe` und `it(...).retries(n)`. `this.retries()` in einem Test oder Hook wirft einen Fehler. Die [WebdriverIO-Retries](./Retry.md) (`it(title, fn, retries)`) funktionieren im parallelen Modus.
- `.only()`, `this.skip()`, `grep`, `fgrep` und `invert` funktionieren wie bei einer sequenziellen Ausführung.
- Ein Fehler, auf den kein Test wartet (zum Beispiel ein Timer, der einen Fehler wirft), lässt den Test oder Hook des Fensters fehlschlagen, aus dem er stammt, und die anderen Tests laufen weiter. Wie bei einer sequenziellen Ausführung lässt eine unbehandelte Rejection keinen Test fehlschlagen, und mit `mochaOpts.allowUncaught` beendet der Fehler den Worker. Ein Fehler, der nach dem Ende seines Tests auftritt, während andere Tests noch laufen, lässt die Ausführung fehlschlagen und wird protokolliert, aber kein Test zeigt ihn an (eine sequenzielle Ausführung zeigt ihn bei dem Test an, der zu diesem Zeitpunkt läuft). Nachdem das letzte Fenster geschlossen wurde, beendet ein solcher Fehler den Worker, wie bei einer sequenziellen Ausführung. Dasselbe gilt für einen Fehler aus einem Event-Emitter, den Ihr Code außerhalb eines Tests erstellt hat, und unter Node.js 22 für einen Fehler aus `queueMicrotask()`, weil das Fenster des Tests dort nicht bekannt ist.
- `mochaOpts.dryRun`, `forbidPending` und `checkLeaks` gelten im parallelen Modus noch nicht: Die Tests laufen, ein ausstehender Test schlägt nicht fehl, und ein globales Leak wird nicht gemeldet.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` und die Hooks `beforeFeature` / `afterFeature` in `wdio.conf.ts` laufen einmal pro Worker, nicht einmal pro Feature. Ein `BeforeAll` / `AfterAll` wird einmal gemeldet, wenn es startet und wenn es endet: ein `BeforeAll` als Hook des ersten Features, ein `AfterAll` als Hook des letzten Features, wie bei einer sequenziellen Ausführung. `beforeFeature` / `afterFeature` erhalten nur die URI und das Feature der ersten Feature-Datei, was relevant ist, wenn ein Worker mehrere Feature-Dateien ausführt, zum Beispiel gruppierte Specs. Sie laufen außerhalb des Fensters jedes Szenarios und dürfen daher keine Befehle verwenden, die eines benötigen.
- `Before` / `After`, `BeforeStep` / `AfterStep` sowie die Szenario- und Step-Hooks in `wdio.conf.ts` laufen für jedes Szenario im Fenster dieses Szenarios.
- `cucumberOpts.strict` ist standardmäßig `true`, wie in Cucumber: Ein ausstehender Step lässt die Ausführung fehlschlagen. Setzen Sie `strict: false`, um ihn passieren zu lassen.
- Mit `failFast` werden die Szenarien, die bereits in anderen Fenstern laufen, nach dem ersten Fehlschlag zu Ende ausgeführt. Die Szenarien, die nicht gestartet wurden, werden als übersprungen gemeldet, wie bei einer sequenziellen Ausführung.
- Mit `ignoreUndefinedDefinitions: true` lässt ein mehrdeutiger Step (mit `failAmbiguousDefinitions: false`) die Ausführung fehlschlagen. Eine sequenzielle Ausführung ist dann erfolgreich.
- Cucumber-Formatter (`format`, `formatOptions`, `publish`) laufen nicht und schreiben daher keine Datei.
- Ein Fehler, auf den kein Step wartet (zum Beispiel ein Timer, der einen Fehler wirft, oder eine unbehandelte Rejection), lässt den Step oder Hook des Fensters fehlschlagen, aus dem er stammt, wie bei einer sequenziellen Ausführung, und die anderen Szenarien laufen weiter. Ein Fehler, der nach dem Ende seines Szenarios auftritt, während andere Szenarien noch laufen, lässt die Ausführung fehlschlagen und wird protokolliert, aber kein Step zeigt ihn an (eine sequenzielle Ausführung zeigt ihn bei dem Step an, der zu diesem Zeitpunkt läuft). Dasselbe gilt für einen Fehler aus einem Event-Emitter, den Ihr Code außerhalb eines Szenarios erstellt hat, und unter Node.js 22 für einen Fehler aus `queueMicrotask()`, weil das Fenster des Szenarios dort nicht bekannt ist. Ein Fehler in `BeforeAll` / `AfterAll` lässt diesen Hook fehlschlagen, wie bei einer sequenziellen Ausführung.

### Beide Frameworks {#both-frameworks}

Das Fenster eines Tests wird geschlossen, sobald der Test beendet ist. Starten Sie keine Timer oder Promises, die nach dem Ende des Tests weiterlaufen.

## Verhaltensänderungen der BiDi-Element-Befehle {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` tauscht die Implementierung mehrerer Element-Befehle in jedem Test der Session aus, ob sequenziell oder parallel:

- `addValue` und `clearValue` lösen synthetische DOM-Events aus, keine vertrauenswürdigen Tastatur-Events.
- `getAttribute` folgt den WebDriver-Regeln für Property- und Attributwerte.
- `click` wird über die Actions-API gesendet.
- Auf einer Seite ohne Host, wie `about:blank`, wirft `setCookies` für ein Cookie ohne `domain` einen Fehler.
- `getCookies`, `setCookies` und `deleteCookies` verwenden den Cookie-Speicher des Fensters (die WebDriver-BiDi-Storage-Partition seines User Contexts), wie es Puppeteer tut. `getCookies` und `deleteCookies` behalten die Cookies, die die Seite nach Domain und Pfad sieht, oder bei einer `domain` im Filter die Cookies dieser Domain, unabhängig davon, welche Seite geöffnet ist. Secure-Cookies und partitionierte (CHIPS-)Cookies bleiben im Ergebnis, auch ein Cookie des Seiten-Hosts, das unter einer anderen Top-Level-Site partitioniert ist. `setCookies` sendet `domain` wie angegeben: `example.com` ist ein Host-only-Cookie, `.example.com` gilt auch für die Subdomains. `getCookies(filter, sourceOrigin)` liest die WebDriver-BiDi-Storage-Partition dieses Origins und `getCookies(filter, null)` alle Cookies des Fensters. `sameSite` ist im Ergebnis kleingeschrieben. BiDi-Fehler werden nicht mit WebDriver Classic wiederholt.

Führen Sie Ihre Suite einmal mit der Capability und ohne `parallelMode` aus, um Tests zu finden, die vom Classic-Verhalten abhängen.

## Reporter {#reporters}

Reporter, die [`@wdio/reporter`](./CustomReporter.md) erweitern, melden parallele Tests unter der richtigen Suite und ordnen einen Befehl dem Test zu, dessen Browsing-Context ihn gesendet hat.

`@wdio/allure-reporter` unterstützt den parallelen Modus mit Mocha und Cucumber. Mit Mocha schreibt er das Ergebnis eines Tests, wenn der Test und seine `afterEach()`- und `after()`-Hooks enden. `before()`- und `after()`-Hooks laufen im parallelen Modus einmal pro Test, daher zeigt der Bericht ihre Fixtures einmal pro Test. Mit Cucumber behält jedes Szenario sein eigenes Ergebnis, seine Steps und Anhänge.

`@wdio/spec-reporter` unterstützt den parallelen Modus: Jeder Mocha-`describe`-Block und jedes Cucumber-Szenario wird unter seinem eigenen Elternelement angezeigt, auch wenn Tests gleichzeitig laufen.

`@wdio/cucumberjs-json-reporter` unterstützt den parallelen Modus: Jedes Szenario behält seine eigenen Steps, Hooks, Step-Zeilen und Anhänge. Ein Anhang aus Code, der außerhalb eines Szenarios läuft, wie der WebdriverIO-`after`-Hook, wird dem zuletzt gestarteten Szenario zugeordnet. Ein fehlgeschlagener `BeforeAll`- oder `AfterAll`-Hook erscheint nicht im JSON, weil es kein Szenario gibt, dem er zugeordnet werden kann.

`@wdio/html-reporter` unterstützt den parallelen Modus mit Mocha und Cucumber. Er zeigt jedes Log, jeden Screenshot und jedes Video unter dem Test an, der es gesendet hat, auch wenn es aus einem Hook stammt oder nach dem Ende des Tests kommt. Ein Event aus Code, der außerhalb eines Tests läuft, wie ein `AfterAll`-Hook oder ein `browser.on()`-Callback (ein Listener gilt für die gesamte Session und erhält die Events aller Testfenster), wird dem zuletzt gestarteten Test zugeordnet, und der Reporter protokolliert eine Warnung. Ein Event vor dem ersten Test (zum Beispiel aus dem `before`-Hook der Konfiguration) wird dem ersten startenden Test zugeordnet.

`@wdio/video-reporter` zeichnet jeden parallelen Test in einem eigenen Video auf und hängt es in Allure an diesen Test an.

Ein eigener Reporter darf nicht davon ausgehen, dass ein Test endet, bevor der nächste startet. Siehe [Reporter und parallele Tests](./CustomReporter.md#reporters-and-parallel-tests).

## Cloud-Anbieter {#cloud-vendors}

Cloud-Anbieter zeichnen pro Browser-Session ein Video, einen Satz Logs und einen Teststatus auf. Im parallelen Modus teilen sich viele Tests diese Session, sodass das Dashboard des Anbieters Video, Logs oder den Bestanden/Fehlgeschlagen-Status nicht nach Test aufteilen kann. `userContexts` erfordert außerdem, dass das Grid des Anbieters `browser.createUserContext` (und mit Mocha `browser.removeUserContext`) unterstützt. Der parallele Modus wurde bisher bei keinem Cloud-Anbieter getestet.

Wir empfehlen, den parallelen Modus bei der Ausführung bei einem Cloud-Anbieter ausgeschaltet zu lassen und [`maxInstances`](./OrganizingTestSuites.md) zu verwenden, um Spec-Dateien parallel auszuführen. Um ihn auszuschalten, entfernen Sie `parallelMode` aus den Framework-Optionen. Wenn Sie nur `'wdio:experimentalBiDiCommands'` entfernen, laufen die Tests nacheinander, und jede Ausführung protokolliert eine Warnung.

## Fehlerbehebung {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Fügen Sie `'wdio:experimentalBiDiCommands': true` zur Capability hinzu. Ohne sie laufen die Tests nacheinander. Mit Cucumber lautet die Meldung `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Die Session verwendet WebDriver Classic. Entfernen Sie `'wdio:enforceWebDriverClassic': true` aus der Capability oder verwenden Sie einen Browser und Treiber mit WebDriver-BiDi-Unterstützung. Mit Cucumber lautet die Meldung `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Der Treiber kann keine User Contexts erstellen. Verwenden Sie `parallelMode: 'contexts'` oder aktualisieren Sie Browser und Treiber. Mit Cucumber lautet die Meldung `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` oder `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Der Test hat einen Befehl aus [Befehle, die im parallelen Modus einen Fehler werfen](#commands-that-throw-in-parallel-mode) aufgerufen. Verwenden Sie die Alternative aus der Tabelle.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Entfernen Sie `mochaOpts.bail` oder `mochaOpts.retries` bzw. das `this.retries(n)` / `.retries(n)` des Tests, den der Fehler nennt, oder führen Sie die Spec-Datei ohne `parallelMode` aus. Um einen Test im parallelen Modus zu wiederholen, verwenden Sie die [WebdriverIO-Retries](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Die Spec-Datei enthält `before()`- oder `after()`-Hooks. Sie laufen für jeden Test. Verschieben Sie ein Setup, das nur einmal laufen soll, nach `beforeSuite` / `afterSuite` in `wdio.conf.ts`.

## Verwandte Seiten {#related-pages}

- [Testsuiten organisieren](./OrganizingTestSuites.md): Spec-Dateien mit `maxInstances` parallel ausführen
- [Sharding](./Sharding.md): die Suite auf mehrere Maschinen aufteilen
- [Frameworks](./Frameworks.md): alle Mocha- und Cucumber-Optionen
- [Automatisierungsprotokolle](./AutomationProtocols.md): WebDriver BiDi und WebDriver Classic