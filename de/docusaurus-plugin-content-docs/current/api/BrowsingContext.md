---
id: browsingContext
title: Das BrowsingContext-Objekt
description: Halte einen Tab, ein Fenster oder einen Frame als Objekt und führe Befehle direkt darin aus, ohne die Session dorthin zu wechseln.
---

Ein Browsing Context ist ein Tab, ein Fenster oder ein Frame, den du als Objekt hältst. Befehle, die du darauf aufrufst, laufen in diesem Tab oder Frame, während die Session und alle anderen Kontexte bleiben, wo sie sind. Seit v10 arbeitet WebdriverIO auf diese Weise mit Tabs, Fenstern und Frames in einer WebDriver-BiDi-Session und ersetzt dort `switchWindow()` und `switchFrame()`.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## Einen Browsing Context erhalten {#get-a-browsing-context}

| Aufruf | Rückgabe |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | Der erste Top-Level-Kontext der Session, nachdem zu der URL navigiert wurde. `browser.url()` navigiert immer diesen Kontext. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | Ein neuer Tab (`type: 'tab'`) oder ein neues Fenster, sobald die Seite geladen ist. Die Session wechselt nicht dorthin. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | Alle offenen Top-Level-Kontexte (Tabs und Fenster, keine Frames), z. B. einen Tab, den die Seite selbst geöffnet hat. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | Ein Frame eines Kontexts, auch Cross-Origin- und verschachtelte Frames. |

Behalte das Objekt und rufe Befehle darauf auf. Es gibt keinen „aktuellen“ Tab oder Frame, zwischen dem gewechselt werden muss, daher können Kontexte auch parallel verwendet werden:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## WebDriver-BiDi- und Classic-Sessions {#webdriver-bidi-and-classic-sessions}

Browsing Contexts benötigen eine WebDriver-BiDi-Session, die seit v10 für Chrome, Edge und Firefox der Standard ist. In einer WebDriver-Classic-Session, z. B. mit Appium oder Safari, gibt es nur den aktuellen Kontext der Session. Dort gilt:

- `browser.url()` gibt einen Stellvertreter für den Browser zurück. Befehle wie `$`, `execute` oder `getTitle` laufen auf dem Browser, `url`, `isFrame` und `parent` beschreiben die aktuelle Seite, und `contextId` ist `undefined`.
- `frame()`, `navigate()` und `activate()` werden abgelehnt und nennen den Classic-Befehl, der stattdessen verwendet werden soll: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) oder [`browser.switchWindow()`](/docs/api/browser/switchWindow).

Prüfe `browser.isBidi`, wenn derselbe Code in beiden Arten von Sessions läuft.

## Eigenschaften {#properties}

| Name | Typ | Details |
| ---- | ---- | ------- |
| `contextId` | `String` | Die ID des WebDriver-BiDi-Browsing-Contexts. `undefined` in einer Classic-Session. |
| `url` | `String` | Die URL, zu der der Kontext zuletzt mit `browser.url()`, `navigate()` oder `newWindow()` navigiert wurde. Navigationen, die die Seite selbst ausführt (Links, `location`, `history.pushState`), erscheinen erst nach [`getUrl()`](/docs/api/browsingContext/getUrl). |
| `isFrame` | `Boolean` | `true` für einen Frame, `false` für einen Tab oder ein Fenster. |
| `parent` | `BrowsingContext \| undefined` | Bei einem Frame der Kontext, auf dem `frame()` aufgerufen wurde (bzw. der dazwischenliegende Frame bei tiefer verschachtelten Frames). `undefined` für einen Tab oder ein Fenster. |
| `browser` | `Browser` | Das [Browser-Objekt](/docs/api/browser) der Session. |
| `request` | `Request \| undefined` | Ladeinformationen der letzten Navigation über `browser.url()` oder `navigate()`: URL, Header, Antwort, Weiterleitungen und die Requests, die die Seite gestellt hat. |
| `sessionId` | `String` | Session-ID, identisch mit `browser.sessionId`. |
| `capabilities` | `Object` | Session-Capabilities, identisch mit `browser.capabilities`. |
| `options` | `Object` | WebdriverIO-Optionen, identisch mit `browser.options`. |
| `isBidi` | `Boolean` | Ob die Session WebDriver BiDi verwendet. |
| `isMobile` | `Boolean` | Ob die Session ein mobiles Gerät automatisiert. |

## Methoden {#methods}

### Befehle eines Browsing Contexts {#commands-of-a-browsing-context}

Diese Befehle wirken auf den Kontext, auf dem sie aufgerufen werden. Jeder hat eine eigene Referenzseite.

| Befehl | Details |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | Einen Frame dieses Kontexts als eigenen Browsing Context erhalten. |
| [`navigate`](/docs/api/browsingContext/navigate) | Diesen Kontext navigieren, mit denselben Optionen wie `browser.url()`. |
| [`refresh`](/docs/api/browsingContext/refresh) | Diesen Kontext neu laden. Ein Frame lädt nur sein eigenes Dokument neu. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | Im Verlauf dieses Tabs oder Fensters navigieren. |
| [`activate`](/docs/api/browsingContext/activate) | Diesen Tab oder dieses Fenster in den Vordergrund bringen. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | Diesen Tab oder dieses Fenster schließen. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | Den Titel oder die URL des in diesem Kontext angezeigten Dokuments auslesen. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | Den in diesem Kontext geöffneten Benutzerdialog beantworten oder auslesen. |

### Browser-Befehle, die in einem Kontext laufen {#browser-commands-that-run-in-a-context}

Dies sind die gleichnamigen [Browser-Befehle](/docs/api/browser), angewendet auf diesen Kontext statt auf den ersten Kontext der Session. Sie nehmen dieselben Argumente entgegen.

| Befehl | In einem Browsing Context |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | Elemente im Dokument dieses Kontexts finden. |
| [`execute`](/docs/api/browser/execute) | Ein Skript im Dokument dieses Kontexts ausführen. |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | Eingaben an diesen Kontext senden, auch wenn er ein Hintergrund-Tab ist. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | Diesen Kontext erfassen. |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | Die Cookies der Speicherpartition dieses Kontexts lesen und ändern. |
| [`setViewport`](/docs/api/browser/setViewport) | Die Größe des Viewports dieses Tabs oder Fensters ändern. |
| [`addInitScript`](/docs/api/browser/addInitScript) | Ein Skript vor den Seitenskripten ausführen, nur in diesem Tab oder Fenster. |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | Nur die Requests dieses Tabs oder Fensters mocken. Ein Mock endet, wenn sein Tab geschlossen wird. `mockClearAll` und `mockRestoreAll` betreffen nur die Mocks dieses Tabs. |
| [`emulate`](/docs/api/browser/emulate) | Eine Geräteeigenschaft, z. B. Geolocation oder die Uhr, nur in diesem Tab oder Fenster emulieren. |
| [`restore`](/docs/api/browser/restore) | Emulationen zurücksetzen, identisch mit `browser.restore()`. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | Identisch mit dem Verhalten auf dem Browser. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // Requests von `tab` erhalten die gemockte Antwort, Requests von `page` erreichen den Server
})
```

Wenn ein sessionweiter Mock aus `browser.mock()` dieselbe URL hat, antwortet der Mock des Tabs in seinem Tab und der sessionweite Mock in allen anderen Tabs. Das gilt unabhängig von der Reihenfolge, in der sie erstellt wurden. Ein Mock des Tabs, der Requests nur aufzeichnet oder seine `once`-Aufrufe (`respondOnce`) aufgebraucht hat, blockiert den sessionweiten Mock nicht.

Ein Mock eines Tabs kann auf die Antwort warten, zum Beispiel mit einem `statusCode`-Filter. In Chrome antwortet der sessionweite Mock, wenn die Antwort nicht zu diesem Filter passt. In Firefox kann ein Mock, der auf die Antwort wartet, keinen Body mehr senden, nachdem der Request abgeschickt wurde. Er überlässt einem sessionweiten Mock, der früh antwortet, den Vortritt, und WebdriverIO protokolliert für diesen Mock eine Warnung. Siehe [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request).

### Nur Top-Level {#top-level-only}

Ein Frame teilt sich Verlauf, Viewport, Netzwerk und Emulation mit seinem Tab, daher werden diese Befehle auf einem Frame mit `` `<command>` is only available on a top-level browsing context `` abgelehnt. Rufe sie auf dem Tab auf: `frame.parent`, bis `parent` `undefined` ist, oder der Kontext, auf dem du `frame()` aufgerufen hast.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### Nicht auf einem Browsing Context verfügbar {#not-available-on-a-browsing-context}

Session-Befehle wie `deleteSession`, `newWindow` oder `browsingContexts` gibt es nur auf dem [Browser-Objekt](/docs/api/browser). Dasselbe gilt für Custom Commands: [`addCommand`](/docs/customcommands) und `overwriteCommand` werden auf einem Kontext abgelehnt – registriere sie auf `browser`.

### Events {#events}

`on`, `once`, `off`, `emit`, `removeListener` und `removeAllListeners` registrieren Listener auf dem Browser, die Events sind also die der gesamten Session. Zum Beispiel wird ein [`dialog`](/docs/api/dialog)-Event für einen Dialog in jedem beliebigen Tab oder Frame ausgelöst.

## Elemente eines Browsing Contexts {#elements-of-a-browsing-context}

Ein Element, das du über einen Kontext erhältst, gehört zu diesem Kontext. Element-Befehle wie `click`, `setValue` oder `getText` laufen im Dokument dieses Kontexts, auch wenn er ein Hintergrund-Tab oder ein Frame ist. Sie folgen wie die Treiber der WebDriver-Spezifikation und geben daher dieselben Ergebnisse und dieselben Fehler (z. B. `element click intercepted`) zurück wie bei einem Element der Seite im Vordergrund. `getComputedRole` und `getComputedLabel` werden für ein Element eines anderen Kontexts als des ersten Kontexts der Session abgelehnt.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // gibt aus: "BOTTOM"
```

## Fehlerbehebung {#troubleshooting}

| Fehler | Ursache und Lösung |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Rufe [`frame()`](/docs/api/browsingContext/frame) auf dem Kontext auf, der von `browser.url()` oder `browser.newWindow()` zurückgegeben wird. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Behalte den von `browser.url()` oder `browser.newWindow()` zurückgegebenen Kontext oder finde einen mit `browser.browsingContexts()`. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | Die Session ist eine Classic-Session (z. B. Appium oder Safari). Verwende den Classic-Befehl, den die Meldung nennt. |
| `` `<command>` is only available on a top-level browsing context `` | Der Befehl wurde auf einem Frame aufgerufen. Rufe ihn auf dem Tab des Frames auf, siehe [Nur Top-Level](#top-level-only). |
| `` `addCommand` is only available on the browser, not on a browsing context `` | Registriere Custom Commands auf `browser`. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | Die Seite, die den Frame enthielt, hat navigiert. Hole den Frame erneut mit `frame()` auf der neuen Seite. |

## Verwandte Themen {#related}

- [Das Browser-Objekt](/docs/api/browser)
- [Migration auf v10: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [Dialoge](/docs/api/dialog)