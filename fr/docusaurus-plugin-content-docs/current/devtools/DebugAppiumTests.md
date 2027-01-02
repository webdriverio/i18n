---
id: debug-appium-tests
title: Déboguer les tests Appium
description: "Enregistrez l'exécution d'un test Appium étape par étape, avec une capture d'écran et l'arborescence des éléments de l'application après chaque étape qui modifie l'écran, puis rejouez-la après un échec, sur Android et iOS, sur votre machine et en CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Un test Appium en échec vous donne une erreur, comme une `NoSuchElementError` ou une attente expirée, mais pas ce que l'écran affichait ni quels éléments s'y trouvaient à ce moment-là. [WebdriverIO DevTools](/docs/devtools) enregistre l'exécution d'un test Appium étape par étape : chaque commande avec ses arguments et son résultat et, après chaque commande susceptible de modifier l'écran (un appui, une saisie, un balayage), une capture d'écran et, dans une application native, l'arborescence des éléments de l'application à ce moment-là. Vous rejouez l'enregistrement après l'exécution, ce qui vous permet de comprendre pourquoi un test a échoué sans le relancer. Cela fonctionne avec WebdriverIO, Selenium (JavaScript), Nightwatch et Python avec le client Appium, sur Android et iOS, pour les applications natives, les applications hybrides et les navigateurs mobiles. Cela s'exécute sur votre machine et dans votre CI, et l'enregistrement est un fichier que vous conservez.

## Contenu d'un enregistrement {#what-a-recording-contains}

| Session | Chaque étape contient |
| --- | --- |
| **Application native** | la commande, sa capture d'écran, ainsi que l'arborescence des éléments et l'arbre d'accessibilité lus depuis le page source de l'application |
| **Navigateur mobile** (Chrome sur Android, Safari sur iOS) | la commande, sa capture d'écran, le DOM de la page, la console et les requêtes réseau |
| **Application hybride** | les étapes natives comme pour une application. Avec WebdriverIO, les étapes de webview comme pour une page, sans données d'éléments par étape ; les autres adaptateurs enregistrent les étapes de webview comme natives |

Une application native n'a ni DOM ni console, et Appium ne fournit aucun événement réseau. Pour lister les requêtes d'une application Android native, ajoutez le plugin appium-interceptor comme décrit dans [Réseau des applications natives](/docs/devtools/mobile#native-app-network). La page [Tests mobiles](/docs/devtools/mobile) présente la liste complète de ce que chaque adaptateur capture.

## Configurer DevTools {#set-up-devtools}

La configuration ci-dessous enregistre en **mode trace** : elle écrit une trace rejouable par test et ne conserve que les tests qui ont échoué (Nightwatch en écrit une par session et les conserve toutes). C'est en mode trace que les étapes natives obtiennent leur arborescence d'éléments. Démarrez Appium comme d'habitude ; les exemples supposent qu'il écoute sur `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` est nécessaire car la prise en charge de BiDi par Appium n'implémente pas toutes les commandes utilisées par DevTools. Toutes les options se trouvent sur la page [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Configurez l'adaptateur dans un module que vos fichiers de test importent avant de construire un driver :

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest et Cucumber fonctionnent sans configuration supplémentaire. Toutes les options se trouvent sur la page [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Définissez `browserName: null` pour une application native, sinon Nightwatch renseigne Firefox. Cette configuration écrit une trace par session ; les traces par test et la conservation sont décrites dans [Déboguer les tests Nightwatch](/docs/devtools/debug-nightwatch-tests). Toutes les options se trouvent sur la page [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Avec pytest, rien n'est à ajouter dans vos fichiers de test. Un test Appium ordinaire :

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Les options de trace se passent en ligne de commande dans la section suivante. L'adaptateur nécessite Python 3.10+ et Node.js dans le `PATH` pour l'écriture des traces. Toutes les options se trouvent sur la page [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Pour iOS, utilisez `'appium:automationName': 'XCUITest'` et le `.app` ou le bundle id de votre application. La configuration des appareils, les versions des drivers et Appium 3 ou 4 sont traités dans [Prérequis](/docs/devtools/mobile#prerequisites).

## Rejouer un test Appium en échec étape par étape {#replay-a-failed-appium-test-step-by-step}

Exécutez le test qui échoue :

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

La trace de chaque test en échec est écrite dans un dossier `test-results/` : à côté de votre configuration WebdriverIO (ou dans `outputDir` si vous en avez défini un), et à côté des fichiers de test pour les autres adaptateurs. Avec les exemples ci-dessus, ouvrez-la dans le lecteur de traces depuis la racine du projet :

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Le lecteur affiche l'enregistrement dans le cadre de l'appareil sur lequel il a été exécuté :

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Ensuite :

1. Sélectionnez le test en échec. Ses commandes Appium sont listées en dessous dans l'ordre d'exécution, et celle qui a échoué est signalée.
2. Parcourez les commandes une à une, ou faites glisser le long de la timeline sous l'écran. L'écran affiche la capture prise après la commande sélectionnée. Les lectures, les attentes et les recherches d'éléments ne produisent pas de capture propre : elles affichent celle de la dernière commande susceptible d'avoir modifié l'écran. Une attente expirée montre donc l'application telle qu'elle était au début de l'attente, et non au moment où elle a abandonné.
3. Utilisez les panneaux sur le bord droit pour trouver la cause :

| Vous voulez savoir | Consultez |
| --- | --- |
| L'erreur et la ligne qui l'a levée | **Errors**, puis **Source** pour voir le code du test |
| Si l'élément recherché était à l'écran, et sous quel id ou libellé | **A11y**, l'arborescence des éléments de l'application à la commande sélectionnée |
| Avec quels arguments la commande a été appelée et ce qu'elle a renvoyé | **Log** |
| Quelles requêtes l'application a effectuées (navigateur mobile, ou application Android native avec appium-interceptor) | **Network** |

Un sélecteur qui échoue avec « element not found » alors que la capture d'écran montre l'élément signifie généralement que l'id, le libellé ou le texte de l'élément diffère du sélecteur ; l'onglet **A11y** montre ce que l'application expose réellement. Les locators y sont affichés sous la forme Appium, comme `android=new UiSelector()…` ou `-ios predicate string:…`.

Pour ouvrir une trace sans rien installer, déposez le dossier sur [trace.webdriver.io](https://trace.webdriver.io) ; le fichier est lu dans l'onglet de votre navigateur et n'est envoyé nulle part.

## Rejouer un test qui n'échoue qu'en CI {#replay-a-test-that-fails-only-in-ci}

La même configuration fonctionne en CI, où aucune fenêtre ne peut s'ouvrir. Téléversez les dossiers `test-results/` comme artefact de build et ouvrez-les comme ci-dessus ; avec `retain-on-failure`, une exécution réussie ne laisse rien à téléverser. Sur GitHub Actions :

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Ajoutez des [secrets](/docs/devtools/dashboard#secret-redaction) pour les mots de passe, les jetons d'API et les autres valeurs sensibles avant de partager une trace.

## Déboguer un test Appium instable {#debug-a-flaky-appium-test}

Un test instable échoue lors d'une exécution et réussit lors de la suivante, souvent parce qu'un élément n'était pas encore à l'écran, qu'une animation était encore en cours ou que le clavier masquait la cible. Conservez la tentative en échec à côté d'une tentative réussie et comparez leurs étapes.

Avec WebdriverIO ou Selenium sous Mocha, relancez une fois les tests en échec et modifiez la politique pour conserver chaque test ayant nécessité une relance :

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Chaque tentative écrit son propre dossier, avec un suffixe `-retry1` pour la relance. Ouvrez les deux et trouvez la première étape où les captures d'écran ou l'arborescence des éléments diffèrent. Les adaptateurs Python et Nightwatch ne savent pas quelle tentative ils enregistrent ; conservez donc toutes les traces lors des exécutions où vous traquez l'instabilité : `--devtools-trace-policy on` avec pytest. La configuration Nightwatch ci-dessus conserve déjà toutes les traces.

## Suivre une exécution en direct {#watch-a-run-live}

Omettez `mode: 'trace'` (ou les options `--devtools-trace-*` avec pytest, en passant `--devtools` à la place) pour ouvrir le tableau de bord DevTools pendant l'exécution du test. Il affiche chaque commande et sa capture d'écran en temps réel. L'arborescence des éléments par étape n'est enregistrée qu'en mode trace.

## Confier un échec à un agent de code {#hand-a-failure-to-a-coding-agent}

Chaque trace contient `transcript.md`, un résumé Markdown des commandes du test avec leurs sélecteurs, valeurs et erreurs. Indiquez à votre agent la trace du test en échec et demandez-lui de lire d'abord `transcript.md`, ou cliquez sur **Copy** dans l'onglet **Transcript** du lecteur. [Agents IA](/docs/ai-agents) couvre le reste de cette configuration.

## Étapes suivantes {#next-steps}

- [Tests mobiles](/docs/devtools/mobile) : ce que chaque adaptateur capture sur Android et iOS, le réseau des applications natives et les exemples mobiles exécutables.
- [Mode trace](/docs/devtools/wdio/trace-mode) : toutes les options de trace, y compris la granularité et la conservation.
- [Lecteur de traces](/docs/devtools/trace-player) : les onglets du lecteur, les raccourcis clavier et les liens partageables.