---
id: mock
title: Το Αντικείμενο Mock
description: Το αντικείμενο mock αναπαριστά ένα network mock και περιέχει πληροφορίες για τα αιτήματα που ταιριάζουν με τα δοσμένα url και filterOptions.
---

Το αντικείμενο mock είναι ένα αντικείμενο που αναπαριστά ένα network mock και περιέχει πληροφορίες σχετικά με τα αιτήματα που ταίριαζαν με τα δοσμένα `url` και `filterOptions`. Μπορείτε να το λάβετε χρησιμοποιώντας την εντολή [`mock`](/docs/api/browser/mock).

:::info

Σημειώστε ότι η χρήση της εντολής `mock` απαιτεί υποστήριξη για το πρωτόκολλο Chrome DevTools.
Αυτή η υποστήριξη παρέχεται αν εκτελείτε τα tests τοπικά σε browser βασισμένο στο Chromium ή αν
χρησιμοποιείτε Selenium Grid v4 ή νεότερο. Αυτή η εντολή __δεν__ μπορεί να χρησιμοποιηθεί κατά την εκτέλεση
αυτοματοποιημένων tests στο cloud. Μάθετε περισσότερα στην ενότητα [Πρωτόκολλα Αυτοματοποίησης](/docs/automationProtocols).

:::

Μπορείτε να διαβάσετε περισσότερα σχετικά με το mocking αιτημάτων και αποκρίσεων στο WebdriverIO στον οδηγό μας [Mocks και Spies](/docs/mocksandspies).

## Multi-remote {#multi-remote}

Σε έναν [multi-remote](/docs/multiremote) browser, η [`browser.mock()`](/docs/api/browser/mock) επιστρέφει ένα `MultiRemoteMock` αντί για αυτό το αντικείμενο. Το `instances` παραθέτει τα ονόματα των browsers και το `getInstance(name)` επιστρέφει το `Mock` για αυτόν τον browser. Οι `respond()`, `restore()` και οι υπόλοιπες μέθοδοι παρακάτω εκτελούνται σε κάθε instance. Το `calls` παραμένει στο mock κάθε instance: `mock.getInstance('myChromeBrowser').calls`.

Το `getInstance` πετάει το σφάλμα `Multi-remote object has no instance named "<name>"` όταν το `name` δεν είναι ένα από τα `instances`.

## Ιδιότητες {#properties}

Ένα αντικείμενο mock περιέχει τις ακόλουθες ιδιότητες:

| Όνομα | Τύπος | Λεπτομέρειες |
| ---- | ---- | ------- |
| `url` | `String` | Το url που δόθηκε στην εντολή mock |
| `filterOptions` | `Object` | Οι επιλογές φιλτραρίσματος πόρων που δόθηκαν στην εντολή mock |
| `browser` | `Object` | Το [Αντικείμενο Browser](/docs/api/browser) που χρησιμοποιήθηκε για τη λήψη του αντικειμένου mock. |
| `calls` | `Object[]` | Πληροφορίες σχετικά με τα αιτήματα του browser που ταιριάζουν, οι οποίες περιέχουν ιδιότητες όπως `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` και `body` |

## Μέθοδοι {#methods}

Τα αντικείμενα mock παρέχουν διάφορες εντολές, που παρατίθενται στην ενότητα `mock`, οι οποίες επιτρέπουν στους χρήστες να τροποποιήσουν τη συμπεριφορά του αιτήματος ή της απόκρισης.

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

Το αντικείμενο mock είναι ένας EventEmitter και εκπέμπονται ορισμένα events για τις περιπτώσεις χρήσης σας.

Ακολουθεί μια λίστα με τα events.

### `request` {#request}

Αυτό το event εκπέμπεται όταν ξεκινά ένα αίτημα δικτύου που ταιριάζει με τα μοτίβα του mock. Το αίτημα περνιέται στο callback του event.

Interface αιτήματος:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

Αυτό το event εκπέμπεται όταν η απόκριση δικτύου αντικαθίσταται με [`respond`](/docs/api/mock/respond) ή [`respondOnce`](/docs/api/mock/respondOnce). Η απόκριση περνιέται στο callback του event.

Interface απόκρισης:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

Αυτό το event εκπέμπεται όταν το αίτημα δικτύου ακυρώνεται με [`abort`](/docs/api/mock/abort) ή [`abortOnce`](/docs/api/mock/abortOnce). Η αποτυχία περνιέται στο callback του event.

Interface αποτυχίας:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

Αυτό το event εκπέμπεται όταν προστίθεται ένα νέο ταίριασμα, πριν από το `continue` ή το `overwrite`. Το ταίριασμα περνιέται στο callback του event.

Interface ταιριάσματος:
```ts
interface MatchEvent {
    url: string // URL αιτήματος (χωρίς fragment).
    urlFragment?: string // Fragment του ζητούμενου URL που ξεκινά με hash, αν υπάρχει.
    method: string // Μέθοδος αιτήματος HTTP.
    headers: Record<string, string> // Headers αιτήματος HTTP.
    postData?: string // Δεδομένα αιτήματος HTTP POST.
    hasPostData?: boolean // True όταν το αίτημα έχει δεδομένα POST.
    mixedContentType?: MixedContentType // Ο τύπος mixed content export του αιτήματος.
    initialPriority: ResourcePriority // Προτεραιότητα του αιτήματος πόρου τη στιγμή που αποστέλλεται το αίτημα.
    referrerPolicy: ReferrerPolicy // Η πολιτική referrer του αιτήματος, όπως ορίζεται στο https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Αν φορτώνεται μέσω link preload.
    body: string | Buffer | JsonCompatible // Σώμα απόκρισης του πραγματικού πόρου.
    responseHeaders: Record<string, string> // Headers απόκρισης HTTP.
    statusCode: number // Κωδικός κατάστασης απόκρισης HTTP.
    mockedResponse?: string | Buffer // Αν το mock που εκπέμπει το event τροποποίησε επίσης την απόκρισή του.
}
```

### `continue` {#continue}

Αυτό το event εκπέμπεται όταν η απόκριση δικτύου ούτε αντικαταστάθηκε ούτε διακόπηκε, ή αν η απόκριση είχε ήδη σταλεί από άλλο mock. Το `requestId` περνιέται στο callback του event.

## Ποιο mock απαντά σε ένα αίτημα {#which-mock-answers-a-request}

Πολλά mocks μπορούν να ταιριάζουν με ένα αίτημα. Σε κάθε φάση του αιτήματος (πριν σταλεί το αίτημα και όταν ξεκινά η απόκριση), ένα mock ενεργεί σε αυτό, με την εξής σειρά:

1. Ένα mock που ενεργεί (`respond`, `abort`, `request`) υπερισχύει ενός mock που απλώς αφήνει το αίτημα να περάσει, όπως ένα spy ή ένα mock που έχει εξαντλήσει τις κλήσεις `once`.
2. Ένα mock ενός tab ή ενός παράλληλου test υπερισχύει ενός mock σε επίπεδο session από το `browser.mock()`.
3. Κερδίζει το mock που δημιουργήθηκε πρώτο.

Τα υπόλοιπα mocks εκπέμπουν `continue` για αυτό το αίτημα. Ένα `abort()` που υποχωρεί και αποτυγχάνει το αίτημα όταν ξεκινά η απόκριση εκπέμπει αντί αυτού `fail`.

Κάθε φάση έχει τον δικό της νικητή, οπότε δύο mocks μπορούν να ενεργήσουν σε ένα αίτημα. Για παράδειγμα, μια αντικατάσταση `request()` ενός tab μπορεί να αλλάξει το αίτημα και στη συνέχεια ένα `respond()` σε επίπεδο session μπορεί να αντικαταστήσει την απόκριση.

Το `browser.mock()` αντικαθιστά ένα υπάρχον mock μόνο όταν ο ορισμός του URL και το εύρος (σε επίπεδο session, tab ή παράλληλου test) είναι ίδια.

Αν ένα mock περιμένει την απόκριση (για παράδειγμα με ένα φίλτρο `statusCode`) και η απόκριση δεν ταιριάζει, στον Chrome απαντά το επόμενο mock σε αυτή τη σειρά. Στον Firefox, ένα mock που περιμένει την απόκριση δεν μπορεί να στείλει body αφού το αίτημα έχει αναχωρήσει. Υποχωρεί σε ένα mock που απαντά νωρίς και το WebdriverIO καταγράφει μία προειδοποίηση για κάθε τέτοιο mock.

Ένα mock που υποχωρεί πριν σταλεί το αίτημα αφήνει το αίτημα να φτάσει στον server. Η αντικατάσταση `request()` ή `redirect()` του δεν εφαρμόζεται σε αυτό το αίτημα. Αυτό ισχύει επίσης για ένα `abort()` και για ένα `respond()` με `fetchResponse: false`. Όταν ένα τέτοιο `respond()` απαντά κατά την απόκριση, στέλνει την κατάσταση 200 ή την επιλογή `statusCode` του. Στον Firefox, δεν μπορεί να στείλει body κατά την απόκριση, οπότε περνά η πραγματική απόκριση. Στον Chrome, ένα `abort()` σε επίπεδο session που υποχωρεί σε ένα mock που περιμένει την απόκριση αποτυγχάνει το αίτημα μόνο αφού απαντήσει ο server και μόνο όταν η απόκριση δεν ταιριάζει με το φίλτρο αυτού του mock. Η ίδια μεταβίβαση ισχύει μεταξύ δύο mocks `browser.mock()` όταν το παλαιότερο περιμένει την απόκριση. Στον Firefox, το `abort()` κερδίζει πριν σταλεί το αίτημα.

Αν μια συνάρτηση φίλτρου ή ένας handler του event `request` ενός mock που ταιριάζει πετάξει σφάλμα, το WebdriverIO καταγράφει το σφάλμα και αποτυγχάνει το αίτημα.

Αυτή η σειρά ισχύει για τα mocks ενός αντικειμένου browser. Δύο clients `attach()` του ίδιου session δεν τη μοιράζονται: ένα mock του ενός client δεν υποχωρεί σε ένα mock του άλλου client. Όμως ένα `browser.mock()` με τον ίδιο ορισμό URL σε έναν client αντικαθιστά το mock του άλλου client, επειδή και οι δύο clients χρησιμοποιούν το ίδιο session.

## Παραδείγματα {#examples}

Λήψη του αριθμού των εκκρεμών αιτημάτων:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // είναι σημαντικό να ταιριάζουν όλα τα αιτήματα, διαφορετικά η τιμή που προκύπτει μπορεί να είναι πολύ παραπλανητική.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Πέταγμα σφάλματος σε αποτυχία δικτύου 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // αναμονή εδώ, επειδή ορισμένα αιτήματα μπορεί να είναι ακόμα σε εκκρεμότητα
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

Προσδιορισμός του αν χρησιμοποιήθηκε η τιμή απόκρισης του mock:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // ενεργοποιείται για το πρώτο αίτημα προς '**/foo/**'
}).on('continue', () => {
    // ενεργοποιείται για τα υπόλοιπα αιτήματα προς '**/foo/**'
})

secondMock.on('continue', () => {
    // ενεργοποιείται για το πρώτο αίτημα προς '**/foo/bar/**'
}).on('overwrite', () => {
    // ενεργοποιείται για τα υπόλοιπα αιτήματα προς '**/foo/bar/**'
})
```

Σε αυτό το παράδειγμα, το `firstMock` ορίστηκε πρώτο και έχει μία κλήση `respondOnce`, οπότε η τιμή απόκρισης του `secondMock` δεν θα χρησιμοποιηθεί για το πρώτο αίτημα. Αφού το `firstMock` χρησιμοποιήσει την απόκρισή του, απλώς αφήνει τα αιτήματα να περάσουν, οπότε η τιμή απόκρισης του `secondMock` χρησιμοποιείται για τα υπόλοιπα.