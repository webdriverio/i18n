---
id: mock
title: Mock-objektet
---

Mock-objektet är ett objekt som representerar en nätverksmock och innehåller information om förfrågningar som matchade angivna `url` och `filterOptions`. Det kan erhållas med kommandot [`mock`](/docs/api/browser/mock).

:::info

Observera att användning av kommandot `mock` kräver stöd för Chrome DevTools-protokollet.
Det stödet finns om du kör tester lokalt i en Chromium-baserad webbläsare eller om
du använder Selenium Grid v4 eller högre. Detta kommando kan __inte__ användas när du kör
automatiserade tester i molnet. Läs mer i avsnittet [Automation Protocols](/docs/automationProtocols).

:::

Du kan läsa mer om att mocka förfrågningar och svar i WebdriverIO i vår guide [Mocks and Spies](/docs/mocksandspies).

## Multi-remote {#multi-remote}

I en [multi-remote](/docs/multiremote)-webbläsare returnerar [`browser.mock()`](/docs/api/browser/mock) en `MultiRemoteMock` i stället för detta objekt. `instances` listar webbläsarnamnen, och `getInstance(name)` returnerar `Mock` för den webbläsaren. `respond()`, `restore()` och de övriga metoderna nedan körs på varje instans. `calls` finns kvar på varje instans mock: `mock.getInstance('myChromeBrowser').calls`.

`getInstance` kastar `Multi-remote object has no instance named "<name>"` när `name` inte är en av `instances`.

## Egenskaper {#properties}

Ett mock-objekt innehåller följande egenskaper:

| Namn | Typ | Detaljer |
| ---- | ---- | ------- |
| `url` | `String` | URL:en som skickades till mock-kommandot |
| `filterOptions` | `Object` | Resursfilteralternativen som skickades till mock-kommandot |
| `browser` | `Object` | [Browser-objektet](/docs/api/browser) som användes för att hämta mock-objektet. |
| `calls` | `Object[]` | Information om matchande webbläsarförfrågningar, med egenskaper som `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` och `body` |

## Metoder {#methods}

Mock-objekt tillhandahåller olika kommandon, listade i avsnittet `mock`, som låter användare ändra beteendet hos förfrågan eller svaret.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## Händelser {#events}

Mock-objektet är en EventEmitter och ett par händelser sänds ut för dina användningsfall.

Här är en lista över händelser.

### `request` {#request}

Denna händelse sänds ut när en nätverksförfrågan startas som matchar mock-mönstren. Förfrågan skickas med i händelsens callback.

Request-gränssnitt:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

Denna händelse sänds ut när nätverkssvaret skrivs över med [`respond`](/docs/api/mock/respond) eller [`respondOnce`](/docs/api/mock/respondOnce). Svaret skickas med i händelsens callback.

Response-gränssnitt:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

Denna händelse sänds ut när en nätverksförfrågan avbryts med [`abort`](/docs/api/mock/abort) eller [`abortOnce`](/docs/api/mock/abortOnce). Fail skickas med i händelsens callback.

Fail-gränssnitt:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

Denna händelse sänds ut när en ny matchning läggs till, före `continue` eller `overwrite`. Matchningen skickas med i händelsens callback.

Match-gränssnitt:
```ts
interface MatchEvent {
    url: string // Förfrågans URL (utan fragment).
    urlFragment?: string // Fragment av den begärda URL:en som börjar med hash, om det finns.
    method: string // HTTP-förfrågningsmetod.
    headers: Record<string, string> // HTTP-förfrågningshuvuden.
    postData?: string // HTTP POST-förfrågningsdata.
    hasPostData?: boolean // True när förfrågan har POST-data.
    mixedContentType?: MixedContentType // Förfrågans typ av blandat innehåll (mixed content).
    initialPriority: ResourcePriority // Resursförfrågans prioritet vid den tidpunkt då förfrågan skickas.
    referrerPolicy: ReferrerPolicy // Förfrågans referrer policy, enligt definitionen i https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Om den laddas via link preload.
    body: string | Buffer | JsonCompatible // Svarskroppen för den faktiska resursen.
    responseHeaders: Record<string, string> // HTTP-svarshuvuden.
    statusCode: number // HTTP-svarets statuskod.
    mockedResponse?: string | Buffer // Om mocken som sänder ut händelsen även ändrade dess svar.
}
```

### `continue` {#continue}

Denna händelse sänds ut när nätverkssvaret varken har skrivits över eller avbrutits, eller om svaret redan skickats av en annan mock. `requestId` skickas med i händelsens callback.

## Vilken mock som besvarar en förfrågan {#which-mock-answers-a-request}

Flera mockar kan matcha en och samma förfrågan. I varje fas av förfrågan (innan förfrågan skickas, och när svaret börjar) agerar en mock på den, i denna ordning:

1. En mock som agerar (`respond`, `abort`, `request`) går före en mock som bara släpper igenom förfrågan, till exempel en spion eller en mock som har förbrukat sina `once`-anrop.
2. En mock för en flik eller för ett parallellt test går före en sessionsomfattande mock från `browser.mock()`.
3. Den mock som skapades först vinner.

De övriga mockarna sänder ut `continue` för denna förfrågan. En `abort()` som viker undan och låter förfrågan misslyckas när svaret börjar sänder i stället ut `fail`.

Varje fas har sin egen vinnare, så två mockar kan agera på en förfrågan. Till exempel kan en `request()`-överskrivning för en flik ändra förfrågan, och sedan kan en sessionsomfattande `respond()` ersätta svaret.

`browser.mock()` ersätter en befintlig mock endast när URL-definitionen och omfånget (sessionsomfattande, flik eller parallellt test) är desamma.

Om en mock väntar på svaret (till exempel med ett `statusCode`-filter) och svaret inte matchar, besvarar nästa mock i denna ordning förfrågan i Chrome. I Firefox kan en mock som väntar på svaret inte skicka en body efter att förfrågan har gått iväg. Den viker undan för en mock som svarar tidigt, och WebdriverIO loggar en varning för varje sådan mock.

En mock som viker undan innan förfrågan skickas låter förfrågan nå servern. Dess `request()`- eller `redirect()`-överskrivning gäller inte för denna förfrågan. Detta gäller även för en `abort()` och för en `respond()` med `fetchResponse: false`. När en sådan `respond()` svarar vid svaret skickar den status 200, eller dess `statusCode`-alternativ. I Firefox kan den inte skicka en body vid svaret, så det riktiga svaret går igenom. I Chrome låter en sessionsomfattande `abort()` som viker undan för en mock som väntar på svaret förfrågan misslyckas först efter att servern har svarat, och endast när svaret inte matchar den mockens filter. Samma överlämning gäller mellan två `browser.mock()`-mockar när den äldre väntar på svaret. I Firefox vinner `abort()` innan förfrågan skickas.

Om en filterfunktion eller en `request`-händelsehanterare för en matchande mock kastar ett fel loggar WebdriverIO felet och låter förfrågan misslyckas.

Denna ordning gäller för mockarna i ett browser-objekt. Två `attach()`-klienter i samma session delar den inte: en mock i en klient viker inte undan för en mock i den andra klienten. Men en `browser.mock()` med samma URL-definition i en klient ersätter den andra klientens mock, eftersom båda klienterna använder samma session.

## Exempel {#examples}

Hämta antalet väntande förfrågningar:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // det är viktigt att matcha alla förfrågningar, annars kan det resulterande värdet bli mycket förvirrande.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Kasta ett fel vid 404-nätverksfel:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // väntar här, eftersom vissa förfrågningar fortfarande kan vara väntande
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

Avgöra om mockens svarsvärde användes:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // utlöses för första förfrågan till '**/foo/**'
}).on('continue', () => {
    // utlöses för resterande förfrågningar till '**/foo/**'
})

secondMock.on('continue', () => {
    // utlöses för första förfrågan till '**/foo/bar/**'
}).on('overwrite', () => {
    // utlöses för resterande förfrågningar till '**/foo/bar/**'
})
```

I detta exempel definierades `firstMock` först och har ett `respondOnce`-anrop, så svarsvärdet från `secondMock` kommer inte att användas för den första förfrågan. Efter att `firstMock` har använt sitt svar släpper den bara igenom förfrågningar, så svarsvärdet från `secondMock` används för resten av dem.