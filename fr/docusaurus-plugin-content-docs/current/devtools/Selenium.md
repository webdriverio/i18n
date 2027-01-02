---
id: selenium
title: Selenium DevTools
description: "Ajoutez l'interface de débogage DevTools aux tests Selenium WebDriver en JavaScript ou Python avec n'importe quel exécuteur de tests, et activez le mode trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Adaptateur Selenium WebDriver pour [WebdriverIO DevTools](https://github.com/webdriverio/devtools), qui permet de déboguer des tests Selenium en **JavaScript** ou en **Python** avec n'importe quel exécuteur de tests. Il fournit un tableau de bord en direct et des fichiers de trace rejouables contenant, pour chaque étape, la capture d'écran, la page, les requêtes réseau et la console.

En JavaScript, il fonctionne avec **Mocha**, **Jest**, **Cucumber** ou un simple script : le plugin détecte automatiquement l'exécuteur et gère les limites des tests en conséquence. En Python, il fonctionne avec **pytest** ou un simple script, et sous pytest il ne nécessite aucune modification de vos fichiers de test.

Pour comprendre pourquoi un test échoue, sur votre machine ou uniquement en CI, suivez [Déboguer les tests Selenium](/docs/devtools/debug-selenium-tests). Cette page sert de référence pour chaque configuration et chaque option.

Choisissez votre langage dans les onglets ci-dessous ; ce choix s'applique à toute la page.

## Installation {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Nécessite Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ et `selenium-webdriver` 4.8 ou ultérieur. L'encodage d'un screencast `.webm` nécessite `ffmpeg` dans le `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Nécessite Python 3.10+ et `selenium>=4.44`.** Les deux sont déclarés dans les métadonnées du paquet : pip les impose donc, plutôt que de vous laisser découvrir un onglet Network vide à l'exécution. La capture réseau s'abonne via l'API publique d'événements BiDi que selenium a régénérée en 4.44 ; la connexion privée qu'elle remplace a été supprimée dans la même version, et c'est la 4.44 qui fixe la version minimale de Python.

Installez ensuite le backend, une seule fois :

```bash
selenium-devtools install-backend
```

pip ne peut pas le faire pour vous : un wheel n'a pas de hook d'installation, et le backend est un paquet Node. Si vous sautez cette étape, les exécutions fonctionnent quand même, en récupérant `@wdio/devtools-backend` avec `npx` à la première utilisation. Ce repli coûte un aller-retour vers le registre à chaque exécution et échoue en cours de session si un proxy refuse le paquet. `selenium-devtools backend-path` indique si le backend est installé, `install-backend --force` réinstalle un backend défectueux et `uninstall-backend` le supprime. L'installation se fait sous `$XDG_CACHE_HOME` (par défaut `~/.cache`).

Un `chromedriver` présent dans le `PATH` qui ne correspond pas à votre Chrome fait échouer toutes les exécutions Selenium ; s'il n'y en a aucun dans le `PATH`, Selenium Manager en résout un compatible.

</TabItem>
</Tabs>

## Mise en place {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Le minimum est un seul import, `import '@wdio/selenium-devtools'`, dans votre fichier de test. Sous Mocha, Jest et Cucumber, rien d'autre n'est nécessaire ; `DevTools.configure(...)` est facultatif et ne sert qu'à modifier les valeurs par défaut.

Chaque bloc ci-dessous est un **exemple complet, prêt à copier-coller**, incluant l'appel à `DevTools.configure(...)`. Choisissez l'exécuteur que vous utilisez, placez l'extrait dans votre projet et lancez-le.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Lancez-le :

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternative : évitez l'import dans chaque fichier et utilisez `mocha --require @wdio/selenium-devtools` pour charger le plugin une seule fois pour toute l'exécution. Il vous faut toujours un appel unique à `DevTools.configure(...)` quelque part si vous voulez des options autres que celles par défaut.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json` :

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Lancez-le (ESM nécessite le flag expérimental) :

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

L'organisation éclatée de Cucumber implique trois petits fichiers : un pour charger le plugin, un pour le World et les hooks, et un pour les définitions d'étapes.

`features/support/setup.js` - charge le plugin et le configure une fois :

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - cycle de vie du driver :

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - chargez le fichier de configuration **en premier** afin que le plugin patche Selenium avant l'exécution de toute étape :

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Lancez-le :

```bash
cucumber-js --config cucumber.json
```

### Script Node simple (sans exécuteur de tests) {#plain-node-script-no-test-runner}

Si vous lancez directement `node tests/google.test.js`, il n'y a aucun exécuteur auquel le plugin puisse se brancher automatiquement. Par défaut, vous obtenez un unique test « Selenium Session » dans le tableau de bord, qui représente l'ensemble du script : à la fin du script, il est clôturé comme réussi (ou conserve l'état qu'il avait déjà) et sa suite est finalisée, de sorte que le tableau de bord affiche l'exécution comme terminée. Un script qui quitte son driver et en construit un autre reste ce même test. Pour obtenir une limite de test nommée, appelez `DevTools.startTest` / `endTest` autour de votre code ; un test ouvert avec `startTest` est clôturé par votre propre `endTest`, et non à la fin du script :

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // facultatif - nomme la ligne du test

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> N'utilisez `startTest` / `endTest` que pour des scripts Node simples. Sous Mocha / Jest / Cucumber, le plugin sait déjà quand chaque test commence et se termine : les appeler manuellement créerait des lignes en double.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

Rien ne va dans vos fichiers de test : le plugin est découvert automatiquement, et un flag l'active pour l'exécution :

```bash
pytest --devtools tests/              # tableau de bord en direct
pytest --devtools-trace tests/        # écrit une archive de trace à la place (implique --devtools)
```

Ou versionnez ce choix, pour que personne n'ait à se souvenir du flag :

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # archive de trace au lieu d'un tableau de bord
# devtools_trace_granularity = "test"            # ... une archive par test
# devtools_trace_policy = "retain-on-failure"    # ... en ne gardant que ce qui a échoué
```

Un `pytest.ini` avec une section `[pytest]` accepte les mêmes clés. Les deux paramètres de trace sont décrits dans [Combien d'archives, et lesquelles conserver](#how-many-archives-and-which-ones-to-keep).

La capture est toujours opt-in : installer le paquet ne doit jamais changer le comportement d'une suite existante. Seule la *manière* de dire oui diffère :

| Comment vous activez | Portée |
|---|---|
| `--devtools` / `--devtools-trace` | cette exécution |
| `devtools` / `devtools_trace` dans `[tool.pytest.ini_options]` | ce projet |
| `DEVTOOLS_ENABLE=1` (ou `DEVTOOLS_PORT=<n>`, qui se connecte aussi à un tableau de bord déjà en cours d'exécution) | ce shell - pour la CI |

La priorité la plus haute l'emporte : CLI, puis ini, puis environnement. `pytest -o devtools=false` désactive une valeur par défaut du projet pour une seule exécution, c'est pourquoi il n'existe pas de `--no-devtools`. `DEVTOOLS_TRACE=1` choisit le mode trace mais n'active **pas** la capture à lui seul, de sorte que l'exporter pour vos propres scripts ne capture jamais une exécution pytest que vous n'avez pas demandée.

En mode live, le tableau de bord s'ouvre dans une fenêtre de navigateur dédiée et **reste ouvert après l'exécution** pour que vous puissiez inspecter ce qui s'est passé ; fermez-le (ou `Ctrl-C`) pour terminer. Deux types d'exécution ne sont pas capturés même si vous avez activé la capture : `--collect-only`, où rien ne s'exécute, et une exécution qui n'a collecté aucun test - sinon une faute de frappe dans un chemin bloquerait votre terminal sur un tableau de bord vide.

### Script Python simple (sans exécuteur de tests) {#plain-python-script-no-test-runner}

Deux lignes autour de votre code Selenium existant :

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # ouvre le tableau de bord, capture chaque commande
# devtools.enable(trace=True)         # ou : écrit un trace.zip sans ouvrir de fenêtre

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # garde l'UI ouverte pour l'inspection (sans effet si aucune fenêtre n'est ouverte)
devtools.disable()
```

Si le backend ne peut pas être lancé ou joint, `enable()` émet un avertissement et renvoie `None`. La capture est ignorée et vos tests s'exécutent quand même : un tableau de bord absent ne fait jamais échouer une suite.

### Exécutions parallèles (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist fonctionne sans configuration supplémentaire.** Tous les processus qui rapportent vers une même exécution doivent s'accorder sur un identifiant d'exécution, sinon le backend traite chaque connexion comme une nouvelle exécution et efface ce que la précédente a capturé. Avec xdist, ils sont d'accord : le plugin se charge aussi dans le **contrôleur**, et l'activation de la capture à cet endroit résout l'identifiant avant que xdist ne lance le moindre worker - les workers étant des processus enfants, ils en héritent.

Ce qui apparaît réellement comme des exécutions distinctes : deux invocations `pytest` indépendantes, ou un worker lancé sans l'environnement. Exportez vous-même `DEVTOOLS_RUN_ID` pour réunir ces processus en une seule exécution.

### Contrôles d'exécution (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Les trois fonctionnent sous pytest et pour un simple script. Une relance n'est pas un message envoyé au processus en cours : le backend en lance un nouveau à partir d'une commande que l'adaptateur publie au démarrage, et un contrôle qu'il ne peut pas prendre en charge reste désactivé avec une raison.

- Sous pytest, chaque contrôle sélectionne sa ligne par **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), en utilisant l'interpréteur qui a exécuté vos tests. Pour un simple script, les trois relancent le script.
- Les options qui restreignent une exécution sont retirées d'une relance ciblée : `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` et `-n`/`--dist`. Un filtre conservé ne pourrait que réduire le test désigné à rien, ce que pytest signale comme une sortie propre.
- La relance est lancée dans le **rootdir** de pytest, et les chemins positionnels de la commande Run-all sont rendus absolus. Une option portant un chemin *relatif* (`-c`, `--junitxml`) est résolue par rapport au rootdir lors d'une relance.
- Une relance rapporte vers **le tableau de bord dans lequel vous avez cliqué sur le bouton** et n'ouvre pas de seconde fenêtre. Run-all conserve votre invocation d'origine, même après une relance ciblée.

Deux limites : un tableau de bord déjà en cours d'exécution au moment de votre connexion conserve le répertoire dans lequel il a été démarré, et sous `pytest -n` l'état du tableau de bord appartient au dernier worker connecté.

### Preserve & Rerun {#preserve--rerun}

Une ligne en échec comporte un second bouton à côté de Rerun. Il prend un instantané de la tentative, relance le test, et l'onglet **Compare** affiche les différences entre les deux : commandes, console et réseau côte à côte. L'instantané est pris avant le début de la relance ; préserver après qu'une nouvelle exécution s'est connectée est refusé (HTTP 409). Un simple Rerun supprime toutes les références, donc l'onglet Compare disparaît après une relance ordinaire.

</TabItem>
</Tabs>

## Options de configuration {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Option | Type | Défaut | Description |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port du serveur backend DevTools. Incrémenté automatiquement s'il est déjà utilisé. |
| `hostname` | `string` | `'localhost'` | Nom d'hôte sur lequel le serveur backend écoute. |
| `openUi` | `boolean` | `true` | Ouvre automatiquement l'UI DevTools dans une nouvelle fenêtre Chrome. Mettez `false` en CI. |
| `captureScreenshots` | `boolean` | `true` | Prend une capture d'écran après chaque commande WebDriver réussie. |
| `headless` | `boolean` | `false` | Exécute le navigateur **de test** en mode headless (injecte `--headless=old`). La fenêtre de l'UI DevTools n'est pas affectée. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Enregistrement vidéo `.webm` par session. Les options correspondent à celles de la page [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Modèle de commande pour la relance par test. `{{testName}}` est substitué. Déduit automatiquement de l'argv de l'exécuteur s'il est omis. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` ouvre l'UI DevTools ; `trace` la saute et écrit à la place un artefact portable ; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) n'écrit que le manifeste des artefacts, sans trace. Voir [Trace Mode](/docs/devtools/wdio/trace-mode). Prend le pas sur `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Structure de l'artefact de trace. S'applique uniquement avec `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Une trace par session / fichier de spec / test. `'test'` écrit chacune dans `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. S'applique uniquement avec `mode: 'trace'`. Voir [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quelles traces conserver. Va de pair avec `traceGranularity: 'test'`. S'applique uniquement avec `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Enregistre dans la trace un screencast dense et continu permettant de parcourir le player image par image. S'applique uniquement avec `mode: 'trace'`. L'enregistreur par interrogation saute un tick tant qu'une commande ou une capture par action occupe le driver (dès que l'image la plus récente a trois intervalles d'âge, il interroge malgré tout, de sorte que l'écart maximal est d'environ trois intervalles plus une capture d'écran ; jamais pendant un clic, une saisie ou une capture), et conserve la capture d'écran de chaque capture par action comme image, afin que ses interrogations ne passent pas devant le test. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Stocke les feuilles de style et les polices utilisées par les pages, afin que le player les rejoue depuis l'archive plutôt que depuis le site ; `'none'` ne stocke rien. Les images sont toujours rejouées depuis le site. S'applique uniquement avec `mode: 'trace'`. Voir [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Mode trace + `traceGranularity: 'test'`. Capture d'écran par test, jointe en ligne à Allure (`image/png`) via `allure-js-commons` lorsqu'un adaptateur d'exécuteur Allure est actif. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Mode trace + `traceGranularity: 'test'`. Vidéo screencast par test, conservée selon la politique indiquée, jointe en ligne à Allure (`video/webm`) via `allure-js-commons` lorsqu'un adaptateur d'exécuteur Allure est actif. |
| `emitArtifactsManifest` | `boolean` | auto | Écrit le manifeste `devtools-artifacts-<sessionId>.json` — l'index générique que les reporters/la CI consomment pour découvrir les artefacts produits — à côté de la trace. Désactivé par défaut ; **s'active automatiquement** lorsqu'un runtime `allure-js-commons` est actif. Mode trace uniquement. |
| `captureAssertions` | `boolean` | `true` | Capture les assertions `node:assert`, `expect` de jest et chai (réussies et échouées) comme lignes d'action de la trace. Voir [Assertions](#assertions). Mettez `false` pour les désactiver. |
| `recordOrder` | `boolean` | `false` | Enregistre l'ordre dans lequel chaque page a reçu ses réponses `fetch`/XHR, ses timers, ses frames d'animation et ses événements d'entrée, ainsi que la position de chaque commande dans cet ordre (un appel de page supplémentaire par commande), conservé avec un test préservé et dans les fichiers de trace. Replay network rejoue alors dans cet ordre. Voir [Enregistrer l'ordre des événements de la page](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Remplace la valeur des champs mot de passe par `••••` dans la page rejouée, et masque ce qui y a été saisi ainsi que les valeurs des en-têtes `Authorization`, `Proxy-Authorization`, `Cookie` et `Set-Cookie` dans les lignes de commande, le réseau, la console et la trace, en mode live comme en mode trace. `false` désactive les deux ([voir Masquage des mots de passe](/docs/devtools/dashboard#password-masking) et [Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Masque aussi le texte et la valeur de chaque élément correspondant à ces sélecteurs CSS, ainsi que tout son contenu, dans la page rejouée. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valeurs remplacées par `••••` dans tout ce que reçoivent le tableau de bord et la trace, en plus des mots de passe saisis que `maskInputs` masque : lignes de commande, console, réseau, DOM, sources. `{ env: 'NAME' }` lit la valeur depuis cette variable au démarrage ; une valeur de moins de 4 caractères est ignorée avec un avertissement ([voir Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` et `hostname` ne prennent effet qu'avant le démarrage du backend, qui a lieu lors de la construction du premier driver : appelez donc `DevTools.configure(...)` avant cela ; un appel ultérieur les ignore avec un avertissement. Une relance conserve le backend de son parent, quelles que soient leurs valeurs.

> **Pour la CI**, définissez à la fois `headless: true` (masquer le navigateur de test) et `openUi: false` (ne pas tenter d'ouvrir la fenêtre du tableau de bord - les environnements de CI n'ont pas d'écran). Le backend continue de tourner sur le port configuré, ce qui vous permet d'ouvrir l'UI plus tard si nécessaire.

### Assertions {#assertions}

Les assertions réussies et échouées apparaissent comme des lignes dans la liste Actions et dans la trace, et les échecs arrivent dans l'onglet Errors :

- **`node:assert` :** `assert.equal(actual, expected)` produit une ligne `assert.equal` portant **expected** et **actual**.
- **Le `expect` global de jest :** chaque appel de matcher est une ligne nommée d'après l'appel, comme `expect.toBe`, `expect.not.toBe` ou `expect.resolves.toEqual`. Une ligne en échec porte le message de jest et les valeurs comparées par le matcher. Un `expect` importé par une spec (`import { expect } from '@jest/globals'`) lui est propre et n'est pas capturé.
- **chai :** `expect(x).to.equal(y)` et `x.should.equal(y)` produisent des lignes `expect.equal` (`expect.not.equal` en cas de négation), et `assert.equal(a, b)` une ligne `assert.equal`. La copie de chai résolue par vos specs est capturée ; un plugin chai enregistré après le chargement de l'adaptateur ne l'est pas.

Une assertion portant sur une valeur lue dans la page désigne l'élément dont elle provient, de sorte que sélectionner la ligne encadre cet élément : `expect(await heading.getText()).toBe('Secure Area')` porte le localisateur ayant servi à trouver `heading`. Les erreurs et la sortie propres à jest et chai restent inchangées.

</TabItem>
<TabItem value="python" label="Python">

Il n'y a pas d'objet d'options - rien de spécifique à devtools n'a besoin d'apparaître dans votre code de test. Sous pytest, vous configurez l'adaptateur comme vous configurez pytest ; un script passe des arguments nommés à `enable()` ; tout ce qui n'a pas de flag est une variable d'environnement.

| Flag pytest | `[tool.pytest.ini_options]` | Effet |
|---|---|---|
| `--devtools` | `devtools = true` | Capture cette exécution et ouvre le tableau de bord. |
| `--devtools-trace` | `devtools_trace = true` | Capture cette exécution et écrit une archive de trace au lieu d'ouvrir un tableau de bord. Implique `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Mode trace : stocke les feuilles de style et les polices utilisées par les pages (`styles`, par défaut) ou rien (`none`). Voir [Feuilles de style et polices](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Une archive pour toute l'exécution (`session`, par défaut) ou une par test. Implique `--devtools-trace`, sauf si une valeur explicite de `devtools_trace` a priorité (voir [le tableau de priorité](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Quelles archives méritent d'être conservées. Implique `--devtools-trace` de la même façon. Voir [Combien d'archives, et lesquelles conserver](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Enregistre les champs mot de passe tels que saisis dans la page rejouée, et cesse de masquer les mots de passe saisis et les en-têtes d'identification dans ce que l'adaptateur envoie. Voir [Masquage des mots de passe](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (répétable) | `devtools_mask_selectors` (un par ligne) | Masque aussi le texte et la valeur de chaque élément correspondant au sélecteur dans la page rejouée. |
| `--devtools-record-order` | `devtools_record_order = true` | Enregistre l'ordre des réponses, timers, frames et événements d'entrée de chaque page et y place chaque commande, afin que Replay network rejoue dans cet ordre. Également `record_order=True` dans `enable()` et `DEVTOOLS_RECORD_ORDER=1`. Voir [Enregistrer l'ordre des événements de la page](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (répétable) | | Masque cette valeur dans tout ce que l'adaptateur envoie, dès le début de l'exécution. Elle est retirée des commandes Run-all et de relance conservées par le tableau de bord, de sorte qu'une relance depuis le tableau de bord ne la masque pas ; préférez `--devtools-secret-env`. Voir [Masquage des secrets](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (répétable) | `devtools_secret_envs` (noms de variables, un par ligne) | Masque la valeur de cette variable d'environnement, lue au démarrage ; une relance en hérite. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` fait de même. |

La priorité la plus haute l'emporte : CLI, puis ini, puis l'environnement ci-dessous. `pytest -o devtools=false` désactive une valeur par défaut du projet pour une exécution, et `pytest -o devtools_trace_policy=on` fait de même pour n'importe laquelle des autres.

| Variable | Effet |
|---|---|
| `DEVTOOLS_ENABLE=1` | Active la capture, si aucun flag ni option ini ne l'a déjà fait. |
| `DEVTOOLS_PORT=<n>` | Se connecte à un tableau de bord qui écoute déjà sur ce port ; active aussi la capture. |
| `DEVTOOLS_HOST=<host>` | Hôte sur lequel le tableau de bord est joignable (par défaut `localhost`). |
| `DEVTOOLS_TRACE=1` | Écrit une archive de trace au lieu d'ouvrir un tableau de bord. Sélectionne le mode pour un simple script ; sous pytest, n'active pas la capture de l'exécution à lui seul. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Mode trace : une archive pour toute l'exécution, ou une par test. Ambiante, elle ne sélectionne donc jamais le mode trace à elle seule - associez-la à `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Mode trace : ne stocke aucune feuille de style ni police dans l'archive. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Mode trace : quelles archives méritent d'être conservées. Ambiante, elle ne sélectionne donc jamais le mode trace à elle seule - associez-la à `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Mode trace : exclut la filmstrip dense de l'archive. |
| `DEVTOOLS_A11Y=0` | Mode trace : saute l'arbre A11y et les rectangles d'éléments par action. |
| `DEVTOOLS_MASK_INPUTS=0` | Enregistre les champs mot de passe tels que saisis dans la page rejouée, et cesse de masquer les mots de passe saisis et les en-têtes d'identification dans ce que l'adaptateur envoie. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Masque les valeurs de ces variables d'environnement, lues au démarrage, dans tout ce que l'adaptateur envoie. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Sélecteurs CSS séparés par des virgules dont les correspondances sont aussi masquées dans la page rejouée. |
| `DEVTOOLS_OPEN=0` | N'ouvre pas la fenêtre du tableau de bord (CI). |
| `DEVTOOLS_BIDI=0` | Désactive BiDi, et avec lui la capture de la console et du réseau. |
| `DEVTOOLS_RUN_ID=<id>` | Réunit plusieurs processus en une seule exécution. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Démarre le backend avec une commande explicite au lieu de celle résolue. |

Définies pour vous plutôt que par vous (listées pour qu'une valeur inattendue soit reconnaissable) : `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` et `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Le backend est une application Node, donc **Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ doit être disponible dans tous les modes** (les premières versions intégrant le correctif du magasin de CA pour la compromission de la CA intermédiaire eMudhra, et sur la 26 la première avec le correctif `JSON.parse` pour la CVE-2026-143945 ; les lignes impaires 23 et 25 sont refusées) - même en mode trace, où aucune fenêtre de tableau de bord ne s'ouvre. Il ne s'agit pas seulement de l'UI : le collecteur de page est servi par le backend, tout le flux d'événements transite par son WebSocket, et en mode trace c'est aussi lui qui construit l'archive. `enable()` vérifie la présence de Node dès le départ et nomme ce qui manque, plutôt que d'échouer plus tard par un délai de lancement dépassé. L'adaptateur trouve ou lance le backend pour vous, dans cet ordre : un backend ayant lancé cette exécution comme relance, puis `DEVTOOLS_PORT` (connexion), puis `DEVTOOLS_BACKEND_CMD`, puis le backend installé par `selenium-devtools install-backend`, puis `npx @wdio/devtools-backend@<pinned version>`. La version épinglée est fixée pour chaque version de l'adaptateur, afin que le backend respecte toujours le contrat de protocole de l'adaptateur. Le backend sert aussi les scripts de page que l'adaptateur exécute après chaque commande (la sonde de disponibilité du collecteur, son injection et sa vidange, et la lecture des timings de navigation), si bien que ces scripts sont les mêmes que ceux exécutés par les adaptateurs JavaScript. Un backend que vous démarrez vous-même ou auquel vous vous connectez avec `DEVTOOLS_PORT` ou `DEVTOOLS_BACKEND_CMD` doit être au moins aussi récent que la version épinglée de l'adaptateur : face à un backend plus ancien, l'exécution émet un avertissement et continue avec le rejeu du DOM et les timings de navigation désactivés. Voir [exécuter le backend seul](/docs/devtools/dashboard#running-the-backend-on-its-own) si vous préférez le gérer vous-même, ou pointez `DEVTOOLS_PORT` vers un backend que vous exécutez déjà, auquel cas aucun Node local n'est nécessaire.

### Assertions {#assertions-1}

Les instructions `assert` réussies et échouées apparaissent comme des lignes portant **expected** et **actual**, et les échecs arrivent dans l'onglet Errors. En Python, `assert` est une instruction et non un appel : contrairement au patch de `node:assert` de l'adaptateur Node, il n'y a donc rien à envelopper - le résultat provient de l'exécuteur.

Une ligne d'assertion désigne aussi l'élément dont sa valeur a été lue, de sorte que sélectionner la ligne encadre cet élément : `assert heading.text == "Secure Area"` porte le localisateur ayant servi à trouver `heading`, tout comme une valeur issue de `get_attribute`, `is_displayed` ou de toute autre lecture d'élément. Seule une lecture effectuée plus tôt dans le même test compte. Une valeur lue depuis la page elle-même, comme `driver.title` ou `driver.current_url`, ne désigne aucun élément, même si le texte d'un élément est identique.

**Sous pytest**, les valeurs proviennent du réécriveur d'assertions, donc chaque ligne porte de vrais opérandes. Capturer les assertions *réussies* nécessite le `enable_assertion_pass_hook` de pytest, que le plugin active lui-même. Une réserve : pytest décide module par module, *au moment de la réécriture*, s'il émet ce hook, de sorte qu'un module dont le bytecode réécrit a été mis en cache avant l'installation du plugin continue de ne signaler que les échecs. L'adaptateur le signale une fois lors de la collecte et nomme le cache à supprimer - qui n'est **pas** toujours le `__pycache__` à côté de vos tests, puisque `sys.pycache_prefix` (défini par défaut sur le Python système de macOS) envoie chaque module réécrit dans une arborescence centrale.

**Dans un simple script**, il n'y a pas de réécriveur : les résultats proviennent des événements de ligne de l'interpréteur, et les valeurs sont lues dans la frame sur le point d'exécuter l'assert. Seules les lectures qui ne peuvent pas exécuter votre code sont résolues : un littéral ou une variable locale est résolu, un attribut ou un appel ne l'est pas, car évaluer `driver.current_url` une seconde fois émettrait une autre commande WebDriver. Une assertion dont la valeur observée n'a pas pu être lue de cette façon ne désigne aucun élément, car deviner à partir de la seule valeur attendue pourrait encadrer un élément ayant un jour affiché le même texte.

</TabItem>
</Tabs>

## Mode trace {#trace-mode}

Chemin de capture headless, dans **les deux langages** - aucune fenêtre d'UI DevTools ne s'ouvre, et l'exécution écrit une archive de trace portable dans un dossier `test-results/`, avec la même structure que l'artefact de trace WebdriverIO. Les deux ne diffèrent que par la part de l'artefact que vous pouvez ajuster, et par ce qui le construit.

`DEVTOOLS_CAPTURE_TIMING=1` sur une exécution en mode trace, dans l'un ou l'autre langage, chronomètre chaque capture par action. Lors de l'écriture de la trace, l'exécution affiche un tableau par sonde sur stderr et ajoute les enregistrements bruts à `capture-timing-<pid>.ndjson` à côté de la trace. Cela ne fait que mesurer ; voir [Mesurer le coût de capture](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

À la fin de la session, l'adaptateur écrit lui-même `trace-<sessionId>.zip` (ou un répertoire) dans `test-results/`, à côté du répertoire de test / de configuration résolu.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // facultatif ; 'zip' par défaut
})
```

La liaison du port du backend, la fenêtre d'UI et l'option `screencast` sont toutes ignorées en mode trace. Pour la référence complète des fonctionnalités (contenu de l'artefact, visionneuse, tests mobiles, quand choisir `zip` ou `ndjson-directory`), voir la [page Trace Mode](/docs/devtools/wdio/trace-mode).

### Artefacts par test et rétention {#per-test-artifacts-and-retention}

Avec `traceGranularity: 'test'`, chaque test obtient son propre dossier d'artefacts, et `tracePolicy` décide lesquels sont conservés (par exemple `retain-on-failure`). Dans ce mode, vous pouvez aussi capturer un `screenshot` (PNG) et une `video` (`.webm`) par test, et activer une `filmstrip` dense enregistrée dans la trace pour un parcours image par image. Lorsqu'un adaptateur d'exécuteur `allure-js-commons` est actif, les traces / captures d'écran / vidéos par test sont jointes en ligne au rapport Allure (et `emitArtifactsManifest` s'active automatiquement) ; sinon, elles sont écrites dans `test-results/` et enregistrées dans le manifeste.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Il n'y a pas d'objet d'options à définir - un flag sous pytest, un argument nommé dans un script :

```bash
pytest --devtools-trace tests/        # implique --devtools
DEVTOOLS_TRACE=1 python3 login.py     # script simple ; équivaut à devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # écrit un trace.zip au lieu d'ouvrir un tableau de bord
```

L'archive atterrit dans `test-results/` à côté du fichier de test d'où provient la première commande capturée - le même répertoire où les vidéos screencast sont déjà écrites - sous le nom `trace-<sessionId>.zip`, ou nommée d'après chaque test lorsque vous demandez [une archive par test](#how-many-archives-and-which-ones-to-keep). Si aucune commande ne portait d'emplacement source vous appartenant, elle se rabat sur `test-results/` dans le répertoire courant.

**Aucune fenêtre de tableau de bord ne s'ouvre.** L'artefact est la sortie, et une exécution live reste bloquée sur la fenêtre jusqu'à ce que vous la fermiez - une fenêtre transformerait l'écriture d'un fichier en session interactive. Le backend démarre quand même, car c'est lui qui *construit* l'archive : les transformations de trace sont en TypeScript, donc une exécution Python les demande au backend plutôt que d'en embarquer une seconde copie. C'est la seule différence avec le mode trace sans backend de l'adaptateur JavaScript, et la raison pour laquelle [Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ est requis dans tous les modes](#configuration-options).

Le mode trace ne capture la page (une capture d'écran, plus l'arbre A11y sur une page) qu'après une commande susceptible de la modifier, comme le fait l'adaptateur JavaScript. Une lecture, une attente ou une recherche (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) ne prend pas de capture d'écran, et sa ligne affiche la capture de la dernière commande qui en a pris une. Une commande dont l'adaptateur ne sait pas qu'elle est une lecture est capturée, de sorte qu'un script ou une chaîne `actions` qui modifie la page l'est. La première commande de chaque test ayant une ligne dans la trace est capturée même s'il s'agit d'une lecture, afin qu'un test qui commence par des lectures ait une image ; et lorsque des lectures suivent la dernière capture d'un test, la fin du test en prend une de plus, horodatée à cette capture et la remplaçant. Sur une application native, la capture est la capture d'écran et le source de la page.

Sans screencast poussé (application native, Safari, Firefox), la filmstrip est construite à partir de ces captures d'écran : une commande qui ne prend pas de capture peut donc en prendre une uniquement pour la filmstrip, sans capture d'écran de ligne ni arbre A11y. C'est le cas de chaque commande émise par un `WebDriverWait` qui retourne (une interrogation qui lève une exception, comme `NoSuchElementException`, n'en prend pas), et de toute autre lecture dès que 200 ms (l'intervalle d'interrogation de l'adaptateur JavaScript) se sont écoulées depuis la dernière image. La capture de fin de test est aussi une image, donc la filmstrip se termine là où le test s'est terminé.

En plus des lignes de commande, captures d'écran et sélecteurs, console et réseau décrits ci-dessus, l'archive contient :

| Dans l'archive | Défaut | Désactivation |
|---|---|---|
| Voyage dans le temps du DOM - le flux de mutations que le player rejoue étape par étape | activé | - |
| Filmstrip dense - les images du screencast, intégrées à la trace au lieu d'un `.webm` | activé | `DEVTOOLS_FILMSTRIP=0` |
| Arbre A11y et superposition d'éléments - lus à côté de chaque commande capturée, au prix de deux allers-retours supplémentaires chacun | activé | `DEVTOOLS_A11Y=0` |

Le mode trace n'encode aucun `.webm`, il n'a donc pas besoin de `ffmpeg` - les images *sont* la filmstrip.

**L'export est demandé à la fin de l'exécution, pas à la sortie du processus** - pytest le demande au `sessionfinish` et le `disable()` d'un script exporte avant de fermer le transport, de sorte que la CI obtient l'artefact, qu'une fenêtre ait été impliquée ou non.

### Combien d'archives, et lesquelles conserver {#how-many-archives-and-which-ones-to-keep}

Deux paramètres en décident, et aucun n'a de sens en dehors du mode trace.

**Granularité** - combien d'archives l'exécution écrit :

| `--devtools-trace-granularity` | Résultat |
|---|---|
| `session` (défaut) | Une archive pour toute l'exécution. |
| `test` | Une archive par test, chacune ne contenant que les commandes, la console, le réseau, les mutations DOM, les arbres a11y et les images de screencast de ce test. |

Il n'y a volontairement pas de valeur `spec` ici. La spec de cet adaptateur *est* son fichier de test, donc un troisième nom ne pourrait que désigner discrètement l'une des deux valeurs ci-dessus.

**Politique** - lesquelles de ces archives sont conservées :

| `--devtools-trace-policy` | Résultat |
|---|---|
| `on` (défaut) | Tout conserver. |
| `retain-on-failure` | Ne conserver que ce qui a échoué. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Acceptées, mais aujourd'hui elles se comportent **exactement comme `retain-on-failure`**. |

Ces quatre dernières ne tiennent pas encore compte des nouvelles tentatives, et mieux vaut le dire clairement que de le découvrir à travers une archive que vous attendiez : rien de ce que cet adaptateur transmet ne porte de numéro de tentative, donc un test relancé écrase son propre résultat antérieur et la question liée aux tentatives ne peut tout simplement pas être posée. Le backend journalise cette dégradation plutôt que de faire semblant. N'en choisissez une que si vous voulez `retain-on-failure` sous un nom qui aura plus de sens plus tard.

Les deux se combinent :

| Granularité | Politique | Ce que vous obtenez |
|---|---|---|
| `test` | `retain-on-failure` | Uniquement les tests en échec. |
| `session` | `retain-on-failure` | L'archive de toute l'exécution, si quelque chose y a échoué. |
| l'une ou l'autre | `on` | Tout. |

Chaque archive conservée avec la granularité `test` est nommée d'après son test (`trace-<test>-<hash>.zip`, le hash étant calculé à partir du nodeid du test afin que deux cas paramétrés partageant un titre ne puissent pas s'écraser). Une exécution qui ne conserve rien n'écrit rien du tout, et c'est voulu - les archives qui vous restent sont celles qui valent la peine d'être ouvertes, et un export refusé signifie que la politique fonctionne, pas qu'il y a eu un échec.

Définissez-les pour une exécution :

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Ou versionnez-les, pour qu'un contributeur qui clone le projet capture de la même façon sans qu'on ait à le lui dire :

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` dans `pyproject.toml` accepte les mêmes clés, et `pytest -o devtools_trace_policy=on tests/` remplace l'une d'elles pour une seule exécution sans modifier le fichier. Une version entièrement commentée - chaque paramètre et chaque variable d'environnement, avec le rôle de chacun - se trouve dans le dépôt à [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Un simple script passe les deux mêmes paramètres en arguments nommés :

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Nommer explicitement l'un ou l'autre sélectionne le mode trace.** Le flag CLI, l'option ini et l'argument de `enable()` l'impliquent tous, puisqu'une politique ou une granularité n'a aucun sens en mode live et qu'honorer l'une sans le mode abandonnerait silencieusement ce que vous avez demandé. `DEVTOOLS_TRACE_POLICY` et `DEVTOOLS_TRACE_GRANULARITY` ne le font volontairement **pas** : une variable exportée est ambiante et a pu être définie pour un autre script dans le même shell, donc basculer une exécution live en mode trace sur cette base retirerait un tableau de bord que personne n'a demandé à perdre - associez-les à `DEVTOOLS_TRACE=1`. Une exécution qui finit par ignorer un paramètre de trace exporté émet un avertissement, plutôt que de vous laisser constater l'absence d'une archive qui n'est jamais apparue.

Sous pytest, une valeur explicite de `devtools_trace` l'emporte sur cette implication à son propre niveau et en dessous, de sorte que `pytest -o devtools_trace=false` obtient une exécution live dans un projet dont le fichier ini versionne une politique ou une granularité. La ligne de commande (les flags `--devtools-trace*` et `-o`) constitue un niveau, le fichier ini le suivant, et la première ligne applicable ci-dessous décide :

| Le mode trace est décidé par | Résultat |
|---|---|
| `--devtools-trace` | activé |
| `-o devtools_trace=<bool>` | cette valeur |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, ou `-o` pour l'un ou l'autre | activé |
| `devtools_trace` dans le fichier ini | cette valeur |
| une politique ou une granularité dans le fichier ini | activé |
| `DEVTOOLS_TRACE` | lu par `enable()` lorsqu'aucun des éléments ci-dessus n'a décidé |

Il n'existe pas de flag pour « trace désactivée », c'est donc `-o devtools_trace=false` qui l'exprime en ligne de commande. Une politique ou une granularité laissée sans mode trace n'a aucun effet, n'active pas la capture à elle seule, et l'exécution émet un avertissement qui la nomme.

</TabItem>
</Tabs>

### Visualiser la trace {#viewing-the-trace}

Ouvrez n'importe quel `.zip` de trace dans le player officiel — la même UI DevTools dans un mode **player** dédié :

```bash
npx show-trace path/to/trace.zip      # dans un projet qui installe l'adaptateur
npx show-trace test-results/          # un dossier de zips par test, listés par test
pnpm show-trace path/to/trace.zip     # depuis le monorepo devtools
```

Le binaire `show-trace` est fourni avec `@wdio/selenium-devtools`, il est donc disponible dans tout projet qui l'installe — aucune dépendance supplémentaire. Un projet Python n'installe pas d'adaptateur JavaScript, mais le même player est fourni avec le backend que l'adaptateur récupère déjà pour vous : `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Comme l'adaptateur Selenium capture le **flux de mutations DOM** de la page ainsi qu'un instantané élément / accessibilité par commande à côté de chaque capture d'écran, une trace Selenium exploite l'ensemble des fonctionnalités du player — voyage dans le temps du DOM, onglet A11y et superposition de sélection de localisateur, onglet Transcript avec Copy-for-LLM, imbrication Cucumber Feature → Scenario → Step, et timeline navigable. Une trace Python contient le même flux de mutations et le même instantané par action (la lecture élément / a11y y est réservée au mode trace, et activée par défaut) ; l'imbrication Gherkin est le seul élément sans équivalent pytest.

La trace utilise un schéma NDJSON portable, donc le même `.zip` (ou répertoire) s'ouvre aussi dans d'autres visionneuses de traces compatibles. Voir la page **[Trace Player](/docs/devtools/trace-player)** pour une présentation complète.

Pour ouvrir une trace sans rien installer, ou pour partager un lien vers l'une d'elles, utilisez le [player hébergé](/docs/devtools/trace-player#hosted-player) sur [trace.webdriver.io](https://trace.webdriver.io) : il analyse le zip dans l'onglet de votre navigateur sans rien téléverser, ouvre un zip depuis une URL avec `?trace=<url>`, et un [lien](/docs/devtools/trace-player#links) peut indiquer l'action et l'onglet à ouvrir.

## API publique {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // définit les options d'exécution (voir ci-dessus)
DevTools.startTest(name, meta?)      // marque une limite de test nommée (scripts Node simples uniquement)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Sous Mocha / Jest / Cucumber, le plugin se branche automatiquement sur le cycle de vie de l'exécuteur, vous n'avez donc pas besoin d'appeler `startTest` / `endTest` manuellement - les appeler créerait des lignes en double.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # connecte et instrumente ; idempotent
devtools.disable()                    # démonte ; peut être appelé deux fois sans risque
devtools.wait_for_dashboard_close()   # bloque jusqu'à la fermeture de la fenêtre
devtools.get_capturer()               # le SessionCapturer actif, ou None
devtools.dashboard_url()              # l'URL où le tableau de bord est servi
devtools.export_trace()               # écrit l'archive de trace maintenant (mode trace uniquement)
```

`enable()` accepte un `host` et un `port` facultatifs, ainsi que des arguments nommés :

```python
devtools.enable(trace=True)                            # écrit un trace.zip ; n'ouvre aucune fenêtre
devtools.enable(trace=True, filmstrip=False)           # ... sans la filmstrip dense
devtools.enable(trace=True, a11y=False)                # ... sans la lecture élément / a11y par action
devtools.enable(trace_granularity='test')              # ... une archive par test (implique trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... ne garde que ce qui a échoué (implique trace=True)
```

`filmstrip` et `a11y` ne s'appliquent qu'au mode trace, et sont chacun activés par défaut (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` définissent la même chose depuis l'environnement). `trace` se rabat sur `DEVTOOLS_TRACE`. `trace_granularity` et `trace_policy` se rabattent sur `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`, et passer l'un ou l'autre active le mode trace à lui seul - voir [Combien d'archives, et lesquelles conserver](#how-many-archives-and-which-ones-to-keep). Une valeur hors de l'ensemble accepté émet un avertissement et se rabat sur la valeur par défaut, plutôt que d'être découverte plus tard sous la forme d'un fichier manquant.

Sous pytest, le plugin pilote tout cela à partir de `--devtools` / `--devtools-trace` (ou de l'option ini correspondante, ou de `DEVTOOLS_ENABLE=1`), et les limites des tests proviennent des hooks propres à pytest - il n'y a pas d'équivalent de `startTest` / `endTest` à appeler.

</TabItem>
</Tabs>

## Exemples {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Des exemples fonctionnels se trouvent dans le répertoire `examples/` à la racine du dépôt. Construisez l'espace de travail une fois (`pnpm install && pnpm build`), puis lancez-les depuis la racine du dépôt. `pnpm demo:selenium` exécute l'exemple par défaut (Cucumber) ; les variantes par exécuteur sont :

| Répertoire | Exécuteur | Commande |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha sur Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Les exemples Python se trouvent dans [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Installez l'adaptateur et construisez l'espace de travail une fois (`pnpm install && pnpm build`, pour que le backend existe), puis lancez-les depuis la racine du dépôt. Les démos exécutent `python3` tel quel, l'adaptateur doit donc être installé dans cet interpréteur : `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Exemple | Ce qu'il montre | Commande |
|---|---|---|
| `scripts/web_form.py` | La configuration en trois lignes d'un simple script | `pnpm demo:python` |
| `scripts/login.py` | Un script plus long : navigation, remplissage de formulaire, assertions | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium : l'application Horloge d'Android, ou les Réglages iOS avec `DEVTOOLS_MOBILE_PLATFORM=ios` (`pip install -r examples/selenium-py/requirements-mobile.txt` au préalable) | `pnpm demo:python:mobile` |
| `pytest/` | pytest avec une classe et un test au niveau du module, plus un `pytest.ini` qui versionne `devtools = true` et commente chaque autre paramètre avec son effet. Il s'exécute en mode live ; `DEVTOOLS_MODE=trace` le bascule en une archive par test en échec via le `conftest.py` propre à l'exemple (l'adaptateur lui-même ne lit pas `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Fonctionnalités {#features}

L'adaptateur Selenium offre la même expérience d'UI DevTools que WebdriverIO, dans les deux langages. Chaque fonctionnalité ci-dessous est capturée automatiquement sans configuration spécifique — le `DevTools.configure({})` de base en JavaScript, ou `pytest --devtools` en Python. La console et le réseau sont transmis via les handlers BiDi de Selenium, avec un repli sur un collecteur injecté en JavaScript. Les liens mènent à la référence complète de chaque fonctionnalité.

- **[Relance interactive des tests et visualisation](/docs/devtools/wdio/interactive-test-rerunning)** - Aperçus du navigateur en direct, captures d'écran par commande et relance d'un test/d'une suite en un clic
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Prenez un instantané d'un test en échec, relancez-le et comparez les deux exécutions côte à côte
- **[Prise en charge multi-frameworks](/docs/devtools/wdio/multi-framework-support)** - Détecte automatiquement Mocha, Jest, Cucumber ou un simple script en JavaScript ; pytest ou un simple script en Python
- **[Logs de la console](/docs/devtools/wdio/console-logs)** - Capturez et inspectez la sortie de la console du navigateur
- **[Logs réseau](/docs/devtools/wdio/network-logs)** - Surveillez les appels d'API et l'activité réseau
- **[Métadonnées](/docs/devtools/wdio/metadata)** - Capabilities de la session, environnement et timings par session de navigateur
- **[TestLens](/docs/devtools/wdio/testlens)** - Passez de n'importe quelle commande à la ligne de code source qui l'a déclenchée
- **[Screencast de session](/docs/devtools/wdio/screencast)** - Enregistrement vidéo automatique des sessions de navigateur
- **Timings de navigation** - Après chaque commande de navigation, les timings de chargement / DOM-ready / réponse, le nombre de ressources, les cookies et les informations du document sont attachés à la ligne de cette commande. Le résumé de la ligne affiche le temps de chargement en millisecondes avec deux décimales, par exemple `246.40 ms` ; les timings en pleine précision restent dans les données de performance de la ligne
- **[Mode trace](/docs/devtools/wdio/trace-mode)** - Capture headless produisant un `trace.zip` portable (sans fenêtre d'UI), dans les deux langages, avec découpage par test et rétention dans les deux (`traceGranularity` / `tracePolicy` en JavaScript ; `--devtools-trace-granularity` / `--devtools-trace-policy` en Python). Le `screenshot` / la `video` par test et la pièce jointe Allure en ligne restent réservés à JavaScript ; voir [Mode trace](#trace-mode)

En JavaScript, le screencast est la seule fonctionnalité ayant ses propres options (voir [Options de configuration](#configuration-options)) :

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

En Python, la sortie propre à l'exécution arrive aussi dans l'onglet Console : les enregistrements `logging` de Python (ceux de selenium et de l'adaptateur) et la sortie `print()` du test, dupliquée afin que votre terminal l'affiche toujours.

En Python, le screencast ne nécessite aucune configuration : Chrome transmet les images via CDP, les autres navigateurs se rabattent sur la capture d'écran de chaque commande, et l'encodage du `.webm` nécessite `ffmpeg` dans le `PATH`. En mode trace, ces mêmes images deviennent la filmstrip dense de l'archive au lieu d'un `.webm`, donc rien n'est encodé et `ffmpeg` n'est pas nécessaire ; sans flux poussé, cette filmstrip est construite à partir des captures d'écran des commandes capturées, plus les interrogations d'attente et les lectures au plus toutes les 200 ms (voir [Mode trace](#trace-mode)).

## Fonctionnement {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Le plugin patche les prototypes `Builder`, `WebDriver` et `WebElement` de `selenium-webdriver` au moment de l'import :

- **`Builder.build()`** - après la construction, le driver est enregistré auprès du capteur de session et le backend DevTools est démarré dans un processus enfant détaché.
- **Chaque méthode publique de `WebDriver` / `WebElement`** - enveloppée par la capture de commande (arguments + résultat + capture d'écran + source de l'appel).
- **`WebDriver.quit()`** - un hook de nettoyage attendu vide l'encodage du screencast, le tampon WebSocket et les métadonnées finales avant l'exécution du quit d'origine.

Lorsque BiDi est disponible (Chrome ≥114), les logs de la console, les exceptions JavaScript et les événements réseau sont transmis directement via les handlers BiDi de Selenium. Sinon, le plugin se rabat sur un script collecteur injecté côté navigateur, de sorte qu'une session Safari ou Appium liste quand même chaque requête, à partir de deux sources propres à la page. Un appel `fetch` / `XMLHttpRequest` passe par le patch du collecteur et porte sa méthode, ses en-têtes, son statut et son corps. Tout autre chargement (le document, les scripts, les styles, les images, les polices) provient du tampon Resource Timing de la page, avec ses timings et sa taille, mais sans en-têtes ni corps, et sans statut sur Safari ; l'onglet Network l'indique sur chacune de ces lignes.

Un `driver.wait()` constitue une seule ligne nommée d'après ce qu'il attendait, avec les commandes émises par sa condition imbriquées sous elle, plutôt qu'une ligne par interrogation ; voir [Waits](/docs/devtools/wdio/trace-mode#waits).

Le collecteur côté page est enregistré au début du document via BiDi (`script.addPreloadScript`), de sorte que chaque page s'instrumente avant l'exécution de ses propres scripts ; sans BiDi, il se rabat sur l'injection d'un `<script>` après chaque navigation. Il enregistre le **flux de mutations DOM** de la page et un instantané élément / accessibilité par commande, si bien qu'une trace contient de quoi reconstruire le DOM en direct à chaque étape (correspondance par navigation) — c'est ce qui alimente le voyage dans le temps du DOM et l'onglet A11y du player, plutôt qu'un rejeu limité aux captures d'écran.

</TabItem>
<TabItem value="python" label="Python">

Il n'y a pas de prototypes à patcher, donc l'adaptateur Python enveloppe la méthode par laquelle passe chaque commande, ainsi que la boucle d'attente de selenium :

- **`WebDriver.execute()`** - le point de passage unique de chaque commande. Les méthodes des éléments y délèguent aussi (`self._parent.execute`), de sorte que `click`, `send_keys` et `text` sont capturés par le même wrapper sans toucher aux classes d'éléments.
- **`WebDriverWait.until()` / `until_not()`** - une attente est une boucle côté client que `execute` ne voit qu'à travers ses interrogations ; elle est donc patchée aussi : elle devient une seule ligne nommée d'après ce qu'elle attendait, avec les commandes émises par sa condition imbriquées sous elle, et une attente expirée est une ligne en échec portant la `TimeoutException`. Voir [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Initialisation de la session** - à la première vraie commande, le driver est enregistré, les métadonnées sont envoyées, et BiDi, le collecteur et le screencast sont armés.
- **`quit()`** - intercepté avant le démontage de la session, afin que le screencast soit encodé et les dernières images vidées tant que le driver existe encore.

La console, les exceptions JavaScript et le réseau sont transmis via la couche BiDi de selenium (4.44+), que l'adaptateur active pour vous en injectant la capability `webSocketUrl` dans la requête `newSession`. Lorsque le driver n'expose aucun BiDi (Safari, et toutes les sessions servies par Appium), c'est le collecteur injecté dans la page qui remplit l'onglet Network, à partir de deux sources propres à la page. Un appel `fetch` / `XMLHttpRequest` passe par son patch et porte la méthode, les en-têtes, le statut et le corps. Tout autre chargement provient du tampon Resource Timing du document, avec ses timings et sa taille, mais sans en-têtes ni corps, et sans statut sur Safari.

Le **flux de mutations DOM** provient du même collecteur côté navigateur qu'en JavaScript, enregistré au début du document via BiDi afin qu'une page s'instrumente avant l'exécution de ses propres scripts. Avec BiDi désactivé (`DEVTOOLS_BIDI=0`), le collecteur est injecté dans chaque document via un `<script>`. Sur Chrome, le screencast est poussé par le navigateur via son propre websocket CDP — distinct du canal de commandes de la session, ce qui rend un vrai flux d'images sûr alors qu'une session Selenium n'est pas thread-safe.

</TabItem>
</Tabs>

## Mobile (Appium) {#mobile-appium}

Les sessions Appium sont capturées en mode live et en mode trace, dans les deux langages. Une session de navigateur mobile est capturée comme une session desktop ; une application native obtient les commandes, les captures d'écran et les données d'éléments à partir de l'arbre XML de la plateforme, sans DOM : en mode trace, la liste d'éléments et l'arbre d'accessibilité de chaque action sont construits à partir du source de la page de l'application, lu à côté de sa capture d'écran, ce qui représente sur iOS l'essentiel du coût de la capture. L'adaptateur Python envoie le source de la page au backend du tableau de bord, qui les construit lors de l'écriture de la trace. Cet adaptateur se base sur les capabilities de démarrage, donc la partie webview d'une application hybride est capturée comme si elle était toujours native (seul le service WebdriverIO suit les changements de contexte).

Essayez-le avec `pnpm demo:selenium:mobile` (JavaScript) ou `pnpm demo:python:mobile` (Python), lancé depuis la racine d'un checkout construit du dépôt devtools (étapes de configuration dans [Exécuter un exemple](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` exécute la spec iOS, et `DEVTOOLS_MOBILE=web` pilote le navigateur de l'appareil. Les prérequis se trouvent dans [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md) ; voir la [page Tests mobiles](/docs/devtools/mobile) pour la référence mobile complète. Le réseau d'une application native est capturé lorsque la session définit `appium:intercept: true` et qu'Appium exécute le plugin appium-interceptor ; voir [Réseau des applications natives](/docs/devtools/mobile#native-app-network).

## Limitations {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Limitation | Détail |
|-----------|--------|
| Relance d'une étape Cucumber | Le filtre `--name` de Cucumber cible des scénarios, pas des étapes Gherkin individuelles. La relance par étape du tableau de bord est désactivée sous Cucumber. |
| Réserve sur le mode headless | `headless: true` injecte `--headless=old` ; `--headless=new` produit des images CDP entièrement noires dans le screencast. |
| Viewport initial | L'iframe d'instantané du tableau de bord utilise par défaut 1280×800 jusqu'à ce que la première navigation se termine et que le collecteur côté navigateur signale le vrai viewport. |
| Workers parallèles | Les processus workers Jest/Vitest chargent chacun le plugin et rapportent comme une exécution distincte, donc le tableau de bord ne conserve que l'état du dernier worker. Exécutez en série (`--runInBand`) pour une seule exécution dans le tableau de bord. |
| Safari en mode live | Safari ne transmet les entrées synthétisées qu'à sa fenêtre au premier plan tout en signalant un succès, donc une entrée émise pendant qu'une autre fenêtre est au premier plan n'atteint rien. Sur Safari, le plugin ouvre le tableau de bord derrière le navigateur et ramène la fenêtre de la session au premier plan avant chaque clic sur un élément, saisie de touches, effacement ou soumission. Le mode trace n'ouvre aucune fenêtre et n'est pas concerné. |

</TabItem>
<TabItem value="python" label="Python">

| Limitation | Détail |
|-----------|--------|
| Pas de capture d'écran, de vidéo ni de pièce jointe Allure par test | Les **archives de trace** par test sont prises en charge (`--devtools-trace-granularity test`), mais les options `screenshot` et `video` par test de l'adaptateur JavaScript et sa pièce jointe `allure-js-commons` en ligne n'ont pas d'équivalent Python - les archives sont les artefacts. |
| Rétention liée aux tentatives dégradée | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` et `retain-on-failure-and-retries` sont acceptées mais se comportent exactement comme `retain-on-failure` : rien de ce qui est transmis ne porte de numéro de tentative, donc un test relancé écrase son propre résultat antérieur. Le backend journalise cette dégradation. |
| Node est requis dans tous les modes | Le backend est une application Node - il sert le collecteur de page, transporte le flux d'événements et construit l'archive de trace - donc Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ doit être présent même en mode trace, où aucune fenêtre ne s'ouvre. L'adaptateur le trouve ou le lance pour vous. |
| Les options du navigateur vous appartiennent | Il n'y a pas d'option `headless` ; configurez Chrome via l'objet `Options` de selenium comme vous le feriez habituellement. |
| La vidéo en mode live nécessite ffmpeg | Sans `ffmpeg` dans le `PATH`, l'encodage du `.webm` est ignoré avec un avertissement plutôt qu'une erreur. Le mode trace n'en encode aucun - ses images vont dans la filmstrip - il n'a donc jamais besoin de ffmpeg. |

</TabItem>
</Tabs>