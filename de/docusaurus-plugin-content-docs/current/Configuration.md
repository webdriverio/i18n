---
id: configuration
title: Konfiguration
description: "Alle Konfigurationsoptionen für WebDriver, WebdriverIO im Standalone-Modus und den WDIO-Testrunner im Überblick, einschließlich aller Testrunner-Hooks."
---

Abhängig vom [Setup-Typ](/docs/setuptypes) (z. B. bei Verwendung der reinen Protokoll-Bindings, WebdriverIO als Standalone-Paket oder des WDIO-Testrunners) steht ein unterschiedlicher Satz von Optionen zur Verfügung, um die Umgebung zu steuern.

## WebDriver-Optionen {#webdriver-options}

Die folgenden Optionen sind definiert, wenn das Protokollpaket [`webdriver`](https://www.npmjs.com/package/webdriver) verwendet wird:

### protocol {#protocol}

<Option type="String" default="http">

Protokoll, das für die Kommunikation mit dem Driver-Server verwendet wird.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Host Ihres Driver-Servers.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Port, auf dem Ihr Driver-Server läuft.

</Option>

### path {#path}

<Option type="String" default="/">

Pfad zum Endpunkt des Driver-Servers.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Query-Parameter, die an den Driver-Server weitergegeben werden.

</Option>

### user {#user}

<Option type="String" default="undefined">

Ihr Benutzername beim Cloud-Dienst (funktioniert nur für Konten bei [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) oder [TestMu AI](https://www.testmuai.com/)). Wenn gesetzt, konfiguriert WebdriverIO die Verbindungsoptionen automatisch für Sie. Wenn Sie keinen Cloud-Anbieter verwenden, kann diese Option zur Authentifizierung bei jedem anderen WebDriver-Backend genutzt werden.

</Option>

### key {#key}

<Option type="String" default="undefined">

Ihr Zugriffsschlüssel oder geheimer Schlüssel beim Cloud-Dienst (funktioniert nur für Konten bei [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) oder [TestMu AI](https://www.testmuai.com/)). Wenn gesetzt, konfiguriert WebdriverIO die Verbindungsoptionen automatisch für Sie. Wenn Sie keinen Cloud-Anbieter verwenden, kann diese Option zur Authentifizierung bei jedem anderen WebDriver-Backend genutzt werden.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Definiert die Capabilities, die Sie in Ihrer WebDriver-Session ausführen möchten. Weitere Details finden Sie im [WebDriver-Protokoll](https://w3c.github.io/webdriver/#capabilities).

Neben den WebDriver-basierten Capabilities können Sie browser- und herstellerspezifische Optionen anwenden, die eine tiefergehende Konfiguration des entfernten Browsers oder Geräts ermöglichen. Diese sind in den jeweiligen Herstellerdokumentationen beschrieben, z. B.:

- `goog:chromeOptions`: für [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: für [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: für [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: für [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: für [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: für [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Ein nützliches Hilfsmittel ist außerdem der [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) von Sauce Labs, mit dem Sie dieses Objekt erstellen können, indem Sie Ihre gewünschten Capabilities per Klick zusammenstellen.

</Option>
**Beispiel:**

```js
{
    browserName: 'chrome', // Optionen: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // Browserversion
    platformName: 'Windows 10' // Betriebssystem-Plattform
}
```

Wenn Sie Web- oder native Tests auf mobilen Geräten ausführen, unterscheidet sich `capabilities` vom WebDriver-Protokoll. Weitere Details finden Sie in der [Appium-Dokumentation](https://appium.io/docs/en/latest/guides/caps/).

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Ausführlichkeitsstufe der Protokollierung.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Verzeichnis, in dem alle Logdateien des Testrunners gespeichert werden (einschließlich Reporter-Logs und `wdio`-Logs). Wenn nicht gesetzt, werden alle Logs nach `stdout` gestreamt. Da die meisten Reporter darauf ausgelegt sind, nach `stdout` zu loggen, wird empfohlen, diese Option nur für bestimmte Reporter zu verwenden, bei denen es sinnvoller ist, den Report in eine Datei zu schreiben (wie zum Beispiel beim `junit`-Reporter).

Im Standalone-Modus erzeugt WebdriverIO ausschließlich das `wdio`-Log.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Timeout für jede WebDriver-Anfrage an einen Driver oder ein Grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Maximale Anzahl der Wiederholungsversuche von Anfragen an den WebDriver-Server. Netzwerkfehler, wiederholbare HTTP-Statuscodes und `unknown error` werden wiederholt. Die meisten wohlgeformten W3C-Fehler, wie `session not created` oder `timeout`, werden nicht wiederholt.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Timeout (in ms), innerhalb dessen ein WebDriver-Bidi-Befehl eine Antwort vom Browser erhalten muss. Erhöhen Sie diesen Wert, wenn Sie Befehle ausführen, z. B. [`execute`](/docs/api/browser/execute), die berechtigterweise länger als der Standardwert benötigen, da WebdriverIO sonst das Warten aufgibt, bevor der Browser fertig ist.

`execute` stoppt außerdem beim `script`-Timeout der Session (standardmäßig 30 Sekunden, siehe [`setTimeout`](/docs/api/browser/setTimeout)). Für einen `script`-Timeout, der länger als `bidiResponseTimeout` ist, erhöhen Sie beide Werte.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Timeout (in ms), innerhalb dessen der Browser die WebDriver-Bidi-Verbindung akzeptieren muss. Danach wird die Session mit WebDriver Classic fortgesetzt, und reine Bidi-Befehle wie [`mock`](/docs/api/browser/mock) schlagen fehl. Erhöhen Sie den Wert, wenn ein Browser, der beim Start ausgelastet ist, z. B. wenn mehrere Browser gleichzeitig auf einem CI-Runner starten, die Verbindung verspätet akzeptiert. Derselbe Timeout begrenzt die Prüfung des WebDriver-Bidi-Servers in einer Appium-Browser-Session: Wenn der Server keine Antwort gibt, wird die Session mit WebDriver Classic fortgesetzt und eine Warnung protokolliert.

Diese Option gilt für Sessions in Node.js. In einem Browser, zum Beispiel mit dem [Browser-Runner](/docs/runner#browser-runner), wartet die Verbindung, bis sie geöffnet wird oder fehlschlägt.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Ermöglicht die Verwendung eines benutzerdefinierten ` http`/`https`/`http2` [Agents](https://www.npmjs.com/package/got#agent) für Anfragen.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Legen Sie benutzerdefinierte `headers` fest, die bei jeder WebDriver-Anfrage mitgesendet werden. Wenn Ihr Selenium Grid eine Basic-Authentifizierung erfordert, empfehlen wir, über diese Option einen `Authorization`-Header zu übergeben, um Ihre WebDriver-Anfragen zu authentifizieren, z. B.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Benutzername und Passwort aus Umgebungsvariablen lesen
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Benutzername und Passwort mit einem Doppelpunkt als Trennzeichen kombinieren
const credentials = `${username}:${password}`;
// Zugangsdaten mit Base64 kodieren
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Funktion, die [HTTP-Request-Optionen](https://github.com/sindresorhus/got#options) abfängt, bevor eine WebDriver-Anfrage gesendet wird

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Funktion, die HTTP-Response-Objekte abfängt, nachdem eine WebDriver-Antwort eingegangen ist. Der Funktion wird das ursprüngliche Response-Objekt als erstes und die zugehörigen `RequestOptions` als zweites Argument übergeben.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Gibt an, ob kein gültiges SSL-Zertifikat erforderlich ist.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Gibt an, ob das [Appium-Feature für direkte Verbindungen](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) aktiviert werden soll.
Es hat keine Wirkung, wenn die Antwort bei aktiviertem Flag nicht die passenden Schlüssel enthält.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Der Pfad zum Stammverzeichnis des Caches. In diesem Verzeichnis werden alle Driver gespeichert, die beim Versuch, eine Session zu starten, heruntergeladen werden.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Für eine sicherere Protokollierung können mit `maskingPatterns` gesetzte reguläre Ausdrücke sensible Informationen im Log unkenntlich machen.
 - Das String-Format ist ein regulärer Ausdruck mit oder ohne Flags (z. B. `/.../i`), mehrere reguläre Ausdrücke werden durch Kommas getrennt.
 - Weitere Details zu Masking-Patterns finden Sie im [Abschnitt „Masking Patterns“ in der README des WDIO Loggers](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Beispiel:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Die folgenden Optionen (einschließlich der oben aufgeführten) können mit WebdriverIO im Standalone-Modus verwendet werden:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Definieren Sie das Protokoll, das Sie für Ihre Browser-Automatisierung verwenden möchten. Derzeit wird nur [`webdriver`](https://www.npmjs.com/package/webdriver) unterstützt, da dies die wichtigste Browser-Automatisierungstechnologie ist, die WebdriverIO verwendet.

Wenn Sie den Browser mit einer anderen Automatisierungstechnologie steuern möchten, setzen Sie diese Eigenschaft auf einen Pfad, der zu einem Modul aufgelöst wird, das die folgende Schnittstelle implementiert:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Startet eine Automatisierungs-Session und gibt eine WebdriverIO-[Monade](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)
     * mit den entsprechenden Automatisierungsbefehlen zurück. Siehe das Paket [webdriver](https://www.npmjs.com/package/webdriver)
     * als Referenzimplementierung
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIO-Optionen
     * @param {Function} hook, mit dem der Client geändert werden kann, bevor er von der Funktion zurückgegeben wird
     * @param {PropertyDescriptorMap} userPrototype ermöglicht es dem Benutzer, eigene Protokollbefehle hinzuzufügen
     * @param {Function} customCommandWrapper ermöglicht es, die Befehlsausführung zu ändern
     * @returns eine mit WebdriverIO kompatible Client-Instanz
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * ermöglicht es dem Benutzer, sich mit bestehenden Sessions zu verbinden
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Ändert die Session-ID der Instanz und die Browser-Capabilities für die neue Session
     * direkt im übergebenen Browser-Objekt
     *
     * @optional
     * @param   {object} instance  das Objekt, das wir von einer neuen Browser-Session erhalten.
     * @returns {string}           die neue Session-ID des Browsers
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Verkürzen Sie Aufrufe des `url`-Befehls, indem Sie eine Basis-URL festlegen.
- Wenn Ihr `url`-Parameter mit `/` beginnt, wird `baseUrl` vorangestellt (mit Ausnahme des Pfads der `baseUrl`, falls vorhanden).
- Wenn Ihr `url`-Parameter weder mit einem Schema noch mit `/` beginnt (wie `some/path`), wird die vollständige `baseUrl` direkt vorangestellt.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Standard-Timeout für alle `waitFor*`-Befehle. (Beachten Sie das kleingeschriebene `f` im Optionsnamen.) Dieser Timeout betrifft __ausschließlich__ Befehle, die mit `waitFor*` beginnen, sowie deren Standard-Wartezeit.

Wie Sie den Timeout für einen _Test_ erhöhen, entnehmen Sie bitte der Dokumentation des jeweiligen Frameworks.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Standardintervall, in dem alle `waitFor*`-Befehle prüfen, ob sich ein erwarteter Zustand (z. B. Sichtbarkeit) geändert hat.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Bewirkt, dass der Befehl [`$`](/docs/api/browser/$) einen `StrictSelectorError` auslöst, wenn der angegebene Selektor zu mehr als einem Element aufgelöst wird, anstatt stillschweigend den ersten Treffer zu verwenden. `$$` ist davon nicht betroffen.

Sie können dies für eine einzelne Abfrage deaktivieren, indem Sie `{ strict: false }` als zweites Argument übergeben, z. B. `$('button', { strict: false })`.

Details finden Sie im Leitfaden zu [Selektoren](/docs/selectors#strict-mode).

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Maximale Größe des Response-Bodys (in Bytes), der bei Verwendung des Befehls [`mock`](/docs/api/browser/mock) zurückgegeben werden kann. Verwenden Sie `0`, um das Sammeln der Daten des ausgespähten Payloads zu deaktivieren.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Wenn Sie auf Sauce Labs ausführen, können Sie Tests in verschiedenen Rechenzentren laufen lassen.
Verwenden Sie die kurzen Regionskürzel `us` (Standard, entspricht `us-west-1`) oder `eu` (entspricht `eu-central-1`) oder direkt die vollständigen Regionsnamen.

__Hinweis:__ Dies hat nur eine Wirkung, wenn Sie die Optionen `user` und `key` angeben, die mit Ihrem Sauce-Labs-Konto verknüpft sind.

</Option>
*(nur für VMs und/oder Emulatoren/Simulatoren, außer `us-east-4` und `asia-south-2`, die ausschließlich echte Geräte bereitstellen)*

## Testrunner-Optionen {#testrunner-options}

Die folgenden Optionen (einschließlich der oben aufgeführten) sind nur für die Ausführung von WebdriverIO mit dem WDIO-Testrunner definiert:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Definieren Sie Specs für die Testausführung. Sie können entweder ein Glob-Muster angeben, um mehrere Dateien auf einmal zu erfassen, oder einen Glob bzw. eine Reihe von Pfaden in ein Array einschließen, um sie in einem einzigen Worker-Prozess auszuführen. Alle Pfade werden relativ zum Pfad der Konfigurationsdatei interpretiert.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Schließt Specs von der Testausführung aus. Alle Pfade werden relativ zum Pfad der Konfigurationsdatei interpretiert.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Ein Objekt, das verschiedene Suites beschreibt, die Sie dann mit der Option `--suite` in der `wdio`-CLI angeben können.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Entspricht dem oben beschriebenen Abschnitt `capabilities`, mit der zusätzlichen Möglichkeit, entweder ein [Multiremote](/docs/multiremote)-Objekt oder mehrere WebDriver-Sessions in einem Array zur parallelen Ausführung anzugeben.

Sie können dieselben hersteller- und browserspezifischen Capabilities anwenden, wie [oben](/docs/configuration#capabilities) definiert.

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Maximale Gesamtzahl parallel laufender Worker.

__Hinweis:__ Der Wert kann bis zu `100` betragen, wenn die Tests bei externen Anbietern wie auf den Maschinen von Sauce Labs ausgeführt werden. Dort werden die Tests nicht auf einer einzelnen Maschine, sondern auf mehreren VMs ausgeführt. Wenn die Tests auf einem lokalen Entwicklungsrechner ausgeführt werden sollen, verwenden Sie einen vernünftigeren Wert wie `3`, `4` oder `5`. Im Wesentlichen ist dies die Anzahl der Browser, die gleichzeitig gestartet werden und Ihre Tests zur selben Zeit ausführen. Sie hängt also davon ab, wie viel RAM Ihr Rechner hat und wie viele andere Anwendungen darauf laufen.

Sie können `maxInstances` auch innerhalb Ihrer Capability-Objekte über die Capability `wdio:maxInstances` festlegen. Dadurch wird die Anzahl paralleler Sessions für diese bestimmte Capability begrenzt.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Maximale Gesamtzahl parallel laufender Worker pro Capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Fügt die globalen Variablen von WebdriverIO (z. B. `browser`, `$` und `$$`) in die globale Umgebung ein.
Wenn Sie den Wert auf `false` setzen, sollten Sie aus `@wdio/globals` importieren, z. B.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Hinweis: WebdriverIO übernimmt nicht das Einfügen von globalen Variablen, die spezifisch für ein Test-Framework sind.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Wenn Ihr Testlauf nach einer bestimmten Anzahl von fehlgeschlagenen Tests abbrechen soll, verwenden Sie `bail`.
(Der Standardwert ist `0`, wodurch in jedem Fall alle Tests ausgeführt werden.) **Hinweis:** Ein Test umfasst in diesem Kontext alle Tests innerhalb einer einzelnen Spec-Datei (bei Verwendung von Mocha oder Jasmine) bzw. alle Steps innerhalb einer Feature-Datei (bei Verwendung von Cucumber). Wenn Sie das Abbruchverhalten innerhalb der Tests einer einzelnen Testdatei steuern möchten, werfen Sie einen Blick auf die verfügbaren [Framework](frameworks)-Optionen.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Maximale Zeit in Millisekunden, die der Testlauf dauern darf. Die Zeit wird ab dem Moment gezählt, in dem die erste Spec-Datei startet, sodass `onPrepare` und das Einrichten des Drivers nicht mitgezählt werden.

Wenn die Zeit abgelaufen ist, startet WebdriverIO keine weiteren Spec-Dateien, beendet die WebDriver-Sessions der laufenden, stoppt deren Worker, führt die `onComplete`-Hooks aus und beendet sich mit dem Code `1`. Gestoppte Spec-Dateien werden als fehlgeschlagen gemeldet und nicht wiederholt. Setzen Sie den Wert einige Minuten unter den Timeout Ihres CI-Jobs, damit Reporter, die ihren Report in `onComplete` erzeugen, z. B. der Allure-Reporter, ihn noch schreiben können, bevor der CI-Job beendet wird. Im Watch-Modus wird die Option ignoriert.

Ein gestoppter Worker erhält 5 Sekunden, um seine Hooks und Reporter abzuschließen. Eine Spec-Datei, die auf den Browser wartet, schlägt bei ihrem nächsten Befehl fehl und meldet diesen Fehler. Eine Spec-Datei, die nicht auf den Browser wartet, z. B. während eines langen `browser.pause()`, wird wie mit `Ctrl+C` unterbrochen, und ihre Reporter haben möglicherweise keinen Report für sie geschrieben. Das Stoppen des Laufs kann bis zu 15 Sekunden dauern, planen Sie also auch dafür Zeit ein.

Bei einem Framework, das die Spec-Dateien selbst ausführt, z. B. `vitest`, bricht WebdriverIO den Lauf des Frameworks ab, wenn die Zeit abgelaufen ist. Tests, die nicht abgeschlossen wurden, werden nicht als fehlgeschlagen gemeldet, aber der Lauf endet trotzdem mit dem Code `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // der CI-Job wird nach 60 Minuten beendet, 5 Minuten für das Reporting freilassen
    globalTimeout: 55 * 60 * 1000,
}
```

Sie können die Option auch über die Kommandozeile übergeben: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Die Anzahl der Wiederholungen einer gesamten Spec-Datei, wenn diese als Ganzes fehlschlägt.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Verzögerung in Sekunden zwischen den Wiederholungsversuchen einer Spec-Datei

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Gibt an, ob wiederholte Spec-Dateien sofort wiederholt oder an das Ende der Warteschlange verschoben werden sollen.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Wählen Sie die Ansicht der Log-Ausgabe.

Bei `false` werden Logs aus verschiedenen Testdateien in Echtzeit ausgegeben. Bitte beachten Sie, dass sich dadurch bei paralleler Ausführung die Log-Ausgaben verschiedener Dateien vermischen können.

Bei `true` werden die Log-Ausgaben nach Test-Spec gruppiert und erst ausgegeben, wenn die Test-Spec abgeschlossen ist.

Standardmäßig ist der Wert `false`, sodass Logs in Echtzeit ausgegeben werden.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Steuert, ob WebdriverIO am Ende jedes Tests automatisch alle Soft-Assertions auswertet. Bei `true` werden alle gesammelten Soft-Assertions automatisch geprüft und lassen den Test fehlschlagen, falls eine Assertion fehlgeschlagen ist. Bei `false` müssen Sie `expect.assertSoftFailures()` aufrufen, um Soft-Assertions zu prüfen.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Services übernehmen eine bestimmte Aufgabe, um die Sie sich nicht kümmern möchten. Sie erweitern Ihr Test-Setup nahezu ohne Aufwand.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Selector-Provider, die `wdio session` verwendet, um Element-Selektoren zu erstellen. Der Testrunner liest diese Option nicht. Kandidaten der Provider werden vor den eingebauten eingestuft. Ein Eintrag ist eines der Folgenden:

- ein Dateipfad, relativ zur Konfigurationsdatei, z. B. `'./selectors/e2e.mjs'`;
- ein Paketname, der `<package>/selector-provider` lädt, oder den Default-Export des Pakets, wenn es keinen solchen Export hat. Ein einfacher Name wie `'e2e-tools'` versucht zuerst `@wdio/e2e-tools-service/selector-provider` und `wdio-e2e-tools-service/selector-provider`;
- ein `[path, options]`-Tupel, z. B. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Ein Default-Export, der eine Funktion ist, wird mit den Optionen aufgerufen und gibt einen Provider oder ein Array von Providern zurück;
- ein Inline-Provider-Objekt, `{ name, attributes?, candidates?, locator? }`.

[`services`](#services) werden ebenfalls auf einen `<package>/selector-provider`-Export geprüft und übersprungen, wenn sie keinen haben.

`candidates` und `locator` laufen in der Seite, daher müssen sie in sich abgeschlossen sein: keine Closures über äußere Variablen und keine Imports. Generator-Methoden und Methoden mit berechneten Namen werden beim Öffnen der Session abgelehnt. Eine `candidates`-Funktion kann ein Promise zurückgeben; eines, das länger als 2 Sekunden dauert, liefert keine Kandidaten.

Ein `name:arg`-Selektor wird über den `locator` des Providers mittels `custom$` aufgelöst, daher akzeptiert nur ein Provider mit `locator` diese Form. Jeder andere Selektor, den eine `candidates`-Funktion zurückgibt, muss CSS sein, das genau ein Element trifft; die Seite prüft dies mit `querySelectorAll`, sodass WebdriverIO-Selektoren wie `aria/Save` oder XPath verworfen werden. Geben Sie diese stattdessen über `name:arg` und einen `locator` zurück. Provider-Namen müssen über `snapshots`, `services` und `--selector-provider` hinweg eindeutig sein.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Legt das Test-Framework fest, das vom WDIO-Testrunner verwendet wird.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Spezifische Framework-bezogene Optionen. Welche Optionen verfügbar sind, entnehmen Sie der Dokumentation des jeweiligen Framework-Adapters. Mehr dazu unter [Frameworks](frameworks). Bei Vitest lautet der Schlüssel [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Liste von Cucumber-Features mit Zeilennummern (bei [Verwendung des Cucumber-Frameworks](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Liste der zu verwendenden Reporter. Ein Reporter kann entweder ein String sein oder ein Array der Form
`['reporterName', { /* reporter options */}]`, wobei das erste Element ein String mit dem Reporternamen und das zweite Element ein Objekt mit Reporter-Optionen ist.

</Option>
Beispiel:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Bestimmt, in welchem Intervall Reporter prüfen sollen, ob sie synchronisiert sind, wenn sie ihre Logs asynchron melden (z. B. wenn Logs an einen Drittanbieter gestreamt werden).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Bestimmt die maximale Zeit, die Reporter haben, um das Hochladen all ihrer Logs abzuschließen, bevor der Testrunner einen Fehler auslöst.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Node-Argumente, die beim Starten von Kindprozessen angegeben werden.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Aktiviert CPU-Profiling für den Worker-Prozess. Das Profil wird automatisch erzeugt, wenn der Worker-Prozess beendet wird.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Aktiviert Heap-Profiling für den Worker-Prozess. Der Snapshot wird automatisch erzeugt, wenn der Worker-Prozess beendet wird (verwendet den Sampling-Heap-Profiler).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Verzeichnis, in dem die CPU-Profile (`.cpuprofile`) und Heap-Profile (`.heapprofile`) gespeichert werden.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Eine Liste von String-Mustern mit Glob-Unterstützung, die den Testrunner anweisen, bei Ausführung mit dem Flag `--watch` zusätzlich weitere Dateien zu beobachten, z. B. Anwendungsdateien. Standardmäßig beobachtet der Testrunner bereits alle Spec-Dateien.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Diese Option steuert, wie Assertions mit fehlenden oder geänderten Snapshots umgehen, einschließlich Inline-Snapshots.

- `'new'` fügt fehlende Snapshots hinzu. Eine Abweichung von einem bestehenden Snapshot lässt die Assertion fehlschlagen.
- `'all'` fügt fehlende Snapshots hinzu und aktualisiert Abweichungen.
- `'none'` lässt Snapshots unverändert. Ein fehlender oder abweichender Snapshot lässt die Assertion fehlschlagen.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Um Snapshots gezielt zu aktualisieren, führen Sie `wdio run wdio.conf.ts --updateSnapshots all` (oder `-s all`) aus. Wird `-s` ohne Wert übergeben, wird `'all'` gewählt.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Überschreibt den Standardpfad für Snapshots. Zum Beispiel, um Snapshots neben den Testdateien zu speichern.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO verwendet `tsx`, um TypeScript-Dateien zu kompilieren. Ihre TSConfig wird automatisch im aktuellen Arbeitsverzeichnis erkannt, Sie können hier jedoch einen benutzerdefinierten Pfad angeben oder die Umgebungsvariable TSX_TSCONFIG_PATH setzen.

Siehe die `tsx`-Dokumentation: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Startet unter Linux ein virtuelles Display für den Lauf, wenn weder `DISPLAY` noch `WAYLAND_DISPLAY` gesetzt ist. Setzen Sie den Wert auf `false`, wenn Sie headless oder ausschließlich auf einem Cloud-Dienst oder Remote-Grid ausführen. Die Option steuert nur, ob ein Display-Server gestartet wird: Ist nur `WAYLAND_DISPLAY` gesetzt, setzt der Testrunner für den Lauf dennoch `XDG_SESSION_TYPE`, `GDK_BACKEND` und `ELECTRON_OZONE_PLATFORM_HINT` auf `wayland`. Siehe [Headless & Display-Server](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Welcher Display-Server gestartet werden soll. `auto` versucht Weston und greift auf Xvfb zurück, wenn Weston fehlt oder nicht startet. `wayland` und `xvfb` versuchen nur den jeweiligen Server.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Installiert einen fehlenden Display-Server mit dem Paketmanager des Systems, wenn kein installierter Server startet.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Wie die eingebaute Installation ausgeführt wird: `root` installiert nur, wenn als root ausgeführt wird; `sudo` verwendet nicht-interaktives `sudo -n`, wenn nicht als root ausgeführt wird, oder installiert ohne, wenn `sudo` nicht installiert ist.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Ein Befehl, der anstelle der eingebauten Installation ausgeführt wird, unverändert und ohne `sudo`. Er wird nur mit `displayServerAutoInstall: true` ausgeführt. Ein String wird in einer Shell ausgeführt, ein Array ohne Shell. Mit `auto` wird er zuerst für Weston ausgeführt und erneut für Xvfb nur dann, wenn Weston weiterhin nicht verfügbar ist oder nicht startet und Xvfb noch fehlt. Setzen Sie `displayServer` auf den Server, den der Befehl installiert, um den Versuch für den anderen Server zu überspringen.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Bildschirmbreite des virtuellen Displays in Pixeln.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Bildschirmhöhe des virtuellen Displays in Pixeln.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Farbtiefe des virtuellen Displays. Nur Xvfb.

</Option>

## Hooks {#hooks}

Der WDIO-Testrunner ermöglicht es Ihnen, Hooks festzulegen, die zu bestimmten Zeitpunkten des Test-Lebenszyklus ausgelöst werden. Dies ermöglicht benutzerdefinierte Aktionen (z. B. einen Screenshot aufnehmen, wenn ein Test fehlschlägt).

Jeder Hook erhält als Parameter spezifische Informationen über den Lebenszyklus (z. B. Informationen über die Test-Suite oder den Test). Mehr über alle Hook-Eigenschaften erfahren Sie in [unserer Beispielkonfiguration](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Hinweis:** Einige Hooks (`onPrepare`, `onWorkerStart`, `onWorkerEnd` und `onComplete`) werden in einem anderen Prozess ausgeführt und können daher keine globalen Daten mit den anderen Hooks teilen, die im Worker-Prozess laufen.

**Fehler, die kein Test meldet:** Bei Jasmine und Cucumber lässt ein Promise, das abgelehnt wird, während kein Test oder Step läuft, bevor der Worker endet (zum Beispiel ein Befehl ohne `await` im letzten `afterEach`-Hook oder im `after`-Hook), den Lauf fehlschlagen, und der Worker protokolliert es als `Unhandled promise rejection that no test reports`. Der Worker läuft weiter, sodass die Reporter ihre Reports trotzdem schreiben. Wenn ein Hook auf dieses Promise wartet, endet der Worker 60 Sekunden nach seiner letzten Aktivität, ebenfalls mit seinen Reports. Ein Fehler, der ausgelöst wird, während kein Test oder Step läuft (zum Beispiel in einem Timer), nachdem die Tests gestartet wurden, beendet den Worker sofort, mit seinen Reports. Wenn der Worker auf diese Weise endet, werden die Hooks, die noch nicht gelaufen sind (zum Beispiel `after` oder `afterSession`), nicht ausgeführt. Bevor die Tests starten (in den Hooks `beforeSession` und `before` oder während die Session startet), beendet ein ausgelöster Fehler den Worker sofort ohne Reports, da noch kein Test gelaufen ist, und ein abgelehntes Promise folgt den oben genannten Regeln. Während die Mocha-Tests laufen, behandelt Mocha diese Fehler selbst: Es ignoriert eine unbehandelte Ablehnung, und ein nach dem Lauf ausgelöster Fehler beendet den Worker. Der Browser-Runner (`runner: 'browser'`) verwendet diese Regeln nicht.

### onPrepare {#onprepare}

Wird einmal ausgeführt, bevor alle Worker gestartet werden.

Parameter:

- `config` (`object`): WebdriverIO-Konfigurationsobjekt
- `param` (`object[]`): Liste der Capability-Details

### onWorkerStart {#onworkerstart}

Wird ausgeführt, bevor ein Worker-Prozess erzeugt wird, und kann verwendet werden, um einen bestimmten Service für diesen Worker zu initialisieren sowie Laufzeitumgebungen asynchron zu ändern.

Parameter:

- `cid` (`string`): Capability-ID (z. B. 0-0)
- `caps` (`object`): enthält die Capabilities für die Session, die im Worker erzeugt wird
- `specs` (`string[]`): Specs, die im Worker-Prozess ausgeführt werden
- `args` (`object`): Objekt, das mit der Hauptkonfiguration zusammengeführt wird, sobald der Worker initialisiert ist
- `execArgv` (`string[]`): Liste von String-Argumenten, die an den Worker-Prozess übergeben werden

### onWorkerEnd {#onworkerend}

Wird unmittelbar nach dem Beenden eines Worker-Prozesses ausgeführt.

Parameter:

- `cid` (`string`): Capability-ID (z. B. 0-0)
- `exitCode` (`number`): 0 - Erfolg, 1 - Fehlschlag. Ein Worker, der durch ein Signal beendet wurde, meldet stattdessen `128` + die Signalnummer, z. B. `139` für ein `SIGSEGV`
- `specs` (`string[]`): Specs, die im Worker-Prozess ausgeführt werden
- `retries` (`number`): Anzahl der verwendeten Wiederholungen auf Spec-Ebene, wie in [_„Wiederholungen pro Spec-Datei hinzufügen“_](./Retry.md#add-retries-on-a-per-specfile-basis) definiert
- `signal` (`string`): Signal, das den Worker beendet hat, z. B. `SIGSEGV`, oder `null`, wenn er sich selbst beendet hat

### beforeSession {#beforesession}

Wird unmittelbar vor der Initialisierung der WebDriver-Session und des Test-Frameworks ausgeführt. Ermöglicht es, Konfigurationen abhängig von der Capability oder Spec zu ändern.

Parameter:

- `config` (`object`): WebdriverIO-Konfigurationsobjekt
- `caps` (`object`): enthält die Capabilities für die Session, die im Worker erzeugt wird
- `specs` (`string[]`): Specs, die im Worker-Prozess ausgeführt werden

### before {#before}

Wird ausgeführt, bevor die Testausführung beginnt. Zu diesem Zeitpunkt haben Sie Zugriff auf alle globalen Variablen wie `browser`. Dies ist der perfekte Ort, um benutzerdefinierte Befehle zu definieren.

Parameter:

- `caps` (`object`): enthält die Capabilities für die Session, die im Worker erzeugt wird
- `specs` (`string[]`): Specs, die im Worker-Prozess ausgeführt werden
- `browser` (`object`): Instanz der erstellten Browser-/Geräte-Session

### beforeSuite {#beforesuite}

Hook, der ausgeführt wird, bevor die Suite startet (nur in Mocha/Jasmine)

Parameter:

- `suite` (`object`): Suite-Details

### beforeHook {#beforehook}

Hook, der *vor* dem Start eines Hooks innerhalb der Suite ausgeführt wird (z. B. vor dem Aufruf von beforeEach in Mocha)

Parameter:

- `test` (`object`): Test-Details
- `context` (`object`): Testkontext (entspricht dem World-Objekt in Cucumber)

### afterHook {#afterhook}

Hook, der *nach* dem Ende eines Hooks innerhalb der Suite ausgeführt wird (z. B. nach dem Aufruf von afterEach in Mocha)

Parameter:

- `test` (`object`): Test-Details
- `context` (`object`): Testkontext (entspricht dem World-Objekt in Cucumber)
- `result` (`object`): Hook-Ergebnis (enthält die Eigenschaften `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Funktion, die vor einem Test ausgeführt wird (nur in Mocha, Jasmine und Vitest).

Parameter:

- `test` (`object`): Test-Details
- `context` (`object`): Scope-Objekt, mit dem der Test ausgeführt wurde

In Mocha und Jasmine lässt das Auslösen eines [`SevereServiceError`](./CustomServices.md#service-error-handling) in diesem Hook den Test fehlschlagen: Sein Rumpf wird nicht ausgeführt, während `afterTest` dennoch mit dem Fehler aufgerufen wird.

### beforeCommand {#beforecommand}

Wird ausgeführt, bevor ein WebdriverIO-Befehl ausgeführt wird. Bei einem Element-Befehl wird er ausgeführt, bevor WebdriverIO auf das Element wartet (siehe [Auto-Waiting](./AutoWait.md)).

Parameter:

- `commandName` (`string`): Befehlsname
- `args` (`*`): Argumente, die der Befehl erhalten würde

### afterCommand {#aftercommand}

Wird ausgeführt, nachdem ein WebdriverIO-Befehl ausgeführt wurde. Bei einem Element-Befehl wird er nach dem Warten auf das Element ausgeführt. Wenn WebdriverIO einen Element-Befehl wiederholt (zum Beispiel nach einem veralteten Element), erhält der Hook das Ergebnis oder den Fehler des letzten Versuchs.

Parameter:

- `commandName` (`string`): Befehlsname
- `args` (`*`): Argumente, die der Befehl erhalten würde
- `result` (`*`): Ergebnis des Befehls
- `error` (`Error`): Fehlerobjekt, falls vorhanden

### afterTest {#aftertest}

Funktion, die nach dem Ende eines Tests ausgeführt wird (in Mocha, Jasmine und Vitest). Sie wird auch ausgeführt, nachdem ein Test in einen Timeout gelaufen ist. Bei Mocha startet der nächste Test, nachdem dieser Hook beendet ist (Mocha wartet darauf bis zu einem weiteren Timeout des Tests, siehe [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Parameter:

- `test` (`object`): Test-Details
- `context` (`object`): Scope-Objekt, mit dem der Test ausgeführt wurde
- `result.error` (`Error`): Fehlerobjekt, falls der Test fehlschlägt, andernfalls `undefined`
- `result.result` (`Any`): Rückgabeobjekt der Testfunktion
- `result.duration` (`Number`): Dauer des Tests
- `result.passed` (`Boolean`): true, wenn der Test bestanden wurde, andernfalls false
- `result.retries` (`Object`): Informationen über Wiederholungen einzelner Tests, wie für [Mocha und Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) sowie [Cucumber](./Retry.md#rerunning-in-cucumber) definiert, z. B. `{ attempts: 0, limit: 0 }`, siehe
- `result` (`object`): Hook-Ergebnis (enthält die Eigenschaften `error`, `result`, `duration`, `passed`, `retries`)

In Mocha und Jasmine lässt das Auslösen eines [`SevereServiceError`](./CustomServices.md#service-error-handling) in diesem Hook einen bestandenen Test fehlschlagen, z. B. wenn der Browser während des Tests Fehler protokolliert hat. Ein bereits fehlgeschlagener Test behält seinen eigenen Fehler, und ein übersprungener Test bleibt übersprungen. Alle `afterTest`-Hooks werden aufgerufen, bevor der Test als fehlgeschlagen markiert wird, sodass sie `result.passed` weiterhin als `true` erhalten.

### afterSuite {#aftersuite}

Hook, der ausgeführt wird, nachdem die Suite beendet ist (nur in Mocha/Jasmine)

Parameter:

- `suite` (`object`): Suite-Details

### after {#after}

Wird ausgeführt, nachdem alle Tests abgeschlossen sind. Sie haben weiterhin Zugriff auf alle globalen Variablen aus dem Test.

Parameter:

- `result` (`number`): 0 - Test bestanden, 1 - Test fehlgeschlagen
- `caps` (`object`): enthält die Capabilities für die Session, die im Worker erzeugt wird
- `specs` (`string[]`): Specs, die im Worker-Prozess ausgeführt werden

### afterSession {#aftersession}

Wird unmittelbar nach dem Beenden der WebDriver-Session ausgeführt.

Parameter:

- `config` (`object`): WebdriverIO-Konfigurationsobjekt
- `caps` (`object`): enthält die Capabilities für die Session, die im Worker erzeugt wird
- `specs` (`string[]`): Specs, die im Worker-Prozess ausgeführt werden

### onComplete {#oncomplete}

Wird ausgeführt, nachdem alle Worker heruntergefahren wurden und der Prozess im Begriff ist, sich zu beenden. Ein im onComplete-Hook ausgelöster Fehler führt dazu, dass der Testlauf fehlschlägt.

Parameter:

- `exitCode` (`number`): 0 - Erfolg, 1 - Fehlschlag
- `config` (`object`): WebdriverIO-Konfigurationsobjekt
- `caps` (`object`): enthält die Capabilities für die Session, die im Worker erzeugt wird
- `result` (`object`): Ergebnisobjekt mit den Testergebnissen

### onReload {#onreload}

Wird ausgeführt, wenn ein Neuladen erfolgt.

Parameter:

- `oldSessionId` (`string`): Session-ID der alten Session
- `newSessionId` (`string`): Session-ID der neuen Session

### beforeFeature {#beforefeature}

Wird vor einem Cucumber-Feature ausgeführt.

Parameter:

- `uri` (`string`): Pfad zur Feature-Datei
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber-Feature-Objekt

### afterFeature {#afterfeature}

Wird nach einem Cucumber-Feature ausgeführt.

Parameter:

- `uri` (`string`): Pfad zur Feature-Datei
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber-Feature-Objekt

### beforeScenario {#beforescenario}

Wird vor einem Cucumber-Szenario ausgeführt.

Parameter:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): World-Objekt mit Informationen zu Pickle und Test-Step
- `context` (`object`): Cucumber-World-Objekt

### afterScenario {#afterscenario}

Wird nach einem Cucumber-Szenario ausgeführt.

Parameter:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): World-Objekt mit Informationen zu Pickle und Test-Step
- `result` (`object`): Ergebnisobjekt mit den Szenario-Ergebnissen
- `result.passed` (`boolean`): true, wenn das Szenario bestanden wurde
- `result.error` (`string`): Fehler-Stack, falls das Szenario fehlgeschlagen ist
- `result.duration` (`number`): Dauer des Szenarios in Millisekunden
- `context` (`object`): Cucumber-World-Objekt

### beforeStep {#beforestep}

Wird vor einem Cucumber-Step ausgeführt.

Parameter:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber-Step-Objekt
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber-Szenario-Objekt
- `context` (`object`): Cucumber-World-Objekt

### afterStep {#afterstep}

Wird nach einem Cucumber-Step ausgeführt.

Parameter:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber-Step-Objekt
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber-Szenario-Objekt
- `result`: (`object`): Ergebnisobjekt mit den Step-Ergebnissen
- `result.passed` (`boolean`): true, wenn das Szenario bestanden wurde
- `result.error` (`string`): Fehler-Stack, falls das Szenario fehlgeschlagen ist
- `result.duration` (`number`): Dauer des Szenarios in Millisekunden
- `context` (`object`): Cucumber-World-Objekt

### beforeAssertion {#beforeassertion}

Hook, der ausgeführt wird, bevor eine WebdriverIO-Assertion erfolgt.

Parameter:

- `params`: Informationen zur Assertion
- `params.matcherName` (`string`): Name des Matchers, den der Test aufgerufen hat (z. B. `toHaveTitle`). Bei einem Alias ist es der Name des Alias (z. B. `toBeExisting`, nicht `toExist`).
- `params.expectedValue`: Wert, der an den Matcher übergeben wird
- `params.options`: Optionen der Assertion

### afterAssertion {#afterassertion}

Hook, der ausgeführt wird, nachdem eine WebdriverIO-Assertion erfolgt ist.

Parameter:

- `params`: Informationen zur Assertion
- `params.matcherName` (`string`): Name des Matchers, den der Test aufgerufen hat (z. B. `toHaveTitle`). Bei einem Alias ist es der Name des Alias (z. B. `toBeExisting`, nicht `toExist`).
- `params.expectedValue`: Wert, der an den Matcher übergeben wird
- `params.options`: Optionen der Assertion
- `params.result` (`object`): Ergebnis des Matchers, mit `pass` (`boolean`) und `message()`. `pass` ist `true`, wenn der Wert dem erwarteten Wert entspricht, auch bei `.not`: Mit `.not` ist die Assertion erfolgreich, wenn `pass` `false` ist.