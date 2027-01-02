---
id: screencast
title: Sessionsinspelning
description: "Spela in webbläsarsessioner som .webm-videor med DevTools screencast, konfigurera inspelningsalternativ och hitta utdatafilerna."
---

Spelar in webbläsarsessioner som `.webm`-videor. Videorna visas i DevTools-gränssnittet tillsammans med snapshot- och DOM-mutationsvyerna.

Tillgängligt i alla tre adaptrarna - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** och **[Nightwatch.js](/docs/devtools/nightwatch#screencast)**. Inspelningsläget skiljer sig åt mellan ramverken (CDP push där det är möjligt, annars polling - se [Webbläsarstöd](#browser-support) nedan).

## Demo {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## Installation {#setup}

Screencast-kodning kräver binärfilen **ffmpeg** i `PATH`. Wrappern `fluent-ffmpeg` installeras tillsammans med adaptern, så det finns inget mer att lägga till:

```sh
# Install ffmpeg - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

Utan ffmpeg körs inspelaren ändå, men kodningssteget loggar en varning och ingen fil skrivs.

## Konfiguration {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## Alternativ {#options}

| Alternativ | Typ | Standard | Beskrivning |
|---|---|---|---|
| `enabled` | `boolean` | `false` | Aktivera sessionsinspelning |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Bildformat för bildrutor. **Endast Chrome/Chromium** - styr formatet som Chrome skickar via CDP. Ignoreras i polling-läge (Firefox, Safari) där skärmdumpar alltid är PNG. Påverkar inte videocontainern för utdata, som alltid är `.webm` |
| `quality` | `number` | `70` | JPEG-komprimeringskvalitet 0-100. Gäller endast i Chrome/Chromium CDP-läge med `captureFormat: 'jpeg'` |
| `maxWidth` | `number` | `1280` | Maximal bildrutebredd i pixlar. **Endast Chrome/Chromium** - Chrome skalar bildrutor innan de skickas via CDP. Ignoreras i polling-läge |
| `maxHeight` | `number` | `720` | Maximal bildrutehöjd i pixlar. **Endast Chrome/Chromium** - samma som ovan |
| `pollIntervalMs` | `number` | `200` | Intervall för skärmdumpar i millisekunder för webbläsare som inte är Chrome (polling-läge). Lägre = jämnare video men fler WebDriver-anrop under testkörningen |
| `maxBufferFrames` | `number` | `2000` | Tak för antalet bildrutor som hålls i minnet. När taket överskrids glesas bufferten ut på plats, med den första och sista bildrutan bevarade |

## Webbläsarstöd {#browser-support}

Inspelning fungerar i alla större webbläsare med automatiskt val av läge:

| Webbläsare | Läge | Anmärkningar |
|---|---|---|
| Chrome / Chromium / Edge | **CDP push** | Chrome skickar bildrutor via DevTools Protocol. Effektivt - ingen påverkan på tidsåtgången för testkommandon |
| Firefox / Safari / övriga | **BiDi polling** | Faller tillbaka på att anropa `browser.takeScreenshot()` med `pollIntervalMs`-intervall. Fungerar överallt där WebDriver-skärmdumpar stöds; ger en liten extra belastning som är proportionell mot intervallet |

Ingen konfigurationsändring behövs för att byta läge - tjänsten identifierar webbläsarens kapabiliteter automatiskt och loggar vilket läge som är aktivt.

## Beteende {#behaviour}

- Inspelningen startar när webbläsarsessionen öppnas och stoppas när den stängs.
- Inledande tomma bildrutor (som fångats före den första URL-navigeringen) trimmas automatiskt bort så att videorna börjar vid den första meningsfulla sidåtgärden.
- Om `browser.reloadSession()` anropas mitt under körningen slutför tjänsten den aktuella inspelningen och startar en ny för den nya sessionen. Varje session ger sin egen `.webm`-fil.
- När det finns flera inspelningar visar DevTools-gränssnittet en rullgardinsmeny **Recording N** för att växla mellan dem.

### Var utdatafilerna hamnar {#where-output-files-land}

Varje adapter skriver till en `test-results/`-mapp; baskatalogen den ligger i skiljer sig åt, eftersom adaptrarna delar en och samma resolver men matar den med olika indata:

| Adapter | Plats för utdata |
|---|---|
| **WebdriverIO** | `<outputDir>/test-results/` om `outputDir` är uttryckligen angiven i `wdio.conf.ts`, annars `<rootDir>/test-results/` (`rootDir` är katalogen som innehåller konfigurationen). Undvik att ange `outputDir` enbart för att styra videosökvägar - WDIO omdirigerar även worker-loggar dit. |
| **Selenium** | `test-results/` i katalogen för testfilen som just kördes, med `process.cwd()` som reserv. |
| **Nightwatch** | `test-results/` i testfilens katalog, med katalogen som innehåller `nightwatch.conf.*` som reserv, och därefter `process.cwd()`. |

Kataloger under `node_modules/` hoppas över för Selenium/Nightwatch så att symlänkade arbetsytor inte lägger videor i en beroendemapp, och en katalog som inte är skrivbar gör att nästa kandidat används i stället.

## Utdatafiler {#output-files}

Live-läget strömmar insamlad data till instrumentpanelen via WebSocket och skriver **ingen trace-fil till disk** — för en portabel artefakt, använd [trace-läge](/docs/devtools/wdio/trace-mode) (`trace.zip`). Den enda fil som live-läget skriver är screencast-videon, och endast när `screencast.enabled: true`. Filnamnen är adapterspecifika (ramverkets namn ingår i prefixet):

| Adapter | Screencast-video |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |