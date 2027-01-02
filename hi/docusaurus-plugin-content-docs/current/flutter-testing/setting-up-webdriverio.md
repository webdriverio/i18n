---
id: setting-up-webdriverio
title: अपने एनवायरनमेंट में WebdriverIO सेट करना
description: "Android और iOS पर Appium Flutter Driver के साथ Flutter ऐप शुरू करने के लिए wdio.conf.ts और Appium capabilities कॉन्फ़िगर करें।"
---

`wdio.conf.ts` फ़ाइल किसी भी WebdriverIO प्रोजेक्ट की मुख्य कॉन्फ़िगरेशन फ़ाइल है। यहीं पर आप परिभाषित करते हैं कि टेस्ट कहाँ चलेंगे, कौन से टेस्ट फ्रेमवर्क उपयोग किए जाएँगे, और Appium को Flutter एप्लिकेशन को सही ढंग से इनिशियलाइज़ करने के लिए आवश्यक `capabilities` क्या होंगी।

:::warning
`appium-flutter-driver` पारंपरिक नेटिव ड्राइवरों (जैसे `UiAutomator2` या `XCUITest`) से अलग तरीके से काम करता है। यह एक कस्टमाइज़्ड प्रोटोकॉल के माध्यम से Flutter के टेस्ट एक्सटेंशन (`flutter_driver`) के साथ संवाद करता है। इस कारण से, मानक नेटिव ऑटोमेशन कमांड्स शायद उसी तरह काम न करें या उनके लिए `appium-flutter-finder` का उपयोग करना अनिवार्य हो सकता है।

सीमाओं, समर्थित कमांड्स और प्रोटोकॉल एक्सटेंशन को पूरी तरह समझने के लिए, टूल की आधिकारिक रिपॉज़िटरी देखें: [Appium Flutter Driver on GitHub](https://github.com/appium/appium-flutter-driver)।
:::

### Capabilities कॉन्फ़िगरेशन (Android और iOS) {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... wdio.conf.ts के अन्य कॉन्फ़िगरेशन (runner, specs, आदि)
    

    services: [
        ['appium', {
            // WebdriverIO Appium सर्वर के लाइफ़साइकल को प्रबंधित करता है
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // ANDROID कॉन्फ़िगरेशन
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // Flutter ड्राइवर के अनिवार्य उपयोग को सेट करता है
            'appium:deviceName': 'Android_Emulator', // आपके कॉन्फ़िगर किए गए एमुलेटर या रियल डिवाइस का नाम
            // पाथ संबंधी टिप्पणी (नीचे ऑपरेटिंग सिस्टम नोट देखें)
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // IOS कॉन्फ़िगरेशन (macOS आवश्यक है)
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // Flutter ड्राइवर के अनिवार्य उपयोग को सेट करता है
            'appium:deviceName': 'iPhone Simulator', // iOS सिम्युलेटर या रियल डिवाइस का नाम
            'appium:platformVersion': '17.2', // अपने टारगेट OS वर्ज़न में बदलें
            // पाथ संबंधी टिप्पणी (नीचे ऑपरेटिंग सिस्टम नोट देखें)
            // iOS सिम्युलेटर के लिए .app, या रियल iOS डिवाइस के लिए .ipa का उपयोग करें
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... बाकी कॉन्फ़िगरेशन
};
```

### फ़ाइल पाथ (appium:app) पर महत्वपूर्ण टिप्पणियाँ {#important-observations-on-file-paths-appium}

`appium:app` प्रॉपर्टी के अंदर बाइनरी एप्लिकेशन पाथ (Android के लिए `.apk`, iOS के लिए `.app` या `.ipa`) को परिभाषित करते समय ऑपरेटिंग सिस्टम और टारगेट एनवायरनमेंट के आधार पर सावधानी बरतनी आवश्यक है:

- **Windows पर**: ऑपरेटिंग सिस्टम डायरेक्टरी पाथ के लिए बैकस्लैश (`\`) का उपयोग करता है। Windows पर अपनी `.apk` फ़ाइल का पाथ मैप करते समय, सुनिश्चित करें कि आप अपनी कॉन्फ़िगरेशन फ़ाइल में बैकस्लैश को एस्केप करें (उदाहरण, `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`) या एकसमान फ़ॉरवर्ड स्लैश (`/`) का उपयोग करें, जिन्हें Node.js द्वारा सही ढंग से पार्स किया जाता है।
- **macOS / Linux पर**: फ़ॉरवर्ड स्लैश (`/`) वाले मानक पाथ उपयोग किए जाते हैं। याद रखें कि iOS बिल्ड (सिम्युलेटर के लिए `.app` या रियल डिवाइस के लिए `.ipa`) केवल macOS एनवायरनमेंट में ही कंपाइल किए जा सकते हैं।
- **iOS सिम्युलेटर बनाम रियल डिवाइस**: iOS सिम्युलेटर पर चलाते समय `.app` बंडल का उपयोग करें और फ़िज़िकल iOS डिवाइस पर चलाते समय साइन किए गए `.ipa` पैकेज का उपयोग करें।
- **एब्सोल्यूट बनाम रिलेटिव पाथ**: विभिन्न डेवलपमेंट मशीनों और Continuous Integration (CI) एनवायरनमेंट में पोर्टेबिलिटी सुनिश्चित करने के लिए प्रोजेक्ट रूट से शुरू होने वाले रिलेटिव पाथ (`./` का उपयोग करके) का उपयोग करने की अत्यधिक अनुशंसा की जाती है।