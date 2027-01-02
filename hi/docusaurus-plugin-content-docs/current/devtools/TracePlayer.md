---
id: trace-player
title: ट्रेस प्लेयर
description: "ट्रेस-मोड आर्टिफैक्ट्स को रीप्ले और समीक्षा के लिए show-trace प्लेयर या trace.webdriver.io पर होस्टेड प्लेयर में खोलें, उनसे लिंक करें, या उन्हें अन्य ट्रेस व्यूअर्स में लोड करें।"
---

`show-trace` प्लेयर [Trace Mode](/docs/devtools/wdio/trace-mode) में बने किसी भी ट्रेस को सीधे WebdriverIO DevTools UI में खोलता है। यह ऑफ़लाइन रीप्ले, समीक्षा और AI-एजेंट डिफ़िंग के लिए एक समर्पित, केवल-पढ़ने योग्य **player** मोड है।

यही प्लेयर [trace.webdriver.io](https://trace.webdriver.io) पर एक वेब पेज के रूप में भी चलता है, जिसके लिए कुछ भी इंस्टॉल करने की ज़रूरत नहीं है; देखें [होस्टेड प्लेयर](#hosted-player)।

## डेमो {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — फ़र्स्ट-पार्टी प्लेयर {#show-trace--the-first-party-player}

DevTools UI में एक ट्रेस खोलें:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

`show-trace` bin हर एडेप्टर (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`) के साथ आता है। इसलिए जिस भी प्रोजेक्ट में इनमें से कोई एक इंस्टॉल है, उसमें यह बिना किसी अतिरिक्त डिपेंडेंसी के उपलब्ध रहता है। यह स्वयं `@wdio/devtools-backend` का भी एक bin है। इसलिए जिस प्रोजेक्ट में JavaScript एडेप्टर नहीं है (उदाहरण के लिए Python वाला प्रोजेक्ट), वह `npx -p @wdio/devtools-backend show-trace <trace.zip>` चला सकता है। यह उसी DevTools UI को एक समर्पित **player** मोड में शुरू करता है और उसे आपके ब्राउज़र में खोलता है:

- **Action list** (बाएँ) — कैप्चर की गई कमांड्स, साथ में एक **Metadata** टैब। एक wait एक ही पंक्ति होती है। उसकी शर्त द्वारा जारी की गई कमांड्स उसके नीचे नेस्टेड रहती हैं। यह पंक्ति तब तक संक्षिप्त (collapsed) रहती है जब तक wait विफल न हो या चयनित पंक्ति उसके भीतर न हो; देखें [Waits](/docs/devtools/wdio/trace-mode#waits)।
- **Browser pane** (बीच में) — चयनित action के लिए पुनर्निर्मित पेज (नीचे [DOM time-travel](#trace-player-features) देखें)। जब ट्रेस में filmstrip/वीडियो होता है, तो एक **Snapshot / Screencast** टॉगल रिकॉर्ड किए गए वीडियो पर स्विच करता है।
- **Timeline strip** (ऊपर) — थंबनेल्स की एक filmstrip, जो अपनी वास्तविक समय (wall-clock) स्थितियों पर रहती हैं। साथ में खींचे जा सकने वाले playhead वाली एक scrub bar होती है। किसी स्थान पर जाने के लिए किसी थंबनेल पर क्लिक करें या कहीं भी ड्रैग करें।
- **Controls bar** — play/pause, step और speed।
- **Dock tabs** (नीचे) — **Source**, **Log**, **Console**, **Network**, **Errors** (हर एक पर उसकी गिनती का बैज होता है), साथ ही केवल प्लेयर में उपलब्ध **A11y** और **Transcript** टैब। अनुरोध का विवरण (headers, timing, status) देखने के लिए किसी **Network** पंक्ति पर क्लिक करें।
- **Keyboard shortcuts** — `Space` से play/pause, `←`/`→` से actions के बीच step, `Home`/`End` से पहले/आख़िरी पर जाएँ, `,`/`.` से speed बदलें, `/` से filter पर फ़ोकस करें, `?` से सभी शॉर्टकट दिखाएँ।

> यह `.zip` फ़ाइलें स्वीकार करता है, या ऐसे फ़ोल्डर जिनमें उन्हें खोजा जाता है। `ndjson-directory` ट्रेस को पहले zip करें, या उसे किसी अन्य संगत व्यूअर में खोलें। यही शॉर्टकट लाइव डैशबोर्ड में भी काम करते हैं (`←`/`→` कमांड सूची में आगे-पीछे जाते हैं, `?` सहायता दिखाता है)।

### पूरा रन खोलना {#opening-a-whole-run}

[`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) के साथ हर टेस्ट अपनी अलग `trace.zip` लिखता है, इसलिए एक रन उनका एक फ़ोल्डर होता है। `show-trace` को वह फ़ोल्डर या कई zips दें। प्लेयर timeline के बगल में हर ट्रेस की सूची दिखाता है: हर टेस्ट के लिए उसके परिणाम के साथ एक पंक्ति। विफलताएँ सबसे पहले आती हैं और फिर बाकी टेस्ट उसी क्रम में आते हैं जिसमें वे चले थे। कोई पंक्ति चुनने पर वह ट्रेस बिना रीलोड किए चलता है (`↑`/`↓` पंक्तियों के बीच जाते हैं, `Enter` एक को खोलता है)।

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- सूची भरते समय हर zip एक बार पढ़ी जाती है और चुने जाने तक रखी रहती है।
- फ़ोल्डर में जो कुछ भी `.zip` नहीं है (screenshots, videos, artifacts manifest), उसे छोड़ दिया जाता है। जो zip खोली नहीं जा सकती, वह कारण के साथ सूची में बनी रहती है और बाकी सामान्य रूप से खुलती हैं।
- zip में टेस्ट की स्थिति दर्ज नहीं होती, इसलिए परिणाम स्वयं ट्रेस से पढ़ा जाता है:
  - **failed**: जब उसमें कोई action या step विफल हुआ हो।
  - **passed**: जब उसमें actions हों और कोई भी विफल न हुआ हो।
  - **unknown**: जब उसमें कोई action न हो।

  ध्यान दें कि जो assertion कोई पंक्ति दर्ज नहीं करता, वह किसी टेस्ट को विफल कर सकता है जबकि उसका ट्रेस फिर भी passed दिखता है। उदाहरण: Nightwatch का `expect` API, या ऐसा `expect` जिसे कोई spec jest के global `expect` की बजाय `@jest/globals` से import करता है।
- एक अकेली zip पहले की तरह ही, बिना किसी सूची के खुलती है।

### किसी और द्वारा रिकॉर्ड किया गया ट्रेस खोलना {#opening-a-trace-someone-else-recorded}

रीप्ले किया गया ट्रेस कोई स्क्रिप्ट नहीं चलाता। ट्रेस द्वारा रिकॉर्ड किया गया पेज एक sandboxed frame में रेंडर होता है। हर अपडेट पर उसकी scripts, inline event handlers, `srcdoc` और `javascript:` URLs हटा दिए जाते हैं। यह `show-trace` और लाइव डैशबोर्ड दोनों में समान रूप से होता है, इसलिए किसी और का ट्रेस सुरक्षित रूप से खोला जा सकता है। अगर ट्रेस ने stylesheets और fonts संग्रहीत किए हैं (`traceResources`, जो डिफ़ॉल्ट रूप से चालू है), तो वे ट्रेस से ही रीप्ले होते हैं। उसकी images, और वे stylesheets जिन्हें ट्रेस ने संग्रहीत नहीं किया, अब भी परीक्षणाधीन साइट से लोड होती हैं।

फिर भी, ट्रेस खोलने का अर्थ उस रन की रिकॉर्डिंग खोलना है: इसमें वह सब कुछ होता है जो रन ने दिखाया या टाइप किया (देखें [Trace Mode Limitations](/docs/devtools/limitations))।

### ट्रेस प्लेयर की विशेषताएँ {#trace-player-features}

स्थिर frame stepping के अलावा, प्लेयर रन का पुनर्निर्माण करता है और उसके हिस्सों को आपस में जोड़ता है:

- **DOM time-travel** — browser pane कैप्चर की गई DOM-mutation स्ट्रीम को रीप्ले करता है। इसमें form field-state भी शामिल है: input `value`, checkbox `checked`, और वे fields भी जिन्हें वापस खाली किया गया। इससे चयनित action के समय का *वास्तविक* DOM फिर से बनता है, सिर्फ़ एक screenshot नहीं। जिन बिंदुओं पर कोई कैप्चर किया गया frame नहीं होता (assertions, static waits), वे भी पेज की सही स्थिति दिखाते हैं।
- **संग्रहीत stylesheets और fonts**: रीप्ले किया गया पेज उन्हीं stylesheets और fonts के साथ रेंडर होता है जिनका रन ने उपयोग किया था। ये परीक्षणाधीन साइट की बजाय archive से परोसे जाते हैं। इसलिए साइट बदलने के बाद भी पेज वैसा ही रेंडर होता है, और उस साइट के लिए भी जिस तक आप पहुँच नहीं सकते। images अब भी साइट से लोड होती हैं। देखें [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)।
- **A11y टैब + element overlay ("pick locator")** — **A11y** टैब चयनित कमांड के लिए कैप्चर किया गया accessibility tree (roles + accessible names) दिखाता है। browser chrome में element overlay को टॉगल करें ताकि टेस्ट ने जिन भी elements के साथ इंटरैक्ट किया, उन सबकी रूपरेखा दिखे। किसी box पर **hover** करें तो A11y tree में उसकी पंक्ति हाइलाइट होती है; **click** करें तो एक मज़बूत (resilient) locator कॉपी हो जाता है।
  - Locators रिकॉर्डिंग करने वाले runner की शैली में लिखे जाते हैं:
    - WebdriverIO में `a*=Logout`।
    - Selenium में `By.xpath()` कैप्शन के साथ `//a[contains(., "Logout")]`।
    - Nightwatch में XPath fallback के साथ सादा CSS।
    - native Appium session पर वे `android=new UiSelector()…` या `-ios predicate string:…` के रूप में दिखते हैं।
  - यह लिंक दोनों दिशाओं में काम करता है: किसी tree पंक्ति पर hover करने से snapshot में वह element वापस हाइलाइट होता है।
- **Transcript टैब + Copy-for-LLM** — **Transcript** टैब रन की `transcript.md` को रेंडर करता है। यह निष्पादन क्रम में एक ऐसा सारांश है जिसे इंसान और LLM दोनों पढ़ सकते हैं। एक-क्लिक **Copy** transcript को विफल कमांड्स की त्रुटियों के साथ जोड़ देता है, ताकि उसे सीधे LLM के संदर्भ के रूप में पेस्ट किया जा सके।
- **Timeline input markers** — हर action को scrub bar पर उसके प्रकार के अनुसार चिह्नित किया जाता है:
  - keyboard actions हरी पट्टी के रूप में।
  - pointer actions (जिनमें एक hit point होता है) नीले बिंदु के रूप में।
  - बाकी सादे tick के रूप में।

  इससे आप इंटरैक्शन की लय एक नज़र में पढ़ सकते हैं।
- **Cucumber nesting** — Cucumber रन action tree में अपने scenario के नीचे नेस्ट होते हैं। गहराई एडेप्टर के अनुसार बदलती है: Selenium में Feature → Scenario → Step, WebdriverIO में Scenario → Step, और Nightwatch में Feature → Scenario। देखें [Cross-Framework Support](/docs/devtools/cross-framework)।
- **Dense filmstrip scrubbing** — [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) सक्षम होने पर timeline में घने frames भरे होते हैं। इससे हर action पर एक-frame की छलांग की बजाय सहज scrubbing मिलती है।
- **संग्रहीत stylesheets और fonts**: रीप्ले किया गया पेज उन्हीं stylesheets और fonts के साथ रेंडर होता है जिनका रन ने उपयोग किया था। ये परीक्षणाधीन साइट की बजाय archive से परोसे जाते हैं। इसलिए पेज इन स्थितियों में भी वैसा ही रेंडर होता है:
  - साइट बदलने के बाद।
  - ऐसी साइट के लिए जिस तक व्यूअर पहुँच नहीं सकता।
  - किसी `http` साइट को `https` पेज से रीप्ले करते समय।

  images अब भी साइट से लोड होती हैं। `traceResources` एडेप्टर विकल्प तय करता है कि ट्रेस क्या संग्रहीत करे: `'styles'` (डिफ़ॉल्ट) stylesheets और fonts संग्रहीत करता है, `'none'` कुछ भी संग्रहीत नहीं करता।

## होस्टेड प्लेयर {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) वही प्लेयर एक वेब पेज के रूप में है, जिससे आप बिना कुछ इंस्टॉल किए ट्रेस खोल सकते हैं। इसके Open बटन से एक या कई `.zip` फ़ाइलें चुनें, या zips या उनका कोई फ़ोल्डर पेज पर ड्रॉप करें। कई zips एक रन के रूप में खुलती हैं और टेस्ट के अनुसार सूचीबद्ध होती हैं, ठीक `show-trace` की तरह। ब्राउज़र का file dialog या तो फ़ाइलें चुनता है या फ़ोल्डर, दोनों कभी नहीं। इसलिए फ़ोल्डर को चुनने की बजाय ड्रॉप करें।

- **कुछ भी अपलोड नहीं होता।** archive ब्राउज़र टैब में ही parse होता है और कहीं नहीं भेजा जाता। यह महत्वपूर्ण है, क्योंकि ट्रेस वह सब कुछ रिकॉर्ड करता है जो रन ने दिखाया या टाइप किया।
- **केवल-पढ़ने योग्य।** `show-trace` की तरह, इसमें run controls नहीं होते।
- **अविश्वसनीय ट्रेस खोलना सुरक्षित है।** किसी और का ट्रेस कोई स्क्रिप्ट नहीं चलाता: उसका रीप्ले किया गया पेज उसकी किसी भी script के बिना रेंडर होता है। यह होस्टेड प्लेयर में भी वैसे ही होता है जैसे `show-trace` और लाइव डैशबोर्ड में।
- **Styles archive से आती हैं।** `show-trace` की तरह, रीप्ले किया गया पेज अपनी stylesheets और fonts ट्रेस से लेता है और अपनी images परीक्षणाधीन साइट से लोड करता है। `https` पेज से ब्राउज़र ये चीज़ें ब्लॉक कर देता है:
  - `http` images।
  - कोई भी stylesheet जिसे ट्रेस ने संग्रहीत नहीं किया।

  इसलिए `traceResources: 'none'` के साथ लिखा गया किसी `http` साइट का ट्रेस होस्टेड प्लेयर में बिना styles के रेंडर हो सकता है, जबकि `show-trace` में पूरी तरह रेंडर होता है।

### URL से ट्रेस खोलना {#opening-a-trace-from-a-url}

zip डाउनलोड करके खोलने के लिए `?trace=<url>` जोड़ें। इस तरह कोई CI job या bug report सीधे किसी ट्रेस से लिंक कर सकता है:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- URL `https` होना चाहिए, या प्लेयर के अपने origin पर एक path।
- उसके host को एक `Access-Control-Allow-Origin` header भेजना होगा जो प्लेयर को अनुमति दे (`*` या `https://trace.webdriver.io`)। इसके बिना ब्राउज़र डाउनलोड से इनकार कर देता है और प्लेयर यह बता देता है।
- अनुरोध में कोई cookies, credentials या referrer नहीं होते। इसलिए किसी निजी artifact के लिए ऐसा URL चाहिए जो स्वयं ही उसका credential हो, जैसे pre-signed link। प्लेयर किसी डाउनलोड का नाम केवल उसके host और path से रखता है, कभी उसकी query से नहीं।
- जिस URL की अपनी query हो, जैसे signed link, उसे वैसे ही पेस्ट किया जा सकता है जब `trace` आख़िरी parameter हो। तब `trace=` के बाद का सब कुछ, `&` parameters सहित, URL माना जाता है। किसी और स्थिति में उसे percent-encode करें। encoded URL पहले raw `&` पर समाप्त होता है, इसलिए उसके बाद अन्य parameters आ सकते हैं।
- ये अनुरोध अस्वीकार कर दिए जाते हैं:
  - खाली `trace=`।
  - 512 MB से बड़ी zip (उसे खोलने में उसके आकार से कई गुना मेमोरी लगती है)।
  - ऐसा body जो zip की तरह शुरू नहीं होता।

  जो host 30 सेकंड तक कुछ नहीं भेजता, उसका इंतज़ार छोड़ दिया जाता है।

डाउनलोड की गई zip फिर टैब में किसी चुनी गई फ़ाइल की तरह parse होती है और कहीं नहीं भेजी जाती।

## लिंक {#links}

address में `#` के बाद का हिस्सा ट्रेस में एक स्थिति बताता है। यह होस्टेड प्लेयर और `show-trace` दोनों में समान रूप से काम करता है:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` ट्रेस को उस action पर खोलता है, जिसे zip में उसके `callId` से पहचाना जाता है (`call@12`, जो zip के पूरे जीवनकाल तक स्थिर रहता है)।
- `tab=<tab>` वह निचला टैब खोलता है: `source`, `log`, `console`, `network`, `errors`, `a11y` या `transcript`।

जैसे-जैसे आप actions और टैब चुनते हैं, प्लेयर address को फिर से लिखता है, बिना history entries जोड़े। इसलिए address bar हमेशा उसी से लिंक करता है जिसे आप देख रहे हैं; उस view को साझा करने के लिए इसे कॉपी करें।

- लिंक उस ट्रेस पर लागू होता है जिसके साथ पेज खुला था, और फिर हर बार जब आप स्वयं `#` के बाद का हिस्सा संपादित करते हैं।
- हाथ से कोई दूसरा ट्रेस खोलने पर लिंक और `?trace=` URL साफ़ हो जाते हैं, क्योंकि address अब स्क्रीन पर दिख रही चीज़ को नहीं बताता।
- जो action या टैब ट्रेस में नहीं है, उसे अनदेखा कर दिया जाता है।
- जब कई ट्रेस एक रन के रूप में खुले हों, तो लिंक केवल टैब रखता है, क्योंकि वह रन की किसी entry को नहीं बताता।

ट्रेस खोलने पर वही निचला टैब बना रहता है जो आपने आख़िरी बार खोला था, **Log** पर स्विच नहीं होता; लिंक का `tab=` प्राथमिकता लेता है। इसके बाद कोई action चुनने पर उसका विवरण **Log** में दिखता है।

## अन्य ट्रेस व्यूअर्स {#other-trace-viewers}

artifact एक पोर्टेबल, मानक trace-viewer on-disk फ़ॉर्मेट का उपयोग करता है। इसलिए वही `.zip` (या directory) संगत **standalone trace viewers** में भी खुलती है। उसी फ़ॉर्मेट को साझा करने के कारण यह **Allure report के embedded trace viewer** (Allure ≥ 2.35) के भीतर भी खुलती है। वे यह रेंडर करते हैं:
- timings के साथ actions की timeline
- हर action के screenshots
- Element snapshots
- Network waterfall
- Console events

LLM / agent के उपयोग के लिए सीधे `transcript.md` पढ़ें। यह selectors और values के साथ actions का एक संक्षिप्त Markdown रूप है।

trace pipeline (action-mapping, snapshot serializers, NDJSON writer, zip / directory writer) [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace) के माध्यम से सभी एडेप्टर्स में साझा है। इसलिए artifact का ढाँचा एक जैसा रहता है, चाहे उसे किसी भी एडेप्टर ने बनाया हो। देखें [Cross-Framework Support](/docs/devtools/cross-framework)।