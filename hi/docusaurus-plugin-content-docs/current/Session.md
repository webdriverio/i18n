---
id: session
title: wdio session
description: छोटे wdio session कमांड्स के साथ शेल से ब्राउज़र, मोबाइल ऐप या डेस्कटॉप ऐप चलाएँ, फिर चरणों को टेस्ट के रूप में एक्सपोर्ट करें।
---

`wdio session` कई छोटे शेल कमांड्स के दौरान एक WebdriverIO सेशन को चालू रखता है। इसका उपयोग किसी UI को एक्सप्लोर करने, किसी बदलाव की जाँच करने और काम करने वाले चरणों को टेस्ट में बदलने के लिए करें। यह `@wdio/cli` (WebdriverIO v10) का हिस्सा है।

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

सेशन का नाम `default` है। `-s <name>` केवल तब पास करें जब आपको एक साथ दो सेशन की ज़रूरत हो। [targets](/docs/session/targets) पेज एक Expo guinea pig को headed Chrome विंडो में और एक Electron विंडो में, दोनों को डेस्कटॉप आकार में चलाता है। उसी ऐप के लिए Android और iOS कमांड्स उसी पेज पर हैं।

## इंस्टॉल करें {#install}

`wdio session` WebdriverIO CLI का हिस्सा है। `npx wdio` unscoped [`wdio`](https://www.npmjs.com/package/wdio) पैकेज इंस्टॉल करता है और वह CLI चलाता है। आपको `@wdio/session` स्वयं इंस्टॉल नहीं करना होता।

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` वर्कफ़्लो, समूह के अनुसार actions, global flags और exit codes प्रिंट करता है। `<action> --help` उस action के arguments, flags, प्लेटफ़ॉर्म, उदाहरण और संबंधित actions प्रिंट करता है। यही टेक्स्ट [commands](/docs/session-commands) पेज पर भी है। एजेंट skill केवल मुख्य लूप रखता है और बाकी के लिए एजेंट्स को `--help` पर भेजता है, ताकि CLI बदलने पर यह पुराना न पड़े।

एक प्रोजेक्ट scaffold करें:

```sh
npm init wdio@latest
```

"Set up coding agent support" स्वीकार करें ताकि `.agents/skills/wdio-session/SKILL.md`, एक `AGENTS.md` सेक्शन और एक `.wdio/session/` gitignore एंट्री लिखी जा सके। skill को बाद में इंस्टॉल करने के लिए:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` Node.js, ब्राउज़र, Appium, SDKs और क्लाउड क्रेडेंशियल्स की जाँच करता है। `doctor <target>` केवल वही जाँचता है जिसकी उस target को ज़रूरत है। कोई जाँच विफल होने पर प्रोसेस 1 के साथ exit करता है।

## एक पेज खोलें और उस पर कार्य करें {#open-a-page-and-act-on-it}

headless Chrome खोलें (विंडो दिखाने के लिए `--headed` जोड़ें)। `open` पेज के interactive elements प्रिंट करता है:

```sh
npx wdio session open chrome http://localhost:3000
```

एक element कुछ इस तरह दिखता है: `button "Add to cart" [ref=e3]`। उस ref का उपयोग करें। हर action बताता है कि उसने पेज पर क्या बदला, नए elements के refs के साथ, इसलिए आपको शायद ही कभी अलग से `snapshot` की ज़रूरत पड़ती है:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` और `open safari` वही URL लेते हैं। Chrome, Firefox और Edge इंस्टॉल न होने पर पहली बार उपयोग के समय डाउनलोड हो जाते हैं। लोकल Safari के लिए macOS आवश्यक है। क्लाउड या रिमोट Safari किसी भी होस्ट से काम करता है।

### Android {#android}

Android और iOS, Appium 3 के माध्यम से चलते हैं। `doctor android` किसी गायब सर्वर या ड्राइवर की रिपोर्ट इंस्टॉल कमांड के साथ करता है।

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`। नेटिव डेस्कटॉप: `open macos --bundle-id com.example.shop` और `open windows --app Root`।

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` और `open dioxus ./my-app` के लिए उनका ड्राइवर `PATH` पर होना ज़रूरी है। `DISPLAY` या `WAYLAND_DISPLAY` के बिना Linux पर, Xvfb या weston इंस्टॉल करें।

## अवलोकन और refs {#observation-and-refs}

| कमांड | किसके लिए उपयोग करें |
| --- | --- |
| `snapshot --interactive` | वे elements जिन पर आप कार्य कर सकते हैं, प्रत्येक एक ref के साथ |
| `snapshot --compact` | वही ट्री, जिसमें बिना नाम वाले खाली wrappers हटा दिए गए हों |
| `snapshot --urls` | हर लिंक पर लिंक के पते |
| `find "Add to cart"` | एक नए snapshot से एक पंक्ति |
| `diff`, `snapshot --diff` | पिछले snapshot के बाद से क्या बदला |
| `screenshot` | लेआउट। जब snapshot से सवाल का जवाब मिल जाए तो इसे छोड़ दें |
| `pdf` | वर्तमान पेज की एक PDF (`pdf report.pdf`)। BiDi सेशन headed और headless दोनों में प्रिंट करते हैं |
| `source` | पेज का HTML या नेटिव XML |

Refs नवीनतम snapshot से आते हैं। नेविगेशन के बाद फिर से snapshot लें। पुराना ref `REF_STALE` के साथ विफल होता है। अज्ञात ref `REF_NOT_FOUND` के साथ विफल होता है।

## `exec` {#exec}

`exec` WebdriverIO कोड चलाता है। कमांड्स को हमेशा `await` करें। `$` एक element लौटाता है और उसके न मिलने पर error throw करता है। कोई sync मोड नहीं है और कोई `browser.element` नहीं है।

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

`expect-webdriverio` के साथ assertions को `exec` में रखें। जब सवाल यह हो कि स्क्रीन कैसी दिखती है, तो `visual check <tag>` (`@wdio/visual-service` आवश्यक) का उपयोग करें।

## एक्सपोर्ट {#export}

`export` रिकॉर्ड किए गए चरणों से एक spec लिखता है। Refs को स्थिर selectors से बदल दिया जाता है।

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` और `open safari` वही URL लेते हैं। अन्य targets, snapshots, `exec`, export और एक paused टेस्ट रन इस सेक्शन में अलग-अलग पेज हैं।

## यह सेक्शन {#this-section}

| पेज | किसके लिए उपयोग करें |
| --- | --- |
| [Targets](/docs/session/targets) | ब्राउज़र, Android, iOS, डेस्कटॉप, Electron, Tauri, Dioxus और क्लाउड डिवाइस, जिसमें Chrome, Android और Electron में डेमो ऐप शामिल है |
| [Snapshots और refs](/docs/session/snapshots) | स्क्रीन पर क्या है, और वे refs जिन पर आप क्लिक करते हैं |
| [कोड चलाएँ](/docs/session/exec) | `exec`, assertions और visual checks |
| [एक टेस्ट एक्सपोर्ट करें](/docs/session/export) | Specs, page objects और `.wdio/helpers` |
| [एक टेस्ट डीबग करें](/docs/session/debug) | `wdio run --debug=agent` और `wdio repl --session` |
| [कमांड्स](/docs/session-commands) | हर action और flag |

## समस्या निवारण {#troubleshooting}

| संदेश | क्या करें |
| --- | --- |
| `SESSION_EXISTS` | यह नाम पहले से चल रहा है। `-s` के साथ कोई दूसरा नाम उपयोग करें, या `open --replace`। |
| `REF_STALE` / `REF_NOT_FOUND` | `snapshot` फिर से चलाएँ और उस आउटपुट से किसी ref का उपयोग करें। |
| `NOT_EDITABLE` | `fill` target एक editable फ़ील्ड नहीं है और उसके अंदर (या `aria-controls`/`aria-owns`/label के पीछे) कोई एकल editable फ़ील्ड नहीं है। `snapshot --scope <target>` चलाएँ और फ़ील्ड ref को fill करें। |
| `MISSING_DEPENDENCY` | error में बताया गया पैकेज इंस्टॉल करें, या `wdio session doctor <target>` चलाएँ। |
| `MISSING_APPIUM_DRIVER` | error में दी गई `npx appium driver install …` लाइन चलाएँ। |
| `MISSING_CREDENTIALS` | बताए गए variables को export करें। Doctor कभी भी उनके मान प्रिंट नहीं करता। |
| `Session closed from wdio session` | डीबग सेशन बंद कर दिया गया था। जब टेस्ट को जारी रहना चाहिए, तो close के बजाय resume करें। |

Exit codes: 0 सफलता, 1 action विफल हुआ, 2 उपयोग (usage), 3 कोई गायब dependency या क्रेडेंशियल्स, 4 उस नाम का कोई सेशन नहीं।

## अगले चरण {#next-steps}

- [Targets](/docs/session/targets) — एक ब्राउज़र, Android या iOS ऐप, या Electron विंडो खोलें
- [Coding Agents के लिए WebdriverIO](/docs/ai-agents) — skill, docs और प्रोजेक्ट नियम
- [wdio session कमांड्स](/docs/session-commands) — हर action और flag