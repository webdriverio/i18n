---
id: session
title: wdio session
description: छोटे wdio session कमांड के साथ shell से ब्राउज़र, मोबाइल ऐप या डेस्कटॉप ऐप चलाएँ, फिर चरणों को एक टेस्ट के रूप में export करें।
---

`wdio session` कई छोटे shell कमांड के दौरान एक WebdriverIO session को चालू रखता है। इसका उपयोग किसी UI को एक्सप्लोर करने, किसी बदलाव की जाँच करने और काम करने वाले चरणों को एक टेस्ट में बदलने के लिए करें। यह `@wdio/cli` (WebdriverIO v10) का हिस्सा है।

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

session का नाम `default` है। `-s <name>` केवल तभी पास करें जब आपको एक साथ दो sessions की आवश्यकता हो। [targets](/docs/session/targets) पेज एक Expo guinea pig को headed Chrome विंडो में और एक Electron विंडो में, दोनों को डेस्कटॉप आकार पर चलाता है। उसी ऐप के लिए Android और iOS कमांड उसी पेज पर हैं।

## Install

`wdio session` WebdriverIO CLI का हिस्सा है। `npx wdio` unscoped [`wdio`](https://www.npmjs.com/package/wdio) पैकेज को install करता है और उस CLI को चलाता है। आपको `@wdio/session` स्वयं install नहीं करना होता।

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` workflow, समूह के अनुसार actions, global flags और exit codes प्रिंट करता है। `<action> --help` उस action के arguments, flags, platforms, उदाहरण और संबंधित actions प्रिंट करता है। यही टेक्स्ट [commands](/docs/session-commands) पेज पर भी है। agent skill केवल मुख्य loop रखता है और बाकी के लिए agents को `--help` पर भेजता है, ताकि CLI बदलने पर यह पुराना न पड़े।

इसके साथ एक प्रोजेक्ट scaffold करें:

```sh
npm init wdio@latest
```

`.agents/skills/wdio-session/SKILL.md`, एक `AGENTS.md` सेक्शन और एक `.wdio/session/` gitignore entry लिखने के लिए "Set up coding agent support" स्वीकार करें। skill को बाद में इसके साथ install करें:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` Node.js, ब्राउज़र, Appium, SDKs और cloud credentials की जाँच करता है। `doctor <target>` केवल वही जाँचता है जिसकी उस target को आवश्यकता है। कोई जाँच विफल होने पर process 1 के साथ exit करता है।

## कोई पेज खोलें और उस पर action करें

headless Chrome खोलें (विंडो दिखाने के लिए `--headed` जोड़ें)। `open` पेज के interactive elements प्रिंट करता है:

```sh
npx wdio session open chrome http://localhost:3000
```

एक element `button "Add to cart" [ref=e3]` जैसा दिखता है। उस ref का उपयोग करें। हर action रिपोर्ट करता है कि उसने पेज पर क्या बदला, नए elements के refs के साथ, इसलिए आपको शायद ही कभी अलग `snapshot` की आवश्यकता होती है:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` और `open safari` वही URL लेते हैं। Chrome, Firefox और Edge install न होने पर पहली बार उपयोग के समय download किए जाते हैं। Safari के लिए macOS आवश्यक है।

### Android

Android और iOS, Appium 3 के माध्यम से चलते हैं। `doctor android` गायब server या driver की रिपोर्ट install कमांड के साथ करता है।

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`। Native डेस्कटॉप: `open macos --bundle-id com.example.shop` और `open windows --app Root`।

### Electron

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` और `open dioxus ./my-app` के लिए उनका driver `PATH` पर होना आवश्यक है। `DISPLAY` या `WAYLAND_DISPLAY` के बिना Linux पर, Xvfb या weston install करें।

## Observation और refs

| कमांड | इसका उपयोग किसके लिए करें |
| --- | --- |
| `snapshot --interactive` | वे elements जिन पर आप action कर सकते हैं, प्रत्येक एक ref के साथ |
| `snapshot --compact` | वही tree, जिसमें बिना नाम वाले खाली wrappers हटा दिए गए हों |
| `snapshot --urls` | प्रत्येक link पर link पते |
| `find "Add to cart"` | एक नए snapshot से एक पंक्ति |
| `diff`, `snapshot --diff` | पिछले snapshot के बाद से क्या बदला |
| `screenshot` | Layout। जब snapshot से प्रश्न का उत्तर मिल जाए तो इसे छोड़ दें |
| `pdf` | वर्तमान पेज का एक PDF (`pdf report.pdf`)। BiDi sessions headed और headless दोनों में प्रिंट करते हैं |
| `source` | पेज का HTML या native XML |

Refs नवीनतम snapshot से आते हैं। navigation के बाद, फिर से snapshot लें। पुराना ref `REF_STALE` के साथ विफल होता है। अज्ञात ref `REF_NOT_FOUND` के साथ विफल होता है।

## `exec`

`exec` WebdriverIO कोड चलाता है। कमांड को हमेशा `await` करें। `$` एक element लौटाता है और उसके न मिलने पर error throw करता है। कोई sync mode नहीं है और कोई `browser.element` नहीं है।

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

`expect-webdriverio` के साथ assertions को `exec` में रखें। जब प्रश्न यह हो कि स्क्रीन कैसी दिखती है, तो `visual check <tag>` (इसके लिए `@wdio/visual-service` आवश्यक है) का उपयोग करें।

## Export

`export` रिकॉर्ड किए गए चरणों से एक spec लिखता है। Refs को स्थिर selectors से बदल दिया जाता है।

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` और `open safari` वही URL लेते हैं। अन्य targets, snapshots, `exec`, export और एक paused टेस्ट रन इस सेक्शन में अलग-अलग पेज हैं।

## यह सेक्शन

| पेज | इसका उपयोग किसके लिए करें |
| --- | --- |
| [Targets](/docs/session/targets) | ब्राउज़र, Android, iOS, डेस्कटॉप, Electron, Tauri, Dioxus और cloud devices, जिसमें Chrome, Android और Electron में demo ऐप शामिल है |
| [Snapshots और refs](/docs/session/snapshots) | स्क्रीन पर क्या है, और वे refs जिन पर आप click करते हैं |
| [कोड चलाएँ](/docs/session/exec) | `exec`, assertions और visual checks |
| [एक टेस्ट export करें](/docs/session/export) | Specs, page objects और `.wdio/helpers` |
| [एक टेस्ट debug करें](/docs/session/debug) | `wdio run --debug=agent` और `wdio repl --session` |
| [Commands](/docs/session-commands) | हर action और flag |

## Troubleshooting

| संदेश | क्या करें |
| --- | --- |
| `SESSION_EXISTS` | यह नाम पहले से चल रहा है। `-s` के साथ कोई दूसरा नाम उपयोग करें, या `open --replace`। |
| `REF_STALE` / `REF_NOT_FOUND` | `snapshot` फिर से चलाएँ और उस output से एक ref का उपयोग करें। |
| `NOT_EDITABLE` | `fill` target एक editable field नहीं है और उसके अंदर (या `aria-controls`/`aria-owns`/label के पीछे) कोई एकल editable field नहीं है। `snapshot --scope <target>` चलाएँ और field ref को fill करें। |
| `MISSING_DEPENDENCY` | error में बताए गए पैकेज को install करें, या `wdio session doctor <target>` चलाएँ। |
| `MISSING_APPIUM_DRIVER` | error से `npx appium driver install …` पंक्ति चलाएँ। |
| `MISSING_CREDENTIALS` | बताए गए variables को export करें। Doctor कभी भी उनके मान प्रिंट नहीं करता। |
| `Session closed from wdio session` | debug session बंद कर दिया गया था। जब टेस्ट को जारी रखना हो तो close के बजाय resume करें। |

Exit codes: 0 सफलता, 1 action विफल हुआ, 2 usage, 3 गायब dependency या credentials, 4 उस नाम का कोई session नहीं।

## अगले चरण

- [Targets](/docs/session/targets) — एक ब्राउज़र, एक Android या iOS ऐप, या एक Electron विंडो खोलें
- [Coding Agents के लिए WebdriverIO](/docs/ai-agents) — skill, docs और प्रोजेक्ट नियम
- [wdio session commands](/docs/session-commands) — हर action और flag