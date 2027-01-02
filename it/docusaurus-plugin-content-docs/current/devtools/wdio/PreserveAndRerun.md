---
id: preserve-and-rerun
title: Preserve & Rerun (Confronto)
description: "Crea uno snapshot di un'esecuzione fallita e riesegui il test con un clic tramite Preserve & Rerun, poi confronta le due esecuzioni per scoprire cosa è cambiato."
---

Quando un test fallisce, il ciclo di debug abituale è: rieseguirlo, poi confrontare due muri di log per capire cosa è cambiato. Preserve & Rerun riduce tutto questo a un solo clic. **Crea uno snapshot dell'esecuzione fallita e riesegue il test in un'unica azione**, poi mostra le due esecuzioni affiancate in una vista **Compare** allineata comando per comando, così puoi vedere esattamente dove le due sono divergite senza rileggere nulla.

È il modo più rapido per diagnosticare un test instabile (flaky): il comando che si è comportato diversamente tra il superamento e il fallimento viene evidenziato per te, insieme all'asserzione che non è andata a buon fine.

Disponibile su ogni adapter: **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript e Python) e **[Nightwatch.js](/docs/devtools/nightwatch)**. Il filtro di riesecuzione varia in base al framework (WebdriverIO `--spec` più un grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, node id di pytest); la dashboard è identica.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Come funziona {#how-it-works}

1. Esegui i test come di consueto. Quando un test termina in stato **failed**, passa il mouse sulla sua riga nella barra laterale.
2. Accanto al normale pulsante di riesecuzione ▶ compare un'icona bug-play (🐞▶). Viene mostrata solo sulle righe di test/suite fallite, ovunque sia già supportata una normale riesecuzione (ad es. scenari Cucumber sulla riga dello scenario, test Mocha/Jasmine sulla riga del test o della suite).
3. Cliccala. DevTools acquisisce uno snapshot dell'esecuzione fallita, poi rilancia solo quel test con le risposte di rete registrate dall'esecuzione fallita (vedi [Riprodurre la rete registrata o rieseguire live](#replay-the-recorded-network-or-rerun-live)).
4. Si apre la scheda **Compare** con le due esecuzioni allineate per comando. Vengono messi in evidenza il punto di divergenza e l'errore di asserzione (**Expected vs Received**).

## Riprodurre la rete registrata o rieseguire live {#replay-the-recorded-network-or-rerun-live}

Preserve & Rerun riesegue il fallimento così come è avvenuto: con le risposte di rete registrate dall'esecuzione fallita. Una volta scelto **Rerun live** in Compare, anche Preserve & Rerun su quel test riesegue live, finché non scegli di nuovo **Replay network**. La scheda **Compare** riesegue poi il test rispetto alla stessa baseline, tutte le volte che vuoi, in due modi:

- **Replay network** lo riesegue con ogni chiamata `fetch` / `XMLHttpRequest` a cui risponde la registrazione della baseline invece del server. Una chiamata viene abbinata in base a metodo e URL, e a quante volte il test l'aveva effettuata, quindi la terza chiamata a un endpoint riceve la terza risposta registrata. Il conteggio parte all'avvio del test, quindi le richieste effettuate dal setup della sessione e dagli hook `before` non vengono toccate. In Firefox vengono riprodotti anche i caricamenti di pagina e gli invii di form.
- **Rerun live** riesegue il test contro il server reale.

Compare evidenzia il pulsante da cui proviene l'ultima esecuzione. Esegui entrambe e leggile insieme:

| Rerun live | Replay network | Cosa ti dice |
|---|---|---|
| passa | fallisce | I dati inviati dal server quella volta hanno causato il fallimento, e il replay lo riproduce su richiesta |
| fallisce | passa | Non sono i dati: esamina tempistiche, ordine o l'app |
| passa | passa | Una race condition di tempistica che i dati registrati non riproducono |
| fallisce | fallisce | Non è flaky: il test o l'app sono rotti |

Compare interpreta la coppia per te: una volta terminate sia l'ultima riesecuzione in replay sia l'ultima live, l'interpretazione compare sotto **Latest run**, ad esempio "Failed when replayed, passed live: the recorded data caused it." Dopo una sola delle due, indica la riesecuzione da provare successivamente. Contano solo le riesecuzioni avviate dalla dashboard: un'esecuzione avviata da un terminale non registra nulla, e lo stesso vale per una riesecuzione avviata mentre quel test è ancora in esecuzione.

In una riesecuzione in replay, la sezione di rete di Compare contrassegna come **replayed** ogni richiesta a cui ha risposto la registrazione, e i dettagli della richiesta nella scheda Network indicano che è stata servita dalla registrazione della baseline. Una richiesta non contrassegnata ha raggiunto il server. Nightwatch le contrassegna solo con la sua opzione `bidi: true`, poiché senza di essa le sue righe di rete non provengono da WebDriver BiDi.

Il replay richiede WebDriver BiDi, fornito da Chrome, Edge e Firefox. In Chrome ed Edge, caricamenti di pagina, script e immagini raggiungono sempre il server: ChromeDriver non può rispondere a un caricamento di pagina trattenuto mentre un clic o un altro comando WebDriver lo attende. Se la baseline non ha registrato nulla che questo browser possa servire (una pagina renderizzata lato server in Chrome, oppure una sessione Safari o Appium), Preserve & Rerun riesegue invece live e **Replay network** non riesegue, e un avviso nella dashboard ne spiega il motivo. Un browser di riesecuzione senza BiDi registra un avviso e lascia che le sue richieste raggiungano il server.

## Funzionalità principali {#key-features}

- **Snapshot + riesecuzione con un clic** - Conserva l'esecuzione fallita e rieseguila con la sua rete registrata in un'unica azione, senza modifiche al codice né riavvio dell'intera suite.
- **Allineamento comando per comando** - Entrambe le esecuzioni sono disposte affiancate e allineate per comando, così le differenze risaltano immediatamente.
- **Punto di fallimento evidenziato** - Ti porta direttamente al comando in cui le due esecuzioni sono divergite.
- **Diff dell'asserzione** - Mostra l'asserzione fallita con Expected vs Received affiancati.
- **Differenze di rete** - Sotto i comandi, Compare elenca le richieste di entrambe le esecuzioni e contrassegna ciascuna il cui ordine, stato, corpo della risposta o presenza differisce tra le due; con **Differences only** attivo, elenca solo quelle. Ogni richiesta mostra il comando prima del quale è terminata, quindi una risposta arrivata prima di un clic in un'esecuzione e dopo di esso nell'altra è contrassegnata come `order`; clicca sulla sua posizione per aprire quel comando. Le richieste vengono abbinate per metodo, percorso e numero di chiamate, quindi host, porte e query string che cambiano non contano come differenze. Ogni richiesta mostra il proprio host, e le richieste verso siti diversi da quello della pagina (pubblicità, analytics, font) sono raggruppate sotto **Other sites** con un proprio conteggio, poiché differiscono a ogni esecuzione.
- **Ordine delle risposte** - Una `fetch` o XHR che ha ricevuto risposta prima di un'altra in un'esecuzione e dopo di essa nell'altra è contrassegnata come `answer order`, e la cella di ciascuna esecuzione mostra la sua posizione tra le risposte di quell'esecuzione ("answered 1st", "answered 2nd"). Un test che fallisce quando le stesse risposte arrivano in un ordine diverso mostra qui la race condition: ad esempio, un messaggio di benvenuto disegnato prima che l'utente di cui ha bisogno abbia ricevuto risposta. Le richieste verso altri siti e quelle fallite sono escluse. Un replay senza un ordine registrato risponde a ogni richiesta registrata non appena la pagina la richiede, quindi le richieste a cui ha risposto non hanno né contrassegno né posizione; le sue richieste live vengono comunque confrontate.
- **Corpi delle risposte affiancati** - Clicca su una richiesta per aprire i corpi delle risposte di entrambe le esecuzioni uno accanto all'altro, con le righe diverse evidenziate. Il JSON viene indentato con un campo per riga, e ogni valore resta esattamente come lo ha inviato il server.
- **La risposta all'origine del fallimento** - Quando l'esecuzione conservata è fallita su un valore ricevuto, come `Received string: "playa"`, la risposta che contiene quel valore viene contrassegnata come `has "playa"` ed elencata per prima, anche con **Differences only** attivo, e le righe corrispondenti vengono evidenziate con un contorno. Un valore conta solo se isolato, quindi `100` non viene trovato in `1000`.
- **Finestra separata** - Apri il confronto in una finestra separata e con tema per una vista più spaziosa.
- **Triage dei test flaky** - Scopri quale comando è cambiato tra un superamento e un fallimento senza rileggere i log.
- **Replay o riesecuzione live** - Riesegui rispetto alla stessa baseline con risposte API registrate o live, per distinguere una causa legata ai dati da una legata alle tempistiche o al codice.

## Limitazioni {#limitations}

- **Replay** serve solo le chiamate che la pagina ha effettuato con `fetch` o `XMLHttpRequest` (e, in Firefox, i caricamenti di pagina il cui HTML è stato registrato). Un redirect non viene riprodotto di per sé; lo è la richiesta a cui porta.
- **Ordine di rete e sfasamento degli orologi**: la posizione di una richiesta viene calcolata in base all'orologio del browser e quella di ciascun comando in base a quello del test runner. Su una griglia remota con orologi diversi, una richiesta può finire dal lato sbagliato di un comando e mostrare una differenza `order` che non si è verificata.
- **Cucumber**: la riesecuzione per singolo step è disabilitata perché il filtro `--name` di Cucumber seleziona gli scenari, non i singoli step Gherkin. Preserve & Rerun a livello di scenario funziona comunque.

## Registrare l'ordine degli eventi della pagina {#recording-the-order-of-page-events}

Una riesecuzione in replay risponde a ogni richiesta con il corpo che aveva nell'esecuzione conservata. Un test che fallisce solo quando le stesse risposte arrivano in un ordine diverso, ovvero un flake di tempistica, continuerebbe a passare o fallire in modo casuale se il replay ignorasse quell'ordine. `recordOrder: true` lo registra, e Replay network lo ripete.

Con l'opzione attiva, ogni pagina numera gli eventi che la raggiungono dall'esterno, nell'ordine in cui li ha visti:

- una `fetch` o `XMLHttpRequest` che ha ricevuto risposta o è fallita;
- un callback di `setTimeout` o `setInterval`, e un animation frame;
- un clic, una pressione di tasto, un input, un change o un invio di form inviati dal browser (gli eventi creati da uno script della pagina stessa sono esclusi).

Anche ogni comando del test viene collocato in quell'ordine: prima che venga eseguito, l'adapter legge la posizione della pagina, il che costa una chiamata alla pagina per comando. Ogni adapter lo registra: WebdriverIO, Selenium (JavaScript) e Nightwatch con `recordOrder: true`, e l'adapter Python con `record_order` (vedi [Selenium](/docs/devtools/selenium)). L'ordine viene conservato insieme al test che Preserve & Rerun conserva, e i file di trace lo includono come `trace.order`. Con l'opzione disattivata, l'impostazione predefinita, non viene registrato nulla e non vengono effettuate chiamate aggiuntive.

### Replay nell'ordine registrato {#replaying-in-the-recorded-order}

Quando l'esecuzione conservata ha registrato il proprio ordine, Replay network riproduce quell'ordine oltre ai corpi. Ogni risposta di `fetch` o `XMLHttpRequest`, timer e animation frame viene trattenuto, poi rilasciato uno alla volta nell'ordine in cui lo ha visto la pagina dell'esecuzione conservata, prima del comando del test che in quell'esecuzione veniva dopo. L'orologio della pagina avanza solo fino all'orario registrato di ciascun evento rilasciato, e `Math.random` riceve un seed. Un fallimento causato dall'ordine in cui sono avvenute le cose, come una risposta arrivata prima di un'altra o dopo un clic, fallisce quindi a ogni replay.

Ciò che il replay non può seguire (una richiesta che la pagina non effettua mai, un timer che non imposta mai) viene saltato e registrato nei log, e sono le asserzioni del test a decidere il risultato. Viene ordinato solo il frame principale, e un timer trattenuto che il replay non ha rilasciato 5 secondi dopo la sua scadenza viene eseguito autonomamente, così uno script che lo attende non può bloccarsi.

### Contrassegni di ordine in Compare {#order-marks-in-compare}

La sezione di rete di Compare contrassegna una richiesta come `order` quando la sua risposta è arrivata prima di un comando in un'esecuzione e dopo di esso nell'altra, e come `answer order` quando ha ricevuto risposta prima di un'altra richiesta in un'esecuzione e dopo di essa nell'altra. Ogni `fetch` o XHR che ha ricevuto risposta in entrambe le esecuzioni mostra la sua posizione tra le risposte di quell'esecuzione ("answered 1st"), in rosso dove si è spostata. Con `recordOrder`, la riga sotto il verdetto indica anche l'ordine in cui la pagina dell'esecuzione fallita ha visto le sue risposte, i timer e gli input, ad esempio "Failed run's page saw: answer /settings › timer › answer /user › click", così un replay che ha mantenuto quell'ordine, e quindi corrisponde su ogni riga, lo indica comunque.

Un replay senza un ordine registrato risponde a ogni richiesta registrata non appena la pagina la richiede, quindi le richieste a cui ha risposto non hanno né contrassegno né posizione; le sue richieste live vengono comunque confrontate.

### Se un replay ha seguito la registrazione {#whether-a-replay-followed-the-recording}

Ogni replay si verifica rispetto alla registrazione, e l'interpretazione di Compare sotto **Latest run** inizia con il risultato. Non c'è una modalità separata da scegliere.

- "Replay followed the recording: 4 recorded events released in order, the page matched at every check" significa che il replay ha rappresentato fedelmente l'esecuzione registrata, quindi il suo superamento o fallimento vale come lettura della baseline.
- "Replay left the recording: ..." indica il primo punto in cui non lo ha fatto, e poi non fornisce alcuna interpretazione, poiché quel superamento o fallimento non è attribuibile alla baseline. Tali punti includono richieste che il replay non ha potuto intercettare (assenza di WebDriver BiDi), un evento registrato che non ha potuto rilasciare, un comando registrato prima del quale il test è terminato, una chiamata a un URL registrato che ha raggiunto il server (la registrazione non ha una risposta per essa, oppure il browser ha rifiutato quella registrata), o la pagina che appare diversa da quella registrata.
- Un replay senza un ordine registrato indica quante risposte registrate ha servito.

WebdriverIO, Selenium (JavaScript) e Nightwatch confrontano la pagina con la registrazione quando l'esecuzione ha registrato il proprio ordine. L'adapter Python riporta gli eventi e le chiamate, senza il confronto della pagina.

### Richieste non presenti nella registrazione {#requests-the-recording-does-not-have}

Una `fetch` o `XMLHttpRequest` non presente nella registrazione non raggiunge mai il server durante un replay. La pagina rifiuta, prima che parta, una richiesta il cui metodo e percorso l'esecuzione conservata non ha mai richiesto, come farebbe un errore di rete, e una chiamata oltre quelle che la registrazione ha effettuato verso un URL viene fatta fallire all'intercettazione. Una richiesta il cui URL cambia a ogni esecuzione, come una query di cache-busting o di sessione, viene comunque abbinata: quando il suo URL esatto non trova corrispondenza, prende la successiva chiamata registrata con lo stesso metodo e percorso.

Una chiamata a cui l'esecuzione registrata non ha mai ricevuto risposta, come un long poll ancora aperto al termine, resta aperta nel replay fino alla fine dell'esecuzione, quando viene fatta fallire in modo che nessuna sopravviva all'esecuzione; il replay non la conta né come servita né come giunta al server. Una risposta registrata senza contenuto (un beacon 204) viene servita dalla registrazione.

Un replay che ha bloccato delle richieste ha comunque seguito la registrazione, e l'interpretazione di Compare aggiunge cosa ha bloccato, ad esempio "1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)". Caricamenti di pagina, script, fogli di stile, font e immagini raggiungono comunque il server, e viene protetto solo il frame principale.