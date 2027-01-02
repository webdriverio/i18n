---
id: preserve-and-rerun
title: Preserve & Rerun (Vergleichen)
description: "Erstellen Sie einen Snapshot eines fehlgeschlagenen Laufs, führen Sie den Test mit Preserve & Rerun per Klick erneut aus und vergleichen Sie beide Läufe, um Änderungen zu finden."
---

Wenn ein Test fehlschlägt, sieht die übliche Debugging-Schleife so aus: Test erneut ausführen und dann zwei Berge von Logs vergleichen, um herauszufinden, was sich geändert hat. Preserve & Rerun fasst das in einem einzigen Klick zusammen. Es **erstellt einen Snapshot des fehlgeschlagenen Laufs und führt den Test in einer Aktion erneut aus**. Anschließend zeigt es beide Läufe nebeneinander in einer **Compare**-Ansicht, Befehl für Befehl ausgerichtet – so sehen Sie genau, wo die beiden Läufe auseinandergelaufen sind, ohne irgendetwas erneut lesen zu müssen.

Das ist der schnellste Weg, einen flaky Test zu diagnostizieren: Der Befehl, der sich zwischen dem erfolgreichen und dem fehlgeschlagenen Lauf unterschiedlich verhalten hat, wird für Sie hervorgehoben – zusammen mit der Assertion, die fehlgeschlagen ist.

Verfügbar für jeden Adapter – **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript und Python) und **[Nightwatch.js](/docs/devtools/nightwatch)**. Der Rerun-Filter unterscheidet sich je nach Framework (WebdriverIO `--spec` plus ein Grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, pytest-Node-IDs); das Dashboard ist identisch.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Funktionsweise {#how-it-works}

1. Führen Sie Ihre Tests wie gewohnt aus. Wenn ein Test im Status **failed** endet, bewegen Sie den Mauszeiger über seine Zeile in der Seitenleiste.
2. Neben dem regulären ▶-Rerun-Button erscheint ein Bug-Play-Symbol (🐞▶). Es wird nur bei fehlgeschlagenen Test-/Suite-Zeilen angezeigt, und zwar überall dort, wo ein einfacher Rerun bereits unterstützt wird (z. B. Cucumber-Szenarien in der Szenario-Zeile, Mocha-/Jasmine-Tests in der Test- oder Suite-Zeile).
3. Klicken Sie darauf. DevTools erfasst einen Snapshot des fehlgeschlagenen Laufs und startet dann genau diesen Test mit den Netzwerkantworten neu, die der fehlgeschlagene Lauf aufgezeichnet hat (siehe [Aufgezeichnetes Netzwerk wiedergeben oder live erneut ausführen](#replay-the-recorded-network-or-rerun-live)).
4. Der Tab **Compare** öffnet sich mit den beiden Läufen, nach Befehlen ausgerichtet. Der Punkt der Abweichung und der Assertion-Fehler (**Expected vs Received**) werden hervorgehoben.

## Aufgezeichnetes Netzwerk wiedergeben oder live erneut ausführen {#replay-the-recorded-network-or-rerun-live}

Preserve & Rerun führt den Fehler so erneut aus, wie er aufgetreten ist: mit den Netzwerkantworten, die der fehlgeschlagene Lauf aufgezeichnet hat. Sobald Sie in Compare **Rerun live** gewählt haben, führt Preserve & Rerun diesen Test ebenfalls live aus, bis Sie wieder **Replay network** wählen. Der Tab **Compare** führt den Test dann gegen dieselbe Baseline so oft erneut aus, wie Sie möchten – auf zwei Arten:

- **Replay network** führt ihn erneut aus, wobei jeder `fetch`- / `XMLHttpRequest`-Aufruf aus der Aufzeichnung der Baseline beantwortet wird statt vom Server. Ein Aufruf wird anhand von Methode und URL zugeordnet sowie danach, wie oft der Test ihn bereits ausgeführt hatte, sodass der dritte Aufruf eines Endpunkts die dritte aufgezeichnete Antwort erhält. Die Zählung beginnt mit dem Start des Tests, sodass Requests aus dem Session-Setup und aus `before`-Hooks unberührt bleiben. In Firefox werden auch Seitenladevorgänge und Formular-Submits wiedergegeben.
- **Rerun live** führt den Test gegen den echten Server erneut aus.

Compare hebt den Button hervor, von dem der letzte Lauf stammt. Führen Sie beide aus und lesen Sie sie zusammen:

| Rerun live | Replay network | Was es Ihnen sagt |
|---|---|---|
| besteht | schlägt fehl | Die Daten, die der Server damals gesendet hat, haben den Fehler verursacht, und die Wiedergabe reproduziert ihn auf Abruf |
| schlägt fehl | besteht | Nicht die Daten: Prüfen Sie Timing, Reihenfolge oder die App |
| besteht | besteht | Eine Timing-Race-Condition, die die aufgezeichneten Daten nicht reproduzieren |
| schlägt fehl | schlägt fehl | Nicht flaky: Der Test oder die App ist kaputt |

Compare interpretiert das Paar für Sie: Sobald der letzte wiedergegebene und der letzte Live-Rerun beide abgeschlossen sind, erscheint die Auswertung unter **Latest run**, zum Beispiel „Failed when replayed, passed live: the recorded data caused it." Nach nur einem der beiden nennt es den Rerun, den Sie als Nächstes ausprobieren sollten. Es zählen nur Reruns, die über das Dashboard gestartet wurden: Ein aus einem Terminal gestarteter Lauf zeichnet nichts auf, ebenso wenig ein Rerun, der gestartet wird, während dieser Test noch läuft.

Bei einem wiedergegebenen Rerun markiert der Netzwerkbereich von Compare jeden Request, der aus der Aufzeichnung beantwortet wurde, als **replayed**, und die Request-Details im Network-Tab geben an, dass er aus der Aufzeichnung der Baseline bedient wurde. Ein nicht markierter Request hat den Server erreicht. Nightwatch markiert sie nur mit seiner Option `bidi: true`, da seine Netzwerkzeilen ohne diese Option nicht aus WebDriver BiDi stammen.

Replay benötigt WebDriver BiDi, das Chrome, Edge und Firefox bereitstellen. In Chrome und Edge erreichen Seitenladevorgänge, Skripte und Bilder immer den Server: ChromeDriver kann keinen Seitenladevorgang beantworten, der angehalten wird, während ein Klick oder ein anderer WebDriver-Befehl darauf wartet. Wenn die Baseline nichts aufgezeichnet hat, was dieser Browser bedienen kann (eine serverseitig gerenderte Seite in Chrome oder eine Safari- bzw. Appium-Session), führt Preserve & Rerun stattdessen live erneut aus, **Replay network** führt keinen Rerun durch, und ein Hinweis im Dashboard erklärt den Grund. Ein Rerun-Browser ohne BiDi protokolliert eine Warnung und lässt seine Requests den Server erreichen.

## Hauptfunktionen {#key-features}

- **Snapshot + Rerun mit einem Klick** – Bewahren Sie den fehlgeschlagenen Lauf auf und führen Sie ihn mit seinem aufgezeichneten Netzwerk in einer einzigen Aktion erneut aus, ohne Codeänderungen oder Neustart der gesamten Suite.
- **Befehl-für-Befehl-Ausrichtung** – Beide Läufe werden nebeneinander dargestellt und nach Befehlen ausgerichtet, sodass Unterschiede sofort auffallen.
- **Hervorgehobene Fehlerstelle** – Springt direkt zu dem Befehl, an dem die beiden Läufe auseinandergelaufen sind.
- **Assertion-Diff** – Zeigt die fehlgeschlagene Assertion mit Expected vs Received nebeneinander.
- **Netzwerkunterschiede** – Unterhalb der Befehle listet Compare die Requests beider Läufe auf und markiert jeden, dessen Reihenfolge, Status, Response-Body oder Vorhandensein sich zwischen ihnen unterscheidet; mit aktivierter Option **Differences only** werden nur diese aufgelistet. Jeder Request zeigt den Befehl, vor dem er abgeschlossen wurde, sodass eine Antwort, die in einem Lauf vor einem Klick und im anderen danach eintraf, mit `order` markiert wird; klicken Sie auf ihre Position, um diesen Befehl zu öffnen. Requests werden anhand von Methode, Pfad und Aufrufanzahl zugeordnet, sodass wechselnde Hosts, Ports und Query-Strings nicht als Unterschiede zählen. Jeder Request zeigt seinen Host, und Requests an andere Sites als die der Seite (Werbung, Analytics, Fonts) werden unter **Other sites** mit eigener Anzahl zusammengefasst, da sie sich bei jedem Lauf unterscheiden.
- **Antwortreihenfolge** – Ein `fetch` oder XHR, der in einem Lauf vor einem anderen und im anderen Lauf danach beantwortet wurde, wird mit `answer order` markiert, und die Zelle jedes Laufs zeigt seine Position unter den Antworten dieses Laufs („answered 1st", „answered 2nd"). Ein Test, der bei denselben Antworten in anderer Reihenfolge fehlschlägt, zeigt die Race-Condition hier: zum Beispiel eine Begrüßung, die gerendert wird, bevor der benötigte User geantwortet hat. Requests an andere Sites und fehlgeschlagene Requests werden ausgelassen. Eine Wiedergabe ohne aufgezeichnete Reihenfolge beantwortet jeden aufgezeichneten Request, sobald die Seite ihn anfragt, sodass die von ihr beantworteten Requests weder eine Markierung noch einen Rang tragen; ihre Live-Requests werden weiterhin verglichen.
- **Response-Bodies nebeneinander** – Klicken Sie auf einen Request, um die Response-Bodies beider Läufe nebeneinander zu öffnen, wobei abweichende Zeilen markiert sind. JSON wird mit einem Feld pro Zeile eingerückt, und jeder Wert bleibt so, wie der Server ihn gesendet hat.
- **Die Antwort hinter dem Fehler** – Wenn der aufbewahrte Lauf an einem empfangenen Wert fehlgeschlagen ist, etwa `Received string: "playa"`, wird die Antwort, die diesen Wert enthält, mit `has "playa"` markiert und zuerst aufgelistet – auch bei aktiviertem **Differences only** –, und ihre passenden Zeilen werden umrandet. Ein Wert zählt nur für sich allein, sodass `100` nicht in `1000` gefunden wird.
- **Pop-out-Fenster** – Öffnen Sie den Vergleich in einem separaten, thematisch gestalteten Fenster für eine großzügigere Ansicht.
- **Triage flaky Tests** – Sehen Sie, welcher Befehl sich zwischen einem erfolgreichen und einem fehlgeschlagenen Lauf unterschieden hat, ohne Logs erneut zu lesen.
- **Wiedergeben oder live erneut ausführen** – Führen Sie erneut gegen dieselbe Baseline mit aufgezeichneten oder Live-API-Antworten aus, um eine Datenursache von einer Timing- oder Code-Ursache zu unterscheiden.

## Einschränkungen {#limitations}

- **Replay** bedient nur Aufrufe, die die Seite mit `fetch` oder `XMLHttpRequest` gemacht hat (und in Firefox Seitenladevorgänge, deren HTML aufgezeichnet wurde). Ein Redirect selbst wird nicht wiedergegeben; der Request, zu dem er führt, schon.
- **Netzwerkreihenfolge und Uhrenabweichung**: Die Position eines Requests wird anhand der Uhr des Browsers ermittelt, die jedes Befehls anhand der Uhr des Test-Runners. Auf einem Remote-Grid mit abweichenden Uhren kann ein Request auf der falschen Seite eines Befehls landen und einen `order`-Unterschied anzeigen, der nicht stattgefunden hat.
- **Cucumber**: Rerun pro Step ist deaktiviert, weil Cucumbers `--name`-Filter auf Szenarien abzielt, nicht auf einzelne Gherkin-Steps. Preserve & Rerun auf Szenario-Ebene funktioniert weiterhin.

## Die Reihenfolge von Seitenereignissen aufzeichnen {#recording-the-order-of-page-events}

Ein wiedergegebener Rerun beantwortet jeden Request mit dem Body, den er im aufbewahrten Lauf hatte. Ein Test, der nur fehlschlägt, wenn dieselben Antworten in anderer Reihenfolge eintreffen – ein Timing-Flake –, würde weiterhin zufällig bestehen oder fehlschlagen, wenn die Wiedergabe diese Reihenfolge ignorieren würde. `recordOrder: true` zeichnet sie auf, und Replay network wiederholt sie dann.

Mit aktivierter Option nummeriert jede Seite die Ereignisse, die sie von außen erreichen, in der Reihenfolge, in der sie sie wahrgenommen hat:

- ein beantworteter oder fehlgeschlagener `fetch` oder `XMLHttpRequest`;
- ein `setTimeout`- oder `setInterval`-Callback sowie ein Animation Frame;
- ein vom Browser ausgelöster Klick, Tastendruck, Input, Change oder Formular-Submit (Ereignisse, die ein Seitenskript selbst erzeugt, werden ausgelassen).

Auch jeder Testbefehl wird in diese Reihenfolge eingeordnet: Bevor er ausgeführt wird, liest der Adapter die Position der Seite aus, was einen Seitenaufruf pro Befehl kostet. Jeder Adapter zeichnet sie auf: WebdriverIO, Selenium (JavaScript) und Nightwatch mit `recordOrder: true` und der Python-Adapter mit `record_order` (siehe [Selenium](/docs/devtools/selenium)). Die Reihenfolge wird mit dem Test gespeichert, den Preserve & Rerun aufbewahrt, und Trace-Dateien enthalten sie als `trace.order`. Mit deaktivierter Option, dem Standard, wird nichts aufgezeichnet und es werden keine zusätzlichen Aufrufe gemacht.

### Wiedergabe in der aufgezeichneten Reihenfolge {#replaying-in-the-recorded-order}

Wenn der aufbewahrte Lauf seine Reihenfolge aufgezeichnet hat, gibt Replay network diese Reihenfolge ebenso wieder wie die Bodies. Jede `fetch`- oder `XMLHttpRequest`-Antwort, jeder Timer und jeder Animation Frame wird zurückgehalten und dann einzeln in der Reihenfolge freigegeben, in der die Seite des aufbewahrten Laufs ihn wahrgenommen hat – vor dem Testbefehl, der in diesem Lauf danach kam. Die Uhr der Seite bewegt sich nur auf die aufgezeichnete Zeit jedes freigegebenen Ereignisses, und `Math.random` wird geseedet. Ein Fehler, der durch die Reihenfolge der Abläufe verursacht wurde, etwa eine Antwort, die vor einer anderen oder nach einem Klick eintrifft, schlägt dann bei jeder Wiedergabe fehl.

Was die Wiedergabe nicht nachvollziehen kann (ein Request, den die Seite nie macht, ein Timer, den sie nie setzt), wird übersprungen und protokolliert, und die eigenen Assertions des Tests entscheiden über das Ergebnis. Nur der Top-Frame wird geordnet, und ein zurückgehaltener Timer, den die Wiedergabe 5 Sekunden nach seiner Fälligkeit nicht freigegeben hat, läuft von selbst, sodass ein darauf wartendes Skript nicht hängen bleiben kann.

### Reihenfolge-Markierungen in Compare {#order-marks-in-compare}

Der Netzwerkbereich von Compare markiert einen Request mit `order`, wenn seine Antwort in einem Lauf vor einem Befehl und im anderen danach eintraf, und mit `answer order`, wenn er in einem Lauf vor einem anderen Request und im anderen danach beantwortet wurde. Jeder `fetch` oder XHR, der in beiden Läufen beantwortet wurde, zeigt seine Position unter den Antworten dieses Laufs („answered 1st"), rot markiert, wo sie sich verschoben hat. Mit `recordOrder` gibt die Zeile unter dem Urteil außerdem an, in welcher Reihenfolge die Seite des fehlgeschlagenen Laufs ihre Antworten, Timer und Eingaben wahrgenommen hat, zum Beispiel „Failed run's page saw: answer /settings › timer › answer /user › click", sodass eine Wiedergabe, die diese Reihenfolge beibehalten hat und daher in jeder Zeile übereinstimmt, sie trotzdem benennt.

Eine Wiedergabe ohne aufgezeichnete Reihenfolge beantwortet jeden aufgezeichneten Request, sobald die Seite ihn anfragt, sodass die von ihr beantworteten Requests weder eine Markierung noch einen Rang tragen; ihre Live-Requests werden weiterhin verglichen.

### Ob eine Wiedergabe der Aufzeichnung gefolgt ist {#whether-a-replay-followed-the-recording}

Jede Wiedergabe prüft sich selbst gegen die Aufzeichnung, und die Auswertung von Compare unter **Latest run** beginnt mit dem Ergebnis. Es gibt keinen separaten Modus zur Auswahl.

- „Replay followed the recording: 4 recorded events released in order, the page matched at every check" bedeutet, dass die Wiedergabe dem aufgezeichneten Lauf entsprach, sodass ihr Bestehen oder Fehlschlagen die Baseline widerspiegelt.
- „Replay left the recording: ..." nennt die erste Stelle, an der sie das nicht tat, und liefert dann keine Auswertung, da dieses Bestehen oder Fehlschlagen nicht der Baseline entspricht. Solche Stellen sind etwa Requests, die die Wiedergabe nicht abfangen konnte (kein WebDriver BiDi), ein aufgezeichnetes Ereignis, das sie nicht freigeben konnte, ein aufgezeichneter Befehl, vor dem der Test endete, ein Aufruf an eine aufgezeichnete URL, der den Server erreichte (die Aufzeichnung hat keine Antwort dafür oder der Browser hat die aufgezeichnete abgelehnt), oder eine Seite, die anders aussieht als die aufgezeichnete.
- Eine Wiedergabe ohne aufgezeichnete Reihenfolge gibt an, wie viele aufgezeichnete Antworten sie bedient hat.

WebdriverIO, Selenium (JavaScript) und Nightwatch vergleichen die Seite mit der Aufzeichnung, wenn der Lauf seine Reihenfolge aufgezeichnet hat. Der Python-Adapter meldet die Ereignisse und Aufrufe, ohne den Seitenvergleich.

### Requests, die die Aufzeichnung nicht enthält {#requests-the-recording-does-not-have}

Ein `fetch` oder `XMLHttpRequest`, den die Aufzeichnung nicht enthält, erreicht während einer Wiedergabe nie den Server. Die Seite lehnt einen Request, dessen Methode und Pfad der aufbewahrte Lauf nie angefragt hat, ab, bevor er sie verlässt – so wie es ein Netzwerkfehler tun würde –, und ein Aufruf, der über die von der Aufzeichnung an eine URL gemachten Aufrufe hinausgeht, wird beim Abfangen fehlgeschlagen. Ein Request, dessen URL sich bei jedem Lauf ändert, etwa durch einen Cache-Busting- oder Session-Query-Parameter, wird trotzdem zugeordnet: Wenn seine exakte URL nicht passt, erhält er den nächsten aufgezeichneten Aufruf mit derselben Methode und demselben Pfad.

Ein Aufruf, auf den der aufgezeichnete Lauf nie eine Antwort erhalten hat, etwa ein Long-Poll, der bei seinem Ende noch offen war, bleibt in der Wiedergabe offen, bis der Lauf endet; dann wird er fehlgeschlagen, sodass keiner den Lauf überdauert. Die Wiedergabe zählt ihn weder als bedient noch als den Server erreichend. Eine aufgezeichnete Antwort ohne Inhalt (ein 204-Beacon) wird aus der Aufzeichnung bedient.

Eine Wiedergabe, die Requests blockiert hat, ist der Aufzeichnung dennoch gefolgt, und die Auswertung von Compare ergänzt, was blockiert wurde, zum Beispiel „1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)". Seitenladevorgänge, Skripte, Stylesheets, Fonts und Bilder erreichen weiterhin den Server, und nur der Top-Frame wird abgesichert.