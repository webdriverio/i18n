---
id: debug-webdriverio-tests
title: Felsök WebdriverIO-tester
description: "Ta reda på varför ett WebdriverIO-test misslyckas, på din egen dator eller bara i CI, genom att spela upp varje stegs sida, skärmbild, nätverksanrop och konsolutdata med DevTools."
---

Ett misslyckat WebdriverIO-test talar om vilket kommando eller vilken assertion som gick sönder, men inte hur sidan såg ut, vilket anrop som misslyckades eller vad webbläsarkonsolen visade i det ögonblicket. [WebdriverIO DevTools](/docs/devtools) registrerar allt detta för varje kommando. Använd **live-läge** för att följa ett misslyckat test, granska varje steg och köra om det på din dator, och **trace-läge** för att spara en uppspelningsbar fil av varje fel i CI. Det fungerar med Mocha, Jasmine och Cucumber, i webbläsare på dator och mobil samt i Appium-appar. En native-app har ingen sida eller webbläsarkonsol, så där registrerar DevTools i stället varje stegs skärmbild och elementträd; se [Mobile Testing](/docs/devtools/mobile).

## Konfigurera DevTools {#set-up-devtools}

Installera tjänsten:

```sh
npm install @wdio/devtools-service --save-dev
```

Lägg till den i din konfiguration:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Tjänsten kräver Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ och en webbläsarsession med WebDriver BiDi (Chrome 114+, Firefox 130+), vilket WebdriverIO aktiverar automatiskt. Alla alternativ finns på sidan [WebdriverIO DevTools](/docs/devtools/wdio).

## Felsök ett misslyckat test på din dator {#debug-a-failing-test-on-your-machine}

Kör specen som misslyckas:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

DevTools-dashboarden öppnas i ett nytt webbläsarfönster och fylls i medan testet körs. När körningen är klar:

1. Välj det misslyckade testet i sidofältet. Listan **Actions** visar testets kommandon i den ordning de kördes, och det som misslyckades är markerat.
2. Välj ett kommando. Webbläsarpanelen visar sidan som den såg ut efter kommandot, så att du kan se om elementet du förväntade dig fanns där, var dolt eller täckt.
3. Använd flikarna längst ned för att hitta orsaken:

| Du vill veta | Titta på |
| --- | --- |
| Felet och raden som orsakade det | **Errors**, sedan **Source** för att se testkoden |
| Vad det valda kommandot anropades med och vad det returnerade | **Log** |
| Om ett API-anrop misslyckades eller returnerade något oväntat | **Network**, välj sedan ett anrop för att se dess headers, status och tidsåtgång |
| Om appen loggade ett fel eller kastade ett undantag | **Console** |

4. Åtgärda testet eller appen och klicka sedan på ▶ på testets rad för att köra om endast det testet. Omkörningen startar en ny testprocess, så den kör din redigerade kod, och strömmas till samma fönster.

För att i stället stanna vid en viss punkt i testet och prova kommandon för hand, använd [`browser.debug()`](/docs/debugging#the-debug-command).

## Felsök ett test som går igenom lokalt men misslyckas i CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI har ingen skärm att öppna en dashboard på, så spela in en trace i stället. Växla till trace-läge endast i CI och behåll bara de tester som misslyckades:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

I slutet av varje worker skriver tjänsten ut sökvägen till varje trace som sparades:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Traces skrivs till en `test-results/`-mapp bredvid din WebdriverIO-konfiguration, eller i din `outputDir` om du har angett en. Ett test som går igenom skriver ingenting, så en grön körning lämnar inget att ladda upp. Ladda upp mappen som en build-artefakt. I GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

[Trace-spelaren](/docs/devtools/trace-player) listar varje test med dess utfall, misslyckade först. Den har samma flikar som dashboarden, plus DOM-tidsresor, fliken **A11y** för att kopiera en fungerande selektor och en filmremsa av körningen som du kan bläddra i. För att öppna en trace utan att installera något kan du släppa mappen på [trace.webdriver.io](https://trace.webdriver.io); filen läses i din webbläsarflik och laddas inte upp någonstans.

Traces maskerar som standard lösenordsfält samt headrarna `Authorization`, `Cookie` och `Set-Cookie`. Lägg till alternativet [`secrets`](/docs/devtools/dashboard#secret-redaction) för andra värden, till exempel API-tokens, innan du delar en trace.

## Felsök ett instabilt test {#debug-a-flaky-test}

Ett instabilt (flaky) test misslyckas vid en körning och går igenom vid nästa. Jämför de två körningarna i stället för att läsa två loggar sida vid sida.

På din dator håller du muspekaren över det misslyckade testets rad och klickar på ikonen med bugg och play bredvid ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behåller den misslyckade körningen, kör om testet och öppnar fliken **Compare** med båda körningarna uppradade kommando för kommando. Det första kommandot där de skiljer sig åt markeras, tillsammans med assertionens förväntade och faktiska värden.

I CI kör du om misslyckade tester en gång och ändrar policyn från föregående avsnitt så att den även behåller varje test som behövde en omkörning:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Varje försök skriver sin egen mapp, till exempel `test-results/login_e2e-logs-in-chrome/trace.zip` för det första försöket och `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` för omkörningen, så att du kan öppna det misslyckade försöket bredvid det som gick igenom. Omkörningar som anges med `specFileRetries` körs i en ny worker och spåras inte som omkörningar; använd ramverkets egna omkörningar (`mochaOpts.retries` eller `cucumberOpts.retry`). De övriga policyerna listas under [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Lämna över ett fel till en kodningsagent {#hand-a-failure-to-a-coding-agent}

Varje trace innehåller `transcript.md`, en Markdown-sammanfattning av testets kommandon med deras selektorer, värden och fel. Peka din agent mot det misslyckade testets mapp och be den läsa `transcript.md` först, eller klicka på **Copy** på spelarens flik **Transcript** för att klistra in transkriptet och de felande felmeddelandena i en chatt. Ange `traceFormat: 'ndjson-directory'` för att skriva trace som vanliga filer som agenten kan läsa utan att packa upp. [AI Agents](/docs/ai-agents) beskriver resten av den konfigurationen.

## Felsökning {#troubleshooting}

**`test-results/` är tom efter en körning som misslyckades.** Kontrollera att jobbet körs med `CI` satt, så att konfigurationen ovan väljer trace-läge, och leta efter raden `DevTools trace saved to` i utdata. Med `tracePolicy: 'retain-on-failure'` räknas ett test som misslyckades och sedan gick igenom vid en omkörning som godkänt och sparas inte; använd `'retain-on-failure-and-retries'` för att behålla det.

**Fliken Network är tom för en native-app.** En native-app har ingen sida att läsa anrop från, och Appium tillhandahåller inte WebDriver BiDi. Fånga appens trafik med pluginet appium-interceptor, som fungerar på Android med Appium 3, enligt beskrivningen i [Native app network](/docs/devtools/mobile#native-app-network). För Appium-sessioner ska du även ange `'wdio:enforceWebDriverClassic': true` i capability-blocket.

## Nästa steg {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): alla trace-alternativ, inklusive granularitet, lagring, skärmbilder och video.
- [Trace Player](/docs/devtools/trace-player): spelarens flikar, kortkommandon och delbara länkar.
- [Mobile Testing](/docs/devtools/mobile): felsök Appium-tester på Android och iOS.
- [Allure Integration](/docs/devtools/allure): bifoga traces till en Allure-rapport.
- [Debugging](/docs/debugging): `browser.debug()`, brytpunkter i IDE och profilering.