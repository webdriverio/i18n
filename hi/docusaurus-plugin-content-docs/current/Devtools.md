---
id: devtools
title: DevTools
description: "ब्राउज़र-आधारित डिबगिंग UI में टेस्ट रन को विज़ुअलाइज़, नियंत्रित और निरीक्षण करें, जो WebdriverIO, Nightwatch.js और Selenium WebDriver के साथ काम करता है।"
---

DevTools आपको यह पता लगाने में मदद करता है कि कोई end-to-end टेस्ट क्यों फेल होता है। जब आपके टेस्ट चल रहे होते हैं, तब यह एक लाइव डैशबोर्ड में हर स्टेप का स्क्रीनशॉट, पेज, नेटवर्क रिक्वेस्ट और कंसोल आउटपुट दिखाता है, और CI में होने वाली विफलताओं के लिए यही जानकारी रीप्ले करने योग्य ट्रेस फ़ाइलों में सुरक्षित रखता है। यह **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (किसी भी रनर के साथ) और **Python Selenium** के साथ, ब्राउज़रों में और Appium ऐप्स में काम करता है।

## यह क्या प्रदान करता है {#what-it-provides}

- **टेस्ट को चुनिंदा रूप से दोबारा चलाएं** - किसी भी टेस्ट केस या सूट पर क्लिक करके उसे तुरंत दोबारा चलाएं ([विवरण](/docs/devtools/wdio/interactive-test-rerunning))
- **Preserve & Rerun (Compare)** - किसी फेल होने वाले टेस्ट का स्नैपशॉट लें, उसे दोबारा चलाएं, और दोनों रन की कमांड के अनुसार संरेखित करके साथ-साथ तुलना (diff) करें ([विवरण](/docs/devtools/wdio/preserve-and-rerun))
- **विज़ुअल रूप से डिबग करें** - हर कमांड के बाद स्वचालित स्क्रीनशॉट के साथ लाइव ब्राउज़र प्रीव्यू देखें
- **एक्ज़िक्यूशन ट्रैक करें** - टाइमस्टैम्प और परिणामों के साथ विस्तृत कमांड लॉग देखें
- **नेटवर्क और कंसोल की निगरानी करें** - API कॉल और JavaScript लॉग का निरीक्षण करें ([नेटवर्क](/docs/devtools/wdio/network-logs) · [कंसोल](/docs/devtools/wdio/console-logs))
- **कोड तक नेविगेट करें** - TestLens के साथ सीधे टेस्ट सोर्स फ़ाइलों पर जाएं ([विवरण](/docs/devtools/wdio/testlens))
- **सेशन रिकॉर्ड करें** - प्रति सेशन ब्राउज़र का निरंतर `.webm` वीडियो ([विवरण](/docs/devtools/wdio/screencast))
- **मोबाइल** - लाइव और ट्रेस मोड में Appium सेशन (मोबाइल ब्राउज़र, नेटिव और हाइब्रिड ऐप्स) ([विवरण](/docs/devtools/mobile))
- **ट्रेस मोड** - हेडलेस कैप्चर पाथ जो ऑफ़लाइन रीप्ले या एजेंटिक उपयोग के लिए एक पोर्टेबल `trace.zip` आर्टिफ़ैक्ट बनाता है ([विवरण](/docs/devtools/wdio/trace-mode))

## यह कैसे काम करता है {#how-it-works}

1. अपने टेस्ट सामान्य रूप से शुरू करें
2. DevTools स्वचालित रूप से `http://localhost:3000` पर एक ब्राउज़र विंडो खोलता है
3. UI रियल-टाइम में टेस्ट पदानुक्रम, ब्राउज़र प्रीव्यू, कमांड टाइमलाइन और लॉग दिखाता है
4. टेस्ट पूरे होने के बाद, किसी भी टेस्ट को दोबारा चलाने के लिए उस पर क्लिक करें; यह रीरन एक नई टेस्ट प्रोसेस में चलता है और उसी डैशबोर्ड विंडो में स्ट्रीम होता है

## अपना फ़्रेमवर्क चुनें {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` Mocha, Jasmine या Cucumber के साथ चलाए गए WebdriverIO टेस्ट को ब्राउज़रों और Appium ऐप्स में डिबग करता है।
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` आपके टेस्ट में कोई बदलाव किए बिना, ब्राउज़रों और Appium ऐप्स में Nightwatch.js टेस्ट को डिबग करता है।
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` Mocha, Jest, Cucumber या एक साधारण स्क्रिप्ट के साथ चलाए गए JavaScript के Selenium WebDriver टेस्ट को डिबग करता है।
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` pytest या एक साधारण स्क्रिप्ट के साथ चलाए गए Python Selenium टेस्ट को डिबग करता है (Python टैब देखें)।

किसी ट्रेस फ़ाइल को खोलने के लिए, `show-trace` चलाएं। यह हर एडेप्टर के साथ और `@wdio/devtools-backend` के साथ आता है, जो डैशबोर्ड के पीछे का सर्वर है ([Trace Player](/docs/devtools/trace-player))।

## फेल होने वाले टेस्ट को डिबग करें {#debug-a-failing-test}

यह पता लगाने के लिए चरण-दर-चरण गाइड कि कोई टेस्ट क्यों फेल होता है, चाहे आपकी मशीन पर, फ्लेकी टेस्ट के रूप में, या केवल CI में: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript और Python) और [Nightwatch](/docs/devtools/debug-nightwatch-tests)।