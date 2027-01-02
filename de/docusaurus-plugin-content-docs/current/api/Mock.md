---
id: mock
title: Das Mock-Objekt
description: Das Mock-Objekt repräsentiert ein Netzwerk-Mock in WebdriverIO und enthält Informationen über passende Anfragen sowie Eigenschaften, Methoden und Events.
---

Das Mock-Objekt ist ein Objekt, das ein Netzwerk-Mock repräsentiert und Informationen über Anfragen enthält, die auf die angegebene `url` und die `filterOptions` passen. Es kann mit dem Befehl [`mock`](/docs/api/browser/mock) abgerufen werden.

:::info

Beachten Sie, dass die Verwendung des Befehls `mock` Unterstützung für das Chrome DevTools-Protokoll erfordert.
Diese Unterstützung ist gegeben, wenn Sie Tests lokal in einem Chromium-basierten Browser ausführen oder
ein Selenium Grid v4 oder höher verwenden. Dieser Befehl kann __nicht__ verwendet werden, wenn automatisierte
Tests in der Cloud ausgeführt werden. Mehr dazu erfahren Sie im Abschnitt [Automatisierungsprotokolle](/docs/automationProtocols).

:::

Mehr über das Mocken von Anfragen und Antworten in WebdriverIO erfahren Sie in unserem Leitfaden [Mocks und Spies](/docs/mocksandspies).

## Multi-remote {#multi-remote}

Bei einem [Multi-remote](/docs/multiremote)-Browser gibt [`browser.mock()`](/docs/api/browser/mock) anstelle dieses Objekts ein `MultiRemoteMock` zurück. `instances` listet die Browsernamen auf, und `getInstance(name)` gibt das `Mock` für diesen Browser zurück. `respond()`, `restore()` und die anderen unten aufgeführten Methoden werden auf jeder Instanz ausgeführt. `calls` bleibt auf dem Mock der jeweiligen Instanz: `mock.getInstance('myChromeBrowser').calls`.

`getInstance` wirft `Multi-remote object has no instance named "<name>"`, wenn `name` nicht in `instances` enthalten ist.

## Eigenschaften {#properties}

Ein Mock-Objekt enthält die folgenden Eigenschaften:

| Name | Typ | Details |
| ---- | ---- | ------- |
| `url` | `String` | Die an den mock-Befehl übergebene URL |
| `filterOptions` | `Object` | Die an den mock-Befehl übergebenen Ressourcen-Filteroptionen |
| `browser` | `Object` | Das [Browser-Objekt](/docs/api/browser), das verwendet wurde, um das Mock-Objekt zu erhalten. |
| `calls` | `Object[]` | Informationen über passende Browser-Anfragen, mit Eigenschaften wie `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` und `body` |

## Methoden {#methods}

Mock-Objekte stellen verschiedene Befehle bereit, die im Abschnitt `mock` aufgeführt sind und es Benutzern ermöglichen, das Verhalten der Anfrage oder Antwort zu ändern.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## Events {#events}

Das Mock-Objekt ist ein EventEmitter, und für Ihre Anwendungsfälle werden einige Events ausgelöst.

Hier ist eine Liste der Events.

### `request` {#request}

Dieses Event wird ausgelöst, wenn eine Netzwerkanfrage gestartet wird, die auf die Mock-Muster passt. Die Anfrage wird an den Event-Callback übergeben.

Request-Interface:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

Dieses Event wird ausgelöst, wenn die Netzwerkantwort mit [`respond`](/docs/api/mock/respond) oder [`respondOnce`](/docs/api/mock/respondOnce) überschrieben wird. Die Antwort wird an den Event-Callback übergeben.

Response-Interface:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

Dieses Event wird ausgelöst, wenn die Netzwerkanfrage mit [`abort`](/docs/api/mock/abort) oder [`abortOnce`](/docs/api/mock/abortOnce) abgebrochen wird. Fail wird an den Event-Callback übergeben.

Fail-Interface:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

Dieses Event wird ausgelöst, wenn ein neuer Treffer hinzugefügt wird, vor `continue` oder `overwrite`. Match wird an den Event-Callback übergeben.

Match-Interface:
```ts
interface MatchEvent {
    url: string // Anfrage-URL (ohne Fragment).
    urlFragment?: string // Fragment der angefragten URL, beginnend mit Hash, falls vorhanden.
    method: string // HTTP-Anfragemethode.
    headers: Record<string, string> // HTTP-Anfrage-Header.
    postData?: string // HTTP-POST-Anfragedaten.
    hasPostData?: boolean // True, wenn die Anfrage POST-Daten enthält.
    mixedContentType?: MixedContentType // Der Mixed-Content-Exporttyp der Anfrage.
    initialPriority: ResourcePriority // Priorität der Ressourcenanfrage zum Zeitpunkt des Sendens.
    referrerPolicy: ReferrerPolicy // Die Referrer-Policy der Anfrage, wie definiert in https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Ob über Link-Preload geladen wird.
    body: string | Buffer | JsonCompatible // Body der Antwort der tatsächlichen Ressource.
    responseHeaders: Record<string, string> // HTTP-Antwort-Header.
    statusCode: number // HTTP-Antwort-Statuscode.
    mockedResponse?: string | Buffer // Falls das Mock, das das Event auslöst, auch seine Antwort verändert hat.
}
```

### `continue` {#continue}

Dieses Event wird ausgelöst, wenn die Netzwerkantwort weder überschrieben noch unterbrochen wurde oder wenn die Antwort bereits von einem anderen Mock gesendet wurde. `requestId` wird an den Event-Callback übergeben.

## Welches Mock eine Anfrage beantwortet {#which-mock-answers-a-request}

Mehrere Mocks können auf eine Anfrage passen. In jeder Phase der Anfrage (bevor die Anfrage gesendet wird und wenn die Antwort beginnt) wirkt ein Mock auf sie ein, und zwar in dieser Reihenfolge:

1. Ein Mock, das handelt (`respond`, `abort`, `request`), hat Vorrang vor einem Mock, das die Anfrage nur durchlässt, wie etwa ein Spy oder ein Mock, das seine `once`-Aufrufe aufgebraucht hat.
2. Ein Mock eines Tabs oder eines parallelen Tests hat Vorrang vor einem sitzungsweiten Mock aus `browser.mock()`.
3. Das Mock, das zuerst erstellt wurde, gewinnt.

Die anderen Mocks lösen für diese Anfrage `continue` aus. Ein `abort()`, das zurücktritt und die Anfrage beim Beginn der Antwort fehlschlagen lässt, löst stattdessen `fail` aus.

Jede Phase hat ihren eigenen Gewinner, sodass zwei Mocks auf eine Anfrage einwirken können. Zum Beispiel kann ein `request()`-Overwrite eines Tabs die Anfrage ändern, und anschließend kann ein sitzungsweites `respond()` die Antwort ersetzen.

`browser.mock()` ersetzt ein bestehendes Mock nur dann, wenn die URL-Definition und der Geltungsbereich (sitzungsweit, Tab oder paralleler Test) identisch sind.

Wenn ein Mock auf die Antwort wartet (zum Beispiel mit einem `statusCode`-Filter) und die Antwort nicht passt, antwortet in Chrome das nächste Mock in dieser Reihenfolge. In Firefox kann ein Mock, das auf die Antwort wartet, keinen Body senden, nachdem die Anfrage abgeschickt wurde. Es tritt zugunsten eines Mocks zurück, das früh antwortet, und WebdriverIO protokolliert für jedes solche Mock eine Warnung.

Ein Mock, das zurücktritt, bevor die Anfrage gesendet wird, lässt die Anfrage den Server erreichen. Sein `request()`- oder `redirect()`-Overwrite gilt nicht für diese Anfrage. Dies gilt auch für ein `abort()` und für ein `respond()` mit `fetchResponse: false`. Wenn ein solches `respond()` bei der Antwort antwortet, sendet es den Status 200 bzw. seine `statusCode`-Option. In Firefox kann es bei der Antwort keinen Body senden, sodass die echte Antwort durchgeht. In Chrome lässt ein sitzungsweites `abort()`, das zugunsten eines auf die Antwort wartenden Mocks zurücktritt, die Anfrage erst fehlschlagen, nachdem der Server geantwortet hat, und nur dann, wenn die Antwort nicht auf den Filter dieses Mocks passt. Dieselbe Übergabe gilt zwischen zwei `browser.mock()`-Mocks, wenn das ältere auf die Antwort wartet. In Firefox gewinnt das `abort()`, bevor die Anfrage gesendet wird.

Wenn eine Filterfunktion oder ein `request`-Event-Handler eines passenden Mocks einen Fehler wirft, protokolliert WebdriverIO den Fehler und lässt die Anfrage fehlschlagen.

Diese Reihenfolge gilt für die Mocks eines Browser-Objekts. Zwei `attach()`-Clients einer Sitzung teilen sie nicht: Ein Mock des einen Clients tritt nicht zugunsten eines Mocks des anderen Clients zurück. Ein `browser.mock()` mit derselben URL-Definition auf einem Client ersetzt jedoch das Mock des anderen Clients, da beide Clients dieselbe Sitzung verwenden.

## Beispiele {#examples}

Die Anzahl ausstehender Anfragen ermitteln:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // it is important to match all requests otherwise, the resulting value can be very confusing.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Einen Fehler bei einem 404-Netzwerkfehler werfen:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // hier warten, da einige Anfragen noch ausstehen können
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

Feststellen, ob der respond-Wert eines Mocks verwendet wurde:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // wird bei der ersten Anfrage an '**/foo/**' ausgelöst
}).on('continue', () => {
    // wird bei den restlichen Anfragen an '**/foo/**' ausgelöst
})

secondMock.on('continue', () => {
    // wird bei der ersten Anfrage an '**/foo/bar/**' ausgelöst
}).on('overwrite', () => {
    // wird bei den restlichen Anfragen an '**/foo/bar/**' ausgelöst
})
```

In diesem Beispiel wurde `firstMock` zuerst definiert und hat einen `respondOnce`-Aufruf, daher wird der Antwortwert von `secondMock` für die erste Anfrage nicht verwendet. Nachdem `firstMock` seine Antwort verbraucht hat, lässt es Anfragen nur noch durch, sodass der Antwortwert von `secondMock` für die übrigen Anfragen verwendet wird.