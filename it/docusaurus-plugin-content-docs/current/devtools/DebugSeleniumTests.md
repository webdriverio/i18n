---
id: debug-selenium-tests
title: Eseguire il debug dei test Selenium
description: "Esegui il debug dei test Selenium WebDriver in JavaScript o Python con pytest riproducendo la pagina, lo screenshot, le richieste di rete e l'output della console di ogni comando, sulla tua macchina e in CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Un test Selenium che fallisce ti fornisce uno stack trace, come una `NoSuchElementException` o un'attesa scaduta, ma non come appariva la pagina, quale richiesta è fallita o cosa diceva la console del browser in quel momento. [WebdriverIO DevTools](/docs/devtools) registra tutto questo per ogni comando WebDriver di un test Selenium, in JavaScript (Mocha, Jest, Cucumber o uno script semplice) e Python (pytest o uno script semplice). Usa la **modalità live** per osservare un test che fallisce, ispezionare ogni passaggio e rieseguirlo sulla tua macchina, e la **modalità trace** per conservare un file riproducibile di ogni fallimento in CI. Non è necessario riscrivere i tuoi test né passare a WebdriverIO.

## Eseguire il debug di un test Selenium che fallisce in Python con pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Gli utenti Python installano `selenium-devtools-py` da PyPI, non il pacchetto npm `@wdio/selenium-devtools`. L'intero ciclo consiste in tre comandi, e i tuoi file di test restano invariati:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` apre la dashboard mentre i test vengono eseguiti. In CI, aggiungi invece `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` per conservare una trace riproducibile di ogni test fallito. Seleziona **Python** nelle schede qui sotto per i dettagli di ogni passaggio.

## Configurare DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Installa l'adapter:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Importalo all'inizio del tuo file di test. Con Mocha, Jest e Cucumber quella singola riga è tutta la configurazione necessaria; l'adapter trova da solo il runner e i suoi test.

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

L'adapter richiede Node.js 22.23.4+, 24.22.1+ o 26.15.1+ e `selenium-webdriver` 4.8 o successivo. Le configurazioni per Jest, Cucumber e script semplici si trovano nella pagina [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Installa l'adapter, poi il backend della dashboard una sola volta:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Con pytest non è necessario aggiungere nulla ai tuoi file di test. Questo è un normale test Selenium:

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

L'adapter richiede Python 3.10+, `selenium>=4.44` e Node.js 22.23.4+, 24.22.1+ o 26.15.1+ nel `PATH`, perché il backend della dashboard è un'applicazione Node. La configurazione per script semplici si trova nella pagina [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Eseguire il debug di un test che fallisce sulla tua macchina {#debug-a-failing-test-on-your-machine}

Esegui il test che fallisce:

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

La dashboard di DevTools si apre in una nuova finestra del browser e si popola man mano che il test viene eseguito. Al termine dell'esecuzione:

1. Seleziona il test fallito nella barra laterale. L'elenco **Actions** mostra i suoi comandi WebDriver nell'ordine in cui sono stati eseguiti, e quello fallito è contrassegnato.
2. Seleziona un comando. Il riquadro del browser mostra la pagina com'era dopo quel comando, così puoi vedere se l'elemento che stavi aspettando era presente, nascosto o coperto.
3. Usa le schede in basso per trovare la causa:

| Vuoi sapere | Consulta |
| --- | --- |
| L'errore e la riga che lo ha generato | **Errors**, poi **Source** per vedere il codice del test |
| Con quali argomenti è stato chiamato il comando selezionato e cosa ha restituito | **Log** |
| Se una chiamata API è fallita o ha restituito qualcosa di inatteso | **Network**, poi seleziona una richiesta per vederne header, stato e tempi |
| Se l'app ha registrato un errore o lanciato un'eccezione | **Console** |

4. Correggi il test o l'app, poi fai clic su ▶ nella riga del test per rieseguire solo quel test. La riesecuzione avvia un nuovo processo, quindi esegue il codice modificato, e riporta i risultati nella stessa finestra.

Le asserzioni, da `node:assert` in JavaScript e il semplice `assert` con pytest, sono righe a sé stanti che riportano i valori attesi ed effettivi, così un valore errato compare nell'elenco accanto ai comandi che lo hanno letto.

## Eseguire il debug di un test che passa in locale ma fallisce in CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

In CI non c'è uno schermo su cui aprire una dashboard, quindi registra invece una trace e conserva solo i test falliti.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Configura l'adapter una sola volta in un modulo importato dai tuoi file di test, e passa alla modalità trace solo in CI:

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

In ogni file di test, importa quel modulo al posto di `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Il modulo viene eseguito una sola volta, indipendentemente da quanti file di test lo importano, e prima che venga creato il primo driver, che è il momento in cui l'adapter legge le sue opzioni.

</TabItem>
<TabItem value="python" label="Python">

Passa le opzioni di trace sulla riga di comando in CI. Specificare una granularità o una policy attiva automaticamente la modalità trace:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Le trace vengono scritte in una cartella `test-results/` accanto ai file di test. Un test superato non scrive nulla, quindi un'esecuzione riuscita non lascia nulla da caricare. Carica le cartelle come artifact della build. Su GitHub Actions:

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

Per aprire le trace, scarica l'artifact, estrailo ed esegui:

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

Il [trace player](/docs/devtools/trace-player) elenca ogni test con il suo esito, a partire dai fallimenti. Ha le stesse schede della dashboard, più il time-travel del DOM, la scheda **A11y** e l'overlay degli elementi, che copiano un locator funzionante per qualsiasi elemento toccato dal test, e una filmstrip scorrevole dell'esecuzione. Per aprire una trace senza installare nulla, trascina la cartella su [trace.webdriver.io](https://trace.webdriver.io); il file viene letto nella scheda del tuo browser e non viene caricato da nessuna parte.

Per impostazione predefinita, le trace mascherano i campi password e gli header `Authorization`, `Cookie` e `Set-Cookie`. Aggiungi dei [secrets](/docs/devtools/dashboard#secret-redaction) per altri valori, come i token API, prima di condividere una trace: l'opzione `secrets` in JavaScript, `--devtools-secret-env <NAME>` con pytest.

## Eseguire il debug di un test instabile {#debug-a-flaky-test}

Un test instabile (flaky) fallisce in un'esecuzione e passa in quella successiva. Confronta le due esecuzioni invece di leggere due log affiancati.

Sulla tua macchina, passa il mouse sulla riga del test fallito e fai clic sull'icona con il bug e il pulsante play accanto a ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserva l'esecuzione fallita, riesegue il test e apre la scheda **Compare** con entrambe le esecuzioni allineate comando per comando, incluse console e rete. Il primo comando in cui differiscono viene evidenziato. Funziona sia per JavaScript che per Python.

In CI, ripeti i test falliti e conserva la trace di ogni test che ha richiesto un nuovo tentativo:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Modifica la policy in `test/devtools.js` dalla sezione precedente:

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

Quindi esegui Mocha con i retry:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Ogni tentativo scrive la propria cartella, con un suffisso `-retry1` per il nuovo tentativo, così puoi aprire il tentativo fallito accanto a quello riuscito. La conservazione basata sui retry è verificata con Mocha; le altre policy sono elencate in [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

L'adapter Python non sa quale tentativo di un test sta registrando, quindi le policy basate sui retry si comportano come `retain-on-failure`: un test che è fallito e poi è passato in un nuovo tentativo non viene conservato. Per individuare un test instabile in CI, conserva la trace di ogni test nelle esecuzioni in cui lo stai cercando:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Passare un fallimento a un agente di programmazione {#hand-a-failure-to-a-coding-agent}

Ogni trace contiene `transcript.md`, un riepilogo in Markdown dei comandi del test con i relativi selettori, valori ed errori. Indica al tuo agente la trace del test fallito e chiedigli di leggere prima `transcript.md`, oppure fai clic su **Copy** nella scheda **Transcript** del player per incollare la trascrizione e gli errori in una chat.

## Risoluzione dei problemi {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). L'adapter non è riuscito a trovare Chrome in cui aprire la finestra della dashboard. L'esecuzione continua; apri l'URL stampato in un browser qualsiasi.

**La finestra della dashboard tenta di aprirsi in CI.** Usa la modalità trace in CI come mostrato sopra. Per mantenere la modalità live senza finestra, imposta `openUi: false` in `DevTools.configure()` (JavaScript) o `DEVTOOLS_OPEN=0` (Python).

**Un'esecuzione Python non cattura nulla.** La cattura è opt-in: passa `--devtools` o `--devtools-trace`, oppure imposta `devtools = true` nella configurazione di pytest. Verifica che Node.js sia nel `PATH`, poiché il backend è necessario anche in modalità trace, ed esegui `selenium-devtools backend-path` per verificare se il backend è installato.

**Compaiono due righe per un solo test.** `DevTools.startTest()` e `DevTools.endTest()` servono solo per gli script semplici. Con Mocha, Jest o Cucumber l'adapter sa già dove inizia e finisce ogni test; rimuovi le chiamate.

## Passaggi successivi {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): tutte le opzioni per JavaScript e Python, e le configurazioni per Jest, Cucumber e script semplici.
- [Trace Mode](/docs/devtools/wdio/trace-mode): cosa contiene una trace e come funzionano granularità e conservazione.
- [Trace Player](/docs/devtools/trace-player): le schede del player, le scorciatoie da tastiera e i link condivisibili.
- [Mobile Testing](/docs/devtools/mobile): esegui il debug dei test Appium su Android e iOS.
- [Allure Integration](/docs/devtools/allure): allega le trace a un report Allure.