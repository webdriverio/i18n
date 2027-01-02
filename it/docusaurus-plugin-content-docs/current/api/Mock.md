---
id: mock
title: L'Oggetto Mock
---

L'oggetto mock è un oggetto che rappresenta un mock di rete e contiene informazioni sulle richieste che corrispondevano a un dato `url` e `filterOptions`. Può essere ottenuto utilizzando il comando [`mock`](/docs/api/browser/mock).

:::info

Nota che l'utilizzo del comando `mock` richiede il supporto per il protocollo Chrome DevTools.
Questo supporto è disponibile se esegui i test localmente in un browser basato su Chromium o se
utilizzi Selenium Grid v4 o superiore. Questo comando __non__ può essere utilizzato quando si eseguono
test automatizzati nel cloud. Scopri di più nella sezione [Protocolli di Automazione](/docs/automationProtocols).

:::

Puoi leggere di più sul mocking di richieste e risposte in WebdriverIO nella nostra guida [Mock e Spy](/docs/mocksandspies).

## Multi-remote {#multi-remote}

Su un browser [multi-remote](/docs/multiremote), [`browser.mock()`](/docs/api/browser/mock) restituisce un `MultiRemoteMock` invece di questo oggetto. `instances` elenca i nomi dei browser, e `getInstance(name)` restituisce il `Mock` per quel browser. `respond()`, `restore()` e gli altri metodi elencati di seguito vengono eseguiti su ogni istanza. `calls` rimane sul mock di ciascuna istanza: `mock.getInstance('myChromeBrowser').calls`.

`getInstance` genera l'errore `Multi-remote object has no instance named "<name>"` quando `name` non è uno degli `instances`.

## Proprietà {#properties}

Un oggetto mock contiene le seguenti proprietà:

| Nome | Tipo | Dettagli |
| ---- | ---- | ------- |
| `url` | `String` | L'url passato al comando mock |
| `filterOptions` | `Object` | Le opzioni di filtro delle risorse passate al comando mock |
| `browser` | `Object` | L'[Oggetto Browser](/docs/api/browser) utilizzato per ottenere l'oggetto mock. |
| `calls` | `Object[]` | Informazioni sulle richieste del browser corrispondenti, contenenti proprietà come `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` e `body` |

## Metodi {#methods}

Gli oggetti mock forniscono vari comandi, elencati nella sezione `mock`, che consentono agli utenti di modificare il comportamento della richiesta o della risposta.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## Eventi {#events}

L'oggetto mock è un EventEmitter e vengono emessi alcuni eventi per i tuoi casi d'uso.

Ecco un elenco degli eventi.

### `request` {#request}

Questo evento viene emesso quando viene avviata una richiesta di rete che corrisponde ai pattern del mock. La richiesta viene passata nel callback dell'evento.

Interfaccia della richiesta:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

Questo evento viene emesso quando la risposta di rete viene sovrascritta con [`respond`](/docs/api/mock/respond) o [`respondOnce`](/docs/api/mock/respondOnce). La risposta viene passata nel callback dell'evento.

Interfaccia della risposta:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

Questo evento viene emesso quando la richiesta di rete viene interrotta con [`abort`](/docs/api/mock/abort) o [`abortOnce`](/docs/api/mock/abortOnce). Il fallimento viene passato nel callback dell'evento.

Interfaccia del fallimento:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

Questo evento viene emesso quando viene aggiunta una nuova corrispondenza, prima di `continue` o `overwrite`. La corrispondenza viene passata nel callback dell'evento.

Interfaccia della corrispondenza:
```ts
interface MatchEvent {
    url: string // URL della richiesta (senza frammento).
    urlFragment?: string // Frammento dell'URL richiesto che inizia con hash, se presente.
    method: string // Metodo della richiesta HTTP.
    headers: Record<string, string> // Header della richiesta HTTP.
    postData?: string // Dati della richiesta HTTP POST.
    hasPostData?: boolean // True quando la richiesta contiene dati POST.
    mixedContentType?: MixedContentType // Il tipo di contenuto misto della richiesta.
    initialPriority: ResourcePriority // Priorità della richiesta della risorsa al momento dell'invio della richiesta.
    referrerPolicy: ReferrerPolicy // La referrer policy della richiesta, come definita in https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Indica se viene caricata tramite link preload.
    body: string | Buffer | JsonCompatible // Corpo della risposta della risorsa effettiva.
    responseHeaders: Record<string, string> // Header della risposta HTTP.
    statusCode: number // Codice di stato della risposta HTTP.
    mockedResponse?: string | Buffer // Se il mock che emette l'evento ha anche modificato la sua risposta.
}
```

### `continue` {#continue}

Questo evento viene emesso quando la risposta di rete non è stata né sovrascritta né interrotta, o se la risposta era già stata inviata da un altro mock. `requestId` viene passato nel callback dell'evento.

## Quale mock risponde a una richiesta {#which-mock-answers-a-request}

Più mock possono corrispondere a una stessa richiesta. In ogni fase della richiesta (prima che la richiesta venga inviata e quando inizia la risposta), un solo mock agisce su di essa, in questo ordine:

1. Un mock che agisce (`respond`, `abort`, `request`) prevale su un mock che si limita a lasciar passare la richiesta, come uno spy o un mock che ha esaurito le sue chiamate `once`.
2. Un mock di una scheda o di un test parallelo prevale su un mock a livello di sessione creato con `browser.mock()`.
3. Vince il mock che è stato creato per primo.

Gli altri mock emettono `continue` per questa richiesta. Un `abort()` che cede il passo e fa fallire la richiesta quando inizia la risposta emette invece `fail`.

Ogni fase ha il proprio vincitore, quindi due mock possono agire sulla stessa richiesta. Ad esempio, una sovrascrittura `request()` di una scheda può modificare la richiesta, e poi un `respond()` a livello di sessione può sostituire la risposta.

`browser.mock()` sostituisce un mock esistente solo quando la definizione dell'URL e l'ambito (a livello di sessione, scheda o test parallelo) sono gli stessi.

Se un mock attende la risposta (ad esempio con un filtro `statusCode`) e la risposta non corrisponde, in Chrome risponde il mock successivo in questo ordine. In Firefox, un mock che attende la risposta non può inviare un body dopo che la richiesta è partita. Cede il passo a un mock che risponde in anticipo, e WebdriverIO registra un avviso per ciascuno di questi mock.

Un mock che cede il passo prima che la richiesta venga inviata lascia che la richiesta raggiunga il server. La sua sovrascrittura `request()` o `redirect()` non si applica a questa richiesta. Questo vale anche per un `abort()` e per un `respond()` con `fetchResponse: false`. Quando un tale `respond()` risponde al momento della risposta, invia lo stato 200, oppure quello della sua opzione `statusCode`. In Firefox, non può inviare un body al momento della risposta, quindi passa la risposta reale. In Chrome, un `abort()` a livello di sessione che cede il passo a un mock che attende la risposta fa fallire la richiesta solo dopo che il server ha risposto, e solo quando la risposta non corrisponde al filtro di quel mock. Lo stesso passaggio di consegne si applica tra due mock `browser.mock()` quando quello più vecchio attende la risposta. In Firefox, l'`abort()` vince prima che la richiesta venga inviata.

Se una funzione di filtro o un handler dell'evento `request` di un mock corrispondente genera un errore, WebdriverIO registra l'errore e fa fallire la richiesta.

Questo ordine si applica ai mock di un singolo oggetto browser. Due client `attach()` della stessa sessione non lo condividono: un mock di un client non cede il passo a un mock dell'altro client. Tuttavia, un `browser.mock()` con la stessa definizione di URL su un client sostituisce il mock dell'altro client, perché entrambi i client utilizzano la stessa sessione.

## Esempi {#examples}

Ottenere il numero di richieste in sospeso:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // è importante far corrispondere tutte le richieste, altrimenti il valore risultante può essere molto confuso.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Generare un errore in caso di fallimento di rete 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // attendiamo qui, perché alcune richieste potrebbero essere ancora in sospeso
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

Determinare se il valore di risposta del mock è stato utilizzato:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // si attiva per la prima richiesta a '**/foo/**'
}).on('continue', () => {
    // si attiva per le restanti richieste a '**/foo/**'
})

secondMock.on('continue', () => {
    // si attiva per la prima richiesta a '**/foo/bar/**'
}).on('overwrite', () => {
    // si attiva per le restanti richieste a '**/foo/bar/**'
})
```

In questo esempio, `firstMock` è stato definito per primo e ha una chiamata `respondOnce`, quindi il valore di risposta di `secondMock` non verrà utilizzato per la prima richiesta. Dopo che `firstMock` ha utilizzato la sua risposta, si limita a lasciar passare le richieste, quindi il valore di risposta di `secondMock` viene utilizzato per tutte le restanti.