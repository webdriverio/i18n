---
id: snapshots
title: Snapshots und Refs
description: Lies die Seite mit wdio session snapshot aus und führe dann Aktionen mit den ausgegebenen Refs aus.
---

Erstelle einen Snapshot, bevor du klickst. Der Snapshot ist die Liste der Elemente, mit denen du interagieren kannst. Jede interaktive Zeile endet mit einer Ref wie `[ref=e3]`.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

Eine Zeile sieht so aus: `button "Add to cart" [ref=e3]`. Der nächste Befehl verwendet diese Ref:

```sh
npx wdio session click e3
```

Refs stammen aus dem jeweils letzten Snapshot. Erstelle nach einer Navigation erneut einen Snapshot. Eine alte Ref schlägt mit `REF_STALE` fehl. Eine unbekannte Ref schlägt mit `REF_NOT_FOUND` fehl.

:::caution Experimentell

Das Textlayout eines Snapshots und die Struktur, die `--json` dafür ausgibt, sind experimentell: Ein Minor-Release kann sie ändern, zum Beispiel um eine gemeinsame Snapshot-Engine mit dem [DevTools-Trace](/docs/devtools/wdio/trace-mode) zu nutzen. Die Ref-Syntax (`e3`, `@e3`), die Aktionen, die eine Ref annehmen, und der Code, den sie aufzeichnen, bleiben stabil. Entnimm Refs aus einem Snapshot und parse nicht den Rest seiner Zeilen.

:::

## Was du ausführen solltest {#what-to-run}

| Befehl | Verwendung |
| --- | --- |
| `snapshot --interactive` | Die Elemente, mit denen du interagieren kannst, jeweils mit einer Ref |
| `find "Add to cart"` | Jeder Treffer mit dem umgebenden Knoten, z. B. einem ganzen Listeneintrag, sodass ein Wert neben dem Treffer mitgeliefert wird. `-A`, `-B` und `-C` geben einfachen Zeilenkontext wie bei grep aus |
| `diff`, `snapshot --diff` | Was sich seit dem vorherigen Snapshot geändert hat. Bei `snapshot --diff` sind ein `--offset` über 1 und ein Web-`--viewport` Verwendungsfehler, und ein Diff, der länger als `--max-chars` ist, wird an einer Zeile abgeschnitten und nennt die Snapshot-Datei |
| `screenshot` | Layout. Lass es weg, wenn ein Snapshot die Frage beantwortet |
| `source` | Das HTML der Seite oder das native XML |

`snapshot` ohne `--interactive` enthält mehr vom Baum. Verwende bevorzugt `--interactive`, wenn du gleich klicken oder tippen willst.

## Was eine Aktion geändert hat {#what-an-action-changed}

In einer Web-Session gibt `open` den interaktiven Snapshot der geöffneten Seite aus, und jede Aktion, die die Seite verändern kann (`click`, `fill`, `type`, `press`, `select`, `check`, `navigate`, `frame`, …), meldet, was sich geändert hat:

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

Wenn die Aktion einen Tab geöffnet hat, steht das im Bericht (`Opened a new tab [1]: https://…`); die Session bleibt auf dem aktuellen Tab, bis du `tabs switch` ausführst. Wenn die Seite statt der Website eine Bot-Prüfung ist (Cloudflare, DataDome, Akamai, …), meldet der Bericht auch das, einmal pro Seite. Die Session versucht nicht, sie zu umgehen; in einem Headless-Browser schlägt sie vor, mit `--headed` erneut zu öffnen.

Auf derselben Seite erhältst du die neuen oder geänderten Zeilen mit ihren Refs, einschließlich nicht interaktiven Texts wie dem Status oben. Nach einer Navigation erhältst du die interaktiven Elemente der neuen Seite oder, bei einer großen Seite, eine einzeilige Zusammenfassung, die auf `find` verweist. Daher brauchst du nach einer Aktion selten einen separaten `snapshot`. Setze `WDIO_SESSION_CHANGES=0`, um den Bericht abzuschalten, und übergib `open --no-snapshot`, um den Snapshot nach `open` zu überspringen.

## Frames {#frames}

In einer WebDriver-BiDi-Session zeigt der Snapshot den Inhalt der iframes der Seite, einschließlich Cross-Origin-iframes, unterhalb des iframes, in dem sie sich befinden:

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

Aktionen auf diesen Refs betreten den Frame, führen die Aktion aus und kehren zur Seite zurück, und der ausgegebene Code tut dasselbe. Es werden bis zu fünf iframes angezeigt, jeweils bei 300 Elementen abgeschnitten; `frame e4` und `snapshot` zeigen einen abgeschnittenen Frame vollständig an. iframes, die kleiner als 100 Quadratpixel sind, wie etwa Tracking-Pixel, werden ausgelassen.

## Shadow DOM und klickbare Elemente ohne Rolle {#shadow-dom-and-clickable-elements-without-a-role}

Mit WebDriver BiDi deckt der Snapshot auch geschlossene Shadow Roots ab, und Elemente, die nur einen Klick-Listener haben (ein Icon, das mit `addEventListener` verbunden ist), erhalten eine Ref. Ein solches Element hat keinen zugänglichen Namen, daher beschreibt der Snapshot es stattdessen:

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

Unter Android, iOS, macOS und Windows stammt der Snapshot aus dem Appium-Page-Source. Zwei Controls, die sich eine Accessibility-ID teilen, bleiben separate Refs, wenn sich der Rest ihrer Selektoren unterscheidet. `snapshot --scope e3` beschränkt den Baum auf diese Ref.

## Wiederholte Controls {#repeated-controls}

Wenn sich mehrere Controls eine Rolle und einen Namen teilen, etwa der „Add to cart“-Button jeder Zeile in einer Produkttabelle, endet die Ref-Zeile mit `∈ "<text>"`, dem Text der Zeile, Karte oder des Listeneintrags, der dieses Control und kein anderes mit demselben Namen enthält:

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

Der Text wird bei 80 Zeichen abgeschnitten. Ein Control, dessen Element eine Seiten-Landmark ist (ein „Sign in“-Link sowohl im Header als auch im Footer), erhält keinen. Das Label eines sichtbaren Formular-Controls wird nicht aufgeführt: Das Control trägt den Namen.

## Native Taps {#native-taps}

Web-Sessions verwenden `click`. Mobile und native Desktop-Sessions verwenden `tap` auf derselben Ref:

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## Fehlerbehebung {#troubleshooting}

| Meldung | Was zu tun ist |
| --- | --- |
| `REF_STALE` | Das Element aus dem letzten Snapshot ist verschwunden. Führe `snapshot` aus und verwende eine neue Ref. |
| `REF_NOT_FOUND` | Diese ID war nie in dieser Session vorhanden. Die Ref in deinem Befehl passt nicht zum letzten Snapshot. |
| `NO_MATCH` | `find` hat diesen Text nicht gefunden. Erstelle einen Snapshot und lies die Namen, die tatsächlich vorhanden sind. |
| `NOT_EDITABLE` | Das Ziel von `fill` ist kein bearbeitbares Feld und enthält kein einzelnes bearbeitbares Feld (auch nicht hinter `aria-controls`/`aria-owns`/Label). Führe `snapshot --scope <target>` aus und fülle die Ref des Feldes. |

## Nächste Schritte {#next-steps}

- [Code ausführen](/docs/session/exec) — Assertions und Schritte, die mehr als einen Befehl umfassen
- [Befehle](/docs/session-commands) — Flags für `snapshot`, `find`, `diff`, `screenshot` und `source`