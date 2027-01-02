---
id: debug-selenium-tests
title: Déboguer les tests Selenium
description: "Déboguez les tests Selenium WebDriver en JavaScript ou en Python avec pytest en rejouant la page, la capture d'écran, les requêtes réseau et la sortie console de chaque commande, sur votre machine et en CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Un test Selenium en échec vous donne une trace d'appels, comme une `NoSuchElementException` ou une attente expirée, mais pas l'apparence de la page, la requête qui a échoué ni ce que la console du navigateur affichait à ce moment-là. [WebdriverIO DevTools](/docs/devtools) enregistre tout cela pour chaque commande WebDriver d'un test Selenium, en JavaScript (Mocha, Jest, Cucumber ou un script simple) et en Python (pytest ou un script simple). Utilisez le **mode live** pour observer un test en échec, inspecter chaque étape et le relancer sur votre machine, et le **mode trace** pour conserver un fichier rejouable de chaque échec en CI. Vous n'avez pas besoin de réécrire vos tests ni de passer à WebdriverIO.

## Déboguer un test Selenium en échec en Python avec pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Les utilisateurs de Python installent `selenium-devtools-py` depuis PyPI, et non le paquet npm `@wdio/selenium-devtools`. Toute la boucle tient en trois commandes, et vos fichiers de test restent inchangés :

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` ouvre le tableau de bord pendant l'exécution des tests. En CI, ajoutez plutôt `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` pour conserver une trace rejouable de chaque test en échec. Choisissez **Python** dans les onglets ci-dessous pour les détails de chaque étape.

## Configurer DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Installez l'adaptateur :

```sh
npm install @wdio/selenium-devtools --save-dev
```

Importez-le en haut de votre fichier de test. Avec Mocha, Jest et Cucumber, cette seule ligne constitue toute la configuration ; l'adaptateur trouve lui-même le runner et ses tests.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

L'adaptateur nécessite Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ et `selenium-webdriver` 4.8 ou ultérieur. Les configurations pour Jest, Cucumber et les scripts simples se trouvent sur la page [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Installez l'adaptateur, puis le backend du tableau de bord une seule fois :

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Avec pytest, rien n'est à ajouter dans vos fichiers de test. Voici un test Selenium ordinaire :

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

L'adaptateur nécessite Python 3.10+, `selenium>=4.44`, et Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ dans le `PATH`, car le backend du tableau de bord est une application Node. La configuration pour les scripts simples se trouve sur la page [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Déboguer un test en échec sur votre machine {#debug-a-failing-test-on-your-machine}

Exécutez le test qui échoue :

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

Le tableau de bord DevTools s'ouvre dans une nouvelle fenêtre de navigateur et se remplit au fil de l'exécution du test. Une fois l'exécution terminée :

1. Sélectionnez le test en échec dans la barre latérale. La liste **Actions** affiche ses commandes WebDriver dans l'ordre où elles ont été exécutées, et celle qui a échoué est signalée.
2. Sélectionnez une commande. Le panneau du navigateur affiche la page telle qu'elle était après cette commande, ce qui vous permet de voir si l'élément attendu était présent, masqué ou recouvert.
3. Utilisez les onglets du bas pour trouver la cause :

| Vous voulez savoir | Consultez |
| --- | --- |
| L'erreur et la ligne qui l'a levée | **Errors**, puis **Source** pour voir le code du test |
| Avec quoi la commande sélectionnée a été appelée et ce qu'elle a renvoyé | **Log** |
| Si un appel d'API a échoué ou a renvoyé quelque chose d'inattendu | **Network**, puis sélectionnez une requête pour voir ses en-têtes, son statut et son temps de réponse |
| Si l'application a journalisé une erreur ou levé une exception | **Console** |

4. Corrigez le test ou l'application, puis cliquez sur ▶ sur la ligne du test pour relancer uniquement ce test. La relance démarre un nouveau processus, elle exécute donc votre code modifié, et ses résultats s'affichent dans la même fenêtre.

Les assertions, issues de `node:assert` en JavaScript et de `assert` simple sous pytest, forment des lignes à part entière portant les valeurs attendue et réelle, de sorte qu'une valeur erronée apparaît dans la liste à côté des commandes qui l'ont lue.

## Déboguer un test qui réussit en local mais échoue en CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

La CI n'a pas d'écran pour ouvrir un tableau de bord, enregistrez donc plutôt une trace, et ne conservez que les tests en échec.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Configurez l'adaptateur une seule fois dans un module importé par vos fichiers de test, et passez en mode trace uniquement en CI :

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

Dans chaque fichier de test, importez ce module à la place de `@wdio/selenium-devtools` :

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Le module s'exécute une seule fois, quel que soit le nombre de fichiers de test qui l'importent, et avant la création du premier driver, moment où l'adaptateur lit ses options.

</TabItem>
<TabItem value="python" label="Python">

Passez les options de trace sur la ligne de commande de la CI. Indiquer une granularité ou une politique active à lui seul le mode trace :

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Les traces sont écrites dans un dossier `test-results/` à côté des fichiers de test. Un test réussi n'écrit rien, donc une exécution au vert ne laisse rien à téléverser. Téléversez les dossiers en tant qu'artefact de build. Sur GitHub Actions :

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

Pour ouvrir les traces, téléchargez l'artefact, décompressez-le et exécutez :

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

Le [lecteur de traces](/docs/devtools/trace-player) liste chaque test avec son résultat, les échecs en premier. Il dispose des mêmes onglets que le tableau de bord, ainsi que du voyage dans le temps du DOM, de l'onglet **A11y** et de la superposition d'éléments, qui copient un localisateur fonctionnel pour tout élément manipulé par le test, et d'une pellicule parcourable de l'exécution. Pour ouvrir une trace sans rien installer, déposez le dossier sur [trace.webdriver.io](https://trace.webdriver.io) ; le fichier est lu dans l'onglet de votre navigateur et n'est téléversé nulle part.

Par défaut, les traces masquent les champs de mot de passe ainsi que les en-têtes `Authorization`, `Cookie` et `Set-Cookie`. Ajoutez des [secrets](/docs/devtools/dashboard#secret-redaction) pour d'autres valeurs, comme les jetons d'API, avant de partager une trace : l'option `secrets` en JavaScript, `--devtools-secret-env <NAME>` sous pytest.

## Déboguer un test instable {#debug-a-flaky-test}

Un test instable échoue lors d'une exécution et réussit lors de la suivante. Comparez les deux exécutions plutôt que de lire deux journaux côte à côte.

Sur votre machine, survolez la ligne du test en échec et cliquez sur l'icône insecte-et-lecture à côté de ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserve l'exécution en échec, relance le test et ouvre l'onglet **Compare** avec les deux exécutions alignées commande par commande, y compris leur console et leur réseau. La première commande où elles diffèrent est mise en évidence. Cela fonctionne aussi bien pour JavaScript que pour Python.

En CI, relancez les tests en échec et conservez la trace de chaque test ayant nécessité une relance :

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Modifiez la politique dans `test/devtools.js` de la section précédente :

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Puis exécutez Mocha avec des relances :

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Chaque tentative écrit son propre dossier, avec un suffixe `-retry1` pour la relance, ce qui vous permet d'ouvrir la tentative en échec à côté de celle qui a réussi. La conservation tenant compte des relances est vérifiée avec Mocha ; les autres politiques sont listées sous [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

L'adaptateur Python ne sait pas quelle tentative d'un test il enregistre, de sorte que les politiques tenant compte des relances se comportent comme `retain-on-failure` : un test qui a échoué puis réussi lors d'une relance n'est pas conservé. Pour attraper un test instable en CI, conservez la trace de chaque test lors des exécutions où vous le traquez :

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Confier un échec à un agent de codage {#hand-a-failure-to-a-coding-agent}

Chaque trace contient `transcript.md`, un résumé Markdown des commandes du test avec leurs sélecteurs, valeurs et erreurs. Indiquez à votre agent la trace du test en échec et demandez-lui de lire d'abord `transcript.md`, ou cliquez sur **Copy** dans l'onglet **Transcript** du lecteur pour coller la transcription et les erreurs d'échec dans une conversation.

## Dépannage {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). L'adaptateur n'a pas trouvé Chrome pour y ouvrir la fenêtre du tableau de bord. L'exécution continue ; ouvrez l'URL affichée dans n'importe quel navigateur.

**La fenêtre du tableau de bord tente de s'ouvrir en CI.** Utilisez le mode trace en CI comme indiqué ci-dessus. Pour conserver le mode live sans fenêtre, définissez `openUi: false` dans `DevTools.configure()` (JavaScript) ou `DEVTOOLS_OPEN=0` (Python).

**Une exécution Python ne capture rien.** La capture doit être activée explicitement : passez `--devtools` ou `--devtools-trace`, ou définissez `devtools = true` dans votre configuration pytest. Vérifiez que Node.js est dans le `PATH`, car le backend est également nécessaire en mode trace, et exécutez `selenium-devtools backend-path` pour vérifier si le backend est installé.

**Deux lignes apparaissent pour un seul test.** `DevTools.startTest()` et `DevTools.endTest()` sont réservés aux scripts simples. Avec Mocha, Jest ou Cucumber, l'adaptateur sait déjà où chaque test commence et se termine ; supprimez ces appels.

## Étapes suivantes {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium) : toutes les options pour JavaScript et Python, ainsi que les configurations pour Jest, Cucumber et les scripts simples.
- [Mode Trace](/docs/devtools/wdio/trace-mode) : ce que contient une trace et comment fonctionnent la granularité et la conservation.
- [Lecteur de traces](/docs/devtools/trace-player) : les onglets du lecteur, les raccourcis clavier et les liens partageables.
- [Tests mobiles](/docs/devtools/mobile) : déboguer des tests Appium sur Android et iOS.
- [Intégration Allure](/docs/devtools/allure) : joindre des traces à un rapport Allure.