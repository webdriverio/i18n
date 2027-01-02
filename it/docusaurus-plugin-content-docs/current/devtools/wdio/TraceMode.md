---
id: trace-mode
title: Modalità trace
description: "Cattura artefatti di trace headless con la modalità trace di DevTools e configura formato, granularità, conservazione, screenshot, video e asserzioni."
---

Percorso di cattura headless: non si apre nessuna finestra dell'interfaccia DevTools. Al termine della sessione l'adapter scrive gli artefatti di trace in una cartella `test-results/`: sotto l'`outputDir` (o il `rootDir`) di WebdriverIO e, per Selenium e Nightwatch, accanto al file di test, con ripiego sulla directory di configurazione e poi sulla directory corrente. Per la granularità `session` / `spec` si tratta di un `trace-<sessionId>.zip` (o di una directory `trace-<sessionId>/`); per la granularità `test` ogni test ha una propria sottocartella (vedi [Granularità della trace](#trace-granularity--tracegranularity)). L'artefatto è portabile e contiene tutto il necessario per il replay offline, il confronto da parte di agenti AI o qualsiasi consumatore che preferisca un file a un'interfaccia live.

La modalità trace è **mutuamente esclusiva con la modalità live**. Scegline una per sessione: chi esegue il debug in modo interattivo vuole la modalità live; gli agenti che confrontano esecuzioni o i bot di CI che raccolgono artefatti vogliono la trace.

## Abilitazione {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // opzionale; 'zip' (predefinito) | 'ndjson-directory'
    }
  ]
]
```

La modalità trace richiede WebDriver BiDi (Chrome 114+, Firefox 130+), che WebdriverIO abilita automaticamente.

Quando un worker termina, il servizio WebdriverIO stampa il percorso di ogni trace conservata, indipendentemente dal `logLevel`:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Una trace scartata da una [`tracePolicy`](#retention--tracepolicy) non viene scritta né stampata.

Per provarla, esegui l'esempio mocha in modalità trace con `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`; aggiungi `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` per la conservazione per singolo test. La configurazione è [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium e Nightwatch includono la stessa pipeline di trace: consulta le pagine dei rispettivi adapter per la sintassi di abilitazione specifica del framework: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Contenuto dell'artefatto {#whats-inside-the-artifact}

| File | Contenuto |
|---|---|
| `trace.trace` | NDJSON con `context-options` + eventi di azione `before` / `after`; una riga per record. Contiene anche un evento `frame-snapshot` per azione, per i visualizzatori che renderizzano una pagina per azione: una pagina che contiene lo screenshot di quell'azione, che il suo `resourceOverrides` mappa sul file sotto `resources/` invece di memorizzare l'immagine una seconda volta |
| `trace.network` | Voci di rete in stile HAR, una per riga; una voce letta dal buffer Resource Timing della pagina (senza BiDi, ad es. Safari o Appium) riporta `_source: "resource-timing"` e `_resourceType` |
| `trace.mutations` | Flusso NDJSON delle mutazioni del DOM alla base del DOM time-travel; omesso se non è stato catturato nulla |
| `transcript.md` | Riepilogo Markdown leggibile da persone/LLM con tempi, selettori e annotazioni dei valori |
| `resources/page@<id>-<ts>.png` (o `.jpeg`) | Screenshot acquisito a ogni azione rivolta all'utente, nominato in base al suo formato di immagine effettivo |
| `resources/page@<id>-<ts>-elements.json` | Elenco piatto degli elementi interagibili in quell'azione |
| `resources/page@<id>-<ts>-snapshot.txt` | Snapshot dell'albero di accessibilità indentato per profondità (adatto all'AI) |
| `resources/<sha1>.png` (o `.jpeg`) | Fotogrammi densi del filmstrip, indirizzati per contenuto, nominati in base al loro formato di immagine effettivo |
| `resources/src@<sha1>.txt` | Sorgente del test catturato per la scheda Source |
| `resources/<sha1>` | Corpi delle risposte di rete e i fogli di stile e i font usati dalle pagine (vedi [`traceResources`](#stylesheets-and-fonts-traceresources)), indirizzati per contenuto |
| `page-resources.ndjson` | Indice dei fogli di stile e dei font memorizzati, una riga per URL; omesso se non è stato memorizzato nulla |

### Cosa conta come "azione" {#what-counts-as-an-action}

I comandi passano attraverso una allow-list prima di produrre voci nella trace. Esempi che finiscono nella trace:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

La risoluzione dei locator (`$`, `$$`, `findElement(s)`), il polling di `executeScript` di Selenium e il `clearValue` che `setValue` esegue internamente sono deliberatamente esclusi: non rappresentano un'intenzione rivolta all'utente e aggiungerebbero rumore alla timeline. Le attese esplicite (`waitFor*`, `waitUntil`, `waitForElement*` di Nightwatch, `driver.wait` di Selenium, `WebDriverWait` di Python; vedi [Attese](#waits)), le letture di elementi (`getText`, `isDisplayed`, …), le letture di pagina come `getTitle` ed `execute` invece compaiono. La allow-list è `ACTION_MAP` in [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Quali azioni catturano la pagina {#which-actions-capture-the-page}

Una riga di azione in modalità trace porta con sé una cattura della pagina: uno screenshot, l'albero di accessibilità e l'elenco degli elementi, oltre al sorgente della pagina su un'app nativa. Ogni cattura costa letture della pagina tramite il driver, quindi ogni adapter ne esegue una solo per i comandi che possono modificare la pagina. Letture e attese (`getText`, `isDisplayed`, `waitForDisplayed`, …) e asserzioni non ne eseguono: le loro righe compaiono comunque nella trace e mostrano la cattura dell'ultimo comando che ne ha eseguita una. Il primo comando tracciato di ogni test viene catturato anche se è una lettura, così un test che inizia con una lettura ha un fotogramma da mostrare (con l'interfaccia `describe`/`it` di Nightwatch, il primo comando di ogni modulo).

Selenium, Nightwatch e Python catturano tutti gli altri comandi, compresi quelli che possono navigare senza essere nella allow-list (`executeScript`, `actions`, `submitForm` di Nightwatch), ed eseguono un'ulteriore cattura alla fine di un test quando dopo l'ultima cattura seguono delle letture, così le letture successive a un click che naviga mostrano la pagina a cui il click ha portato.

### Attese {#waits}

Un'attesa scritta dal test è una singola riga, nominata in base a ciò che ha atteso: `Element.waitForExist` sul suo selettore per un'attesa su un locator di elemento, `Element.waitForDisplayed` per un'attesa sulla visibilità di un elemento e `Browser.waitForFunction` per un'attesa su qualsiasi altra condizione. La riga compare non appena l'attesa inizia e viene aggiornata quando termina, quindi la dashboard live mostra un'attesa lunga come in esecuzione invece di elencarla solo una volta conclusa. Un'attesa che va in timeout è una riga fallita che riporta il timeout, nell'elenco Actions, nella scheda Errors e nella trace.

I comandi emessi dalla condizione dell'attesa sono annidati sotto la sua riga, una riga per ogni chiamata distinta anziché una per ogni poll, sia nella dashboard live sia nel trace player. Sono compressi per impostazione predefinita e si espandono da soli quando l'attesa è fallita o contiene la riga selezionata. La freccia accanto a un'attesa è un pulsante a sé, quindi è raggiungibile da tastiera (`Enter` o `Space` la espande o la comprime), mentre `Enter` sulla riga seleziona comunque l'attesa. Un'attesa avviata all'interno della condizione di un'altra attesa viene annidata sotto quest'ultima.

Un comando sotto un'attesa che è fallito prima che l'attesa avesse successo, come un `getText` su un elemento che compare un istante dopo, è un poll che l'attesa ha superato ritentando, non un fallimento: viene mostrato in modo neutro con il suo errore in un tooltip, non espande l'attesa ed è escluso dalla scheda Errors, dai fallimenti copiati e dagli errori della trace. Sotto un'attesa andata in timeout, gli stessi comandi mantengono i loro errori, poiché è l'ultimo poll a spiegare il timeout.

Cosa mostra ciascun adapter:

| Adapter | Attese | Annidati sotto l'attesa |
|---|---|---|
| WebdriverIO | `waitUntil` e la famiglia `waitFor*` | I comandi emessi da una condizione `waitUntil` e i poll di un'attesa su elemento (come `isExisting`). |
| Nightwatch | `waitUntil` e la famiglia `waitForElement*` | I comandi emessi da una condizione `waitUntil`. Una riga `waitForElement*` non ha figli: Nightwatch esegue il polling dell'elemento tramite il proprio trasporto, che il plugin non vede. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` diventa `waitForElementLocated` (`Element.waitForExist`) sul suo locator, `until.elementIsVisible` diventa `waitForElementVisible` (`Element.waitForDisplayed`) e qualsiasi altra condizione diventa `wait` (`Browser.waitForFunction`), etichettata con la descrizione della condizione. | I comandi emessi dalla condizione. I poll `findElement(s)` di un'attesa su elemento sono annidati nella dashboard live ma esclusi dalla trace, come ogni ricerca di locator. |
| Selenium (Python) | `WebDriverWait(...).until(...)` e `until_not(...)`. `EC.presence_of_element_located` diventa `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` diventa `waitForElementVisible` (`Element.waitForDisplayed`) e qualsiasi altra condizione, compresi tutti gli `until_not`, diventa `wait` (`Browser.waitForFunction`), etichettata con la condizione (una condizione di `expected_conditions` con il suo nome e i suoi argomenti). | Come per JavaScript. |

## Formato di output — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // predefinito: 'zip'
}
```

- **`zip`** (predefinito) — un singolo archivio in `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`** — gli stessi file decompressi in `test-results/trace-<sessionId>/`. Un passaggio di decompressione in meno per i consumatori scriptati o agentici che vogliono fare grep / streaming dell'NDJSON direttamente.

Lo `zip` si apre nel [player `show-trace`](/docs/devtools/trace-player) ufficiale o nel [player ospitato](/docs/devtools/trace-player#hosted-player) su trace.webdriver.io; una trace `ndjson-directory` si apre in altri visualizzatori di trace compatibili, oppure va prima compressa in zip per aprirla in `show-trace`.

## Granularità della trace — `traceGranularity` {#trace-granularity--tracegranularity}

Quanti artefatti di trace produce un'esecuzione:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // predefinito: 'session'
}
```

| Valore | Output |
|---|---|
| `session` (predefinito) | Una trace per worker/sessione — `test-results/trace-<sessionId>.zip`. |
| `spec` | Una trace per file di spec, in `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Più piccola e più facile da esplorare. |
| `test` | Una trace **per test**, ciascuna nella propria cartella: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Per la granularità `test` il nome della cartella è composto dal nome base della spec, uno slug del titolo del test, il browser e un suffisso `-retry<N>` per i tentativi ripetuti — ad es. `test-results/login_e2e-logs-in-chrome/trace.zip`, con un primo retry in `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Le trace per test sono le più esplorabili e si abbinano al meglio a una politica di conservazione, in modo che vengano scritte solo le trace che ti interessano.

Apri l'intera esecuzione in una volta con `npx show-trace test-results/`: il player elenca ogni test con il suo esito, prima i fallimenti (vedi [Aprire un'intera esecuzione](/docs/devtools/trace-player#opening-a-whole-run)).

## Conservazione — `tracePolicy` {#retention--tracepolicy}

Per impostazione predefinita ogni trace viene conservata (`'on'`). Per conservare solo quelle interessanti — ideale con `traceGranularity: 'test'`:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // predefinito: 'on'
}
```

| Politica | Conserva la trace quando… |
|---|---|
| `'on'` (predefinito) | Sempre — ogni trace viene scritta. |
| `'retain-on-failure'` | Il tentativo **finale** del test è fallito. Una sequenza di retry fallito-poi-superato termina come `passed`, quindi *non* viene conservata — non conservi inutilmente un test instabile che alla fine è diventato verde. |
| `'retain-on-first-failure'` | Il **tentativo 0** è fallito, indipendentemente dal fatto che un retry successivo sia stato superato. |
| `'on-first-retry'` | Il test è stato ripetuto almeno una volta (esiste un tentativo 1). |
| `'on-all-retries'` | Esiste un qualsiasi tentativo ripetuto (tentativo ≥ 1). |
| `'retain-on-failure-and-retries'` | Il tentativo finale è fallito **oppure** il test è stato ripetuto. |

Una porzione non conservata viene scartata e mai scritta su disco. Le politiche basate sui retry si basano su un **registro degli esiti** per tentativo che l'adapter mantiene per ogni id di test stabile tra i retry, così `retain-on-failure` e `retain-on-first-failure` valutano il tentativo corretto. Quando un runner non espone informazioni sui retry per tentativo, tutte le politiche tranne `retain-on-failure` degradano a `retain-on-failure`; un'esecuzione senza esiti osservati (ad es. un semplice script standalone) fallisce in modo **aperto** e conserva la trace piuttosto che rischiare di scartarne una di cui hai bisogno.

> La conservazione basata sui retry è verificata end-to-end per **WebdriverIO** (mocha / cucumber) e **Selenium** (mocha). Per **Nightwatch**, `retain-on-failure` funziona, ma le altre politiche basate sui retry degradano a essa perché `--retries` di Nightwatch riesegue internamente un testcase senza riattivare gli hook per test. Anche gli `specFileRetries` cross-process di WDIO ricadono al di fuori del registro (per worker). Consulta la [pagina dell'adapter Nightwatch](/docs/devtools/nightwatch#trace-mode) per i dettagli.

## Filmstrip denso — `filmstrip` {#dense-filmstrip--filmstrip}

**Per impostazione predefinita** la trace registra uno screencast **denso e continuo**, così il player offre una riproduzione fluida invece di saltare da un fotogramma all'altro. I fotogrammi densi si affiancano ai fotogrammi per azione (che contengono gli snapshot del DOM). Imposta `filmstrip: false` per registrare un solo fotogramma per azione — una trace più piccola senza registratore continuo:

```ts
{
  mode: 'trace',
  filmstrip: false // disattivazione — un fotogramma per azione (il predefinito è true)
}
```

- I fotogrammi densi vengono aggiunti **accanto** ai fotogrammi per azione (che contengono gli snapshot del DOM), quindi nessun dato del DOM va perso — quando sono presenti fotogrammi densi, questi sostituiscono il filmstrip sparso per azione durante lo scorrimento.
- I fotogrammi vengono diradati all'esportazione (a ≥100 ms di distanza) e indirizzati per contenuto, quindi i fotogrammi identici (un'attesa statica) si riducono a una sola risorsa. Il buffer della sessione live è limitato da `screencast.maxBufferFrames` (predefinito 2000).
- La registrazione usa il registratore di screencast — push CDP su Chrome/Chromium, polling di screenshot altrove. Sui browser non Chrome il polling emette molti comandi `takeScreenshot`; abbinalo all'opzione di silenziamento degli step del tuo reporter (vedi [Integrazione con Allure](/docs/devtools/allure)).
- Il registratore a polling salta un tick mentre un comando o una cattura per azione tiene occupato il driver, così i suoi poll non si accodano davanti al test. Quando il fotogramma più recente ha tre intervalli di età, esegue comunque il polling, quindi l'intervallo più lungo è di circa tre intervalli più uno screenshot, ma mai durante un click, la digitazione o una cattura. Lo screenshot di ogni cattura per azione viene conservato come fotogramma.
- L'adapter Python non ha un registratore a polling. Senza uno screencast in push (un'app nativa, Safari, Firefox) il suo filmstrip è costruito dagli screenshot dei comandi catturati, più un fotogramma per ogni comando emesso da un `WebDriverWait` che restituisce un risultato, al massimo ogni 200 ms per qualsiasi altra lettura, e la cattura di fine test come ultimo fotogramma.

`filmstrip` è disponibile su tutti e tre gli adapter (WebdriverIO / Selenium / Nightwatch).

## Fogli di stile e font: `traceResources` {#stylesheets-and-fonts-traceresources}

Per impostazione predefinita una trace memorizza i fogli di stile e i font usati dalle sue pagine, e il player riproduce la pagina con questi dall'archivio invece di caricarli dal sito sotto test. Una pagina riprodotta viene quindi renderizzata allo stesso modo anche dopo che il sito cambia, e anche per chi la visualizza senza poter raggiungere il sito. Le immagini vengono comunque caricate dal sito.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (predefinito) | 'none'
}
```

- **`'styles'`** (predefinito) memorizza i fogli di stile e i font referenziati dalle pagine di ogni archivio, ciascuno una sola volta tramite hash del contenuto, con un limite di 1 MiB per risorsa e 8 MiB per archivio. Una risorsa oltre un limite viene riprodotta dal sito.
- **`'none'`** non memorizza nulla, e la pagina riprodotta carica i suoi fogli di stile e font dal sito durante l'esecuzione.

Il collector della pagina rilegge ogni risorsa dalla cache HTTP del browser, quelle cross-origin solo dove il sito consente CORS (un foglio di stile same-origin che non può rileggere ripiega sulle sue regole già analizzate), e la trace esclude queste letture dalle sue righe di rete. La modalità live non rilegge nulla.

Anche l'adapter Python li memorizza: disattivalo con `--devtools-trace-resources none`, la chiave ini `devtools_trace_resources = none`, `DEVTOOLS_TRACE_RESOURCES=none` o `enable(trace_resources="none")`. Richiede un backend almeno recente quanto la versione fissata dall'adapter; uno più vecchio non memorizza nulla.

Cosa non copre:

- Immagini, media e fogli di stile o font provenienti da host di tracciamento vengono sempre riprodotti dal sito, così come qualsiasi cosa oltre i limiti di dimensione o un foglio di stile cross-origin il cui server non invia header CORS.
- Le letture del collector avvengono nella pagina sotto test, quindi la pagina può vederle: compaiono nel suo `PerformanceObserver` e nel suo buffer Resource Timing, perciò uno script di real-user-monitoring potrebbe segnalarle, e un service worker risponde a esse come a qualsiasi altro fetch.
- Una lettura cross-origin che il server rifiuta per CORS fa sì che il browser registri un errore CORS nella console della pagina, che la trace registra.
- Una riga di rete viene scartata solo quando è sicuramente una lettura. Una riga senza il tempo di inizio proprio del browser, o una che il browser ha contrassegnato come caricamento di foglio di stile o font, rimane, quindi occasionalmente una lettura può comparire come seconda riga.
- Un'app nativa non ha un documento, quindi non viene memorizzato nulla.

## Screenshot e video per test — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Con `traceGranularity: 'test'` ogni test può anche produrre uno screenshot autonomo e/o una porzione di video per test, rispecchiando la familiare ergonomia di screenshot/video in caso di fallimento:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (predefinito) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (predefinito) | qualsiasi valore di tracePolicy
}
```

| Opzione | Valori | Comportamento |
|---|---|---|
| `screenshot` | `'off'` (predefinito) · `'on'` · `'only-on-failure'` | `'on'` cattura dopo ogni test; `'only-on-failure'` solo dopo un test fallito. PNG. |
| `video` | `'off'` (predefinito) · qualsiasi valore di `tracePolicy` | Registra lo screencast in modo continuo e conserva la porzione di ogni test secondo la stessa semantica di conservazione di `tracePolicy`. WebM; la codifica richiede `ffmpeg` nel `PATH`. Impostare un valore diverso da `off` avvia il registratore autonomamente — non servono anche `filmstrip` o `screencast.enabled`. |

Entrambe sono limitate alla modalità trace + `traceGranularity: 'test'` (l'ambito per test a cui si collegano). Con granularità più grossolane non hanno effetto.

- **WebdriverIO** — `screenshot` / `video` sono opzioni del servizio; vengono allegati inline ad Allure quando è presente `@wdio/allure-reporter`.
- **Selenium** — stesse opzioni nelle sue `DevToolsOptions`; vengono allegati inline ad Allure tramite `allure-js-commons` quando è attivo un adapter runner di Allure.
- **Nightwatch** — **solo produzione**: i file vengono scritti nella directory di output della trace (ed elencati nel manifest), ma non allegati inline ad Allure — Nightwatch non ha un'API di allegato Allure live. Vedi [Limitazioni della modalità trace](/docs/devtools/limitations).

> `screencast.enabled` è la registrazione `.webm` continua separata della **modalità live** e viene ignorata in modalità trace. In modalità trace usa `filmstrip` (fotogrammi densi nella trace) o `video` per test; i campi di regolazione dello screencast (`quality`, `maxWidth`, `pollIntervalMs`, …) si applicano comunque a qualunque registratore sia in esecuzione.

## Manifest degli artefatti — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Scrive un `devtools-artifacts-<sessionId>.json` accanto alla trace — un indice generico che reporter e CI consumano per individuare gli artefatti prodotti (ogni trace / screenshot / video, più lo stato di ciascun test):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // predefinito: disattivato; attivato automaticamente quando viene rilevato Allure
}
```

- **Disattivato per impostazione predefinita.** Si **attiva automaticamente** quando viene rilevato un reporter Allure — `@wdio/allure-reporter` di WebdriverIO nella configurazione, o un runtime `allure-js-commons` di Selenium attivo.
- **Per Nightwatch è opt-in**: non ha un segnale Allure live da rilevare automaticamente (`nightwatch-allure` opera a posteriori), quindi non si attiva mai automaticamente — impostalo esplicitamente se vuoi il manifest.

Il manifest è alla versione di formato 2 (`manifestVersion: 2`). I percorsi degli artefatti sono relativi alla directory del manifest, quindi la directory può essere spostata; un percorso su un'altra unità Windows resta assoluto. Il tentativo che ha determinato l'esito di un test riporta `final: true`. Uno `specFile` all'interno della directory di lavoro dell'esecuzione viene memorizzato relativo a essa, mentre uno al di fuori resta come riportato dall'adapter, quindi può essere ancora assoluto. Senza un `TRACEPARENT`, tutti i tentativi di uno stesso test condividono un trace id derivato da `DEVTOOLS_RUN_ID` e dall'uid del test. Riferimento a livello di campo: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Asserzioni — `captureAssertions` {#assertions--captureassertions}

Le asserzioni compaiono come righe di azione a pieno titolo nella trace (attivo per impostazione predefinita; imposta `captureAssertions: false` per disattivarlo):

- **`node:assert`** — catturate in tutti e tre gli adapter JavaScript come righe `assert.<method>`. L'adapter Python cattura allo stesso modo l'istruzione `assert` nativa di Python; vedi la scheda Python di [Selenium → Asserzioni](/docs/devtools/selenium#assertions).
- **`expect` di WebdriverIO** — i matcher `expect(...)` superati *e* falliti (`expect($el).toHaveText(...)`, `toBeExisting()`, …) compaiono come righe `expect.<matcher>` che riportano il valore atteso, la posizione nel sorgente dell'elemento e uno snapshot; i comandi di polling interni del matcher vengono soppressi, così viene mostrata solo l'asserzione. Un `expect` su un valore semplice (`expect(text).toContain('x')`) esegue il matcher incluso da Jest, che non attiva nessuno degli hook di asserzione di WebdriverIO; è comunque una riga `expect.<matcher>`, superata o fallita, posizionata alla chiamata di `expect`, e una fallita riporta il messaggio del matcher. Questo vale per l'`expect` globale e per `import { expect } from '@wdio/globals'`; un `expect` in una condizione `waitUntil` viene annidato sotto la riga dell'attesa, come un'unica riga che ogni poll sostituisce. Un matcher di elemento o browser con opzioni proprie, come `toHaveText('x', { wait: 0 })`, non attiva nessun hook in expect-webdriverio fino alla 8.1.0; viene comunque accorpato nella lettura effettuata, come un'unica riga `expect.<matcher>`.
- **`browser.assert.*` / `browser.verify.*` di Nightwatch** — le asserzioni native compaiono come righe `assert.<m>` / `verify.<m>`.

Le asserzioni superate vengono mostrate in verde; quelle fallite in rosso con il messaggio di errore.

Una riga di asserzione indica l'elemento a cui si riferisce, quindi selezionarla evidenzia quell'elemento con un riquadro nello snapshot. Una chiamata `node:assert` (o un `assert` Python) riceve valori anziché elementi, quindi il suo elemento viene ricavato dal punto in cui è stato letto il valore asserito: `assert.equal(await heading.getText(), 'Secure Area')` indica il selettore di `heading`, e lo stesso vale per un valore proveniente da qualsiasi altra lettura di elemento, inclusi `getHTML` e `getComputedRole`. Conta solo una lettura effettuata in precedenza nello stesso test (o scenario Cucumber), e un valore letto dalla pagina stessa anziché da un elemento, come il titolo o l'URL, non indica alcun elemento, anche quando il testo di qualche elemento è identico: `assert.notEqual(await browser.getTitle(), 'Secure Area')` non evidenzia nulla. `browser.getTitle()` di WebdriverIO è una riga `Page.getTitle` a sé, e `expect(browser).toHaveTitle(...)` viene accorpato in quella lettura come un'unica riga `expect.toHaveTitle`.

## Misurare il costo della cattura {#measuring-capture-cost}

Un'esecuzione in modalità trace è più lenta di una live perché, per ogni azione catturata, l'adapter legge la pagina tramite il driver: url, titolo, albero di accessibilità, elenco degli elementi e uno screenshot. Un'app nativa non ha nessuna delle letture di pagina: la sua cattura è uno screenshot più il sorgente della pagina, da cui vengono costruiti l'elenco degli elementi e l'albero di accessibilità, e il sorgente della pagina è la metà costosa (circa metà di una cattura Android e la maggior parte di una iOS). Imposta `DEVTOOLS_CAPTURE_TIMING=1` in un'esecuzione in modalità trace per vedere dove va quel tempo:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Quando la trace viene scritta, l'esecuzione stampa su stderr una tabella con numero, totale, mediana, p95 e massimo di ogni lettura, più quanta parte del tempo reale dell'esecuzione è stata impiegata nelle catture, e aggiunge i record grezzi, una riga per cattura, a `capture-timing-<pid>.ndjson` accanto alla trace (un file per processo worker). Ogni record indica il comando e cosa ha attivato la cattura: `action` per un comando dell'utente, `wait-poll` per un comando emesso da un'attesa, `matcher-poll` per una cattura effettuata mentre un matcher `expect` di WebdriverIO era in polling e `final` per la cattura di WebdriverIO del risultato dell'ultima azione.

- Gli adapter JavaScript emettono tutte le letture di una cattura contemporaneamente e il driver le serve in ordine, quindi il tempo di una lettura dall'emissione al completamento include l'attesa dietro alle letture precedenti. Le colonne `svc` sottraggono quell'attesa e danno il costo proprio della lettura; `process` è il passaggio in-process che trasforma le letture in uno snapshot e `capture` l'intera cattura.
- Senza screencast CDP (Safari, Appium), il registratore del [`filmstrip`](#dense-filmstrip--filmstrip) esegue il polling di uno screenshot ogni 200 ms, condividendo il driver con le catture. Un'ultima riga `filmstrip recorder:` conta gli screenshot acquisiti e il loro tempo dall'emissione al completamento, i tick saltati e il motivo (`driver busy`: un comando o una cattura teneva occupato il driver; `fresh frame`: lo screenshot di una cattura acquisito meno di un intervallo prima è già il fotogramma; `shot in flight`: il suo screenshot precedente non aveva ancora risposto), e quanti screenshot delle catture per azione ha conservato come fotogrammi. La modalità push CDP non acquisisce screenshot e non stampa alcuna riga.
- L'adapter Python legge una cosa alla volta e cronometra lo screenshot e le due letture di pagina, nello stesso formato di record. Cronometra solo i comandi che effettuano una cattura; su un'app nativa legge lo screenshot e il sorgente della pagina, e un fotogramma solo di filmstrip non viene cronometrato.

La variabile si limita a misurare: nulla viene catturato in modo diverso e, se non è impostata, nulla viene cronometrato o scritto. Funziona allo stesso modo su ogni adapter.

## Test su dispositivi mobili {#mobile-testing}

Le sessioni Appium vengono catturate in modalità live e trace. Il discriminante è il **nome del browser** nelle capabilities, non il dispositivo:

- **Web mobile** (Chrome su Android, Safari su iOS): stessa pipeline di snapshot basata sul DOM del desktop.
- **App nativa** (senza `browserName`): gli script DOM iniettati nella pagina vengono disattivati; l'albero XML di Appium alimenta invece il serializzatore degli snapshot.
- **App ibrida**: solo WebdriverIO segue la sessione all'interno della sua webview; gli altri adapter decidono in base alle capabilities di avvio.

Il `context-options` della trace registra piattaforma, modello e versione del sistema operativo, così il visualizzatore etichetta correttamente i fotogrammi. Esegui gli esempi con `pnpm demo:wdio:mobile` (anche `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Vedi **[Test su dispositivi mobili](/docs/devtools/mobile)** per il riferimento completo.

## Visualizzare l'artefatto {#viewing-the-artifact}

Apri una trace nel **[Trace Player](/docs/devtools/trace-player)** ufficiale — l'interfaccia DevTools di WebdriverIO in una modalità player dedicata di sola lettura:

```sh
show-trace trace-<sessionId>.zip          # bin nel PATH dopo l'installazione
npx show-trace trace-<sessionId>.zip      # oppure tramite npx
npx show-trace test-results/              # ogni zip in una cartella, elencato per test
```

Il player offre DOM time-travel, la scheda A11y e l'overlay di selezione dei locator, la scheda Transcript con Copy-for-LLM, le schede Errors / Console / Network / Source e una timeline scorribile. Lo stesso `.zip` portabile si apre anche in altri visualizzatori di trace autonomi e nel visualizzatore integrato di un report Allure. Vedi la pagina **[Trace Player](/docs/devtools/trace-player)** per la guida completa, le funzionalità e le scorciatoie da tastiera.

Per aprire una trace senza installare nulla, o per condividerne un link, usa il [player ospitato](/docs/devtools/trace-player#hosted-player) su [trace.webdriver.io](https://trace.webdriver.io): analizza lo zip nella scheda del tuo browser senza caricare nulla, apre uno zip da un URL con `?trace=<url>`, e un [link](/docs/devtools/trace-player#links) può indicare l'azione e la scheda da aprire.

## Locator nella scheda A11y {#locators-in-the-a11y-tab}

Il bin `show-trace` fornito da ciascun adapter apre lo stesso archivio nel player DevTools, che espone in più una **scheda A11y**: l'albero di accessibilità catturato per ogni azione, dove cliccando su una riga si copia il locator di quell'elemento.

Questi locator sono scritti nel dialetto del runner che ha registrato la trace, quindi si incollano direttamente nel framework che l'ha prodotta. Un elemento identificato solo dal suo testo è `a*=Logout` in WebdriverIO e `//a[contains(., "Logout")]` in Selenium — con la didascalia della chiamata che lo risolve, `By.xpath()`. Nightwatch preferisce un locator CSS nativo come `button[type="submit"]`, perché è l'unico runner che legge una semplice stringa di selettore con una strategia CSS predefinita, e ripiega su XPath (con didascalia `useXpath()` / `locateStrategy: 'xpath'`) solo quando non esiste un locator CSS univoco. Tutti gli altri locator sono CSS portabile.

Per il consumo da parte di LLM / agenti, leggi direttamente `transcript.md` — è una resa Markdown compatta delle azioni con selettori e valori.

## Per saperne di più {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)** — la guida completa al player `show-trace`, funzionalità e scorciatoie da tastiera.
- **[Integrazione con Allure](/docs/devtools/allure)** — come gli artefatti trace / screenshot / video vengono allegati a un report Allure.
- **[Supporto cross-framework](/docs/devtools/cross-framework)** — la matrice delle funzionalità per adapter (WebdriverIO / Selenium / Nightwatch).
- **[Limitazioni della modalità trace](/docs/devtools/limitations)** — cosa tralascia la modalità trace e le lacune note per adapter.
- **[Riferimento di configurazione](/docs/devtools/reference)** — tutte le opzioni a colpo d'occhio.