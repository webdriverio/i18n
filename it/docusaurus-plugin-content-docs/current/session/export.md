---
id: export
title: Esportare una sessione come test
description: Trasforma i passaggi eseguiti in wdio session in una spec, page object e comandi personalizzati.
---

`export` scrive una spec a partire dai passaggi registrati. I ref vengono sostituiti con selettori stabili. Per una pagina web, viene usato il primo di questi che corrisponde esattamente a un elemento: un test id (`data-testid`, `data-test`, `data-qa`), un [selettore di ruolo](/docs/selectors#role-selector) come `role/button[name="Add to cart"]`, un nome accessibile (`aria/Add to cart`), un id, il testo di un pulsante o di un link, il nome di un campo di un modulo e infine un percorso CSS.

Un selettore di ruolo o un nome accessibile viene scartato quando il nome calcolato dallo snapshot potrebbe non corrispondere a quello calcolato dal driver, ad esempio un nome accanto a un'icona, con uno spazio unificatore o distribuito su più elementi di blocco. Questo accade sia in WebDriver BiDi sia nelle sessioni classiche, e al suo posto viene usato il testo o il percorso CSS. Quando l'elemento non ha alcun selettore, come nel caso di uno tra diversi pulsanti senza nome all'interno di shadow root, l'azione viene comunque eseguita sul ref. Il passaggio viene registrato come `ref('e12')` con un commento: viene riprodotto nella sessione, ma `export` si interrompe con `Step N still contains ref()` finché il passaggio non viene rimosso o riscritto con un selettore.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` mostra i passaggi prima dell'esportazione. `history clear` li elimina.

## Page object {#page-objects}

`--page-objects` scrive un page object accanto alla spec. I selettori vengono raggruppati in base al percorso su cui sono stati eseguiti. Un `$('…')` letterale in un passaggio registrato diventa un getter. `$$`, le stringhe che contengono per caso `$('…')` e un `$(selector)` dinamico restano invariati.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

Il comando si rifiuta di sovrascrivere un page object già presente nella directory di output. Sposta `--out` o rimuovi prima quel file. Il file della spec, invece, viene riscritto.

Un `import` all'inizio di un passaggio `exec` viene spostato in cima alla spec, fuori dalla funzione di test.

## Helper {#helpers}

Aggiungi un file in `.wdio/helpers/` quando un passaggio è troppo lungo per `exec`. Ogni file esporta come default una funzione che riceve il browser e registra comandi con `addCommand`. Gli import relativi restano relativi a quel file. Gli import di pacchetti senza percorso vengono risolti dal progetto.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Gli helper vengono caricati all'apertura della sessione e di nuovo con `npx wdio session helpers --reload`. Se `.wdio/helpers` non esiste ancora, la sessione ne monitora la creazione. Gli helper diventano comandi personalizzati nel test esportato.

## Prossimi passi {#next-steps}

- [Eseguire codice](/docs/session/exec) — i passaggi che `export` registra
- [Comandi](/docs/session-commands) — flag di `export`, `history` e `helpers`