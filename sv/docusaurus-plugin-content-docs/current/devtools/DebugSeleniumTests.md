---
id: debug-selenium-tests
title: Felsök Selenium-tester
description: "Felsök Selenium WebDriver-tester i JavaScript eller Python med pytest genom att spela upp varje kommandos sida, skärmbild, nätverksanrop och konsolutdata, både på din dator och i CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Ett misslyckat Selenium-test ger dig en stackspårning, till exempel ett `NoSuchElementException` eller en väntan som överskridit tidsgränsen, men inte hur sidan såg ut, vilket anrop som misslyckades eller vad webbläsarens konsol sa i just det ögonblicket. [WebdriverIO DevTools](/docs/devtools) registrerar allt detta för varje WebDriver-kommando i ett Selenium-test, i JavaScript (Mocha, Jest, Cucumber eller ett vanligt skript) och Python (pytest eller ett vanligt skript). Använd **live-läge** för att följa ett misslyckat test, granska varje steg och köra om det på din dator, och **trace-läge** för att spara en uppspelningsbar fil för varje fel i CI. Du behöver inte skriva om dina tester eller byta till WebdriverIO.

## Felsök ett misslyckat Selenium-test i Python med pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Python-användare installerar `selenium-devtools-py` från PyPI, inte npm-paketet `@wdio/selenium-devtools`. Hela flödet består av tre kommandon, och dina testfiler förblir som de är:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` öppnar instrumentpanelen medan testerna körs. I CI lägger du i stället till `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` för att spara en uppspelningsbar trace för varje misslyckat test. Välj **Python** i flikarna nedan för detaljer om varje steg.

## Konfigurera DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Installera adaptern:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Importera den högst upp i din testfil. Under Mocha, Jest och Cucumber är den enda raden all konfiguration som behövs; adaptern hittar testköraren och dess tester på egen hand.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

Adaptern kräver Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ och `selenium-webdriver` 4.8 eller senare. Konfigurationerna för Jest, Cucumber och vanliga skript finns på sidan [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Installera adaptern och sedan instrumentpanelens backend en gång:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Under pytest behöver inget läggas till i dina testfiler. Detta är ett vanligt Selenium-test:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

Adaptern kräver Python 3.10+, `selenium>=4.44` samt Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ på `PATH`, eftersom instrumentpanelens backend är en Node-applikation. Konfigurationen för vanliga skript finns på sidan [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Felsök ett misslyckat test på din dator {#debug-a-failing-test-on-your-machine}

Kör testet som misslyckas:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

DevTools-instrumentpanelen öppnas i ett nytt webbläsarfönster och fylls på medan testet körs. När körningen är klar:

1. Välj det misslyckade testet i sidofältet. Listan **Actions** visar dess WebDriver-kommandon i den ordning de kördes, och det som misslyckades är markerat.
2. Välj ett kommando. Webbläsarpanelen visar sidan som den såg ut efter det kommandot, så att du kan se om elementet du väntade på fanns där, var dolt eller täcktes över.
3. Använd flikarna längst ned för att hitta orsaken:

| Du vill veta | Titta på |
| --- | --- |
| Felet och raden som orsakade det | **Errors**, sedan **Source** för att se testkoden |
| Vilka argument det valda kommandot anropades med och vad det returnerade | **Log** |
| Om ett API-anrop misslyckades eller returnerade något oväntat | **Network**, välj sedan ett anrop för att se dess headers, status och tidsåtgång |
| Om appen loggade ett fel eller kastade ett undantag | **Console** |

4. Åtgärda testet eller appen och klicka sedan på ▶ på testets rad för att köra om enbart det testet. Omkörningen startar en ny process, så den kör din redigerade kod, och rapporterar till samma fönster.

Assertions, från `node:assert` i JavaScript och vanlig `assert` under pytest, får egna rader med förväntat och faktiskt värde, så ett felaktigt värde syns i listan bredvid kommandona som läste det.

## Felsök ett test som lyckas lokalt men misslyckas i CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI har ingen skärm att öppna en instrumentpanel på, så registrera i stället en trace och behåll bara de tester som misslyckades.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Konfigurera adaptern en gång i en modul som dina testfiler importerar, och växla till trace-läge endast i CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

Importera den modulen i varje testfil i stället för `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Modulen körs en gång oavsett hur många testfiler som importerar den, och innan den första drivrutinen skapas, vilket är då adaptern läser sina inställningar.

</TabItem>
<TabItem value="python" label="Python">

Ange trace-inställningarna på kommandoraden i CI. Att ange en granularitet eller en policy aktiverar trace-läge automatiskt:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Traces skrivs till en `test-results/`-mapp bredvid testfilerna. Ett test som lyckas skriver ingenting, så en grön körning lämnar inget att ladda upp. Ladda upp mapparna som en build-artefakt. På GitHub Actions:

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

För att öppna dina traces laddar du ned artefakten, packar upp den och kör:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[Trace-spelaren](/docs/devtools/trace-player) listar varje test med dess utfall, med misslyckanden först. Den har samma flikar som instrumentpanelen, plus DOM-tidsresor, fliken **A11y** och elementöverlägget, som kopierar en fungerande locator för varje element som testet rörde vid, samt en filmremsa av körningen som du kan bläddra i. För att öppna en trace utan att installera något, släpp mappen på [trace.webdriver.io](https://trace.webdriver.io); filen läses i din webbläsarflik och laddas inte upp någonstans.

Traces maskerar lösenordsfält samt headers `Authorization`, `Cookie` och `Set-Cookie` som standard. Lägg till [hemligheter](/docs/devtools/dashboard#secret-redaction) för andra värden, som API-tokens, innan du delar en trace: inställningen `secrets` i JavaScript, `--devtools-secret-env <NAME>` under pytest.

## Felsök ett instabilt test {#debug-a-flaky-test}

Ett instabilt (flaky) test misslyckas i en körning och lyckas i nästa. Jämför de två körningarna i stället för att läsa två loggar sida vid sida.

På din dator håller du muspekaren över det misslyckade testets rad och klickar på bugg-och-play-ikonen bredvid ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behåller den misslyckade körningen, kör om testet och öppnar fliken **Compare** med båda körningarna justerade kommando för kommando, inklusive deras konsol och nätverk. Det första kommandot där de skiljer sig åt markeras. Detta fungerar för både JavaScript och Python.

I CI kör du om misslyckade tester och behåller trace för varje test som behövde köras om:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Ändra policyn i `test/devtools.js` från föregående avsnitt:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Kör sedan Mocha med omförsök:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Varje försök skriver sin egen mapp, med suffixet `-retry1` på omförsöket, så att du kan öppna det misslyckade försöket bredvid det som lyckades. Bevarande som tar hänsyn till omförsök är verifierat med Mocha; övriga policyer listas under [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

Python-adaptern vet inte vilket försök av ett test den registrerar, så de omförsöksmedvetna policyerna beter sig som `retain-on-failure`: ett test som misslyckades och sedan lyckades vid ett omförsök sparas inte. För att fånga ett instabilt test i CI, behåll varje tests trace i de körningar där du letar efter det:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Lämna över ett fel till en kodagent {#hand-a-failure-to-a-coding-agent}

Varje trace innehåller `transcript.md`, en Markdown-sammanfattning av testets kommandon med deras selektorer, värden och fel. Peka din agent mot det misslyckade testets trace och be den läsa `transcript.md` först, eller klicka på **Copy** på spelarens flik **Transcript** för att klistra in transkriptet och de aktuella felen i en chatt.

## Felsökning {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Adaptern kunde inte hitta Chrome att öppna instrumentpanelens fönster i. Körningen fortsätter; öppna den utskrivna URL:en i valfri webbläsare.

**Instrumentpanelens fönster försöker öppnas i CI.** Använd trace-läge i CI enligt ovan. För att behålla live-läge utan fönster, sätt `openUi: false` i `DevTools.configure()` (JavaScript) eller `DEVTOOLS_OPEN=0` (Python).

**En Python-körning registrerar ingenting.** Registrering är opt-in: ange `--devtools` eller `--devtools-trace`, eller sätt `devtools = true` i din pytest-konfiguration. Kontrollera att Node.js finns på `PATH`, eftersom backenden behövs även i trace-läge, och kör `selenium-devtools backend-path` för att se om backenden är installerad.

**Två rader visas för ett test.** `DevTools.startTest()` och `DevTools.endTest()` är endast avsedda för vanliga skript. Under Mocha, Jest eller Cucumber vet adaptern redan var varje test börjar och slutar; ta bort anropen.

## Nästa steg {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): alla inställningar för JavaScript och Python, samt konfigurationerna för Jest, Cucumber och vanliga skript.
- [Trace Mode](/docs/devtools/wdio/trace-mode): vad en trace innehåller och hur granularitet och bevarande fungerar.
- [Trace Player](/docs/devtools/trace-player): spelarens flikar, kortkommandon och delbara länkar.
- [Mobile Testing](/docs/devtools/mobile): felsök Appium-tester på Android och iOS.
- [Allure Integration](/docs/devtools/allure): bifoga traces till en Allure-rapport.