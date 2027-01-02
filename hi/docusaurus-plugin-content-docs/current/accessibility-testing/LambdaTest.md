---
id: testmuai
title: TestMu AI (पूर्व में LambdaTest) एक्सेसिबिलिटी टेस्टिंग
description: "अपने WebdriverIO सूट में TestMu AI (पूर्व में LambdaTest) एक्सेसिबिलिटी टेस्टिंग सक्षम करें, स्कैन विकल्पों को कॉन्फ़िगर करें और एक्सेसिबिलिटी रिपोर्ट देखें।"
---

# TestMu AI एक्सेसिबिलिटी टेस्टिंग

आप [TestMu AI Accessibility Testing](https://www.testmuai.com/support/docs/accessibility-automation-settings/) का उपयोग करके अपने WebdriverIO टेस्ट सूट में एक्सेसिबिलिटी टेस्ट आसानी से इंटीग्रेट कर सकते हैं।

## TestMu AI एक्सेसिबिलिटी टेस्टिंग के लाभ {#advantages-of-testmu-ai-accessibility-testing}

TestMu AI एक्सेसिबिलिटी टेस्टिंग आपके वेब एप्लिकेशन में एक्सेसिबिलिटी समस्याओं की पहचान करने और उन्हें ठीक करने में आपकी मदद करती है। इसके प्रमुख लाभ निम्नलिखित हैं:

* आपके मौजूदा WebdriverIO टेस्ट ऑटोमेशन के साथ सहज रूप से इंटीग्रेट होता है।
* टेस्ट निष्पादन के दौरान स्वचालित एक्सेसिबिलिटी स्कैनिंग।
* व्यापक WCAG अनुपालन रिपोर्टिंग।
* सुधार मार्गदर्शन के साथ विस्तृत समस्या ट्रैकिंग।
* कई WCAG मानकों (WCAG 2.0, WCAG 2.1, WCAG 2.2) के लिए समर्थन।
* TestMu AI डैशबोर्ड में रियल-टाइम एक्सेसिबिलिटी इनसाइट्स।

## TestMu AI एक्सेसिबिलिटी टेस्टिंग के साथ शुरुआत करें {#get-started-with-testmu-ai-accessibility-testing}

अपने WebdriverIO टेस्ट सूट को TestMu AI की एक्सेसिबिलिटी टेस्टिंग के साथ इंटीग्रेट करने के लिए इन चरणों का पालन करें:

1. TestMu AI WebdriverIO सर्विस पैकेज इंस्टॉल करें।

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. अपनी `wdio.conf.js` कॉन्फ़िगरेशन फ़ाइल को अपडेट करें।

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // एक्सेसिबिलिटी टेस्टिंग सक्षम करें
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // WCAG संस्करण (wcag20, wcag21a, wcag21aa, wcag22aa)
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. अपने टेस्ट हमेशा की तरह चलाएँ। TestMu AI टेस्ट निष्पादन के दौरान एक्सेसिबिलिटी समस्याओं के लिए स्वचालित रूप से स्कैन करेगा।

```bash
npx wdio run wdio.conf.js
```

## कॉन्फ़िगरेशन विकल्प {#configuration-options}

`accessibilityOptions` ऑब्जेक्ट निम्नलिखित पैरामीटर का समर्थन करता है:

* **wcagVersion**: वह WCAG मानक संस्करण निर्दिष्ट करें जिसके विरुद्ध टेस्ट करना है
  - `wcag20` - WCAG 2.0 Level A
  - `wcag21a` - WCAG 2.1 Level A
  - `wcag21aa` - WCAG 2.1 Level AA (डिफ़ॉल्ट)
  - `wcag22aa` - WCAG 2.2 Level AA

* **bestPractice**: बेस्ट प्रैक्टिस सिफारिशें शामिल करें (डिफ़ॉल्ट: `false`)

* **needsReview**: उन समस्याओं को शामिल करें जिनकी मैन्युअल समीक्षा आवश्यक है (डिफ़ॉल्ट: `true`)

## एक्सेसिबिलिटी रिपोर्ट देखना {#viewing-accessibility-reports}

आपके टेस्ट पूरे होने के बाद, आप [TestMu AI Dashboard](https://automation.lambdatest.com/) में विस्तृत एक्सेसिबिलिटी रिपोर्ट देख सकते हैं:

1. अपने टेस्ट निष्पादन पर जाएँ
2. "Accessibility" टैब पर क्लिक करें
3. गंभीरता स्तरों के साथ पहचानी गई समस्याओं की समीक्षा करें
4. प्रत्येक समस्या के लिए सुधार मार्गदर्शन प्राप्त करें

अधिक विस्तृत जानकारी के लिए, [TestMu AI Accessibility Automation documentation](https://www.testmuai.com/support/docs/accessibility-automation-settings/) पर जाएँ।