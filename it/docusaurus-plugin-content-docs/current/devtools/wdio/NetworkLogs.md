---
id: network-logs
title: Log di rete
description: "Ispeziona ogni richiesta e risposta HTTP catturata da DevTools durante un test per eseguire il debug di chiamate API, payload e richieste lente."
---

Monitora e ispeziona tutta l'attività di rete durante i tuoi test. DevTools cattura ogni richiesta e risposta HTTP, offrendoti una visibilità completa su chiamate API, caricamento delle risorse e tempistiche di rete, proprio come i DevTools del browser.

**Cosa viene catturato:**
- **Dettagli della richiesta** - URL, metodo, header, parametri di query, corpo della richiesta
- **Dati della risposta** - Codice di stato, header della risposta, corpo della risposta, tempistiche
- **Tipi di risorse** - Richieste XHR/Fetch, script, fogli di stile, immagini e altro
- **Metriche di prestazione** - Tempistiche delle richieste, durata e waterfall di rete

Tutto ciò è prezioso per eseguire il debug di problemi con le API, identificare richieste lente, validare i payload dei dati e comprendere il comportamento di rete della tua applicazione durante i test.

## Richieste ancora in attesa {#requests-still-waiting}

Una richiesta viene elencata quando il browser la invia, e la sua riga viene completata quando arriva la risposta. Una richiesta ancora in attesa al termine del test, come un'API lenta su cui il test è andato in timeout, rimane nell'elenco senza stato, sia nella dashboard sia in una trace riaperta, così la trace mostra che è stata inviata. Una richiesta a cui il browser ha rinunciato viene elencata come fallita con il relativo errore, cosa che una richiesta ancora in attesa non ha mai.

Su Nightwatch senza l'opzione `bidi`, il performance log di Chrome elenca una richiesta non appena una lettura del log ne mostra l'avvio, e completa la sua riga alla lettura che ne mostra la conclusione. Dove la scheda è popolata solo dal Resource Timing della pagina stessa (vedi sotto), una richiesta compare una volta terminata.

## Con WebDriver BiDi {#with-webdriver-bidi}

Le sessioni Chrome e Firefox riportano ogni richiesta tramite WebDriver BiDi, con tempistiche, stato e header forniti dal driver. BiDi non riporta i corpi, quindi una chiamata `fetch` / `XMLHttpRequest` effettuata dalla pagina viene registrata anche dalla patch del collector iniettato, e la sua riga BiDi contiene i corpi di richiesta e risposta letti da quella patch. La richiesta viene comunque elencata una sola volta, su ogni adapter. Una chiamata reindirizzata è una sola richiesta per la pagina, ma una riga per ogni passaggio: il corpo della richiesta si trova sulla riga con cui è stata inviata (e su quella successiva quando il redirect la reinvia: un 307 o 308, oppure un 301 o 302 per qualsiasi metodo diverso da `POST`), e il corpo della risposta sulla riga della pagina su cui è approdata.

Anche la riga di un caricamento di pagina o dell'invio di un form contiene l'HTML con cui è stata data risposta. Gli eventi di BiDi non includono mai un corpo, quindi ogni adapter registra un data collector WebDriver BiDi quando si collega (WebdriverIO lo fa di nuovo dopo `reloadSession`) e legge la risposta di ogni pagina dal browser, fino a 10 MiB per pagina. Vengono lette solo le pagine HTML servite come UTF-8; un redirect seguito dal browser, un PDF aperto direttamente, script, fogli di stile e immagini vengono elencati senza il loro contenuto. Un browser o un client senza data collector (WebdriverIO prima della 10) elenca i caricamenti di pagina come prima.

## Senza WebDriver BiDi {#without-webdriver-bidi}

Safari e ogni sessione servita da Appium (Safari su iOS, Chrome su Android) non espongono WebDriver BiDi, quindi in questi casi la scheda Network viene popolata dalla pagina stessa, tramite lo stesso collector iniettato che registra il DOM. Utilizza due fonti proprie della pagina:

- **Patch di `fetch` / `XMLHttpRequest`**: ogni chiamata effettuata dalla pagina riporta metodo, header, stato e corpo.
- **Buffer di Resource Timing**: ogni caricamento effettuato dal browser (il documento, script, stili, immagini, font) con le sue fasi temporali e la dimensione, oltre a uno stato su Chromium. Il buffer viene letto quando il collector si installa, quindi sono inclusi anche i caricamenti avvenuti prima della sua esistenza.

Resource Timing non può vedere header o corpi, e su Safari non riporta alcuno stato. Ogni riga di questo tipo lo indica nella sua scheda di dettaglio, una riga senza stato viene colorata come sconosciuta anziché come fallita o ancora in corso, e la colonna del metodo mostra un trattino dove il browser non ne indica uno. In una trace, la voce `trace.network` della riga contiene `_source: "resource-timing"` e il `_resourceType` catturato, così una trace riaperta mostra la stessa riga. Una richiesta vista da entrambe le fonti viene elencata una sola volta.

Quando BiDi serve la sessione, ovvero ha consegnato un evento di rete e non si è limitato ad accettare una sottoscrizione, le righe di Resource Timing vengono scartate così che ogni richiesta sia elencata una sola volta. Su Nightwatch, il performance log di Chrome aggiorna quelle righe sul posto con gli header e lo stato di cui dispone.

Una sessione di app nativa non ha alcun documento, quindi nessuna delle due fonti è applicabile. La sua rete può invece essere letta dal plugin appium-interceptor quando la sessione imposta `appium:intercept: true` su un server Appium 3; vedi [Rete delle app native](/docs/devtools/mobile#native-app-network).

## Demo {#demo}

### 🌐 Log di rete {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)