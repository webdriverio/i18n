---
id: emulation
title: Emulazione
description: "Emula geolocalizzazione, media feature, user agent, rete, locale, fuso orario, schermo e dispositivi con il comando emulate."
---

Con WebdriverIO puoi emulare il comportamento del browser usando il comando [`emulate`](/docs/api/browser/emulate). Il comando pilota il [modulo di emulazione di WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-emulation) per il contesto di navigazione di primo livello corrente. L'override si applica immediatamente. Non è necessario ricaricare la pagina. `clock` è l'eccezione: BiDi non ha un comando per l'orologio, quindi questo scope installa ancora dei fake timer.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

Questa funzionalità richiede il supporto di WebDriver Bidi da parte del browser. Mentre le versioni recenti di Chrome, Edge e Firefox offrono tale supporto, Safari __non lo offre__. Per aggiornamenti segui [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned). Inoltre, se utilizzi un cloud vendor per avviare i browser, assicurati che anche il tuo vendor supporti WebDriver Bidi.

Per abilitare WebDriver Bidi per il tuo test, assicurati di avere `webSocketUrl: true` impostato nelle tue capabilities.

Un browser che non implementa un comando rifiuta la chiamata con un proprio errore, `unknown command` o `unsupported operation`. WebdriverIO restituisce quell'errore. Non ricorre a un preload script o a CDP come alternativa.

:::

`emulate` restituisce una funzione che ripristina quello scope. [`browser.restore()`](/docs/api/browser/restore) ripristina ogni scope attivo, oppure gli scope che elenchi.

## Geolocalizzazione {#geolocation}

Cambia la geolocalizzazione del browser in un'area specifica, ad esempio:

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
console.log(await browser.getUrl()) // restituisce: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

Questo utilizza lo stack di geolocalizzazione del browser, inclusi `getCurrentPosition` e `watchPosition`. Una pagina potrebbe comunque richiedere che il permesso di geolocalizzazione sia concesso, come nell'esempio. I campi opzionali sono `accuracy`, `altitude`, `altitudeAccuracy`, `heading` e `speed`.

Per far sì che la pagina non riesca a leggere una posizione:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Schema di colori e altre media feature {#color-scheme-and-other-media-features}

Cambia la media feature `prefers-color-scheme`:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // restituisce: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // restituisce: "#000000"
```

Questo aggiorna il CSS `@media (prefers-color-scheme)` così come [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia). Non è necessario ricaricare la pagina.

`media` imposta il resto della mappa delle media feature, ad esempio la riduzione del movimento:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` e `media` condividono un'unica mappa. Il comando BiDi sostituisce l'intera mappa, quindi prevale la chiamata successiva. Il ripristino di uno dei due scope azzera la mappa.

`forcedColors` è un comando diverso. Imposta il tema forced-colors (`'light'` o `'dark'`), non la media feature `forced-colors`. Quella media feature rimane su `media` come `forcedColors: 'none' | 'active'`.

## User Agent {#user-agent}

Cambia lo user agent del browser tramite:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

Questo è l'override dello user agent del browser. Non si tratta di una proprietà `navigator.userAgent` modificata. I produttori di browser stanno progressivamente deprecando lo User Agent.

## Stato online {#online-state}

Porta offline il contesto di navigazione:

```ts
await browser.emulate('onLine', false)
```

`false` invia `emulation.setNetworkConditions` con `{ type: 'offline' }`. Fetch, WebSocket e WebTransport falliscono, e [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) si adegua. `true`, così come il ripristino dello scope, rimuove la condizione. Throughput e latenza restano gestiti da [`throttleNetwork`](/docs/api/browser/throttleNetwork). Le condizioni di rete BiDi supportano solo lo stato offline.

## Locale, fuso orario e touch {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` è un tag BCP 47. `timezone` è un nome IANA o un offset come `+02:00`. `touch` corrisponde a `maxTouchPoints` e deve essere un intero `>= 1`. Il ripristino di `touch` rimuove l'override. Non è possibile impostare `0`.

## Schermo, orientamento e layout {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` è l'area dello schermo esposta al web, non il viewport. `orientation.natural` è `'portrait'` o `'landscape'`. `orientation.type` è `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` o `'landscape-secondary'`.

`viewportMeta` accetta solo `true`. Il valore previsto dalla specifica è `true | null`, quindi non esiste `false`. Il ripristino lo rimuove. `textLayout` accetta solo `'mobile'`. `scripting` può essere solo disabilitato. La specifica non permette di forzare l'attivazione dello scripting. `scrollbar` è `'classic'` o `'overlay'`.

## Orologio {#clock}

Puoi modificare l'orologio di sistema del browser utilizzando il comando [`emulate`](/docs/emulation). Esso sovrascrive le funzioni globali native relative al tempo, consentendo di controllarle in modo sincrono tramite `clock.tick()` o l'oggetto clock restituito. Questo include il controllo di:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

L'orologio parte dall'epoca unix (timestamp 0). Ciò significa che quando istanzi un nuovo Date nella tua applicazione, avrà come data il 1° gennaio 1970 se non passi altre opzioni al comando `emulate`.

##### Esempio {#example}

Quando chiami `browser.emulate('clock', { ... })`, le funzioni globali vengono immediatamente sovrascritte per la pagina corrente e per tutte le pagine successive, ad esempio:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// restituisce "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// restituisce "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// restituisce "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// restituisce "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

Puoi modificare l'ora di sistema chiamando [`setSystemTime`](/docs/api/clock/setSystemTime) o [`tick`](/docs/api/clock/tick).

L'oggetto `FakeTimerInstallOpts` può avere le seguenti proprietà:

 ```ts
interface FakeTimerInstallOpts {
    // Installa i fake timer con l'epoca unix specificata
    // @default: 0
    now?: number | Date | undefined;

    // Un array con i nomi dei metodi e delle API globali da simulare. Per impostazione predefinita, WebdriverIO
    // non sostituisce `nextTick()` e `queueMicrotask()`. Ad esempio,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` simulerà solo
    // `setTimeout()` e `nextTick()`
    toFake?: FakeMethod[] | undefined;

    // Il numero massimo di timer che verranno eseguiti chiamando runAll() (predefinito: 1000)
    loopLimit?: number | undefined;

    // Indica a WebdriverIO di incrementare automaticamente il tempo simulato in base allo
    // scorrere del tempo di sistema reale (ad es. il tempo simulato verrà incrementato di 20ms per ogni 20ms
    // di variazione del tempo di sistema reale)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // Rilevante solo se usato con shouldAdvanceTime: true. Incrementa il tempo simulato di
    // advanceTimeDelta ms per ogni variazione di advanceTimeDelta ms nel tempo di sistema reale
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // Indica a FakeTimers di cancellare i timer 'nativi' (cioè non simulati) delegando ai
    // rispettivi handler. Questi non vengono cancellati per impostazione predefinita, il che può portare a
    // comportamenti inattesi se esistevano dei timer prima dell'installazione di FakeTimers.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Dispositivo {#device}

Il comando `emulate` supporta anche l'emulazione di un determinato dispositivo mobile o desktop. Questo non dovrebbe in alcun modo essere usato per il testing mobile, poiché i motori dei browser desktop differiscono da quelli mobile. Dovrebbe essere usato solo se la tua applicazione offre un comportamento specifico per dimensioni del viewport più piccole.

Per un dispositivo, WebdriverIO:

- imposta lo user agent dal descrittore
- imposta il viewport e il device scale factor
- imposta `maxTouchPoints` a `1` quando il descrittore prevede il touch, altrimenti rimuove il touch
- imposta il text layout mobile e il meta tag viewport quando il descrittore è mobile, altrimenti li rimuove

In Chrome ed Edge un dispositivo mobile non imposta il meta tag viewport. Con quell'override Chromium dispone gli elementi `position: fixed` in un riquadro quattro volte più grande del viewport. Se la tua pagina necessita del proprio meta tag viewport, ad esempio `width=1024`, chiama anche `browser.emulate('viewportMeta', true)`. In tal caso gli elementi fissi risultano di nuovo troppo grandi.

Non ricava una dimensione dello schermo o un orientamento dal nome del dispositivo. Il viewport non è `screen.width`. Usa gli scope `screen` e `orientation` per questi aspetti.

La modifica del viewport viene inviata al contesto di primo livello che era corrente quando è stato chiamato `emulate`. Il ripristino del dispositivo ridimensiona quel contesto, anche dopo il passaggio a un'altra finestra.

Se il browser rifiuta uno di questi comandi, vengono ripristinati user agent, viewport, touch, text layout e viewport meta precedenti e viene restituito l'errore. Uno user agent personalizzato o una dimensione impostata con `setViewport` non vengono sostituiti con un valore predefinito.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// testa la tua applicazione ...

// ripristina user agent, viewport, touch, text layout e viewport meta
await restore()
```

WebdriverIO mantiene un elenco fisso di [tutti i dispositivi definiti](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts).