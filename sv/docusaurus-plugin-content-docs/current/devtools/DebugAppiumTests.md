---
id: debug-appium-tests
title: Felsök Appium-tester
description: "Spela in en Appium-testkörning steg för steg, med en skärmbild och appens elementträd efter varje steg som ändrar skärmen, och spela upp den igen efter att den misslyckats, på Android och iOS, på din dator och i CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Ett misslyckat Appium-test ger dig ett fel, till exempel ett `NoSuchElementError` eller en väntan som fick timeout, men inte vad skärmen visade eller vilka element som fanns på den i det ögonblicket. [WebdriverIO DevTools](/docs/devtools) spelar in en Appium-testkörning steg för steg: varje kommando med dess argument och resultat och, efter varje kommando som kan ändra skärmen (ett tryck, inskrivning, ett svep), en skärmbild och, i en native-app, det elementträd som appen hade vid den tidpunkten. Du spelar upp inspelningen efter körningen, så att du kan se varför ett test misslyckades utan att köra det igen. Det fungerar med WebdriverIO, Selenium (JavaScript), Nightwatch och Python med Appium-klienten, på Android och iOS, för native-appar, hybridappar och mobila webbläsare. Det körs på din dator och i din CI, och inspelningen är en fil som du behåller.

## Vad en inspelning innehåller {#what-a-recording-contains}

| Session | Varje steg har |
| --- | --- |
| **Native-app** | kommandot, dess skärmbild samt elementträdet och tillgänglighetsträdet som läses från appens sidkälla |
| **Mobil webbläsare** (Chrome på Android, Safari på iOS) | kommandot, dess skärmbild, sidans DOM, konsol och nätverksförfrågningar |
| **Hybridapp** | native-steg som en app. Under WebdriverIO spelas webview-steg in som en sida, utan elementdata per steg; de andra adaptrarna spelar in webview-steg som native |

En native-app har ingen DOM eller konsol, och Appium tillhandahåller inga nätverkshändelser. För att lista en native Android-apps förfrågningar lägger du till pluginet appium-interceptor enligt beskrivningen i [Native app network](/docs/devtools/mobile#native-app-network). Sidan [Mobile Testing](/docs/devtools/mobile) har den fullständiga listan över vad varje adapter fångar.

## Konfigurera DevTools {#set-up-devtools}

Konfigurationen nedan spelar in i **trace mode**: den skriver en uppspelningsbar trace per test och behåller bara de tester som misslyckades (Nightwatch skriver en per session och behåller alla). Det är i trace mode som native-steg får sitt elementträd. Starta Appium som du brukar; exemplen förutsätter att den lyssnar på `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` behövs eftersom Appiums BiDi-stöd inte implementerar alla kommandon som DevTools använder. Alla alternativ finns på sidan [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Konfigurera adaptern i en modul som dina testfiler importerar innan de skapar en driver:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest och Cucumber fungerar utan ytterligare konfiguration. Alla alternativ finns på sidan [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Sätt `browserName: null` för en native-app, annars fyller Nightwatch i Firefox. Detta skriver en trace per session; traces per test och lagring beskrivs i [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests). Alla alternativ finns på sidan [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Under pytest behöver ingenting läggas till i dina testfiler. Ett vanligt Appium-test:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Trace-alternativen anges på kommandoraden i nästa avsnitt. Adaptern kräver Python 3.10+ och Node.js i `PATH` för trace-skrivaren. Alla alternativ finns på sidan [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

För iOS använder du `'appium:automationName': 'XCUITest'` och din apps `.app` eller bundle-id. Enhetskonfiguration, drivrutinsversioner och Appium 3 eller 4 beskrivs under [Prerequisites](/docs/devtools/mobile#prerequisites).

## Spela upp ett misslyckat Appium-test steg för steg {#replay-a-failed-appium-test-step-by-step}

Kör testet som misslyckas:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

Tracen för varje misslyckat test skrivs till en `test-results/`-mapp: bredvid din WebdriverIO-konfiguration (eller i `outputDir` om du har angett en) och bredvid testfilerna för de andra adaptrarna. Med exemplen ovan öppnar du den i trace-spelaren från projektets rot:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Spelaren ramar in inspelningen som den enhet den kördes på:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Sedan:

1. Välj det misslyckade testet. Dess Appium-kommandon listas under det i den ordning de kördes, och det som misslyckades är markerat.
2. Stega igenom kommandona, eller dra längs tidslinjen under skärmen. Skärmen visar skärmbilden som togs efter det valda kommandot. Läsningar, väntningar och elementsökningar gör ingen egen avbildning: de visar den från det senaste kommandot som kunde ändra skärmen. En väntan som fick timeout visar därför appen som den var när väntan började, inte när den gav upp.
3. Använd panelerna vid högerkanten för att hitta orsaken:

| Du vill veta | Titta på |
| --- | --- |
| Felet och raden som orsakade det | **Errors**, sedan **Source** för att se testkoden |
| Om elementet du letade efter fanns på skärmen, och under vilket id eller vilken etikett | **A11y**, appens elementträd vid det valda kommandot |
| Vad kommandot anropades med och vad det returnerade | **Log** |
| Vilka förfrågningar appen gjorde (mobil webbläsare, eller en native Android-app med appium-interceptor) | **Network** |

En selektor som misslyckas med "element not found" medan skärmbilden visar elementet betyder oftast att elementets id, etikett eller text skiljer sig från selektorn; fliken **A11y** visar vad appen faktiskt exponerar. Lokaliserare där skrivs i Appiums format, till exempel `android=new UiSelector()…` eller `-ios predicate string:…`.

För att öppna en trace utan att installera något släpper du mappen på [trace.webdriver.io](https://trace.webdriver.io); filen läses i din webbläsarflik och laddas inte upp någonstans.

## Spela upp ett test som bara misslyckas i CI {#replay-a-test-that-fails-only-in-ci}

Samma konfiguration fungerar i CI, där inget fönster kan öppnas. Ladda upp `test-results/`-mapparna som en build-artefakt och öppna den som ovan; med `retain-on-failure` lämnar en grön körning ingenting att ladda upp. På GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Lägg till [secrets](/docs/devtools/dashboard#secret-redaction) för lösenord, API-tokens och andra värden innan du delar en trace.

## Felsök ett instabilt Appium-test {#debug-a-flaky-appium-test}

Ett instabilt (flaky) test misslyckas vid en körning och lyckas vid nästa, ofta för att ett element inte fanns på skärmen ännu, en animation fortfarande pågick eller tangentbordet täckte målet. Behåll det misslyckade försöket bredvid ett som lyckades och jämför deras steg.

Med WebdriverIO eller Selenium under Mocha gör du om misslyckade tester en gång och ändrar policyn så att varje test som behövde ett nytt försök behålls:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Varje försök skriver sin egen mapp, med suffixet `-retry1` på det nya försöket. Öppna båda och hitta det första steget där skärmbilderna eller elementträdet skiljer sig åt. Python- och Nightwatch-adaptrarna vet inte vilket försök de spelar in, så behåll alla traces för de körningar där du jagar instabiliteten: `--devtools-trace-policy on` under pytest. Nightwatch-konfigurationen ovan behåller redan alla traces.

## Följ en körning live {#watch-a-run-live}

Utelämna `mode: 'trace'` (eller `--devtools-trace-*`-alternativen under pytest, och ange `--devtools` i stället) för att öppna DevTools-dashboarden medan testet körs. Den visar varje kommando och dess skärmbild när det händer. Elementträdet per steg spelas bara in i trace mode.

## Lämna över ett fel till en kodagent {#hand-a-failure-to-a-coding-agent}

Varje trace innehåller `transcript.md`, en Markdown-sammanfattning av testets kommandon med deras selektorer, värden och fel. Peka din agent mot det misslyckade testets trace och be den läsa `transcript.md` först, eller klicka på **Copy** på spelarens flik **Transcript**. [AI Agents](/docs/ai-agents) beskriver resten av den konfigurationen.

## Nästa steg {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): vad varje adapter fångar på Android och iOS, nätverk för native-appar och de körbara mobilexemplen.
- [Trace Mode](/docs/devtools/wdio/trace-mode): alla trace-alternativ, inklusive granularitet och lagring.
- [Trace Player](/docs/devtools/trace-player): spelarens flikar, kortkommandon och delbara länkar.