---
id: trace-player
title: Trace Player
description: "Apri gli artefatti della trace mode nel player show-trace o nel player ospitato su trace.webdriver.io per riprodurli e analizzarli, crea link che puntano al loro interno o caricali in altri visualizzatori di trace."
---

Il player `show-trace` apre qualsiasi trace prodotta in [Trace Mode](/docs/devtools/wdio/trace-mode) direttamente nella UI di WebdriverIO DevTools: una modalità **player** dedicata, in sola lettura, per la riproduzione offline, l'analisi e il confronto (diffing) da parte di agenti AI.

Lo stesso player è disponibile anche come pagina web su [trace.webdriver.io](https://trace.webdriver.io), senza nulla da installare; vedi [Player ospitato](#hosted-player).

## Demo {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — il player ufficiale {#show-trace--the-first-party-player}

Apri una trace nella UI di DevTools:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

Il bin `show-trace` è incluso in ogni adapter (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), quindi è disponibile in qualsiasi progetto che ne installi uno, senza dipendenze aggiuntive. È anche un bin di `@wdio/devtools-backend` stesso, quindi un progetto senza un adapter JavaScript (ad esempio uno in Python) può eseguire `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Avvia la stessa UI di DevTools in una modalità **player** dedicata e la apre nel browser:

- **Elenco delle azioni** (a sinistra): i comandi catturati, con una scheda **Metadata** accanto. Un'attesa (wait) è una singola riga con i comandi emessi dalla sua condizione annidati al di sotto, compressa a meno che l'attesa non sia fallita o contenga la riga selezionata; vedi [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Pannello del browser** (al centro): la pagina ricostruita per l'azione selezionata (vedi [DOM time-travel](#trace-player-features) più avanti). Quando la trace contiene una filmstrip/un video, un interruttore **Snapshot / Screencast** passa al video registrato.
- **Striscia della timeline** (in alto): una filmstrip di miniature nelle rispettive posizioni temporali reali, più una barra di scorrimento con un indicatore di riproduzione trascinabile. Fai clic su una miniatura o trascina in qualsiasi punto per spostarti.
- **Barra dei controlli**: riproduci/pausa, avanzamento passo-passo e velocità.
- **Schede del dock** (in basso): **Source**, **Log**, **Console**, **Network**, **Errors** (ciascuna con un badge che ne indica il conteggio), più le schede **A11y** e **Transcript**, disponibili solo nel player. Fai clic su una riga di **Network** per i dettagli della richiesta (header, tempistiche, stato).
- **Scorciatoie da tastiera**: `Space` riproduci/pausa, `←`/`→` passa da un'azione all'altra, `Home`/`End` salta alla prima/ultima, `,`/`.` cambia velocità, `/` mette il focus sul filtro, `?` mostra tutte le scorciatoie.

> Accetta file `.zip`, oppure cartelle in cui cercarli; comprimi prima in zip una trace `ndjson-directory`, oppure aprila in un altro visualizzatore compatibile. Le stesse scorciatoie funzionano nella dashboard live (`←`/`→` scorrono l'elenco dei comandi, `?` mostra l'aiuto).

### Aprire un'intera esecuzione {#opening-a-whole-run}

Con [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) ogni test scrive il proprio `trace.zip`, quindi un'esecuzione è una cartella di questi file. Passa a `show-trace` la cartella, o più zip, e il player elenca ogni trace accanto alla timeline: una riga per test con il relativo esito, prima i fallimenti e poi nell'ordine di esecuzione. Selezionando una riga, quella trace viene riprodotta senza ricaricare la pagina (`↑`/`↓` si spostano tra le righe, `Enter` ne apre una).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Ogni zip viene letto una sola volta, man mano che l'elenco si popola, e conservato per quando viene selezionato.
- Tutto ciò che nella cartella non è un `.zip` (screenshot, video, il manifest degli artefatti) viene ignorato. Uno zip che non può essere aperto resta nell'elenco con il motivo, e gli altri si aprono normalmente.
- Uno zip non registra alcuno stato del test, quindi l'esito viene ricavato dalla trace stessa: **failed** quando un'azione o uno step al suo interno è fallito, **passed** quando contiene azioni e nessuna è fallita, **unknown** quando non ne contiene. Un'asserzione che non registra alcuna riga (l'API `expect` di Nightwatch, oppure un `expect` che una spec importa da `@jest/globals` invece di usare quello globale di jest) può far fallire un test la cui trace risulta comunque come superata.
- Un singolo zip si apre esattamente come prima, senza elenco.

### Aprire una trace registrata da qualcun altro {#opening-a-trace-someone-else-recorded}

Una trace riprodotta non esegue alcuno script. La pagina registrata da una trace viene renderizzata in un frame sandbox, e i suoi script, gli event handler inline, gli URL `srcdoc` e `javascript:` vengono rimossi a ogni aggiornamento, sia in `show-trace` sia nella dashboard live, quindi una trace di qualcun altro può essere aperta in sicurezza. I suoi fogli di stile e font vengono riprodotti dalla trace quando questa li ha memorizzati (`traceResources`, attivo per impostazione predefinita); le sue immagini, e i fogli di stile che una trace non ha memorizzato, vengono comunque caricati dal sito sotto test.

Aprire una trace significa comunque aprire una registrazione di quell'esecuzione: contiene tutto ciò che l'esecuzione ha mostrato o digitato (vedi [Trace Mode Limitations](/docs/devtools/limitations)).

### Funzionalità del trace player {#trace-player-features}

Oltre allo scorrimento statico dei frame, il player ricostruisce e mette in relazione i dati dell'esecuzione:

- **DOM time-travel**: il pannello del browser riproduce il flusso di mutazioni del DOM catturato (e lo stato dei campi dei form: `value` degli input, `checked` delle checkbox, inclusi i campi riportati a vuoto) per ricostruire il DOM *reale* al momento dell'azione selezionata, non solo uno screenshot. I punti senza frame catturato (asserzioni, attese statiche) mostrano comunque il vero stato della pagina.
- **Fogli di stile e font memorizzati**: la pagina riprodotta viene renderizzata con i fogli di stile e i font usati dall'esecuzione, serviti dall'archivio anziché dal sito sotto test, così appare identica anche dopo che il sito è cambiato e per un sito che non puoi raggiungere. Le immagini vengono comunque caricate dal sito. Vedi [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **Scheda A11y + overlay degli elementi ("pick locator")**: la scheda **A11y** mostra l'albero di accessibilità (ruoli + nomi accessibili) catturato per il comando selezionato. Attiva l'overlay degli elementi nella barra del browser per evidenziare ogni elemento con cui il test ha interagito; passa il mouse (**hover**) su un riquadro per evidenziarne la riga nell'albero A11y, fai **clic** per copiare un locator robusto. I locator sono scritti nel dialetto del runner che ha registrato la trace: `a*=Logout` con WebdriverIO, `//a[contains(., "Logout")]` con una didascalia `By.xpath()` con Selenium, e CSS semplice con Nightwatch con un fallback XPath. In una sessione Appium nativa appaiono come `android=new UiSelector()…` o `-ios predicate string:…`. Il collegamento è bidirezionale: passando il mouse su una riga dell'albero, l'elemento viene evidenziato nello snapshot.
- **Scheda Transcript + Copy-for-LLM**: la scheda **Transcript** mostra il `transcript.md` dell'esecuzione (un riepilogo leggibile da persone/LLM in ordine di esecuzione). Un clic su **Copy** raggruppa il transcript con gli eventuali errori dei comandi falliti come contesto pronto da incollare per un LLM.
- **Marcatori di input sulla timeline**: ogni azione è contrassegnata sulla barra di scorrimento in base al tipo: le azioni da tastiera con una barra verde, le azioni del puntatore (che hanno un punto di contatto) con un punto blu, le altre con una semplice tacca, così puoi cogliere a colpo d'occhio il ritmo delle interazioni.
- **Annidamento Cucumber**: le esecuzioni Cucumber sono annidate sotto il relativo scenario nell'albero delle azioni. La profondità varia in base all'adapter (Selenium annida Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); vedi [Cross-Framework Support](/docs/devtools/cross-framework).
- **Scorrimento della filmstrip densa**: con [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) abilitato, la timeline include i frame densi per uno scorrimento fluido invece di salti di un frame per azione.
- **Fogli di stile e font memorizzati**: la pagina riprodotta viene renderizzata con i fogli di stile e i font usati dall'esecuzione, serviti dall'archivio anziché dal sito sotto test, così appare identica anche dopo che il sito è cambiato, per un sito che il visualizzatore non può raggiungere, e da una pagina `https` che riproduce un sito `http`. Le immagini vengono comunque caricate dal sito. L'opzione dell'adapter `traceResources` decide cosa memorizza una trace: `'styles'` (il valore predefinito) memorizza fogli di stile e font, `'none'` non memorizza nulla.

## Player ospitato {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) è lo stesso player sotto forma di pagina web, per aprire una trace senza installare nulla. Seleziona uno o più file `.zip` con il pulsante Open, oppure trascina degli zip o una cartella che li contiene sulla pagina; più zip si aprono come un'esecuzione, elencati per test, come avviene in `show-trace`. La finestra di selezione file di un browser consente di scegliere file o cartelle, mai entrambi, quindi trascina una cartella invece di selezionarla.

- **Nulla viene caricato.** L'archivio viene analizzato nella scheda del browser e non viene inviato da nessuna parte, il che è importante perché una trace registra tutto ciò che l'esecuzione ha mostrato o digitato.
- **Sola lettura.** I controlli di esecuzione sono assenti, come in `show-trace`.
- **Le trace non attendibili si possono aprire in sicurezza.** Una trace di qualcun altro non esegue alcuno script: la pagina riprodotta viene renderizzata senza nessuno dei suoi script, nel player ospitato così come in `show-trace` e nella dashboard live.
- **Gli stili provengono dall'archivio.** Una pagina riprodotta prende fogli di stile e font dalla trace e carica le immagini dal sito sotto test, come in `show-trace`. Da una pagina `https` il browser blocca le immagini `http` e qualsiasi foglio di stile non memorizzato nella trace, quindi una trace di un sito `http` scritta con `traceResources: 'none'` può apparire senza stili nel player ospitato e correttamente in `show-trace`.

### Aprire una trace da un URL {#opening-a-trace-from-a-url}

Aggiungi `?trace=<url>` per scaricare uno zip e aprirlo, così un job di CI o una segnalazione di bug può puntare direttamente a una trace:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- L'URL deve essere `https`, oppure un percorso sull'origine stessa del player.
- Il suo host deve inviare un header `Access-Control-Allow-Origin` che ammetta il player (`*` oppure `https://trace.webdriver.io`). Senza di esso il browser rifiuta il download e il player lo segnala.
- La richiesta non include cookie, credenziali né referrer, quindi un artefatto privato richiede un URL che costituisca di per sé la credenziale, come un link pre-firmato. Il player identifica un download solo tramite host e percorso, mai tramite la sua query.
- Un URL con una propria query, come un link firmato, può essere incollato così com'è quando `trace` è l'ultimo parametro: tutto ciò che segue `trace=` viene allora considerato come URL, parametri `&` inclusi. In qualsiasi altra posizione, codificalo con percent-encoding; un URL codificato termina al primo `&` non codificato, quindi altri parametri possono seguirlo.
- Un `trace=` vuoto viene rifiutato, così come uno zip superiore a 512 MB (aprirlo richiede in memoria alcune volte la sua dimensione) e un contenuto che non inizia come uno zip. Un host che non invia nulla per 30 secondi viene abbandonato.

Lo zip scaricato viene poi analizzato nella scheda come un file selezionato e non viene inviato da nessuna parte.

## Link {#links}

La parte dell'indirizzo dopo `#` indica una posizione nella trace, sia nel player ospitato sia in `show-trace`:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` apre la trace su quell'azione, tramite il suo `callId` nello zip (`call@12`, stabile per tutta la vita dello zip).
- `tab=<tab>` apre quella scheda in basso: `source`, `log`, `console`, `network`, `errors`, `a11y` o `transcript`.

Il player riscrive l'indirizzo mentre selezioni azioni e schede, senza aggiungere voci alla cronologia, così la barra degli indirizzi punta sempre a ciò che stai guardando; copiala per condividere quella vista. Un link si applica alla trace con cui la pagina è stata aperta, e di nuovo ogni volta che modifichi tu stesso la parte dopo `#`. Aprire manualmente un'altra trace cancella il link e l'URL `?trace=`, poiché l'indirizzo non corrisponde più a ciò che è sullo schermo. Un'azione o una scheda che la trace non contiene viene ignorata. Quando più trace sono aperte come un'esecuzione, il link contiene solo la scheda, poiché non identifica alcuna voce dell'esecuzione.

Aprire una trace mantiene l'ultima scheda in basso che avevi aperto invece di passare a **Log**; il `tab=` di un link ha la precedenza. Selezionando poi un'azione, i suoi dettagli vengono mostrati in **Log**.

## Altri visualizzatori di trace {#other-trace-viewers}

Poiché l'artefatto utilizza un formato su disco portabile e standard per i trace viewer, lo stesso `.zip` (o directory) si apre anche in **visualizzatori di trace standalone** compatibili e, condividendo quel formato, all'interno del **visualizzatore di trace integrato di un report Allure** (Allure ≥ 2.35). Questi mostrano:
- Timeline delle azioni con le tempistiche
- Screenshot per ogni azione
- Snapshot degli elementi
- Waterfall di rete
- Eventi della console

Per l'utilizzo da parte di LLM / agenti, leggi direttamente `transcript.md`: è una rappresentazione Markdown compatta delle azioni con selettori e valori.

La pipeline delle trace (mappatura delle azioni, serializzatori degli snapshot, writer NDJSON, writer zip / directory) è condivisa tra gli adapter tramite [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), quindi la struttura dell'artefatto è identica indipendentemente dall'adapter che l'ha prodotto; vedi [Cross-Framework Support](/docs/devtools/cross-framework).