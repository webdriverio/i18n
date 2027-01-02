---
id: selenium
title: Selenium DevTools
description: "Lägg till DevTools felsökningsgränssnitt i Selenium WebDriver-tester i JavaScript eller Python med valfri testkörare, och aktivera trace-läge."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Selenium WebDriver-adapter för [WebdriverIO DevTools](https://github.com/webdriverio/devtools), för att felsöka Selenium-tester i **JavaScript** eller **Python** med valfri testkörare: en live-dashboard och uppspelningsbara trace-filer med skärmbild, sida, nätverksanrop och konsol för varje steg.

JavaScript fungerar med **Mocha**, **Jest**, **Cucumber** eller ett vanligt skript - pluginet identifierar testköraren automatiskt och kopplar in testgränserna därefter. Python fungerar med **pytest** eller ett vanligt skript, och under pytest krävs inga ändringar i dina testfiler alls.

För att ta reda på varför ett test misslyckas, på din dator eller bara i CI, följ [Felsöka Selenium-tester](/docs/devtools/debug-selenium-tests). Den här sidan är referensen för alla uppsättningar och alternativ.

Välj ditt språk i flikarna nedan; valet följer med dig nedåt på sidan.

## Installation {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Kräver Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ och `selenium-webdriver` 4.8 eller senare. Kodning av en screencast-`.webm` kräver `ffmpeg` på `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Kräver Python 3.10+ och `selenium>=4.44`.** Båda deklareras i paketets metadata, så pip upprätthåller dem i stället för att låta dig upptäcka en tom Network-flik vid körning. Nätverksinsamlingen prenumererar via det publika BiDi-händelse-API som selenium genererade om i 4.44; den privata anslutning det ersatte togs bort i samma release, och det är 4.44 som sätter Pythons lägsta version.

Installera sedan backend, en gång:

```bash
selenium-devtools install-backend
```

pip kan inte göra detta åt dig: en wheel har ingen installationshook, och backend är ett Node-paket. Hoppar du över det fungerar körningarna ändå, genom att falla tillbaka på att hämta `@wdio/devtools-backend` med `npx` vid första användningen. Den reservlösningen kostar en rundresa till registret vid varje körning och misslyckas mitt i sessionen om en proxy avvisar paketet. `selenium-devtools backend-path` visar om backend är installerad, `install-backend --force` installerar om en trasig, och `uninstall-backend` tar bort den. Installationen hamnar under `$XDG_CACHE_HOME` (standard `~/.cache`).

En `chromedriver` på `PATH` som inte matchar din Chrome förstör varje Selenium-körning; om det inte finns någon på `PATH` löser Selenium Manager fram en matchande.

</TabItem>
</Tabs>

## Uppsättning {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Minimum är en import, `import '@wdio/selenium-devtools'`, i din testfil. Under Mocha, Jest och Cucumber behövs inget annat; `DevTools.configure(...)` är valfritt och ändrar bara standardvärden.

Varje block nedan är ett **komplett exempel redo att kopiera och klistra in**, inklusive anropet `DevTools.configure(...)`. Välj den testkörare du använder, lägg in kodsnutten i ditt projekt och kör den.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Kör det:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternativ: hoppa över importen per fil och använd `mocha --require @wdio/selenium-devtools` för att läsa in pluginet en gång för hela körningen. Du behöver fortfarande ett engångsanrop till `DevTools.configure(...)` någonstans om du vill ha andra alternativ än standard.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Kör det (ESM kräver den experimentella flaggan):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumbers uppdelade struktur innebär tre små filer - en för att läsa in pluginet, en för World/hooks och en för stegdefinitioner.

`features/support/setup.js` - läs in pluginet och konfigurera en gång:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - driverns livscykel:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - koppla in setup-filen **först** så att pluginet patchar Selenium innan något steg körs:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Kör det:

```bash
cucumber-js --config cucumber.json
```

### Vanligt Node-skript (ingen testkörare) {#plain-node-script-no-test-runner}

Om du kör `node tests/google.test.js` direkt finns det ingen testkörare som pluginet kan haka i automatiskt. Som standard får du ett enda test, "Selenium Session", i dashboarden, som representerar hela skriptet: när skriptet avslutas stängs det som godkänt (eller behåller det tillstånd det redan hade) och dess svit slutförs, så att dashboarden visar körningen som avslutad. Ett skript som avslutar sin driver och bygger en ny är fortfarande samma test. För att få en namngiven testgräns anropar du `DevTools.startTest` / `endTest` runt ditt arbete; ett test som öppnats med `startTest` stängs av ditt eget `endTest`, inte när skriptet avslutas:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // valfritt - namnger testraden

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Använd bara `startTest` / `endTest` för vanliga Node-skript. Under Mocha / Jest / Cucumber vet pluginet redan när varje test börjar och slutar - att anropa dessa manuellt skulle skapa dubblettrader.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

Inget behöver läggas i dina testfiler - pluginet upptäcks automatiskt, och en flagga slår på det för körningen:

```bash
pytest --devtools tests/              # live-dashboard
pytest --devtools-trace tests/        # skriv ett trace-arkiv i stället (innebär --devtools)
```

Eller committa valet, så att ingen behöver komma ihåg flaggan:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # trace-arkiv i stället för en dashboard
# devtools_trace_granularity = "test"            # ... ett arkiv per test
# devtools_trace_policy = "retain-on-failure"    # ... och behåll bara det som misslyckades
```

En `pytest.ini` med en `[pytest]`-sektion tar samma nycklar. De två trace-inställningarna beskrivs under [Hur många arkiv, och vilka som ska behållas](#how-many-archives-and-which-ones-to-keep).

Insamling är alltid opt-in - att installera paketet får aldrig ändra hur en befintlig svit beter sig. Det enda som skiljer är *hur* du säger ja:

| Hur du aktiverar | Omfattning |
|---|---|
| `--devtools` / `--devtools-trace` | den här körningen |
| `devtools` / `devtools_trace` i `[tool.pytest.ini_options]` | det här projektet |
| `DEVTOOLS_ENABLE=1` (eller `DEVTOOLS_PORT=<n>`, som också ansluter till en dashboard som redan körs) | det här skalet - för CI |

Högst vinner: CLI, sedan ini, sedan miljö. `pytest -o devtools=false` stänger av ett projektstandardvärde för en enskild körning, vilket är varför det inte finns någon `--no-devtools`. `DEVTOOLS_TRACE=1` väljer trace-läge men slår **inte** på insamling av sig självt, så att exportera den för dina egna skript fångar aldrig en pytest-körning du inte bett om.

I live-läge öppnas dashboarden i ett eget webbläsarfönster och **förblir öppen efter körningen** så att du kan granska vad som hände; stäng den (eller `Ctrl-C`) för att avsluta. Två typer av körningar förblir oinsamlade även när du aktiverar: `--collect-only`, där inget körs, och en körning som inte samlade in några tester - en felskriven sökväg skulle annars parkera din terminal på en tom dashboard.

### Vanligt Python-skript (ingen testkörare) {#plain-python-script-no-test-runner}

Två rader runt din befintliga Selenium-kod:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # öppna dashboarden, fånga varje kommando
# devtools.enable(trace=True)         # eller: skriv en trace.zip och öppna inget fönster

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # håll gränssnittet uppe för granskning (gör inget när inget fönster är öppet)
devtools.disable()
```

Om backend inte kan startas eller nås loggar `enable()` en varning och returnerar `None`. Insamlingen hoppas över och dina tester körs ändå - en saknad dashboard får aldrig en svit att misslyckas.

### Parallella körningar (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist fungerar utan extra konfiguration.** Varje process som rapporterar in i en körning måste vara överens om ett körnings-id, annars behandlar backend varje anslutning som en ny körning och raderar det den föregående fångade. Med xdist är de överens: pluginet läses in i **controllern** också, och när insamling aktiveras där bestäms id:t innan xdist startar någon worker - workers är barnprocesser, så de ärver det.

Det som verkligen blir separata körningar: två oberoende `pytest`-anrop, eller en worker som startats utan miljön. Exportera `DEVTOOLS_RUN_ID` själv för att slå ihop sådana processer till en körning.

### Körkontroller (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Alla tre fungerar under pytest och för ett vanligt skript. En omkörning är inte ett meddelande till den körande processen: backend startar en ny från ett kommando som adaptern publicerar vid uppstart, och en kontroll som den inte kan betjäna förblir inaktiverad med en förklaring.

- Under pytest väljer varje kontroll sin rad via **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), med den tolk som körde dina tester. För ett vanligt skript startar alla tre om skriptet.
- Alternativ som begränsar en körning tas bort från en riktad omkörning: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` och `-n`/`--dist`. Ett kvarvarande filter skulle bara kunna begränsa det namngivna testet till ingenting, vilket pytest rapporterar som en ren avslutning.
- Omkörningen startar i pytests **rootdir**, och positionella sökvägar i Run-all-kommandot görs absoluta. Ett alternativ med en *relativ* sökväg (`-c`, `--junitxml`) löses mot rootdir vid en omkörning.
- En omkörning rapporterar till **den dashboard där du tryckte på knappen** och öppnar inget andra fönster. Run-all behåller ditt ursprungliga anrop även efter en riktad omkörning.

Två begränsningar: en dashboard som redan körde när du anslöt behåller katalogen den startades i, och under `pytest -n` tillhör dashboardens tillstånd den worker som anslöt sist.

### Preserve & Rerun {#preserve--rerun}

En misslyckad rad har en andra knapp bredvid Rerun. Den tar en ögonblicksbild av försöket, kör om testet, och fliken **Compare** jämför de två: kommandon, konsol och nätverk sida vid sida. Ögonblicksbilden tas innan omkörningen startar; att bevara efter att en ny körning har anslutit nekas (HTTP 409). En vanlig Rerun tar bort alla baslinjer, så Compare-fliken försvinner efter en vanlig omkörning.

</TabItem>
</Tabs>

## Konfigurationsalternativ {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Alternativ | Typ | Standard | Beskrivning |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port för DevTools-backendservern. Räknas upp automatiskt om den redan används. |
| `hostname` | `string` | `'localhost'` | Värdnamn som backendservern binder till. |
| `openUi` | `boolean` | `true` | Öppna DevTools-gränssnittet automatiskt i ett nytt Chrome-fönster. Sätt till `false` för CI. |
| `captureScreenshots` | `boolean` | `true` | Ta en skärmbild efter varje lyckat WebDriver-kommando. |
| `headless` | `boolean` | `false` | Kör **test**-webbläsaren headless (injicerar `--headless=old`). DevTools-gränssnittets fönster påverkas inte. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | `.webm`-videoinspelning per session. Alternativen motsvarar sidan [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Kommandomall för omkörning per test. `{{testName}}` ersätts. Härleds automatiskt från testkörarens argv om den utelämnas. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öppnar DevTools-gränssnittet; `trace` hoppar över det och skriver en portabel artefakt i stället; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) skriver bara artefaktmanifestet, ingen trace. Se [Trace-läge](/docs/devtools/wdio/trace-mode). Åsidosätter `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Struktur för trace-artefakten. Gäller bara när `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | En trace per session / spec-fil / test. `'test'` skriver var och en till `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gäller bara när `mode: 'trace'`. Se [Trace-läge](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Vilka traces som ska behållas. Används tillsammans med `traceGranularity: 'test'`. Gäller bara när `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Spela in en tät, kontinuerlig screencast i trace-filen för bild-för-bild-bläddring i spelaren. Gäller bara när `mode: 'trace'`. Den pollande inspelaren hoppar över ett tick medan ett kommando eller en insamling per åtgärd håller drivern (när den senaste bildrutan är tre intervall gammal pollar den ändå, så det längsta glappet är ungefär tre intervall plus en skärmbild; aldrig under ett klick, inmatning eller en insamling), och behåller varje insamlings skärmbild som en bildruta, så att dess pollningar inte köar framför testet. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lagra de stilmallar och typsnitt som sidorna använde, så att spelaren spelar upp dem från arkivet i stället för från webbplatsen; `'none'` lagrar ingenting. Bilder spelas alltid upp från webbplatsen. Gäller bara när `mode: 'trace'`. Se [Trace-läge](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Trace-läge + `traceGranularity: 'test'`. Skärmbild per test, bifogad inline i Allure (`image/png`) via `allure-js-commons` när en Allure-adapter för testköraren är aktiv. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Trace-läge + `traceGranularity: 'test'`. Screencast-video per test, behållen enligt angiven policy, bifogad inline i Allure (`video/webm`) via `allure-js-commons` när en Allure-adapter för testköraren är aktiv. |
| `emitArtifactsManifest` | `boolean` | auto | Skriv manifestet `devtools-artifacts-<sessionId>.json` — det generiska index som reporters/CI läser för att hitta producerade artefakter — bredvid trace-filen. Avstängt som standard; **aktiveras automatiskt** när en `allure-js-commons`-runtime är aktiv. Endast trace-läge. |
| `captureAssertions` | `boolean` | `true` | Fånga `node:assert`-, jest `expect`- och chai-assertions (godkända och misslyckade) som åtgärdsrader i trace-filen. Se [Assertions](#assertions). Sätt till `false` för att avstå. |
| `recordOrder` | `boolean` | `false` | Spela in i vilken ordning varje sida såg sina `fetch`/XHR-svar, timers, animationsbildrutor och inmatningshändelser, och var varje kommando hamnade i den (ett extra sidanrop per kommando), sparat med ett bevarat test och i trace-filer. Replay network spelar då upp i den ordningen. Se [Spela in ordningen på sidhändelser](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Ersätt värdet i lösenordsfält med `••••` på den uppspelade sidan, och dölj det som skrevs i dem samt värdena i headrarna `Authorization`, `Proxy-Authorization`, `Cookie` och `Set-Cookie` i kommandorader, nätverk, konsol och trace, i både live- och trace-läge. `false` stänger av båda ([se Lösenordsmaskering](/docs/devtools/dashboard#password-masking) och [Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskera även texten och värdet för varje element som dessa CSS-selektorer matchar, och allt inuti det, på den uppspelade sidan. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Värden som ersätts med `••••` i allt som dashboarden och trace-filen tar emot, utöver de inskrivna lösenord som `maskInputs` döljer: kommandorader, konsol, nätverk, DOM, källor. `{ env: 'NAME' }` läser värdet från den variabeln vid start; ett värde kortare än 4 tecken ignoreras med en varning ([se Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` och `hostname` får bara effekt innan backend startar, vilket sker när den första drivern byggs, så anropa `DevTools.configure(...)` före det; ett senare anrop ignorerar dem med en varning. En omkörning behåller sin förälders backend oavsett vad de säger.

> **För CI**, sätt både `headless: true` (dölj testwebbläsaren) och `openUi: false` (försök inte öppna dashboardfönstret - CI-miljöer har ingen skärm). Backend fortsätter att köra på den konfigurerade porten så att du fortfarande kan öppna gränssnittet senare vid behov.

### Assertions {#assertions}

Godkända och misslyckade assertions visas som rader i Actions-listan och i trace-filen, och misslyckanden når Errors-fliken:

- **`node:assert`:** `assert.equal(actual, expected)` blir en `assert.equal`-rad med **expected** och **actual**.
- **jests globala `expect`:** varje matcher-anrop är en rad som namnges efter anropet, till exempel `expect.toBe`, `expect.not.toBe` eller `expect.resolves.toEqual`. En misslyckad rad har jests meddelande och de värden som matchern jämförde. En `expect` som en spec importerar (`import { expect } from '@jest/globals'`) är dess egen och fångas inte.
- **chai:** `expect(x).to.equal(y)` och `x.should.equal(y)` är `expect.equal`-rader (`expect.not.equal` vid negation), och `assert.equal(a, b)` är en `assert.equal`-rad. Den kopia av chai som dina specs löser upp fångas; ett chai-plugin som registreras efter att adaptern laddats fångas inte.

En assertion på ett värde som lästs från sidan namnger elementet det lästes från, så att när du väljer raden ramas elementet in: `expect(await heading.getText()).toBe('Secure Area')` bär med sig den lokaliserare som `heading` hittades med. jests och chais egna fel och utdata är oförändrade.

</TabItem>
<TabItem value="python" label="Python">

Det finns inget alternativobjekt - inget devtools-specifikt behöver förekomma i din testkod. Under pytest konfigurerar du adaptern på samma sätt som du konfigurerar pytest; ett skript skickar nyckelordsargument till `enable()`; allt som saknar flagga är en miljövariabel.

| pytest-flagga | `[tool.pytest.ini_options]` | Effekt |
|---|---|---|
| `--devtools` | `devtools = true` | Fånga den här körningen och öppna dashboarden. |
| `--devtools-trace` | `devtools_trace = true` | Fånga den här körningen och skriv ett trace-arkiv i stället för att öppna en dashboard. Innebär `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Trace-läge: lagra de stilmallar och typsnitt som sidorna använde (`styles`, standard) eller ingenting (`none`). Se [Stilmallar och typsnitt](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Ett arkiv för hela körningen (`session`, standard) eller ett per test. Innebär `--devtools-trace`, såvida inte ett explicit `devtools_trace`-värde har högre rang (se [prioritetstabellen](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Vilka arkiv som är värda att behålla. Innebär `--devtools-trace` på samma sätt. Se [Hur många arkiv, och vilka som ska behållas](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Spela in lösenordsfält som de skrevs på den uppspelade sidan, och sluta dölja inskrivna lösenord och autentiseringsheadrar i det som adaptern skickar. Se [Lösenordsmaskering](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (upprepningsbar) | `devtools_mask_selectors` (en per rad) | Maskera även texten och värdet för varje element som selektorn matchar på den uppspelade sidan. |
| `--devtools-record-order` | `devtools_record_order = true` | Spela in ordningen på varje sidas svar, timers, bildrutor och inmatningshändelser och placera varje kommando i den, så att Replay network spelar upp i den ordningen. Även `record_order=True` i `enable()` och `DEVTOOLS_RECORD_ORDER=1`. Se [Spela in ordningen på sidhändelser](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (upprepningsbar) | | Dölj detta värde i allt som adaptern skickar, från körningens start. Det tas bort från de Run-all- och omkörningskommandon som dashboarden håller, så en omkörning från dashboarden döljer det inte; föredra `--devtools-secret-env`. Se [Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (upprepningsbar) | `devtools_secret_envs` (variabelnamn, ett per rad) | Dölj värdet av denna miljövariabel, läst vid start; en omkörning ärver det. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` gör samma sak. |

Högst vinner: CLI, sedan ini, sedan miljön nedan. `pytest -o devtools=false` stänger av ett projektstandardvärde för en körning, och `pytest -o devtools_trace_policy=on` gör samma sak för vilket som helst av de andra.

| Variabel | Effekt |
|---|---|
| `DEVTOOLS_ENABLE=1` | Slå på insamling, när ingen flagga eller ini-inställning redan gjort det. |
| `DEVTOOLS_PORT=<n>` | Anslut till en dashboard som redan lyssnar på denna port; aktiverar också. |
| `DEVTOOLS_HOST=<host>` | Värd som dashboarden nås på (standard `localhost`). |
| `DEVTOOLS_TRACE=1` | Skriv ett trace-arkiv i stället för att öppna en dashboard. Väljer läget för ett vanligt skript; under pytest aktiverar den inte körningen av sig själv. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Trace-läge: ett arkiv för hela körningen, eller ett per test. Omgivande, så den väljer aldrig trace-läge av sig själv - kombinera den med `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Trace-läge: lagra inga stilmallar eller typsnitt i arkivet. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Trace-läge: vilka arkiv som är värda att behålla. Omgivande, så den väljer aldrig trace-läge av sig själv - kombinera den med `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Trace-läge: utelämna den täta filmremsan från arkivet. |
| `DEVTOOLS_A11Y=0` | Trace-läge: hoppa över A11y-trädet och elementrektanglarna per åtgärd. |
| `DEVTOOLS_MASK_INPUTS=0` | Spela in lösenordsfält som de skrevs på den uppspelade sidan, och sluta dölja inskrivna lösenord och autentiseringsheadrar i det som adaptern skickar. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Dölj värdena av dessa miljövariabler, lästa vid start, i allt som adaptern skickar. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Kommaseparerade CSS-selektorer vars träffar också maskeras på den uppspelade sidan. |
| `DEVTOOLS_OPEN=0` | Öppna inte dashboardfönstret (CI). |
| `DEVTOOLS_BIDI=0` | Inaktivera BiDi, och därmed konsol- och nätverksinsamling. |
| `DEVTOOLS_RUN_ID=<id>` | Slå ihop flera processer till en körning. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Starta backend med ett explicit kommando i stället för det upplösta. |

Sätts åt dig snarare än av dig (listade så att ett oväntat värde går att känna igen): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` och `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Backend är en Node-applikation, så **Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ måste finnas tillgängligt i alla lägen** (de första versionerna med CA-lagerfixen för komprometteringen av eMudhras mellanliggande CA, och på 26 den första med `JSON.parse`-fixen för CVE-2026-143945; de udda linjerna 23 och 25 nekas) - även i trace-läge, där inget dashboardfönster någonsin öppnas. Det gäller inte bara gränssnittet: sidinsamlaren serveras av backend, hela händelseströmmen går över dess WebSocket, och i trace-läge är det också den som bygger arkivet. `enable()` kontrollerar Node i förväg och anger vad som saknas i stället för att misslyckas senare med en timeout vid start. Adaptern hittar eller startar backend åt dig, i denna ordning: en backend som startade den här körningen som en omkörning, sedan `DEVTOOLS_PORT` (anslut), sedan `DEVTOOLS_BACKEND_CMD`, sedan den backend som installerats av `selenium-devtools install-backend`, sedan `npx @wdio/devtools-backend@<pinned version>`. Den låsta versionen är fast per adapterrelease så att backend alltid talar adapterns protokollkontrakt. Backend serverar också de sidskript som adaptern kör efter varje kommando (insamlarens beredskapskontroll, dess injicering och tömning, och läsningen av navigeringstider), så skripten är samma som JavaScript-adaptrarna kör. En backend som du startar själv eller ansluter till med `DEVTOOLS_PORT` eller `DEVTOOLS_BACKEND_CMD` måste vara minst lika ny som adapterns låsta version: mot en äldre loggar körningen en varning och fortsätter med DOM-uppspelning och navigeringstider avstängda. Se [köra backend fristående](/docs/devtools/dashboard#running-the-backend-on-its-own) om du hellre vill hantera den själv, eller peka `DEVTOOLS_PORT` mot en som du redan kör, i vilket fall ingen lokal Node behövs.

### Assertions {#assertions-1}

Godkända och misslyckade `assert`-satser visas som rader med **expected** och **actual**, och misslyckanden når Errors-fliken. Pythons `assert` är en sats snarare än ett anrop, så till skillnad från Node-adapterns patchning av `node:assert` finns det inget att omsluta - utfallet kommer från testköraren.

En assertion-rad namnger också elementet som dess värde lästes från, så att när du väljer raden ramas elementet in: `assert heading.text == "Secure Area"` bär med sig den lokaliserare som `heading` hittades med, och detsamma gäller ett värde från `get_attribute`, `is_displayed` eller någon annan elementläsning. Bara en läsning som gjorts tidigare i samma test räknas. Ett värde som lästs från själva sidan, som `driver.title` eller `driver.current_url`, namnger inget element, även när något elements text lyder likadant.

**Under pytest** kommer värdena från assertion-omskrivaren, så varje rad har verkliga operander. Att fånga *godkända* assertions kräver pytests `enable_assertion_pass_hook`, som pluginet slår på själv. En förbehåll: pytest avgör per modul, *medan den skrivs om*, om hooken ska genereras, så en modul vars omskrivna bytekod cachades innan pluginet installerades fortsätter att bara rapportera misslyckanden. Adaptern säger det en gång vid insamlingen och anger vilken cache som ska raderas - vilket **inte** alltid är `__pycache__` bredvid dina tester, eftersom `sys.pycache_prefix` (satt som standard i macOS systemets Python) skickar varje omskriven modul till ett centralt träd.

**I ett vanligt skript** finns ingen omskrivare, så utfallen kommer från tolkens radhändelser och värdena läses från den ram som ska köra assert-satsen. Bara läsningar som inte kan köra din kod löses upp: en literal eller en lokal variabel löses upp, ett attribut eller ett anrop gör det inte, eftersom att utvärdera `driver.current_url` en andra gång skulle skicka ytterligare ett WebDriver-kommando. En assertion vars observerade värde inte kunde läsas på detta sätt namnger inget element, eftersom en gissning utifrån enbart det förväntade värdet skulle kunna rama in ett element som en gång hade samma text.

</TabItem>
</Tabs>

## Trace-läge {#trace-mode}

Headless insamlingsväg, i **båda språken** - inget DevTools-gränssnittsfönster öppnas, och körningen skriver ett portabelt trace-arkiv till en `test-results/`-mapp, med samma form som WebdriverIO:s trace-artefakt. De två skiljer sig bara i hur mycket av artefakten du kan justera, och i vem som bygger den.

`DEVTOOLS_CAPTURE_TIMING=1` på en körning i trace-läge, i vilket språk som helst, tidmäter varje insamling per åtgärd. När trace-filen skrivs skriver körningen ut en tabell per mätpunkt till stderr och lägger till de råa posterna i `capture-timing-<pid>.ndjson` bredvid trace-filen. Den mäter bara; se [Mäta insamlingskostnad](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Vid sessionens slut skriver adaptern själv `trace-<sessionId>.zip` (eller en katalog) till `test-results/` bredvid den upplösta test- / konfigurationskatalogen.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // valfritt; standard 'zip'
})
```

Backendens portbindning, gränssnittsfönstret och alternativet `screencast` hoppas alla över i trace-läge. För den fullständiga funktionsreferensen (artefaktinnehåll, visare, mobiltestning, när man ska välja `zip` respektive `ndjson-directory`), se [sidan Trace-läge](/docs/devtools/wdio/trace-mode).

### Artefakter per test och kvarhållning {#per-test-artifacts-and-retention}

Vid `traceGranularity: 'test'` får varje test en egen artefaktmapp, och `tracePolicy` avgör vilka som behålls (t.ex. `retain-on-failure`). I det läget kan du också fånga en `screenshot` (PNG) och `video` (`.webm`) per test, och aktivera en tät `filmstrip` som spelas in i trace-filen för bild-för-bild-bläddring. När en `allure-js-commons`-adapter för testköraren är aktiv bifogas traces / skärmbilder / videor per test inline i Allure-rapporten (och `emitArtifactsManifest` aktiveras automatiskt); annars skrivs de till `test-results/` och registreras i manifestet.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Det finns inget alternativobjekt att sätta - en flagga under pytest, ett nyckelordsargument i ett skript:

```bash
pytest --devtools-trace tests/        # innebär --devtools
DEVTOOLS_TRACE=1 python3 login.py     # vanligt skript; samma som devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # skriv en trace.zip i stället för att öppna en dashboard
```

Arkivet hamnar i `test-results/` bredvid den testfil som det första fångade kommandot kom från - samma katalog som screencast-videor redan skrivs till - med namnet `trace-<sessionId>.zip`, eller namngivet efter varje test när du ber om [ett arkiv per test](#how-many-archives-and-which-ones-to-keep). När inget kommando bar en källplats från din kod faller det tillbaka på `test-results/` under den aktuella katalogen.

**Inget dashboardfönster öppnas.** Artefakten är utdata, och en live-körning blockerar på fönstret tills du stänger det - ett fönster skulle förvandla skrivandet av en fil till en interaktiv session. Backend startar ändå, eftersom det är den som *bygger* arkivet: trace-transformationerna är skrivna i TypeScript, så en Python-körning ber backend om dem i stället för att leverera en andra kopia. Det är det enda sättet som detta skiljer sig från JavaScript-adapterns backendfria trace-läge, och anledningen till att [Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ krävs i alla lägen](#configuration-options).

Trace-läget fångar sidan (en skärmbild, plus A11y-trädet på en sida) bara efter ett kommando som kan ändra den, precis som JavaScript-adaptern. En läsning, väntan eller uppslagning (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) tar ingen skärmbild, och dess rad visar insamlingen från det senaste kommando som tog en. Ett kommando som adaptern inte vet är en läsning fångas, så ett skript eller en `actions`-kedja som förändrar sidan fångas. Varje tests första kommando med en rad i trace-filen fångas även om det är en läsning, så att ett test som börjar med läsningar har en bildruta, och när läsningar följer efter ett tests sista insamling tar testets slut en till, tidsstämplad vid den insamlingen och ersättande den. I en native-app är insamlingen skärmbilden och sidkällan.

Utan en pushad screencast (en native-app, Safari, Firefox) byggs filmremsan från dessa skärmbilder, så ett kommando som inte tar någon insamling kan ändå ta en enbart för filmremsan, utan radskärmbild och utan A11y-träd: varje kommando som en `WebDriverWait` skickar och som returnerar (en pollning som kastar ett undantag, såsom `NoSuchElementException`, tar ingen), och varje annan läsning när 200 ms (JavaScript-adapterns pollintervall) har gått sedan den senaste bildrutan. Insamlingen vid testets slut är också en bildruta, så filmremsan slutar där testet gjorde.

Utöver kommandorader, skärmbilder och selektorer, konsol och nätverk som beskrivs ovan, innehåller arkivet:

| I arkivet | Standard | Avstå |
|---|---|---|
| DOM-tidsresa - mutationsströmmen som spelaren spelar upp steg för steg | på | - |
| Tät filmremsa - screencast-bildrutorna, lagda i trace-filen i stället för en `.webm` | på | `DEVTOOLS_FILMSTRIP=0` |
| A11y-träd och elementöverlägg - lästa bredvid varje fångat kommando, med två extra rundresor vardera | på | `DEVTOOLS_A11Y=0` |

Trace-läget kodar ingen `.webm`, så det behöver ingen `ffmpeg` - bildrutorna *är* filmremsan.

**Exporten begärs när körningen avslutas, inte när processen avslutas** - pytest frågar vid `sessionfinish` och ett skripts `disable()` exporterar innan transporten stängs, så CI får artefakten oavsett om ett fönster någonsin var inblandat.

### Hur många arkiv, och vilka som ska behållas {#how-many-archives-and-which-ones-to-keep}

Två inställningar avgör det, och ingen av dem betyder något utanför trace-läge.

**Granularitet** - hur många arkiv körningen skriver:

| `--devtools-trace-granularity` | Resultat |
|---|---|
| `session` (standard) | Ett arkiv för hela körningen. |
| `test` | Ett arkiv per test, där vart och ett bara innehåller det testets egna kommandon, konsol, nätverk, DOM-mutationer, a11y-träd och screencast-bildrutor. |

Det finns medvetet inget `spec`-värde här. Den här adapterns spec *är* dess testfil, så ett tredje namn skulle bara i tysthet kunna betyda ett av de två ovan.

**Policy** - vilka av dessa arkiv som behålls:

| `--devtools-trace-policy` | Resultat |
|---|---|
| `on` (standard) | Behåll allt. |
| `retain-on-failure` | Behåll bara det som misslyckades. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Accepteras, men beter sig i dag **exakt som `retain-on-failure`**. |

De sista fyra är ännu inte medvetna om omförsök, och det är värt att säga rakt ut i stället för att upptäcka det från ett arkiv du förväntade dig: inget som denna adapter skickar över protokollet bär ett försöksnummer, så ett test som körs om skriver över sitt eget tidigare utfall och den omförsöksmedvetna frågan kan inte ställas alls. Backend loggar försämringen i stället för att låtsas något annat. Välj en av dem bara om du vill ha `retain-on-failure` under ett namn som kommer att betyda mer senare.

De två kombineras:

| Granularitet | Policy | Vad du får |
|---|---|---|
| `test` | `retain-on-failure` | Bara de tester som misslyckades. |
| `session` | `retain-on-failure` | Hela körningens arkiv, om något i det misslyckades. |
| endera | `on` | Allt. |

Varje arkiv som behålls på `test`-granularitet namnges efter sitt test (`trace-<test>-<hash>.zip`, där hashen tas från testets nodeid så att två parametriserade fall med samma titel inte kan skriva över varandra). En körning som inte behåller något skriver ingenting alls, vilket är poängen - de arkiv du har kvar är de som är värda att öppna, och en nekad export är policyn som fungerar snarare än ett fel.

Sätt dem för en körning:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Eller committa dem, så att en bidragsgivare som klonar projektet fångar på samma sätt utan att behöva bli tillsagd:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` i `pyproject.toml` tar samma nycklar, och `pytest -o devtools_trace_policy=on tests/` åsidosätter en av dem för en enskild körning utan att redigera filen. En fullständigt kommenterad version - varje inställning och varje miljövariabel, med vad var och en är till för - finns i repot under [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Ett vanligt skript skickar samma två som nyckelordsargument:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Att uttryckligen ange någon av dem väljer trace-läge.** CLI-flaggan, ini-inställningen och `enable()`-argumentet innebär det alla, eftersom en policy eller en granularitet inte betyder något i live-läge och att respektera en utan läget skulle i tysthet kasta bort det du bad om. `DEVTOOLS_TRACE_POLICY` och `DEVTOOLS_TRACE_GRANULARITY` gör det medvetet **inte**: en exporterad variabel är omgivande och kan ha satts för ett annat skript i samma skal, så att på den grunden växla en live-körning till trace-läge skulle ta bort den dashboard som ingen bett om att förlora - kombinera dem med `DEVTOOLS_TRACE=1`. En körning som slutar med att ignorera en exporterad trace-inställning loggar en varning, i stället för att lämna dig att upptäcka ett arkiv som aldrig dök upp.

Under pytest har ett explicit `devtools_trace`-värde högre rang än den implikationen på sin egen nivå och nedåt, så `pytest -o devtools_trace=false` ger en live-körning från ett projekt vars ini-fil committar en policy eller en granularitet. Kommandoraden (flaggorna `--devtools-trace*` och `-o`) är en nivå, ini-filen nästa, och den första raden nedan som gäller avgör:

| Trace-läge avgörs av | Resultat |
|---|---|
| `--devtools-trace` | på |
| `-o devtools_trace=<bool>` | det värdet |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, eller `-o` för någon av dem | på |
| `devtools_trace` i ini-filen | det värdet |
| en policy eller granularitet i ini-filen | på |
| `DEVTOOLS_TRACE` | läses av `enable()` när inget av ovanstående avgjorde |

Det finns ingen flagga för "trace av", så `-o devtools_trace=false` är hur kommandoraden säger det. En policy eller granularitet som lämnas utan trace-läge har ingen effekt, slår inte på insamling av sig själv, och körningen loggar en varning som namnger den.

</TabItem>
</Tabs>

### Visa trace-filen {#viewing-the-trace}

Öppna valfri trace-`.zip` i förstapartsspelaren — samma DevTools-gränssnitt i ett dedikerat **player**-läge:

```bash
npx show-trace path/to/trace.zip      # i ett projekt som installerar adaptern
npx show-trace test-results/          # en mapp med zip-filer per test, listade per test
pnpm show-trace path/to/trace.zip     # från devtools-monorepot
```

Binären `show-trace` levereras med `@wdio/selenium-devtools`, så den är tillgänglig i alla projekt som installerar det — inget extra beroende. Ett Python-projekt installerar ingen JavaScript-adapter, men samma spelare levereras med den backend som adaptern redan hämtar åt dig: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Eftersom Selenium-adaptern fångar sidans **DOM-mutationsström** och en element- / tillgänglighetsögonblicksbild per kommando bredvid varje skärmbild, driver en Selenium-trace spelarens fullständiga funktionsuppsättning — DOM-tidsresa, A11y-fliken och överlägget för att välja lokaliserare, Transcript-fliken med Copy-for-LLM, Cucumbers Feature → Scenario → Step-nästling och den bläddringsbara tidslinjen. En Python-trace har samma mutationsström och ögonblicksbild per åtgärd (element- / a11y-läsningen gäller där bara trace-läge, och är på som standard); Gherkin-nästlingen är den enda punkt som saknar motsvarighet i pytest.

Trace-filen använder ett portabelt NDJSON-schema, så samma `.zip` (eller katalog) öppnas även i andra kompatibla trace-visare. Se sidan **[Trace Player](/docs/devtools/trace-player)** för den fullständiga genomgången.

För att öppna en trace utan att installera något, eller för att dela en länk till en, använd den [hostade spelaren](/docs/devtools/trace-player#hosted-player) på [trace.webdriver.io](https://trace.webdriver.io): den tolkar zip-filen i din webbläsarflik och laddar inte upp något, öppnar en zip från en URL med `?trace=<url>`, och en [länk](/docs/devtools/trace-player#links) kan ange vilken åtgärd och flik som ska öppnas.

## Publikt API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // sätt körtidsalternativ (se ovan)
DevTools.startTest(name, meta?)      // markera en namngiven testgräns (endast vanliga Node-skript)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Under Mocha / Jest / Cucumber hakar pluginet automatiskt i testkörarens livscykel, så du behöver inte anropa `startTest` / `endTest` manuellt - att anropa dem skulle skapa dubblettrader.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # anslut och instrumentera; idempotent
devtools.disable()                    # riv ner; säkert att anropa två gånger
devtools.wait_for_dashboard_close()   # blockera tills fönstret stängs
devtools.get_capturer()               # den aktiva SessionCapturer, eller None
devtools.dashboard_url()              # URL:en som dashboarden serveras på
devtools.export_trace()               # skriv trace-arkivet nu (endast trace-läge)
```

`enable()` tar valfria `host` och `port`, plus nyckelordsargument:

```python
devtools.enable(trace=True)                            # skriv en trace.zip; öppna inget fönster
devtools.enable(trace=True, filmstrip=False)           # ... utan den täta filmremsan
devtools.enable(trace=True, a11y=False)                # ... utan element- / a11y-läsningen per åtgärd
devtools.enable(trace_granularity='test')              # ... ett arkiv per test (innebär trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... behåll bara det som misslyckades (innebär trace=True)
```

`filmstrip` och `a11y` gäller bara trace-läge, och båda är på som standard (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` sätter samma sak från miljön). `trace` faller tillbaka på `DEVTOOLS_TRACE`. `trace_granularity` och `trace_policy` faller tillbaka på `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`, och att skicka någon av dem slår på trace-läge av sig själv - se [Hur många arkiv, och vilka som ska behållas](#how-many-archives-and-which-ones-to-keep). Ett värde utanför den accepterade mängden ger en varning och faller tillbaka på standardvärdet i stället för att upptäckas senare som en saknad fil.

Under pytest styr pluginet allt detta från `--devtools` / `--devtools-trace` (eller motsvarande ini-inställning, eller `DEVTOOLS_ENABLE=1`), och testgränserna kommer från pytests egna hooks - det finns ingen motsvarighet till `startTest` / `endTest` att anropa.

</TabItem>
</Tabs>

## Exempel {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Fungerande exempel finns i repots toppnivåkatalog `examples/`. Bygg arbetsytan en gång (`pnpm install && pnpm build`) och kör sedan från repots rot. `pnpm demo:selenium` kör standardexemplet (Cucumber); varianterna per testkörare är:

| Katalog | Testkörare | Kommando |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha på Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Python-exemplen finns i [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Installera adaptern och bygg arbetsytan en gång (`pnpm install && pnpm build`, så att backend finns) och kör sedan från repots rot. Demona kör ren `python3`, så adaptern måste installeras i den tolken: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Exempel | Vad det visar | Kommando |
|---|---|---|
| `scripts/web_form.py` | Uppsättningen med tre rader för ett vanligt skript | `pnpm demo:python` |
| `scripts/login.py` | Ett längre skript: navigering, formulärifyllning, assertions | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: Androids Klocka-app, eller iOS Inställningar med `DEVTOOLS_MOBILE_PLATFORM=ios` (kör `pip install -r examples/selenium-py/requirements-mobile.txt` först) | `pnpm demo:python:mobile` |
| `pytest/` | pytest med en klass och ett test på modulnivå, plus en `pytest.ini` som committar `devtools = true` och kommenterar varje annan inställning med vad den gör. Den körs live; `DEVTOOLS_MODE=trace` växlar den till ett arkiv per misslyckat test via exemplets egen `conftest.py` (adaptern själv läser inte `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Funktioner {#features}

Selenium-adaptern ger samma DevTools-gränssnittsupplevelse som WebdriverIO, i båda språken. Varje funktion nedan fångas automatiskt utan konfiguration per funktion — grundläggande `DevTools.configure({})` i JavaScript, eller `pytest --devtools` i Python. Konsol och nätverk strömmas via Seleniums BiDi-hanterare, med en injicerad insamlare som reserv i JavaScript. Länkarna leder till varje funktions fullständiga referens.

- **[Interaktiv omkörning och visualisering av tester](/docs/devtools/wdio/interactive-test-rerunning)** - Live-förhandsvisningar av webbläsaren, skärmbilder per kommando och omkörning av test/svit med ett klick
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Ta en ögonblicksbild av ett misslyckat test, kör om det och jämför de två körningarna sida vid sida
- **[Stöd för flera ramverk](/docs/devtools/wdio/multi-framework-support)** - Identifierar automatiskt Mocha, Jest, Cucumber eller ett vanligt skript i JavaScript; pytest eller ett vanligt skript i Python
- **[Konsolloggar](/docs/devtools/wdio/console-logs)** - Fånga och granska webbläsarens konsolutdata
- **[Nätverksloggar](/docs/devtools/wdio/network-logs)** - Övervaka API-anrop och nätverksaktivitet
- **[Metadata](/docs/devtools/wdio/metadata)** - Sessionens capabilities, miljö och tider per webbläsarsession
- **[TestLens](/docs/devtools/wdio/testlens)** - Hoppa från valfritt kommando till den källkodsrad som utlöste det
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Automatisk videoinspelning av webbläsarsessioner
- **Navigeringstider** - Efter varje navigeringskommando bifogas laddnings- / DOM-ready- / svarstider, antal resurser, cookies och dokumentinformation till den kommandoraden. Radens sammanfattning visar laddningstiden i millisekunder med två decimaler, till exempel `246.40 ms`; tiderna med full precision finns kvar i radens prestandadata
- **[Trace-läge](/docs/devtools/wdio/trace-mode)** - Headless insamling som producerar en portabel `trace.zip` (inget gränssnittsfönster), i båda språken, med uppdelning och kvarhållning per test i båda (`traceGranularity` / `tracePolicy` i JavaScript; `--devtools-trace-granularity` / `--devtools-trace-policy` i Python). `screenshot` / `video` per test och inline-bifogning i Allure finns fortfarande bara i JavaScript; se [Trace-läge](#trace-mode)

I JavaScript är screencast den enda funktionen med egna alternativ (se [Konfigurationsalternativ](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

I Python når även körningens egen utdata Console-fliken: Python `logging`-poster (seleniums och adapterns) och testets `print()`-utdata, som dupliceras så att din terminal fortfarande visar den.

I Python behöver screencast ingen konfiguration: Chrome strömmar bildrutor över CDP, andra webbläsare faller tillbaka på varje kommandos skärmbild, och kodning av `.webm` kräver `ffmpeg` på `PATH`. I trace-läge blir samma bildrutor arkivets täta filmremsa i stället för en `.webm`, så inget kodas och `ffmpeg` behövs inte; utan en pushad ström byggs filmremsan från de fångade kommandonas skärmbilder plus väntepollningar och läsningar högst var 200:e ms (se [Trace-läge](#trace-mode)).

## Hur det fungerar {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Pluginet patchar `selenium-webdriver`s prototyper `Builder`, `WebDriver` och `WebElement` vid import:

- **`Builder.build()`** - efter konstruktionen registreras drivern hos sessionsinsamlaren och DevTools-backend startas i en fristående barnprocess.
- **Varje publik `WebDriver`- / `WebElement`-metod** - omsluts med kommandoinsamling (argument + resultat + skärmbild + anropskälla).
- **`WebDriver.quit()`** - en inväntad städhook tömmer screencast-kodning, WebSocket-buffert och slutlig metadata innan den ursprungliga quit körs.

När BiDi är tillgängligt (Chrome ≥114) strömmas konsolloggar, JavaScript-undantag och nätverkshändelser direkt via Seleniums BiDi-hanterare. Annars faller pluginet tillbaka på ett injicerat insamlarskript på webbläsarsidan, så att en Safari- eller Appium-session ändå listar varje anrop, från två av sidans egna källor. Ett `fetch`- / `XMLHttpRequest`-anrop går via insamlarens patch och har metod, headrar, status och body. Varje annan laddning (dokumentet, skript, stilar, bilder, typsnitt) kommer från sidans Resource Timing-buffert med tid och storlek, men utan headrar eller body, och på Safari utan status; Network-fliken anger detta på varje sådan rad.

En `driver.wait()` är en rad som namnges efter vad den väntade på, med de kommandon som dess villkor skickade nästlade under den i stället för en rad per pollning; se [Väntan](/docs/devtools/wdio/trace-mode#waits).

Insamlaren på sidan registreras vid dokumentets start via BiDi (`script.addPreloadScript`), så att varje sida instrumenterar sig själv innan något av dess egna skript körs; utan BiDi faller den tillbaka på att injicera en `<script>` efter varje navigering. Den spelar in sidans **DOM-mutationsström** och en element- / tillgänglighetsögonblicksbild per kommando, så att en trace innehåller tillräckligt för att återskapa den levande DOM:en vid varje steg (mappning per navigering) — det är detta som driver spelarens DOM-tidsresa och A11y-flik i stället för en uppspelning med bara skärmbilder.

</TabItem>
<TabItem value="python" label="Python">

Det finns inga prototyper att patcha, så Python-adaptern omsluter den enda metod som varje kommando passerar, plus seleniums vänteloop:

- **`WebDriver.execute()`** - den enda flaskhals som varje kommando passerar. Elementmetoder delegerar också till den (`self._parent.execute`), så `click`, `send_keys` och `text` fångas av samma omslag utan att elementklasserna rörs.
- **`WebDriverWait.until()` / `until_not()`** - en väntan är en loop på klientsidan som `execute` bara ser som sina pollningar, så den patchas också: den blir en rad som namnges efter vad den väntade på, med de kommandon som dess villkor skickade nästlade under den, och en väntan som får timeout är en misslyckad rad med `TimeoutException`. Se [Väntan](/docs/devtools/wdio/trace-mode#waits).
- **Sessionsuppsättning** - vid det första verkliga kommandot registreras drivern, metadata skickas, och BiDi, insamlaren och screencast aktiveras.
- **`quit()`** - fångas upp innan sessionen rivs ner, så att screencast kodas och de sista bildrutorna töms medan drivern fortfarande finns.

Konsol, JavaScript-undantag och nätverk strömmas över seleniums BiDi-lager (4.44+), som adaptern aktiverar åt dig genom att injicera capability `webSocketUrl` i `newSession`-anropet. Där drivern inte exponerar någon BiDi alls (Safari, och varje session som Appium betjänar) fyller den injicerade sidinsamlaren Network-fliken i stället, från två av sidans egna källor. Ett `fetch`- / `XMLHttpRequest`-anrop går via dess patch och har metod, headrar, status och body. Varje annan laddning kommer från dokumentets Resource Timing-buffert med tid och storlek, men utan headrar eller body, och på Safari utan status.

**DOM-mutationsströmmen** kommer från samma insamlare på webbläsarsidan som i JavaScript, registrerad vid dokumentets start via BiDi så att en sida instrumenterar sig själv innan något av dess egna skript körs. Med BiDi inaktiverat (`DEVTOOLS_BIDI=0`) injiceras insamlaren per dokument med en `<script>` i stället. På Chrome pushas screencast av webbläsaren över en egen CDP-websocket — separat från sessionens kommandokanal, vilket är det som gör en riktig bildrutström säker när en Selenium-session inte är trådsäker.

</TabItem>
</Tabs>

## Mobil (Appium) {#mobile-appium}

Appium-sessioner fångas i live- och trace-läge, i båda språken. En mobilwebbläsarsession fångas som en desktopsession; en native-app får kommandon, skärmbilder och elementdata från plattformens XML-träd, utan DOM: i trace-läge byggs varje åtgärds elementlista och tillgänglighetsträd från appens sidkälla, läst bredvid dess skärmbild, vilket på iOS står för merparten av insamlingens kostnad. Python-adaptern skickar sidkällan till dashboardens backend, som bygger dem när den skriver trace-filen. Den här adaptern avgör utifrån capabilities vid start, så en hybridapps webview-del fångas som om den fortfarande vore native (bara WebdriverIO-tjänsten följer kontextbyten).

Prova med `pnpm demo:selenium:mobile` (JavaScript) eller `pnpm demo:python:mobile` (Python), körda från roten av en byggd utcheckning av devtools-repot (uppsättningssteg i [Köra ett exempel](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` kör iOS-specen, och `DEVTOOLS_MOBILE=web` styr enhetens egen webbläsare. Förutsättningarna finns i [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md); se [sidan Mobiltestning](/docs/devtools/mobile) för den fullständiga mobilreferensen. En native-apps nätverk fångas när sessionen sätter `appium:intercept: true` och Appium kör pluginet appium-interceptor; se [Nätverk för native-appar](/docs/devtools/mobile#native-app-network).

## Begränsningar {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Begränsning | Detalj |
|-----------|--------|
| Omkörning av enskilda Cucumber-steg | Cucumbers filter `--name` riktar sig mot scenarier, inte enskilda Gherkin-steg. Dashboardens omkörning per steg är inaktiverad under Cucumber. |
| Förbehåll för headless-läge | `headless: true` injicerar `--headless=old`; `--headless=new` ger helsvarta CDP-bildrutor i screencast. |
| Initial viewport | Dashboardens iframe för ögonblicksbilder faller tillbaka på 1280×800 tills den första navigeringen är klar och insamlaren på webbläsarsidan rapporterar den verkliga viewporten. |
| Parallella workers | Jest/Vitest-workerprocesser läser var och en in pluginet och rapporterar som en separat körning, så dashboarden behåller bara den senaste workerns tillstånd. Kör seriellt (`--runInBand`) för en enda dashboardkörning. |
| Safari i live-läge | Safari levererar syntetisk inmatning bara till sitt främsta fönster och rapporterar ändå framgång, så inmatning som skickas medan ett annat fönster ligger framför når ingenting. På Safari öppnar pluginet dashboarden bakom webbläsaren och tar fram sessionens eget fönster före varje elementklick, tangentinmatning, clear eller submit. Trace-läget öppnar inget fönster och påverkas inte. |

</TabItem>
<TabItem value="python" label="Python">

| Begränsning | Detalj |
|-----------|--------|
| Ingen skärmbild, video eller Allure-bifogning per test | **Trace-arkiv** per test stöds (`--devtools-trace-granularity test`), men JavaScript-adapterns alternativ `screenshot` och `video` per test och dess inline-bifogning via `allure-js-commons` saknar motsvarighet i Python - arkiven är artefakterna. |
| Omförsöksmedveten kvarhållning försämras | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` och `retain-on-failure-and-retries` accepteras men beter sig exakt som `retain-on-failure`: inget över protokollet bär ett försöksnummer, så ett test som körs om skriver över sitt eget tidigare utfall. Backend loggar försämringen. |
| Node krävs i alla lägen | Backend är en Node-applikation - den serverar sidinsamlaren, bär händelseströmmen och bygger trace-arkivet - så Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ måste finnas även i trace-läge, där inget fönster öppnas. Adaptern hittar eller startar den åt dig. |
| Webbläsaralternativen är dina | Det finns inget `headless`-alternativ; konfigurera Chrome via seleniums eget `Options`-objekt som du normalt skulle göra. |
| Video i live-läge kräver ffmpeg | Utan `ffmpeg` på `PATH` hoppas kodningen av `.webm` över med en varning snarare än ett fel. Trace-läget kodar ingen - dess bildrutor går in i filmremsan - så det behöver aldrig ffmpeg. |

</TabItem>
</Tabs>