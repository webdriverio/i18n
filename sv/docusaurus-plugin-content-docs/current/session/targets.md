---
id: targets
title: Sessionsmål
description: Öppna en webbläsare, en mobilapp, en skrivbordsapp, en Electron-app eller en molnenhet med wdio session.
---

`wdio session open` startar sessionen. Det första argumentet är målet. Återanvänd sessionen `default`. Ange `-s <name>` bara när du behöver två sessioner samtidigt. Kör först `npx wdio session doctor <target>` när målet kräver Appium, en skrivbordsdrivrutin eller molnuppgifter.

Chrome-, Android- och Electron-spelarna styr samma [WebdriverIO-demoapp](https://github.com/webdriverio/native-demo-app) (Expo-testappen, tagg `v2.2.0`). Chrome och Electron använder en lokal Expo-webbserver i ett vanligt skrivbordsfönster. Android installerar [v2.2.0-versionens apk](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). iOS installerar simulatorappen v2.2.0 (`org.wdiodemoapp`) och använder `touchId`. Varje spelare skriver kommandot, och sedan visar fönstret resultatet. Pausa, eller stega till föregående eller nästa kommando, för att läsa raden som ändrade fönstret.

Den gemensamma vägen är: öppna appen, logga in som `alice@webdriver.io` / `supersecret`, nå robotlogotypen ("You found me!!!") och lägg sedan klart pusslet med 9 bitar. Chrome och Electron ställer dessutom in en plats och en nattklocka i vyn Weather, öppnar appens inbyggda WebView med WebdriverIO:s startsida och drar i karusellen. Android-spelaren scrollar den inbyggda svepskärmen fram till roboten. `export` skriver en Mocha-spec av den session du precis har styrt.

<a id="postcard"></a>

## Webbläsare {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome öppnas headless. Lägg till `--headed` för att visa fönstret. Chrome, Firefox och Edge laddas ner vid första användningen om de inte är installerade. Lokal Safari kräver macOS. Safari i molnet eller på distans fungerar från vilken värd som helst.

### User agent i headless-läge {#user-agent-in-headless-mode}

Headless Chrome och Edge identifierar sig som `HeadlessChrome/<version>` i user agent-strängen. Ett synligt fönster i samma webbläsare skickar `Chrome/<version>`. Många webbplatser avvisar förfrågningar med headless-token: Akamai svarar "Access Denied" och Cloudflare visar "Just a moment...". De avgör detta utifrån förfrågan, innan något sidskript körs. En agent skulle då se en blockeringssida som en person som öppnar samma webbplats aldrig får.

En headless Chrome- eller Edge-session skickar därför den user agent som ett synligt fönster i samma webbläsare skulle skicka. Detta ändrar bara token. Det döljer inte automatiseringen:

- `navigator.webdriver` förblir `true`.
- chromedrivers egna markörer finns fortfarande på sidan.
- Webbplatser som letar efter automatisering ser den fortfarande.

Medan user agent är åsidosatt skickar Chrome inga user agent client hints, så `navigator.userAgentData.brands` är tom. Åsidosättningen kräver WebDriver BiDi, så en session som öppnas med `--no-bidi` behåller headless-user agent.

För att skicka en specifik user agent anger du den som ett webbläsarargument. Sessionen lämnar då user agent orörd:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

Om en webbplats fortfarande visar en botkontroll, prova ett synligt fönster med `--headed`. Om även det blockeras släpper webbplatsen inte in automatiserade webbläsare. Rapportera det i stället för att försöka ta dig förbi kontrollen.

Ett synligt Chrome-fönster behåller sitt flikfält och sin adressrad, och det är så du skiljer det från ett Electron-fönster. `--viewport 1280x800` är en vanlig webbläsarsida. På webben använder appen ett vänstersidofält. WebdriverIO-logotypen finns högst upp i det sidofältet. Posterna är Home, Weather, Web, Login, Forms, Swipe, Drag, Perms och Data. Startskärmen listar webbläsare och skrivbord bredvid iOS och Android.

Weather läser `navigator.geolocation` och `Date`. `geolocation 35.6762 139.6503` är Tokyo. Det gäller vid nästa inläsning, så kör `reload` före `click "aria/Weather"`. Widgeten visar då Tokyo, 21° och regn. `emulate clock 2026-06-21T23:30:00Z` växlar samma kort från dagshimmel till natthimmel och ställer klockan på 11:30 PM. Ett andra `emulate clock` ersätter det första.

Fliken WebView läser in `https://webdriver.io/` inuti appen. Login väntar ungefär 1,5 sekunder och öppnar sedan en dialogruta med texten `Success` och `You are logged in!`. LOGIN-knappen förblir en orange kontroll på 200×50 medan väntan visas på skärmen. `dialog accept` stänger dialogrutan. `swipe` finns bara för mobil. Dra `[data-testid=Carousel]` till `aria/Next card` två gånger för att bläddra i karusellen. Den inspelade webbversionen lyssnar efter `pointerup` på `document`, så dragningen kan starta på karusellen och pekaren kan släppas på `Next card`, som ligger utanför karusellen. `scroll down --px 560` tar fram WebdriverIO-roboten. Bildtexten under den är "You found me!!!". Pusselbitarna är `aria/drag-l2` till och med `aria/drag-l3`, och de släpps på motsvarande `aria/drop-…`-mål. Ordningen i brickan är `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

Upprepa `drag` för `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` och `l3`.

<SessionTarget id="browser" />

`--viewport 1280x720` anger den ursprungliga storleken. `--arg` lägger till ett webbläsarargument och kan upprepas. `--profile <dir>` behåller en profil mellan öppningar.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android och iOS {#android-and-ios}

Android och iOS körs via Appium 3. `doctor android` rapporterar en saknad server eller drivrutin tillsammans med installationskommandot.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Ett installerat Android-paket använder `--package` och `--activity`. Mobilwebb använder `--browser chrome` eller `--browser safari` i stället för en app. `--appium-url http://127.0.0.1:4723/` ansluter till en server som redan körs. En app-URL i molnet, till exempel `bs://…`, skickas vidare som `--app` och behandlas inte som en lokal fil.

<a id="native-boarding-pass"></a>

### Inbyggd demoapp {#native-demo-app}

På en emulator eller en enhet är samma testapp v2.2.0-apk:n:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` väntar i upp till åtta minuter. UiAutomator2 installerar en server och startar instrumentering innan appen går att använda, och det tar längre tid än att starta en webbläsare. Den första förfrågan görs inte om: ett nytt försök skulle starta en andra Appium-session på samma enhet medan den första fortfarande installeras. `tap "~Login"`, `fill` och sedan `tap "~button-LOGIN"` loggar in med samma e-postadress och lösenord. På en kort skärm ligger LOGIN-knappen nedanför den synliga delen, så scrolla `~Login-screen` före det trycket. `dialog accept` stänger framgångsmeddelandet, och det måste köras efter att meddelandet visas på skärmen. Meddelandets text är `Success` / `You are logged in!`.

Fingeravtrycksknappen är `~button-biometric`. Den finns i inloggningsformuläret bara efter att ett fingeravtryck har registrerats, så den här spelaren trycker inte på den. `exec -e "await browser.fingerPrint(1)"` besvarar systemprompten (`fingerPrint` finns bara för Android; det finns inget `wdio session`-underkommando för det).

`tap "~Webview"` är appens inbyggda WebView med `https://webdriver.io/`. På en mjukvaruemulator med en CPU dör WebView-renderaren med `SIGTRAP` i `libmonochrome` efter etiketten LOADING, och sidan ritas aldrig upp. Spelaren låter den fliken vara.

`tap "~Swipe"` öppnar karusellen. `swipe left` bläddrar inte i den: karusellen är `react-native-reanimated-carousel`, och ett UIAutomator-svep fjädrar tillbaka till det första kortet. En `exec` av `mobile: swipeGesture` på scrollvyn, upprepad, är det som tar fram roboten och bildtexten "You found me!!!". Ett helskärms-`swipe up` från nederkanten öppnar i stället Androids skärmdumpsgränssnitt. `drag "~drag-l2" "~drop-l2"` (och de övriga åtta paren, i brickans ordning) lägger klart pusslet. Den sista bildrutan är den ihopsatta roboten och knappen för att försöka igen.

`-s android` håller den här sessionen vid sidan av webbläsarsessionen. Ta bort `-s android` när det är den enda sessionen. `open` använder paketet och aktiviteten som redan installerats av apk:n, med `--no-reset` så att ett registrerat fingeravtryck finns kvar. `"~Login"` är flikens tillgänglighetsetikett. `wait` gäller inte för en inbyggd session.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

Upprepa `drag` för `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` och `l3`.

<SessionTarget id="android" />

### iOS-simulator {#ios-simulator}

Samma skärmar finns i simulatorversionen v2.2.0, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). Packa upp den och installera `wdiodemoapp.app` på en startad simulator (`xcrun simctl install booted`). Bundle-id är `org.wdiodemoapp`. Den binären är en iPhone Simulator-app (arm64, iOS 15.1 eller senare). Den kräver macOS och Xcode. Det finns ingen iOS-spelare på den här sidan.

Login, swipe och drag använder samma tillgänglighetsetiketter som Android. `swipe left` kördes inte på simulatorn. På Android-apk:n bläddrar det inte i den här karusellen. Det biometriska anropet är `browser.touchId(true)`, inte `fingerPrint`. `touchId` kräver att capability `appium:allowTouchIdEnroll` är satt till `true` (ange den med `--capabilities`). Registrera Touch ID på simulatorn innan du öppnar inloggningsformuläret, annars förblir den biometriska knappen dold.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

Upprepa `drag` för de övriga åtta bitarna, i samma brickordning som på Android.

## Skrivbordsappar {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` kräver macOS. `windows` kräver Windows. `--app Root` ansluter till skrivbordet. En installerad Windows-app anges med sitt program-id, till exempel `--app Microsoft.WindowsCalculator`. En sökväg eller en `.exe` tolkas som en fil.

<a id="launch-console"></a>

## Electron, Tauri och Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Utan appsökväg låter `open electron` (eller `open electron <dir>`, eller `--root-dir <dir>`) `@wdio/electron-service` hitta den paketerade appen utifrån katalogens Electron Forge- eller electron-builder-konfiguration. `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'` fungerar också i stället för en sökväg. En startpunkt kräver att paketet `electron` är installerat i rotkatalogen.

`open tauri ./my-app` och `open dioxus ./my-app` kräver att respektive drivrutin finns i `PATH`, om inte tjänstepaketet själv startar sessionen. På Linux utan `DISPLAY` eller `WAYLAND_DISPLAY`, installera Xvfb eller weston. Electron använder fortsatt det klassiska WebDriver-protokollet. Ange `--app-arg` för att skicka en flagga vidare till appen, inklusive `--app-arg=--no-sandbox` när miljön kräver det. Ett värde som börjar med `-` måste använda `=`, eftersom den strikta parsern annars behandlar det som ett eget alternativ.

Installera `electron` och `@wdio/electron-service` i katalogen du öppnar, och kör `doctor electron` från den projektkatalogen för att kontrollera båda. `main.js` använder `import`, så katalogens `package.json` behöver `"type": "module"` (eller döp filen till `main.mjs`). Anpassa fönstrets storlek efter arbetsytan så att en mindre skärm inte placerar namnlisten utanför skärmen:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

Öppningskommandot nedan inaktiverar inte renderarens sandlåda. Lägg bara till `--app-arg=--no-sandbox` när miljön inte kan starta Electron med sandlådan, till exempel i vissa Linux-containrar. Electron-spelaren läser in samma Expo-URL i ett fönster på 1280×800 utan adressrad. Logotypen, sidofältet, väderkortet, inloggningskortet, karusellen och pusslet är desamma som i webbläsaren. `-s electron` är sessionsnamnet som används bredvid webbläsardemon. Electron använder fortsatt det klassiska protokollet, så `geolocation` och `emulate clock` går via Chromedriver i stället för BiDi. Kommandona är desamma som för Chrome, inklusive `reload` före Weather, förutom framgångsdialogen. På Linux godkänner `dialog accept` det inbyggda meddelandet, men bubblan förblir utritad. Den bubblan är inte en del av sidan, så ett senare klick kan inte nå den. Inspelningen ersätter `window.alert` med en dialogruta på sidan och kör `click "aria/OK"`. LOGIN-knappen förblir en orange kontroll på 200×50 medan den väntar. Karusellen, scrollningen och pusslet använder samma kommandon som Chrome.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

Upprepa `drag` för `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` och `l3`.

<SessionTarget id="electron" />

## Molnenheter {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` är `browserstack`, `saucelabs`, `testingbot` eller `testmu`. Exportera leverantörens användarnamn och åtkomstnyckel. `doctor <provider>` kontrollerar att de är satta och skriver inte ut värdena. `--tunnel true` startar leverantörens tunnel automatiskt när appen som testas finns på din dator: BrowserStack Local, Sauce Connect, TestingBot Tunnel eller LambdaTest Tunnel. Var och en kräver sitt paket i ditt projekt (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), och TestingBot-tunneln kräver dessutom Java. `--tunnel <name>` startar tunneln under det namnet. `--tunnel external` startar ingenting: använd det när du kör tunneln själv, och ange `--tunnel-name <name>` för att skicka namnet som din tunnel körs under.

`--tunnel true` utan namn ger tunneln ett genererat namn (`wdio-session-<id>`), så att två sessioner inte delar tunnel av misstag. Sessioner i samma process som anger samma tunnelnamn delar på den, och den stoppas när den sista av dem stängs. Varje CLI-session körs i en egen daemonprocess och startar en egen tunnel, så ge samtidiga CLI-sessioner olika tunnelnamn. BrowserStack Local startar utan `force` under ett genererat namn, så samtidiga namnlösa sessioner behåller var sin tunnel. En namngiven BrowserStack-tunnel (`--tunnel <name>` eller `--tunnel-name <name>`) startar med `force`, vilket får BrowserStack att avsluta andra körande Local-instanser med samma nyckel innan den startar; använd en namngiven tunnel bara när de är inaktuella.

## En WebdriverIO-konfiguration {#a-webdriverio-config}

`open` kan ta en konfigurationsfil och ett capability-index i stället för ett målnamn:

```sh
npx wdio session open ./wdio.conf.ts 0
```

En TypeScript-konfiguration läses in med `tsx` när ditt projekt har det. `tsx` är valfritt: utan det läses konfigurationen in via Nodes typborttagning (type stripping) eller jiti, och en konfiguration som inte kan läsas in rapporterar `MISSING_DEPENDENCY` med en installationsrad.

`--hostname`, `--port`, `--path` och `--protocol` pekar sessionen mot en WebDriver-slutpunkt som redan körs. Att stänga sessionen stoppar inte den slutpunkten.

## Felsökning {#troubleshooting}

| Meddelande | Vad du gör |
| --- | --- |
| `MISSING_DEPENDENCY` | Installera paketet som nämns i felet. `doctor <target>` skriver ut samma installationsrad. Electron kräver `@wdio/electron-service` och `electron` i katalogen du öppnar. |
| `MISSING_APPIUM_DRIVER` | Kör raden `npx appium driver install …` från felet. |
| `MISSING_BINARY` | Lägg den angivna drivrutinen (`tauri-driver` eller `wdio-dioxus-driver`) i `PATH`. |
| `MISSING_CREDENTIALS` | Exportera variablerna som nämns i felet. |
| `NOT_SUPPORTED` | `macos` finns bara för macOS och `windows` bara för Windows. `swipe` finns bara för mobil. I Chrome och Electron, dra `[data-testid=Carousel]` till `aria/Next card`. |
| `No dialog open.` | Meddelandet är inte öppet. På Android, vänta tills framgångsmeddelandet syns innan `dialog accept`. I Electron på Linux kan den inbyggda bubblan förbli utritad efter `acceptAlert` och ändå rapportera att ingen dialog finns. Spelaren använder i stället en dialogruta på sidan och `click "aria/OK"`. |
| `The instrumentation process cannot be initialized` | UiAutomator2 började inte lyssna i tid. Sessionen tillåter 240 s för den starten, efter upp till 180 s för att installera servern. På en mjukvaruemulator tar en CPU och ett 720×1280-skal v2.2.0-apk:n till startskärmen. En avbild på 1080×2400 med två CPU:er ger ANR i `system_server` och servern lyssnar aldrig. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Klienten gav upp medan Appium fortfarande skapade sessionen. Android och iOS väntar 480 s på den första förfrågan och skickar den inte igen. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` är avsett för webbläsarsessioner. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` är Android-anropet. iOS använder `browser.touchId`. |
| `App not found:` | Ange en apk-sökväg som finns, eller använd `--package` och `--activity` för en app som redan är installerad. |
| `Pass --package <id>.` | `deeplink` kräver `--package` på Android. |

## Nästa steg {#next-steps}

- [Ögonblicksbilder och referenser](/docs/session/snapshots) — läs av skärmen efter `open`
- [Kommandon](/docs/session-commands) — alla flaggor för `open`
- [wdio session](/docs/session) — standardloopen