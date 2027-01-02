---
id: export
title: Eine Session als Test exportieren
description: Wandeln Sie die in der wdio-Session ausgeführten Schritte in eine Spec, Page Objects und Custom Commands um.
---

`export` schreibt eine Spec aus den aufgezeichneten Schritten. Refs werden durch stabile Selektoren ersetzt. Für eine Webseite wird der erste der folgenden Selektoren verwendet, der genau ein Element trifft: eine Test-ID (`data-testid`, `data-test`, `data-qa`), ein [Role-Selektor](/docs/selectors#role-selector) wie `role/button[name="Add to cart"]`, ein barrierefreier Name (`aria/Add to cart`), eine ID, der Text eines Buttons oder Links, ein Formularfeldname und schließlich ein CSS-Pfad.

Ein Role-Selektor oder barrierefreier Name wird übersprungen, wenn der vom Snapshot berechnete Name möglicherweise nicht mit dem vom Treiber berechneten übereinstimmt, zum Beispiel bei einem Namen neben einem Icon, mit einem geschützten Leerzeichen oder verteilt über Block-Elemente. Dies geschieht sowohl in WebDriver BiDi als auch in klassischen Sessions, und stattdessen wird der Text oder der CSS-Pfad verwendet. Wenn das Element überhaupt keinen Selektor hat, etwa einer von mehreren namenlosen Buttons innerhalb von Shadow Roots, wird die Aktion trotzdem auf der Ref ausgeführt. Der Schritt wird als `ref('e12')` mit einem Kommentar aufgezeichnet: Er lässt sich in der Session erneut abspielen, aber `export` bricht mit `Step N still contains ref()` ab, bis der Schritt entfernt oder mit einem Selektor umgeschrieben wird.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` gibt die Schritte vor dem Export aus. `history clear` verwirft sie.

## Page Objects {#page-objects}

`--page-objects` schreibt ein Page Object neben die Spec. Selektoren werden nach dem Pfad gruppiert, auf dem sie ausgeführt wurden. Ein literales `$('…')` in einem aufgezeichneten Schritt wird zu einem Getter. `$$`, Strings, die zufällig `$('…')` enthalten, und ein dynamisches `$(selector)` bleiben unverändert.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

Der Befehl weigert sich, ein Page Object zu überschreiben, das bereits im Ausgabeverzeichnis vorhanden ist. Ändern Sie `--out` oder entfernen Sie diese Datei zuerst. Die Spec-Datei selbst wird erneut geschrieben.

Ein `import` am Anfang eines `exec`-Schritts wird an den Anfang der Spec verschoben, außerhalb der Testfunktion.

## Helpers {#helpers}

Fügen Sie eine Datei unter `.wdio/helpers/` hinzu, wenn ein Schritt zu lang für `exec` ist. Jede Datei exportiert standardmäßig eine Funktion, die den Browser erhält und mit `addCommand` Befehle registriert. Relative Imports bleiben relativ zu dieser Datei. Reine Paket-Imports werden aus dem Projekt aufgelöst.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Helpers werden beim Öffnen der Session geladen und erneut mit `npx wdio session helpers --reload`. Falls `.wdio/helpers` noch nicht existiert, überwacht die Session, ob es angelegt wird. Helpers werden im exportierten Test zu Custom Commands.

## Nächste Schritte {#next-steps}

- [Code ausführen](/docs/session/exec) — die Schritte, die `export` aufzeichnet
- [Befehle](/docs/session-commands) — Flags für `export`, `history` und `helpers`