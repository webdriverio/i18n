---
id: emulation
title: Emulation
description: "Emulieren Sie Geolokalisierung, Media Features, User Agent, Netzwerk, Locale, Zeitzone, Bildschirm und Geräte mit dem emulate-Befehl."
---

Mit WebdriverIO können Sie das Verhalten des Browsers mit dem Befehl [`emulate`](/docs/api/browser/emulate) emulieren. Der Befehl steuert das [WebDriver BiDi Emulationsmodul](https://w3c.github.io/webdriver-bidi/#module-emulation) für den aktuellen Top-Level-Browsing-Kontext. Die Überschreibung wird sofort wirksam. Sie müssen die Seite nicht neu laden. `clock` ist die Ausnahme: BiDi hat keinen Clock-Befehl, daher installiert dieser Scope weiterhin Fake-Timer.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

Diese Funktion erfordert WebDriver-Bidi-Unterstützung durch den Browser. Während aktuelle Versionen von Chrome, Edge und Firefox diese Unterstützung bieten, ist dies bei Safari __nicht__ der Fall. Für Updates folgen Sie [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned). Wenn Sie außerdem einen Cloud-Anbieter zum Starten von Browsern verwenden, stellen Sie sicher, dass Ihr Anbieter ebenfalls WebDriver Bidi unterstützt.

Um WebDriver Bidi für Ihren Test zu aktivieren, stellen Sie sicher, dass `webSocketUrl: true` in Ihren Capabilities gesetzt ist.

Ein Browser, der einen Befehl nicht implementiert, lehnt den Aufruf mit seinem eigenen Fehler ab, `unknown command` oder `unsupported operation`. WebdriverIO gibt diesen Fehler zurück. Es erfolgt kein Fallback auf ein Preload-Skript oder auf CDP.

:::

`emulate` gibt eine Funktion zurück, die diesen Scope zurücksetzt. [`browser.restore()`](/docs/api/browser/restore) setzt alle aktiven Scopes zurück oder die Scopes, die Sie angeben.

## Geolokalisierung {#geolocation}

Ändern Sie die Geolokalisierung des Browsers auf einen bestimmten Bereich, z. B.:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

Dies nutzt den Geolokalisierungs-Stack des Browsers, einschließlich `getCurrentPosition` und `watchPosition`. Eine Seite benötigt möglicherweise dennoch die erteilte Geolokalisierungsberechtigung, wie im Beispiel. Optionale Felder sind `accuracy`, `altitude`, `altitudeAccuracy`, `heading` und `speed`.

Damit die Seite beim Auslesen einer Position fehlschlägt:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Farbschema und andere Media Features {#color-scheme-and-other-media-features}

Ändern Sie das Media Feature `prefers-color-scheme`:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

Dies aktualisiert sowohl CSS `@media (prefers-color-scheme)` als auch [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia). Ein Neuladen ist nicht erforderlich.

`media` setzt den Rest der Media-Feature-Map, zum Beispiel reduzierte Bewegung:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` und `media` teilen sich eine Map. Der BiDi-Befehl ersetzt die gesamte Map, daher gewinnt der spätere Aufruf. Das Zurücksetzen eines der beiden Scopes leert die Map.

`forcedColors` ist ein anderer Befehl. Er setzt das Forced-Colors-Theme (`'light'` oder `'dark'`), nicht das Media Feature `forced-colors`. Dieses Media Feature bleibt bei `media` als `forcedColors: 'none' | 'active'`.

## User Agent {#user-agent}

Ändern Sie den User Agent des Browsers über:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

Dies ist die User-Agent-Überschreibung des Browsers. Es handelt sich nicht um eine gepatchte `navigator.userAgent`-Eigenschaft. Browser-Hersteller stellen den User Agent zunehmend als veraltet ein.

## Online-Status {#online-state}

Versetzen Sie den Browsing-Kontext in den Offline-Modus:

```ts
await browser.emulate('onLine', false)
```

`false` sendet `emulation.setNetworkConditions` mit `{ type: 'offline' }`. Fetch, WebSocket und WebTransport schlagen fehl, und [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) folgt entsprechend. `true` sowie das Zurücksetzen des Scopes heben die Bedingung auf. Durchsatz und Latenz verbleiben bei [`throttleNetwork`](/docs/api/browser/throttleNetwork). BiDi-Netzwerkbedingungen unterstützen nur den Offline-Modus.

## Locale, Zeitzone und Touch {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` ist ein BCP-47-Tag. `timezone` ist ein IANA-Name oder ein Offset wie `+02:00`. `touch` entspricht `maxTouchPoints` und muss eine Ganzzahl `>= 1` sein. Das Zurücksetzen von `touch` hebt die Überschreibung auf. Der Wert `0` kann nicht gesetzt werden.

## Bildschirm, Ausrichtung und Layout {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` ist der für das Web sichtbare Bildschirmbereich, nicht der Viewport. `orientation.natural` ist `'portrait'` oder `'landscape'`. `orientation.type` ist `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` oder `'landscape-secondary'`.

`viewportMeta` akzeptiert nur `true`. Der Spezifikationswert ist `true | null`, daher gibt es kein `false`. Das Zurücksetzen hebt es auf. `textLayout` akzeptiert nur `'mobile'`. `scripting` kann nur deaktiviert werden. Die Spezifikation kann Scripting nicht erzwingen. `scrollbar` ist `'classic'` oder `'overlay'`.

## Uhr {#clock}

Sie können die Systemuhr des Browsers mit dem Befehl [`emulate`](/docs/emulation) ändern. Er überschreibt native globale zeitbezogene Funktionen, sodass diese synchron über `clock.tick()` oder das zurückgegebene Clock-Objekt gesteuert werden können. Dies umfasst die Steuerung von:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

Die Uhr startet bei der Unix-Epoche (Zeitstempel 0). Das bedeutet, dass ein neues Date-Objekt in Ihrer Anwendung das Datum 1. Januar 1970 hat, wenn Sie dem `emulate`-Befehl keine weiteren Optionen übergeben.

##### Beispiel {#example}

Beim Aufruf von `browser.emulate('clock', { ... })` werden die globalen Funktionen sofort für die aktuelle Seite sowie für alle folgenden Seiten überschrieben, z. B.:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

Sie können die Systemzeit ändern, indem Sie [`setSystemTime`](/docs/api/clock/setSystemTime) oder [`tick`](/docs/api/clock/tick) aufrufen.

Das `FakeTimerInstallOpts`-Objekt kann folgende Eigenschaften haben:

 ```ts
interface FakeTimerInstallOpts {
    // Installiert Fake-Timer mit der angegebenen Unix-Epoche
    // @default: 0
    now?: number | Date | undefined;

    // Ein Array mit Namen globaler Methoden und APIs, die gefälscht werden sollen. Standardmäßig ersetzt WebdriverIO
    // `nextTick()` und `queueMicrotask()` nicht. Zum Beispiel fälscht
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` nur
    // `setTimeout()` und `nextTick()`
    toFake?: FakeMethod[] | undefined;

    // Die maximale Anzahl von Timern, die beim Aufruf von runAll() ausgeführt werden (Standard: 1000)
    loopLimit?: number | undefined;

    // Weist WebdriverIO an, die simulierte Zeit automatisch basierend auf der Verschiebung der realen Systemzeit
    // zu erhöhen (z. B. wird die simulierte Zeit für jede 20ms-Änderung der realen Systemzeit
    // um 20ms erhöht)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // Nur relevant bei Verwendung mit shouldAdvanceTime: true. Erhöht die simulierte Zeit um
    // advanceTimeDelta ms bei jeder Änderung der realen Systemzeit um advanceTimeDelta ms
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // Weist FakeTimers an, 'native' (d. h. nicht gefälschte) Timer zu löschen, indem an deren
    // jeweilige Handler delegiert wird. Diese werden standardmäßig nicht gelöscht, was zu potenziell
    // unerwartetem Verhalten führen kann, wenn Timer bereits vor der Installation von FakeTimers existierten.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Gerät {#device}

Der `emulate`-Befehl unterstützt auch die Emulation eines bestimmten mobilen oder Desktop-Geräts. Dies sollte keinesfalls für mobiles Testen verwendet werden, da sich Desktop-Browser-Engines von mobilen unterscheiden. Dies sollte nur verwendet werden, wenn Ihre Anwendung ein spezifisches Verhalten für kleinere Viewport-Größen bietet.

Für ein Gerät führt WebdriverIO Folgendes aus:

- setzt den User Agent aus dem Deskriptor
- setzt den Viewport und den Device Scale Factor
- setzt `maxTouchPoints` auf `1`, wenn der Deskriptor Touch unterstützt, und hebt Touch andernfalls auf
- setzt das mobile Text-Layout und das Viewport-Meta-Tag, wenn der Deskriptor mobil ist, und hebt diese andernfalls auf

In Chrome und Edge setzt ein mobiles Gerät das Viewport-Meta-Tag nicht. Mit dieser Überschreibung legt Chromium `position: fixed`-Elemente in einer Box an, die viermal so groß wie der Viewport ist. Wenn Ihre Seite ihr Viewport-Meta-Tag benötigt, zum Beispiel `width=1024`, rufen Sie zusätzlich `browser.emulate('viewportMeta', true)` auf. Fixierte Elemente sind dann wiederum zu groß.

Es wird keine Bildschirmgröße oder Ausrichtung aus dem Gerätenamen abgeleitet. Der Viewport ist nicht `screen.width`. Verwenden Sie dafür die Scopes `screen` und `orientation`.

Die Viewport-Änderung wird an den Top-Level-Kontext gesendet, der beim Aufruf von `emulate` aktuell war. Das Zurücksetzen des Geräts ändert die Größe dieses Kontexts, auch nach einem Wechsel zu einem anderen Fenster.

Wenn der Browser einen dieser Befehle ablehnt, werden der vorherige User Agent, Viewport, Touch, das Text-Layout und das Viewport-Meta wiederhergestellt und der Fehler wird zurückgegeben. Ein benutzerdefinierter User Agent oder eine `setViewport`-Größe wird nicht durch einen Standardwert ersetzt.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// test your application ...

// reset user agent, viewport, touch, text layout and viewport meta
await restore()
```

WebdriverIO pflegt eine feste Liste [aller definierten Geräte](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts).