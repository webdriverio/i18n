---
id: boilerplates
title: Boilerplate-projekt
description: "Utforska community-skapade boilerplate-projekt för WebdriverIO med Mocha, Jasmine, Cucumber, Electron och mobila uppsättningar för att snabbt komma igång med din egen testsvit."
---

Med tiden har vår community utvecklat flera projekt som du kan använda som inspiration för att sätta upp din egen testsvit.

# v9 Boilerplate-projekt

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Vår egen boilerplate för Cucumber-testsviter. Vi har skapat över 150 fördefinierade stegdefinitioner åt dig, så att du kan börja skriva feature-filer i ditt projekt direkt.

- Ramverk:
    - Cucumber
    - WebdriverIO
- Funktioner:
    - Över 150 fördefinierade steg som täcker nästan allt du behöver
    - Integrerar WebdriverIO:s multi-remote-funktionalitet
    - Egen demoapp

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Boilerplate-projekt för att köra WebdriverIO-tester med Jasmine med hjälp av Babel-funktioner och page objects-mönstret.

- Ramverk
    - WebdriverIO
    - Jasmine
- Funktioner
    - Page Object Pattern
    - Sauce Labs-integration

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
Boilerplate-projekt för att köra WebdriverIO-tester på en minimal Electron-applikation.

- Ramverk
    - WebdriverIO
    - Mocha
- Funktioner
    - Mockning av Electron API

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

Detta boilerplate-projekt innehåller WebdriverIO 9-mobiltester med Cucumber, TypeScript och Appium för Android- och iOS-plattformar, enligt Page Object Model-mönstret. Innehåller omfattande loggning, rapportering, mobila gester, navigering från app till webb samt CI/CD-integration.

- Ramverk:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- Funktioner:
    - Stöd för flera plattformar
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - Mobila gester
      - Scrolla
      - Svepa
      - Långt tryck
      - Dölja tangentbord
    - Navigering från app till webb
      - Kontextväxling
      - WebView-stöd
      - Webbläsarautomatisering (Chrome/Safari)
    - Nytt apptillstånd
      - Automatisk återställning av appen mellan scenarier
      - Konfigurerbart återställningsbeteende (noReset, fullReset)
    - Enhetskonfiguration
      - Centraliserad enhetshantering
      - Enkelt byte av plattform
    - Exempel på katalogstruktur för JavaScript / TypeScript. Nedan gäller JS-versionen, TS-versionen har samma struktur.

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Generera automatiskt WebdriverIO Page Object-klasser och Mocha-testspecifikationer från Gherkin .feature-filer — minskar manuellt arbete, förbättrar konsekvensen och snabbar upp QA-automatiseringen. Detta projekt producerar inte bara kod som är kompatibel med webdriver.io utan förbättrar även alla funktioner i webdriver.io. Vi har skapat två varianter, en för JavaScript-användare och en för TypeScript-användare. Men båda projekten fungerar på samma sätt.

***Hur fungerar det?***
- Processen följer en automatisering i två steg:
- Steg 1: Gherkin till stepMap (generera stepMap.json-filer)
  - Generera stepMap.json-filer:
    - Tolkar .feature-filer skrivna med Gherkin-syntax.
    - Extraherar scenarier och steg.
    - Producerar en strukturerad .stepMap.json-fil som innehåller:
      - action som ska utföras (t.ex. click, setText, assertVisible)
      - selectorName för logisk mappning
      - selector för DOM-elementet
      - note för värden eller assertion
- Steg 2: stepMap till kod (generera WebdriverIO-kod).
  Använder stepMap.json för att generera:
  - Generera en bas-klass page.js med delade metoder och browser.url()-uppsättning.
  - Generera WebdriverIO-kompatibla Page Object Model (POM)-klasser per feature i test/pageobjects/.
  - Generera Mocha-baserade testspecifikationer.
- Exempel på katalogstruktur för JavaScript / TypeScript. Nedan gäller JS-versionen, TS-versionen har samma struktur.
```
project-root/
├── features/                   # Gherkin .feature-filer (användarinmatning / källfil)
├── stepMaps/                   # Automatiskt genererade .stepMap.json-filer
├── test/
│   ├── pageobjects/            # Automatiskt genererade Page Object Model-klasser för WebdriverIO-tester
│   └── specs/                  # Automatiskt genererade Mocha-testspecifikationer
├── src/
│   ├── cli.js                  # Huvudsaklig CLI-logik
│   ├── generateStepsMap.js     # Generator från feature till stepMap
│   ├── generateTestsFromMap.js # Generator från stepMap till page/spec
│   ├── utils.js                # Hjälpmetoder
│   └── config.js               # Sökvägar, reservselektorer, alias
│   └── __tests__/              # Enhetstester (Vitest)
├── testgen.js                  # CLI-ingångspunkt
│── wdio.config.js              # WebdriverIO-konfiguration
├── package.json                # Skript och beroenden
├── selector-aliases.json       # Valfria användardefinierade selektorer som åsidosätter den primära selektorn
```
---
# v8 Boilerplate-projekt

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- Ramverk: WDIO-V8 med Cucumber (V8x).
- Funktioner:
    - Page Objects Model med klassbaserat tillvägagångssätt i ES6/ES7-stil och TypeScript-stöd
    - Exempel på multi-selektoralternativ för att hämta element med mer än en selektor åt gången
    - Exempel på körning i flera webbläsare och headless-webbläsare med Chrome och Firefox
    - Molntestintegration med BrowserStack, Sauce Labs, TestMu AI (tidigare LambdaTest)
    - Exempel på läsning/skrivning av data från MS-Excel för enkel hantering av testdata från externa datakällor
    - Databasstöd för valfri RDBMS (Oracle, MySql, TeraData, Vertica etc.), körning av valfria frågor / hämtning av resultatmängder etc. med exempel för E2E-testning
    - Flera rapporter (Spec, Xunit/Junit, Allure, JSON) och hosting av Allure- och Xunit/Junit-rapporter på webbserver.
    - Exempel med demoapp https://search.yahoo.com/  och http://the-internet.herokuapp.com.
    - BrowserStack-, Sauce Labs-, TestMu AI (tidigare LambdaTest)- och Appium-specifik `.config`-fil (för uppspelning på mobil enhet). För Appium-uppsättning med ett klick på lokal maskin för iOS och Android, se [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- Ramverk: WDIO-V8 med Mocha (V10x).
- Funktioner:
    -  Page Objects Model med klassbaserat tillvägagångssätt i ES6/ES7-stil och TypeScript-stöd
    -  Exempel med demoapp https://search.yahoo.com  och http://the-internet.herokuapp.com
    -  Exempel på körning i flera webbläsare och headless-webbläsare med Chrome och Firefox
    -  Molntestintegration med BrowserStack, Sauce Labs, TestMu AI (tidigare LambdaTest)
    -  Flera rapporter (Spec, Xunit/Junit, Allure, JSON) och hosting av Allure- och Xunit/Junit-rapporter på webbserver.
    -  Exempel på läsning/skrivning av data från MS-Excel för enkel hantering av testdata från externa datakällor
    -  Exempel på databasanslutning till valfri RDBMS (Oracle, MySql, TeraData, Vertica etc.), körning av valfria frågor / hämtning av resultatmängder etc. med exempel för E2E-testning
    -  BrowserStack-, Sauce Labs-, TestMu AI (tidigare LambdaTest)- och Appium-specifik `.config`-fil (för uppspelning på mobil enhet). För Appium-uppsättning med ett klick på lokal maskin för iOS och Android, se [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- Ramverk: WDIO-V8 med Jasmine (V4x).
- Funktioner:
    -  Page Objects Model med klassbaserat tillvägagångssätt i ES6/ES7-stil och TypeScript-stöd
    -  Exempel med demoapp https://search.yahoo.com  och http://the-internet.herokuapp.com
    -  Exempel på körning i flera webbläsare och headless-webbläsare med Chrome och Firefox
    -  Molntestintegration med BrowserStack, Sauce Labs, TestMu AI (tidigare LambdaTest)
    -  Flera rapporter (Spec, Xunit/Junit, Allure, JSON) och hosting av Allure- och Xunit/Junit-rapporter på webbserver.
    -  Exempel på läsning/skrivning av data från MS-Excel för enkel hantering av testdata från externa datakällor
    -  Exempel på databasanslutning till valfri RDBMS (Oracle, MySql, TeraData, Vertica etc.), körning av valfria frågor / hämtning av resultatmängder etc. med exempel för E2E-testning
    -  BrowserStack-, Sauce Labs-, TestMu AI (tidigare LambdaTest)- och Appium-specifik `.config`-fil (för uppspelning på mobil enhet). För Appium-uppsättning med ett klick på lokal maskin för iOS och Android, se [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

Detta boilerplate-projekt innehåller WebdriverIO 8-tester med cucumber och typescript, enligt page objects-mönstret.

- Ramverk:
    - WebdriverIO v8
    - Cucumber v8

- Funktioner:
    - Typescript v5
    - Page Object Pattern
    - Prettier
    - Stöd för flera webbläsare
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - Parallell körning i flera webbläsare
    - Appium
    - Molntestintegration med BrowserStack & Sauce Labs
    - Docker-tjänst
    - Tjänst för datadelning
    - Separata konfigurationsfiler för varje tjänst
    - Hantering av testdata & läsning per användartyp
    - Rapportering
      - Dot
      - Spec
      - Multiple cucumber html report med skärmdumpar vid fel
    - Gitlab-pipelines för Gitlab-repository
    - Github actions för Github-repository
    - Docker compose för att sätta upp docker hub
    - Tillgänglighetstestning med AXE
    - Visuell testning med Applitools
    - Loggningsmekanism


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- Ramverk
    - WebdriverIO (v8)
    - Cucumber (v8)

- Funktioner
    - Innehåller exempel på testscenario i cucumber
    - Integrerade cucumber html-rapporter med inbäddade videor vid fel
    - Integrerade TestMu AI (tidigare LambdaTest)- och CircleCI-tjänster
    - Integrerad visuell testning, tillgänglighetstestning och API-testning
    - Integrerad e-postfunktionalitet
    - Integrerad s3-bucket för lagring och hämtning av testrapporter

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) mallprojekt som hjälper dig att komma igång med acceptanstestning av dina webbapplikationer med de senaste versionerna av WebdriverIO, Mocha och Serenity/JS.

- Ramverk
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Serenity BDD-rapportering

- Funktioner
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Automatiska skärmdumpar vid testfel, inbäddade i rapporter
    - Uppsättning för Continuous Integration (CI) med [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Demo av Serenity BDD-rapporter](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) publicerade på GitHub Pages
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) mallprojekt som hjälper dig att komma igång med acceptanstestning av dina webbapplikationer med de senaste versionerna av WebdriverIO, Cucumber och Serenity/JS.

- Ramverk
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Serenity BDD-rapportering

- Funktioner
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Automatiska skärmdumpar vid testfel, inbäddade i rapporter
    - Uppsättning för Continuous Integration (CI) med [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Demo av Serenity BDD-rapporter](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) publicerade på GitHub Pages
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Boilerplate-projekt för att köra WebdriverIO-tester i Headspin Cloud (https://www.headspin.io/) med Cucumber-features och page objects-mönstret.
- Ramverk
    - WebdriverIO (v8)
    - Cucumber (v8)

- Funktioner
    - Molnintegration med [Headspin](https://www.headspin.io/)
    - Stöder Page Object Model
    - Innehåller exempelscenarier skrivna i deklarativ BDD-stil
    - Integrerade cucumber html-rapporter

# v7 Boilerplate-projekt
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

Boilerplate-projekt för att köra Appium-tester med WebdriverIO för:

- Native-appar för iOS/Android
- Hybridappar för iOS/Android
- Android Chrome- och iOS Safari-webbläsare

Denna boilerplate innehåller följande:

- Ramverk: Mocha
- Funktioner:
    - Konfigurationer för:
        - iOS- och Android-app
        - iOS- och Android-webbläsare
    - Hjälpfunktioner för:
        - WebView
        - Gester
        - Native-varningar
        - Pickers
     - Testexempel för:
        - WebView
        - Inloggning
        - Formulär
        - Svepning
        - Webbläsare

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
ATDD-webbtester med Mocha, WebdriverIO v6 med PageObject

- Ramverk
  - WebdriverIO (v7)
  - Mocha
- Funktioner
  - [Page Object](pageobjects) Model
  - Sauce Labs-integration med [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md)
  - Allure-rapport
  - Automatisk skärmdumpstagning för misslyckade tester
  - CircleCI-exempel
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Boilerplate-projekt för att köra E2E-tester med Mocha.

- Ramverk:
    - WebdriverIO (v7)
    - Mocha
- Funktioner:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [Visuella regressionstester](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   Page Object Pattern
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) och [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Exempel på Github Actions
    -   Allure-rapport (skärmdumpar vid fel)

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

Boilerplate-projekt för att köra **WebdriverIO v7**-tester för följande:

[WDIO 7-skript med TypeScript i Cucumber-ramverket](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[WDIO 7-skript med TypeScript i Mocha-ramverket](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Kör WDIO 7-skript i Docker](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[Nätverksloggar](https://github.com/17thSep/MonitorNetworkLogs/)

Boilerplate-projekt för att:

- Fånga nätverksloggar
- Fånga alla GET/POST-anrop eller ett specifikt REST API
- Verifiera request-parametrar
- Verifiera response-parametrar
- Spara alla svar i en separat fil

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

Boilerplate-projekt för att köra appium-tester för native-appar och mobila webbläsare med cucumber v7 och wdio v7 enligt page object-mönstret.

- Ramverk
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- Funktioner
    - Native Android- och iOS-appar
    - Android Chrome-webbläsare
    - iOS Safari-webbläsare
    - Page Object Model
    - Innehåller exempel på testscenarier i cucumber
    - Integrerad med multiple cucumber html-rapporter

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

Detta är ett mallprojekt som visar hur du kan köra webdriverio-tester för webbapplikationer med de senaste versionerna av WebdriverIO och Cucumber-ramverket. Projektet är tänkt att fungera som en grundavbildning som du kan använda för att förstå hur du kör WebdriverIO-tester i docker

Projektet innehåller:

- DockerFile
- cucumber-projekt

Läs mer på: [Medium-blogg](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

Detta är ett mallprojekt som visar hur du kan köra electronJS-tester med WebdriverIO. Projektet är tänkt att fungera som en grundavbildning som du kan använda för att förstå hur du kör WebdriverIO-tester för electronJS.

Projektet innehåller:

- Exempel på electronjs-app
- Exempel på cucumber-testskript

Läs mer på: [Medium-blogg](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

Detta är ett mallprojekt som visar hur du kan automatisera Windows-applikationer med winappdriver och WebdriverIO. Projektet är tänkt att fungera som en grundavbildning som du kan använda för att förstå hur du kör winappdriver- och WebdriverIO-tester.

Läs mer på: [Medium-blogg](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


Detta är ett mallprojekt som visar hur du kan använda webdriverios multi-remote-funktion med de senaste versionerna av WebdriverIO och Jasmine-ramverket. Projektet är tänkt att fungera som en grundavbildning som du kan använda för att förstå hur du kör WebdriverIO-tester i docker

Projektet använder:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

Mallprojekt för att köra appium-tester på riktiga Roku-enheter med mocha enligt page object-mönstret.

- Ramverk
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Allure-rapportering

- Funktioner
    - Page Object Model
    - Typescript
    - Skärmdump vid fel
    - Exempeltester med en exempel-Roku-kanal

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

PoC-projekt för E2E multi-remote Cucumber-tester samt datadrivna Mocha-tester

- Ramverk:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- Funktioner:
    - Cucumber-baserade E2E-tester
    - Mocha-baserade datadrivna tester
    - Endast webbtester - lokalt samt på molnplattformar
    - Endast mobiltester - lokala samt fjärranslutna molnemulatorer (eller enheter)
    - Webb + mobiltester - multi-remote - lokalt samt på molnplattformar
    - Flera integrerade rapporter, inklusive Allure
    - Testdata (JSON / XLSX) hanteras globalt för att kunna skriva data (skapad i farten) till en fil efter testkörning
    - Github-arbetsflöde för att köra testerna och ladda upp allure-rapporten

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

Detta är ett boilerplate-projekt som visar hur du kör webdriverio multi-remote med appium- och chromedriver-tjänsten med den senaste versionen av WebdriverIO.

- Ramverk
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- Funktioner
  - [Page Object](pageobjects) Model
  - Typescript
  - Webb + mobiltester - multi-remote
  - Native Android- och iOS-appar
  - Appium
  - Chromedriver
  - ESLint
  - Testexempel för inloggning på http://the-internet.herokuapp.com och [WebdriverIO native demo app](https://github.com/webdriverio/native-demo-app)