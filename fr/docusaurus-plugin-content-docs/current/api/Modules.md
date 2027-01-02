---
id: modules
title: Modules
description: Découvrez les modules publiés par WebdriverIO (webdriver, devtools, webdriverio, @wdio/cli, @wdio/browser-runner) et leurs API pour créer votre propre framework d'automatisation.
---

WebdriverIO publie divers modules sur NPM et d'autres registres, que vous pouvez utiliser pour créer votre propre framework d'automatisation. Consultez davantage de documentation sur les types de configuration de WebdriverIO [ici](/docs/setuptypes).

## `webdriver` et `devtools` {#webdriver-and-devtools}

Les paquets de protocole ([`webdriver`](https://www.npmjs.com/package/webdriver) et [`devtools`](https://www.npmjs.com/package/devtools)) exposent une classe à laquelle sont attachées les fonctions statiques suivantes, qui vous permettent d'initier des sessions :

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Démarre une nouvelle session avec des capacités spécifiques. En fonction de la réponse de la session, des commandes issues de différents protocoles seront fournies.

##### Paramètres {#paramaters}

- `options` : [Options WebDriver](/docs/configuration#webdriver-options)
- `modifier` : fonction permettant de modifier l'instance du client avant qu'elle ne soit renvoyée
- `userPrototype` : objet de propriétés permettant d'étendre le prototype de l'instance
- `customCommandWrapper` : fonction permettant d'encapsuler des fonctionnalités autour des appels de fonction

##### Retourne {#returns}

- Objet [Browser](/docs/api/browser)

##### Exemple {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

S'attache à une session WebDriver ou DevTools en cours d'exécution.

##### Paramètres {#paramaters-1}

- `attachInstance` : instance à laquelle attacher une session, ou au moins un objet avec une propriété `sessionId` (par ex. `{ sessionId: 'xxx' }`)
- `modifier` : fonction permettant de modifier l'instance du client avant qu'elle ne soit renvoyée
- `userPrototype` : objet de propriétés permettant d'étendre le prototype de l'instance
- `customCommandWrapper` : fonction permettant d'encapsuler des fonctionnalités autour des appels de fonction

##### Retourne {#returns-1}

- Objet [Browser](/docs/api/browser)

##### Exemple {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Recharge une session à partir de l'instance fournie.

##### Paramètres {#paramaters-2}

- `instance` : instance du paquet à recharger

##### Exemple {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

De la même manière que pour les paquets de protocole (`webdriver` et `devtools`), vous pouvez également utiliser les API du paquet WebdriverIO pour gérer les sessions. Les API peuvent être importées via `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` et offrent les fonctionnalités suivantes :

#### `remote(options, modifier)` {#remoteoptions-modifier}

Démarre une session WebdriverIO. L'instance contient toutes les commandes du paquet de protocole, mais avec des fonctions d'ordre supérieur supplémentaires, voir la [documentation de l'API](/docs/api).

##### Paramètres {#paramaters-3}

- `options` : [Options WebdriverIO](/docs/configuration#webdriverio)
- `modifier` : fonction permettant de modifier l'instance du client avant qu'elle ne soit renvoyée

##### Retourne {#returns-2}

- Objet [Browser](/docs/api/browser)

##### Exemple {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

S'attache à une session WebdriverIO en cours d'exécution.

##### Paramètres {#paramaters-4}

- `attachOptions` : instance à laquelle attacher une session, ou au moins un objet avec une propriété `sessionId` (par ex. `{ sessionId: 'xxx' }`)

##### Retourne {#returns-3}

- Objet [Browser](/docs/api/browser)

##### Exemple {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Initialise une instance multi-remote qui vous permet de contrôler plusieurs sessions au sein d'une seule instance. Consultez nos [exemples multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) pour des cas d'utilisation concrets.

##### Paramètres {#paramaters-5}

- `multiRemoteOptions` : un objet dont les clés représentent le nom du navigateur et leurs [Options WebdriverIO](/docs/configuration#webdriverio).

##### Retourne {#returns-4}

- Objet [Browser](/docs/api/browser)

##### Exemple {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// renvoie ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Attache une instance multi-remote à des sessions déjà en cours d'exécution, par exemple pour réutiliser les sessions d'un appel `multiRemote` précédent. Si l'une des instances ne parvient pas à s'attacher, la fonction est rejetée avec cette erreur et les sessions restent ouvertes : elles appartiennent à l'appelant. Les instances qui se sont attachées ferment leur connexion WebDriver Bidi.

##### Paramètres {#paramaters-6}

- `attachOptions` : un objet dont les clés représentent le nom du navigateur et les options [`attach`](#attachattachoptions) de leur session (au moins `sessionId`)
- `automationProtocol` (facultatif) : protocole d'automatisation de l'instance multi-remote, comme pour `multiRemote`

##### Retourne {#returns-5}

- Objet [Browser](/docs/api/browser) contenant les instances attachées, dans l'ordre de `attachOptions`

##### Exemple {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

Un objet contenant des constantes de caractères spéciaux à utiliser avec la commande [`browser.keys`](/docs/api/browser/keys). Ces constantes représentent des touches spéciales pouvant être envoyées au navigateur, telles que `Enter`, `Tab`, `Escape`, les touches fléchées, les touches de fonction, et plus encore.

##### Exemple {#example-7}

```js
import { Key } from 'webdriverio'

// Appuyer sur la touche Entrée
await browser.keys(Key.Enter)

// Utiliser Ctrl+A pour tout sélectionner (fonctionne sur toutes les plateformes)
await browser.keys([Key.Ctrl, 'a'])

// Naviguer avec les touches fléchées
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Touches disponibles {#available-keys}

Les touches spéciales suivantes sont disponibles via l'objet `Key` :

**Touches de modification :**

| Constante | Description |
|----------|-------------|
| `Key.Ctrl` | Touche Contrôle multiplateforme (Commande sur Mac, Contrôle sur Windows/Linux) |
| `Key.Control` | Touche Contrôle |
| `Key.Shift` | Touche Maj |
| `Key.Alt` | Touche Alt |
| `Key.Command` | Touche Commande (Mac) |
| `Key.NULL` | Touche nulle/de relâchement — relâche toutes les touches de modification actuellement maintenues |

**Touches de navigation :**

| Constante | Description |
|----------|-------------|
| `Key.Cancel` | Touche Annuler |
| `Key.Help` | Touche Aide |
| `Key.Backspace` | Touche Retour arrière |
| `Key.Tab` | Touche Tabulation |
| `Key.Clear` | Touche Effacer |
| `Key.Return` | Touche Retour |
| `Key.Enter` | Touche Entrée |
| `Key.Pause` | Touche Pause |
| `Key.Escape` | Touche Échap |
| `Key.Space` | Touche Espace |
| `Key.PageUp` | Touche Page précédente |
| `Key.PageDown` | Touche Page suivante |
| `Key.End` | Touche Fin |
| `Key.Home` | Touche Début |
| `Key.ArrowLeft` | Touche Flèche gauche |
| `Key.ArrowUp` | Touche Flèche haut |
| `Key.ArrowRight` | Touche Flèche droite |
| `Key.ArrowDown` | Touche Flèche bas |
| `Key.Insert` | Touche Insérer |
| `Key.Delete` | Touche Supprimer |

**Touches de caractères :**

| Constante | Description |
|----------|-------------|
| `Key.Semicolon` | Touche Point-virgule |
| `Key.Equals` | Touche Égal |

**Touches du pavé numérique :**

| Constante | Description |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Pavé numérique 0-9 |
| `Key.Multiply` | Multiplication (pavé numérique) |
| `Key.Add` | Addition (pavé numérique) |
| `Key.Separator` | Séparateur (pavé numérique) |
| `Key.Subtract` | Soustraction (pavé numérique) |
| `Key.Decimal` | Décimale (pavé numérique) |
| `Key.Divide` | Division (pavé numérique) |

**Touches de fonction :**

| Constante | Description |
|----------|-------------|
| `Key.F1` - `Key.F12` | Touches de fonction F1 à F12 |

**Autres touches :**

| Constante | Description |
|----------|-------------|
| `Key.ZenkakuHankaku` | Touche Zenkaku/Hankaku (japonais) |

:::info Touches de modification multiplateformes

La constante `Key.Ctrl` offre un moyen pratique d'utiliser le modificateur « contrôle » sur différents systèmes d'exploitation. Sur macOS, elle correspond à la touche `Command`, tandis que sur Windows et Linux, elle correspond à la touche `Control`. C'est utile lors de l'écriture de tests devant fonctionner sur plusieurs plateformes, par exemple pour les opérations de sélection totale (`Ctrl+A`), de copie (`Ctrl+C`) ou de collage (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Au lieu d'appeler la commande `wdio`, vous pouvez également inclure le lanceur de tests en tant que module et l'exécuter dans un environnement arbitraire. Pour cela, vous devez importer le paquet `@wdio/cli` en tant que module, comme ceci :

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

Ensuite, créez une instance du lanceur et exécutez le test.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

Le constructeur de la classe `Launcher` attend l'URL du fichier de configuration, ainsi qu'un objet `opts` contenant des paramètres qui remplaceront ceux de la configuration.

##### Paramètres {#paramaters-7}

- `configPath` : chemin vers le fichier `wdio.conf.js` à exécuter
- `opts` : arguments ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) permettant de remplacer les valeurs du fichier de configuration

##### Exemple {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

La commande `run` renvoie une [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Celle-ci est résolue si les tests se sont exécutés avec succès ou ont échoué, et elle est rejetée si le lanceur n'a pas pu démarrer l'exécution des tests.

## `@wdio/browser-runner` {#wdiobrowser-runner}

Lorsque vous exécutez des tests unitaires ou de composants à l'aide du [browser runner](/docs/runner#browser-runner) de WebdriverIO, vous pouvez importer des utilitaires de mocking pour vos tests, par exemple :

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Les exports nommés suivants sont disponibles :

#### `fn` {#fn}

Fonction mock, voir plus de détails dans la [documentation officielle de Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Fonction espion, voir plus de détails dans la [documentation officielle de Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Méthode permettant de simuler (mocker) un fichier ou un module de dépendance.

##### Paramètres {#paramaters-8}

- `moduleName` : soit un chemin relatif vers le fichier à simuler, soit un nom de module.
- `factory` : fonction renvoyant la valeur simulée (facultatif)

##### Exemple {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

Annule la simulation d'une dépendance définie dans le répertoire de mocks manuels (`__mocks__`).

##### Paramètres {#paramaters-9}

- `moduleName` : nom du module dont la simulation doit être annulée.

##### Exemple {#example-10}

```js
unmock('lodash')
```