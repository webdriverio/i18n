---
id: mobile
title: Mobilkommandon
description: Introduktion till anpassade och förbättrade mobilkommandon i WebdriverIO som förenklar testning av mobilappar och mobila webbapplikationer på Android och iOS.
---

# Introduktion till anpassade och förbättrade mobilkommandon i WebdriverIO

Att testa mobilappar och mobila webbapplikationer medför egna utmaningar, särskilt när man hanterar plattformsspecifika skillnader mellan Android och iOS. Även om Appium ger flexibiliteten att hantera dessa skillnader kräver det ofta att du fördjupar dig i komplex, plattformsberoende dokumentation ([Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)) och kommandon. Detta kan göra det mer tidskrävande, felbenäget och svårt att underhålla testskript.

För att förenkla processen introducerar WebdriverIO **anpassade och förbättrade mobilkommandon** som är skräddarsydda specifikt för testning av mobilwebb och native-appar. Dessa kommandon abstraherar bort komplexiteten i de underliggande Appium-API:erna, vilket gör det möjligt för dig att skriva koncisa, intuitiva och plattformsoberoende testskript. Genom att fokusera på användarvänlighet strävar vi efter att minska den extra belastningen vid utveckling av Appium-skript och ge dig möjlighet att automatisera mobilappar utan ansträngning.

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## Varför anpassade mobilkommandon? {#why-custom-mobile-commands}

### 1. **Förenkling av komplexa API:er** {#1-simplifying-complex-apis}
Vissa Appium-kommandon, som gester eller elementinteraktioner, innebär utförlig och invecklad syntax. Till exempel kräver utförandet av en långtrycksåtgärd med det inbyggda Appium-API:et att man manuellt konstruerar en `action`-kedja:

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

Med WebdriverIO:s anpassade kommandon kan samma åtgärd utföras med en enda, uttrycksfull kodrad:

```ts
await $('~Contacts').longPress();
```

Detta minskar drastiskt mängden standardkod, vilket gör dina skript renare och lättare att förstå.

### 2. **Plattformsoberoende abstraktion** {#2-cross-platform-abstraction}
Mobilappar kräver ofta plattformsspecifik hantering. Till exempel skiljer sig scrollning i native-appar avsevärt mellan [Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture) och [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll). WebdriverIO överbryggar denna klyfta genom att tillhandahålla enhetliga kommandon som `scrollIntoView()` som fungerar sömlöst på alla plattformar, oavsett den underliggande implementeringen.

```ts
await $('~element').scrollIntoView();
```

Denna abstraktion säkerställer att dina tester är portabla och inte kräver ständig förgrening eller villkorslogik för att hantera skillnader mellan operativsystem.

### 3. **Ökad produktivitet** {#3-increased-productivity}
Genom att minska behovet av att förstå och implementera lågnivåkommandon i Appium gör WebdriverIO:s mobilkommandon det möjligt för dig att fokusera på att testa appens funktionalitet istället för att brottas med plattformsspecifika nyanser. Detta är särskilt fördelaktigt för team med begränsad erfarenhet av mobilautomation eller de som vill påskynda sin utvecklingscykel.

### 4. **Konsekvens och underhållbarhet** {#4-consistency-and-maintainability}
Anpassade kommandon ger enhetlighet till dina testskript. Istället för att ha varierande implementeringar för liknande åtgärder kan ditt team förlita sig på standardiserade, återanvändbara kommandon. Detta gör inte bara kodbasen mer underhållbar utan sänker också tröskeln för att introducera nya teammedlemmar.

## Varför förbättra vissa mobilkommandon? {#why-enhance-certain-mobile-commands}

### 1. Ökad flexibilitet {#1-adding-flexibility}
Vissa mobilkommandon har förbättrats för att erbjuda ytterligare alternativ och parametrar som inte finns tillgängliga i standard-API:erna för Appium. Till exempel lägger WebdriverIO till logik för omförsök, tidsgränser och möjligheten att filtrera webviews efter specifika kriterier, vilket ger mer kontroll över komplexa scenarier.

```ts
// Example: Customizing retry intervals and timeouts for webview detection
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // Retry every 1 second
  androidWebviewConnectTimeout: 10000,    // Timeout after 10 seconds
});
```

Dessa alternativ hjälper till att anpassa automationsskript till dynamiskt appbeteende utan ytterligare standardkod.

### 2. Förbättrad användbarhet {#2-improving-usability}
Förbättrade kommandon abstraherar bort komplexitet och repetitiva mönster som finns i de inbyggda API:erna. De låter dig utföra fler åtgärder med färre kodrader, vilket minskar inlärningskurvan för nya användare och gör skripten lättare att läsa och underhålla.

```ts
// Example: Enhanced command for switching context by title
await driver.switchContext({
  title: 'My Webview Title',
});
```

Jämfört med standardmetoderna i Appium eliminerar förbättrade kommandon behovet av ytterligare steg som att manuellt hämta tillgängliga kontexter och filtrera bland dem.

### 3. Standardiserat beteende {#3-standardizing-behavior}
WebdriverIO säkerställer att förbättrade kommandon beter sig konsekvent på plattformar som Android och iOS. Denna plattformsoberoende abstraktion minimerar behovet av villkorlig förgreningslogik baserad på operativsystemet, vilket leder till mer underhållbara testskript.

```ts
// Example: Unified scroll command for both platforms
await $('~element').scrollIntoView();
```

Denna standardisering förenklar kodbaser, särskilt för team som automatiserar tester på flera plattformar.

### 4. Ökad tillförlitlighet {#4-increasing-reliability}
Genom att införliva mekanismer för omförsök, smarta standardvärden och detaljerade felmeddelanden minskar förbättrade kommandon risken för instabila tester. Dessa förbättringar säkerställer att dina tester är motståndskraftiga mot problem som fördröjningar vid initiering av webviews eller tillfälliga apptillstånd.

```ts
// Example: Enhanced webview switching with robust matching logic
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

Detta gör testkörningen mer förutsägbar och mindre benägen för fel orsakade av miljöfaktorer.

### 5. Förbättrade felsökningsmöjligheter {#5-enhancing-debugging-capabilities}
Förbättrade kommandon returnerar ofta rikare metadata, vilket underlättar felsökning av komplexa scenarier, särskilt i hybridappar. Till exempel kan kommandon som getContext och getContexts returnera detaljerad information om webviews, inklusive titel, url och synlighetsstatus.

```ts
// Example: Retrieving detailed metadata for debugging
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

Denna metadata hjälper till att identifiera och lösa problem snabbare, vilket förbättrar den övergripande felsökningsupplevelsen.


Genom att förbättra mobilkommandon gör WebdriverIO inte bara automation enklare utan ligger också i linje med sitt uppdrag att ge utvecklare verktyg som är kraftfulla, tillförlitliga och intuitiva att använda.

## Hybridappar {#hybrid-apps}

Hybridappar kombinerar webbinnehåll med native-funktionalitet och kräver specialiserad hantering vid automation. Dessa appar använder webviews för att rendera webbinnehåll i en native-applikation. WebdriverIO tillhandahåller förbättrade metoder för att arbeta effektivt med hybridappar.

### Förstå webviews {#understanding-webviews}
En webview är en webbläsarliknande komponent inbäddad i en native-app:

- **Android:** Webviews är baserade på Chrome/System Webview och kan innehålla flera sidor (liknande webbläsarflikar). Dessa webviews kräver ChromeDriver för att automatisera interaktioner. Appium kan automatiskt avgöra vilken ChromeDriver-version som krävs baserat på versionen av System WebView eller Chrome som är installerad på enheten och ladda ner den automatiskt om den inte redan finns tillgänglig. Detta tillvägagångssätt säkerställer sömlös kompatibilitet och minimerar manuell konfiguration. Se [Appium UIAutomator2-dokumentationen](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery) för att lära dig hur Appium automatiskt laddar ner rätt ChromeDriver-version.
- **iOS:** Webviews drivs av Safari (WebKit) och identifieras med generiska ID:n som `WEBVIEW_{id}`.

### Utmaningar med hybridappar {#challenges-with-hybrid-apps}
1. Att identifiera rätt webview bland flera alternativ.
2. Att hämta ytterligare metadata som titel, URL eller paketnamn för bättre kontext.
3. Att hantera plattformsspecifika skillnader mellan Android och iOS.
4. Att på ett tillförlitligt sätt byta till rätt kontext i en hybridapp.

### Viktiga kommandon för hybridappar {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
Hämtar sessionens aktuella kontext. Som standard beter det sig som Appiums getContext-metod men kan tillhandahålla detaljerad kontextinformation när `returnDetailedContext` är aktiverat. För mer information, se [`getContext`](/docs/api/mobile/getContext)

#### 2. `getContexts` {#2-getcontexts}
Returnerar en detaljerad lista över tillgängliga kontexter och förbättrar Appiums contexts-metod. Detta gör det enklare att identifiera rätt webview för interaktion utan att anropa extra kommandon för att fastställa titel, url eller aktivt `bundleId|packageName`. För mer information, se [`getContexts`](/docs/api/mobile/getContexts)

#### 3. `switchContext` {#3-switchcontext}
Byter till en specifik webview baserat på namn, titel eller url. Ger ytterligare flexibilitet, som att använda reguljära uttryck för matchning. För mer information, se [`switchContext`](/docs/api/mobile/switchContext)

### Viktiga funktioner för hybridappar {#key-features-for-hybrid-apps}
1. Detaljerad metadata: Hämta omfattande information för felsökning och tillförlitligt kontextbyte.
2. Plattformsoberoende konsekvens: Enhetligt beteende för Android och iOS som hanterar plattformsspecifika egenheter sömlöst.
3. Anpassad logik för omförsök (Android): Justera intervall för omförsök och tidsgränser för detektering av webviews.


:::info Anteckningar och begränsningar
- Android tillhandahåller ytterligare metadata, såsom `packageName` och `webviewPageId`, medan iOS fokuserar på `bundleId`.
- Logiken för omförsök kan anpassas för Android men är inte tillämplig för iOS.
- Det finns flera fall där iOS inte kan hitta webviewn. Appium tillhandahåller olika extra capabilities för `appium-xcuitest-driver` för att hitta webviewn. Om du tror att webviewn inte hittas kan du försöka ställa in en av följande capabilities:
    - `appium:includeSafariInWebviews`: Lägg till Safari-webbkontexter i listan över kontexter som är tillgängliga under ett test av en native-/webview-app. Detta är användbart om testet öppnar Safari och behöver kunna interagera med det. Standardvärdet är `false`.
    - `appium:webviewConnectRetries`: Det maximala antalet omförsök innan detekteringen av webview-sidor avbryts. Fördröjningen mellan varje omförsök är 500 ms, standard är `10` omförsök.
    - `appium:webviewConnectTimeout`: Den maximala tiden i millisekunder att vänta på att en webview-sida ska detekteras. Standard är `5000` ms.

För avancerade exempel och detaljer, se WebdriverIO:s dokumentation för Mobile API.
:::


---

Vår växande uppsättning kommandon speglar vårt engagemang för att göra mobilautomation tillgänglig och elegant. Oavsett om du utför invecklade gester eller arbetar med element i native-appar ligger dessa kommandon i linje med WebdriverIO:s filosofi om att skapa en sömlös automationsupplevelse. Och vi stannar inte här – om det finns en funktion du skulle vilja se välkomnar vi din feedback. Skicka gärna in dina önskemål via [denna länk](https://github.com/webdriverio/webdriverio/issues/new/choose).