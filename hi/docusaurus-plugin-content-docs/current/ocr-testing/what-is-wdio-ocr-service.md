---
id: ocr-testing
title: OCR टेस्टिंग
description: "जब सामान्य सेलेक्टर्स काम न आएँ, तब OCR सर्विस की मदद से वेब और मोबाइल ऐप्स पर एलिमेंट्स को उनके दिखाई देने वाले टेक्स्ट के आधार पर खोजें और उनके साथ इंटरैक्ट करें।"
---

मोबाइल नेटिव ऐप्स और डेस्कटॉप साइट्स पर ऑटोमेटेड टेस्टिंग विशेष रूप से चुनौतीपूर्ण हो सकती है, जब ऐसे एलिमेंट्स से निपटना हो जिनके पास कोई यूनिक आइडेंटिफायर नहीं होता। मानक [WebdriverIO सेलेक्टर्स](https://webdriver.io/docs/selectors) हमेशा आपकी मदद नहीं कर सकते। ऐसे में आइए `@wdio/ocr-service` की दुनिया में, जो एक शक्तिशाली सर्विस है और OCR ([Optical Character Recognition](https://en.wikipedia.org/wiki/Optical_character_recognition)) का उपयोग करके स्क्रीन पर मौजूद एलिमेंट्स को उनके **दिखाई देने वाले टेक्स्ट** के आधार पर खोजने, उनका इंतज़ार करने और उनके साथ इंटरैक्ट करने की सुविधा देती है।

निम्नलिखित कस्टम कमांड्स प्रदान की जाएँगी और `browser/driver` ऑब्जेक्ट में जोड़ी जाएँगी, ताकि आपको अपना काम करने के लिए सही टूलसेट मिल सके।

-   [`await browser.ocrGetText`](./ocr-get-text.md)
-   [`await browser.ocrGetElementPositionByText`](./ocr-get-element-position-by-text.md)
-   [`await browser.ocrWaitForTextDisplayed`](./ocr-wait-for-text-displayed.md)
-   [`await browser.ocrClickOnText`](./ocr-click-on-text.md)
-   [`await browser.ocrSetValue`](./ocr-set-value.md)

### यह कैसे काम करता है {#how-does-it-work}

यह सर्विस

1. आपकी स्क्रीन/डिवाइस का एक स्क्रीनशॉट बनाएगी। (यदि आवश्यक हो, तो आप किसी विशिष्ट क्षेत्र को सटीक रूप से चिन्हित करने के लिए एक haystack प्रदान कर सकते हैं, जो एक एलिमेंट या एक rectangle ऑब्जेक्ट हो सकता है। प्रत्येक कमांड के लिए डॉक्यूमेंटेशन देखें।)
1. स्क्रीनशॉट को हाई कंट्रास्ट वाले ब्लैक/व्हाइट स्क्रीनशॉट में बदलकर परिणाम को OCR के लिए ऑप्टिमाइज़ करेगी (इमेज के बैकग्राउंड में बहुत अधिक नॉइज़ को रोकने के लिए हाई कंट्रास्ट आवश्यक है। इसे प्रत्येक कमांड के लिए कस्टमाइज़ किया जा सकता है।)
1. स्क्रीन से सारा टेक्स्ट प्राप्त करने और इमेज पर पाए गए सभी टेक्स्ट को हाइलाइट करने के लिए [Tesseract.js](https://github.com/naptha/tesseract.js)/[Tesseract](https://github.com/tesseract-ocr/tesseract) के [Optical Character Recognition](https://en.wikipedia.org/wiki/Optical_character_recognition) का उपयोग करती है। यह कई भाषाओं को सपोर्ट कर सकती है, जिन्हें [यहाँ](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html) देखा जा सकता है।
1. [Fuse.js](https://fusejs.io/) के Fuzzy Logic का उपयोग करके ऐसी स्ट्रिंग्स खोजती है जो किसी दिए गए पैटर्न के _लगभग बराबर_ हों (बिल्कुल सटीक के बजाय)। इसका अर्थ है, उदाहरण के लिए, कि सर्च वैल्यू `Username` टेक्स्ट `Usename` को भी खोज सकती है, या इसके विपरीत।
1. आपकी इमेजेज़ को वैलिडेट करने और आपके टर्मिनल के माध्यम से टेक्स्ट प्राप्त करने के लिए एक cli wizzard (`npx ocr-service`) प्रदान करती है

चरण 1, 2 और 3 का एक उदाहरण इस इमेज में देखा जा सकता है

![Process steps](/img/ocr/processing-steps.jpg)

यह **शून्य** सिस्टम डिपेंडेंसीज़ के साथ काम करती है (WebdriverIO जो उपयोग करता है उसके अलावा), लेकिन यदि आवश्यक हो तो यह [Tesseract](https://tesseract-ocr.github.io/tessdoc/) के लोकल इंस्टॉलेशन के साथ भी काम कर सकती है, जिससे एक्ज़ीक्यूशन टाइम काफ़ी कम हो जाएगा! (अपने टेस्ट्स को तेज़ करने के तरीके के लिए [Test Execution Optimization](#test-execution-optimization) भी देखें।)

उत्साहित हैं? [Getting Started](./getting-started) गाइड का पालन करके आज ही इसका उपयोग शुरू करें।

:::caution महत्वपूर्ण
Tesseract से अच्छी गुणवत्ता वाला आउटपुट न मिलने के कई कारण हो सकते हैं। आपके ऐप और इस मॉड्यूल से संबंधित सबसे बड़े कारणों में से एक यह हो सकता है कि जिस टेक्स्ट को खोजना है और बैकग्राउंड के बीच रंगों का उचित अंतर नहीं है। उदाहरण के लिए, गहरे बैकग्राउंड पर सफ़ेद टेक्स्ट को _आसानी से_ खोजा जा सकता है, लेकिन सफ़ेद बैकग्राउंड पर हल्के टेक्स्ट या गहरे बैकग्राउंड पर गहरे टेक्स्ट को मुश्किल से ही खोजा जा सकता है।

Tesseract से अधिक जानकारी के लिए [यह पेज](https://tesseract-ocr.github.io/tessdoc/ImproveQuality) भी देखें।

साथ ही [FAQ](./ocr-faq) पढ़ना न भूलें।
:::