---
id: debugging
title: डिबगिंग
description: "browser.debug, असफल रन के DevTools रीप्ले, VS Code या WebStorm ब्रेकपॉइंट्स, फ्लेकी टेस्ट्स के लिए रणनीतियों, और CPU तथा हीप प्रोफाइलिंग के साथ WebdriverIO टेस्ट्स को डिबग करें।"
---

जब कई प्रोसेस कई ब्राउज़र्स में दर्जनों टेस्ट्स चलाते हैं, तो डिबगिंग काफी कठिन हो जाती है।

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

शुरुआत के लिए, `maxInstances` को `1` पर सेट करके पैरेललिज़्म को सीमित करना और केवल उन्हीं specs और ब्राउज़र्स को टारगेट करना जिन्हें डिबग करने की आवश्यकता है, बेहद मददगार होता है।

`wdio.conf` में:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## डिबग कमांड {#the-debug-command}

कई मामलों में, आप अपने टेस्ट को रोकने और ब्राउज़र का निरीक्षण करने के लिए [`browser.debug()`](/docs/api/browser/debug) का उपयोग कर सकते हैं।

आपका कमांड लाइन इंटरफ़ेस भी REPL मोड में बदल जाएगा। यह मोड आपको पेज पर कमांड्स और एलिमेंट्स के साथ प्रयोग करने की सुविधा देता है। REPL मोड में, आप `browser` ऑब्जेक्ट&mdash;या `$` और `$$` फ़ंक्शन्स&mdash;को उसी तरह एक्सेस कर सकते हैं जैसे आप अपने टेस्ट्स में करते हैं।

`browser.debug()` का उपयोग करते समय, आपको संभवतः टेस्ट रनर का टाइमआउट बढ़ाना होगा ताकि टेस्ट रनर बहुत अधिक समय लेने के कारण टेस्ट को फेल न कर दे। उदाहरण के लिए:

`wdio.conf` में:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

अन्य फ्रेमवर्क्स का उपयोग करके ऐसा कैसे करें, इसकी अधिक जानकारी के लिए [timeouts](timeouts) देखें।

डिबगिंग के बाद टेस्ट्स को आगे बढ़ाने के लिए, शेल में `^C` शॉर्टकट या `.exit` कमांड का उपयोग करें।

### कोडिंग एजेंट के लिए रोकें (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` फ्रेमवर्क टाइमआउट को 24 घंटे तक बढ़ा देता है और जब कोई spec `await browser.debug()` को कॉल करता है या कोई टेस्ट फेल होता है, तो वर्कर को रोक देता है। रन इस तरह की एक पंक्ति प्रिंट करता है:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

रुके हुए ब्राउज़र का निरीक्षण [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …) के साथ करें, फिर जारी रखने के लिए `wdio session -s debug-0-0 resume` चलाएँ। `wdio session -s debug-0-0 close` रुके हुए टेस्ट को `Session closed from wdio session` के साथ फेल कर देता है। सेशन का नाम `debug-<cid>` होता है (पहले वर्कर के लिए `debug-0-0`)। उस वर्कफ़्लो का बाकी हिस्सा [WebdriverIO Session](/docs/session) सेक्शन में है।

## DevTools के साथ असफल टेस्ट को रीप्ले करें {#replay-a-failed-test-with-devtools}

`browser.debug()` उस टेस्ट को रोकता है जो अभी भी चल रहा है। यह पता लगाने के लिए कि कोई टेस्ट पहले ही क्यों फेल हो गया, जिसमें वह टेस्ट भी शामिल है जो केवल CI में फेल होता है, [WebdriverIO DevTools](/docs/devtools) प्रत्येक कमांड का पेज, स्क्रीनशॉट, नेटवर्क रिक्वेस्ट्स और कंसोल आउटपुट रिकॉर्ड करता है, ताकि आप बाद में रन को चरण-दर-चरण देख सकें। `@wdio/devtools-service` इंस्टॉल करें, `wdio.conf` में `services` में `'devtools'` जोड़ें, फेल होने वाला spec चलाएँ, और डैशबोर्ड में फेल हुई कमांड चुनें। CI में, trace मोड प्रत्येक असफल टेस्ट की एक रीप्ले करने योग्य फ़ाइल रखता है।

[Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) गाइड आपकी मशीन पर फेल होने वाले टेस्ट, केवल CI में फेल होने वाले टेस्ट, और एक फ्लेकी टेस्ट के बारे में विस्तार से बताती है। यही तरीका [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript और Python) और [Nightwatch](/docs/devtools/debug-nightwatch-tests) टेस्ट्स के लिए भी काम करता है।

## डायनामिक कॉन्फ़िगरेशन {#dynamic-configuration}

ध्यान दें कि `wdio.conf.js` में Javascript हो सकता है। चूँकि आप शायद अपने टाइमआउट मान को स्थायी रूप से 1 दिन पर नहीं बदलना चाहेंगे, इसलिए इन सेटिंग्स को कमांड लाइन से एक एनवायरनमेंट वेरिएबल का उपयोग करके बदलना अक्सर मददगार हो सकता है।

इस तकनीक का उपयोग करके, आप कॉन्फ़िगरेशन को डायनामिक रूप से बदल सकते हैं:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

फिर आप `wdio` कमांड के पहले `debug` फ़्लैग लगा सकते हैं:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...और DevTools के साथ अपनी spec फ़ाइल को डिबग कर सकते हैं!

## Visual Studio Code (VSCode) के साथ डिबगिंग {#debugging-with-visual-studio-code-vscode}

यदि आप नवीनतम VSCode में ब्रेकपॉइंट्स के साथ अपने टेस्ट्स को डिबग करना चाहते हैं, तो डीबगर शुरू करने के लिए आपके पास दो विकल्प हैं, जिनमें से विकल्प 1 सबसे आसान तरीका है:
 1. डीबगर को स्वचालित रूप से अटैच करना
 2. कॉन्फ़िगरेशन फ़ाइल का उपयोग करके डीबगर को अटैच करना

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

आप VSCode में इन चरणों का पालन करके डीबगर को स्वचालित रूप से अटैच कर सकते हैं:
 - CMD + Shift + P (Linux और Macos) या CTRL + Shift + P (Windows) दबाएँ
 - इनपुट फ़ील्ड में "attach" टाइप करें
 - "Debug: Toggle Auto Attach" चुनें
 - "Only With Flag" चुनें

 बस इतना ही! अब जब आप अपने टेस्ट्स चलाएँगे (याद रखें कि आपको अपने कॉन्फ़िग में --inspect फ़्लैग सेट करना होगा जैसा कि पहले दिखाया गया है) तो यह स्वचालित रूप से डीबगर शुरू कर देगा और पहले ब्रेकपॉइंट पर रुक जाएगा जिस तक वह पहुँचता है।

### VSCode कॉन्फ़िगरेशन फ़ाइल {#vscode-configuration-file}

सभी या चयनित spec फ़ाइल(ों) को चलाना संभव है। डिबग कॉन्फ़िगरेशन(ों) को `.vscode/launch.json` में जोड़ना होगा, चयनित spec को डिबग करने के लिए निम्नलिखित कॉन्फ़िग जोड़ें:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

सभी spec फ़ाइलें चलाने के लिए `"args"` से `"--spec", "${file}"` हटा दें

उदाहरण: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

अतिरिक्त जानकारी: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Atom के साथ डायनामिक Repl {#dynamic-repl-with-atom}

यदि आप [Atom](https://atom.io/) हैकर हैं, तो आप [@kurtharriger](https://github.com/kurtharriger) द्वारा बनाया गया [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) आज़मा सकते हैं, जो एक डायनामिक repl है जो आपको Atom में एकल कोड लाइनें निष्पादित करने की सुविधा देता है। डेमो देखने के लिए [यह](https://www.youtube.com/watch?v=kdM05ChhLQE) YouTube वीडियो देखें।

## WebStorm / Intellij के साथ डिबगिंग {#debugging-with-webstorm--intellij}
आप इस तरह एक node.js डिबग कॉन्फ़िगरेशन बना सकते हैं:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
कॉन्फ़िगरेशन कैसे बनाएँ, इसकी अधिक जानकारी के लिए यह [YouTube वीडियो](https://www.youtube.com/watch?v=Qcqnmle6Wu8) देखें।

## फ्लेकी टेस्ट्स को डिबग करना {#debugging-flaky-tests}

फ्लेकी टेस्ट्स को डिबग करना वाकई कठिन हो सकता है, इसलिए यहाँ कुछ सुझाव दिए गए हैं कि आप अपने CI में मिले फ्लेकी परिणाम को लोकली कैसे पुनः उत्पन्न करने का प्रयास कर सकते हैं।

### असफल रन की तुलना सफल रन से करें {#compare-a-failed-run-with-a-passing-one}
DevTools [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) असफल रन को सुरक्षित रखता है, टेस्ट को फिर से चलाता है, और दोनों रन को उनके नेटवर्क और कंसोल के साथ कमांड-दर-कमांड एक साथ संरेखित करता है, ताकि पहला बिंदु जहाँ वे भिन्न होते हैं, हाइलाइट हो जाए। [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test) देखें।

### नेटवर्क {#network}
नेटवर्क से संबंधित फ्लेकीनेस को डिबग करने के लिए [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork) कमांड का उपयोग करें।
```js
await browser.throttleNetwork('Regular3G')
```

### रेंडरिंग गति {#rendering-speed}
डिवाइस की गति से संबंधित फ्लेकीनेस को डिबग करने के लिए [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU) कमांड का उपयोग करें।
इससे आपके पेज धीमे रेंडर होंगे, जो कई कारणों से हो सकता है, जैसे आपके CI में कई प्रोसेस चलाना जो आपके टेस्ट्स को धीमा कर सकते हैं।
```js
await browser.throttleCPU(4)
```

### टेस्ट निष्पादन गति {#test-execution-speed}

यदि आपके टेस्ट्स प्रभावित नहीं लगते हैं, तो संभव है कि WebdriverIO फ्रंटएंड फ्रेमवर्क / ब्राउज़र के अपडेट से तेज़ हो। ऐसा सिंक्रोनस असर्शन्स का उपयोग करते समय होता है क्योंकि WebdriverIO के पास इन असर्शन्स को फिर से प्रयास करने का कोई मौका नहीं रहता। कोड के कुछ उदाहरण जो इसके कारण टूट सकते हैं:
```js
expect(elementList.length).toEqual(7) // असर्शन के समय तक सूची शायद भरी न गई हो
expect(await elem.getText()).toEqual('this button was clicked 3 times') // असर्शन के समय तक टेक्स्ट शायद अपडेट न हुआ हो, जिससे त्रुटि होगी ("this button was clicked 2 times" अपेक्षित "this button was clicked 3 times" से मेल नहीं खाता)
expect(await elem.isDisplayed()).toBe(true) // शायद अभी तक प्रदर्शित न हुआ हो
```
इस समस्या को हल करने के लिए, इसके बजाय एसिंक्रोनस असर्शन्स का उपयोग किया जाना चाहिए। ऊपर दिए गए उदाहरण इस तरह दिखेंगे:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
इन असर्शन्स का उपयोग करने पर, WebdriverIO स्वचालित रूप से तब तक प्रतीक्षा करेगा जब तक शर्त पूरी नहीं हो जाती। टेक्स्ट का असर्शन करते समय इसका अर्थ है कि एलिमेंट का मौजूद होना और टेक्स्ट का अपेक्षित मान के बराबर होना आवश्यक है।
हम इसके बारे में अपनी [Best Practices Guide](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions) में और अधिक चर्चा करते हैं।

## परफॉर्मेंस प्रोफाइलिंग {#performance-profiling}

WebdriverIO आपको अपने टेस्ट्स के परफॉर्मेंस प्रोफाइल कैप्चर करने की सुविधा देता है ताकि आप अपने टेस्ट निष्पादन में बाधाओं या मेमोरी लीक की पहचान कर सकें। यह Node.js की नेटिव प्रोफाइलिंग क्षमताओं का उपयोग करता है।

### CPU प्रोफाइलिंग {#cpu-profiling}

CPU प्रोफाइल कैप्चर करने के लिए, आप `--cpu-prof` CLI फ़्लैग का उपयोग कर सकते हैं या अपने कॉन्फ़िगरेशन में `cpuProf: true` सेट कर सकते हैं।

```bash
npx wdio run wdio.conf.js --cpu-prof
```

यह प्रत्येक वर्कर प्रोसेस के लिए `./profiles` डायरेक्टरी (डिफ़ॉल्ट) में एक `.cpuprofile` फ़ाइल बनाएगा। निष्पादन का विश्लेषण करने के लिए आप इस फ़ाइल को **Chrome DevTools > Performance > Load Profile** में लोड कर सकते हैं।

### हीप प्रोफाइलिंग {#heap-profiling}

हीप प्रोफाइल कैप्चर करने के लिए, `--heap-prof` CLI फ़्लैग का उपयोग करें या अपने कॉन्फ़िगरेशन में `heapProf: true` सेट करें।

```bash
npx wdio run wdio.conf.js --heap-prof
```

यह `./profiles` डायरेक्टरी में एक `.heapprofile` फ़ाइल बनाता है (sampling heap profiler का उपयोग करता है)। मेमोरी उपयोग का विश्लेषण करने के लिए आप इसे **Chrome DevTools > Memory > Load** में लोड कर सकते हैं।

### टाइमिंग मेट्रिक्स {#timing-metrics}

जब प्रोफाइलिंग सक्षम होती है, तो WebdriverIO आपके टेस्ट के सेटअप, निष्पादन और टियरडाउन चरणों के लिए टाइमिंग मेट्रिक्स भी स्वचालित रूप से लॉग करता है, जिससे आपको यह समझने में मदद मिलती है कि समय कहाँ खर्च हो रहा है।

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```