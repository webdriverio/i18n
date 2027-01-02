---
id: dashboard
title: Instrumentpanelen
description: "Följ testkörningar live i DevTools-instrumentpanelen, kör om enskilda tester eller sviter och konfigurera instrumentpanelens fönster och backend."
---

Live-läget öppnar DevTools-gränssnittet i ett externt webbläsarfönster och strömmar din testkörning i realtid. Det är den interaktiva motsvarigheten till [Trace Mode](/docs/devtools/wdio/trace-mode), som hoppar över gränssnittet och i stället skriver en portabel offline-artefakt. Live-läget är aktiverat som standard (`mode: 'live'`), så det räcker att köra dina WebdriverIO-tester för att starta instrumentpanelen.

När du kör dina tester öppnas DevTools-gränssnittet automatiskt i ett externt webbläsarfönster och testerna börjar köras direkt med visualisering i realtid. När den första körningen är klar kan du använda uppspelningsknapparna för att köra om enskilda tester eller sviter, och stoppknappen för att avbryta pågående tester när som helst.

## Vad instrumentpanelen visar {#what-the-dashboard-shows}

- **Live-förhandsvisning av webbläsaren** — se webbläsaren som testas medan kommandon körs.
- **Testförlopp** — sviter och tester uppdateras medan de körs.
- **Kommandokörning** — varje åtgärd strömmas in när den sker. En väntan visas så snart den startar, som en rad med de kommandon som dess villkor utfärdar inkapslade under den; se [Waits](/docs/devtools/wdio/trace-mode#waits). I WebdriverIO visas även en sidladdning eller ett klick (`url`, `navigateTo`, `click`, `elementClick`) så snart det startar, så att en långsam första sida inte lämnar listan tom. En rad som fortfarande körs visar "running" i stället för sin varaktighet tills den avslutas.
- **Arbetsbänksflikar** — Actions och Metadata, plus Source, Log, Console, Network och Errors (var och en märkt med ett antal), samt Compare efter en [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Funktioner i live-läget {#live-mode-features}

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** — Förhandsvisningar av webbläsaren i realtid med möjlighet att köra om tester
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — Ta en ögonblicksbild av ett misslyckat test, kör om det och jämför de två körningarna sida vid sida
- **[Console Logs](/docs/devtools/wdio/console-logs)** — Fånga och inspektera webbläsarens konsolutdata
- **[Network Logs](/docs/devtools/wdio/network-logs)** — Övervaka API-anrop och nätverksaktivitet
- **[Metadata](/docs/devtools/wdio/metadata)** — Sessionens capabilities, miljö och tidsåtgång per webbläsarsession
- **[TestLens](/docs/devtools/wdio/testlens)** — Navigera till källkoden med intelligent kodnavigering
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** — Fungerar med Mocha, Jasmine och Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — Automatisk videoinspelning av webbläsarsessioner

## Maskering av lösenord {#password-masking}

Sidan som en körning spelar upp visar aldrig vad som skrevs i ett lösenordsfält, varken i live- eller trace-läge, på alla fyra adaptrarna. Insamlaren ersätter värdet i varje `<input type="password">` med `••••`, en fast platshållare som döljer dess längd, innan det lämnar webbläsaren: i DOM-ankaret, i fälttillståndsposterna och i varje mutation av `value`-attributet, tangenttryckning för tangenttryckning. Ett fält som en visa-lösenord-knapp har gjort om till ett textfält förblir maskerat. Ett tomt fält förblir tomt, och alla andra fält (text, e-post, sök, textareor, redigerbara områden) registreras som de skrevs.

Samma inställning tar bort det inskrivna lösenordet från rader, nätverk, konsol och trace, utan att det behöver listas: se [Secret redaction](#secret-redaction). Raden som skrev det visar `setValue("#password", "••••")`.

`maskSelectors` maskerar mer av den uppspelade sidan: texten, värdet samt attributen `aria-label`, `title`, `alt` och `placeholder` för varje element som en CSS-selektor matchar, och för allt inuti det, oavsett om det är ett lösenord eller inte (ett kontonummer, en adress). A11y-fliken namnger ett sådant element `••••`, ett föräldraelements namn visar `••••` där den maskerade texten stod, och varken A11y-fliken eller elementlistan hittar något av dem via dess text. `maskInputs: false` stänger av lösenordsmaskeringen och den automatiska borttagningen; selektorer angivna i `maskSelectors` och värden listade i `secrets` gäller fortfarande.

| Alternativ | Värden | Standard | Beskrivning |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Maskera lösenordsfält på den uppspelade sidan, och ta bort det som skrevs i dem samt värden i autentiseringshuvuden och cookies från det som adaptern skickar och skriver. `false` registrerar dem som de skrevs (ett lösenords aktuella värde hålls ändå utanför DOM-ankaret). |
| `maskSelectors` | `string[]` | `[]` | CSS-selektorer vars träffar också får sin text och sitt värde maskerade på den uppspelade sidan. |

Python-adaptern tar samma alternativ som `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, ini-nycklarna `devtools_mask_inputs` / `devtools_mask_selectors`, eller `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Täcks inte** av sidmaskeringen: text som sidan själv visar, om den inte täcks av en post i `maskSelectors` (under en selektor spelas andra attribut än `value`, `aria-label`, `title`, `alt` och `placeholder`, till exempel `data-*` eller `href`, upp som de skrevs); ett fält som sidan skapar som `type="password"` och gör om till ett textfält innan insamlaren läser det; en policy som ändrats via Seleniums `configure()` efter att en drivrutin byggts, vilken gäller från nästa session; samt native-appar, som saknar DOM. Vad borttagningen lämnar kvar listas nedan.

## Borttagning av hemligheter {#secret-redaction}

**Lösenord och autentiseringsuppgifter tas bort som standard.** Innan ett test skriver i ett `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`) läser adaptern fältets typ och lägger, för ett lösenordsfält, till det inskrivna värdet i körningens borttagningsmängd, så att raden som skriver det redan bär `••••`, en fast platshållare som döljer dess längd. Därefter ersätts värdet i allt som adaptern skickar eller skriver: varje rad, resultat och fel (Actions-listan, stegtitlar när de skickats om, avsnitten Log och Errors), `transcript.md` och tracens action-händelser, konsolrader och fångad stdout, nätverks-URL:er, huvuden och kroppar, DOM-ankaret och varje mutation, element- och tillgänglighetsfångsterna, testkällan, svitträdet och körningens metadata. Oberoende av all inskrivning ersätts värdena för `Authorization`, `Proxy-Authorization`, `Cookie` och `Set-Cookie` i varje nätverksrads `headers`, `requestHeaders` och `responseHeaders` och därmed i tracens HAR, medan huvudnamnen behålls; varje cookies värde i en navigeringsrads `cookies` (`document.cookie`) ersätts, medan namnet behålls, och detsamma gäller `value` för varje cookie-objekt som ett kommando returnerar (`getCookies`). Allt detta följer `maskInputs`: `maskInputs: false` stänger av det tillsammans med sidmaskeringen.

Läsningen av fälttypen är en rundresa till drivrutinen per inskrivningskommando vars värde är 4 tecken eller längre och inte redan är känt, och den görs innan tangenterna skickas. WebdriverIO startar den i `beforeCommand` för den `elementSendKeys` som `setValue` / `addValue` utfärdar (genom att läsa elementets `type`-egenskap) utan att hålla kvar den hooken, och väntar på den först innan raden registreras; Selenium inväntar `getProperty('type')` på elementet innan `sendKeys` når drivrutinen; Nightwatch köar en `perform` före inskrivningskommandot som kör ett skript över den råa WebDriver-transporten och löser selektorn som en WebDriver-sökning gör: dess första träff, via anropets `using`-argument eller definitionens `locateStrategy`, annars klientens strategi (`useXpath()` / `useCss()` så som testet senast anropade dem, därefter inställningen `use_xpath`), endast CSS eller XPath; Python läser `getElementProperty` innan `sendKeysToElement` körs. Varje läsning är begränsad till 2 s. Ramar som JavaScript-adaptrarna skickar medan en läsning pågår hålls kvar tills alla pågående läsningar har avslutats, så att ingen kan bära ett lösenord innan det är känt. En läsning håller kvar ramar i högst 2 s; överlappande läsningar håller kvar dem tills den sista avslutas. Efter 1000 kvarhållna ramar släpps ytterligare ramar i stället för att hållas kvar. Kvarhållningen ligger i det fångstlager som alla tre JavaScript-adaptrarna delar, och den spelar roll där läsningen körs parallellt med inskrivningen (WebdriverIO). Selenium inväntar sin läsning innan `sendKeys` når drivrutinen. Python har ingen kvarhållning: dess läsning körs synkront före `sendKeysToElement` via den opatchade `execute`, och dess fångare håller inte kvar några ramar. En läsning som misslyckas eller når tidsgränsen, eller ett fält som adaptern inte kan hitta för att läsa (i Nightwatch ett som lokaliseras med en annan strategi än CSS eller XPath, eller utan selektor), räknas som ett lösenordsfält: det inskrivna värdet tas bort, eftersom det är det säkrare felet att ta bort ett värde som inte var ett lösenord, och körningen loggar en varning som inte nämner något värde. Nightwatchs `setPassword` tolkas som ett lösenord utan läsning. I Python läser en session vars läsning nådde tidsgränsen inte längre, eftersom den övergivna läsningen fortfarande ligger på sessionen, och det som skrivs därefter tas bort på samma sätt. Ett fält som inte svarar med någon typ alls (ett element som inte är en formulärkontroll) är inte ett lösenordsfält, utom i en WebdriverIO Appium-session för mobilwebb, vars direkta läsning inte kan skilja det svaret från ett misslyckat och därför tar bort värdet. Sessioner för native-appar hoppar över den i alla adaptrar; i en Appium-session för mobilwebb läser WebdriverIO direkt från drivrutinen i stället för via `browser`, precis som dess övriga sonderingar i hooks.

**`secrets` täcker alla andra värden**: en API-token, ett användarnamn, ett sessions-id, text som skrivits i ett fält som inte är ett lösenordsfält.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

En sträng är själva värdet. `{ env: 'NAME' }` läser värdet från den miljövariabeln när adaptern startar, så att en incheckad konfiguration namnger variabeln i stället för att innehålla värdet. Ett listat värde tas bort från början av körningen, inte först när det skrivs in. Seleniums `DevTools.configure()` läser om `secrets` och behåller de lösenord som redan är kända, såvida den inte sätter `maskInputs: false`.

Båda typerna matchas på samma sätt: ett värde inuti en längre sträng ersätts, liksom dess JSON-escapade, URL-kodade, formulärkodade och XML-escapade former (`SuperSecretPassword!` i en POST-kropp för inloggning är `SuperSecretPassword%21`, och `token&1234` i en native-apps sidkälla är `token&amp;1234`), en W3C Send Keys-nyttolast stavad med ett tecken per post (tas bort som den text den stavar, så att arrayen får platshållarens fyra poster), och ett värde som skrivits med specialtangenter som Shift nedtryckta mellan dess delar (`sendKeys('Super', Key.SHIFT, 'Secret')`), vars rad ersätts i sin helhet. Ett prefix av ett värde ersätts aldrig: ett inskrivet lösenords tangenttryckningar finns i dess eget fält, vars värde sidinsamlaren redan maskerar tangenttryckning för tangenttryckning, så ett attribut som `type="password"`, ett `id`, ett användarnamn eller en URL som börjar på samma sätt behålls. Ett värde som är kortare än 4 tecken efter trimning tas aldrig bort, eftersom en ersättning skulle skriva om orelaterad text i hela tracen; ett listat sådant hoppas över, liksom en variabel som inte är satt, och en varning anger antalet överhoppade poster, aldrig ett värde eller ett variabelnamn. Borttagningen körs i adaptern på den kopia som skickas eller skrivs, så testet och drivrutinen ser fortfarande det verkliga värdet; live-instrumentpanelen, en trace-zip eller `ndjson-directory` samt Python-adapterns arkiv (byggt av backend från det som adaptern skickade) täcks alla. Ett arkiv per spec eller per test som skrevs innan ett senare test skrev in ett lösenord skrivs om utan det när körningens traces slutförs, eftersom varje del innehåller hela spec-källan. En ram utan något att ta bort kopieras inte: genomgången allokerar bara de behållare som ligger på vägen till ett värde den ändrar.

| Alternativ | Värden | Standard | Beskrivning |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Värden som ersätts med `••••` i allt som instrumentpanelen och tracen tar emot, utöver det som `maskInputs` tar bort. |

Python-adaptern tar `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` och `--devtools-secret-env NAME` (båda kan upprepas), ini-nyckeln `devtools_secret_envs` (variabelnamn, ett per rad) eller `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Ett värde från `--devtools-secret` tas bort från de Run-all- och omkörningskommandon som instrumentpanelen håller, så en omkörning som startas från instrumentpanelen tar inte bort det: använd `--devtools-secret-env`, som en omkörning ärver via miljön, när omkörningar är viktiga. JavaScript-adaptrarna skickar sina Run-all- och omkörningskommandon i körningens metadata, som tas bort från som varje ram, så en hemlighet på deras kommandorad når Run-all och Rerun som `••••`: skicka den via en miljövariabel i stället.

**Täcks inte:**

- **Pixlar.** Skärmbilder, skärminspelningen, filmremsan och videon visar vad webbläsaren ritade.
- **Det som en live-körning skickade innan lösenordet skrevs in.** Instrumentpanelen har redan dessa ramar: spec-källan (skickas när testets första kommando körs, så ett lösenord skrivet som en literal visas i live-fliken Source), ett svitträd som innehåller testkod eller en stegtitel som nämner det tills det skickas om, samt inloggningssidans egen text. En trace skrivs i slutet och innehåller inget av detta.
- **Rå tangentbordsinmatning utan målelement**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` och Python `ActionChains`, som inte anger något fält att läsa. Lista värdet i `secrets`.
- **Värden som skrivs i fält som inte är lösenordsfält**, ett lösenordsfält som sidan gör om till ett textfält innan testet skriver, och, i Nightwatch, ett fält vars selektor först matchar ett annat element. Lista värdet i `secrets`; inget värde ersätts som ett tangenttryckningsprefix, så de delvärden som skrivs i ett fält som sidan inte maskerar finns kvar i dess värdemutationer.
- **Ett lösenord skrivet i delar i testkällan**, till exempel `sendKeys('Super', Key.SHIFT, 'Secret')`: den inskrivna raden tas bort, men källan behåller varje literal, och ingen enskild av dem är värdet. Lista värdet i `secrets` och skriv det från den variabeln, eller läs det från miljön.
- **Ett lösenord som skrivs i en native-app**, som saknar fälttyp att läsa.
- **En Allure-bilaga som skapats innan ett senare test skrev in lösenordet.** Ett tests trace, skärmbild och video bifogas när testet avslutas; arkivet på disk skrivs om i slutet av körningen, men kopian i Allure-resultaten gör det inte. Lista värdet i `secrets` för att få det borttaget från början.
- **Binär- och base64-data**: en bild, ett typsnitt, en base64-kropp på 256 tecken eller mer, och varje sträng under en `screenshot`-nyckel eller under en `data`-nyckel bredvid en `mimeType` (en lagrad stilmall), hur kort den än är, vilka lämnas orörda om inte någon av dem är exakt hemligheten, eftersom en kort hemlighet av en slump förekommer i base64 och en omskrivning skulle förstöra filen.
- **Andra kodningar** av värdet än de ovan, till exempel base64 i ett annat huvud än de fyra autentiseringshuvudena, eller HTML-entiteter.
- **Objektnycklar** i fångad data (en nyckel i en JSON-kropp) och filnamn, som behålls så att datan behåller sin struktur.
- **Terminalen.** Det som testköraren själv skriver ut tillhör testköraren, inte adaptern.

## Konfigurera instrumentpanelens fönster {#configuring-the-dashboard-window}

Alternativen `port`, `hostname` och `devtoolsCapabilities` styr DevTools-gränssnittets server och fönstret den öppnas i. Se [Configuration Reference](/docs/devtools/reference) för detaljer. I WebdriverIO startar launchern servern först och öppnar fönstret parallellt med det första testet, så att testerna inte behöver vänta på att fönstrets webbläsare startar; det som de skickar innan fönstret ansluter visas när det väl ansluter.

## Köra backend fristående {#running-the-backend-on-its-own}

Adaptrarna startar instrumentpanelens server i samma process, så normalt behöver du aldrig röra den. Den levereras också som en fristående binär, vilket är vad du vill ha när instrumentpanelen ska leva längre än en enskild körning - eller när testerna inte är skrivna i JavaScript, som med Python-adaptern (se sidan [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

Både formen `--port 8080` och `--port=8080` accepteras. `--port` är en *preferens*, inte ett löfte: om porten är upptagen binder servern en ledig port i stället för att misslyckas. Den skriver ut porten den faktiskt band, och det är den raden du ska läsa snarare än den port du bad om:

```
devtools-backend listening at http://localhost:3000
```

Python-adaptern ansluter till en server som redan lyssnar när `DEVTOOLS_PORT` är satt, i stället för att starta en andra. JavaScript-adaptrarna startar sin backend i samma process; använd deras `port`-alternativ för att välja port.

En andra binär, `show-trace`, öppnar ett trace-arkiv i offline-spelaren; samma spelare körs också som en webbsida på [trace.webdriver.io](https://trace.webdriver.io). Se [Trace Player](/docs/devtools/trace-player).