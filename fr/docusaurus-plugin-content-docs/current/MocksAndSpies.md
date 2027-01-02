---
id: mocksandspies
title: Mocks et espions de requêtes
description: "Simulez les requêtes et réponses réseau dans vos tests avec browser.mock, interrompez des requêtes et inspectez les appels avec des espions."
---

WebdriverIO intègre la prise en charge de la modification des réponses réseau, ce qui vous permet de vous concentrer sur le test de votre application frontend sans avoir à configurer votre backend ou un serveur de mock. Vous pouvez définir des réponses personnalisées pour des ressources web comme les requêtes d'API REST dans votre test et les modifier dynamiquement.

:::info

Notez que l'utilisation de la commande `mock` nécessite la prise en charge de WebDriver Bidi. C'est généralement le cas lorsque vous exécutez des tests localement dans un navigateur basé sur Chromium ou sur Firefox, ainsi que si vous utilisez une Selenium Grid v4 ou supérieure. Si vous exécutez des tests dans le cloud, assurez-vous que votre fournisseur cloud prend en charge WebDriver Bidi.

:::

## Créer un mock {#creating-a-mock}

Avant de pouvoir modifier des réponses, vous devez d'abord définir un mock. Ce mock est décrit par l'URL de la ressource et peut être filtré par la [méthode de requête](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) ou par les [en-têtes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers). La ressource est mise en correspondance à l'aide d'un [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern), où `*` correspond à n'importe quelle séquence de caractères. Une URL sans protocole est comparée uniquement au chemin de la requête, donc `*/users/list` correspond à ce chemin sur n'importe quelle origine :

```js
// simuler toutes les ressources se terminant par "/users/list"
const userListMock = await browser.mock('*/users/list')

// ou vous pouvez spécifier le mock en filtrant les ressources par en-têtes ou
// code de statut, pour ne simuler que les requêtes réussies vers des ressources json
const strictMock = await browser.mock('*', {
    // simuler toutes les réponses json
    requestHeaders: { 'Content-Type': 'application/json' },
    // qui ont réussi
    statusCode: 200
})

// au lieu d'une chaîne, vous pouvez aussi passer un `URLPattern` ; le polyfill
// fonctionne également dans les environnements sans prise en charge native de URLPattern
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

Un seul `*` correspond à n'importe quels caractères, `/` compris. Dans un motif sous forme de chaîne, WebdriverIO transforme `**` en `*`, donc `'**/api/**'` équivaut à `'*/api/*'`.

Un second mock avec le même motif d'URL et les mêmes options de filtre remplace le premier : WebdriverIO restaure le premier mock, qui ne modifie donc plus les requêtes et n'enregistre plus les appels. Pour conserver les deux mocks, donnez-leur des options de filtre différentes. Par exemple, les chaînes `'**/users'` et `'*/users'` constituent le même mock, tandis que `'*/users'` et `'*/users'` avec `{ method: 'POST' }` constituent deux mocks.

:::

:::warning

WebdriverIO ne modifie pas un objet `URLPattern`. Dans un objet, utilisez un seul `*` : des jokers répétés avant du texte fixe, comme `{ pathname: '**/api/**' }`, peuvent rendre la correspondance très lente sur une URL longue qui ne correspond pas, et bloquer un test. Consultez l'[issue #13548](https://github.com/webdriverio/webdriverio/issues/13548).

Dans les tests de composants, utilisez un protocole et un nom d'hôte fixes pour que le trafic du runner reste en dehors de l'interception ; consultez [les mocks de requêtes dans les tests de composants](/docs/component-testing/mocking#requests).

:::

## Spécifier des réponses personnalisées {#specifying-custom-responses}

Une fois que vous avez défini un mock, vous pouvez définir des réponses personnalisées pour celui-ci. Ces réponses personnalisées peuvent être soit un objet pour répondre avec du JSON, soit un fichier local pour répondre avec une fixture personnalisée, soit une ressource web pour remplacer la réponse par une ressource provenant d'internet.

### Simuler des requêtes d'API {#mocking-api-requests}

Pour simuler des requêtes d'API dont vous attendez une réponse JSON, il vous suffit d'appeler `respond` sur l'objet mock avec un objet arbitraire que vous souhaitez renvoyer, par exemple :

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// affiche : "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

Vous pouvez également modifier les en-têtes de réponse ainsi que le code de statut en passant des paramètres de réponse de mock comme suit :

```js
mock.respond({ ... }, {
    // répondre avec le code de statut 404
    statusCode: 404,
    // fusionner les en-têtes de réponse avec les en-têtes suivants
    headers: { 'x-custom-header': 'foobar' }
})
```

Si vous souhaitez que le mock n'appelle pas du tout le backend, vous pouvez passer `false` pour l'option `fetchResponse`.

```js
mock.respond({ ... }, {
    // ne pas appeler le backend réel
    fetchResponse: false
})
```

`fetchResponse: false` n'appelle jamais le backend. Un mock créé avec un filtre `statusCode` ou `responseHeaders` a besoin de cette réponse pour déterminer s'il correspond, donc `respond()` et `respondOnce()` lèvent une erreur si vous les combinez. Supprimez le filtre de réponse, ou laissez `fetchResponse` non défini afin que le mock puisse lire la réponse du backend puis la remplacer.

Il est recommandé de stocker les réponses personnalisées dans des fichiers de fixtures afin de pouvoir simplement les importer dans votre test comme suit :

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### Simuler des ressources texte {#mocking-text-resources}

Si vous souhaitez modifier des ressources texte comme des fichiers JavaScript, CSS ou d'autres ressources textuelles, vous pouvez simplement passer un chemin de fichier et WebdriverIO remplacera la ressource originale par celui-ci, par exemple :

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// ou répondre avec votre JS personnalisé
scriptMock.respond('alert("I am a mocked resource")')
```

### Rediriger des ressources web {#redirect-web-resources}

Vous pouvez aussi simplement remplacer une ressource web par une autre ressource web si la réponse souhaitée est déjà hébergée sur le web. Cela fonctionne avec des ressources de page individuelles ainsi qu'avec une page web elle-même, par exemple :

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // renvoie "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"
```

### Réponses dynamiques {#dynamic-responses}

Si votre réponse de mock dépend de la réponse de la ressource originale, vous pouvez également modifier dynamiquement la ressource en passant une fonction qui reçoit la réponse originale en paramètre et définit le mock en fonction de la valeur de retour, par exemple :

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // remplacer le contenu des todos par leur numéro dans la liste
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// renvoie
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## Interrompre des mocks {#aborting-mocks}

Au lieu de renvoyer une réponse personnalisée, vous pouvez aussi simplement interrompre la requête avec l'une des erreurs HTTP suivantes :

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

C'est très utile si vous souhaitez bloquer des scripts tiers de votre page qui ont une influence négative sur votre test fonctionnel. Vous pouvez interrompre un mock en appelant simplement `abort` ou `abortOnce`, par exemple :

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## Espions {#spies}

Chaque mock est automatiquement un espion qui compte le nombre de requêtes que le navigateur a effectuées vers cette ressource. Si vous n'appliquez pas de réponse personnalisée ou de motif d'interruption au mock, il continue avec la réponse par défaut que vous recevriez normalement. Cela vous permet de vérifier combien de fois le navigateur a effectué la requête, par exemple vers un certain endpoint d'API.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // renvoie 0

// inscrire l'utilisateur
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// vérifier si la requête d'API a été effectuée
expect(mock.calls.length).toBe(1)

// vérifier la réponse
expect(mock.calls[0].body).toEqual({ success: true })
```

Si vous devez attendre qu'une requête correspondante ait reçu une réponse, utilisez `mock.waitForResponse(options)`. Consultez la référence de l'API : [waitForResponse](/docs/api/mock/waitForResponse).

## Multi-remote {#multi-remote}

Sur un navigateur [multi-remote](/docs/multiremote), `mock()` renvoie un `MultiRemoteMock` plutôt qu'un seul `Mock`. Les méthodes telles que `respond()` et `restore()` s'exécutent sur chaque instance. `waitForResponse()` attend que chaque instance ait une réponse correspondante. Les requêtes capturées restent sur le mock de ce navigateur :

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// inscrire un utilisateur dans chaque navigateur pour que chaque session envoie la requête
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances` liste ces noms dans l'ordre de création des mocks. `getInstance` lève l'erreur `Multi-remote object has no instance named "<name>"` lorsque le nom ne figure pas dans cette liste. Un mock créé à partir de `browser.select('myFirefoxBrowser', 'myChromeBrowser')` liste Firefox en premier, ce qui peut différer de `browser.instances`.

Pour simuler un seul navigateur, appelez `mock()` sur cette instance :

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```