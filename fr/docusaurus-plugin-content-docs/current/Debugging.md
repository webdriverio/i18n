---
id: debugging
title: Débogage
description: "Déboguez les tests WebdriverIO avec browser.debug, la relecture DevTools des exécutions échouées, les points d'arrêt VS Code ou WebStorm, des stratégies pour les tests instables, ainsi que le profilage CPU et du tas."
---

Le débogage est nettement plus difficile lorsque plusieurs processus lancent des dizaines de tests dans plusieurs navigateurs.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Pour commencer, il est extrêmement utile de limiter le parallélisme en définissant `maxInstances` à `1`, et de cibler uniquement les specs et les navigateurs qui doivent être débogués.

Dans `wdio.conf` :

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## La commande Debug {#the-debug-command}

Dans de nombreux cas, vous pouvez utiliser [`browser.debug()`](/docs/api/browser/debug) pour mettre votre test en pause et inspecter le navigateur.

Votre interface en ligne de commande passera également en mode REPL. Ce mode vous permet d'expérimenter avec les commandes et les éléments de la page. En mode REPL, vous pouvez accéder à l'objet `browser`&mdash;ou aux fonctions `$` et `$$`&mdash;comme vous le feriez dans vos tests.

Lorsque vous utilisez `browser.debug()`, vous devrez probablement augmenter le délai d'expiration du lanceur de tests afin d'éviter qu'il ne fasse échouer le test parce qu'il prend trop de temps. Par exemple :

Dans `wdio.conf` :

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Consultez [timeouts](timeouts) pour plus d'informations sur la manière de procéder avec d'autres frameworks.

Pour poursuivre les tests après le débogage, utilisez dans le shell le raccourci `^C` ou la commande `.exit`.

### Mettre en pause pour un agent de codage (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` porte le délai d'expiration du framework à 24 heures et met le worker en pause lorsqu'une spec appelle `await browser.debug()` ou lorsqu'un test échoue. L'exécution affiche une ligne comme :

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Inspectez le navigateur en pause avec [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …), puis utilisez `wdio session -s debug-0-0 resume` pour continuer. `wdio session -s debug-0-0 close` fait échouer le test en pause avec `Session closed from wdio session`. Le nom de la session est `debug-<cid>` (`debug-0-0` pour le premier worker). La suite de ce workflow se trouve dans la section [WebdriverIO Session](/docs/session).

## Rejouer un test échoué avec DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` met en pause un test encore en cours d'exécution. Pour comprendre pourquoi un test a déjà échoué, y compris un test qui n'échoue qu'en CI, [WebdriverIO DevTools](/docs/devtools) enregistre pour chaque commande la page, une capture d'écran, les requêtes réseau et la sortie de la console, afin que vous puissiez parcourir l'exécution pas à pas par la suite. Installez `@wdio/devtools-service`, ajoutez `'devtools'` aux `services` dans `wdio.conf`, exécutez la spec qui échoue, puis sélectionnez la commande échouée dans le tableau de bord. En CI, le mode trace conserve un fichier rejouable pour chaque test échoué.

Le guide [Déboguer les tests WebdriverIO](/docs/devtools/debug-webdriverio-tests) présente un test qui échoue sur votre machine, un test qui n'échoue qu'en CI et un test instable. Le même fonctionnement s'applique aux tests [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript et Python) et [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Configuration dynamique {#dynamic-configuration}

Notez que `wdio.conf.js` peut contenir du Javascript. Comme vous ne souhaitez probablement pas modifier définitivement votre délai d'expiration à 1 jour, il est souvent utile de modifier ces paramètres depuis la ligne de commande à l'aide d'une variable d'environnement.

Grâce à cette technique, vous pouvez modifier dynamiquement la configuration :

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Vous pouvez ensuite préfixer la commande `wdio` avec le drapeau `debug` :

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...et déboguer votre fichier de spec avec les DevTools !

## Débogage avec Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Si vous souhaitez déboguer vos tests avec des points d'arrêt dans la dernière version de VSCode, vous disposez de deux options pour démarrer le débogueur, l'option 1 étant la méthode la plus simple :
 1. attacher automatiquement le débogueur
 2. attacher le débogueur à l'aide d'un fichier de configuration

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Vous pouvez attacher automatiquement le débogueur en suivant ces étapes dans VSCode :
 - Appuyez sur CMD + Shift + P (Linux et Macos) ou CTRL + Shift + P (Windows)
 - Tapez « attach » dans le champ de saisie
 - Sélectionnez « Debug: Toggle Auto Attach »
 - Sélectionnez « Only With Flag »

 C'est tout ! Désormais, lorsque vous exécutez vos tests (n'oubliez pas que le drapeau --inspect doit être défini dans votre configuration, comme indiqué précédemment), le débogueur démarrera automatiquement et s'arrêtera au premier point d'arrêt rencontré.

### Fichier de configuration VSCode {#vscode-configuration-file}

Il est possible d'exécuter tous les fichiers de spec ou seulement ceux sélectionnés. La ou les configurations de débogage doivent être ajoutées à `.vscode/launch.json`. Pour déboguer une spec sélectionnée, ajoutez la configuration suivante :
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Pour exécuter tous les fichiers de spec, supprimez `"--spec", "${file}"` de `"args"`

Exemple : [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Informations supplémentaires : https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## REPL dynamique avec Atom {#dynamic-repl-with-atom}

Si vous êtes un adepte d'[Atom](https://atom.io/), vous pouvez essayer [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) de [@kurtharriger](https://github.com/kurtharriger), un REPL dynamique qui vous permet d'exécuter des lignes de code individuelles dans Atom. Regardez [cette](https://www.youtube.com/watch?v=kdM05ChhLQE) vidéo YouTube pour voir une démonstration.

## Débogage avec WebStorm / Intellij {#debugging-with-webstorm--intellij}
Vous pouvez créer une configuration de débogage node.js comme ceci :
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Regardez cette [vidéo YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) pour plus d'informations sur la création d'une configuration.

## Débogage des tests instables {#debugging-flaky-tests}

Les tests instables peuvent être très difficiles à déboguer. Voici donc quelques conseils pour essayer de reproduire localement le résultat instable obtenu dans votre CI.

### Comparer une exécution échouée avec une exécution réussie {#compare-a-failed-run-with-a-passing-one}
La fonctionnalité [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) de DevTools conserve l'exécution échouée, relance le test et aligne les deux exécutions commande par commande, avec leur réseau et leur console, afin de mettre en évidence le premier point où elles divergent. Consultez [Déboguer un test instable](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Réseau {#network}
Pour déboguer une instabilité liée au réseau, utilisez la commande [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Vitesse de rendu {#rendering-speed}
Pour déboguer une instabilité liée à la vitesse de l'appareil, utilisez la commande [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Cela ralentira le rendu de vos pages, ce qui peut avoir de nombreuses causes, comme l'exécution de plusieurs processus dans votre CI susceptibles de ralentir vos tests.
```js
await browser.throttleCPU(4)
```

### Vitesse d'exécution des tests {#test-execution-speed}

Si vos tests ne semblent pas affectés, il est possible que WebdriverIO soit plus rapide que la mise à jour du framework frontend / du navigateur. Cela se produit lors de l'utilisation d'assertions synchrones, car WebdriverIO n'a alors plus la possibilité de réessayer ces assertions. Voici quelques exemples de code qui peuvent échouer pour cette raison :
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
Pour résoudre ce problème, il convient d'utiliser des assertions asynchrones. Les exemples ci-dessus ressembleraient alors à ceci :
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Avec ces assertions, WebdriverIO attendra automatiquement que la condition soit remplie. Pour une assertion sur du texte, cela signifie que l'élément doit exister et que le texte doit être égal à la valeur attendue.
Nous en parlons plus en détail dans notre [Guide des bonnes pratiques](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Profilage des performances {#performance-profiling}

WebdriverIO vous permet de capturer des profils de performance de vos tests afin d'identifier les goulots d'étranglement dans l'exécution de vos tests ou les fuites de mémoire. Cette fonctionnalité utilise les capacités de profilage natives de Node.js.

### Profilage CPU {#cpu-profiling}

Pour capturer un profil CPU, vous pouvez utiliser le drapeau CLI `--cpu-prof` ou définir `cpuProf: true` dans votre configuration.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Cela générera un fichier `.cpuprofile` dans le répertoire `./profiles` (par défaut) pour chaque processus worker. Vous pouvez charger ce fichier dans **Chrome DevTools > Performance > Load Profile** pour analyser l'exécution.

### Profilage du tas {#heap-profiling}

Pour capturer un profil du tas, utilisez le drapeau CLI `--heap-prof` ou définissez `heapProf: true` dans votre configuration.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Cela génère un fichier `.heapprofile` dans le répertoire `./profiles` (en utilisant le profileur de tas par échantillonnage). Vous pouvez le charger dans **Chrome DevTools > Memory > Load** pour analyser l'utilisation de la mémoire.

### Métriques de temps {#timing-metrics}

Lorsque le profilage est activé, WebdriverIO enregistre également automatiquement des métriques de temps pour les phases de préparation, d'exécution et de nettoyage de votre test, ce qui vous aide à comprendre où le temps est consommé.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```