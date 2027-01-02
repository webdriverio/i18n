---
id: customreporter
title: Benutzerdefinierter Reporter
description: "Erstellen Sie einen benutzerdefinierten Reporter für den WDIO-Testrunner auf Basis von @wdio/reporter, verarbeiten Sie Runner-Events und veröffentlichen Sie ihn auf NPM."
---

Sie können Ihren eigenen benutzerdefinierten Reporter für den WDIO-Testrunner schreiben, der auf Ihre Bedürfnisse zugeschnitten ist. Und es ist ganz einfach!

Sie müssen lediglich ein Node-Modul erstellen, das vom Paket `@wdio/reporter` erbt, damit es Nachrichten vom Test empfangen kann.

Die grundlegende Einrichtung sollte so aussehen:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * Reporter standardmäßig in den Ausgabestream schreiben lassen
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Um diesen Reporter zu verwenden, müssen Sie ihn lediglich der Eigenschaft `reporter` in Ihrer Konfiguration zuweisen.


Ihre Datei `wdio.conf.js` sollte so aussehen:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * importierte Reporter-Klasse verwenden
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * absoluten Pfad zum Reporter verwenden
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Sie können den Reporter auch auf NPM veröffentlichen, damit ihn jeder verwenden kann. Benennen Sie das Paket wie andere Reporter `wdio-<reportername>-reporter` und versehen Sie es mit Schlüsselwörtern wie `wdio` oder `wdio-reporter`.

## Event-Handler {#event-handler}

Sie können einen Event-Handler für verschiedene Events registrieren, die während des Testens ausgelöst werden. Alle folgenden Handler erhalten Payloads mit nützlichen Informationen über den aktuellen Zustand und Fortschritt.

Die Struktur dieser Payload-Objekte hängt vom Event ab und ist über die Frameworks (Mocha, Jasmine, Cucumber und Vitest) hinweg vereinheitlicht. Sobald Sie einen benutzerdefinierten Reporter implementiert haben, sollte er für alle Frameworks funktionieren.

Die folgende Liste enthält alle möglichen Methoden, die Sie Ihrer Reporter-Klasse hinzufügen können:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // experimentell, siehe "Reporter und parallele Tests"
    onSuiteRetry() {}
    onUnitStart() {} // experimentell, siehe die Unit-API
    onUnitRetry() {} // experimentell, siehe die Unit-API
    onUnitEnd() {} // experimentell, siehe die Unit-API
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Die Methodennamen sind ziemlich selbsterklärend.

Nach `onTestPass`, `onTestFail`, `onTestSkip` oder `onTestPending` ruft jedes Framework `onTestEnd` für denselben Test auf: auch Cucumber, für jeden Step (oder jedes Szenario mit `scenarioLevelReporter`). Wenn ein Test wiederholt wird, endet sein fehlgeschlagener Versuch mit `onTestRetry` und erhält kein `onTestEnd`. Bei Cucumber auf Step-Ebene wird das Szenario wiederholt: Der fehlschlagende Step erhält `onTestRetry` statt `onTestFail`, jeder Step des fehlgeschlagenen Versuchs endet wie gewohnt mit `onTestEnd`, und `onSuiteRetry` startet den nächsten Versuch und entfernt die Steps des fehlgeschlagenen Versuchs aus `this.counts` (`this.counts.hooks` behält die Hooks jedes Versuchs, wie bei einem Mocha-Retry). `onSuiteRetry` sieht das neue `suite.retries` sowie die Tests und Hooks des fehlgeschlagenen Versuchs; die Basisklasse löscht sie danach. Schließen Sie Ihre Arbeit für einen Test in `onTestEnd` ab, nicht in den Ergebnismethoden. Ein Cucumber-`BeforeAll` oder -`AfterAll` läuft einmal, außerhalb jedes Szenarios: Es kommt als `onHookStart`, wenn es startet, und als `onHookEnd`, wenn es endet (mit `error`, wenn es fehlschlägt), unter der Feature-Suite, mit `hookKind` `beforeAll` / `afterAll` und `hookSuiteUid` auf die UID des Features gesetzt. Auch ein erfolgreiches kommt an, sodass die Befehle und Logs seines Rumpfs zu ihm gehören. Die eigenen `beforeFeature`- / `afterFeature`-Hooks von WebdriverIO senden kein Hook-Event.

Um bei einem bestimmten Event etwas auszugeben, verwenden Sie die Methode `this.write(...)`, die von der übergeordneten Klasse `WDIOReporter` bereitgestellt wird. Sie streamt den Inhalt entweder nach `stdout` oder in eine Logdatei (abhängig von den Optionen des Reporters).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Beachten Sie, dass Sie die Testausführung in keiner Weise verzögern können.

Alle Event-Handler sollten synchrone Routinen ausführen (andernfalls kommt es zu Race Conditions).

Schauen Sie sich unbedingt den [Beispielbereich](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) an, in dem Sie einen beispielhaften benutzerdefinierten Reporter finden, der für jedes Event den Event-Namen ausgibt.

Wenn Sie einen benutzerdefinierten Reporter implementiert haben, der für die Community nützlich sein könnte, zögern Sie nicht, einen Pull Request zu erstellen, damit wir den Reporter öffentlich verfügbar machen können!

Außerdem gilt: Wenn Sie den WDIO-Testrunner über die `Launcher`-Schnittstelle ausführen, können Sie einen benutzerdefinierten Reporter nicht wie folgt als Funktion übergeben:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // das funktioniert NICHT, da CustomReporter nicht serialisierbar ist
    reporters: ['dot', CustomReporter]
})
```

## Reporter und parallele Tests {#reporters-and-parallel-tests}

Bei [parallelen Tests in einer Spec-Datei](./ParallelTests.md) überlappen sich die Tests einer Spec-Datei: `onTestStart` eines Tests kann vor `onTestEnd` eines anderen kommen, und Befehle verschiedener Tests verschränken sich. `WDIOReporter` erledigt das für Sie. Im Parallelmodus enthalten die Framework-Events zwei zusätzliche Felder:

- `parentUid` bei `suite:start`, `hook:start` und `test:start`: die UID der besitzenden Suite (`null` für eine Suite auf oberster Ebene). Der Reporter fügt die Suite, den Hook oder den Test dieser Suite hinzu, nicht der zuletzt gestarteten Suite.
- `contextId` bei Test- und Befehls-Events: der Browsing-Kontext des Tests. Der Reporter fügt die Befehlsausgabe dem Test hinzu, der in diesem Kontext lief. Bei Vitest haben alle Tests einer Spec-Datei, die einen nebenläufigen Test enthält (`test.concurrent`, `describe.concurrent`), eine `contextId`: die ID des Vitest-Tests, keinen Browsing-Kontext.

Die Test-, Hook- und Suite-Stats behalten diese Felder, wenn das Event sie enthält: In `onTestEnd(test)` ist `test.contextId` der Browsing-Kontext des Tests und `test.parentUid` die UID seiner Suite. Ohne Parallelmodus haben die Stats keine solchen Eigenschaften.

Die Bäume `suites`, `tests` und `hooks` des Reporters sind daher korrekt. Wenn Ihr Reporter einen eigenen Zustand verwaltet, verwenden Sie die `uid` des Tests oder der Suite als Schlüssel, anstatt einen einzelnen aktuellen Test zu verfolgen.

Ausgaben, die ohne Event kommen, etwa Konsolenausgaben oder ein benutzerdefiniertes `process.emit`-Event, haben keine `uid`. Rufen Sie `this.getContextTest()` auf, um den Test zu erhalten, dessen Browsing-Kontext sie geschrieben hat. Im Parallelmodus gibt die Methode den zuletzt in diesem Kontext gestarteten Test zurück, auch nach dessen `test:end`, wenn seine `afterEach`- und `after`-Hooks laufen, und `undefined`, wenn in diesem Kontext kein Test gestartet wurde oder nach dessen `context:end`; ohne Parallelmodus gibt sie den zuletzt gestarteten Test zurück. `before()`-Hooks eines parallelen Tests laufen vor dessen `test:start`, sodass noch kein Test den Kontext besitzt; `this.getContextId()` gibt die rohe Kontext-ID zurück, die für den gesamten Test gleich bleibt.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Einige Frameworks zählen den Fehler eines fehlgeschlagenen Hooks einmal, als Fehlschlag eines Tests. Vitest macht das für `beforeEach` und `afterEach`: Der Test schlägt mit dem Fehler des Hooks fehl. Ein solcher Hook hat `hook.failedTestUid`, die UID dieses Tests, und der Test hat den Fehler ebenfalls (in `test.errors`, neben seinem eigenen Fehler, wenn auch der Test-Rumpf fehlgeschlagen ist). Zeigen Sie den Hook als fehlgeschlagen an, zählen Sie ihn aber nicht als weiteren Fehlschlag. Die Hooks eines Versuchs, den Vitest erneut ausführt (`retry`), haben außerdem `hook.retried === true`; der Fehler dieses Versuchs befindet sich in dessen `test:retry` (`onTestRetry`), und seine Test-Stats haben `test.retried === true` (bei jedem Framework). Um Fehlschläge zu zählen, verwenden Sie den Helfer `hookCountsAsFailure(hook)` aus `@wdio/reporter` und überspringen Sie die Tests mit `test.retried`, damit Ihr Reporter derselben Regel folgt wie die WebdriverIO-Reporter:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // ein wiederholter Versuch zählt nicht: sein test:retry kommt anstelle von test:fail
    }
}
```

`failedTestUid`, `retried` und `hookCountsAsFailure` sind experimentell.

Die `afterEach`- und `after`-Hooks eines parallelen Tests laufen nach dessen `test:end`. Um zu erfahren, wann ein Kontext abgeschlossen ist, verwenden Sie `onContextEnd(payload)`. Die Methode wird nach dem letzten Hook des Tests aufgerufen (bei Cucumber: nach den `After`-Hooks des letzten Versuchs des Szenarios), und der Kontext sendet danach keine weiteren Events. Die Payload enthält `cid`, `specs`, `uid` (der letzte Test des Kontexts; bei einem Cucumber-Szenario ohne Step das Szenario) und `contextId`. Schließen oder schreiben Sie dort, was Ihr Reporter für diesen Kontext vorhält.

:::warning Experimentell

`context:end` und `onContextEnd` sind experimentell: Derzeit senden nur Mocha und Cucumber im `parallelMode` sowie nebenläufige Vitest-Tests diese, und der Name sowie die Payload können sich ändern.

:::

### Units {#units}

Eine Unit ist ein Test oder Szenario mit all seinen Versuchen. Im Parallelmodus ist eine Unit ein Browsing-Kontext, von seinem ersten Event bis `context:end`. In einem sequenziellen Lauf ist eine Unit ein Test oder ein Cucumber-Szenario (auf Step-Ebene die Suite des Szenarios). Die Unit ist in beiden Modi der Schlüssel, den ein Reporter für seinen Zustand pro Test verwenden sollte.

Eine `ReporterUnit` hat folgende Felder:

| Feld | Beschreibung |
|-------|-------------|
| `contextId` | Der Browsing-Kontext einer parallelen Unit. `undefined` in einem sequenziellen Lauf. |
| `stats` | Das Szenario (Cucumber auf Step-Ebene) oder der Test. `undefined`, bevor es startet, zum Beispiel in einem Mocha-`parallelMode`-`before all`-Hook (seine Unit öffnet bei `hook:start`). |
| `test` | Der Test oder Step, der in der Unit zuletzt gestartet wurde. |
| `attempt` | `0` für den ersten Versuch. Der Wert ändert sich beim Start des nächsten Versuchs: beim nächsten `test:start` oder bei `suite:retry` für ein Cucumber-Szenario auf Step-Ebene. |
| `ended` | `true` ab `onUnitEnd`. |

Der Reporter ruft diese Methoden auf. Darin verwenden `getContextUnit()`, `unitState()` und `attemptState()` die Unit des Events:

- `onUnitStart(unit)`: beim ersten Event eines parallelen Kontexts (ein `test:start`, ein `test:pending` oder ein Szenario-`suite:start` in einem beendeten Kontext startet eine neue Unit) oder bei einem sequenziellen Test oder Szenario.
- `onUnitRetry(unit)`: Ein Versuch ist fehlgeschlagen und wird erneut ausgeführt (`test:retry`, `suite:retry`). Die Methode wird aufgerufen, bevor die Basisklasse die Stats des Versuchs löscht.
- `onUnitEnd(unit)`: bei `context:end`. In einem sequenziellen Lauf nach den `afterEach`-Hooks des Tests (beim nächsten Hook-, Test- oder Suite-Event) oder beim `suite:end` des Szenarios. Ein Test ohne `test:end` endet, wenn die nächste Unit startet oder am Ende seiner Suite. Andernfalls endet die Unit bei `runner:end`. `onUnitEnd` kommt nach `onContextEnd` und nach dem `onSuiteEnd` des Szenarios, sodass diese Methoden noch die offene Unit sehen. Bei jedem anderen Event, das die Unit beendet (der nächste Hook, Test oder die nächste Suite, `runner:end`), kommt es vor der `on*`-Methode dieses Events.

Verwenden Sie diese Methoden, um die Unit zu finden und Zustand für sie zu speichern:

- `this.getContextUnit(contextId?)`: die Unit des Aufrufers. In einer `on*`-Methode ist dies die Unit des Events. Andernfalls ist es die Unit des parallelen Kontexts des Aufrufers oder die sequenzielle Unit. Mit `contextId` ist es die letzte Unit dieses Kontexts. Die Units und ihr Zustand bleiben für die Lebensdauer des Reporters erhalten, auch nach `runner:end`. Die Methode gibt `undefined` zurück für Runner-Events, Suite-Events (außer einem Cucumber-Szenario), einen `beforeAll`- / `afterAll`-Hook mit `hookKind` und ohne Kontext sowie für Code außerhalb jedes Kontexts nach dem ersten parallelen Kontext.
- `this.unitOf(stats)`: die Unit einer Suite, eines Hooks oder von Test-Stats.
- `this.unitState(key, init, target?)`: Zustand Ihres Reporters für die Unit. `init(unit)` läuft beim ersten Aufruf, danach wird derselbe Wert zurückgegeben. Die Methode gibt `undefined` zurück, wenn es keine Unit gibt. `target` ist eine Kontext-ID oder eine Unit.
- `this.attemptState(key, init, target?)`: wie `unitState`, aber neu für jeden Versuch der Unit.

In einer asynchronen `on*`-Methode ist die Unit des Events nur vor dem ersten `await` bekannt. Speichern Sie sie (`const unit = this.unitOf(test)`) und übergeben Sie sie nach dem `await` an `unitState()` / `attemptState()`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Dieser Reporter speichert die Zeilen jedes Tests in `unitState` und gibt sie bei `onUnitEnd` aus, auch wenn Tests gleichzeitig laufen:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Baum-Helfer {#tree-helpers}

Der Reporter speichert die Suite jedes Stats-Objekts. Verwenden Sie diese Methoden, um den Baum ohne eigene Buchführung zu lesen:

- `this.parentOf(stats)`: die Suite, die die Suite-, Hook- oder Test-Stats enthält. `undefined` für ein Stats-Objekt unter der Root-Suite.
- `this.pathOf(stats)`: die Suites oberhalb der Stats, die äußerste zuerst, ohne die Root-Suite.
- `this.depthOf(stats)`: die Anzahl dieser Suites.

### Besitzer eines Logs und eines Befehls {#owner-of-a-log-and-a-command}

Für ein Log ohne Event gibt `getContextTest()` nicht immer dessen Besitzer zurück. In einem Hook kann die Methode `undefined` oder den zuletzt gestarteten Test zurückgeben. Rufen Sie `this.getContextOwner()` auf, um die Stats zu erhalten, denen die Ausgabe des Aufrufers gehört: der Test seines parallelen Kontexts, andernfalls der offene Hook dieses Kontexts (vor seinem Test und nach einem `suite:retry`, bis der nächste Versuch einen Step startet), andernfalls der offene `beforeAll`- / `afterAll`-Hook mit `hookKind` und ohne Kontext, andernfalls in einem sequenziellen Cucumber-Szenario vor dessen erstem Step der offene Hook (mit `hookKind`) dieses Szenarios. Wenn es in einem parallelen Lauf keinen Kontext gibt und kein paralleler Test läuft, ist der Besitzer der letzte Test der zuletzt geöffneten Unit, nicht der zuletzt gestartete Test. In allen anderen Fällen entspricht er `getContextTest()`. Das Verhalten von `getContextTest()` und `getContextId()` ändert sich nicht.

### Hooks {#hooks}

Frameworks können diese Felder bei einem Hook senden. Ein Framework, das kein `hookKind` sendet, behält die alten Besitzerregeln des Reporters, die den Titel des Hooks verwenden. Wenn Sie einen Adapter für ein Framework schreiben, senden Sie `hookKind`, um die neuen Regeln zu erhalten.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` oder `'afterStep'`.
- `hook.hookSuiteUid`: die UID der Suite, die einen `beforeAll`- / `afterAll`-Hook deklariert.
- `this.hookOwner(hook)`: der Besitzer eines Hooks (`ReporterUnit | SuiteStats | undefined`). Das ist seine Unit oder `undefined`, wenn der Hook keine Unit hat. Für einen `beforeAll`- / `afterAll`-Hook mit `hookKind` und ohne Kontext ist es die Suite (`hookSuiteUid`, andernfalls `parentOf(hook)`). Wenn dieser Hook ein Hook der Root-Suite ist (zum Beispiel ein Root-`before` in Mocha), ist es ebenfalls `undefined`.
- `isContextlessAllHook(hook)` (ein Export von `@wdio/reporter`): `true` für einen `beforeAll`- / `afterAll`-Hook mit `hookKind` und ohne Kontext. Ein solcher Hook gehört zu seiner Suite, nicht zu einer Unit.
- `this.isFeatureHook(hook)`: `true` für einen Hook eines Cucumber-Features (`BeforeAll` / `AfterAll`): Die Suite des Hooks ist ein `feature`.
- `hook.output`: die Befehle eines `beforeAll`- / `afterAll`-Hooks mit `hookKind` und ohne Kontext, eines Hooks eines parallelen Kontexts, der vor seinem Test läuft, und eines Hooks mit `hookKind` eines sequenziellen Cucumber-Szenarios vor dessen erstem Step (ein `Before`). Das Array existiert nach dem ersten Befehl.
- `suite.isRoot`: `true` nur für die Root-Suite des Reporters (`this.currentSuites[0]`). Sie enthält die Tests und Hooks, die in keiner Suite liegen, zum Beispiel ein Mocha-`it()` oder -`before()` ohne `describe()`. Sie erhält kein `suite:start`. Verwenden Sie dieses Feld, nicht den Titel `(root)`, um sie zu finden.
- `test.file`: der Pfad der Spec-Datei des Tests (bei Cucumber die Feature-Datei), wenn das Framework ihn sendet (Mocha, Jasmine, Cucumber und Vitest tun dies). Bei gruppierten Spec-Dateien hat jeder Mocha-Test außerhalb jedes `describe()` seine eigene Spec-Datei. Ein Jasmine-Test außerhalb jedes `describe()` hat keine Datei.
- `hookStats.state`: Der Basis-Reporter setzt `'failed'`, wenn der Hook fehlgeschlagen ist, oder `'skipped'`, wenn das Framework den Hook übersprungen hat (Mocha `this.skip()`, Cucumber-Hook-Ergebnis `SKIPPED`). Ein erfolgreicher Hook behält `undefined`. Ein Reporter kann `'passed'` in seinen eigenen Stats setzen (`AllureReporter` tut dies). Jeder Reporter hat seine eigenen `HookStats`.

### Browsername {#browser-name}

`runner.capabilities` sind die Capabilities der Session (in einem Multiremote-Lauf eine Zuordnung der Instanznamen zu ihren Capabilities). Um den ausgeführten Browser anzuzeigen, verwenden Sie `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (ein Export von `@wdio/reporter`). Die Funktion gibt einen Namen pro Session zurück, in der Reihenfolge der Multiremote-Instanzen: das Ergebnis von `getBrowserName(caps)` (der Browser, andernfalls die Appium-App), andernfalls den Appium-Gerätenamen. Eine Session ohne diese Angaben hat keinen Eintrag. Wenn Ihr Reporter eine Option für den Browsernamen hat, zeigen Sie diese Option an, wenn der Benutzer sie setzt, andernfalls diese Namen. Um die Capabilities in einen Dateinamen oder Paketnamen einzufügen, verwenden Sie `sanitizeCaps(caps)`: Die Funktion gibt einen Capability-String zurück. Um die Capabilities jeder Session mit dem Namen ihrer Multiremote-Instanz zu erhalten, verwenden Sie `getSessions(runner.capabilities, runner.isMultiRemote)`: Die Funktion gibt `{ name?, capabilities }[]` zurück (`name` ist nur in einem Multiremote-Lauf gesetzt), entpackt `alwaysMatch` und behält eine Multiremote-Instanz ohne Capabilities mit ihrem Namen und leeren Capabilities bei. Um eine mobile Session mit ihrem Gerät und ihrer Plattform anzuzeigen, verwenden Sie `getSessionNames(runner.capabilities, runner.isMultiRemote)`: Die Funktion fügt dem Namen ` on <device> (<platform> <version>)` hinzu, zum Beispiel `MyApp.app on iPhone 17 (iOS 18.2)`, und lässt einen Desktop-Browser unverändert.

`runner.specFileAttempt` ist der Versuch der Spec-Datei bei `specFileRetries`: `0` für den ersten. Ein Reporter, der auf `process` lauscht, sollte das geschützte `this.onProcess(event, handler)` verwenden: Ein Prozess kann pro Job einen Reporter erstellen, zum Beispiel bei Vitest, und der Listener wird entfernt, wenn der Runner des Reporters endet. `@wdio/reporter` exportiert außerdem `knownFramework(name)` (das Framework einer Runner-Konfiguration), `specFilePath(file)` (der Pfad einer Spec-Datei, ohne `file://`) und `relativeSpecFile(file)` (ihr Pfad relativ zum Arbeitsverzeichnis).

:::warning Experimentell

Die Unit-API, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` und `relativeSpecFile` sind experimentell: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` und der Zustand `'skipped'` eines Hooks. Die Namen und die Ergebnisse können sich ändern.

:::

## Warten bis `isSynchronised` {#wait-until-issynchronised}

Wenn Ihr Reporter asynchrone Operationen ausführen muss, um die Daten zu melden (z. B. das Hochladen von Logdateien oder anderen Assets), können Sie die Methode `isSynchronised` in Ihrem benutzerdefinierten Reporter überschreiben, damit der WebdriverIO-Runner wartet, bis Sie alles verarbeitet haben. Ein Beispiel dafür findet sich im [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * isSynchronised-Methode überschreiben
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * Logdateien synchronisieren
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * übertragene Logs aus dem Log-Bucket entfernen
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

Auf diese Weise wartet der Runner, bis alle Log-Informationen hochgeladen sind.

## Reporter auf NPM veröffentlichen {#publish-reporter-on-npm}

Um den Reporter für die WebdriverIO-Community leichter nutzbar und auffindbar zu machen, befolgen Sie bitte diese Empfehlungen:

* Services sollten diese Namenskonvention verwenden: `wdio-*-reporter`
* Verwenden Sie NPM-Schlüsselwörter: `wdio-plugin`, `wdio-reporter`
* Der `main`-Einstiegspunkt sollte eine Instanz des Reporters `export`ieren
* Beispiel-Reporter: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Wenn Sie dem empfohlenen Benennungsmuster folgen, können Services über ihren Namen hinzugefügt werden:

```js
// wdio-custom-reporter hinzufügen
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Veröffentlichten Service zu WDIO CLI und Docs hinzufügen {#add-published-service-to-wdio-cli-and-docs}

Wir schätzen jedes neue Plugin sehr, das anderen helfen könnte, bessere Tests auszuführen! Wenn Sie ein solches Plugin erstellt haben, ziehen Sie bitte in Betracht, es zu unserer CLI und unserer Dokumentation hinzuzufügen, damit es leichter gefunden werden kann.

Bitte erstellen Sie einen Pull Request mit den folgenden Änderungen:

- fügen Sie Ihren Service zur Liste der [unterstützten Reporter](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) im CLI-Modul hinzu
- erweitern Sie die [Reporter-Liste](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json), um Ihre Dokumentation zur offiziellen Webdriver.io-Seite hinzuzufügen