---
id: exec
title: Code in einer Session ausführen
description: Führe WebdriverIO-Code und Assertions mit exec in einer laufenden wdio-Session aus.
---

`exec` führt WebdriverIO-Code in der geöffneten Session aus. Verwende es, wenn ein Schritt mehr als ein einzelnes `click` oder `fill` ist, sowie für jede Assertion.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Verwende bei Befehlen immer `await`. `$` gibt ein Element zurück und wirft einen Fehler, wenn es fehlt. `$$` gibt eine Liste zurück. Es gibt keinen Sync-Modus und kein `browser.element`.

Namen, die du deklarierst, bleiben im nächsten `exec` verfügbar. Ein `import` auf oberster Ebene wird aus dem Projektverzeichnis geladen.

## Argumente {#arguments}

`--args` übergibt ein JSON-Array, das der Code als `args` liest. Im aufgezeichneten und exportierten Code sind die Werte direkt eingesetzt, sodass jeder Schritt ohne sie läuft:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

Code, der `args` deklariert oder zuweist, wird abgelehnt, solange Argumente übergeben werden. Jede Verwendung von `args` wird als neuer Wert eingesetzt, daher bleiben ein Identitätsvergleich und eine Veränderung über eine Methode, wie z. B. `args.push(1)`, im aufgezeichneten und exportierten Code nicht erhalten.

## Assertions {#assertions}

Schreibe Assertions mit `expect-webdriverio` in `exec`. Installiere es in deinem Projekt. Ohne es schlägt `expect(...)` mit einem Installationshinweis fehl.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

Verwende `visual check <tag>`, wenn es darum geht, wie der Bildschirm aussieht. Dieser Befehl benötigt `@wdio/visual-service`:

```sh
npx wdio session visual check cart
```

`visual accept cart` kopiert das neueste tatsächliche Bild für diesen Tag über die Baseline. Ältere Bilder, die dasselbe Tag-Präfix haben, werden nicht kopiert.

## Wann stattdessen ein Shortcut sinnvoll ist {#when-to-use-a-shortcut-instead}

`click`, `fill`, `type`, `press` und `tap` sind für eine einzelne Interaktion kürzer als `exec` und geben die WebdriverIO-Zeile aus, die sie ausgeführt haben. Verwende sie bevorzugt mit einer Ref aus dem neuesten [Snapshot](/docs/session/snapshots). Verwende `exec` für Wartevorgänge, Assertions und alles, was mehr als einen Befehl erfordert.

## Nächste Schritte {#next-steps}

- [Einen Test exportieren](/docs/session/export) — die Schritte speichern, einschließlich `exec`
- [Befehle](/docs/session-commands) — Flags für `exec` und `visual`