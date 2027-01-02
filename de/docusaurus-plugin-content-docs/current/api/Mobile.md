---
id: mobile
title: Mobile-Befehle
---

# Einführung in benutzerdefinierte und erweiterte Mobile-Befehle in WebdriverIO

Das Testen von mobilen Apps und mobilen Webanwendungen bringt eigene Herausforderungen mit sich, insbesondere beim Umgang mit plattformspezifischen Unterschieden zwischen Android und iOS. Obwohl Appium die Flexibilität bietet, diese Unterschiede zu handhaben, müssen Sie sich oft tief in komplexe, plattformabhängige Dokumentationen ([Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)) und Befehle einarbeiten. Dies kann das Schreiben von Testskripten zeitaufwändiger, fehleranfälliger und schwieriger zu warten machen.

Um den Prozess zu vereinfachen, führt WebdriverIO **benutzerdefinierte und erweiterte Mobile-Befehle** ein, die speziell auf das Testen von mobilen Web- und nativen Apps zugeschnitten sind. Diese Befehle abstrahieren die Komplexität der zugrunde liegenden Appium-APIs und ermöglichen es Ihnen, prägnante, intuitive und plattformunabhängige Testskripte zu schreiben. Mit dem Fokus auf Benutzerfreundlichkeit möchten wir den zusätzlichen Aufwand bei der Entwicklung von Appium-Skripten reduzieren und Sie in die Lage versetzen, mobile Apps mühelos zu automatisieren.

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## Warum benutzerdefinierte Mobile-Befehle? {#why-custom-mobile-commands}

### 1. **Vereinfachung komplexer APIs** {#1-simplifying-complex-apis}
Einige Appium-Befehle, wie Gesten oder Elementinteraktionen, erfordern eine ausführliche und komplizierte Syntax. Um beispielsweise eine lange Drückaktion mit der nativen Appium-API auszuführen, muss eine `action`-Kette manuell aufgebaut werden:

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

Mit den benutzerdefinierten Befehlen von WebdriverIO kann dieselbe Aktion mit einer einzigen, ausdrucksstarken Codezeile ausgeführt werden:

```ts
await $('~Contacts').longPress();
```

Dies reduziert Boilerplate-Code drastisch und macht Ihre Skripte übersichtlicher und leichter verständlich.

### 2. **Plattformübergreifende Abstraktion** {#2-cross-platform-abstraction}
Mobile Apps erfordern oft eine plattformspezifische Behandlung. Zum Beispiel unterscheidet sich das Scrollen in nativen Apps erheblich zwischen [Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture) und [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll). WebdriverIO schließt diese Lücke, indem es einheitliche Befehle wie `scrollIntoView()` bereitstellt, die plattformübergreifend nahtlos funktionieren, unabhängig von der zugrunde liegenden Implementierung.

```ts
await $('~element').scrollIntoView();
```

Diese Abstraktion stellt sicher, dass Ihre Tests portabel sind und keine ständigen Verzweigungen oder bedingte Logik benötigen, um Unterschiede zwischen Betriebssystemen zu berücksichtigen.

### 3. **Höhere Produktivität** {#3-increased-productivity}
Indem sie die Notwendigkeit reduzieren, Low-Level-Appium-Befehle zu verstehen und zu implementieren, ermöglichen die Mobile-Befehle von WebdriverIO, sich auf das Testen der Funktionalität Ihrer App zu konzentrieren, anstatt mit plattformspezifischen Feinheiten zu kämpfen. Dies ist besonders vorteilhaft für Teams mit begrenzter Erfahrung in der mobilen Automatisierung oder für diejenigen, die ihren Entwicklungszyklus beschleunigen möchten.

### 4. **Konsistenz und Wartbarkeit** {#4-consistency-and-maintainability}
Benutzerdefinierte Befehle bringen Einheitlichkeit in Ihre Testskripte. Anstatt unterschiedliche Implementierungen für ähnliche Aktionen zu haben, kann sich Ihr Team auf standardisierte, wiederverwendbare Befehle verlassen. Dies macht die Codebasis nicht nur wartbarer, sondern senkt auch die Einstiegshürde für neue Teammitglieder.

## Warum bestimmte Mobile-Befehle erweitern? {#why-enhance-certain-mobile-commands}

### 1. Mehr Flexibilität {#1-adding-flexibility}
Bestimmte Mobile-Befehle wurden erweitert, um zusätzliche Optionen und Parameter bereitzustellen, die in den Standard-Appium-APIs nicht verfügbar sind. Zum Beispiel fügt WebdriverIO Wiederholungslogik, Timeouts und die Möglichkeit hinzu, Webviews nach bestimmten Kriterien zu filtern, was mehr Kontrolle über komplexe Szenarien ermöglicht.

```ts
// Beispiel: Anpassen von Wiederholungsintervallen und Timeouts für die Webview-Erkennung
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // Wiederholung jede Sekunde
  androidWebviewConnectTimeout: 10000,    // Timeout nach 10 Sekunden
});
```

Diese Optionen helfen dabei, Automatisierungsskripte ohne zusätzlichen Boilerplate-Code an dynamisches App-Verhalten anzupassen.

### 2. Verbesserte Benutzerfreundlichkeit {#2-improving-usability}
Erweiterte Befehle abstrahieren Komplexitäten und wiederkehrende Muster, die in den nativen APIs zu finden sind. Sie ermöglichen es Ihnen, mehr Aktionen mit weniger Codezeilen auszuführen, was die Lernkurve für neue Benutzer verkürzt und Skripte leichter lesbar und wartbar macht.

```ts
// Beispiel: Erweiterter Befehl zum Wechseln des Kontexts anhand des Titels
await driver.switchContext({
  title: 'My Webview Title',
});
```

Im Vergleich zu den Standard-Appium-Methoden entfallen bei erweiterten Befehlen zusätzliche Schritte wie das manuelle Abrufen verfügbarer Kontexte und deren Filterung.

### 3. Standardisiertes Verhalten {#3-standardizing-behavior}
WebdriverIO stellt sicher, dass sich erweiterte Befehle plattformübergreifend wie auf Android und iOS konsistent verhalten. Diese plattformübergreifende Abstraktion minimiert die Notwendigkeit für bedingte Verzweigungslogik basierend auf dem Betriebssystem, was zu wartbareren Testskripten führt.

```ts
// Beispiel: Einheitlicher Scroll-Befehl für beide Plattformen
await $('~element').scrollIntoView();
```

Diese Standardisierung vereinfacht Codebasen, insbesondere für Teams, die Tests auf mehreren Plattformen automatisieren.

### 4. Höhere Zuverlässigkeit {#4-increasing-reliability}
Durch die Integration von Wiederholungsmechanismen, intelligenten Standardwerten und detaillierten Fehlermeldungen verringern erweiterte Befehle die Wahrscheinlichkeit von instabilen Tests. Diese Verbesserungen stellen sicher, dass Ihre Tests widerstandsfähig gegenüber Problemen wie Verzögerungen bei der Webview-Initialisierung oder vorübergehenden App-Zuständen sind.

```ts
// Beispiel: Erweitertes Webview-Wechseln mit robuster Abgleichslogik
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

Dies macht die Testausführung vorhersehbarer und weniger anfällig für Fehler, die durch Umgebungsfaktoren verursacht werden.

### 5. Verbesserte Debugging-Möglichkeiten {#5-enhancing-debugging-capabilities}
Erweiterte Befehle liefern oft umfangreichere Metadaten, was das Debugging komplexer Szenarien, insbesondere bei hybriden Apps, erleichtert. Befehle wie getContext und getContexts können beispielsweise detaillierte Informationen über Webviews zurückgeben, einschließlich Titel, URL und Sichtbarkeitsstatus.

```ts
// Beispiel: Abrufen detaillierter Metadaten zum Debuggen
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

Diese Metadaten helfen dabei, Probleme schneller zu identifizieren und zu beheben, und verbessern so das gesamte Debugging-Erlebnis.


Durch die Erweiterung von Mobile-Befehlen macht WebdriverIO die Automatisierung nicht nur einfacher, sondern folgt auch seiner Mission, Entwicklern leistungsstarke, zuverlässige und intuitiv bedienbare Werkzeuge zur Verfügung zu stellen.

## Hybride Apps {#hybrid-apps}

Hybride Apps kombinieren Webinhalte mit nativer Funktionalität und erfordern bei der Automatisierung eine spezielle Behandlung. Diese Apps verwenden Webviews, um Webinhalte innerhalb einer nativen Anwendung darzustellen. WebdriverIO bietet erweiterte Methoden, um effektiv mit hybriden Apps zu arbeiten.

### Webviews verstehen {#understanding-webviews}
Eine Webview ist eine browserähnliche Komponente, die in eine native App eingebettet ist:

- **Android:** Webviews basieren auf Chrome/System Webview und können mehrere Seiten enthalten (ähnlich wie Browser-Tabs). Diese Webviews benötigen ChromeDriver, um Interaktionen zu automatisieren. Appium kann die erforderliche ChromeDriver-Version anhand der Version der auf dem Gerät installierten System WebView oder von Chrome automatisch ermitteln und sie automatisch herunterladen, falls sie noch nicht verfügbar ist. Dieser Ansatz gewährleistet nahtlose Kompatibilität und minimiert die manuelle Einrichtung. Lesen Sie die [Appium UIAutomator2-Dokumentation](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery), um zu erfahren, wie Appium automatisch die richtige ChromeDriver-Version herunterlädt.
- **iOS:** Webviews werden von Safari (WebKit) betrieben und durch generische IDs wie `WEBVIEW_{id}` identifiziert.

### Herausforderungen bei hybriden Apps {#challenges-with-hybrid-apps}
1. Identifizieren der richtigen Webview unter mehreren Optionen.
2. Abrufen zusätzlicher Metadaten wie Titel, URL oder Paketname für einen besseren Kontext.
3. Umgang mit plattformspezifischen Unterschieden zwischen Android und iOS.
4. Zuverlässiges Wechseln in den richtigen Kontext einer hybriden App.

### Wichtige Befehle für hybride Apps {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
Ruft den aktuellen Kontext der Sitzung ab. Standardmäßig verhält sich der Befehl wie die getContext-Methode von Appium, kann aber detaillierte Kontextinformationen liefern, wenn `returnDetailedContext` aktiviert ist. Weitere Informationen finden Sie unter [`getContext`](/docs/api/mobile/getContext)

#### 2. `getContexts` {#2-getcontexts}
Gibt eine detaillierte Liste der verfügbaren Kontexte zurück und verbessert damit die contexts-Methode von Appium. Dies erleichtert die Identifizierung der richtigen Webview für die Interaktion, ohne zusätzliche Befehle aufrufen zu müssen, um Titel, URL oder aktive `bundleId|packageName` zu ermitteln. Weitere Informationen finden Sie unter [`getContexts`](/docs/api/mobile/getContexts)

#### 3. `switchContext` {#3-switchcontext}
Wechselt zu einer bestimmten Webview anhand von Name, Titel oder URL. Bietet zusätzliche Flexibilität, wie zum Beispiel die Verwendung regulärer Ausdrücke für den Abgleich. Weitere Informationen finden Sie unter [`switchContext`](/docs/api/mobile/switchContext)

### Wichtige Funktionen für hybride Apps {#key-features-for-hybrid-apps}
1. Detaillierte Metadaten: Abrufen umfassender Details für das Debugging und zuverlässiges Wechseln des Kontexts.
2. Plattformübergreifende Konsistenz: Einheitliches Verhalten für Android und iOS, wobei plattformspezifische Eigenheiten nahtlos behandelt werden.
3. Benutzerdefinierte Wiederholungslogik (Android): Anpassen von Wiederholungsintervallen und Timeouts für die Webview-Erkennung.


:::info Hinweise und Einschränkungen
- Android liefert zusätzliche Metadaten wie `packageName` und `webviewPageId`, während sich iOS auf `bundleId` konzentriert.
- Die Wiederholungslogik ist für Android anpassbar, aber nicht auf iOS anwendbar.
- Es gibt mehrere Fälle, in denen iOS die Webview nicht finden kann. Appium bietet verschiedene zusätzliche Capabilities für den `appium-xcuitest-driver`, um die Webview zu finden. Wenn Sie glauben, dass die Webview nicht gefunden wird, können Sie versuchen, eine der folgenden Capabilities zu setzen:
    - `appium:includeSafariInWebviews`: Fügt Safari-Webkontexte zur Liste der Kontexte hinzu, die während eines Native/Webview-App-Tests verfügbar sind. Dies ist nützlich, wenn der Test Safari öffnet und mit ihm interagieren muss. Standardwert ist `false`.
    - `appium:webviewConnectRetries`: Die maximale Anzahl an Wiederholungen, bevor die Erkennung von Webview-Seiten aufgegeben wird. Die Verzögerung zwischen den Wiederholungen beträgt 500 ms, Standardwert sind `10` Wiederholungen.
    - `appium:webviewConnectTimeout`: Die maximale Zeit in Millisekunden, die auf die Erkennung einer Webview-Seite gewartet wird. Standardwert ist `5000` ms.

Für fortgeschrittene Beispiele und Details siehe die WebdriverIO Mobile API-Dokumentation.
:::


---

Unser wachsender Satz an Befehlen spiegelt unser Engagement wider, mobile Automatisierung zugänglich und elegant zu gestalten. Ob Sie komplizierte Gesten ausführen oder mit nativen App-Elementen arbeiten – diese Befehle entsprechen der Philosophie von WebdriverIO, ein nahtloses Automatisierungserlebnis zu schaffen. Und wir hören hier nicht auf – wenn Sie sich eine bestimmte Funktion wünschen, freuen wir uns über Ihr Feedback. Reichen Sie Ihre Wünsche gerne über [diesen Link](https://github.com/webdriverio/webdriverio/issues/new/choose) ein.