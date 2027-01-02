---
id: targets
title: सेशन टारगेट
description: wdio session के साथ ब्राउज़र, मोबाइल ऐप, डेस्कटॉप ऐप, Electron ऐप या क्लाउड डिवाइस खोलें।
---

`wdio session open` सेशन शुरू करता है। पहला आर्गुमेंट टारगेट होता है। `default` सेशन का दोबारा उपयोग करें। `-s <name>` केवल तभी पास करें जब आपको एक साथ दो सेशन चाहिए हों। जब टारगेट को Appium, डेस्कटॉप ड्राइवर या क्लाउड क्रेडेंशियल्स की ज़रूरत हो, तो पहले `npx wdio session doctor <target>` चलाएँ।

Chrome, Android और Electron प्लेयर एक ही [WebdriverIO डेमो ऐप](https://github.com/webdriverio/native-demo-app) (Expo guinea pig, टैग `v2.2.0`) को चलाते हैं। Chrome और Electron एक सामान्य डेस्कटॉप विंडो में लोकल Expo वेब सर्वर का उपयोग करते हैं। Android [v2.2.0 रिलीज़ apk](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`) इंस्टॉल करता है। iOS v2.2.0 सिम्युलेटर ऐप (`org.wdiodemoapp`) इंस्टॉल करता है और `touchId` का उपयोग करता है। हर प्लेयर कमांड टाइप करता है, फिर विंडो परिणाम दिखाती है। विंडो को बदलने वाली लाइन पढ़ने के लिए पॉज़ करें, या पिछली या अगली कमांड पर जाएँ।

साझा पाथ यह है: ऐप खोलें, `alice@webdriver.io` / `supersecret` के रूप में लॉग इन करें, रोबोट लोगो ("You found me!!!") तक पहुँचें, फिर 9 टुकड़ों वाली पज़ल पूरी करें। Chrome और Electron, Weather व्यू पर एक लोकेशन और रात की घड़ी भी सेट करते हैं, WebdriverIO फ्रंटपेज का इन-ऐप WebView खोलते हैं, और कैरोसेल को ड्रैग करते हैं। Android प्लेयर नेटिव स्वाइप स्क्रीन को उस रोबोट तक स्क्रॉल करता है। `export` उस सेशन का Mocha spec लिखता है जिसे आपने अभी चलाया है।

<a id="postcard"></a>

## ब्राउज़र {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome headless मोड में खुलता है। विंडो दिखाने के लिए `--headed` जोड़ें। Chrome, Firefox और Edge इंस्टॉल न होने पर पहली बार उपयोग के समय डाउनलोड हो जाते हैं। लोकल Safari के लिए macOS ज़रूरी है। क्लाउड या रिमोट Safari किसी भी होस्ट से काम करता है।

### Headless मोड में यूज़र एजेंट {#user-agent-in-headless-mode}

Headless Chrome और Edge यूज़र एजेंट में खुद को `HeadlessChrome/<version>` के रूप में पहचानते हैं। उसी ब्राउज़र की दिखाई देने वाली विंडो `Chrome/<version>` भेजती है। कई साइटें headless टोकन वाली रिक्वेस्ट को अस्वीकार कर देती हैं: Akamai "Access Denied" जवाब देता है और Cloudflare "Just a moment..." दिखाता है। वे किसी भी पेज स्क्रिप्ट के चलने से पहले, रिक्वेस्ट से ही फ़ैसला करती हैं। तब एक एजेंट को ऐसा ब्लॉक पेज दिखेगा जो उसी साइट को खोलने वाले व्यक्ति को कभी नहीं दिखता।

इसलिए एक headless Chrome या Edge सेशन वही यूज़र एजेंट भेजता है जो उसी ब्राउज़र की दिखाई देने वाली विंडो भेजती। यह केवल टोकन बदलता है। यह ऑटोमेशन को नहीं छिपाता:

- `navigator.webdriver` `true` ही रहता है।
- chromedriver के अपने मार्कर पेज पर मौजूद रहते हैं।
- ऑटोमेशन की जाँच करने वाली साइटें इसे अब भी देख लेती हैं।

जब यूज़र एजेंट ओवरराइड होता है, तो Chrome कोई यूज़र एजेंट क्लाइंट हिंट नहीं भेजता, इसलिए `navigator.userAgentData.brands` खाली रहता है। ओवरराइड के लिए WebDriver BiDi की ज़रूरत होती है, इसलिए `--no-bidi` के साथ खोला गया सेशन headless यूज़र एजेंट ही रखता है।

कोई खास यूज़र एजेंट भेजने के लिए, उसे ब्राउज़र आर्गुमेंट के रूप में पास करें। तब सेशन यूज़र एजेंट को नहीं छेड़ता:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

अगर कोई साइट फिर भी बॉट चेक दिखाती है, तो `--headed` के साथ दिखाई देने वाली विंडो आज़माएँ। अगर वह भी ब्लॉक हो जाए, तो साइट ऑटोमेटेड ब्राउज़रों को अंदर आने नहीं देती। चेक को पार करने की कोशिश करने के बजाय इसकी रिपोर्ट करें।

एक headed Chrome विंडो अपनी टैब स्ट्रिप और एड्रेस बार रखती है, जिससे आप इसे Electron विंडो से अलग पहचानते हैं। `--viewport 1280x800` एक सामान्य ब्राउज़र पेज है। वेब पर ऐप बाईं ओर एक साइडबार का उपयोग करता है। WebdriverIO लोगो उस साइडबार के ऊपर है। आइटम हैं Home, Weather, Web, Login, Forms, Swipe, Drag, Perms और Data। होम स्क्रीन iOS और Android के साथ ब्राउज़र और डेस्कटॉप को सूचीबद्ध करती है।

Weather, `navigator.geolocation` और `Date` को पढ़ता है। `geolocation 35.6762 139.6503` टोक्यो है। यह अगले लोड पर लागू होता है, इसलिए `click "aria/Weather"` से पहले `reload` चलाएँ। फिर विजेट टोक्यो, 21° और बारिश दिखाता है। `emulate clock 2026-06-21T23:30:00Z` उसी कार्ड को दिन के आसमान से रात के आसमान में बदल देता है और घड़ी को 11:30 PM पर सेट करता है। दूसरा `emulate clock` पहले वाले को बदल देता है।

WebView टैब ऐप के अंदर `https://webdriver.io/` लोड करता है। Login लगभग 1.5 सेकंड प्रतीक्षा करता है, फिर एक डायलॉग खोलता है जिसका टेक्स्ट `Success` और `You are logged in!` होता है। जब तक वह प्रतीक्षा स्क्रीन पर रहती है, LOGIN बटन 200×50 का नारंगी कंट्रोल बना रहता है। `dialog accept` डायलॉग बंद करता है। `swipe` केवल मोबाइल के लिए है। कैरोसेल का पेज बदलने के लिए `[data-testid=Carousel]` को `aria/Next card` पर दो बार ड्रैग करें। रिकॉर्ड किया गया वेब बिल्ड `document` पर `pointerup` को सुनता है, इसलिए ड्रैग कैरोसेल पर शुरू हो सकता है और पॉइंटर को `Next card` पर छोड़ा जा सकता है, जो कैरोसेल के बाहर है। `scroll down --px 560` WebdriverIO रोबोट को दृश्य में लाता है। उसके नीचे का कैप्शन "You found me!!!" है। पज़ल के टुकड़े `aria/drag-l2` से `aria/drag-l3` तक हैं, जिन्हें मेल खाते `aria/drop-…` टारगेट पर छोड़ा जाता है। ट्रे का क्रम `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3` है।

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

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` और `l3` के लिए `drag` दोहराएँ।

<SessionTarget id="browser" />

`--viewport 1280x720` शुरुआती आकार सेट करता है। `--arg` एक ब्राउज़र आर्गुमेंट जोड़ता है और इसे दोहराया जा सकता है। `--profile <dir>` अलग-अलग बार खोलने के बीच एक प्रोफ़ाइल बनाए रखता है।

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android और iOS {#android-and-ios}

Android और iOS, Appium 3 के माध्यम से चलते हैं। `doctor android` गायब सर्वर या ड्राइवर की रिपोर्ट इंस्टॉल कमांड के साथ करता है।

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`। इंस्टॉल किया गया Android पैकेज `--package` और `--activity` का उपयोग करता है। मोबाइल वेब किसी ऐप के बजाय `--browser chrome` या `--browser safari` का उपयोग करता है। `--appium-url http://127.0.0.1:4723/` पहले से चल रहे सर्वर से जुड़ता है। `bs://…` जैसा क्लाउड ऐप URL `--app` के रूप में आगे पास किया जाता है और इसे लोकल फ़ाइल नहीं माना जाता।

<a id="native-boarding-pass"></a>

### नेटिव डेमो ऐप {#native-demo-app}

एमुलेटर या डिवाइस पर वही guinea pig v2.2.0 apk है:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` आठ मिनट तक प्रतीक्षा करता है। ऐप के उपयोग योग्य होने से पहले UiAutomator2 एक सर्वर इंस्टॉल करता है और इंस्ट्रूमेंटेशन शुरू करता है, और यह ब्राउज़र लॉन्च करने से धीमा है। पहली रिक्वेस्ट दोबारा नहीं भेजी जाती: दोबारा भेजने पर उसी डिवाइस पर दूसरा Appium सेशन शुरू हो जाता है जबकि पहला अभी इंस्टॉल हो रहा होता है। `tap "~Login"`, `fill`, फिर `tap "~button-LOGIN"` उसी ईमेल और पासवर्ड से लॉग इन करता है। छोटी स्क्रीन पर LOGIN बटन फ़ोल्ड के नीचे होता है, इसलिए उस टैप से पहले `~Login-screen` को स्क्रॉल करें। `dialog accept` सफलता वाले अलर्ट को बंद करता है, और इसे उस अलर्ट के स्क्रीन पर आने के बाद ही चलाना होता है। अलर्ट का टेक्स्ट `Success` / `You are logged in!` है।

फ़िंगरप्रिंट बटन `~button-biometric` है। यह लॉगिन फ़ॉर्म पर केवल फ़िंगरप्रिंट एनरोल होने के बाद ही होता है, इसलिए यह प्लेयर इसे टैप नहीं करता। `exec -e "await browser.fingerPrint(1)"` सिस्टम प्रॉम्प्ट का जवाब देता है (`fingerPrint` केवल Android के लिए है; इसके लिए कोई `wdio session` सबकमांड नहीं है)।

`tap "~Webview"`, `https://webdriver.io/` का इन-ऐप WebView है। एक-CPU वाले सॉफ़्टवेयर एमुलेटर पर LOADING लेबल के बाद WebView रेंडरर `libmonochrome` में `SIGTRAP` के साथ बंद हो जाता है, और पेज कभी पेंट नहीं होता। प्लेयर उस टैब को नहीं छेड़ता।

`tap "~Swipe"` कैरोसेल खोलता है। `swipe left` इसका पेज नहीं बदलता: कैरोसेल `react-native-reanimated-carousel` है, और UIAutomator स्वाइप वापस पहले कार्ड पर लौट आता है। स्क्रॉल व्यू पर `mobile: swipeGesture` का बार-बार `exec` ही रोबोट और कैप्शन "You found me!!!" को सामने लाता है। नीचे के किनारे से पूरी स्क्रीन का `swipe up` इसके बजाय Android का स्क्रीनशॉट UI खोल देता है। `drag "~drag-l2" "~drop-l2"` (और बाकी आठ जोड़े, ट्रे क्रम में) पज़ल पूरी करता है। अंतिम फ़्रेम में जुड़ा हुआ रोबोट और रीट्राई कंट्रोल होता है।

`-s android` इस सेशन को ब्राउज़र वाले सेशन के साथ रखता है। जब यह एकमात्र सेशन हो तो `-s android` हटा दें। `open` उस पैकेज और activity का उपयोग करता है जो apk द्वारा पहले से इंस्टॉल हैं, `--no-reset` के साथ ताकि एनरोल किया गया फ़िंगरप्रिंट बना रहे। `"~Login"` टैब का accessibility लेबल है। `wait` नेटिव सेशन पर लागू नहीं होता।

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

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` और `l3` के लिए `drag` दोहराएँ।

<SessionTarget id="android" />

### iOS सिम्युलेटर {#ios-simulator}

यही स्क्रीन v2.2.0 सिम्युलेटर बिल्ड [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip) में हैं। इसे अनज़िप करें और बूट किए गए सिम्युलेटर पर `wdiodemoapp.app` इंस्टॉल करें (`xcrun simctl install booted`)। बंडल id `org.wdiodemoapp` है। वह बाइनरी एक iPhone Simulator ऐप है (arm64, iOS 15.1 या नया)। इसके लिए macOS और Xcode ज़रूरी हैं। इस पेज पर कोई iOS प्लेयर नहीं है।

Login, swipe और drag, Android जैसे ही accessibility लेबल का उपयोग करते हैं। सिम्युलेटर पर `swipe left` नहीं चलाया गया था। Android apk पर यह इस कैरोसेल का पेज नहीं बदलता। बायोमेट्रिक कॉल `browser.touchId(true)` है, `fingerPrint` नहीं। `touchId` के लिए capability `appium:allowTouchIdEnroll` को `true` पर सेट करना ज़रूरी है (इसे `--capabilities` के साथ पास करें)। लॉगिन फ़ॉर्म खोलने से पहले सिम्युलेटर पर Touch ID एनरोल करें, वरना बायोमेट्रिक बटन छिपा रहता है।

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

बाकी आठ टुकड़ों के लिए `drag` दोहराएँ, Android जैसे ही ट्रे क्रम में।

## डेस्कटॉप ऐप {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` के लिए macOS ज़रूरी है। `windows` के लिए Windows ज़रूरी है। `--app Root` डेस्कटॉप से जुड़ता है। इंस्टॉल किए गए Windows ऐप को उसकी application id से नाम दिया जाता है, उदाहरण के लिए `--app Microsoft.WindowsCalculator`। पाथ या `.exe` को फ़ाइल के रूप में रिज़ॉल्व किया जाता है।

<a id="launch-console"></a>

## Electron, Tauri और Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

ऐप पाथ के बिना, `open electron` (या `open electron <dir>`, या `--root-dir <dir>`) `@wdio/electron-service` को उस डायरेक्टरी के Electron Forge या electron-builder कॉन्फ़िग से पैकेज किया गया ऐप ढूँढने देता है। पाथ के बजाय `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'` भी काम करता है। एंट्री पॉइंट के लिए रूट डायरेक्टरी में `electron` पैकेज इंस्टॉल होना ज़रूरी है।

`open tauri ./my-app` और `open dioxus ./my-app` को अपने ड्राइवर का `PATH` पर होना ज़रूरी है, जब तक कि सर्विस पैकेज खुद सेशन शुरू न करे। `DISPLAY` या `WAYLAND_DISPLAY` के बिना Linux पर, Xvfb या weston इंस्टॉल करें। Electron क्लासिक WebDriver प्रोटोकॉल पर ही रहता है। ऐप को कोई फ़्लैग भेजने के लिए `--app-arg` पास करें, जिसमें वातावरण की ज़रूरत होने पर `--app-arg=--no-sandbox` भी शामिल है। `-` से शुरू होने वाली वैल्यू के लिए `=` का उपयोग करना ज़रूरी है, क्योंकि अन्यथा स्ट्रिक्ट पार्सर इसे अपना अलग विकल्प मान लेता है।

जिस डायरेक्टरी को आप खोलते हैं उसमें `electron` और `@wdio/electron-service` इंस्टॉल करें, और दोनों की जाँच करने के लिए उसी प्रोजेक्ट डायरेक्टरी से `doctor electron` चलाएँ। `main.js`, `import` का उपयोग करता है, इसलिए उस डायरेक्टरी के `package.json` में `"type": "module"` ज़रूरी है (या फ़ाइल का नाम `main.mjs` रखें)। विंडो का आकार वर्क एरिया के अनुसार रखें ताकि छोटे डिस्प्ले पर टाइटल बार स्क्रीन से बाहर न जाए:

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

नीचे दी गई open कमांड रेंडरर सैंडबॉक्स को अक्षम नहीं करती। `--app-arg=--no-sandbox` केवल तभी जोड़ें जब वातावरण सैंडबॉक्स के साथ Electron शुरू न कर सके, जैसे कुछ Linux कंटेनर। Electron प्लेयर वही Expo URL बिना एड्रेस बार वाली 1280×800 विंडो में लोड करता है। लोगो, साइडबार, वेदर कार्ड, लॉगिन कार्ड, कैरोसेल और पज़ल ब्राउज़र से मेल खाते हैं। `-s electron` ब्राउज़र डेमो के साथ उपयोग किया जाने वाला सेशन नाम है। Electron क्लासिक प्रोटोकॉल पर ही रहता है, इसलिए `geolocation` और `emulate clock` BiDi के बजाय Chromedriver के माध्यम से जाते हैं। सफलता वाले डायलॉग को छोड़कर, कमांड Chrome से मेल खाती हैं, जिसमें Weather से पहले `reload` भी शामिल है। Linux पर, `dialog accept` नेटिव अलर्ट को स्वीकार करता है और बबल पेंट हुआ रहता है। वह बबल पेज का हिस्सा नहीं है, इसलिए बाद का क्लिक उस तक नहीं पहुँच सकता। रिकॉर्डिंग `window.alert` को एक इन-पेज डायलॉग से बदल देती है और `click "aria/OK"` चलाती है। प्रतीक्षा के दौरान LOGIN बटन 200×50 का नारंगी कंट्रोल बना रहता है। कैरोसेल, स्क्रॉल और पज़ल Chrome जैसी ही कमांड का उपयोग करते हैं।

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

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` और `l3` के लिए `drag` दोहराएँ।

<SessionTarget id="electron" />

## क्लाउड डिवाइस {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` की वैल्यू `browserstack`, `saucelabs`, `testingbot` या `testmu` होती है। प्रोवाइडर का यूज़रनेम और एक्सेस की एक्सपोर्ट करें। `doctor <provider>` जाँचता है कि वे सेट हैं और वैल्यू प्रिंट नहीं करता। जब टेस्ट किया जा रहा ऐप आपकी मशीन पर हो, तो `--tunnel true` प्रोवाइडर की टनल अपने आप शुरू करता है: BrowserStack Local, Sauce Connect, TestingBot Tunnel या LambdaTest Tunnel। हर एक के लिए आपके प्रोजेक्ट में उसका पैकेज ज़रूरी है (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), और TestingBot टनल को Java की भी ज़रूरत है। `--tunnel <name>` उस नाम के तहत टनल शुरू करता है। `--tunnel external` कुछ भी शुरू नहीं करता: इसका उपयोग तब करें जब आप टनल खुद चलाते हों, और आपकी टनल जिस नाम से चलती है उसे भेजने के लिए `--tunnel-name <name>` पास करें।

नाम के बिना `--tunnel true` टनल को एक जनरेट किया गया नाम (`wdio-session-<id>`) देता है, ताकि दो सेशन गलती से एक टनल साझा न करें। एक ही प्रोसेस के जो सेशन एक ही टनल का नाम देते हैं, वे उसे साझा करते हैं, और उनमें से आख़िरी के बंद होने के बाद यह रुक जाती है। हर CLI सेशन अपनी अलग daemon प्रोसेस में चलता है और अपनी टनल शुरू करता है, इसलिए समवर्ती CLI सेशनों को अलग-अलग टनल नाम दें। BrowserStack Local जनरेट किए गए नाम के तहत `force` के बिना शुरू होता है, इसलिए समवर्ती बिना नाम वाले सेशन अपनी-अपनी टनल रखते हैं। नाम वाली BrowserStack टनल (`--tunnel <name>` या `--tunnel-name <name>`) `force` के साथ शुरू होती है, जिससे BrowserStack शुरू होने से पहले उसी की पर चल रहे अन्य Local इंस्टेंस को बंद कर देता है; नाम वाली टनल का उपयोग केवल तभी करें जब वे पुराने (stale) हों।

## WebdriverIO कॉन्फ़िग {#a-webdriverio-config}

`open` टारगेट नाम के बजाय एक कॉन्फ़िग फ़ाइल और capability इंडेक्स ले सकता है:

```sh
npx wdio session open ./wdio.conf.ts 0
```

जब आपके प्रोजेक्ट में `tsx` हो, तो TypeScript कॉन्फ़िग उसके साथ लोड होता है। `tsx` वैकल्पिक है: इसके बिना कॉन्फ़िग Node type stripping या jiti के माध्यम से लोड होता है, और लोड होने में विफल कॉन्फ़िग एक इंस्टॉल लाइन के साथ `MISSING_DEPENDENCY` रिपोर्ट करता है।

`--hostname`, `--port`, `--path` और `--protocol` सेशन को पहले से चल रहे WebDriver एंडपॉइंट की ओर इंगित करते हैं। सेशन बंद करने से वह एंडपॉइंट नहीं रुकता।

## समस्या निवारण {#troubleshooting}

| संदेश | क्या करें |
| --- | --- |
| `MISSING_DEPENDENCY` | एरर में बताया गया पैकेज इंस्टॉल करें। `doctor <target>` वही इंस्टॉल लाइन प्रिंट करता है। Electron को आपके द्वारा खोली गई डायरेक्टरी में `@wdio/electron-service` और `electron` की ज़रूरत होती है। |
| `MISSING_APPIUM_DRIVER` | एरर में दी गई `npx appium driver install …` लाइन चलाएँ। |
| `MISSING_BINARY` | बताए गए ड्राइवर (`tauri-driver` या `wdio-dioxus-driver`) को `PATH` पर रखें। |
| `MISSING_CREDENTIALS` | एरर में बताए गए वेरिएबल एक्सपोर्ट करें। |
| `NOT_SUPPORTED` | `macos` केवल macOS के लिए है और `windows` केवल Windows के लिए। `swipe` केवल मोबाइल के लिए है। Chrome और Electron पर, `[data-testid=Carousel]` को `aria/Next card` पर ड्रैग करें। |
| `No dialog open.` | अलर्ट खुला नहीं है। Android पर, `dialog accept` से पहले सफलता वाले अलर्ट के दिखाई देने तक प्रतीक्षा करें। Linux Electron पर `acceptAlert` के बाद नेटिव बबल पेंट हुआ रह सकता है और फिर भी कोई डायलॉग न होने की रिपोर्ट कर सकता है। प्लेयर इसके बजाय इन-पेज डायलॉग और `click "aria/OK"` का उपयोग करता है। |
| `The instrumentation process cannot be initialized` | UiAutomator2 समय पर सुनना शुरू नहीं कर पाया। सर्वर इंस्टॉल करने के लिए 180s तक के बाद, सेशन उस लॉन्च के लिए 240s देता है। सॉफ़्टवेयर एमुलेटर पर, एक CPU और 720×1280 स्किन v2.2.0 apk को होम स्क्रीन तक पहुँचा देती है। दो CPU वाली 1080×2400 इमेज में `system_server` ANR हो जाता है और सर्वर कभी नहीं सुनता। |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | क्लाइंट ने तब हार मान ली जब Appium अभी सेशन बना रहा था। Android और iOS उस पहली रिक्वेस्ट के लिए 480s प्रतीक्षा करते हैं और इसे दोबारा नहीं भेजते। |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` ब्राउज़र सेशनों के लिए है। |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` Android कॉल है। iOS, `browser.touchId` का उपयोग करता है। |
| `App not found:` | मौजूद apk पाथ पास करें, या पहले से इंस्टॉल ऐप के लिए `--package` और `--activity` का उपयोग करें। |
| `Pass --package <id>.` | Android पर `deeplink` को `--package` की ज़रूरत होती है। |

## अगले कदम {#next-steps}

- [स्नैपशॉट और refs](/docs/session/snapshots) — `open` के बाद स्क्रीन पढ़ें
- [कमांड](/docs/session-commands) — हर `open` फ़्लैग
- [wdio session](/docs/session) — डिफ़ॉल्ट लूप