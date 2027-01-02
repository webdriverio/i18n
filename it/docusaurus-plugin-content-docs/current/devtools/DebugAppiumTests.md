---
id: debug-appium-tests
title: Eseguire il debug dei test Appium
description: "Registra l'esecuzione di un test Appium passo dopo passo, con uno screenshot e l'albero degli elementi dell'app dopo ogni passo che modifica lo schermo, e riproducila dopo un fallimento, su Android e iOS, sulla tua macchina e in CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Un test Appium che fallisce ti restituisce un errore, come un `NoSuchElementError` o un'attesa scaduta, ma non ciò che mostrava lo schermo né quali elementi erano presenti in quel momento. [WebdriverIO DevTools](/docs/devtools) registra l'esecuzione di un test Appium passo dopo passo: ogni comando con i suoi argomenti e il suo risultato e, dopo ogni comando che può modificare lo schermo (un tap, la digitazione, uno swipe), uno screenshot e, in un'app nativa, l'albero degli elementi che l'app aveva in quel momento. Riproduci la registrazione dopo l'esecuzione, così puoi capire perché un test è fallito senza eseguirlo di nuovo. Funziona con WebdriverIO, Selenium (JavaScript), Nightwatch e Python con il client Appium, su Android e iOS, per app native, app ibride e browser mobili. Viene eseguito sulla tua macchina e nella tua CI, e la registrazione è un file che puoi conservare.

## Cosa contiene una registrazione {#what-a-recording-contains}

| Sessione | Ogni passo contiene |
| --- | --- |
| **App nativa** | il comando, il suo screenshot, l'albero degli elementi e l'albero di accessibilità letti dal page source dell'app |
| **Browser mobile** (Chrome su Android, Safari su iOS) | il comando, il suo screenshot, il DOM della pagina, la console e le richieste di rete |
| **App ibrida** | i passi nativi come un'app. Con WebdriverIO, i passi nella webview come una pagina, senza dati sugli elementi per ogni passo; gli altri adapter registrano i passi nella webview come nativi |

Un'app nativa non ha DOM né console, e Appium non fornisce eventi di rete. Per elencare le richieste di un'app nativa Android, aggiungi il plugin appium-interceptor come descritto in [Native app network](/docs/devtools/mobile#native-app-network). La pagina [Mobile Testing](/docs/devtools/mobile) contiene l'elenco completo di ciò che ogni adapter acquisisce.

## Configurare DevTools {#set-up-devtools}

La configurazione seguente registra in **trace mode**: scrive una trace riproducibile per ogni test e conserva solo i test falliti (Nightwatch ne scrive una per sessione e le conserva tutte). La trace mode è quella in cui i passi nativi ottengono il loro albero degli elementi. Avvia Appium come fai di solito; gli esempi presuppongono che sia in ascolto su `127.0.0.1:4723`.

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

`'wdio:enforceWebDriverClassic': true` è necessario perché il supporto BiDi di Appium non implementa tutti i comandi usati da DevTools. Tutte le opzioni sono descritte nella pagina [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Configura l'adapter in un modulo che i tuoi file di test importano prima di creare un driver:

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

Mocha, Jest e Cucumber funzionano senza ulteriori configurazioni. Tutte le opzioni sono descritte nella pagina [Selenium DevTools](/docs/devtools/selenium).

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

Imposta `browserName: null` per un'app nativa, altrimenti Nightwatch imposta Firefox. Questa configurazione scrive una trace per sessione; le trace per singolo test e la loro conservazione sono descritte in [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests). Tutte le opzioni sono descritte nella pagina [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Con pytest non serve aggiungere nulla ai tuoi file di test. Un normale test Appium:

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

Le opzioni di trace vanno passate da riga di comando, come mostrato nella sezione successiva. L'adapter richiede Python 3.10+ e Node.js nel `PATH` per lo scrittore delle trace. Tutte le opzioni sono descritte nella pagina [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Per iOS, usa `'appium:automationName': 'XCUITest'` e il file `.app` o il bundle id della tua app. La configurazione del dispositivo, le versioni dei driver e Appium 3 o 4 sono trattati in [Prerequisites](/docs/devtools/mobile#prerequisites).

## Riprodurre passo dopo passo un test Appium fallito {#replay-a-failed-appium-test-step-by-step}

Esegui il test che fallisce:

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

La trace di ogni test fallito viene scritta in una cartella `test-results/`: accanto alla configurazione di WebdriverIO (o all'interno di `outputDir`, se ne hai impostata una) e accanto ai file di test per gli altri adapter. Con gli esempi precedenti, aprila nel trace player dalla root del progetto:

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

Il player mostra la registrazione all'interno della cornice del dispositivo su cui è stata eseguita:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Poi:

1. Seleziona il test fallito. I suoi comandi Appium sono elencati sotto di esso nell'ordine in cui sono stati eseguiti, e quello fallito è evidenziato.
2. Scorri i comandi uno alla volta, oppure trascina lungo la timeline sotto lo schermo. Lo schermo mostra lo screenshot acquisito dopo il comando selezionato. Letture, attese e ricerche di elementi non producono un'acquisizione propria: mostrano quella dell'ultimo comando che poteva modificare lo schermo. Un'attesa scaduta mostra quindi l'app com'era quando l'attesa è iniziata, non quando si è interrotta.
3. Usa i pannelli sul bordo destro per trovare la causa:

| Vuoi sapere | Guarda |
| --- | --- |
| L'errore e la riga che lo ha generato | **Errors**, poi **Source** per vedere il codice del test |
| Se l'elemento cercato era sullo schermo, e con quale id o etichetta | **A11y**, l'albero degli elementi dell'app al comando selezionato |
| Con quali argomenti è stato chiamato il comando e cosa ha restituito | **Log** |
| Quali richieste ha effettuato l'app (browser mobile, o un'app nativa Android con appium-interceptor) | **Network** |

Un selettore che fallisce con "element not found" mentre lo screenshot mostra l'elemento di solito significa che l'id, l'etichetta o il testo dell'elemento differiscono dal selettore; la scheda **A11y** mostra ciò che l'app espone realmente. I locator in quella scheda sono nel formato di Appium, come `android=new UiSelector()…` o `-ios predicate string:…`.

Per aprire una trace senza installare nulla, trascina la cartella su [trace.webdriver.io](https://trace.webdriver.io); il file viene letto nella scheda del tuo browser e non viene caricato da nessuna parte.

## Riprodurre un test che fallisce solo in CI {#replay-a-test-that-fails-only-in-ci}

La stessa configurazione funziona in CI, dove non è possibile aprire alcuna finestra. Carica le cartelle `test-results/` come artifact della build e aprile come descritto sopra; con `retain-on-failure`, un'esecuzione riuscita non lascia nulla da caricare. Su GitHub Actions:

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

Aggiungi dei [secrets](/docs/devtools/dashboard#secret-redaction) per password, token API e altri valori prima di condividere una trace.

## Eseguire il debug di un test Appium instabile {#debug-a-flaky-appium-test}

Un test instabile (flaky) fallisce in un'esecuzione e passa in quella successiva, spesso perché un elemento non era ancora sullo schermo, un'animazione era ancora in corso o la tastiera copriva l'obiettivo. Conserva il tentativo fallito accanto a uno riuscito e confronta i loro passi.

Con WebdriverIO o Selenium sotto Mocha, ripeti una volta i test falliti e cambia la policy per conservare ogni test che ha richiesto un nuovo tentativo:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Ogni tentativo scrive la propria cartella, con il suffisso `-retry1` per il nuovo tentativo. Aprile entrambe e trova il primo passo in cui gli screenshot o l'albero degli elementi differiscono. Gli adapter per Python e Nightwatch non sanno quale tentativo stanno registrando, quindi conserva tutte le trace nelle esecuzioni in cui dai la caccia all'instabilità: `--devtools-trace-policy on` con pytest. La configurazione di Nightwatch mostrata sopra conserva già tutte le trace.

## Osservare un'esecuzione in tempo reale {#watch-a-run-live}

Ometti `mode: 'trace'` (oppure le opzioni `--devtools-trace-*` con pytest, passando invece `--devtools`) per aprire la dashboard di DevTools durante l'esecuzione del test. Mostra ogni comando e il relativo screenshot nel momento in cui avviene. L'albero degli elementi per ogni passo viene registrato solo in trace mode.

## Affidare un fallimento a un coding agent {#hand-a-failure-to-a-coding-agent}

Ogni trace contiene `transcript.md`, un riepilogo in Markdown dei comandi del test con i relativi selettori, valori ed errori. Indica al tuo agent la trace del test fallito e chiedigli di leggere prima `transcript.md`, oppure fai clic su **Copy** nella scheda **Transcript** del player. [AI Agents](/docs/ai-agents) descrive il resto di questa configurazione.

## Passi successivi {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): cosa acquisisce ogni adapter su Android e iOS, la rete delle app native e gli esempi mobile eseguibili.
- [Trace Mode](/docs/devtools/wdio/trace-mode): tutte le opzioni delle trace, inclusi granularità e conservazione.
- [Trace Player](/docs/devtools/trace-player): le schede del player, le scorciatoie da tastiera e i link condivisibili.