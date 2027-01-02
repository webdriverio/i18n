---
id: session-commands
title: wdio session कमांड्स
description: wdio session के सभी एक्शन और फ़्लैग, open से लेकर doctor और skill तक।
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

यह पेज `wdio session` के सभी एक्शन बताता है। ग्लोबल फ़्लैग इन सभी एक्शन पर लागू होते हैं। `npx wdio session <action> --help` भी यही टेक्स्ट प्रिंट करता है। [WebdriverIO Session](/docs/session) सेक्शन के बाकी पेज [टार्गेट्स](/docs/session/targets), [स्नैपशॉट्स](/docs/session/snapshots), [`exec`](/docs/session/exec), [एक्सपोर्ट](/docs/session/export) और [डिबगिंग](/docs/session/debug) के बारे में हैं।

```sh
npx wdio session <action> [arguments] [flags]
```

## ग्लोबल फ़्लैग {#global-flags}

| फ़्लैग | विवरण |
| --- | --- |
| `-s, --session` | सेशन का नाम (env WDIO_SESSION, डिफ़ॉल्ट "default") |
| `--json` | एक JSON ऑब्जेक्ट प्रिंट करें (env WDIO_SESSION_JSON=1) |
| `--timeout` | रिक्वेस्ट टाइमआउट ms में (wait को छोड़कर अधिकतम 60000) |
| `-q, --quiet` | सफल होने पर माँगे गए डेटा के अलावा कुछ भी प्रिंट न करें |
| `--color` | रंग बंद करने के लिए --no-color का उपयोग करें |

एग्ज़िट कोड: 0 सफलता, 1 एक्शन या आपका कोड विफल हुआ, 2 उपयोग में त्रुटि, 3 डिपेंडेंसी या क्रेडेंशियल्स मौजूद नहीं हैं, 4 उस नाम का कोई सेशन नहीं है।

## `open` {#open}

एक सेशन शुरू करें: browser, android, ios, macos, windows, electron, tauri, dioxus या कोई wdio कॉन्फ़िग फ़ाइल।

यह एक बैकग्राउंड डेमन शुरू करता है। डेमन सेशन को `close` होने तक चालू रखता है। अगर --idle-timeout (डिफ़ॉल्ट 30m) तक कोई रिक्वेस्ट न आए, तो सेशन अपने आप बंद हो जाता है। ब्राउज़र headless चलते हैं, जब तक आप --headed न दें। यह कमांड सेशन का नाम, टार्गेट और आर्टिफ़ैक्ट्स डायरेक्टरी प्रिंट करता है। स्नैपशॉट, स्क्रीनशॉट और एक्सपोर्ट इसी डायरेक्टरी में जाते हैं। अगर ब्राउज़र किसी URL पर खोला गया है, तो उस पेज का इंटरैक्टिव स्नैपशॉट भी प्रिंट होता है।

हर नाम के लिए एक ही सेशन चल सकता है। जो नाम पहले से चल रहा है, उसे दोबारा खोलने पर कमांड विफल होता है। ऐसे में उसी सेशन का उपयोग करें, उसे बंद करें, या --replace दें। `-s <name>` तभी दें जब आपको एक साथ दो सेशन चाहिए।

```sh
npx wdio session open <target> [url]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | नहीं | खोलने के लिए URL (ब्राउज़र), ऐप पाथ या प्रोजेक्ट डायरेक्टरी (डेस्कटॉप ऐप) या capability (कॉन्फ़िग) |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--replace` | पहले उसी नाम का चल रहा सेशन बंद करें |
| `--launch-timeout <n>` | सेशन तैयार होने तक इंतज़ार का समय, मिलीसेकंड में |
| `--idle-timeout <value>` | बिना रिक्वेस्ट के इतना समय बीतने पर बंद करें (जैसे 30m, 0 से बंद) |
| `--capabilities <value>` | अतिरिक्त capabilities, JSON के रूप में या JSON फ़ाइल का पाथ |
| `--hostname <value>` | रिमोट WebDriver होस्ट |
| `--port <n>` | रिमोट WebDriver पोर्ट |
| `--path <value>` | रिमोट WebDriver पाथ |
| `--protocol <value>` | रिमोट WebDriver प्रोटोकॉल |
| `--log-level <value>` | daemon.log में लिखा जाने वाला WebdriverIO लॉग लेवल |
| `--bidi` | WebDriver BiDi का अनुरोध करें (बंद करने के लिए --no-bidi) |
| `--headed` | ब्राउज़र विंडो दिखाएँ |
| `--headless` | बिना विंडो के चलाएँ (ब्राउज़र के लिए डिफ़ॉल्ट; --headed को ओवरराइड करता है) |
| `--snapshot` | खोले गए पेज का इंटरैक्टिव स्नैपशॉट प्रिंट करें (छोड़ने के लिए --no-snapshot) |
| `--selector-provider <value>` | स्नैपशॉट selector provider एक्सपोर्ट करने वाला मॉड्यूल (दोहराया जा सकता है) |
| `--viewport <value>` | शुरुआती viewport, जैसे 1280x720 |
| `--browser-version <value>` | ब्राउज़र वर्ज़न |
| `--binary <value>` | ब्राउज़र बाइनरी |
| `--arg <value>` | अतिरिक्त ब्राउज़र आर्ग्युमेंट। `-` से शुरू होने वाली वैल्यू के साथ `=` लगाएँ, जैसे `--arg=--disable-gpu` (दोहराया जा सकता है) |
| `--profile <value>` | स्थायी प्रोफ़ाइल डायरेक्टरी |
| `--attach <value>` | चल रहे Chrome/Edge से जुड़ें (डिबगिंग पोर्ट या URL) |
| `--app <value>` | ऐप फ़ाइल या क्लाउड ऐप URL |
| `--package <value>` | Android ऐप पैकेज |
| `--activity <value>` | Android ऐप activity |
| `--bundle-id <value>` | iOS/macOS bundle id |
| `--browser <value>` | मोबाइल वेब ब्राउज़र (chrome, safari) |
| `--device <value>` | डिवाइस का नाम |
| `--platform-version <value>` | प्लेटफ़ॉर्म वर्ज़न |
| `--udid <value>` | डिवाइस UDID |
| `--reset` | ऐप की स्थिति बनाए रखने के लिए --no-reset का उपयोग करें (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | शुरुआती ओरिएंटेशन |
| `--appium-url <value>` | पहले से चल रहे Appium सर्वर का उपयोग करें |
| `--app-arg <value>` | डेस्कटॉप ऐप को दिया जाने वाला आर्ग्युमेंट। `-` से शुरू होने वाली वैल्यू के साथ `=` लगाएँ, जैसे `--app-arg=--no-sandbox` (दोहराया जा सकता है) |
| `--chromedriver <value>` | Electron: Chromedriver बाइनरी |
| `--electron-version <value>` | Electron: वर्ज़न की पहचान को ओवरराइड करें |
| `--root-dir <value>` | Electron: प्रोजेक्ट रूट, जहाँ से @wdio/electron-service package.json और Forge या electron-builder कॉन्फ़िग पढ़ता है (डिफ़ॉल्ट: वर्किंग डायरेक्टरी) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | क्लाउड प्रोवाइडर |
| `--os <value>` | क्लाउड: डेस्कटॉप OS |
| `--os-version <value>` | क्लाउड: डेस्कटॉप OS वर्ज़न |
| `--region <value>` | क्लाउड: Sauce Labs रीजन |
| `--tunnel <value>` | क्लाउड: प्रोवाइडर टनल शुरू करें (या "external") |
| `--tunnel-name <value>` | क्लाउड: टनल आइडेंटिफ़ायर |
| `--project <value>` | क्लाउड: प्रोजेक्ट लेबल |
| `--build <value>` | क्लाउड: बिल्ड लेबल |
| `--name <value>` | क्लाउड: सेशन नाम लेबल |

**उदाहरण**

```sh
# लोकल ऐप पर headless Chrome खोलें
npx wdio session open chrome http://localhost:3000

# दिखाई देने वाली विंडो के साथ Firefox खोलें
npx wdio session open firefox http://localhost:3000 --headed

# Appium के ज़रिए Android ऐप खोलें
npx wdio session open android --app ./app.apk

# इंस्टॉल किया हुआ iOS ऐप खोलें
npx wdio session open ios --bundle-id com.example.shop

# Electron ऐप खोलें
npx wdio session open electron ./main.js

# इस प्रोजेक्ट से बना Forge या electron-builder ऐप खोलें
npx wdio session open electron .

# कॉन्फ़िग की पहली capability खोलें
npx wdio session open ./wdio.conf.ts 0

# क्लाउड ग्रिड में Chrome खोलें
npx wdio session open chrome https://example.com --provider browserstack
```

यह भी देखें: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor)।

## `close` {#close}

सेशन समाप्त करें और उसका डेमन बंद करें।

`wdio run --debug=agent` से खोले गए सेशन पर यह कमांड रुके हुए टेस्ट को विफल कर देता है। टेस्ट को आगे चलने देने के लिए `resume` का उपयोग करें।

```sh
npx wdio session close
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--all` | सभी सेशन बंद करें |
| `--clean` | आर्टिफ़ैक्ट्स डायरेक्टरी भी हटाएँ |

**उदाहरण**

```sh
# डिफ़ॉल्ट सेशन बंद करें
npx wdio session close

# सभी सेशन बंद करें और उनके आर्टिफ़ैक्ट्स हटाएँ
npx wdio session close --all --clean
```

यह भी देखें: [`open`](#open), [`list`](#list)।

## `list` {#list}

चल रहे सेशन की सूची दिखाएँ।

हर सेशन के लिए एक लाइन प्रिंट होती है: नाम, टार्गेट, URL और उम्र। बंद हो चुके सेशन की बची हुई स्थिति भी हटा दी जाती है।

```sh
npx wdio session list
```

**उदाहरण**

```sh
# सभी चल रहे सेशन दिखाएँ
npx wdio session list
```

यह भी देखें: [`info`](#info), [`status`](#status)।

## `info` {#info}

सेशन का विवरण दिखाएँ।

यह कमांड ये जानकारी प्रिंट करता है:

- टार्गेट, ब्राउज़र और उसका वर्ज़न
- BiDi सपोर्ट
- आर्टिफ़ैक्ट्स डायरेक्टरी
- वर्तमान URL, टाइटल, विंडो साइज़ और फ़्रेम (वेब), या context और activity (मोबाइल)

```sh
npx wdio session info
```

**उदाहरण**

```sh
# दिखाएँ कि सेशन कहाँ है और क्या चला रहा है
npx wdio session info
```

यह भी देखें: [`list`](#list), [`get`](#get)।

## `restart` {#restart}

उसी टार्गेट और फ़्लैग के साथ सेशन बंद करके दोबारा खोलें।

रिकॉर्ड की गई हिस्ट्री बनी रहती है, इसलिए `export` में restart से पहले के स्टेप भी शामिल रहते हैं।

```sh
npx wdio session restart
```

**उदाहरण**

```sh
# नए ब्राउज़र के साथ फिर से शुरू करें
npx wdio session restart
```

यह भी देखें: [`open`](#open), [`close`](#close)।

## `status` {#status}

सेशन चल रहा हो तो एग्ज़िट कोड 0 देता है, नहीं तो 4।

```sh
npx wdio session status
```

**उदाहरण**

```sh
# सेशन तभी खोलें जब कोई न चल रहा हो
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

यह भी देखें: [`list`](#list), [`open`](#open)।

## `exec` {#exec}

stdin, -e या किसी फ़ाइल से WebdriverIO कोड चलाएँ।

कोड एक async फ़ंक्शन के रूप में चलता है। इसके स्कोप में `browser`, `$`, `$$`, `expect` और `ref('e3')` उपलब्ध रहते हैं। टॉप-लेवल वेरिएबल एक कॉल से अगली कॉल तक बने रहते हैं। अगर stdin पर कोड पाइप किया जाए, तो बिना एक्शन वाला `wdio session` कमांड `exec` चलाता है।

कमांड के साथ हमेशा `await` लगाएँ। `$` ठीक एक एलिमेंट लौटाता है। एक से ज़्यादा एलिमेंट मेल खाने पर यह StrictSelectorError थ्रो करता है। जब कोई एक एक्शन (click, fill, …) काम कर दे, तो उसी का उपयोग करें। लूप, शर्तों और assertions के लिए `exec` का उपयोग करें।

args देने पर `args` JSON वैल्यू की एक array होती है। रिकॉर्ड किए गए कोड में ये वैल्यू सीधे लिख दी जाती हैं।

```sh
npx wdio session exec [file]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `file` | नहीं | स्क्रिप्ट फ़ाइल (.js, .ts, .mjs) |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `-e, --eval <value>` | चलाने के लिए कोड |
| `--history` | कोड को हिस्ट्री में रिकॉर्ड करें (छोड़ने के लिए --no-history) |
| `--args <value>` | JSON array जिसे कोड args के रूप में पढ़ता है, जैसे --args '["a@b.c", 3]' |

**उदाहरण**

```sh
# एक लाइन का कोड चलाएँ
npx wdio session exec -e "await browser.getTitle()"

# पेज पर assert करें (सिंगल कोट्स शेल को $ से दूर रखते हैं)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# stdin पर कई स्टेप पाइप करें
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# args में वैल्यू पास करें
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# स्क्रिप्ट फ़ाइल चलाएँ
npx wdio session exec ./scripts/login.ts
```

यह भी देखें: [`helpers`](#helpers), [`history`](#history), [`export`](#export)।

## `helpers` {#helpers}

.wdio/helpers में मौजूद प्रोजेक्ट हेल्पर्स की सूची दिखाएँ।

.wdio/helpers की हर फ़ाइल default export के रूप में एक फ़ंक्शन देती है। यह फ़ंक्शन browser लेता है और addCommand से कस्टम कमांड रजिस्टर करता है। सेशन खुलने पर हेल्पर्स लोड होते हैं। एक्सपोर्ट किए गए टेस्ट में ये कस्टम कमांड बन जाते हैं।

```sh
npx wdio session helpers
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--reload` | हेल्पर्स को फिर से import करें |

**उदाहरण**

```sh
# हेल्पर्स और उनके जोड़े गए कमांड की सूची दिखाएँ
npx wdio session helpers

# किसी हेल्पर में किए गए बदलाव लोड करें
npx wdio session helpers --reload
```

यह भी देखें: [`exec`](#exec), [`export`](#export)।

## `snapshot` {#snapshot}

refs के साथ accessibility स्नैपशॉट। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह accessibility ट्री प्रिंट करता है, हर लाइन में एक नोड, जैसे `button "Add to cart" [ref=e3]`। click, fill, get और बाकी एक्शन को कोई ref दें। जब तक एलिमेंट मौजूद है, उसका ref मान्य रहता है। हटाए जा चुके एलिमेंट पर एक्शन REF_STALE के साथ विफल होता है।

हर स्नैपशॉट आर्टिफ़ैक्ट्स डायरेक्टरी में लिखा जाता है। --max-chars से लंबा आउटपुट हिस्सों में प्रिंट होता है। पहले पहला हिस्सा दिखता है, फिर अगले हिस्से के लिए `--offset <line>` बताया जाता है। `find` पूरे स्नैपशॉट में खोजता है।

टेक्स्ट लेआउट और --json का स्ट्रक्चर प्रायोगिक हैं और किसी minor रिलीज़ में बदल सकते हैं। ref सिंटैक्स और ref लेने वाले एक्शन स्थिर रहते हैं।

`--diff` पूरा ट्री प्रिंट करने के बजाय पिछले स्नैपशॉट से तुलना करके एक unified diff प्रिंट करता है। यह वही बेसलाइन है जिसका `diff` उपयोग करता है। `--diff` से जुड़े नियम:

- इसके लिए उस स्नैपशॉट वाले ही --scope, -i, --all और --urls चाहिए, वरना पूरा ट्री प्रिंट होता है।
- 1 से बड़ा --offset और वेब पर --viewport देना उपयोग की त्रुटि है।
- --max-chars से लंबा diff किसी लाइन पर काट दिया जाता है और स्नैपशॉट फ़ाइल का नाम बताया जाता है।
- पिछला स्नैपशॉट न हो तो पूरा ट्री प्रिंट होता है।
- फ़ाइल में हमेशा पूरा स्नैपशॉट लिखा जाता है।

```sh
npx wdio session snapshot
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--depth <n>` | अधिकतम गहराई |
| `--scope <value>` | सिर्फ़ इस ref या selector के नीचे का स्नैपशॉट लें |
| `-i, --interactive` | सिर्फ़ इंटरैक्टिव एलिमेंट |
| `--all` | छिपे हुए एलिमेंट भी शामिल करें |
| `--boxes` | bounding boxes जोड़ें |
| `--viewport` | सिर्फ़ वह जो viewport में है (वेब: diff बेसलाइन अपडेट नहीं करता) |
| `--selectors` | हर ref लाइन के अंत में उसका सबसे अच्छा selector जोड़ें |
| `--diff` | पिछले स्नैपशॉट के बाद जो बदला है, सिर्फ़ वह unified diff के रूप में प्रिंट करें |
| `--compact` | बिना नाम वाले और बिना कंटेंट वाले नोड हटाएँ |
| `-u, --urls` | लिंक के href शामिल करें |
| `--file-only` | सिर्फ़ फ़ाइल लिखें |
| `--max-chars <n>` | एक बार में अधिकतम इतने कैरेक्टर प्रिंट करें (डिफ़ॉल्ट 8000) |
| `--offset <n>` | इस लाइन से प्रिंट करें, लंबे स्नैपशॉट के अगले हिस्से के लिए |

**उदाहरण**

```sh
# सिर्फ़ इंटरैक्टिव एलिमेंट, आम तौर पर पहली नज़र के लिए
npx wdio session snapshot -i

# लिंक टार्गेट के साथ पूरा पेज
npx wdio session snapshot --compact --urls

# पेज का सिर्फ़ एक हिस्सा
npx wdio session snapshot --scope "#checkout" --depth 4

# अभी स्क्रीन पर क्या है
npx wdio session snapshot --viewport -i

# हर ref के साथ टेस्ट में लिखने लायक selector
npx wdio session snapshot --selectors -i

# एक्शन करें, फिर दोबारा देखें
npx wdio session click e3 && npx wdio session snapshot -i

# एक्शन करें, फिर सिर्फ़ बदलाव देखें
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

यह भी देखें: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot)।

## `read` {#read}

पेज का टेक्स्ट Markdown के रूप में पढ़ें। वेब पर लागू।

यह हेडिंग, पैराग्राफ़, लिस्ट आइटम, टेबल की पंक्तियाँ और URL सहित लिंक प्रिंट करता है। अगर पेज मुख्य कंटेंट को चिह्नित करता है (main, article), तो सिर्फ़ वही पढ़ा जाता है, वरना पूरा पेज। नेविगेशन, फ़ुटर और छिपा हुआ टेक्स्ट छोड़ दिया जाता है। आउटपुट --max-chars (डिफ़ॉल्ट 6000) पर काटा जाता है, और कटने पर बताया जाता है कि अगला हिस्सा किस --offset से पढ़ें। --scope देने पर वह सेक्शन स्क्रॉल करके दिखाया जाता है। "पेज पर क्या लिखा है" जानने के लिए इसका उपयोग करें। एक्शन के लिए refs चाहिए हों, तो snapshot या find का उपयोग करें।

```sh
npx wdio session read
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--scope <value>` | सिर्फ़ इस ref या selector के नीचे पढ़ें |
| `--max-chars <n>` | अधिकतम इतने कैरेक्टर प्रिंट करें (डिफ़ॉल्ट 6000) |
| `--offset <n>` | टेक्स्ट के इस कैरेक्टर से शुरू करें, लंबे पेज के अगले हिस्से के लिए |

**उदाहरण**

```sh
# मुख्य कंटेंट पढ़ें
npx wdio session read

# एक सेक्शन पढ़ें
npx wdio session read --scope e12
```

यह भी देखें: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get)।

## `find` {#find}

नए स्नैपशॉट में टेक्स्ट खोजें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह नया स्नैपशॉट लेता है और हर मैच को उसके आसपास के नोड के साथ प्रिंट करता है। उदाहरण के लिए, पूरा लिस्ट आइटम दिखता है, ताकि मैच के पास की वैल्यू भी शामिल हो। आउटपुट में लाइन नंबर और refs होते हैं, और पहला मैच स्क्रॉल करके दिखाया जाता है।

मिलान इस क्रम में होता है: पहले केस को अनदेखा किया जाता है, फिर स्पेस को ("SO2" से "SO 2" मिल जाता है), फिर सभी शब्द और उनसे मिलते-जुलते शब्द खोजे जाते हैं। जो टेक्स्ट सिर्फ़ पेज के छिपे हिस्सों में है (बंद मेनू, टैब, "Show more"), उसे अलग से छिपे हुए के रूप में बताया जाता है। बड़े पेज का पूरा स्नैपशॉट पढ़ने से यह सस्ता है। -A/-B/-C देने पर grep की तरह सादी लाइनों का संदर्भ प्रिंट होता है।

```sh
npx wdio session find <text>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `text` | हाँ | खोजने के लिए टेक्स्ट |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--regex` | टेक्स्ट को regular expression मानें |
| `--scope <value>` | सिर्फ़ इस ref या selector के नीचे खोजें |
| `-C, --context <n>` | आसपास के नोड के बजाय पहले और बाद की इतनी लाइनें |
| `-A, --after-context <n>` | हर मैच के बाद की इतनी लाइनें |
| `-B, --before-context <n>` | हर मैच से पहले की इतनी लाइनें |
| `--offset <n>` | इतने मैच छोड़ दें, आउटपुट कटने पर अगले मैच देखने के लिए |

**उदाहरण**

```sh
# किसी बटन का ref खोजें
npx wdio session find "Add to cart"

# सभी लिंक की सूची दिखाएँ
npx wdio session find "^\s*link" --regex --context 0
```

यह भी देखें: [`snapshot`](#snapshot), [`wait`](#wait)।

## `diff` {#diff}

नए स्नैपशॉट की पिछले स्नैपशॉट से तुलना करें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

पिछले स्नैपशॉट के बाद जो बदला है, उसका unified diff प्रिंट होता है। कोई बदलाव न हो तो "No changes" प्रिंट होता है। पहली कॉल एक बेसलाइन सेव करती है। किसी एक्शन के बाद इसका उपयोग करें, ताकि पूरा पेज दोबारा पढ़े बिना पता चले कि एक्शन ने क्या बदला। वेब पर बेसलाइन वह आख़िरी स्नैपशॉट होता है जो `--viewport` के बिना लिया गया हो।

```sh
npx wdio session diff
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--baseline <value>` | तुलना के लिए स्नैपशॉट फ़ाइल |
| `--scope <value>` | सिर्फ़ इस ref या selector के अंदर का स्नैपशॉट, `snapshot --scope` की तरह |
| `--interactive` | सिर्फ़ इंटरैक्टिव एलिमेंट, `snapshot -i` की तरह |

**उदाहरण**

```sh
# देखें कि एक click से क्या बदला
npx wdio session click e7 && npx wdio session diff

# सेव किए गए स्नैपशॉट से तुलना करें
npx wdio session diff --baseline before.yml
```

यह भी देखें: [`snapshot`](#snapshot), [`find`](#find)।

## `screenshot` {#screenshot}

viewport, किसी एलिमेंट या पूरे पेज की PNG सेव करें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह फ़ाइल पाथ और इमेज का साइज़ प्रिंट करता है। जब सवाल लेआउट या दिखावट का हो, तब स्क्रीनशॉट लें। टेक्स्ट और स्थिति पढ़ने के लिए `snapshot` और `get` का उपयोग करें।

```sh
npx wdio session screenshot [target]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | नहीं | कैप्चर करने वाले एलिमेंट का ref या selector |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--full` | पूरा पेज (वेब) |
| `--path <value>` | आउटपुट फ़ाइल |

**उदाहरण**

```sh
# viewport कैप्चर करें
npx wdio session screenshot

# एक एलिमेंट कैप्चर करें
npx wdio session screenshot e5 --path card.png

# पूरा पेज कैप्चर करें
npx wdio session screenshot --full
```

यह भी देखें: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot)।

## `pdf` {#pdf}

वर्तमान पेज को PDF के रूप में सेव करें। वेब पर लागू।

यह `browser.savePDF` कॉल करता है। BiDi सेशन Chrome, Edge और Firefox में `browsingContext.print` से प्रिंट करता है, चाहे ब्राउज़र headed हो या headless। Classic सेशन `printPage` का उपयोग करता है। पुराने Chrome में `printPage` सिर्फ़ headless मोड में काम करता है।

```sh
npx wdio session pdf [file]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `file` | नहीं | आउटपुट फ़ाइल (.pdf पर ख़त्म होनी चाहिए) |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--path <value>` | आउटपुट फ़ाइल (.pdf पर ख़त्म होनी चाहिए) |

**उदाहरण**

```sh
# वर्तमान डायरेक्टरी में report.pdf लिखें
npx wdio session pdf report.pdf
```

यह भी देखें: [`screenshot`](#screenshot)।

## `source` {#source}

पेज का HTML या ऐप का XML सेव करें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह फ़ाइल लिखता है और उसका पाथ और साइज़ प्रिंट करता है। जब स्नैपशॉट में आपकी ज़रूरत की चीज़ न दिखे, जैसे selector के लिए attributes, तब इसका उपयोग करें।

```sh
npx wdio session source
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--path <value>` | आउटपुट फ़ाइल |

**उदाहरण**

```sh
# HTML को वर्तमान डायरेक्टरी में सेव करें
npx wdio session source --path page.html
```

यह भी देखें: [`snapshot`](#snapshot), [`get`](#get)।

## `get` {#get}

text, html, value, कोई attribute, title, URL, count या box पढ़ें। वेब पर लागू।

यह वैल्यू प्रिंट करता है, फिर वह WebdriverIO कोड जो इसने चलाया (`→ …`)। सिर्फ़ वैल्यू प्रिंट करने के लिए -q दें, जैसे उसे किसी शेल वेरिएबल में लेने के लिए। किसी वैल्यू के लिए assertion लिखने से पहले उसे पढ़ लें।

```sh
npx wdio session get <sub> [target] [name]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | नहीं | ref या selector (title और url के लिए उपयोग नहीं होता) |
| `name` | नहीं | attribute का नाम (सिर्फ़ attr के लिए) |

**उदाहरण**

```sh
# किसी ref का टेक्स्ट
npx wdio session get text e1

# वर्तमान URL
npx wdio session get url

# सिर्फ़ वैल्यू, शेल वेरिएबल के लिए
url=$(npx wdio session get url -q)

# किसी लिंक का href
npx wdio session get attr e3 href

# कितने एलिमेंट मेल खाते हैं
npx wdio session get count "aria/Remove"
```

यह भी देखें: [`is`](#is), [`wait`](#wait), [`exec`](#exec)।

## `is` {#is}

जाँचें कि कोई एलिमेंट visible, enabled या checked है या नहीं। वेब पर लागू।

यह true या false प्रिंट करता है, फिर वह WebdriverIO कोड जो इसने चलाया। सिर्फ़ वैल्यू प्रिंट करने के लिए -q दें। दोनों ही स्थितियों में एग्ज़िट कोड 0 होता है।

```sh
npx wdio session is <sub> <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | visible \| enabled \| checked |
| `target` | हाँ | ref या selector |

**उदाहरण**

```sh
# true या false प्रिंट करें
npx wdio session is visible e1

# किसी बटन को उसके लेबल से जाँचें
npx wdio session is enabled "aria/Place order"
```

यह भी देखें: [`get`](#get), [`wait`](#wait)।

## `logs` {#logs}

पिछली कॉल के बाद के console, पेज त्रुटि, नेटवर्क और डिवाइस लॉग प्रिंट करें। वेब और नेटिव मोबाइल पर लागू।

हर कॉल एक रीड कर्सर को आगे बढ़ाती है, इसलिए अगली कॉल सिर्फ़ नई एंट्री दिखाती है। किसी एक्शन के बाद इसे चलाएँ, ताकि उस एक्शन से हुई त्रुटियाँ दिखें।

```sh
npx wdio session logs
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--errors` | सिर्फ़ त्रुटियाँ |
| `--network` | सिर्फ़ नेटवर्क एंट्री |
| `--since <value>` | सिर्फ़ इस अवधि से नई एंट्री (जैसे 30s) |
| `--peek` | रीड कर्सर आगे न बढ़ाएँ |
| `--source <browser\|driver\|logcat\|syslog\|main>` | लॉग का स्रोत |

**उदाहरण**

```sh
# एक click से हुई त्रुटियाँ
npx wdio session click e4 && npx wdio session logs --errors

# हाल की एंट्री, अगली कॉल के लिए भी रखें
npx wdio session logs --since 30s --peek
```

यह भी देखें: [`requests`](#requests)।

## `navigate` {#navigate}

कोई URL खोलें। वेब पर लागू।

यह `example.com`, पूरे URL और baseUrl के सापेक्ष पाथ स्वीकार करता है। पहले यह किसी भी फ़्रेम से बाहर निकलता है। फिर नया URL और title प्रिंट करता है।

```sh
npx wdio session navigate <url>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `url` | हाँ | URL (सापेक्ष URL baseUrl का उपयोग करते हैं) |

**उदाहरण**

```sh
# किसी पेज पर जाएँ और उसे देखें
npx wdio session navigate /cart && npx wdio session snapshot -i

# दूसरी साइट खोलें
npx wdio session navigate example.com
```

यह भी देखें: [`back`](#back), [`reload`](#reload), [`wait`](#wait)।

## `back` {#back}

पीछे जाएँ। वेब पर लागू।

```sh
npx wdio session back
```

**उदाहरण**

```sh
# एक पेज पीछे जाएँ
npx wdio session back
```

यह भी देखें: [`forward`](#forward), [`navigate`](#navigate)।

## `forward` {#forward}

आगे जाएँ। वेब पर लागू।

```sh
npx wdio session forward
```

**उदाहरण**

```sh
# एक पेज आगे जाएँ
npx wdio session forward
```

यह भी देखें: [`back`](#back), [`navigate`](#navigate)।

## `reload` {#reload}

पेज रीलोड करें। वेब पर लागू।

```sh
npx wdio session reload
```

**उदाहरण**

```sh
# रीलोड करें और नेटवर्क शांत होने तक इंतज़ार करें
npx wdio session reload && npx wdio session wait --load networkidle
```

यह भी देखें: [`navigate`](#navigate), [`wait`](#wait)।

## `wait` {#wait}

किसी एलिमेंट, टेक्स्ट, URL, लोड स्टेट, शर्त या कुछ मिलीसेकंड का इंतज़ार करें। वेब पर लागू।

इनमें से ठीक एक चीज़ दें: ref या selector, --text, --url, --load, --fn, या मिलीसेकंड। --limit पूरा होने पर कमांड एग्ज़िट कोड 1 के साथ विफल होता है।

रुकने (pause) के बजाय किसी शर्त का इंतज़ार करें। यह बात यहाँ भी लागू है और कमांड की चेन में `sleep` पर भी। 30 सेकंड से लंबा pause अस्वीकार कर दिया जाता है।

```sh
npx wdio session wait [target]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | नहीं | ref, selector या मिलीसेकंड |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--text <value>` | तब तक इंतज़ार करें जब तक पेज में यह टेक्स्ट न आ जाए |
| `--url <value>` | तब तक इंतज़ार करें जब तक URL मेल न खाए (substring, या * और ** globs) |
| `--load <value>` | domcontentloaded, load या networkidle |
| `--fn <value>` | तब तक इंतज़ार करें जब तक यह JavaScript expression true न हो |
| `--state <value>` | target के साथ: visible (डिफ़ॉल्ट), hidden, enabled या disabled |
| `--limit <n>` | इंतज़ार की अवधि, मिलीसेकंड में (डिफ़ॉल्ट 10000) |

**उदाहरण**

```sh
# तब तक इंतज़ार करें जब तक ref दिखाई न दे
npx wdio session wait e1

# तब तक इंतज़ार करें जब तक spinner गायब न हो जाए
npx wdio session wait "aria/Loading" --state hidden

# एक्शन करें, नतीजे का इंतज़ार करें, फिर दोबारा देखें
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# किसी URL का इंतज़ार करें
npx wdio session wait --url "**/dashboard"

# तब तक इंतज़ार करें जब तक कोई रिक्वेस्ट चालू न रहे
npx wdio session wait --load networkidle

# 500ms रुकें
npx wdio session wait 500
```

यह भी देखें: [`find`](#find), [`is`](#is), [`get`](#get)।

## `click` {#click}

किसी एलिमेंट पर click करें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह प्रिंट करता है कि किस चीज़ पर click हुआ। अगर click से नेविगेशन हुआ, तो नया URL भी प्रिंट होता है। अगले पेज पर refs का उपयोग करने से पहले नया स्नैपशॉट लें। अगर एलिमेंट छिपा है या किसी चीज़ से ढका है, तो कमांड तुरंत विफल होता है और बताता है कि रास्ते में क्या है। `x,y` देने पर viewport के उस बिंदु पर click होता है। पिक्सेल ऊपर-बाएँ कोने से गिने जाते हैं, जैसे स्क्रीनशॉट में। यह उन चीज़ों के लिए है जिनका कोई ref नहीं होता, जैसे canvas या मैप।

```sh
npx wdio session click <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12), WebdriverIO selector, या x,y viewport कोऑर्डिनेट्स |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--double` | डबल click |
| `--right` | राइट click |
| `--new-tab` | लिंक को नए टैब में खोलें और उस पर स्विच करें |

**उदाहरण**

```sh
# नवीनतम स्नैपशॉट के किसी ref पर click करें
npx wdio session click e3

# accessible name से click करें
npx wdio session click "aria/Add to cart"

# click करें, इंतज़ार करें, फिर दोबारा देखें
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# लिंक को नए टैब में खोलें
npx wdio session click e8 --new-tab

# viewport के किसी बिंदु पर click करें, जैसे मैप पर
npx wdio session click 320,480
```

यह भी देखें: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot)।

## `tap` {#tap}

किसी एलिमेंट पर tap करें (मोबाइल)। नेटिव मोबाइल पर लागू।

```sh
npx wdio session tap <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |

**उदाहरण**

```sh
# नवीनतम स्नैपशॉट के किसी ref पर tap करें
npx wdio session tap e2
```

यह भी देखें: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe)।

## `fill` {#fill}

किसी input की वैल्यू बदलें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह पहले फ़ील्ड को खाली करता है। जिस एलिमेंट पर फ़ोकस है उसमें टाइप करने के लिए `type` का उपयोग करें। Enter जैसी कीज़ भेजने के लिए `press` का उपयोग करें।

```sh
npx wdio session fill <target> <text..>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |
| `text` | हाँ | टेक्स्ट (target के बाद के शब्द स्पेस से जोड़े जाते हैं) |

**उदाहरण**

```sh
# कोई फ़ील्ड भरें
npx wdio session fill e2 ada@example.com

# फ़ॉर्म भरें और सबमिट करें
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

यह भी देखें: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check)।

## `type` {#type}

किसी एलिमेंट में या फ़ोकस वाले एलिमेंट में टाइप करें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

यह टेक्स्ट को की-प्रेस के रूप में भेजता है और कुछ भी खाली नहीं करता। `type e2 Ada` e2 में टाइप करता है, जबकि `type Ada` उस एलिमेंट में टाइप करता है जिस पर फ़ोकस है। वैल्यू बदलने के लिए `fill` का उपयोग करें।

```sh
npx wdio session type <text..>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `text` | हाँ | टेक्स्ट (शब्द स्पेस से जोड़े जाते हैं)। फ़ोकस वाले एलिमेंट के बजाय किसी ख़ास एलिमेंट में टाइप करने के लिए ref से शुरू करें, जैसे `type e2 Ada` |

**उदाहरण**

```sh
# किसी फ़ील्ड में टाइप करें
npx wdio session type e5 hello

# जिस पर फ़ोकस है उसमें टाइप करें
npx wdio session focus e5 && npx wdio session type "hello"
```

यह भी देखें: [`fill`](#fill), [`press`](#press), [`focus`](#focus)।

## `press` {#press}

कीज़ दबाएँ, जैसे Enter, Control+a। वेब और नेटिव डेस्कटॉप पर लागू।

कीज़ को + से जोड़ें। नामों में केस मायने नहीं रखता। ctrl, cmd, esc, up, down, left और right जैसे छोटे रूप भी स्वीकार किए जाते हैं।

```sh
npx wdio session press <keys>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `keys` | हाँ | की कॉम्बिनेशन |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--times <n>` | इसे इतनी बार दबाएँ (अधिकतम 100), जैसे slider खिसकाने के लिए |

**उदाहरण**

```sh
# फ़ॉर्म सबमिट करें
npx wdio session press Enter

# फ़ोकस वाले slider को पाँच स्टेप खिसकाएँ
npx wdio session press ArrowRight --times 5

# सब कुछ चुनें
npx wdio session press Control+a

# फ़ोकस पीछे ले जाएँ
npx wdio session press Shift+Tab
```

यह भी देखें: [`type`](#type), [`fill`](#fill)।

## `select` {#select}

किसी `<select>` का विकल्प चुनें। वेब पर लागू।

```sh
npx wdio session select <target> <value>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |
| `value` | हाँ | विकल्प का टेक्स्ट, value या index |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--by <text\|value\|index>` | विकल्प का मिलान कैसे करें (डिफ़ॉल्ट text) |

**उदाहरण**

```sh
# दिखने वाले टेक्स्ट से चुनें
npx wdio session select e6 Germany

# value से चुनें
npx wdio session select e6 de --by value
```

यह भी देखें: [`fill`](#fill), [`check`](#check)।

## `upload` {#upload}

किसी फ़ाइल input में फ़ाइल सेट करें। वेब पर लागू।

पाथ आपकी वर्किंग डायरेक्टरी के सापेक्ष होता है। सीधे `<input type="file">` को टार्गेट करें, फ़ाइल picker खोलने वाले बटन को नहीं।

```sh
npx wdio session upload <target> <file>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |
| `file` | हाँ | अपलोड करने वाली फ़ाइल |

**उदाहरण**

```sh
# एक फ़ाइल अटैच करें
npx wdio session upload e9 ./fixtures/avatar.png
```

यह भी देखें: [`fill`](#fill)।

## `hover` {#hover}

पॉइंटर को किसी एलिमेंट के ऊपर ले जाएँ। वेब और नेटिव डेस्कटॉप पर लागू।

```sh
npx wdio session hover <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |

**उदाहरण**

```sh
# hover मेनू खोलें और उसे देखें
npx wdio session hover e4 && npx wdio session snapshot -i
```

यह भी देखें: [`click`](#click)।

## `focus` {#focus}

किसी एलिमेंट पर फ़ोकस करें। वेब पर लागू।

```sh
npx wdio session focus <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |

**उदाहरण**

```sh
# `type` से पहले किसी फ़ील्ड पर फ़ोकस करें
npx wdio session focus e5
```

यह भी देखें: [`type`](#type), [`press`](#press)।

## `check` {#check}

किसी checkbox या radio को check करें। वेब पर लागू।

अगर वह पहले से checked है, तो कुछ नहीं होता। अगर अंत में वह checked नहीं होता, तो कमांड विफल होता है।

```sh
npx wdio session check <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |

**उदाहरण**

```sh
# शर्तें स्वीकार करें
npx wdio session check e7
```

यह भी देखें: [`uncheck`](#uncheck), [`is`](#is)।

## `uncheck` {#uncheck}

किसी checkbox को uncheck करें। वेब पर लागू।

अगर वह पहले से unchecked है, तो कुछ नहीं होता। चुना हुआ radio बटन uncheck नहीं किया जा सकता।

```sh
npx wdio session uncheck <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |

**उदाहरण**

```sh
# न्यूज़लेटर से ऑप्ट आउट करें
npx wdio session uncheck e7
```

यह भी देखें: [`check`](#check), [`is`](#is)।

## `drag` {#drag}

किसी एलिमेंट को खींचकर दूसरे एलिमेंट पर छोड़ें। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

```sh
npx wdio session drag <from> <to>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `from` | हाँ | खींचने वाले एलिमेंट का ref या selector |
| `to` | हाँ | जिस पर छोड़ना है उसका ref या selector |

**उदाहरण**

```sh
# किसी कार्ड को दूसरे कॉलम में ले जाएँ
npx wdio session drag e3 e9
```

यह भी देखें: [`scroll`](#scroll)।

## `scroll` {#scroll}

किसी एलिमेंट को स्क्रॉल करके दिखाएँ, या पेज को स्क्रॉल करें। वेब पर लागू।

target के बिना यह 600px नीचे स्क्रॉल करता है। lazy-load होने वाला कंटेंट अगले स्नैपशॉट में दिखता है।

```sh
npx wdio session scroll [target]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | नहीं | ref, selector, up, down, top या bottom |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--px <n>` | up/down के लिए पिक्सेल (डिफ़ॉल्ट 600) |

**उदाहरण**

```sh
# किसी एलिमेंट को स्क्रॉल करके दिखाएँ
npx wdio session scroll e40

# और नतीजे लोड करें और उन्हें देखें
npx wdio session scroll bottom && npx wdio session snapshot -i

# दो स्क्रीन जितना स्क्रॉल करें
npx wdio session scroll down --px 1200
```

यह भी देखें: [`swipe`](#swipe), [`snapshot`](#snapshot)।

## `swipe` {#swipe}

स्क्रीन पर swipe करें (मोबाइल)। नेटिव मोबाइल पर लागू।

```sh
npx wdio session swipe <direction>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `direction` | हाँ | up \| down \| left \| right |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--percent <n>` | swipe की लंबाई, 0..1 |

**उदाहरण**

```sh
# किसी लिस्ट को स्क्रॉल करें और उसे देखें
npx wdio session swipe up && npx wdio session snapshot
```

यह भी देखें: [`scroll`](#scroll), [`tap`](#tap)।

## `long-press` {#long-press}

किसी एलिमेंट को देर तक दबाएँ (मोबाइल)। नेटिव मोबाइल पर लागू।

```sh
npx wdio session long-press <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref (e12) या WebdriverIO selector |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--duration <n>` | मिलीसेकंड |

**उदाहरण**

```sh
# context मेनू खोलें
npx wdio session long-press e4 --duration 1500
```

यह भी देखें: [`tap`](#tap)।

## `tabs` {#tabs}

टैब की सूची देखें, टैब खोलें, स्विच करें या बंद करें। वेब पर लागू।

सबकमांड के बिना यह index के साथ टैब की सूची दिखाता है, और वर्तमान टैब चिह्नित रहता है। `new` एक टैब खोलता है और उस पर स्विच करता है। `switch` और `close` एक index या handle लेते हैं।

```sh
npx wdio session tabs [sub] [arg]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | नहीं | switch \| new \| close |
| `arg` | नहीं | index, handle या URL |

**उदाहरण**

```sh
# टैब की सूची दिखाएँ
npx wdio session tabs

# एक टैब खोलें
npx wdio session tabs new http://localhost:3000/help

# पहले टैब पर वापस जाएँ
npx wdio session tabs switch 0

# दूसरा टैब बंद करें
npx wdio session tabs close 1
```

यह भी देखें: [`windows`](#windows), [`frame`](#frame)।

## `windows` {#windows}

विंडो की सूची देखें या विंडो स्विच करें। वेब और नेटिव डेस्कटॉप पर लागू।

```sh
npx wdio session windows [sub] [arg]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | नहीं | switch |
| `arg` | नहीं | index या handle |

**उदाहरण**

```sh
# विंडो की सूची दिखाएँ
npx wdio session windows

# दूसरी विंडो पर स्विच करें
npx wdio session windows switch 1
```

यह भी देखें: [`tabs`](#tabs)।

## `frame` {#frame}

किसी iframe में, parent में या top पर स्विच करें। वेब पर लागू।

पेज का स्नैपशॉट पहले से ही उसके iframes का कंटेंट दिखाता है, ऐसे refs के साथ जिन्हें एक्शन सीधे उपयोग कर सकते हैं। इसलिए `frame` की ज़रूरत सिर्फ़ दो स्थितियों में है: जब कुछ समय तक एक ही फ़्रेम के अंदर काम करना हो, या जब स्नैपशॉट ने किसी फ़्रेम को छोटा करके दिखाया हो। वापस स्विच करने तक स्नैपशॉट और एक्शन वर्तमान फ़्रेम पर लागू होते हैं। `navigate` टॉप डॉक्यूमेंट पर लौट आता है।

```sh
npx wdio session frame <target>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | हाँ | ref, selector, parent या top |

**उदाहरण**

```sh
# iframe में जाएँ और अंदर देखें
npx wdio session frame e12 && npx wdio session snapshot -i

# पेज पर वापस जाएँ
npx wdio session frame top
```

यह भी देखें: [`tabs`](#tabs), [`snapshot`](#snapshot)।

## `contexts` {#contexts}

native/webview contexts की सूची देखें या स्विच करें। नेटिव मोबाइल पर लागू।

```sh
npx wdio session contexts [sub] [name]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | नहीं | switch |
| `name` | नहीं | context का नाम |

**उदाहरण**

```sh
# NATIVE_APP और WEBVIEW contexts की सूची दिखाएँ
npx wdio session contexts

# webview को चलाएँ
npx wdio session contexts switch WEBVIEW_com.example.shop
```

यह भी देखें: [`snapshot`](#snapshot)।

## `dialog` {#dialog}

खुले dialog को स्वीकार करें, खारिज करें या उसकी जानकारी दें। वेब और नेटिव मोबाइल पर लागू।

खुला alert, confirm या prompt बाकी एक्शन को रोक देता है। वे एक्शन विफल होते हैं और यह कमांड चलाने का सुझाव देते हैं।

```sh
npx wdio session dialog <sub>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | accept \| dismiss \| status |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--text <value>` | prompt का टेक्स्ट (सिर्फ़ accept) |

**उदाहरण**

```sh
# खुला dialog दिखाएँ
npx wdio session dialog status

# पुष्टि करें
npx wdio session dialog accept

# prompt का जवाब दें
npx wdio session dialog accept --text "Ada"
```

यह भी देखें: [`click`](#click)।

## `app` {#app}

कोई ऐप लॉन्च, बंद या इंस्टॉल करें, या उसकी स्थिति जानें। नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

```sh
npx wdio session app <sub> <id>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | launch \| terminate \| install \| state |
| `id` | हाँ | ऐप id, bundle id या फ़ाइल |

**उदाहरण**

```sh
# ऐप को रीस्टार्ट करें
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# क्या यह चल रहा है?
npx wdio session app state com.example.shop
```

यह भी देखें: [`deeplink`](#deeplink), [`background`](#background)।

## `deeplink` {#deeplink}

कोई deep link खोलें। नेटिव मोबाइल पर लागू।

```sh
npx wdio session deeplink <url>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `url` | हाँ | URL |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--package <value>` | Android पैकेज या iOS bundle id |

**उदाहरण**

```sh
# किसी प्रोडक्ट की स्क्रीन खोलें
npx wdio session deeplink shop://product/42 --package com.example.shop
```

यह भी देखें: [`app`](#app)।

## `rotate` {#rotate}

डिवाइस को घुमाएँ। नेटिव मोबाइल पर लागू।

```sh
npx wdio session rotate <orientation>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `orientation` | हाँ | portrait \| landscape |

**उदाहरण**

```sh
# डिवाइस को आड़ा करें
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

ऑन-स्क्रीन कीबोर्ड छिपाएँ। नेटिव मोबाइल पर लागू।

```sh
npx wdio session keyboard <sub>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | hide |

**उदाहरण**

```sh
# कीबोर्ड के नीचे छिपे एलिमेंट दिखाएँ
npx wdio session keyboard hide
```

## `background` {#background}

ऐप को बैकग्राउंड में भेजें। नेटिव मोबाइल पर लागू।

```sh
npx wdio session background <seconds>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `seconds` | हाँ | सेकंड (-1 देने पर ऐप बैकग्राउंड में ही रहता है) |

**उदाहरण**

```sh
# ऐप को 3 सेकंड के लिए बैकग्राउंड में भेजें
npx wdio session background 3
```

यह भी देखें: [`app`](#app)।

## `lock` {#lock}

डिवाइस लॉक करें। नेटिव मोबाइल पर लागू।

```sh
npx wdio session lock
```

**उदाहरण**

```sh
# स्क्रीन लॉक करें
npx wdio session lock
```

यह भी देखें: [`unlock`](#unlock)।

## `unlock` {#unlock}

डिवाइस अनलॉक करें। नेटिव मोबाइल पर लागू।

```sh
npx wdio session unlock
```

**उदाहरण**

```sh
# स्क्रीन अनलॉक करें
npx wdio session unlock
```

यह भी देखें: [`lock`](#lock)।

## `geolocation` {#geolocation}

geolocation सेट करें। वेब और नेटिव मोबाइल पर लागू।

```sh
npx wdio session geolocation <lat> <lon>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `lat` | हाँ | अक्षांश |
| `lon` | हाँ | देशांतर |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--accuracy <n>` | सटीकता, मीटर में |

**उदाहरण**

```sh
# बर्लिन में होने का दिखावा करें
npx wdio session geolocation 52.52 13.405
```

यह भी देखें: [`emulate`](#emulate)।

## `emulate` {#emulate}

किसी डिवाइस, viewport, नेटवर्क, cpu, clock या BiDi emulation scope को emulate करें। वेब पर लागू।

emulation तब तक बना रहता है जब तक `emulate reset` न चलाया जाए या सेशन समाप्त न हो। उसी प्रकार का emulation दोबारा सेट करने पर पुराना बदल जाता है। बिना वैल्यू के `emulate device` डिवाइस के नामों की सूची दिखाता है। नेटवर्क presets और cpu throttling के लिए Chromium ब्राउज़र चाहिए।

```sh
npx wdio session emulate <sub> [value]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | नहीं | emulation की वैल्यू |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--dpr <n>` | डिवाइस पिक्सेल रेशियो (viewport) |
| `--tick <n>` | emulated clock को इतने ms आगे बढ़ाएँ (clock) |

**उदाहरण**

```sh
# एक फ़ोन emulate करें
npx wdio session emulate device "iPhone 15"

# viewport सेट करें
npx wdio session emulate viewport 375x812 --dpr 3

# ऑफ़लाइन जाएँ
npx wdio session emulate network offline

# डार्क मोड
npx wdio session emulate color-scheme dark

# तारीख स्थिर करें
npx wdio session emulate clock 2030-01-01T00:00:00Z

# मोशन कम करें
npx wdio session emulate media prefersReducedMotion=reduce

# सभी emulation हटाएँ
npx wdio session emulate reset
```

यह भी देखें: [`geolocation`](#geolocation), [`screenshot`](#screenshot)।

## `requests` {#requests}

कैप्चर की गई नेटवर्क रिक्वेस्ट की सूची दिखाएँ (BiDi)। वेब पर लागू।

```sh
npx wdio session requests
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--filter <value>` | substring या glob |
| `--failed` | सिर्फ़ विफल रिक्वेस्ट |
| `--since <value>` | सिर्फ़ इस अवधि से नई रिक्वेस्ट |
| `--limit <n>` | अधिकतम लाइनें (डिफ़ॉल्ट 50) |

**उदाहरण**

```sh
# सिर्फ़ API कॉल
npx wdio session requests --filter "**/api/**"

# वे रिक्वेस्ट जो एक click के बाद विफल हुईं
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

यह भी देखें: [`mock`](#mock), [`logs`](#logs)।

## `mock` {#mock}

किसी URL पैटर्न के लिए responses को mock करें (BiDi)। वेब पर लागू।

यह mock id (m1, m2, …) प्रिंट करता है। उसी पैटर्न को दोबारा mock करने पर पिछला mock बदल जाता है।

```sh
npx wdio session mock <pattern>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `pattern` | हाँ | URL पैटर्न |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--status <n>` | स्टेटस कोड |
| `--body <value>` | body, JSON/टेक्स्ट के रूप में या फ़ाइल पाथ |
| `--header <value>` | हेडर k:v (दोहराया जा सकता है) |
| `--abort` | मेल खाने वाली रिक्वेस्ट रद्द करें |
| `--method <value>` | सिर्फ़ यह method |
| `--once` | सिर्फ़ अगली रिक्वेस्ट |

**उदाहरण**

```sh
# तय JSON लौटाएँ
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# अगली रिक्वेस्ट विफल करें
npx wdio session mock "**/api/cart" --status 500 --once

# इमेज ब्लॉक करें
npx wdio session mock "**/*.png" --abort
```

यह भी देखें: [`unmock`](#unmock), [`requests`](#requests)।

## `unmock` {#unmock}

mocks हटाएँ। वेब पर लागू।

```sh
npx wdio session unmock [pattern]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `pattern` | नहीं | पैटर्न या mock id |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--all` | सभी mocks हटाएँ |

**उदाहरण**

```sh
# एक mock हटाएँ
npx wdio session unmock m1

# सभी mocks हटाएँ
npx wdio session unmock --all
```

यह भी देखें: [`mock`](#mock)।

## `cookies` {#cookies}

cookies पढ़ें, सेट करें या हटाएँ। वेब पर लागू।

सबकमांड के बिना यह हर cookie को name=value के रूप में प्रिंट करता है। नाम के बिना `clear` सभी cookies हटा देता है।

```sh
npx wdio session cookies [sub] [name] [value]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | नहीं | get \| set \| clear |
| `name` | नहीं | cookie का नाम |
| `value` | नहीं | cookie की वैल्यू |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--domain <value>` | cookie डोमेन (set) |
| `--path <value>` | cookie पाथ (set) |
| `--http-only` | HttpOnly cookie (set) |
| `--secure` | Secure cookie (set) |
| `--same-site <value>` | lax, strict, none या default (set) |
| `--expiry <n>` | समाप्ति, सेकंड में Unix timestamp के रूप में (set) |

**उदाहरण**

```sh
# cookies की सूची दिखाएँ
npx wdio session cookies

# एक cookie की वैल्यू
npx wdio session cookies get session

# एक cookie सेट करें और रीलोड करें
npx wdio session cookies set session abc && npx wdio session reload

# सभी cookies हटाएँ
npx wdio session cookies clear
```

यह भी देखें: [`storage`](#storage), [`state`](#state)।

## `storage` {#storage}

localStorage (या sessionStorage) पढ़ें, सेट करें या खाली करें। वेब पर लागू।

सबकमांड के बिना यह हर एंट्री प्रिंट करता है। key के बिना `clear` पूरा store खाली कर देता है।

```sh
npx wdio session storage [sub] [key] [value]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | नहीं | get \| set \| clear |
| `key` | नहीं | key |
| `value` | नहीं | वैल्यू |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--session-storage` | sessionStorage का उपयोग करें |

**उदाहरण**

```sh
# localStorage की सूची दिखाएँ
npx wdio session storage

# एक key सेट करें
npx wdio session storage set token abc

# sessionStorage खाली करें
npx wdio session storage clear --session-storage
```

यह भी देखें: [`cookies`](#cookies), [`state`](#state)।

## `state` {#state}

cookies और storage सेव या लोड करें। वेब पर लागू।

`save` वर्तमान origin के cookies, localStorage और sessionStorage को एक JSON फ़ाइल में लिखता है। `load` उस origin को खोलता है और इन्हें वापस लाता है, जैसे लॉगिन छोड़ने के लिए।

```sh
npx wdio session state <sub> <file>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | save \| load |
| `file` | हाँ | स्टेट फ़ाइल |

**उदाहरण**

```sh
# लॉग-इन स्थिति सेव करें
npx wdio session state save .wdio/logged-in.json

# लॉग-इन स्थिति में शुरू करें
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

यह भी देखें: [`cookies`](#cookies), [`storage`](#storage)।

## `visual` {#visual}

@wdio/visual-service के ज़रिए विज़ुअल स्नैपशॉट। वेब, नेटिव मोबाइल और नेटिव डेस्कटॉप पर लागू।

सबकमांड:

- `save`: .wdio/visual/baseline में एक बेसलाइन सेव करता है।
- `check`: बेसलाइन से तुलना करता है और अंतर प्रिंट करता है।
- `accept`: आख़िरी वास्तविक इमेज को बेसलाइन बना देता है।
- `list`: tags दिखाता है।

इसके लिए प्रोजेक्ट में @wdio/visual-service होना चाहिए।

```sh
npx wdio session visual <sub> [tag]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | save \| check \| accept \| list |
| `tag` | नहीं | इमेज tag |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--element <value>` | सिर्फ़ यह एलिमेंट |
| `--full` | पूरा पेज |
| `--tabbable` | tabbable पेज |
| `--threshold <n>` | अनुमत अंतर, प्रतिशत में (डिफ़ॉल्ट 0) |
| `--all` | accept: सभी tags |

**उदाहरण**

```sh
# एक बेसलाइन सेव करें
npx wdio session visual save cart

# उससे तुलना करें
npx wdio session visual check cart --threshold 0.5

# जानबूझकर किया गया बदलाव स्वीकार करें
npx wdio session visual accept cart
```

यह भी देखें: [`screenshot`](#screenshot)।

## `trace` {#trace}

हर स्टेप को स्क्रीनशॉट और स्नैपशॉट के साथ रिकॉर्ड करें।

`stop` trace डायरेक्टरी और स्टेप्स का ट्रांसक्रिप्ट प्रिंट करता है।

```sh
npx wdio session trace <sub>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | start \| stop |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--screenshots` | हर स्टेप के बाद स्क्रीनशॉट (छोड़ने के लिए --no-screenshots) |
| `--snapshots` | हर स्टेप के बाद स्नैपशॉट (छोड़ने के लिए --no-snapshots) |

**उदाहरण**

```sh
# tracing शुरू करें
npx wdio session trace start

# रोकें और ट्रांसक्रिप्ट प्रिंट करें
npx wdio session trace stop
```

यह भी देखें: [`record`](#record), [`history`](#history)।

## `record` {#record}

वीडियो रिकॉर्ड करें। वेब और नेटिव मोबाइल पर लागू।

```sh
npx wdio session record <sub>
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `sub` | हाँ | start \| stop |

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--fps <n>` | फ़्रेम प्रति सेकंड (डिफ़ॉल्ट 5) |
| `--path <value>` | आउटपुट फ़ाइल |

**उदाहरण**

```sh
# रिकॉर्डिंग शुरू करें
npx wdio session record start

# रोकें और वीडियो सेव करें
npx wdio session record stop --path checkout.mp4
```

यह भी देखें: [`trace`](#trace), [`screenshot`](#screenshot)।

## `history` {#history}

रिकॉर्ड किए गए स्टेप प्रिंट करें।

पेज बदलने वाला हर एक्शन अपना चलाया हुआ WebdriverIO कोड रिकॉर्ड करता है। `export` इस हिस्ट्री को एक spec में बदल देता है।

```sh
npx wdio session history
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--clear` | हिस्ट्री साफ़ करें |

**उदाहरण**

```sh
# अब तक के स्टेप दिखाएँ
npx wdio session history

# जो स्टेप रखने हैं, उनसे पहले रिकॉर्डिंग फिर से शुरू करें
npx wdio session history --clear
```

यह भी देखें: [`export`](#export), [`exec`](#exec)।

## `export` {#export}

हिस्ट्री से एक spec बनाएँ।

यह रिकॉर्ड किए गए स्टेप्स के साथ एक describe/it spec लिखता है। refs स्थिर selectors बन जाते हैं और हेल्पर्स कस्टम कमांड बन जाते हैं। --out के बिना फ़ाइल आर्टिफ़ैक्ट्स डायरेक्टरी में जाती है। spec पास होता है या नहीं, यह जाँचने के लिए उसे `wdio run` से चलाएँ।

```sh
npx wdio session export
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--out <value>` | आउटपुट फ़ाइल |
| `--title <value>` | suite का टाइटल |
| `--page-objects` | page objects बनाएँ |
| `--framework <mocha\|jasmine>` | फ़्रेमवर्क (डिफ़ॉल्ट mocha) |

**उदाहरण**

```sh
# spec लिखें
npx wdio session export --out test/specs/cart.e2e.ts

# spec लिखें और उसे चलाएँ
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

यह भी देखें: [`history`](#history), [`helpers`](#helpers)।

## `resume` {#resume}

wdio run --debug=agent से रुके हुए टेस्ट को आगे बढ़ाएँ।

`wdio run --debug=agent` विफल हो रहे टेस्ट को रोक देता है और उसे debug-`<worker>` नाम के सेशन के रूप में उपलब्ध कराता है। किसी भी एक्शन से उसकी जाँच करें, फिर resume करें। उस सेशन पर `close` चलाने से टेस्ट आगे बढ़ने के बजाय विफल हो जाता है।

```sh
npx wdio session resume
```

**उदाहरण**

```sh
# रुके हुए टेस्ट को देखें, फिर उसे आगे चलने दें
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

यह भी देखें: [`close`](#close), [`list`](#list)।

## `doctor` {#doctor}

अपने एनवायरनमेंट की जाँच करें।

हर जाँच के लिए एक लाइन प्रिंट होती है, और हर विफलता के साथ उसका समाधान बताया जाता है। कोई जाँच विफल होने पर एग्ज़िट कोड 1 होता है।

```sh
npx wdio session doctor [target]
```

**आर्ग्युमेंट्स**

| नाम | आवश्यक | विवरण |
| --- | --- | --- |
| `target` | नहीं | सिर्फ़ वह जाँचें जिसकी इस टार्गेट को ज़रूरत है |

**उदाहरण**

```sh
# सब कुछ जाँचें
npx wdio session doctor

# जाँचें कि Android सेशन के लिए क्या चाहिए
npx wdio session doctor android
```

यह भी देखें: [`open`](#open)।

## `skill` {#skill}

agent skill प्रिंट करें।

```sh
npx wdio session skill
```

**फ़्लैग**

| फ़्लैग | विवरण |
| --- | --- |
| `--install <value>` | इसे .agents/skills/wdio-session/SKILL.md (या इस डायरेक्टरी) में लिखें |

**उदाहरण**

```sh
# skill प्रिंट करें
npx wdio session skill

# इसे इस प्रोजेक्ट में जोड़ें
npx wdio session skill --install .
```