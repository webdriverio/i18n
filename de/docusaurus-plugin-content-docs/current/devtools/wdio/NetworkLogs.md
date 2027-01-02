---
id: network-logs
title: Netzwerkprotokolle
description: "Untersuchen Sie jede HTTP-Anfrage und -Antwort, die DevTools während eines Tests erfasst, um API-Aufrufe, Payloads und langsame Anfragen zu debuggen."
---

Überwachen und untersuchen Sie sämtliche Netzwerkaktivitäten während Ihrer Tests. DevTools erfasst jede HTTP-Anfrage und -Antwort und verschafft Ihnen so vollständigen Einblick in API-Aufrufe, das Laden von Ressourcen und das Netzwerk-Timing – genau wie die DevTools des Browsers.

**Was erfasst wird:**
- **Anfragedetails** – URL, Methode, Header, Query-Parameter, Request-Body
- **Antwortdaten** – Statuscode, Response-Header, Response-Body, Timing
- **Ressourcentypen** – XHR/Fetch-Anfragen, Skripte, Stylesheets, Bilder und mehr
- **Performance-Metriken** – Anfrage-Timing, Dauer und Netzwerk-Wasserfall

Dies ist von unschätzbarem Wert, um API-Probleme zu debuggen, langsame Anfragen zu identifizieren, Daten-Payloads zu validieren und das Netzwerkverhalten Ihrer Anwendung während der Tests zu verstehen.

## Noch ausstehende Anfragen {#requests-still-waiting}

Eine Anfrage wird aufgelistet, sobald der Browser sie sendet, und ihre Zeile wird vervollständigt, wenn die Antwort eintrifft. Eine Anfrage, die beim Ende des Tests noch aussteht, etwa eine langsame API, bei der der Test in ein Timeout gelaufen ist, bleibt ohne Status in der Liste – im Dashboard und in einem erneut geöffneten Trace –, sodass der Trace zeigt, dass sie gesendet wurde. Eine Anfrage, die der Browser aufgegeben hat, wird als fehlgeschlagen mit ihrem Fehler aufgeführt, den eine noch ausstehende Anfrage nie hat.

Bei Nightwatch ohne dessen `bidi`-Option listet das Chrome-Performance-Log eine Anfrage auf, sobald ein Auslesen des Logs ihren Start zeigt, und vervollständigt ihre Zeile bei dem Auslesen, das ihr Ende zeigt. Wo nur das seiteneigene Resource Timing den Tab füllt (siehe unten), erscheint eine Anfrage erst, wenn sie abgeschlossen ist.

## Mit WebDriver BiDi {#with-webdriver-bidi}

Chrome- und Firefox-Sessions melden jede Anfrage über WebDriver BiDi, mit dem Timing, dem Status und den Headern des Treibers. BiDi meldet keine Bodies, daher wird ein `fetch`- / `XMLHttpRequest`-Aufruf, den die Seite tätigt, zusätzlich durch den Patch des injizierten Collectors aufgezeichnet, und seine BiDi-Zeile enthält die Request- und Response-Bodies, die dieser Patch ausgelesen hat. Die Anfrage wird trotzdem nur einmal aufgelistet, bei jedem Adapter. Ein weitergeleiteter Aufruf ist für die Seite eine Anfrage, aber eine Zeile pro Hop: Sein Request-Body steht in der Zeile, als die er gesendet wurde (und in der nächsten, wenn die Weiterleitung ihn erneut sendet: bei einem 307 oder 308, oder bei einem 301 oder 302 für alles außer einem `POST`), und sein Response-Body in der Zeile der Seite, auf der er gelandet ist.

Die Zeile eines Seitenaufrufs oder eines Formularversands enthält außerdem das HTML, mit dem geantwortet wurde. Die Events von BiDi enthalten nie einen Body, daher registriert jeder Adapter beim Anhängen einen WebDriver-BiDi-Data-Collector (WebdriverIO erneut nach `reloadSession`) und liest die Antwort jeder Seite aus dem Browser aus, bis zu 10 MiB pro Seite. Es werden nur HTML-Seiten ausgelesen, die als UTF-8 ausgeliefert werden; eine Weiterleitung, der der Browser gefolgt ist, ein direkt geöffnetes PDF, Skripte, Stylesheets und Bilder werden ohne ihren Inhalt aufgelistet. Ein Browser oder Client ohne Data-Collectors (WebdriverIO vor Version 10) listet Seitenaufrufe wie bisher auf.

## Ohne WebDriver BiDi {#without-webdriver-bidi}

Safari und jede Session, die Appium bedient (Safari auf iOS, Chrome auf Android), stellen kein WebDriver BiDi bereit, daher wird der Network-Tab dort von der Seite selbst befüllt, über denselben injizierten Collector, der das DOM aufzeichnet. Er nutzt zwei seiteneigene Quellen:

- **`fetch` / `XMLHttpRequest`-Patch**: Jeder Aufruf, den die Seite tätigt, enthält Methode, Header, Status und Body.
- **Resource-Timing-Puffer**: Jeder Ladevorgang des Browsers (das Dokument, Skripte, Styles, Bilder, Schriftarten) mit seinen Timing-Phasen und seiner Größe, unter Chromium zusätzlich mit Status. Der Puffer wird ausgelesen, wenn sich der Collector installiert, sodass auch Ladevorgänge enthalten sind, die vor seiner Existenz stattfanden.

Resource Timing kann keine Header oder Bodies sehen, und unter Safari meldet es keinen Status. Jede solche Zeile weist in ihrer Detailkarte darauf hin, eine Zeile ohne Status wird als unbekannt eingefärbt statt als fehlgeschlagen oder noch laufend, und die Methodenspalte zeigt einen Strich, wo der Browser keine Methode nennt. In einem Trace enthält der `trace.network`-Eintrag der Zeile `_source: "resource-timing"` und den erfassten `_resourceType`, sodass ein erneut geöffneter Trace dieselbe Zeile darstellt. Eine Anfrage, die beide Quellen gesehen haben, wird nur einmal aufgelistet.

Wenn BiDi die Session bedient, also ein Netzwerk-Event geliefert und nicht bloß ein Abonnement akzeptiert hat, werden die Resource-Timing-Zeilen verworfen, damit jede Anfrage nur einmal aufgelistet wird. Bei Nightwatch ergänzt das Chrome-Performance-Log diese Zeilen direkt um die Header und den Status, die es hat.

Eine native App-Session hat kein Dokument, daher greift keine der beiden Quellen. Ihr Netzwerk kann stattdessen über das appium-interceptor-Plugin ausgelesen werden, wenn die Session auf einem Appium-3-Server `appium:intercept: true` setzt; siehe [Native app network](/docs/devtools/mobile#native-app-network).

## Demo {#demo}

### 🌐 Netzwerkprotokolle {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)