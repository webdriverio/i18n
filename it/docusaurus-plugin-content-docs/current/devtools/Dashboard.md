---
id: dashboard
title: La Dashboard
description: "Osserva le esecuzioni dei test in tempo reale nella dashboard DevTools, riesegui singoli test o suite e configura la finestra della dashboard e il backend."
---

La modalità live apre la UI di DevTools in una finestra del browser esterna e trasmette l'esecuzione dei test in tempo reale. È la controparte interattiva della [Trace Mode](/docs/devtools/wdio/trace-mode), che salta la UI e scrive invece un artefatto offline portabile. La modalità live è abilitata di default (`mode: 'live'`), quindi basta eseguire i test WebdriverIO per avviare la dashboard.

Quando esegui i test, la UI di DevTools si apre automaticamente in una finestra del browser esterna e i test iniziano subito con una visualizzazione in tempo reale. Al termine dell'esecuzione iniziale, usa i pulsanti play per rieseguire singoli test o suite e il pulsante stop per interrompere i test in esecuzione in qualsiasi momento.

## Cosa mostra la dashboard {#what-the-dashboard-shows}

- **Anteprima live del browser** — osserva il browser sotto test mentre i comandi vengono eseguiti.
- **Avanzamento dei test** — suite e test si aggiornano mentre vengono eseguiti.
- **Esecuzione dei comandi** — ogni azione compare nel momento in cui avviene. Un'attesa appare non appena inizia, come una riga con i comandi emessi dalla sua condizione annidati al suo interno; vedi [Waits](/docs/devtools/wdio/trace-mode#waits). In WebdriverIO anche il caricamento di una pagina o un clic (`url`, `navigateTo`, `click`, `elementClick`) appare non appena inizia, così una prima pagina lenta non lascia l'elenco vuoto. Una riga ancora in esecuzione mostra "running" al posto della durata finché non termina.
- **Schede del workbench** — Actions e Metadata, più Source, Log, Console, Network ed Errors (ognuna con un badge che indica il conteggio) e Compare dopo un [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Funzionalità della modalità live {#live-mode-features}

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** — Anteprime del browser in tempo reale con riesecuzione dei test
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — Cattura uno snapshot di un test fallito, rieseguilo e confronta le due esecuzioni affiancate
- **[Console Logs](/docs/devtools/wdio/console-logs)** — Cattura e ispeziona l'output della console del browser
- **[Network Logs](/docs/devtools/wdio/network-logs)** — Monitora le chiamate API e l'attività di rete
- **[Metadata](/docs/devtools/wdio/metadata)** — Capabilities della sessione, ambiente e tempistiche per ogni sessione del browser
- **[TestLens](/docs/devtools/wdio/testlens)** — Naviga fino al codice sorgente con una navigazione intelligente del codice
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** — Funziona con Mocha, Jasmine e Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — Registrazione video automatica delle sessioni del browser

## Mascheramento delle password {#password-masking}

La pagina riprodotta da un'esecuzione non mostra mai ciò che è stato digitato in un campo password, sia in modalità live sia in modalità trace, su tutti e quattro gli adapter. Il collector sostituisce il valore di ogni `<input type="password">` con `••••`, un segnaposto fisso che ne nasconde la lunghezza, prima che lasci il browser: nell'ancora DOM, nei record dello stato dei campi e in ogni mutazione dell'attributo `value`, tasto dopo tasto. Un campo trasformato in input di testo da un toggle "mostra password" resta mascherato. Un campo vuoto resta vuoto e ogni altro campo (testo, email, ricerca, textarea, regioni modificabili) viene registrato così come digitato.

Lo stesso interruttore oscura la password digitata da righe, rete, console e trace, senza che sia necessario elencarla: vedi [Secret redaction](#secret-redaction). La riga che l'ha digitata mostra `setValue("#password", "••••")`.

`maskSelectors` maschera una parte maggiore della pagina riprodotta: il testo, il valore e gli attributi `aria-label`, `title`, `alt` e `placeholder` di ogni elemento corrispondente a un selettore CSS, e di tutto ciò che contiene, che sia una password o meno (un numero di conto, un indirizzo). La scheda A11y assegna a tale elemento il nome `••••`, il nome di un antenato mostra `••••` dove si trovava il testo mascherato, e né la scheda A11y né l'elenco degli elementi individuano l'uno o l'altro tramite il suo testo. `maskInputs: false` disattiva il mascheramento delle password e l'oscuramento automatico; i selettori indicati in `maskSelectors` e i valori elencati in `secrets` continuano comunque ad applicarsi.

| Opzione | Valori | Default | Descrizione |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Maschera i campi password nella pagina riprodotta e oscura ciò che vi è stato digitato, nonché i valori degli header e dei cookie con credenziali, da ciò che l'adapter invia e scrive. `false` li registra così come digitati (il valore live di una password resta comunque fuori dall'ancora DOM). |
| `maskSelectors` | `string[]` | `[]` | Selettori CSS i cui elementi corrispondenti hanno anch'essi testo e valore mascherati nella pagina riprodotta. |

L'adapter Python accetta le stesse opzioni come `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, le chiavi ini `devtools_mask_inputs` / `devtools_mask_selectors`, oppure `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Non coperto** dal mascheramento della pagina: il testo che la pagina mostra da sé, a meno che non sia coperto da una voce di `maskSelectors` (sotto un selettore, gli attributi diversi da `value`, `aria-label`, `title`, `alt` e `placeholder`, come `data-*` o `href`, vengono riprodotti così come scritti); un campo che la pagina crea come `type="password"` e trasforma in campo di testo prima che il collector lo legga; una policy modificata tramite `configure()` di Selenium dopo la creazione di un driver, che si applica dalla sessione successiva; e le app native, che non hanno un DOM. Ciò che l'oscuramento non copre è elencato più sotto.

## Oscuramento dei segreti {#secret-redaction}

**Password e credenziali sono oscurate di default.** Prima che un test digiti in un `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), l'adapter legge il tipo del campo e, se si tratta di un campo password, aggiunge il valore digitato all'insieme di oscuramento dell'esecuzione, così la riga che lo digita riporta già `••••`, un segnaposto fisso che ne nasconde la lunghezza. Da quel momento il valore viene sostituito in tutto ciò che l'adapter invia o scrive: ogni riga, risultato ed errore (l'elenco Actions, i titoli degli step una volta reinviati, le sezioni Log ed Errors), `transcript.md` e gli eventi di azione della trace, le righe di console e lo stdout catturato, URL, header e body di rete, l'ancora DOM e ogni mutazione, le catture degli elementi e dell'accessibilità, il sorgente del test, l'albero delle suite e i metadati dell'esecuzione. Indipendentemente da qualsiasi digitazione, i valori di `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` vengono sostituiti in `headers`, `requestHeaders` e `responseHeaders` di ogni riga di rete, e quindi nell'HAR della trace, mantenendo i nomi degli header; il valore di ogni cookie nei `cookies` di una riga di navigazione (`document.cookie`) viene sostituito mantenendone il nome, così come il `value` di ogni oggetto cookie restituito da un comando (`getCookies`). Tutto questo segue `maskInputs`: `maskInputs: false` lo disattiva insieme al mascheramento della pagina.

La lettura del tipo del campo richiede un round trip al driver per ogni comando di digitazione il cui valore sia di 4 caratteri o più e non sia già noto, effettuato prima dell'invio dei tasti. WebdriverIO la avvia nel `beforeCommand` dell'`elementSendKeys` emesso da `setValue` / `addValue` (leggendo la proprietà `type` dell'elemento) senza bloccare quell'hook, e la attende solo prima che la riga venga registrata; Selenium attende `getProperty('type')` sull'elemento prima che `sendKeys` raggiunga il driver; Nightwatch accoda, prima del comando di digitazione, un `perform` che esegue uno script tramite il trasporto WebDriver grezzo, risolvendo il selettore come farebbe un find WebDriver: la sua prima corrispondenza, tramite l'argomento `using` della chiamata o il `locateStrategy` della definizione, altrimenti la strategia del client (`useXpath()` / `useCss()` come chiamati per ultimi dal test, poi l'impostazione `use_xpath`), solo CSS o XPath; Python legge `getElementProperty` prima dell'esecuzione di `sendKeysToElement`. Ogni lettura ha un limite di 2 s. I frame che gli adapter JavaScript inviano mentre una lettura è in corso vengono trattenuti finché ogni lettura in corso non si è conclusa, così nessuno può contenere una password prima che questa sia nota. Una singola lettura trattiene i frame per al massimo 2 s; letture sovrapposte li trattengono finché l'ultima non si conclude. Oltre 1000 frame trattenuti, i frame successivi vengono scartati anziché trattenuti. Il trattenimento risiede nel livello di cattura condiviso da tutti e tre gli adapter JavaScript ed è rilevante dove la lettura avviene in parallelo alla digitazione (WebdriverIO). Selenium attende la propria lettura prima che `sendKeys` raggiunga il driver. Python non trattiene nulla: la sua lettura viene eseguita in modo sincrono prima di `sendKeysToElement` tramite l'`execute` non patchato, e il suo capturer non trattiene frame. Una lettura che fallisce o va in timeout, o un campo che l'adapter non riesce a individuare per leggerlo (su Nightwatch, uno individuato con una strategia diversa da CSS o XPath, o senza selettore), viene considerata un campo password: il valore digitato viene oscurato, poiché oscurare un valore che non era una password è l'errore più sicuro, e l'esecuzione registra un unico warning che non riporta alcun valore. Il `setPassword` di Nightwatch viene considerato una password senza alcuna lettura. In Python, una sessione la cui lettura è andata in timeout non effettua altre letture, poiché la lettura abbandonata è ancora sulla sessione, e ciò che digita successivamente viene oscurato allo stesso modo. Un campo che risponde senza alcun tipo (un elemento che non è un controllo di form) non è un campo password, tranne in una sessione mobile-web Appium di WebdriverIO, la cui lettura diretta non riesce a distinguere quella risposta da una fallita e quindi oscura. Le sessioni di app native la saltano su tutti gli adapter; in una sessione mobile-web Appium, WebdriverIO legge direttamente dal driver anziché tramite `browser`, come fanno le sue altre verifiche all'interno degli hook.

**`secrets` copre qualsiasi altro valore**: un token API, un nome utente, un id di sessione, testo digitato in un campo che non è un campo password.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Una stringa è il valore stesso. `{ env: 'NAME' }` legge il valore da quella variabile d'ambiente all'avvio dell'adapter, così una configurazione committata nomina la variabile anziché contenerne il valore. Un valore elencato viene oscurato dall'inizio dell'esecuzione, non solo dopo essere stato digitato. `DevTools.configure()` di Selenium rilegge `secrets` e mantiene le password già apprese, a meno che non imposti `maskInputs: false`.

Entrambi i tipi vengono confrontati allo stesso modo: viene sostituito un valore contenuto in una stringa più lunga, così come le sue forme con escape JSON, codificate in URL, codificate come form e con escape XML (`SuperSecretPassword!` nel body POST di un login è `SuperSecretPassword%21`, e `token&1234` nel page source di un'app nativa è `token&amp;1234`), un payload W3C Send Keys scritto un carattere per elemento (oscurato come il testo che compone, quindi l'array assume i quattro elementi del segnaposto), e un valore digitato con tasti speciali come Shift premuti tra le sue parti (`sendKeys('Super', Key.SHIFT, 'Secret')`), la cui riga viene sostituita per intero. Un prefisso di un valore non viene mai sostituito: i tasti di una password digitata finiscono nel suo stesso campo, il cui valore il collector della pagina maschera già tasto dopo tasto, per cui un attributo come `type="password"`, un `id`, un nome utente o un URL che iniziano allo stesso modo vengono mantenuti. Un valore più corto di 4 caratteri dopo il trim non viene mai oscurato, poiché sostituirlo riscriverebbe testo non correlato in tutta la trace; uno elencato viene saltato, così come una variabile non impostata, e un unico warning riporta il numero di voci saltate, mai un valore o il nome di una variabile. L'oscuramento viene eseguito nell'adapter sulla copia che viene inviata o scritta, quindi il test e il driver vedono ancora il valore reale; la dashboard live, uno zip di trace o un `ndjson-directory` e l'archivio dell'adapter Python (costruito dal backend a partire da ciò che l'adapter ha inviato) sono tutti coperti. Un archivio per spec o per test scritto prima che un test successivo digitasse una password viene riscritto senza di essa quando le trace dell'esecuzione vengono finalizzate, poiché ogni porzione contiene l'intero sorgente della spec. Un frame senza nulla da oscurare non viene copiato: la visita alloca solo i contenitori lungo il percorso verso un valore che modifica.

| Opzione | Valori | Default | Descrizione |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valori sostituiti da `••••` in tutto ciò che la dashboard e la trace ricevono, in aggiunta a quanto oscurato da `maskInputs`. |

L'adapter Python accetta `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` e `--devtools-secret-env NAME` (entrambi ripetibili), la chiave ini `devtools_secret_envs` (nomi di variabili, uno per riga) oppure `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Un valore di `--devtools-secret` viene rimosso dai comandi Run-all e rerun conservati dalla dashboard, quindi una riesecuzione avviata dalla dashboard non lo oscura: usa `--devtools-secret-env`, che una riesecuzione eredita tramite l'ambiente, quando le riesecuzioni sono importanti. Gli adapter JavaScript inviano i loro comandi Run-all e rerun nei metadati dell'esecuzione, che vengono oscurati come ogni frame, quindi un segreto sulla loro riga di comando arriva a Run-all e Rerun come `••••`: passalo invece tramite una variabile d'ambiente.

**Non coperto:**

- **Pixel.** Screenshot, screencast, filmstrip e video mostrano ciò che il browser ha disegnato.
- **Ciò che un'esecuzione live ha inviato prima che la password venisse digitata.** La dashboard possiede già quei frame: il sorgente della spec (inviato quando viene eseguito il primo comando del test, quindi una password scritta come letterale compare nella scheda Source live), un albero delle suite contenente codice di test o un titolo di step che la nomina finché non viene reinviato, e il testo della pagina di login stessa. Una trace viene scritta alla fine e non contiene nessuno di questi.
- **Input da tastiera grezzo senza un elemento di destinazione**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` e Python `ActionChains`, che non indicano alcun campo da leggere. Elenca il valore in `secrets`.
- **Valori digitati in campi che non sono campi password**, un campo password che la pagina trasforma in campo di testo prima che il test digiti e, su Nightwatch, un campo il cui selettore corrisponde prima a un altro elemento. Elenca il valore in `secrets`; nessun valore viene sostituito come prefisso di digitazione, quindi i valori parziali digitati in un campo che la pagina non maschera restano nelle sue mutazioni di valore.
- **Una password scritta a pezzi nel sorgente del test**, come `sendKeys('Super', Key.SHIFT, 'Secret')`: la riga digitata viene oscurata, ma il sorgente mantiene ogni letterale, e nessuno di essi da solo è il valore. Elenca il valore in `secrets` e digitalo da quella variabile, oppure leggilo dall'ambiente.
- **Una password digitata in un'app nativa**, che non ha un tipo di campo da leggere.
- **Un allegato Allure creato prima che un test successivo digitasse la password.** La trace, lo screenshot e il video di un test vengono allegati al termine di quel test; l'archivio su disco viene riscritto alla fine dell'esecuzione, la copia nei risultati Allure no. Elenca il valore in `secrets` per oscurarlo fin dall'inizio.
- **Dati binari e base64**: un'immagine, un font, un body base64 di 256 caratteri o più, e qualsiasi stringa sotto una chiave `screenshot` o sotto una chiave `data` accanto a un `mimeType` (un foglio di stile memorizzato), per quanto corta, che vengono lasciati intatti a meno che uno non sia esattamente il segreto, perché un segreto corto compare per caso nel base64 e riscriverlo corromperebbe il file.
- **Altre codifiche** del valore oltre a quelle indicate sopra, come il base64 all'interno di un header diverso dai quattro con credenziali, o le entità HTML.
- **Chiavi degli oggetti** nei dati catturati (la chiave di un body JSON) e nomi di file, che vengono mantenuti affinché i dati conservino la loro struttura.
- **Il terminale.** Ciò che stampa il test runner stesso appartiene al runner, non all'adapter.

## Configurare la finestra della dashboard {#configuring-the-dashboard-window}

Le opzioni `port`, `hostname` e `devtoolsCapabilities` controllano il server della UI di DevTools e la finestra in cui si apre. Consulta il [Configuration Reference](/docs/devtools/reference) per i dettagli. In WebdriverIO il launcher avvia prima il server e apre la finestra insieme al primo test, così i test non attendono l'avvio del browser della finestra; ciò che inviano prima che la finestra si connetta viene mostrato non appena si connette.

## Eseguire il backend in modo autonomo {#running-the-backend-on-its-own}

Gli adapter avviano il server della dashboard in-process, quindi normalmente non è necessario intervenire. È disponibile anche come binario autonomo, utile quando la dashboard deve sopravvivere a una singola esecuzione - o quando i test non sono in JavaScript, come con l'adapter Python (vedi la pagina [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

Sono accettate entrambe le forme `--port 8080` e `--port=8080`. `--port` è una *preferenza*, non una garanzia: se quella porta è occupata, il server si collega a una porta libera invece di fallire. Stampa la porta a cui si è effettivamente collegato, ed è questa la riga da leggere, non quella richiesta:

```
devtools-backend listening at http://localhost:3000
```

L'adapter Python si collega a un server già in ascolto quando `DEVTOOLS_PORT` è impostata, invece di avviarne un secondo. Gli adapter JavaScript avviano il proprio backend in-process; usa la loro opzione `port` per scegliere la porta.

Un secondo binario, `show-trace`, apre un archivio di trace nel player offline; lo stesso player è disponibile anche come pagina web su [trace.webdriver.io](https://trace.webdriver.io). Vedi [Trace Player](/docs/devtools/trace-player).