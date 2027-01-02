---
id: targets
title: அமர்வு இலக்குகள்
description: wdio session மூலம் ஒரு உலாவி, மொபைல் செயலி, டெஸ்க்டாப் செயலி, Electron செயலி அல்லது கிளவுட் சாதனத்தைத் திறக்கவும்.
---

`wdio session open` அமர்வைத் தொடங்குகிறது. முதல் argument இலக்கு ஆகும். `default` அமர்வையே மீண்டும் பயன்படுத்தவும். ஒரே நேரத்தில் இரண்டு அமர்வுகள் தேவைப்படும்போது மட்டும் `-s <name>` ஐ அனுப்பவும். இலக்குக்கு Appium, டெஸ்க்டாப் driver அல்லது கிளவுட் நற்சான்றுகள் தேவைப்படும்போது முதலில் `npx wdio session doctor <target>` ஐ இயக்கவும்.

Chrome, Android மற்றும் Electron players அனைத்தும் ஒரே [WebdriverIO demo app](https://github.com/webdriverio/native-demo-app) ஐ (Expo guinea pig, tag `v2.2.0`) இயக்குகின்றன. Chrome மற்றும் Electron ஒரு சாதாரண டெஸ்க்டாப் சாளரத்தில் உள்ளூர் Expo web server ஐப் பயன்படுத்துகின்றன. Android [v2.2.0 release apk](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`) ஐ நிறுவுகிறது. iOS v2.2.0 simulator செயலியை (`org.wdiodemoapp`) நிறுவி `touchId` ஐப் பயன்படுத்துகிறது. ஒவ்வொரு player-உம் கட்டளையைத் தட்டச்சு செய்கிறது, பின்னர் சாளரம் முடிவைக் காட்டுகிறது. சாளரத்தை மாற்றிய வரியைப் படிக்க, இடைநிறுத்தவும் அல்லது முந்தைய அல்லது அடுத்த கட்டளைக்குச் செல்லவும்.

பொதுவான பாதை: செயலியைத் திறந்து, `alice@webdriver.io` / `supersecret` ஆக உள்நுழைந்து, robot logo ("You found me!!!") ஐ அடைந்து, பின்னர் 9-துண்டு புதிரை முடிக்கவும். Chrome மற்றும் Electron கூடுதலாக Weather view-இல் ஒரு இருப்பிடத்தையும் இரவு நேரக் கடிகாரத்தையும் அமைக்கின்றன, WebdriverIO முகப்புப் பக்கத்தின் in-app WebView ஐத் திறக்கின்றன, மேலும் carousel ஐ இழுக்கின்றன. Android player native swipe திரையை அந்த robot வரை scroll செய்கிறது. நீங்கள் இப்போது இயக்கிய அமர்வு எதுவாக இருந்தாலும் அதன் Mocha spec ஐ `export` எழுதுகிறது.

<a id="postcard"></a>

## உலாவிகள்

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome headless ஆகத் திறக்கிறது. சாளரத்தைக் காட்ட `--headed` ஐச் சேர்க்கவும். Chrome, Firefox மற்றும் Edge நிறுவப்படாதபோது, முதல் பயன்பாட்டில் அவை பதிவிறக்கப்படுகின்றன. Safari க்கு macOS தேவை.

### Headless பயன்முறையில் User agent

Headless Chrome மற்றும் Edge தங்களை user agent-இல் `HeadlessChrome/<version>` என அடையாளப்படுத்துகின்றன. அதே உலாவியின் காணக்கூடிய சாளரம் `Chrome/<version>` ஐ அனுப்புகிறது. பல தளங்கள் headless token உடன் வரும் கோரிக்கைகளை மறுக்கின்றன: Akamai "Access Denied" என்று பதிலளிக்கிறது, Cloudflare "Just a moment..." என்று காட்டுகிறது. எந்தப் பக்க script-உம் இயங்குவதற்கு முன்பே, கோரிக்கையின் அடிப்படையில் அவை முடிவு செய்கின்றன. அதனால் அதே தளத்தைத் திறக்கும் ஒரு நபர் ஒருபோதும் காணாத தடுப்புப் பக்கத்தை ஒரு agent காண நேரிடும்.

எனவே ஒரு headless Chrome அல்லது Edge அமர்வு, அதே உலாவியின் காணக்கூடிய சாளரம் அனுப்பும் user agent ஐ அனுப்புகிறது. இது token ஐ மட்டுமே மாற்றுகிறது. இது automation ஐ மறைப்பதில்லை:

- `navigator.webdriver` `true` ஆகவே இருக்கும்.
- chromedriver-இன் சொந்த அடையாளக் குறிகள் இன்னும் பக்கத்தில் இருக்கும்.
- automation ஐச் சரிபார்க்கும் தளங்கள் அதை இன்னும் காணும்.

User agent மேலெழுதப்பட்டிருக்கும்போது, Chrome எந்த user agent client hints-ஐயும் அனுப்புவதில்லை, எனவே `navigator.userAgentData.brands` காலியாக இருக்கும். இந்த மேலெழுதலுக்கு WebDriver BiDi தேவை, எனவே `--no-bidi` உடன் திறக்கப்பட்ட அமர்வு headless user agent ஐயே வைத்திருக்கும்.

ஒரு குறிப்பிட்ட user agent ஐ அனுப்ப, அதை browser argument ஆக அனுப்பவும். அப்போது அமர்வு user agent ஐ மாற்றாது:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

ஒரு தளம் இன்னும் bot சரிபார்ப்பைக் காட்டினால், `--headed` உடன் காணக்கூடிய சாளரத்தை முயற்சிக்கவும். அதுவும் தடுக்கப்பட்டால், அந்தத் தளம் automated உலாவிகளை அனுமதிப்பதில்லை. சரிபார்ப்பைக் கடக்க முயல்வதற்குப் பதிலாக அதைத் தெரிவிக்கவும்.

Headed Chrome சாளரம் தனது tab strip மற்றும் address bar ஐ வைத்திருக்கிறது; அதன் மூலமே அதை Electron சாளரத்திலிருந்து வேறுபடுத்தி அறியலாம். `--viewport 1280x800` ஒரு சாதாரண உலாவிப் பக்கம். Web-இல் செயலி இடது sidebar ஐப் பயன்படுத்துகிறது. WebdriverIO logo அந்த sidebar-இன் மேற்பகுதியில் உள்ளது. உருப்படிகள் Home, Weather, Web, Login, Forms, Swipe, Drag, Perms மற்றும் Data. முகப்புத் திரை iOS மற்றும் Android உடன் browser மற்றும் desktop ஐயும் பட்டியலிடுகிறது.

Weather `navigator.geolocation` மற்றும் `Date` ஐப் படிக்கிறது. `geolocation 35.6762 139.6503` என்பது Tokyo. இது அடுத்த load-இல் பொருந்தும், எனவே `click "aria/Weather"` க்கு முன் `reload` ஐ இயக்கவும். பின்னர் widget Tokyo, 21° மற்றும் மழையைக் காட்டும். `emulate clock 2026-06-21T23:30:00Z` அதே card ஐ பகல் வானிலிருந்து இரவு வானுக்கு மாற்றி, கடிகாரத்தை 11:30 PM ஆக அமைக்கிறது. இரண்டாவது `emulate clock` முதலாவதை மாற்றிவிடும்.

WebView tab செயலிக்குள் `https://webdriver.io/` ஐ ஏற்றுகிறது. Login சுமார் 1.5 வினாடிகள் காத்திருந்து, பின்னர் `Success` மற்றும் `You are logged in!` என்ற உரையுடன் ஒரு dialog ஐத் திறக்கிறது. அந்தக் காத்திருப்பு திரையில் இருக்கும்போது LOGIN பொத்தான் 200×50 ஆரஞ்சு control ஆகவே இருக்கும். `dialog accept` dialog ஐ மூடுகிறது. `swipe` மொபைலுக்கு மட்டுமே. Carousel ஐ பக்கம் மாற்ற `[data-testid=Carousel]` ஐ `aria/Next card` மீது இருமுறை இழுக்கவும். பதிவுசெய்யப்பட்ட web build `document` மீது `pointerup` ஐக் கேட்கிறது, எனவே இழுத்தல் carousel-இல் தொடங்கி, carousel க்கு வெளியே உள்ள `Next card` மீது pointer ஐ விடலாம். `scroll down --px 560` WebdriverIO robot ஐக் காட்சிக்குக் கொண்டுவருகிறது. அதன் கீழுள்ள caption "You found me!!!". புதிர்த் துண்டுகள் `aria/drag-l2` முதல் `aria/drag-l3` வரை, பொருந்தும் `aria/drop-…` இலக்கில் விடப்படுகின்றன. Tray வரிசை `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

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

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` மற்றும் `l3` க்கு `drag` ஐ மீண்டும் செய்யவும்.

<SessionTarget id="browser" />

`--viewport 1280x720` ஆரம்ப அளவை அமைக்கிறது. `--arg` ஒரு browser argument ஐச் சேர்க்கிறது, அதைப் பலமுறை பயன்படுத்தலாம். `--profile <dir>` திறப்புகளுக்கு இடையே ஒரு profile ஐ வைத்திருக்கிறது.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android மற்றும் iOS

Android மற்றும் iOS, Appium 3 மூலம் இயங்குகின்றன. `doctor android` காணாமல் போன server அல்லது driver ஐ நிறுவல் கட்டளையுடன் தெரிவிக்கிறது.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. நிறுவப்பட்ட Android package `--package` மற்றும் `--activity` ஐப் பயன்படுத்துகிறது. Mobile web ஒரு செயலிக்குப் பதிலாக `--browser chrome` அல்லது `--browser safari` ஐப் பயன்படுத்துகிறது. `--appium-url http://127.0.0.1:4723/` ஏற்கனவே இயங்கும் server உடன் இணைகிறது. `bs://…` போன்ற கிளவுட் செயலி URL `--app` ஆக அப்படியே அனுப்பப்படுகிறது, அது உள்ளூர் கோப்பாகக் கருதப்படுவதில்லை.

<a id="native-boarding-pass"></a>

### Native demo செயலி

Emulator அல்லது சாதனத்தில் அதே guinea pig v2.2.0 apk ஆகும்:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` எட்டு நிமிடங்கள் வரை காத்திருக்கிறது. செயலி பயன்படுத்தக்கூடியதாவதற்கு முன் UiAutomator2 ஒரு server ஐ நிறுவி instrumentation ஐத் தொடங்குகிறது, இது ஒரு உலாவியைத் தொடங்குவதை விட மெதுவானது. முதல் கோரிக்கை மீண்டும் முயற்சிக்கப்படுவதில்லை: மீண்டும் முயற்சித்தால், முதலாவது இன்னும் நிறுவிக்கொண்டிருக்கும்போதே அதே சாதனத்தில் இரண்டாவது Appium அமர்வு தொடங்கிவிடும். `tap "~Login"`, `fill`, பின்னர் `tap "~button-LOGIN"` அதே மின்னஞ்சல் மற்றும் கடவுச்சொல்லுடன் உள்நுழைகிறது. சிறிய திரையில் LOGIN பொத்தான் fold-க்குக் கீழே இருக்கும், எனவே அந்த tap-க்கு முன் `~Login-screen` ஐ scroll செய்யவும். `dialog accept` வெற்றி alert ஐ மூடுகிறது, மேலும் அந்த alert திரையில் வந்த பிறகே அது இயங்க வேண்டும். Alert உரை `Success` / `You are logged in!`.

கைரேகைப் பொத்தான் `~button-biometric`. கைரேகை பதிவுசெய்யப்பட்ட பிறகே அது login form-இல் இருக்கும், எனவே இந்த player அதைத் தட்டுவதில்லை. `exec -e "await browser.fingerPrint(1)"` system prompt-க்குப் பதிலளிக்கிறது (`fingerPrint` Android-க்கு மட்டுமே; அதற்கு `wdio session` subcommand எதுவும் இல்லை).

`tap "~Webview"` என்பது `https://webdriver.io/` இன் in-app WebView. ஒரு-CPU software emulator-இல் LOADING label க்குப் பிறகு WebView renderer `libmonochrome`-இல் `SIGTRAP` உடன் செயலிழக்கிறது, பக்கம் ஒருபோதும் வரையப்படுவதில்லை. Player அந்த tab ஐத் தொடுவதில்லை.

`tap "~Swipe"` carousel ஐத் திறக்கிறது. `swipe left` அதைப் பக்கம் மாற்றுவதில்லை: carousel `react-native-reanimated-carousel` ஆகும், UIAutomator swipe முதல் card-க்கே திரும்பிவிடுகிறது. Scroll view மீது `mobile: swipeGesture` இன் `exec` ஐ மீண்டும் மீண்டும் இயக்குவதே robot மற்றும் "You found me!!!" caption ஐக் கொண்டுவருகிறது. கீழ் விளிம்பிலிருந்து முழுத்திரை `swipe up` அதற்குப் பதிலாக Android-இன் screenshot UI ஐத் திறக்கிறது. `drag "~drag-l2" "~drop-l2"` (மற்றும் மற்ற எட்டு ஜோடிகள், tray வரிசையில்) புதிரை முடிக்கிறது. கடைசி frame ஒன்றுசேர்க்கப்பட்ட robot மற்றும் retry control ஆகும்.

`-s android` இந்த அமர்வை உலாவி அமர்வுடன் சேர்த்து வைத்திருக்கிறது. இது ஒரே அமர்வாக இருக்கும்போது `-s android` ஐ விட்டுவிடவும். `open` apk மூலம் ஏற்கனவே நிறுவப்பட்ட package மற்றும் activity ஐப் பயன்படுத்துகிறது, பதிவுசெய்யப்பட்ட கைரேகை தொடர்ந்திருக்க `--no-reset` உடன். `"~Login"` என்பது tab-இன் accessibility label. `wait` native அமர்வுக்குப் பொருந்தாது.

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

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` மற்றும் `l3` க்கு `drag` ஐ மீண்டும் செய்யவும்.

<SessionTarget id="android" />

### iOS simulator

அதே திரைகள் v2.2.0 simulator build-இல் உள்ளன, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). அதை unzip செய்து, boot செய்யப்பட்ட simulator-இல் `wdiodemoapp.app` ஐ நிறுவவும் (`xcrun simctl install booted`). Bundle id `org.wdiodemoapp`. அந்த binary ஒரு iPhone Simulator செயலி (arm64, iOS 15.1 அல்லது புதியது). அதற்கு macOS மற்றும் Xcode தேவை. இந்தப் பக்கத்தில் iOS player இல்லை.

Login, swipe மற்றும் drag Android போன்ற அதே accessibility labels ஐப் பயன்படுத்துகின்றன. `swipe left` simulator-இல் இயக்கப்படவில்லை. Android apk-இல் அது இந்த carousel ஐப் பக்கம் மாற்றுவதில்லை. Biometric அழைப்பு `fingerPrint` அல்ல, `browser.touchId(true)`. `touchId` க்கு `appium:allowTouchIdEnroll` capability `true` ஆக அமைக்கப்பட வேண்டும் (அதை `--capabilities` உடன் அனுப்பவும்). Login form ஐத் திறப்பதற்கு முன் simulator-இல் Touch ID ஐப் பதிவுசெய்யவும், இல்லையெனில் biometric பொத்தான் மறைந்தே இருக்கும்.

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

மற்ற எட்டுத் துண்டுகளுக்கும், Android போன்ற அதே tray வரிசையில் `drag` ஐ மீண்டும் செய்யவும்.

## டெஸ்க்டாப் செயலிகள்

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` க்கு macOS தேவை. `windows` க்கு Windows தேவை. `--app Root` டெஸ்க்டாப்புடன் இணைகிறது. நிறுவப்பட்ட Windows செயலி அதன் application id மூலம் பெயரிடப்படுகிறது, எடுத்துக்காட்டாக `--app Microsoft.WindowsCalculator`. ஒரு path அல்லது `.exe` கோப்பாகத் தீர்மானிக்கப்படுகிறது.

<a id="launch-console"></a>

## Electron, Tauri மற்றும் Dioxus

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Service package தானே அமர்வைத் தொடங்காவிட்டால், `open tauri ./my-app` மற்றும் `open dioxus ./my-app` க்கு அவற்றின் driver `PATH`-இல் இருக்க வேண்டும். `DISPLAY` அல்லது `WAYLAND_DISPLAY` இல்லாத Linux-இல், Xvfb அல்லது weston ஐ நிறுவவும். Electron classic WebDriver protocol-இலேயே இருக்கிறது. செயலிக்கு ஒரு flag ஐ அனுப்ப `--app-arg` ஐப் பயன்படுத்தவும், சூழல் தேவைப்படும்போது `--app-arg=--no-sandbox` உட்பட. `-` உடன் தொடங்கும் மதிப்பு `=` ஐப் பயன்படுத்த வேண்டும், இல்லையெனில் strict parser அதைத் தனி option ஆகக் கருதும்.

நீங்கள் திறக்கும் directory-இல் `electron` மற்றும் `@wdio/electron-service` ஐ நிறுவவும். `main.js` `import` ஐப் பயன்படுத்துகிறது, எனவே அந்த directory-இன் `package.json` க்கு `"type": "module"` தேவை (அல்லது கோப்புக்கு `main.mjs` எனப் பெயரிடவும்). சிறிய display title bar ஐத் திரைக்கு வெளியே வைக்காமல் இருக்க, சாளரத்தை work area அளவுக்கு அமைக்கவும்:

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

கீழே உள்ள open கட்டளை renderer sandbox ஐ முடக்குவதில்லை. சில Linux containers போன்று, sandbox உடன் Electron ஐத் தொடங்க முடியாத சூழலில் மட்டும் `--app-arg=--no-sandbox` ஐச் சேர்க்கவும். Electron player அதே Expo URL ஐ address bar இல்லாத 1280×800 சாளரத்தில் ஏற்றுகிறது. Logo, sidebar, weather card, login card, carousel மற்றும் புதிர் உலாவியுடன் பொருந்துகின்றன. `-s electron` என்பது உலாவி demo-வுடன் சேர்த்துப் பயன்படுத்தப்படும் அமர்வுப் பெயர். Electron classic protocol-இலேயே இருப்பதால், `geolocation` மற்றும் `emulate clock` BiDi-க்குப் பதிலாக Chromedriver மூலம் செல்கின்றன. வெற்றி dialog தவிர, Weather க்கு முன் `reload` உட்பட, கட்டளைகள் Chrome உடன் பொருந்துகின்றன. Linux-இல், `dialog accept` native alert ஐ ஏற்றுக்கொள்கிறது, ஆனால் bubble வரையப்பட்டே இருக்கும். அந்த bubble பக்கத்தின் பகுதி அல்ல, எனவே பிந்தைய click அதை அடைய முடியாது. பதிவு `window.alert` ஐ in-page dialog ஆல் மாற்றி `click "aria/OK"` ஐ இயக்குகிறது. காத்திருக்கும்போது LOGIN பொத்தான் 200×50 ஆரஞ்சு control ஆகவே இருக்கும். Carousel, scroll மற்றும் புதிர் Chrome போன்ற அதே கட்டளைகளைப் பயன்படுத்துகின்றன.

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

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` மற்றும் `l3` க்கு `drag` ஐ மீண்டும் செய்யவும்.

<SessionTarget id="electron" />

## கிளவுட் சாதனங்கள்

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` என்பது `browserstack`, `saucelabs`, `testingbot` அல்லது `testmu`. Provider-இன் username மற்றும் access key ஐ export செய்யவும். `doctor <provider>` அவை அமைக்கப்பட்டுள்ளனவா எனச் சரிபார்க்கிறது, மதிப்புகளை அச்சிடுவதில்லை. சோதிக்கப்படும் செயலி உங்கள் கணினியில் இருக்கும்போது `--tunnel true` provider-இன் tunnel ஐத் தானாகத் தொடங்குகிறது: BrowserStack Local, Sauce Connect, TestingBot Tunnel அல்லது LambdaTest Tunnel. ஒவ்வொன்றுக்கும் அதன் package உங்கள் project-இல் தேவை (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), மேலும் TestingBot tunnel க்கு Java-வும் தேவை. `--tunnel <name>` அந்தப் பெயரில் tunnel ஐத் தொடங்குகிறது. `--tunnel external` எதையும் தொடங்காது: tunnel ஐ நீங்களே இயக்கும்போது இதைப் பயன்படுத்தவும், உங்கள் tunnel இயங்கும் பெயரை அனுப்ப `--tunnel-name <name>` ஐப் பயன்படுத்தவும்.

பெயர் இல்லாத `--tunnel true` tunnel-க்கு உருவாக்கப்பட்ட பெயரை (`wdio-session-<id>`) வழங்குகிறது, எனவே இரண்டு அமர்வுகள் தற்செயலாக ஒரு tunnel ஐப் பகிர்ந்துகொள்வதில்லை. ஒரே process-இல் ஒரே tunnel பெயரைக் குறிப்பிடும் அமர்வுகள் அதைப் பகிர்ந்துகொள்கின்றன, அவற்றில் கடைசியானது மூடப்பட்ட பிறகு அது நிறுத்தப்படுகிறது. ஒவ்வொரு CLI அமர்வும் அதன் சொந்த daemon process-இல் இயங்கி தனது சொந்த tunnel ஐத் தொடங்குகிறது, எனவே ஒரே நேரத்தில் இயங்கும் CLI அமர்வுகளுக்கு வெவ்வேறு tunnel பெயர்களைக் கொடுக்கவும். BrowserStack Local உருவாக்கப்பட்ட பெயரில் `force` இல்லாமல் தொடங்குகிறது, எனவே ஒரே நேரத்தில் இயங்கும் பெயரிடப்படாத அமர்வுகள் ஒவ்வொன்றும் தனது சொந்த tunnel ஐ வைத்திருக்கின்றன. பெயரிடப்பட்ட BrowserStack tunnel (`--tunnel <name>` அல்லது `--tunnel-name <name>`) `force` உடன் தொடங்குகிறது, இது தொடங்குவதற்கு முன் அதே key-இல் இயங்கும் மற்ற Local instances ஐ BrowserStack நிறுத்தச் செய்கிறது; அவை பழையவையாக இருக்கும்போது மட்டுமே பெயரிடப்பட்ட tunnel ஐப் பயன்படுத்தவும்.

## ஒரு WebdriverIO config

`open` ஒரு இலக்குப் பெயருக்குப் பதிலாக config கோப்பு மற்றும் capability index ஐ ஏற்கலாம்:

```sh
npx wdio session open ./wdio.conf.ts 0
```

உங்கள் project-இல் `tsx` இருக்கும்போது TypeScript config அதன் மூலம் ஏற்றப்படுகிறது. `tsx` விருப்பமானது: அது இல்லாமல் config Node type stripping அல்லது jiti மூலம் ஏற்றப்படுகிறது, மேலும் ஏற்றத் தவறும் config நிறுவல் வரியுடன் `MISSING_DEPENDENCY` ஐத் தெரிவிக்கிறது.

`--hostname`, `--port`, `--path` மற்றும் `--protocol` ஏற்கனவே இயங்கும் WebDriver endpoint-க்கு அமர்வைச் சுட்டுகின்றன. அமர்வை மூடுவது அந்த endpoint ஐ நிறுத்துவதில்லை.

## சிக்கல் தீர்த்தல்

| செய்தி | என்ன செய்வது |
| --- | --- |
| `MISSING_DEPENDENCY` | பிழையில் பெயரிடப்பட்ட package ஐ நிறுவவும். `doctor <target>` அதே நிறுவல் வரியை அச்சிடுகிறது. Electron க்கு நீங்கள் திறக்கும் directory-இல் `@wdio/electron-service` மற்றும் `electron` தேவை. |
| `MISSING_APPIUM_DRIVER` | பிழையிலிருந்து `npx appium driver install …` வரியை இயக்கவும். |
| `MISSING_BINARY` | பெயரிடப்பட்ட driver ஐ (`tauri-driver` அல்லது `wdio-dioxus-driver`) `PATH`-இல் வைக்கவும். |
| `MISSING_CREDENTIALS` | பிழையில் பெயரிடப்பட்ட variables ஐ export செய்யவும். |
| `NOT_SUPPORTED` | `macos` macOS-க்கு மட்டுமே, `windows` Windows-க்கு மட்டுமே. `swipe` மொபைலுக்கு மட்டுமே. Chrome மற்றும் Electron-இல், `[data-testid=Carousel]` ஐ `aria/Next card` மீது இழுக்கவும். |
| `No dialog open.` | Alert திறந்திருக்கவில்லை. Android-இல், `dialog accept` க்கு முன் வெற்றி alert தெரியும் வரை காத்திருக்கவும். Linux Electron-இல் `acceptAlert` க்குப் பிறகும் native bubble வரையப்பட்டே இருந்து, dialog இல்லை எனத் தெரிவிக்கலாம். Player அதற்குப் பதிலாக in-page dialog மற்றும் `click "aria/OK"` ஐப் பயன்படுத்துகிறது. |
| `The instrumentation process cannot be initialized` | UiAutomator2 நேரத்திற்குள் கேட்கத் தொடங்கவில்லை. Server ஐ நிறுவ 180s வரை எடுத்துக்கொண்ட பிறகு, அந்த launch-க்கு அமர்வு 240s அனுமதிக்கிறது. Software emulator-இல், ஒரு CPU மற்றும் 720×1280 skin v2.2.0 apk ஐ முகப்புத் திரை வரை கொண்டுசெல்கிறது. இரண்டு CPU களுடன் 1080×2400 image `system_server` ஐ ANR ஆக்குகிறது, server ஒருபோதும் கேட்பதில்லை. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Appium இன்னும் அமர்வை உருவாக்கிக்கொண்டிருந்தபோது client கைவிட்டது. Android மற்றும் iOS அந்த முதல் கோரிக்கைக்கு 480s காத்திருக்கின்றன, அதை மீண்டும் அனுப்புவதில்லை. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` உலாவி அமர்வுகளுக்கானது. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` Android அழைப்பு. iOS `browser.touchId` ஐப் பயன்படுத்துகிறது. |
| `App not found:` | இருக்கும் apk path ஐ அனுப்பவும், அல்லது ஏற்கனவே நிறுவப்பட்ட செயலிக்கு `--package` மற்றும் `--activity` ஐப் பயன்படுத்தவும். |
| `Pass --package <id>.` | Android-இல் `deeplink` க்கு `--package` தேவை. |

## அடுத்த படிகள்

- [Snapshots and refs](/docs/session/snapshots) — `open` க்குப் பிறகு திரையைப் படிக்கவும்
- [Commands](/docs/session-commands) — ஒவ்வொரு `open` flag-உம்
- [wdio session](/docs/session) — இயல்புநிலை loop