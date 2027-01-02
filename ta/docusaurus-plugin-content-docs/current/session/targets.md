---
id: targets
title: அமர்வு இலக்குகள்
description: wdio session மூலம் உலாவி, மொபைல் ஆப், டெஸ்க்டாப் ஆப், Electron ஆப் அல்லது கிளவுட் சாதனத்தைத் திறக்கவும்.
---

`wdio session open` அமர்வைத் தொடங்குகிறது. முதல் argument இலக்கைக் குறிக்கிறது. `default` அமர்வையே மீண்டும் பயன்படுத்தவும். ஒரே நேரத்தில் இரண்டு அமர்வுகள் தேவைப்படும்போது மட்டும் `-s <name>` ஐக் கொடுக்கவும். இலக்குக்கு Appium, டெஸ்க்டாப் driver அல்லது கிளவுட் credentials தேவைப்பட்டால், முதலில் `npx wdio session doctor <target>` ஐ இயக்கவும்.

Chrome, Android மற்றும் Electron players அனைத்தும் ஒரே [WebdriverIO demo app](https://github.com/webdriverio/native-demo-app) ஐ இயக்குகின்றன (Expo guinea pig, tag `v2.2.0`). Chrome மற்றும் Electron ஒரு சாதாரண டெஸ்க்டாப் சாளரத்தில் உள்ளூர் Expo web server ஐப் பயன்படுத்துகின்றன. Android [v2.2.0 release apk](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`) ஐ நிறுவுகிறது. iOS v2.2.0 simulator ஆப்பை (`org.wdiodemoapp`) நிறுவி `touchId` ஐப் பயன்படுத்துகிறது. ஒவ்வொரு player உம் கட்டளையைத் தட்டச்சு செய்கிறது, பின்னர் சாளரம் அதன் முடிவைக் காட்டுகிறது. சாளரத்தை மாற்றிய வரியைப் படிக்க, இடைநிறுத்தவும் அல்லது முந்தைய அல்லது அடுத்த கட்டளைக்குச் செல்லவும்.

பொதுவான பாதை இதுதான்: ஆப்பைத் திறந்து, `alice@webdriver.io` / `supersecret` ஆக உள்நுழைந்து, robot லோகோவை அடையவும் ("You found me!!!"), பின்னர் 9-துண்டு puzzle ஐ முடிக்கவும். Chrome மற்றும் Electron கூடுதலாக Weather view இல் ஒரு இருப்பிடத்தையும் இரவு நேரக் கடிகாரத்தையும் அமைக்கின்றன, WebdriverIO முகப்புப் பக்கத்தின் in-app WebView ஐத் திறக்கின்றன, மேலும் carousel ஐ இழுக்கின்றன. Android player அந்த robot வரை native swipe திரையை scroll செய்கிறது. நீங்கள் இப்போது இயக்கிய அமர்வு எதுவானாலும், அதற்கான Mocha spec ஐ `export` எழுதுகிறது.

<a id="postcard"></a>

## உலாவிகள் {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome இயல்பாக headless ஆகத் திறக்கிறது. சாளரத்தைக் காட்ட `--headed` ஐச் சேர்க்கவும். Chrome, Firefox மற்றும் Edge நிறுவப்படவில்லை என்றால், முதல் பயன்பாட்டின்போது அவை பதிவிறக்கப்படுகின்றன. உள்ளூர் Safari க்கு macOS தேவை. கிளவுட் அல்லது remote Safari எந்த host இலிருந்தும் வேலை செய்யும்.

### Headless பயன்முறையில் User agent {#user-agent-in-headless-mode}

Headless Chrome மற்றும் Edge, user agent இல் தங்களை `HeadlessChrome/<version>` என அடையாளப்படுத்துகின்றன. அதே உலாவியின் தெரியும் சாளரம் `Chrome/<version>` ஐ அனுப்புகிறது. பல தளங்கள் headless token உள்ள கோரிக்கைகளை மறுக்கின்றன: Akamai "Access Denied" எனப் பதிலளிக்கிறது, Cloudflare "Just a moment..." எனக் காட்டுகிறது. எந்தப் பக்க script உம் இயங்குவதற்கு முன்பே, கோரிக்கையை வைத்தே அவை முடிவு செய்கின்றன. இதனால், அதே தளத்தைத் திறக்கும் ஒரு நபர் ஒருபோதும் காணாத block பக்கத்தை ஒரு agent காண நேரிடும்.

எனவே, headless Chrome அல்லது Edge அமர்வு, அதே உலாவியின் தெரியும் சாளரம் அனுப்பும் user agent ஐயே அனுப்புகிறது. இது token ஐ மட்டுமே மாற்றுகிறது. இது automation ஐ மறைப்பதில்லை:

- `navigator.webdriver` `true` ஆகவே இருக்கும்.
- chromedriver இன் சொந்த அடையாளக் குறிகள் பக்கத்தில் அப்படியே இருக்கும்.
- automation ஐச் சரிபார்க்கும் தளங்கள் அதை இன்னும் கண்டறியும்.

User agent மேலெழுதப்பட்டிருக்கும்போது, Chrome எந்த user agent client hints ஐயும் அனுப்பாது, எனவே `navigator.userAgentData.brands` காலியாக இருக்கும். இந்த override க்கு WebDriver BiDi தேவை, எனவே `--no-bidi` உடன் திறக்கப்பட்ட அமர்வு headless user agent ஐயே வைத்திருக்கும்.

ஒரு குறிப்பிட்ட user agent ஐ அனுப்ப, அதை உலாவி argument ஆகக் கொடுக்கவும். அப்போது அமர்வு user agent ஐ மாற்றாது:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

ஒரு தளம் இன்னும் bot சரிபார்ப்பைக் காட்டினால், `--headed` உடன் தெரியும் சாளரத்தை முயற்சிக்கவும். அதுவும் தடுக்கப்பட்டால், அந்தத் தளம் தானியங்கு உலாவிகளை அனுமதிப்பதில்லை என்று பொருள். சரிபார்ப்பைக் கடக்க முயற்சிப்பதற்குப் பதிலாக அதைத் தெரிவிக்கவும்.

Headed Chrome சாளரத்தில் tab strip மற்றும் address bar அப்படியே இருக்கும்; அதை வைத்தே Electron சாளரத்திலிருந்து அதை வேறுபடுத்தலாம். `--viewport 1280x800` ஒரு சாதாரண உலாவிப் பக்கத்தைத் தருகிறது. வலையில் ஆப் இடது sidebar ஐப் பயன்படுத்துகிறது. WebdriverIO லோகோ அந்த sidebar இன் மேற்பகுதியில் உள்ளது. அதிலுள்ள உருப்படிகள் Home, Weather, Web, Login, Forms, Swipe, Drag, Perms மற்றும் Data. முகப்புத் திரை iOS மற்றும் Android உடன் உலாவி மற்றும் டெஸ்க்டாப்பையும் பட்டியலிடுகிறது.

Weather, `navigator.geolocation` மற்றும் `Date` ஐப் படிக்கிறது. `geolocation 35.6762 139.6503` என்பது Tokyo. இது அடுத்த முறை பக்கம் ஏற்றப்படும்போதுதான் பொருந்தும், எனவே `click "aria/Weather"` க்கு முன் `reload` ஐ இயக்கவும். அதன் பிறகு widget Tokyo, 21° மற்றும் மழையைக் காட்டும். `emulate clock 2026-06-21T23:30:00Z` அதே card ஐ பகல் வானத்திலிருந்து இரவு வானத்திற்கு மாற்றி, கடிகாரத்தை 11:30 PM ஆக அமைக்கிறது. இரண்டாவது `emulate clock` முதலாவதற்குப் பதிலாக அமையும்.

WebView tab, `https://webdriver.io/` ஐ ஆப்பிற்குள் ஏற்றுகிறது. Login சுமார் 1.5 வினாடிகள் காத்திருந்து, பின்னர் `Success` மற்றும் `You are logged in!` என்ற உரையுடன் ஒரு dialog ஐத் திறக்கிறது. அந்தக் காத்திருப்பு நேரம் முழுவதும் LOGIN பொத்தான் 200×50 ஆரஞ்சு control ஆகவே இருக்கும். `dialog accept` அந்த dialog ஐ மூடுகிறது. `swipe` மொபைலுக்கு மட்டுமே. Carousel இன் பக்கத்தை மாற்ற, `[data-testid=Carousel]` ஐ `aria/Next card` மீது இருமுறை இழுக்கவும். பதிவுசெய்யப்பட்ட web build, `document` இல் `pointerup` ஐக் கவனிக்கிறது; எனவே இழுத்தல் carousel இல் தொடங்கி, carousel க்கு வெளியே உள்ள `Next card` இல் pointer ஐ விடுவிக்கலாம். `scroll down --px 560` WebdriverIO robot ஐப் பார்வைக்குக் கொண்டுவருகிறது. அதன் கீழுள்ள தலைப்பு "You found me!!!". Puzzle துண்டுகள் `aria/drag-l2` முதல் `aria/drag-l3` வரை உள்ளன; ஒவ்வொன்றும் அதற்குப் பொருந்தும் `aria/drop-…` இலக்கில் விடப்படுகிறது. Tray வரிசை `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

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

`--viewport 1280x720` ஆரம்ப அளவை அமைக்கிறது. `--arg` ஒரு உலாவி argument ஐச் சேர்க்கிறது; இதைப் பலமுறை பயன்படுத்தலாம். `--profile <dir>` ஒவ்வொரு திறப்புக்கும் இடையே ஒரு profile ஐத் தக்கவைக்கிறது.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android மற்றும் iOS {#android-and-ios}

Android மற்றும் iOS, Appium 3 மூலம் இயங்குகின்றன. `doctor android` விடுபட்ட server அல்லது driver ஐ, அதற்கான நிறுவல் கட்டளையுடன் தெரிவிக்கிறது.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. ஏற்கனவே நிறுவப்பட்ட Android package க்கு `--package` மற்றும் `--activity` பயன்படுத்தப்படுகின்றன. மொபைல் வலைக்கு, ஆப்பிற்குப் பதிலாக `--browser chrome` அல்லது `--browser safari` பயன்படுத்தப்படுகிறது. `--appium-url http://127.0.0.1:4723/` ஏற்கனவே இயங்கும் server உடன் இணைகிறது. `bs://…` போன்ற கிளவுட் ஆப் URL, `--app` ஆக அப்படியே அனுப்பப்படுகிறது; அது உள்ளூர் கோப்பாகக் கருதப்படுவதில்லை.

<a id="native-boarding-pass"></a>

### Native demo ஆப் {#native-demo-app}

Emulator அல்லது சாதனத்தில், அதே guinea pig ஆப் v2.2.0 apk ஆக உள்ளது:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` எட்டு நிமிடங்கள் வரை காத்திருக்கிறது. ஆப் பயன்படுத்தக்கூடிய நிலைக்கு வருவதற்கு முன், UiAutomator2 ஒரு server ஐ நிறுவி instrumentation ஐத் தொடங்குகிறது; இது உலாவியைத் தொடங்குவதை விட மெதுவானது. முதல் கோரிக்கை மீண்டும் முயற்சிக்கப்படுவதில்லை: முதல் அமர்வு இன்னும் நிறுவிக்கொண்டிருக்கும்போதே, மறுமுயற்சி அதே சாதனத்தில் இரண்டாவது Appium அமர்வைத் தொடங்கிவிடும். `tap "~Login"`, `fill`, பின்னர் `tap "~button-LOGIN"` ஆகியவை அதே மின்னஞ்சல் மற்றும் கடவுச்சொல்லுடன் உள்நுழைகின்றன. சிறிய திரையில் LOGIN பொத்தான் தெரியும் பகுதிக்குக் கீழே இருக்கும், எனவே அந்த tap க்கு முன் `~Login-screen` ஐ scroll செய்யவும். `dialog accept` success alert ஐ மூடுகிறது; அந்த alert திரையில் தோன்றிய பிறகே இது இயங்க வேண்டும். Alert உரை `Success` / `You are logged in!`.

கைரேகைப் பொத்தான் `~button-biometric`. கைரேகை பதிவுசெய்யப்பட்ட பிறகே அது login படிவத்தில் தோன்றும், எனவே இந்த player அதை tap செய்வதில்லை. `exec -e "await browser.fingerPrint(1)"` system prompt க்குப் பதிலளிக்கிறது (`fingerPrint` Android க்கு மட்டுமே; இதற்கென `wdio session` subcommand இல்லை).

`tap "~Webview"` என்பது `https://webdriver.io/` இன் in-app WebView. ஒரு-CPU software emulator இல், LOADING label க்குப் பிறகு WebView renderer `libmonochrome` இல் `SIGTRAP` உடன் செயலிழந்துவிடுகிறது, பக்கம் ஒருபோதும் வரையப்படுவதில்லை. எனவே player அந்த tab ஐத் தவிர்க்கிறது.

`tap "~Swipe"` carousel ஐத் திறக்கிறது. `swipe left` அதன் பக்கத்தை மாற்றாது: carousel `react-native-reanimated-carousel` ஆகும், UIAutomator swipe செய்தால் அது முதல் card க்கே திரும்பிவிடும். Scroll view இல் `mobile: swipeGesture` ஐ `exec` மூலம் பலமுறை இயக்குவதே robot ஐயும் "You found me!!!" தலைப்பையும் காட்டுகிறது. கீழ் விளிம்பிலிருந்து முழுத்திரை `swipe up` செய்தால், அதற்குப் பதிலாக Android இன் screenshot UI திறக்கும். `drag "~drag-l2" "~drop-l2"` (மற்றும் மீதமுள்ள எட்டு ஜோடிகள், tray வரிசையில்) puzzle ஐ முடிக்கிறது. கடைசி frame ஒன்றுசேர்க்கப்பட்ட robot மற்றும் retry control ஐக் காட்டுகிறது.

`-s android` இந்த அமர்வை உலாவி அமர்வுடன் சேர்த்து வைத்திருக்கிறது. இது மட்டுமே அமர்வாக இருந்தால் `-s android` ஐ நீக்கவும். `open`, apk மூலம் ஏற்கனவே நிறுவப்பட்ட package மற்றும் activity ஐப் பயன்படுத்துகிறது; பதிவுசெய்யப்பட்ட கைரேகை தக்கவைக்கப்பட `--no-reset` உடன் இயங்குகிறது. `"~Login"` என்பது அந்த tab இன் accessibility label. `wait` native அமர்வுக்குப் பொருந்தாது.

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

### iOS simulator {#ios-simulator}

இதே திரைகள் v2.2.0 simulator build இலும் உள்ளன: [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). அதை unzip செய்து, boot செய்யப்பட்ட simulator இல் `wdiodemoapp.app` ஐ நிறுவவும் (`xcrun simctl install booted`). Bundle id `org.wdiodemoapp`. அந்த binary ஒரு iPhone Simulator ஆப் (arm64, iOS 15.1 அல்லது அதற்குப் புதியது). அதற்கு macOS மற்றும் Xcode தேவை. இந்தப் பக்கத்தில் iOS player இல்லை.

Login, swipe மற்றும் drag ஆகியவை Android இல் உள்ள அதே accessibility labels ஐப் பயன்படுத்துகின்றன. `swipe left` simulator இல் இயக்கிச் சோதிக்கப்படவில்லை. Android apk இல் அது இந்த carousel இன் பக்கத்தை மாற்றுவதில்லை. Biometric அழைப்பு `browser.touchId(true)`, `fingerPrint` அல்ல. `touchId` க்கு `appium:allowTouchIdEnroll` capability `true` ஆக அமைக்கப்பட வேண்டும் (அதை `--capabilities` மூலம் கொடுக்கவும்). Login படிவத்தைத் திறப்பதற்கு முன் simulator இல் Touch ID ஐப் பதிவுசெய்யவும்; இல்லையெனில் biometric பொத்தான் மறைந்தே இருக்கும்.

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

மீதமுள்ள எட்டு துண்டுகளுக்கும், Android இல் உள்ள அதே tray வரிசையில், `drag` ஐ மீண்டும் செய்யவும்.

## டெஸ்க்டாப் ஆப்கள் {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` க்கு macOS தேவை. `windows` க்கு Windows தேவை. `--app Root` டெஸ்க்டாப்புடன் இணைகிறது. நிறுவப்பட்ட Windows ஆப் அதன் application id மூலம் குறிப்பிடப்படுகிறது, எடுத்துக்காட்டாக `--app Microsoft.WindowsCalculator`. ஒரு path அல்லது `.exe` கோப்பாகக் கருதப்படுகிறது.

<a id="launch-console"></a>

## Electron, Tauri மற்றும் Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

ஆப் path இல்லாமல் `open electron` (அல்லது `open electron <dir>`, அல்லது `--root-dir <dir>`) இயக்கினால், அந்த directory இன் Electron Forge அல்லது electron-builder config இலிருந்து packaged ஆப்பை `@wdio/electron-service` கண்டறிகிறது. Path க்குப் பதிலாக `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'` ஐயும் பயன்படுத்தலாம். ஒரு entry point ஐப் பயன்படுத்த, root directory இல் `electron` package நிறுவப்பட்டிருக்க வேண்டும்.

Service package தானே அமர்வைத் தொடங்காவிட்டால், `open tauri ./my-app` மற்றும் `open dioxus ./my-app` க்கு அவற்றின் driver `PATH` இல் இருக்க வேண்டும். `DISPLAY` அல்லது `WAYLAND_DISPLAY` இல்லாத Linux இல், Xvfb அல்லது weston ஐ நிறுவவும். Electron classic WebDriver protocol இலேயே இயங்குகிறது. ஆப்பிற்கு ஒரு flag ஐ அனுப்ப `--app-arg` ஐக் கொடுக்கவும்; சூழலுக்குத் தேவைப்பட்டால் `--app-arg=--no-sandbox` உட்பட. `-` உடன் தொடங்கும் மதிப்பு `=` ஐப் பயன்படுத்த வேண்டும்; இல்லையெனில் strict parser அதைத் தனி option ஆகக் கருதும்.

நீங்கள் திறக்கும் directory இல் `electron` மற்றும் `@wdio/electron-service` ஐ நிறுவி, இரண்டையும் சரிபார்க்க அந்த project directory இலிருந்து `doctor electron` ஐ இயக்கவும். `main.js` `import` ஐப் பயன்படுத்துகிறது, எனவே அந்த directory இன் `package.json` இல் `"type": "module"` இருக்க வேண்டும் (அல்லது கோப்புக்கு `main.mjs` எனப் பெயரிடவும்). சிறிய display இல் தலைப்புப் பட்டை திரைக்கு வெளியே போகாதபடி, சாளரத்தை work area க்கு ஏற்ப அளவிடவும்:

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

கீழே உள்ள open கட்டளை renderer sandbox ஐ முடக்குவதில்லை. சில Linux containers போல, sandbox உடன் Electron ஐத் தொடங்க முடியாத சூழலில் மட்டும் `--app-arg=--no-sandbox` ஐச் சேர்க்கவும். Electron player அதே Expo URL ஐ address bar இல்லாத 1280×800 சாளரத்தில் ஏற்றுகிறது. லோகோ, sidebar, weather card, login card, carousel மற்றும் puzzle அனைத்தும் உலாவியில் உள்ளவற்றைப் போலவே உள்ளன. உலாவி demo உடன் சேர்த்துப் பயன்படுத்தப்படும் அமர்வுப் பெயர் `-s electron`. Electron classic protocol இலேயே இருப்பதால், `geolocation` மற்றும் `emulate clock` ஆகியவை BiDi க்குப் பதிலாக Chromedriver வழியாகச் செல்கின்றன. Success dialog தவிர, Weather க்கு முன் `reload` உட்பட, கட்டளைகள் Chrome இல் உள்ளவற்றைப் போலவே உள்ளன. Linux இல், `dialog accept` native alert ஐ ஏற்றுக்கொள்கிறது, ஆனால் அதன் bubble திரையில் வரையப்பட்டே இருக்கும். அந்த bubble பக்கத்தின் பகுதி அல்ல, எனவே பின்னர் செய்யப்படும் click அதை அடைய முடியாது. அதனால் பதிவு `window.alert` ஐ in-page dialog ஆல் மாற்றி, `click "aria/OK"` ஐ இயக்குகிறது. காத்திருக்கும் நேரத்தில் LOGIN பொத்தான் 200×50 ஆரஞ்சு control ஆகவே இருக்கும். Carousel, scroll மற்றும் puzzle ஆகியவை Chrome இல் உள்ள அதே கட்டளைகளைப் பயன்படுத்துகின்றன.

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

## கிளவுட் சாதனங்கள் {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` இன் மதிப்பு `browserstack`, `saucelabs`, `testingbot` அல்லது `testmu` ஆக இருக்கலாம். Provider இன் username மற்றும் access key ஐ export செய்யவும். `doctor <provider>` அவை அமைக்கப்பட்டுள்ளனவா எனச் சரிபார்க்கிறது; மதிப்புகளை அச்சிடுவதில்லை. சோதிக்கப்படும் ஆப் உங்கள் கணினியில் இயங்கும்போது, `--tunnel true` provider இன் tunnel ஐத் தானாகத் தொடங்குகிறது: BrowserStack Local, Sauce Connect, TestingBot Tunnel அல்லது LambdaTest Tunnel. ஒவ்வொன்றுக்கும் உங்கள் project இல் அதற்கான package தேவை (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`); TestingBot tunnel க்கு Java வும் தேவை. `--tunnel <name>` அந்தப் பெயரில் tunnel ஐத் தொடங்குகிறது. `--tunnel external` எதையும் தொடங்காது: tunnel ஐ நீங்களே இயக்கும்போது இதைப் பயன்படுத்தவும், உங்கள் tunnel இயங்கும் பெயரை அனுப்ப `--tunnel-name <name>` ஐக் கொடுக்கவும்.

பெயர் குறிப்பிடாமல் `--tunnel true` பயன்படுத்தினால், tunnel க்கு ஒரு உருவாக்கப்பட்ட பெயர் (`wdio-session-<id>`) வழங்கப்படுகிறது; இதனால் இரண்டு அமர்வுகள் தற்செயலாக ஒரே tunnel ஐப் பகிர்வதில்லை. ஒரே process இல் ஒரே tunnel பெயரைக் குறிப்பிடும் அமர்வுகள் அதைப் பகிர்கின்றன; அவற்றில் கடைசி அமர்வு மூடப்பட்ட பிறகு அது நிறுத்தப்படுகிறது. ஒவ்வொரு CLI அமர்வும் அதன் சொந்த daemon process இல் இயங்கி, அதன் சொந்த tunnel ஐத் தொடங்குகிறது; எனவே ஒரே நேரத்தில் இயங்கும் CLI அமர்வுகளுக்கு வெவ்வேறு tunnel பெயர்களைக் கொடுக்கவும். உருவாக்கப்பட்ட பெயருடன் BrowserStack Local `force` இல்லாமல் தொடங்குகிறது, எனவே ஒரே நேரத்தில் இயங்கும் பெயரற்ற அமர்வுகள் ஒவ்வொன்றும் அதன் சொந்த tunnel ஐத் தக்கவைக்கின்றன. பெயரிடப்பட்ட BrowserStack tunnel (`--tunnel <name>` அல்லது `--tunnel-name <name>`) `force` உடன் தொடங்குகிறது; இதனால் தொடங்குவதற்கு முன், அதே key இல் இயங்கும் மற்ற Local instances ஐ BrowserStack நிறுத்திவிடும். எனவே அவை பயன்பாட்டில் இல்லாத பழைய instances ஆக இருக்கும்போது மட்டும் பெயரிடப்பட்ட tunnel ஐப் பயன்படுத்தவும்.

## WebdriverIO config {#a-webdriverio-config}

`open` இலக்குப் பெயருக்குப் பதிலாக ஒரு config கோப்பையும் capability index ஐயும் ஏற்கலாம்:

```sh
npx wdio session open ./wdio.conf.ts 0
```

உங்கள் project இல் `tsx` இருந்தால், TypeScript config `tsx` மூலம் ஏற்றப்படுகிறது. `tsx` கட்டாயமில்லை: அது இல்லாவிட்டால், config Node type stripping அல்லது jiti மூலம் ஏற்றப்படுகிறது. ஏற்றத் தவறும் config, நிறுவல் வரியுடன் `MISSING_DEPENDENCY` ஐத் தெரிவிக்கிறது.

`--hostname`, `--port`, `--path` மற்றும் `--protocol` ஆகியவை ஏற்கனவே இயங்கும் WebDriver endpoint உடன் அமர்வை இணைக்கின்றன. அமர்வை மூடுவது அந்த endpoint ஐ நிறுத்தாது.

## சிக்கல் தீர்த்தல் {#troubleshooting}

| செய்தி | என்ன செய்வது |
| --- | --- |
| `MISSING_DEPENDENCY` | பிழையில் குறிப்பிடப்பட்டுள்ள package ஐ நிறுவவும். `doctor <target>` அதே நிறுவல் வரியை அச்சிடுகிறது. Electron க்கு, நீங்கள் திறக்கும் directory இல் `@wdio/electron-service` மற்றும் `electron` தேவை. |
| `MISSING_APPIUM_DRIVER` | பிழையில் உள்ள `npx appium driver install …` வரியை இயக்கவும். |
| `MISSING_BINARY` | குறிப்பிடப்பட்ட driver ஐ (`tauri-driver` அல்லது `wdio-dioxus-driver`) `PATH` இல் சேர்க்கவும். |
| `MISSING_CREDENTIALS` | பிழையில் குறிப்பிடப்பட்டுள்ள variables ஐ export செய்யவும். |
| `NOT_SUPPORTED` | `macos` macOS இல் மட்டுமே, `windows` Windows இல் மட்டுமே இயங்கும். `swipe` மொபைலுக்கு மட்டுமே. Chrome மற்றும் Electron இல், `[data-testid=Carousel]` ஐ `aria/Next card` மீது இழுக்கவும். |
| `No dialog open.` | Alert திறக்கப்படவில்லை. Android இல், `dialog accept` க்கு முன் success alert தெரியும் வரை காத்திருக்கவும். Linux Electron இல், `acceptAlert` க்குப் பிறகும் native bubble வரையப்பட்டே இருக்கலாம், ஆனாலும் dialog இல்லை என்றே தெரிவிக்கும். அதனால் player அதற்குப் பதிலாக in-page dialog ஐயும் `click "aria/OK"` ஐயும் பயன்படுத்துகிறது. |
| `The instrumentation process cannot be initialized` | UiAutomator2 உரிய நேரத்தில் கவனிக்கத் (listening) தொடங்கவில்லை. Server ஐ நிறுவ 180s வரை எடுத்துக்கொண்ட பிறகு, அந்தத் தொடக்கத்திற்கு அமர்வு 240s அனுமதிக்கிறது. Software emulator இல், ஒரு CPU மற்றும் 720×1280 skin உடன் v2.2.0 apk முகப்புத் திரையை அடைகிறது. இரண்டு CPU களுடன் கூடிய 1080×2400 image இல் `system_server` ANR ஆகிறது, server ஒருபோதும் கவனிக்கத் தொடங்குவதில்லை. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Appium இன்னும் அமர்வை உருவாக்கிக்கொண்டிருக்கும்போதே client கைவிட்டுவிட்டது. Android மற்றும் iOS அந்த முதல் கோரிக்கைக்கு 480s காத்திருக்கின்றன, அதை மீண்டும் அனுப்புவதில்லை. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` உலாவி அமர்வுகளுக்கு மட்டுமே. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` Android க்கான அழைப்பு. iOS `browser.touchId` ஐப் பயன்படுத்துகிறது. |
| `App not found:` | உண்மையில் இருக்கும் apk path ஐக் கொடுக்கவும், அல்லது ஏற்கனவே நிறுவப்பட்ட ஆப்பிற்கு `--package` மற்றும் `--activity` ஐப் பயன்படுத்தவும். |
| `Pass --package <id>.` | Android இல் `deeplink` க்கு `--package` தேவை. |

## அடுத்த படிகள் {#next-steps}

- [Snapshots மற்றும் refs](/docs/session/snapshots) — `open` க்குப் பிறகு திரையைப் படிக்கவும்
- [கட்டளைகள்](/docs/session-commands) — ஒவ்வொரு `open` flag உம்
- [wdio session](/docs/session) — இயல்புநிலை loop