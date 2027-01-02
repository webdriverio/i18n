---
id: debug-nightwatch-tests
title: Felsök Nightwatch-tester
description: "Felsök Nightwatch.js-tester utan att ändra dem genom att spela upp varje kommandos sida, skärmbild, nätverksförfrågningar och konsolutdata, på din dator och i CI."
---

Ett misslyckat Nightwatch-test talar om vilket kommando eller vilken assertion som gick sönder, men inte hur sidan såg ut, vilken förfrågan som misslyckades eller vad webbläsarkonsolen sa i just det ögonblicket. [WebdriverIO DevTools](/docs/devtools) spelar in allt detta för varje Nightwatch-kommando, med en enda post i din Nightwatch-konfiguration och utan några ändringar i dina testfiler. Använd **live mode** för att följa ett misslyckat test, inspektera varje steg och köra om det på din dator, och **trace mode** för att spara en uppspelningsbar fil med fel i CI. Det fungerar med Nightwatchs `describe`/`it`- och exports-object-gränssnitt samt Cucumber, i webbläsare på dator och mobil och i Appium-appar. En native-app har ingen sida eller webbläsarkonsol, så där spelar DevTools i stället in varje stegs skärmbild och elementträd; se [Mobile Testing](/docs/devtools/mobile).

## Konfigurera DevTools {#set-up-devtools}

Installera adaptern:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Lägg till den i din konfiguration som `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` låter adaptern läsa nätverksförfrågningar från Chrome. `webSocketUrl: true` låter den ladda sin sidinspelare innan varje sidas egna skript körs, så att den uppspelade sidan är korrekt direkt efter en navigering. Adaptern kräver Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ och Nightwatch 3 eller senare. För Cucumber registrerar du även dess hooks enligt beskrivningen på sidan [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Dina tester förblir som de är. Detta är ett vanligt Nightwatch-test:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Felsök ett misslyckat test på din dator {#debug-a-failing-test-on-your-machine}

Kör testet som misslyckas:

```sh
npx nightwatch tests/login.js
```

DevTools-dashboarden öppnas i ett nytt webbläsarfönster och fylls på medan testet körs. Körningen förblir öppen när testerna är klara så att du kan titta på resultaten; stäng dashboard-fönstret för att avsluta den. Sedan:

1. Välj det misslyckade testet i sidofältet. Listan **Actions** visar dess kommandon i den ordning de kördes, och det som misslyckades är markerat.
2. Välj ett kommando. Webbläsarpanelen visar sidan som den såg ut efter det kommandot, så att du kan se om elementet du förväntade dig fanns där, var dolt eller övertäckt.
3. Använd flikarna längst ned för att hitta orsaken:

| Du vill veta | Titta på |
| --- | --- |
| Felet och raden som orsakade det | **Errors**, sedan **Source** för att se testkoden |
| Vad det valda kommandot anropades med och vad det returnerade | **Log** |
| Om ett API-anrop misslyckades eller returnerade något oväntat | **Network**, välj sedan en förfrågan för att se dess headers, status och tidsåtgång |
| Om appen loggade ett fel eller kastade ett undantag | **Console** |

4. Rätta testet eller appen och klicka sedan på ▶ på testets rad för att köra om endast det testet. Omkörningen startar Nightwatch igen med din konfiguration, så den kör din redigerade kod och rapporterar till samma fönster.

`browser.assert`- och `browser.verify`-kontroller, inklusive `.not`-varianter, är egna rader med förväntade och faktiska värden.

## Felsök ett test som passerar lokalt men misslyckas i CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI har ingen skärm att öppna en dashboard på, så spela in en trace i stället. Växla till trace mode endast i CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Detta skriver en trace per webbläsarsession till en `test-results/`-mapp bredvid dina tester. För Cucumber-scenarier och exports-object-gränssnittet kan du skriva en trace per test och bara behålla de misslyckade:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Med `describe`/`it`-gränssnittet signalerar Nightwatch starten av ett test bara en gång per fil, så en trace per test täcker hela filen och namnges efter dess första test. Behåll där standardinställningen med en trace per session.

Ladda upp mapparna som en build-artefakt. På GitHub Actions:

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

```sh
npx show-trace test-results/
```

[Trace-spelaren](/docs/devtools/trace-player) listar varje trace med dess utfall, med misslyckade först. Den har samma flikar som dashboarden, plus DOM-tidsresor, fliken **A11y** och elementöverlägget, som kopierar en CSS-locator som du kan klistra in i ett Nightwatch-kommando, samt en filmremsa av körningen som du kan bläddra i. För att öppna en trace utan att installera något, släpp mappen på [trace.webdriver.io](https://trace.webdriver.io); filen läses i din webbläsarflik och laddas inte upp någonstans.

Traces maskerar lösenordsfält samt headers `Authorization`, `Cookie` och `Set-Cookie` som standard. Lägg till alternativet [`secrets`](/docs/devtools/dashboard#secret-redaction) för andra värden, till exempel API-tokens, innan du delar en trace.

## Felsök ett instabilt test {#debug-a-flaky-test}

Ett instabilt (flaky) test misslyckas vid en körning och passerar vid nästa. Jämför de två körningarna i stället för att läsa två loggar sida vid sida.

På din dator hovrar du över det misslyckade testets rad och klickar på bugg-och-play-ikonen bredvid ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behåller den misslyckade körningen, kör om testet och öppnar fliken **Compare** med båda körningarna justerade kommando för kommando. Det första kommandot där de skiljer sig åt markeras, tillsammans med assertionens förväntade och mottagna värden.

I CI kör Nightwatchs `--retries` om ett test inom samma körning utan att meddela adaptern, så en trace kan inte behållas bara för att ett test behövde ett nytt försök: ett test som misslyckades och sedan passerade räknas som godkänt. För att fånga ett instabilt test i CI behåller du alla traces i de körningar där du letar efter det: utelämna `tracePolicy`, så att trace mode behåller allt, som i den första CI-konfigurationen ovan.

## Lämna över ett fel till en kodagent {#hand-a-failure-to-a-coding-agent}

Varje trace innehåller `transcript.md`, en Markdown-sammanfattning av testets kommandon med deras selektorer, värden och fel. Peka din agent mot det misslyckade testets trace och be den läsa `transcript.md` först, eller klicka på **Copy** på spelarens flik **Transcript** för att klistra in transkriptet och de misslyckade felen i en chatt.

## Felsökning {#troubleshooting}

**Fliken Network är tom.** Lägg till `'goog:loggingPrefs': { performance: 'ALL' }` i `desiredCapabilities` som visas i konfigurationen. För konsolmeddelanden och nätverksförfrågningar i realtid skickar du även `bidi: true` till `nightwatchDevtools()` med `webSocketUrl: true` i capabilities.

**Loggen säger `Could not find nightwatch config` och `test rerun will be unavailable`.** Knapparna ▶ och Preserve & Rerun startar Nightwatch igen med din konfigurationsfil, så adaptern måste kunna hitta den. Den använder filen som anges med `--config` (eller `-c`), annars den första `nightwatch.conf.*` i den aktuella mappen eller en mapp ovanför. Ange `--config` eller kör Nightwatch från en mapp på samma nivå som eller under konfigurationsfilen.

**Körningen avslutas inte när testerna är klara.** I live mode väntar körningen på att du stänger dashboard-fönstret. Tryck på Ctrl+C för att avsluta den och låta fönstret vara öppet, eller använd trace mode i CI.

## Nästa steg {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): alla alternativ, Cucumber-konfiguration, skärminspelningar och BiDi-insamling.
- [Trace Mode](/docs/devtools/wdio/trace-mode): vad en trace innehåller och hur granularitet och lagring fungerar.
- [Trace Player](/docs/devtools/trace-player): spelarens flikar, kortkommandon och delbara länkar.
- [Mobile Testing](/docs/devtools/mobile): felsök Appium-tester på Android och iOS.