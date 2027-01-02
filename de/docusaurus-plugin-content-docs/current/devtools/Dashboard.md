---
id: dashboard
title: Das Dashboard
description: "Verfolgen Sie Testläufe live im DevTools-Dashboard, führen Sie einzelne Tests oder Suites erneut aus und konfigurieren Sie das Dashboard-Fenster und das Backend."
---

Der Live-Modus öffnet die DevTools-UI in einem externen Browserfenster und überträgt Ihren Testlauf in Echtzeit. Er ist das interaktive Gegenstück zum [Trace Mode](/docs/devtools/wdio/trace-mode), der die UI überspringt und stattdessen ein portables Offline-Artefakt schreibt. Der Live-Modus ist standardmäßig aktiviert (`mode: 'live'`), sodass das Dashboard bereits beim einfachen Ausführen Ihrer WebdriverIO-Tests startet.

Wenn Sie Ihre Tests ausführen, öffnet sich die DevTools-UI automatisch in einem externen Browserfenster, und die Tests werden sofort mit Echtzeit-Visualisierung ausgeführt. Nach Abschluss des ersten Laufs verwenden Sie die Play-Buttons, um einzelne Tests oder Suites erneut auszuführen, und den Stopp-Button, um laufende Tests jederzeit zu beenden.

## Was das Dashboard anzeigt {#what-the-dashboard-shows}

- **Live-Browservorschau** — beobachten Sie den getesteten Browser, während Befehle ausgeführt werden.
- **Testfortschritt** — Suites und Tests werden während der Ausführung aktualisiert.
- **Befehlsausführung** — jede Aktion wird in dem Moment übertragen, in dem sie stattfindet. Ein Wait erscheint, sobald er beginnt, als eine Zeile, unter der die Befehle verschachtelt sind, die seine Bedingung auslöst; siehe [Waits](/docs/devtools/wdio/trace-mode#waits). In WebdriverIO erscheint auch ein Seitenaufruf oder Klick (`url`, `navigateTo`, `click`, `elementClick`), sobald er beginnt, sodass eine langsame erste Seite die Liste nicht leer lässt. Eine Zeile, die noch läuft, zeigt anstelle ihrer Dauer „running“ an, bis sie endet.
- **Workbench-Tabs** — Actions und Metadata sowie Source, Log, Console, Network und Errors (jeweils mit einem Zähler versehen) und Compare nach einem [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Funktionen des Live-Modus {#live-mode-features}

- **[Interaktives erneutes Ausführen von Tests & Visualisierung](/docs/devtools/wdio/interactive-test-rerunning)** — Browservorschau in Echtzeit mit erneuter Testausführung
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — Erstellen Sie einen Snapshot eines fehlschlagenden Tests, führen Sie ihn erneut aus und vergleichen Sie beide Läufe nebeneinander
- **[Console Logs](/docs/devtools/wdio/console-logs)** — Browser-Konsolenausgaben erfassen und untersuchen
- **[Network Logs](/docs/devtools/wdio/network-logs)** — API-Aufrufe und Netzwerkaktivität überwachen
- **[Metadata](/docs/devtools/wdio/metadata)** — Session-Capabilities, Umgebung und Timing pro Browser-Session
- **[TestLens](/docs/devtools/wdio/testlens)** — Mit intelligenter Code-Navigation zum Quellcode springen
- **[Unterstützung mehrerer Frameworks](/docs/devtools/wdio/multi-framework-support)** — Funktioniert mit Mocha, Jasmine und Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — Automatische Videoaufzeichnung von Browser-Sessions

## Passwortmaskierung {#password-masking}

Die Seite, die ein Lauf wiedergibt, zeigt niemals, was in ein Passwortfeld eingegeben wurde – im Live- wie im Trace-Modus und bei allen vier Adaptern. Der Collector ersetzt den Wert jedes `<input type="password">` durch `••••`, einen festen Platzhalter, der die Länge verbirgt, bevor er den Browser verlässt: im DOM-Anker, in den Feldzustandsdatensätzen und in jeder Mutation des `value`-Attributs, Tastendruck für Tastendruck. Ein Feld, das ein „Passwort anzeigen“-Schalter in ein Texteingabefeld verwandelt hat, bleibt maskiert. Ein leeres Feld bleibt leer, und jedes andere Feld (Text, E-Mail, Suche, Textareas, bearbeitbare Bereiche) wird so aufgezeichnet, wie es eingegeben wurde.

Derselbe Schalter schwärzt das eingegebene Passwort in Zeilen, Netzwerk, Konsole und Trace, ohne dass es aufgelistet werden muss: siehe [Schwärzung von Geheimnissen](#secret-redaction). Die Zeile, die es eingegeben hat, lautet `setValue("#password", "••••")`.

`maskSelectors` maskiert weitere Teile der wiedergegebenen Seite: den Text, den Wert und die Attribute `aria-label`, `title`, `alt` und `placeholder` jedes Elements, auf das ein CSS-Selektor passt, sowie von allem, was darin enthalten ist, ob Passwort oder nicht (eine Kontonummer, eine Adresse). Der A11y-Tab benennt ein solches Element mit `••••`, der Name eines Vorfahren zeigt `••••` dort, wo der maskierte Text stand, und weder der A11y-Tab noch die Elementliste finden eines der beiden anhand seines Textes. `maskInputs: false` schaltet die Passwortmaskierung und die automatische Schwärzung ab; in `maskSelectors` angegebene Selektoren und in `secrets` aufgeführte Werte gelten weiterhin.

| Option | Werte | Standard | Beschreibung |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Maskiert Passwortfelder in der wiedergegebenen Seite und schwärzt, was in sie eingegeben wurde, sowie Werte von Credential-Headern und Cookies in allem, was der Adapter sendet und schreibt. `false` zeichnet sie wie eingegeben auf (der Live-Wert eines Passworts bleibt dennoch aus dem DOM-Anker heraus). |
| `maskSelectors` | `string[]` | `[]` | CSS-Selektoren, deren Treffer in der wiedergegebenen Seite ebenfalls mit maskiertem Text und Wert dargestellt werden. |

Der Python-Adapter akzeptiert dieselben Optionen als `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, die ini-Schlüssel `devtools_mask_inputs` / `devtools_mask_selectors` oder `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Nicht abgedeckt** von der Seitenmaskierung: Text, den die Seite selbst anzeigt, sofern ihn kein `maskSelectors`-Eintrag abdeckt (unter einem Selektor werden andere Attribute als `value`, `aria-label`, `title`, `alt` und `placeholder`, etwa `data-*` oder `href`, so wiedergegeben, wie sie geschrieben sind); ein Feld, das die Seite als `type="password"` erzeugt und in ein Textfeld umwandelt, bevor der Collector es liest; eine Richtlinie, die nach dem Erstellen eines Drivers durch Seleniums `configure()` geändert wurde und erst ab der nächsten Session gilt; sowie native Apps, die kein DOM haben. Was die Schwärzung übrig lässt, ist unten aufgeführt.

## Schwärzung von Geheimnissen {#secret-redaction}

**Passwörter und Zugangsdaten werden standardmäßig geschwärzt.** Bevor ein Test in ein `<input type="password">` tippt (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), liest der Adapter den Typ des Feldes und fügt bei einem Passwortfeld den eingegebenen Wert zur Schwärzungsmenge des Laufs hinzu, sodass die Zeile, die ihn eingibt, bereits `••••` enthält, einen festen Platzhalter, der die Länge verbirgt. Ab dann wird der Wert in allem ersetzt, was der Adapter sendet oder schreibt: in jeder Zeile, jedem Ergebnis und jedem Fehler (die Actions-Liste, Schritttitel nach erneutem Senden, die Abschnitte Log und Errors), in `transcript.md` und den Action-Events des Traces, in Konsolenzeilen und erfasster stdout, in Netzwerk-URLs, -Headern und -Bodys, im DOM-Anker und jeder Mutation, in den Element- und Accessibility-Erfassungen, im Testquellcode, im Suite-Baum und in den Metadaten des Laufs. Unabhängig von jeglicher Eingabe werden die Werte von `Authorization`, `Proxy-Authorization`, `Cookie` und `Set-Cookie` in den `headers`, `requestHeaders` und `responseHeaders` jeder Netzwerkzeile und damit im HAR des Traces ersetzt, wobei die Header-Namen erhalten bleiben; der Wert jedes Cookies in den `cookies` einer Navigationszeile (`document.cookie`) wird unter Beibehaltung seines Namens ersetzt, ebenso der `value` jedes Cookie-Objekts, das ein Befehl zurückgibt (`getCookies`). All dies folgt `maskInputs`: `maskInputs: false` schaltet es zusammen mit der Seitenmaskierung ab.

Das Lesen des Feldtyps kostet einen Driver-Roundtrip pro Eingabebefehl, dessen Wert 4 oder mehr Zeichen lang und noch nicht bekannt ist, und erfolgt, bevor die Tasten gesendet werden. WebdriverIO startet es im `beforeCommand` des `elementSendKeys`, das `setValue` / `addValue` auslösen (durch Lesen der `type`-Property des Elements), ohne diesen Hook zu blockieren, und wartet darauf erst, bevor die Zeile aufgezeichnet wird; Selenium wartet auf `getProperty('type')` am Element, bevor `sendKeys` den Driver erreicht; Nightwatch stellt vor dem Eingabebefehl ein `perform` in die Warteschlange, das ein Skript über den rohen WebDriver-Transport ausführt und den Selektor so auflöst wie ein WebDriver-Find: seinen ersten Treffer, anhand des `using`-Arguments des Aufrufs oder der `locateStrategy` der Definition, andernfalls anhand der Strategie des Clients (`useXpath()` / `useCss()`, wie der Test sie zuletzt aufgerufen hat, dann die Einstellung `use_xpath`), nur CSS oder XPath; Python liest `getElementProperty`, bevor `sendKeysToElement` ausgeführt wird. Jedes Lesen ist auf 2 s begrenzt. Frames, die die JavaScript-Adapter senden, während ein Lesevorgang läuft, werden zurückgehalten, bis alle laufenden Lesevorgänge abgeschlossen sind, sodass keiner ein Passwort enthalten kann, bevor es bekannt ist. Ein einzelner Lesevorgang hält Frames höchstens 2 s zurück; überlappende Lesevorgänge halten sie, bis der letzte abgeschlossen ist. Ab 1000 zurückgehaltenen Frames werden weitere Frames verworfen statt zurückgehalten. Das Zurückhalten befindet sich in der Erfassungsschicht, die alle drei JavaScript-Adapter gemeinsam nutzen, und es ist dort relevant, wo das Lesen parallel zur Eingabe läuft (WebdriverIO). Selenium wartet auf seinen Lesevorgang, bevor `sendKeys` den Driver erreicht. Python hat kein Zurückhalten: Sein Lesevorgang läuft synchron vor `sendKeysToElement` über das ungepatchte `execute`, und sein Capturer hält keine Frames zurück. Ein Lesevorgang, der fehlschlägt oder eine Zeitüberschreitung hat, oder ein Feld, das der Adapter zum Lesen nicht finden kann (bei Nightwatch eines, das über eine andere Strategie als CSS oder XPath oder ohne Selektor lokalisiert wird), gilt als Passwortfeld: Der eingegebene Wert wird geschwärzt, da das Schwärzen eines Wertes, der kein Passwort war, der sicherere Fehler ist, und der Lauf protokolliert eine Warnung, die keinen Wert nennt. Nightwatchs `setPassword` wird ohne Lesevorgang als Passwort behandelt. In Python liest eine Session, deren Lesevorgang eine Zeitüberschreitung hatte, nichts mehr, da der abgebrochene Lesevorgang noch auf der Session liegt, und was sie danach eingibt, wird auf dieselbe Weise geschwärzt. Ein Feld, das überhaupt keinen Typ zurückgibt (ein Element, das kein Formularsteuerelement ist), ist kein Passwortfeld, außer bei einer WebdriverIO-Appium-Mobile-Web-Session, deren direkter Lesevorgang diese Antwort nicht von einer fehlgeschlagenen unterscheiden kann und daher schwärzt. Native-App-Sessions überspringen dies bei jedem Adapter; bei einer Appium-Mobile-Web-Session liest WebdriverIO direkt vom Driver statt über `browser`, wie es auch seine anderen Prüfungen innerhalb von Hooks tun.

**`secrets` deckt jeden anderen Wert ab**: ein API-Token, einen Benutzernamen, eine Session-ID, Text, der in ein Feld eingegeben wird, das kein Passwortfeld ist.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Ein String ist der Wert selbst. `{ env: 'NAME' }` liest den Wert beim Start des Adapters aus dieser Umgebungsvariablen, sodass eine eingecheckte Konfiguration die Variable nennt, statt den Wert zu enthalten. Ein aufgeführter Wert wird ab Beginn des Laufs geschwärzt, nicht erst, sobald er eingegeben wird. Seleniums `DevTools.configure()` liest `secrets` erneut ein und behält die bereits erfassten Passwörter, sofern es nicht `maskInputs: false` setzt.

Beide Arten werden auf dieselbe Weise abgeglichen: Ein Wert innerhalb eines längeren Strings wird ersetzt, ebenso seine JSON-escapten, URL-kodierten, formular-kodierten und XML-escapten Formen (`SuperSecretPassword!` in einem Login-POST-Body ist `SuperSecretPassword%21`, und `token&1234` im Seitenquelltext einer nativen App ist `token&amp;1234`), eine W3C-Send-Keys-Nutzlast, die ein Zeichen pro Element buchstabiert (geschwärzt als der Text, den sie buchstabiert, sodass das Array die vier Elemente des Platzhalters erhält), und ein Wert, der mit Sondertasten wie Shift zwischen seinen Teilen eingegeben wird (`sendKeys('Super', Key.SHIFT, 'Secret')`), dessen Zeile vollständig ersetzt wird. Ein Präfix eines Wertes wird nie ersetzt: Die Tastendrücke eines eingegebenen Passworts befinden sich in seinem eigenen Feld, dessen Wert der Seiten-Collector bereits Tastendruck für Tastendruck maskiert, sodass ein Attribut wie `type="password"`, eine `id`, ein Benutzername oder eine URL, die genauso beginnt, erhalten bleibt. Ein Wert, der nach dem Trimmen kürzer als 4 Zeichen ist, wird nie geschwärzt, da sein Ersetzen unbeteiligten Text im gesamten Trace umschreiben würde; ein aufgeführter solcher Wert wird übersprungen, ebenso eine nicht gesetzte Variable, und eine Warnung nennt die Anzahl der übersprungenen Einträge, niemals einen Wert oder Variablennamen. Die Schwärzung läuft im Adapter auf der Kopie, die gesendet oder geschrieben wird, sodass Test und Driver weiterhin den echten Wert sehen; das Live-Dashboard, ein Trace-Zip oder `ndjson-directory` und das Archiv des Python-Adapters (vom Backend aus dem erstellt, was der Adapter gesendet hat) sind alle abgedeckt. Ein Archiv pro Spec oder pro Test, das geschrieben wurde, bevor ein späterer Test ein Passwort eingegeben hat, wird beim Finalisieren der Traces des Laufs ohne dieses neu geschrieben, da jeder Ausschnitt den gesamten Spec-Quellcode enthält. Ein Frame ohne zu schwärzende Inhalte wird nicht kopiert: Der Durchlauf alloziert nur die Container auf dem Pfad zu einem Wert, den er ändert.

| Option | Werte | Standard | Beschreibung |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Werte, die in allem, was Dashboard und Trace erhalten, durch `••••` ersetzt werden, zusätzlich zu dem, was `maskInputs` schwärzt. |

Der Python-Adapter akzeptiert `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` und `--devtools-secret-env NAME` (beide mehrfach verwendbar), den ini-Schlüssel `devtools_secret_envs` (Variablennamen, einer pro Zeile) oder `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Ein `--devtools-secret`-Wert wird aus den Run-all- und Rerun-Befehlen entfernt, die das Dashboard vorhält, sodass ein vom Dashboard gestarteter Rerun ihn nicht schwärzt: Verwenden Sie `--devtools-secret-env`, das ein Rerun über die Umgebung erbt, wenn Reruns wichtig sind. Die JavaScript-Adapter senden ihre Run-all- und Rerun-Befehle in den Metadaten des Laufs, die wie jeder Frame geschwärzt werden, sodass ein Geheimnis auf ihrer Kommandozeile Run-all und Rerun als `••••` erreicht: Übergeben Sie es stattdessen über eine Umgebungsvariable.

**Nicht abgedeckt:**

- **Pixel.** Screenshots, der Screencast, der Filmstreifen und das Video zeigen, was der Browser gerendert hat.
- **Was ein Live-Lauf gesendet hat, bevor das Passwort eingegeben wurde.** Das Dashboard hält diese Frames bereits: den Spec-Quellcode (gesendet, wenn der erste Befehl des Tests ausgeführt wird, sodass ein als Literal geschriebenes Passwort im Live-Source-Tab sichtbar ist), einen Suite-Baum mit Testcode oder einen Schritttitel, der es nennt, bis er erneut gesendet wird, sowie den eigenen Text der Login-Seite. Ein Trace wird am Ende geschrieben und enthält nichts davon.
- **Rohe Tastatureingaben ohne Zielelement**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` und Python `ActionChains`, die kein Feld zum Lesen angeben. Führen Sie den Wert in `secrets` auf.
- **Werte, die in Felder eingegeben werden, die keine Passwortfelder sind**, ein Passwortfeld, das die Seite vor der Eingabe durch den Test in ein Textfeld umwandelt, und bei Nightwatch ein Feld, dessen Selektor zuerst auf ein anderes Element passt. Führen Sie den Wert in `secrets` auf; kein Wert wird als Tastendruck-Präfix ersetzt, sodass die Teilwerte, die in ein von der Seite nicht maskiertes Feld eingegeben werden, in dessen Wert-Mutationen verbleiben.
- **Ein im Testquellcode stückweise geschriebenes Passwort**, etwa `sendKeys('Super', Key.SHIFT, 'Secret')`: Die Eingabezeile wird geschwärzt, aber der Quellcode behält jedes Literal, und keines davon ist allein der Wert. Führen Sie den Wert in `secrets` auf und geben Sie ihn aus dieser Variablen ein, oder lesen Sie ihn aus der Umgebung.
- **Ein in einer nativen App eingegebenes Passwort**, die keinen Feldtyp zum Lesen hat.
- **Ein Allure-Anhang, der erstellt wurde, bevor ein späterer Test das Passwort eingegeben hat.** Trace, Screenshot und Video eines Tests werden angehängt, wenn dieser Test endet; das Archiv auf der Festplatte wird am Ende des Laufs neu geschrieben, die Kopie in den Allure-Ergebnissen nicht. Führen Sie den Wert in `secrets` auf, damit er von Anfang an geschwärzt wird.
- **Binär- und Base64-Daten**: ein Bild, eine Schriftart, ein Base64-Body mit 256 oder mehr Zeichen sowie jeder String unter einem `screenshot`-Schlüssel oder unter einem `data`-Schlüssel neben einem `mimeType` (ein gespeichertes Stylesheet), wie kurz auch immer, die unverändert bleiben, sofern einer nicht exakt das Geheimnis ist, da ein kurzes Geheimnis zufällig in Base64 vorkommt und sein Umschreiben die Datei beschädigen würde.
- **Andere Kodierungen** des Wertes als die oben genannten, etwa Base64 in einem anderen Header als den vier Credential-Headern, oder HTML-Entities.
- **Objektschlüssel** in erfassten Daten (der Schlüssel eines JSON-Bodys) und Dateinamen, die beibehalten werden, damit die Daten ihre Struktur behalten.
- **Das Terminal.** Was der Test-Runner selbst ausgibt, gehört zum Runner, nicht zum Adapter.

## Das Dashboard-Fenster konfigurieren {#configuring-the-dashboard-window}

Die Optionen `port`, `hostname` und `devtoolsCapabilities` steuern den DevTools-UI-Server und das Fenster, in dem er geöffnet wird. Details finden Sie in der [Konfigurationsreferenz](/docs/devtools/reference). In WebdriverIO startet der Launcher zuerst den Server und öffnet das Fenster parallel zum ersten Test, sodass die Tests nicht auf den Start des Browsers für das Fenster warten; was sie senden, bevor das Fenster sich verbindet, wird angezeigt, sobald es verbunden ist.

## Das Backend eigenständig ausführen {#running-the-backend-on-its-own}

Die Adapter starten den Dashboard-Server im selben Prozess, sodass Sie ihn normalerweise nie anfassen müssen. Er wird außerdem als eigenständiges Binary ausgeliefert – das ist das, was Sie brauchen, wenn das Dashboard einen einzelnen Lauf überdauern soll, oder wenn die Tests nicht in JavaScript geschrieben sind, wie beim Python-Adapter (siehe die Seite [Selenium](/docs/devtools/selenium)).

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

Sowohl die Form `--port 8080` als auch `--port=8080` wird akzeptiert. `--port` ist eine *Präferenz*, kein Versprechen: Ist dieser Port belegt, bindet der Server einen freien Port, statt fehlzuschlagen. Er gibt den tatsächlich gebundenen Port aus – das ist die Zeile, die Sie lesen sollten, nicht der Port, den Sie angefordert haben:

```
devtools-backend listening at http://localhost:3000
```

Der Python-Adapter verbindet sich mit einem bereits lauschenden Server, wenn `DEVTOOLS_PORT` gesetzt ist, statt einen zweiten zu starten. Die JavaScript-Adapter starten ihr Backend im selben Prozess; verwenden Sie deren Option `port`, um den Port zu wählen.

Ein zweites Binary, `show-trace`, öffnet ein Trace-Archiv im Offline-Player; derselbe Player läuft auch als Webseite unter [trace.webdriver.io](https://trace.webdriver.io). Siehe [Trace Player](/docs/devtools/trace-player).