---
id: mock
title: Obiekt Mock
---

Obiekt mock to obiekt, który reprezentuje mock sieciowy i zawiera informacje o żądaniach pasujących do podanych `url` i `filterOptions`. Można go uzyskać za pomocą polecenia [`mock`](/docs/api/browser/mock).

:::info

Pamiętaj, że użycie polecenia `mock` wymaga obsługi protokołu Chrome DevTools.
Obsługa ta jest zapewniona, jeśli uruchamiasz testy lokalnie w przeglądarce opartej na Chromium lub jeśli
używasz Selenium Grid w wersji 4 lub wyższej. Tego polecenia __nie__ można używać podczas uruchamiania
testów automatycznych w chmurze. Dowiedz się więcej w sekcji [Protokoły automatyzacji](/docs/automationProtocols).

:::

Więcej o mockowaniu żądań i odpowiedzi w WebdriverIO przeczytasz w naszym przewodniku [Mocki i szpiedzy](/docs/mocksandspies).

## Multi-remote {#multi-remote}

W przeglądarce [multi-remote](/docs/multiremote) [`browser.mock()`](/docs/api/browser/mock) zwraca `MultiRemoteMock` zamiast tego obiektu. `instances` zawiera listę nazw przeglądarek, a `getInstance(name)` zwraca `Mock` dla danej przeglądarki. `respond()`, `restore()` oraz pozostałe metody opisane poniżej są wykonywane na każdej instancji. `calls` pozostaje w mocku każdej instancji: `mock.getInstance('myChromeBrowser').calls`.

`getInstance` rzuca błąd `Multi-remote object has no instance named "<name>"`, gdy `name` nie należy do `instances`.

## Właściwości {#properties}

Obiekt mock zawiera następujące właściwości:

| Nazwa | Typ | Szczegóły |
| ---- | ---- | ------- |
| `url` | `String` | URL przekazany do polecenia mock |
| `filterOptions` | `Object` | Opcje filtrowania zasobów przekazane do polecenia mock |
| `browser` | `Object` | [Obiekt Browser](/docs/api/browser) użyty do uzyskania obiektu mock. |
| `calls` | `Object[]` | Informacje o pasujących żądaniach przeglądarki, zawierające właściwości takie jak `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` i `body` |

## Metody {#methods}

Obiekty mock udostępniają różne polecenia, wymienione w sekcji `mock`, które pozwalają użytkownikom modyfikować zachowanie żądania lub odpowiedzi.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## Zdarzenia {#events}

Obiekt mock jest instancją EventEmitter i emituje kilka zdarzeń, które możesz wykorzystać w swoich przypadkach użycia.

Oto lista zdarzeń.

### `request` {#request}

To zdarzenie jest emitowane podczas uruchamiania żądania sieciowego, które pasuje do wzorców mocka. Żądanie jest przekazywane do callbacku zdarzenia.

Interfejs żądania:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

To zdarzenie jest emitowane, gdy odpowiedź sieciowa zostaje nadpisana za pomocą [`respond`](/docs/api/mock/respond) lub [`respondOnce`](/docs/api/mock/respondOnce). Odpowiedź jest przekazywana do callbacku zdarzenia.

Interfejs odpowiedzi:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

To zdarzenie jest emitowane, gdy żądanie sieciowe zostaje przerwane za pomocą [`abort`](/docs/api/mock/abort) lub [`abortOnce`](/docs/api/mock/abortOnce). Informacja o niepowodzeniu jest przekazywana do callbacku zdarzenia.

Interfejs niepowodzenia:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

To zdarzenie jest emitowane, gdy dodane zostaje nowe dopasowanie, przed `continue` lub `overwrite`. Dopasowanie jest przekazywane do callbacku zdarzenia.

Interfejs dopasowania:
```ts
interface MatchEvent {
    url: string // URL żądania (bez fragmentu).
    urlFragment?: string // Fragment żądanego URL zaczynający się od krzyżyka, jeśli występuje.
    method: string // Metoda żądania HTTP.
    headers: Record<string, string> // Nagłówki żądania HTTP.
    postData?: string // Dane żądania HTTP POST.
    hasPostData?: boolean // True, gdy żądanie zawiera dane POST.
    mixedContentType?: MixedContentType // Typ mieszanej zawartości żądania.
    initialPriority: ResourcePriority // Priorytet żądania zasobu w momencie wysłania żądania.
    referrerPolicy: ReferrerPolicy // Polityka referrera żądania, zgodnie z definicją w https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Czy zasób jest ładowany przez link preload.
    body: string | Buffer | JsonCompatible // Treść odpowiedzi rzeczywistego zasobu.
    responseHeaders: Record<string, string> // Nagłówki odpowiedzi HTTP.
    statusCode: number // Kod statusu odpowiedzi HTTP.
    mockedResponse?: string | Buffer // Jeśli mock emitujący zdarzenie zmodyfikował również jego odpowiedź.
}
```

### `continue` {#continue}

To zdarzenie jest emitowane, gdy odpowiedź sieciowa nie została ani nadpisana, ani przerwana, lub jeśli odpowiedź została już wysłana przez inny mock. `requestId` jest przekazywane do callbacku zdarzenia.

## Który mock odpowiada na żądanie {#which-mock-answers-a-request}

Jedno żądanie może pasować do kilku mocków. W każdej fazie żądania (przed wysłaniem żądania oraz w momencie rozpoczęcia odpowiedzi) działa na nie jeden mock, w następującej kolejności:

1. Mock, który działa (`respond`, `abort`, `request`), ma pierwszeństwo przed mockiem, który jedynie przepuszcza żądanie, takim jak szpieg lub mock, który wykorzystał już swoje wywołania `once`.
2. Mock karty lub równoległego testu ma pierwszeństwo przed mockiem obejmującym całą sesję, utworzonym przez `browser.mock()`.
3. Wygrywa mock, który został utworzony jako pierwszy.

Pozostałe mocki emitują dla tego żądania `continue`. `abort()`, który ustępuje pierwszeństwa i powoduje niepowodzenie żądania w momencie rozpoczęcia odpowiedzi, emituje zamiast tego `fail`.

Każda faza ma własnego zwycięzcę, więc na jedno żądanie mogą działać dwa mocki. Na przykład nadpisanie `request()` karty może zmienić żądanie, a następnie `respond()` obejmujące całą sesję może zastąpić odpowiedź.

`browser.mock()` zastępuje istniejący mock tylko wtedy, gdy definicja URL i zakres (cała sesja, karta lub równoległy test) są takie same.

Jeśli mock czeka na odpowiedź (na przykład z filtrem `statusCode`), a odpowiedź nie pasuje, w Chrome odpowiada kolejny mock w tej kolejności. W Firefoksie mock, który czeka na odpowiedź, nie może wysłać treści po tym, jak żądanie zostało wysłane. Ustępuje on mockowi, który odpowiada wcześniej, a WebdriverIO zapisuje w logach jedno ostrzeżenie dla każdego takiego mocka.

Mock, który ustępuje przed wysłaniem żądania, pozwala żądaniu dotrzeć do serwera. Jego nadpisanie `request()` lub `redirect()` nie ma zastosowania do tego żądania. Dotyczy to również `abort()` oraz `respond()` z `fetchResponse: false`. Gdy takie `respond()` odpowiada w fazie odpowiedzi, wysyła status 200 lub wartość swojej opcji `statusCode`. W Firefoksie nie może ono wysłać treści w fazie odpowiedzi, więc przechodzi rzeczywista odpowiedź. W Chrome `abort()` obejmujący całą sesję, który ustępuje mockowi czekającemu na odpowiedź, powoduje niepowodzenie żądania dopiero po odpowiedzi serwera i tylko wtedy, gdy odpowiedź nie pasuje do filtra tego mocka. To samo przekazanie obowiązuje między dwoma mockami `browser.mock()`, gdy starszy z nich czeka na odpowiedź. W Firefoksie `abort()` wygrywa przed wysłaniem żądania.

Jeśli funkcja filtrująca lub handler zdarzenia `request` pasującego mocka rzuci błąd, WebdriverIO zapisuje błąd w logach i powoduje niepowodzenie żądania.

Ta kolejność dotyczy mocków jednego obiektu przeglądarki. Dwóch klientów `attach()` jednej sesji nie współdzieli jej: mock jednego klienta nie ustępuje mockowi drugiego klienta. Jednak `browser.mock()` z tą samą definicją URL w jednym kliencie zastępuje mock drugiego klienta, ponieważ obaj klienci korzystają z tej samej sesji.

## Przykłady {#examples}

Uzyskiwanie liczby oczekujących żądań:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // ważne jest, aby dopasować wszystkie żądania, w przeciwnym razie wynikowa wartość może być bardzo myląca.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Rzucanie błędu przy niepowodzeniu sieciowym 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // czekamy tutaj, ponieważ niektóre żądania mogą nadal oczekiwać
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

Ustalanie, czy wartość odpowiedzi mocka została użyta:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // wywoływane dla pierwszego żądania do '**/foo/**'
}).on('continue', () => {
    // wywoływane dla pozostałych żądań do '**/foo/**'
})

secondMock.on('continue', () => {
    // wywoływane dla pierwszego żądania do '**/foo/bar/**'
}).on('overwrite', () => {
    // wywoływane dla pozostałych żądań do '**/foo/bar/**'
})
```

W tym przykładzie `firstMock` został zdefiniowany jako pierwszy i ma jedno wywołanie `respondOnce`, więc wartość odpowiedzi `secondMock` nie zostanie użyta dla pierwszego żądania. Gdy `firstMock` wykorzysta swoją odpowiedź, jedynie przepuszcza żądania, więc dla pozostałych żądań używana jest wartość odpowiedzi `secondMock`.