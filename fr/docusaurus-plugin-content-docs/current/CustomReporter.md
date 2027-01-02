---
id: customreporter
title: Reporter personnalisé
description: "Créez un reporter personnalisé pour le testrunner WDIO à partir de @wdio/reporter, gérez les événements du runner et publiez-le sur NPM."
---

Vous pouvez écrire votre propre reporter personnalisé pour le test runner WDIO, adapté à vos besoins. Et c'est facile !

Il vous suffit de créer un module node qui hérite du package `@wdio/reporter`, afin qu'il puisse recevoir les messages du test.

La configuration de base devrait ressembler à ceci :

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * faire en sorte que le reporter écrive par défaut dans le flux de sortie
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Pour utiliser ce reporter, il vous suffit de l'assigner à la propriété `reporter` de votre configuration.


Votre fichier `wdio.conf.js` devrait ressembler à ceci :

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * utiliser la classe de reporter importée
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * utiliser le chemin absolu vers le reporter
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Vous pouvez également publier le reporter sur NPM afin que tout le monde puisse l'utiliser. Nommez le package comme les autres reporters `wdio-<reportername>-reporter`, et ajoutez-lui des mots-clés comme `wdio` ou `wdio-reporter`.

## Gestionnaire d'événements {#event-handler}

Vous pouvez enregistrer un gestionnaire d'événements pour plusieurs événements déclenchés pendant les tests. Tous les gestionnaires suivants recevront des payloads contenant des informations utiles sur l'état et la progression en cours.

La structure de ces objets payload dépend de l'événement, et elle est unifiée entre les frameworks (Mocha, Jasmine, Cucumber et Vitest). Une fois que vous avez implémenté un reporter personnalisé, il devrait fonctionner pour tous les frameworks.

La liste suivante contient toutes les méthodes possibles que vous pouvez ajouter à votre classe de reporter :

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // expérimental, voir « Reporters et tests parallèles »
    onSuiteRetry() {}
    onUnitStart() {} // expérimental, voir l'API des unités
    onUnitRetry() {} // expérimental, voir l'API des unités
    onUnitEnd() {} // expérimental, voir l'API des unités
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Les noms des méthodes sont assez explicites.

Après `onTestPass`, `onTestFail`, `onTestSkip` ou `onTestPending`, chaque framework appelle `onTestEnd` pour le même test : Cucumber aussi, pour chaque step (ou chaque scénario avec `scenarioLevelReporter`). Lorsqu'un test est relancé, sa tentative échouée se termine par `onTestRetry` et ne reçoit pas de `onTestEnd`. Avec Cucumber au niveau des steps, c'est le scénario qui est relancé : le step qui échoue reçoit `onTestRetry` au lieu de `onTestFail`, chaque step de la tentative échouée se termine par `onTestEnd` comme d'habitude, et `onSuiteRetry` démarre la tentative suivante et retire les steps de la tentative échouée de `this.counts` (`this.counts.hooks` conserve les hooks de chaque tentative, comme pour un retry Mocha). `onSuiteRetry` voit le nouveau `suite.retries` ainsi que les tests et hooks de la tentative échouée ; la classe de base les efface ensuite. Terminez votre traitement pour un test dans `onTestEnd`, et non dans les méthodes de résultat. Un `BeforeAll` ou `AfterAll` Cucumber s'exécute une seule fois, en dehors de tout scénario : il arrive sous forme de `onHookStart` lorsqu'il démarre et de `onHookEnd` lorsqu'il se termine (avec `error` lorsqu'il échoue), sous la suite de la feature, avec `hookKind` `beforeAll` / `afterAll` et `hookSuiteUid` défini sur l'uid de la feature. Un hook réussi arrive aussi, de sorte que les commandes et les logs de son corps lui appartiennent. Les propres hooks `beforeFeature` / `afterFeature` de WebdriverIO n'envoient aucun événement de hook.

Pour afficher quelque chose lors d'un événement donné, utilisez la méthode `this.write(...)`, fournie par la classe parente `WDIOReporter`. Elle envoie le contenu soit vers `stdout`, soit vers un fichier de log (selon les options du reporter).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Notez que vous ne pouvez en aucun cas différer l'exécution des tests.

Tous les gestionnaires d'événements doivent exécuter des routines synchrones (sinon vous rencontrerez des situations de concurrence).

N'oubliez pas de consulter la [section d'exemples](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) où vous trouverez un exemple de reporter personnalisé qui affiche le nom de chaque événement.

Si vous avez implémenté un reporter personnalisé qui pourrait être utile à la communauté, n'hésitez pas à ouvrir une Pull Request afin que nous puissions rendre le reporter accessible au public !

De plus, si vous exécutez le testrunner WDIO via l'interface `Launcher`, vous ne pouvez pas appliquer un reporter personnalisé sous forme de fonction comme suit :

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // cela ne fonctionnera PAS, car CustomReporter n'est pas sérialisable
    reporters: ['dot', CustomReporter]
})
```

## Reporters et tests parallèles {#reporters-and-parallel-tests}

Avec les [tests parallèles dans un fichier de spec](./ParallelTests.md), les tests d'un même fichier de spec se chevauchent : le `onTestStart` d'un test peut arriver avant le `onTestEnd` d'un autre, et les commandes de différents tests s'entremêlent. `WDIOReporter` gère cela pour vous. En mode parallèle, les événements du framework transportent deux champs supplémentaires :

- `parentUid` sur `suite:start`, `hook:start` et `test:start` : l'uid de la suite propriétaire (`null` pour une suite de premier niveau). Le reporter ajoute la suite, le hook ou le test à cette suite, et non à la suite qui a démarré en dernier.
- `contextId` sur les événements de test et de commande : le contexte de navigation du test. Le reporter ajoute la sortie des commandes au test qui s'est exécuté dans ce contexte. Avec Vitest, tous les tests d'un fichier de spec contenant un test concurrent (`test.concurrent`, `describe.concurrent`) ont un `contextId` : l'id du test Vitest, et non un contexte de navigation.

Les stats de test, de hook et de suite conservent ces champs lorsque l'événement les possède : dans `onTestEnd(test)`, `test.contextId` est le contexte de navigation du test et `test.parentUid` l'uid de sa suite. Sans le mode parallèle, les stats n'ont pas ces propriétés.

Les arbres `suites`, `tests` et `hooks` du reporter sont donc corrects. Si votre reporter conserve son propre état, indexez-le par l'`uid` du test ou de la suite au lieu de suivre un unique test courant.

Une sortie qui arrive sans événement, comme une sortie console ou un événement `process.emit` personnalisé, n'a pas d'`uid`. Appelez `this.getContextTest()` pour obtenir le test dont le contexte de navigation l'a écrite. En mode parallèle, elle renvoie le test qui a démarré en dernier dans ce contexte, y compris après son `test:end`, lorsque ses hooks `afterEach` et `after` s'exécutent, et `undefined` lorsqu'aucun test n'a démarré dans ce contexte ou après son `context:end` ; sans le mode parallèle, elle renvoie le test qui a démarré en dernier. Les hooks `before()` d'un test parallèle s'exécutent avant son `test:start`, donc aucun test ne possède encore le contexte ; `this.getContextId()` renvoie l'id brut du contexte, qui reste le même pendant tout le test.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Certains frameworks comptent l'erreur d'un hook échoué une seule fois, comme l'échec d'un test. Vitest procède ainsi pour `beforeEach` et `afterEach` : le test échoue avec l'erreur du hook. Un tel hook possède `hook.failedTestUid`, l'uid de ce test, et le test possède également l'erreur (dans `test.errors`, à côté de sa propre erreur, lorsque le corps du test a également échoué). Affichez le hook comme échoué, mais ne le comptez pas comme un échec supplémentaire. Les hooks d'une tentative que Vitest relance (`retry`) ont aussi `hook.retried === true` ; l'erreur de cette tentative se trouve sur son `test:retry` (`onTestRetry`), et ses stats de test ont `test.retried === true` (avec tous les frameworks). Pour compter les échecs, utilisez le helper `hookCountsAsFailure(hook)` de `@wdio/reporter` et ignorez les tests ayant `test.retried`, afin que votre reporter suive la même règle que les reporters WebdriverIO :

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // une tentative relancée ne compte pas : son test:retry arrive à la place de test:fail
    }
}
```

`failedTestUid`, `retried` et `hookCountsAsFailure` sont expérimentaux.

Les hooks `afterEach` et `after` d'un test parallèle s'exécutent après son `test:end`. Pour savoir quand un contexte est terminé, utilisez `onContextEnd(payload)`. Elle est appelée après le dernier hook du test (avec Cucumber : après les hooks `After` de la dernière tentative du scénario), et le contexte n'envoie plus d'événements ensuite. Le payload contient `cid`, `specs`, `uid` (le dernier test du contexte ; pour un scénario Cucumber sans step, le scénario) et `contextId`. C'est là que vous devez fermer ou écrire ce que votre reporter conserve pour ce contexte.

:::warning Expérimental

`context:end` et `onContextEnd` sont expérimentaux : seuls le `parallelMode` de Mocha et de Cucumber ainsi que les tests concurrents de Vitest les envoient pour l'instant, et le nom et le payload peuvent changer.

:::

### Unités {#units}

Une unité est un test ou un scénario avec toutes ses tentatives. En mode parallèle, une unité est un contexte de navigation, de son premier événement jusqu'à `context:end`. Dans une exécution séquentielle, une unité est un test, ou un scénario Cucumber (au niveau des steps, la suite du scénario). L'unité est la clé à utiliser pour l'état par test d'un reporter, dans les deux modes.

Un `ReporterUnit` possède ces champs :

| Champ | Description |
|-------|-------------|
| `contextId` | Le contexte de navigation d'une unité parallèle. `undefined` dans une exécution séquentielle. |
| `stats` | Le scénario (Cucumber au niveau des steps) ou le test. `undefined` avant son démarrage, par exemple dans un hook `before all` en `parallelMode` Mocha (son unité s'ouvre à `hook:start`). |
| `test` | Le test ou le step qui a démarré en dernier dans l'unité. |
| `attempt` | `0` pour la première tentative. Il change au début de la tentative suivante : au `test:start` suivant, ou à `suite:retry` pour un scénario Cucumber au niveau des steps. |
| `ended` | `true` à partir de `onUnitEnd`. |

Le reporter appelle ces méthodes. Dans celles-ci, `getContextUnit()`, `unitState()` et `attemptState()` utilisent l'unité de l'événement :

- `onUnitStart(unit)` : au premier événement d'un contexte parallèle (un `test:start`, un `test:pending` ou un `suite:start` de scénario dans un contexte terminé démarre une nouvelle unité), ou à un test ou scénario séquentiel.
- `onUnitRetry(unit)` : une tentative a échoué et est relancée (`test:retry`, `suite:retry`). Elle arrive avant que la classe de base n'efface les stats de la tentative.
- `onUnitEnd(unit)` : à `context:end`. Dans une exécution séquentielle, après les hooks `afterEach` du test (au prochain événement de hook, de test ou de suite), ou au `suite:end` du scénario. Un test sans `test:end` se termine lorsque l'unité suivante démarre ou à la fin de sa suite. Sinon, l'unité se termine à `runner:end`. `onUnitEnd` arrive après `onContextEnd` et après le `onSuiteEnd` du scénario, de sorte que ces méthodes voient encore l'unité ouverte. Pour tout autre événement qui termine l'unité (le hook, test ou suite suivant, `runner:end`), elle arrive avant la méthode `on*` de cet événement.

Utilisez ces méthodes pour trouver l'unité et conserver un état pour elle :

- `this.getContextUnit(contextId?)` : l'unité de l'appelant. Dans une méthode `on*`, c'est l'unité de l'événement. Sinon, c'est l'unité du contexte parallèle de l'appelant, ou l'unité séquentielle. Avec `contextId`, c'est la dernière unité de ce contexte. Les unités et leur état persistent pendant toute la durée de vie du reporter, y compris après `runner:end`. Elle renvoie `undefined` pour les événements du runner, les événements de suite (sauf un scénario Cucumber), un hook `beforeAll` / `afterAll` qui possède un `hookKind` et aucun contexte, et pour du code en dehors de tout contexte après le premier contexte parallèle.
- `this.unitOf(stats)` : l'unité des stats d'une suite, d'un hook ou d'un test.
- `this.unitState(key, init, target?)` : l'état de votre reporter pour l'unité. `init(unit)` s'exécute au premier appel, et la même valeur est renvoyée ensuite. Elle renvoie `undefined` lorsqu'il n'y a pas d'unité. `target` est un id de contexte ou une unité.
- `this.attemptState(key, init, target?)` : comme `unitState`, mais nouveau pour chaque tentative de l'unité.

Dans une méthode `on*` asynchrone, l'unité de l'événement n'est connue qu'avant le premier `await`. Conservez-la (`const unit = this.unitOf(test)`) et passez-la à `unitState()` / `attemptState()` après le `await` :

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Ce reporter conserve les lignes de chaque test dans `unitState` et les affiche à `onUnitEnd`, y compris lorsque des tests s'exécutent en même temps :

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Helpers d'arbre {#tree-helpers}

Le reporter conserve la suite de chaque objet stats. Utilisez ces méthodes pour lire l'arbre sans avoir à tenir votre propre comptabilité :

- `this.parentOf(stats)` : la suite qui contient les stats de la suite, du hook ou du test. `undefined` pour un objet stats situé sous la suite racine.
- `this.pathOf(stats)` : les suites au-dessus des stats, de la plus externe à la plus interne, sans la suite racine.
- `this.depthOf(stats)` : le nombre de ces suites.

### Propriétaire d'un log et d'une commande {#owner-of-a-log-and-a-command}

Pour un log sans événement, `getContextTest()` ne renvoie pas toujours son propriétaire. Dans un hook, elle peut renvoyer `undefined` ou le test qui a démarré en dernier. Appelez `this.getContextOwner()` pour obtenir les stats qui possèdent la sortie de l'appelant : le test de son contexte parallèle, sinon le hook ouvert de ce contexte (avant son test, et après un `suite:retry` jusqu'à ce que la tentative suivante démarre un step), sinon le hook `beforeAll` / `afterAll` ouvert qui possède un `hookKind` et aucun contexte, sinon, dans un scénario Cucumber séquentiel avant son premier step, le hook ouvert (avec un `hookKind`) de ce scénario. S'il n'y a pas de contexte dans une exécution parallèle et qu'aucun test parallèle ne s'exécute, le propriétaire est le dernier test de l'unité ouverte en dernier, et non le test qui a démarré en dernier. Dans tous les autres cas, c'est la même chose que `getContextTest()`. Le comportement de `getContextTest()` et de `getContextId()` ne change pas.

### Hooks {#hooks}

Les frameworks peuvent envoyer ces champs sur un hook. Un framework qui n'envoie pas de `hookKind` conserve les anciennes règles de propriété du reporter, qui utilisent le titre du hook. Si vous écrivez un adaptateur pour un framework, envoyez `hookKind` pour bénéficier des nouvelles règles.

- `hook.hookKind` : `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` ou `'afterStep'`.
- `hook.hookSuiteUid` : l'uid de la suite qui déclare un hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)` : le propriétaire d'un hook (`ReporterUnit | SuiteStats | undefined`). Il s'agit de son unité, ou de `undefined` lorsque le hook n'a pas d'unité. Pour un hook `beforeAll` / `afterAll` qui possède un `hookKind` et aucun contexte, c'est la suite (`hookSuiteUid`, sinon `parentOf(hook)`). Lorsque ce hook est un hook de la suite racine (par exemple un `before` Mocha racine), c'est également `undefined`.
- `isContextlessAllHook(hook)` (un export de `@wdio/reporter`) : `true` pour un hook `beforeAll` / `afterAll` qui possède un `hookKind` et aucun contexte. Un tel hook appartient à sa suite, et non à une unité.
- `this.isFeatureHook(hook)` : `true` pour un hook d'une feature Cucumber (`BeforeAll` / `AfterAll`) : la suite du hook est une `feature`.
- `hook.output` : les commandes d'un hook `beforeAll` / `afterAll` qui possède un `hookKind` et aucun contexte, d'un hook d'un contexte parallèle qui s'exécute avant son test, et d'un hook avec un `hookKind` d'un scénario Cucumber séquentiel avant son premier step (un `Before`). Le tableau existe après la première commande.
- `suite.isRoot` : `true` uniquement pour la suite racine du reporter (`this.currentSuites[0]`). Elle contient les tests et hooks qui ne sont dans aucune suite, par exemple un `it()` ou un `before()` Mocha sans `describe()`. Elle ne reçoit pas de `suite:start`. Utilisez ce champ, et non le titre `(root)`, pour la trouver.
- `test.file` : le chemin du fichier de spec du test (le fichier de feature pour Cucumber), lorsque le framework l'envoie (c'est le cas de Mocha, Jasmine, Cucumber et Vitest). Avec des fichiers de spec groupés, chaque test Mocha en dehors de tout `describe()` a son propre fichier de spec. Un test Jasmine en dehors de tout `describe()` n'a pas de fichier.
- `hookStats.state` : le reporter de base définit `'failed'` lorsque le hook a échoué, ou `'skipped'` lorsque le framework a ignoré le hook (`this.skip()` de Mocha, résultat de hook Cucumber `SKIPPED`). Un hook réussi conserve `undefined`. Un reporter peut définir `'passed'` sur ses propres stats (c'est ce que fait `AllureReporter`). Chaque reporter possède ses propres `HookStats`.

### Nom du navigateur {#browser-name}

`runner.capabilities` sont les capabilities de la session (dans une exécution multi-remote, une map associant les noms des instances à leurs capabilities). Pour afficher le navigateur utilisé, utilisez `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (un export de `@wdio/reporter`). Elle renvoie un nom pour chaque session, dans l'ordre des instances multi-remote : le résultat de `getBrowserName(caps)` (le navigateur, sinon l'app Appium), sinon le nom de l'appareil Appium. Une session ne possédant aucun de ces éléments n'a pas d'entrée. Si votre reporter possède une option pour le nom du navigateur, affichez cette option lorsque l'utilisateur la définit, sinon ces noms. Pour mettre les capabilities dans un nom de fichier ou un nom de package, utilisez `sanitizeCaps(caps)` : elle renvoie une chaîne de capabilities. Pour obtenir les capabilities de chaque session avec le nom de son instance multi-remote, utilisez `getSessions(runner.capabilities, runner.isMultiRemote)` : elle renvoie `{ name?, capabilities }[]` (`name` n'est défini que dans une exécution multi-remote), déballe `alwaysMatch`, et conserve une instance multi-remote sans capabilities avec son nom et des capabilities vides. Pour afficher une session mobile avec son appareil et sa plateforme, utilisez `getSessionNames(runner.capabilities, runner.isMultiRemote)` : elle ajoute ` on <device> (<platform> <version>)` au nom, par exemple `MyApp.app on iPhone 17 (iOS 18.2)`, et laisse un navigateur de bureau tel quel.

`runner.specFileAttempt` est la tentative du fichier de spec avec `specFileRetries` : `0` pour la première. Un reporter qui écoute sur `process` doit utiliser la méthode protégée `this.onProcess(event, handler)` : un même processus peut créer un reporter par job, par exemple avec Vitest, et l'écouteur disparaît lorsque le runner du reporter se termine. `@wdio/reporter` exporte également `knownFramework(name)` (le framework d'une configuration de runner), `specFilePath(file)` (le chemin d'un fichier de spec, sans `file://`) et `relativeSpecFile(file)` (son chemin depuis le dossier de travail).

:::warning Expérimental

L'API des unités, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` et `relativeSpecFile` sont expérimentaux : `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` et l'état `'skipped'` d'un hook. Les noms et les résultats peuvent changer.

:::

## Attendre jusqu'à `isSynchronised` {#wait-until-issynchronised}

Si votre reporter doit exécuter des opérations asynchrones pour rapporter les données (par ex. l'upload de fichiers de log ou d'autres ressources), vous pouvez surcharger la méthode `isSynchronised` dans votre reporter personnalisé pour que le runner WebdriverIO attende jusqu'à ce que vous ayez tout traité. Un exemple est visible dans le [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts) :

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * surcharger la méthode isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * synchroniser les fichiers de log
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * retirer les logs transférés du bucket de logs
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

De cette façon, le runner attendra que toutes les informations de log aient été uploadées.

## Publier le reporter sur NPM {#publish-reporter-on-npm}

Pour que le reporter soit plus facile à utiliser et à découvrir par la communauté WebdriverIO, veuillez suivre ces recommandations :

* Les services doivent utiliser cette convention de nommage : `wdio-*-reporter`
* Utilisez les mots-clés NPM : `wdio-plugin`, `wdio-reporter`
* L'entrée `main` doit `export` une instance du reporter
* Exemple de reporter : [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Suivre le modèle de nommage recommandé permet d'ajouter les services par leur nom :

```js
// Ajouter wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Ajouter le service publié au CLI WDIO et à la documentation {#add-published-service-to-wdio-cli-and-docs}

Nous apprécions vraiment chaque nouveau plugin qui pourrait aider d'autres personnes à mieux exécuter leurs tests ! Si vous avez créé un tel plugin, pensez à l'ajouter à notre CLI et à notre documentation pour qu'il soit plus facile à trouver.

Veuillez ouvrir une pull request avec les modifications suivantes :

- ajoutez votre service à la liste des [reporters supportés](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) dans le module CLI
- complétez la [liste des reporters](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) pour ajouter votre documentation à la page officielle de Webdriver.io