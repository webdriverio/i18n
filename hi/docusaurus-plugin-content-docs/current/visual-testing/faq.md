---
id: faq
title: अक्सर पूछे जाने वाले प्रश्न
description: "विज़ुअल टेस्टिंग से जुड़े सामान्य प्रश्नों के उत्तर पाएं, जैसे बेसलाइन अपडेट करना, कैनवास इंस्टॉलेशन त्रुटियों को ठीक करना और v10 में अपग्रेड करना।"
---

### क्या मुझे `check(Screen/Element/FullPageScreen)` चलाने के लिए `save(Screen/Element/FullPageScreen)` मेथड्स का उपयोग करने की आवश्यकता है? {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

नहीं, आपको ऐसा करने की आवश्यकता नहीं है। `check(Screen/Element/FullPageScreen)` यह आपके लिए स्वचालित रूप से करेगा।

### मेरे विज़ुअल टेस्ट किसी अंतर के कारण फेल हो रहे हैं, मैं अपनी बेसलाइन कैसे अपडेट कर सकता हूँ? {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

आप कमांड लाइन के माध्यम से `--update-visual-baseline` आर्गुमेंट जोड़कर बेसलाइन इमेज अपडेट कर सकते हैं। यह

-   लिए गए वास्तविक स्क्रीनशॉट को स्वचालित रूप से कॉपी करके बेसलाइन फ़ोल्डर में रख देगा
-   यदि कोई अंतर है तो यह टेस्ट को पास होने देगा क्योंकि बेसलाइन अपडेट हो चुकी है

**उपयोग:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

info/debug मोड में लॉग्स चलाते समय आपको निम्नलिखित लॉग्स जुड़े हुए दिखाई देंगे

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

हो सकता है कि `Width and height cannot be negative` त्रुटि आए। 10 में से 9 बार यह किसी ऐसे एलिमेंट की इमेज बनाने से संबंधित होता है जो व्यू में नहीं है। कृपया एलिमेंट की इमेज बनाने का प्रयास करने से पहले हमेशा सुनिश्चित करें कि एलिमेंट व्यू में है।

### Windows पर Canvas का इंस्टॉलेशन Node-Gyp लॉग्स के साथ विफल हो गया {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

यदि आपको Windows पर Node-Gyp त्रुटियों के कारण Canvas इंस्टॉलेशन में समस्याएँ आती हैं, तो कृपया ध्यान दें कि यह केवल वर्ज़न 4 और उससे पहले के वर्ज़न पर लागू होता है। इन समस्याओं से बचने के लिए, वर्ज़न 5 या उससे ऊपर में अपडेट करने पर विचार करें, जिसमें ये निर्भरताएँ नहीं हैं। वर्ज़न 5 से 9 इमेज प्रोसेसिंग के लिए [Jimp](https://github.com/jimp-dev/jimp) का उपयोग करते थे; वर्ज़न 10 और उससे ऊपर [fast-png](https://github.com/image-js/fast-png) और [Pixelmatch](https://github.com/mapbox/pixelmatch) का उपयोग करते हैं, जिनमें कोई नेटिव निर्भरता नहीं है।

यदि आपको अभी भी वर्ज़न 4 की समस्याओं को हल करने की आवश्यकता है, तो कृपया देखें:

-   [Getting Started](/docs/visual-testing#system-requirements) गाइड में Node Canvas अनुभाग
-   Windows पर Node-Gyp समस्याओं को ठीक करने के लिए [यह पोस्ट](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/)। ([IgorSasovets](https://github.com/IgorSasovets) को धन्यवाद)

### मैंने v11 में अपग्रेड किया, मिसमैच प्रतिशत क्यों बदल गया? {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

v11 में तुलना इंजन pixelmatch 8 है, जो YIQ के बजाय HyAB दूरी के साथ OKLab कलर स्पेस में रंग अंतर को मापता है। थ्रेशोल्ड स्केल (`0` से `1`) और `ignore*` प्रीसेट नहीं बदले हैं, लेकिन समान इमेज के लिए अलग पिक्सेल की संख्या थोड़ी बदल सकती है (वास्तविक स्क्रीनशॉट पर लगभग −3 % से +3 %)। यदि कोई चेक किसी सटीक मिसमैच प्रतिशत या कड़ी टॉलरेंस पर निर्भर करता है, तो उसे फिर से जाँचें, और बेसलाइन को `--update-visual-baseline` के साथ केवल तभी अपडेट करें जब नया परिणाम सही हो। कुछ सुधार भी एक बार बेसलाइन को बदल सकते हैं, उदाहरण के लिए व्यूपोर्ट से बड़े एलिमेंट्स के iOS एलिमेंट स्क्रीनशॉट, जिनमें अब काला क्षेत्र नहीं होता। [v11 माइग्रेशन गाइड](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md) देखें।

### मैंने v10 में अपग्रेड किया, मेरे विज़ुअल टेस्ट क्यों फेल हो रहे हैं? {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

v10 में तुलना इंजन ResembleJS से बदलकर [Pixelmatch](https://github.com/mapbox/pixelmatch) हो गया। Pixelmatch कच्चे RGB के बजाय एक परसेप्चुअल (YIQ) कलर मॉडल का उपयोग करता है, इसलिए मिसमैच प्रतिशत v9 से भिन्न होते हैं। आपके टेस्ट टूटे नहीं हैं; बेसलाइन को बस एक बार फिर से जनरेट करने की आवश्यकता है। नए मानों को स्वीकार करने के लिए अपने टेस्ट `--update-visual-baseline` के साथ चलाएँ, या अपना बेसलाइन फ़ोल्डर हटा दें और `autoSaveBaseline` को इसे फिर से बनाने दें।