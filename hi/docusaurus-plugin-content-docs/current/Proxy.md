---
id: proxy
title: प्रॉक्सी सेटअप
description: "अनुरोधों को प्रॉक्सी के माध्यम से रूट करें, या तो आपके टेस्ट और ड्राइवर के बीच या ब्राउज़र और इंटरनेट के बीच।"
---

आप दो अलग-अलग प्रकार के अनुरोधों को प्रॉक्सी के माध्यम से टनल कर सकते हैं:

- आपकी टेस्ट स्क्रिप्ट और ब्राउज़र ड्राइवर (या WebDriver एंडपॉइंट) के बीच कनेक्शन
- ब्राउज़र और इंटरनेट के बीच कनेक्शन

## ड्राइवर और टेस्ट के बीच प्रॉक्सी {#proxy-between-driver-and-test}

यदि आपकी कंपनी में सभी आउटगोइंग अनुरोधों के लिए एक कॉर्पोरेट प्रॉक्सी है (उदाहरण के लिए `http://my.corp.proxy.com:9090` पर), तो WebdriverIO को प्रॉक्सी का उपयोग करने के लिए कॉन्फ़िगर करने के आपके पास दो विकल्प हैं:

### विकल्प 1: एनवायरनमेंट वेरिएबल्स का उपयोग करना (अनुशंसित) {#option-1-using-environment-variables-recommended}

WebdriverIO v9.12.0 से शुरू करके, आप बस मानक प्रॉक्सी एनवायरनमेंट वेरिएबल्स सेट कर सकते हैं:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# वैकल्पिक: कुछ होस्ट के लिए प्रॉक्सी को बायपास करें
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

फिर अपने टेस्ट सामान्य रूप से चलाएँ। WebdriverIO प्रॉक्सी कॉन्फ़िगरेशन के लिए इन एनवायरनमेंट वेरिएबल्स का स्वचालित रूप से उपयोग करेगा।

### विकल्प 2: undici के setGlobalDispatcher का उपयोग करना {#option-2-using-undicis-setglobaldispatcher}

अधिक उन्नत प्रॉक्सी कॉन्फ़िगरेशन के लिए या यदि आपको प्रोग्रामेटिक नियंत्रण की आवश्यकता है, तो आप undici की `setGlobalDispatcher` मेथड का उपयोग कर सकते हैं:

#### undici इंस्टॉल करें {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

v10 से, WebdriverIO `undici` 8 का उपयोग करता है। यह उस डिस्पैचर को नहीं देखता जिसे `undici` 6, या 7.27 से पुराना `undici` 7 सेट करता है: तब इसके अनुरोध बिना किसी त्रुटि के प्रॉक्सी को छोड़ देते हैं।

#### अपनी कॉन्फ़िग फ़ाइल में undici setGlobalDispatcher जोड़ें {#add-undici-setglobaldispatcher-to-your-config-file}

अपनी कॉन्फ़िग फ़ाइल के शीर्ष पर निम्नलिखित require स्टेटमेंट जोड़ें।

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

प्रॉक्सी कॉन्फ़िगर करने के बारे में अतिरिक्त जानकारी [यहाँ](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md) मिल सकती है।

### मुझे कौन सी विधि का उपयोग करना चाहिए? {#which-method-should-i-use}

- **एनवायरनमेंट वेरिएबल्स का उपयोग करें** यदि आप एक सरल, मानक तरीका चाहते हैं जो विभिन्न टूल्स में काम करता है और जिसमें कोड परिवर्तन की आवश्यकता नहीं होती।
- **setGlobalDispatcher का उपयोग करें** यदि आपको कस्टम ऑथेंटिकेशन, प्रत्येक एनवायरनमेंट के लिए अलग-अलग प्रॉक्सी कॉन्फ़िगरेशन जैसी उन्नत प्रॉक्सी सुविधाओं की आवश्यकता है, या आप प्रॉक्सी व्यवहार को प्रोग्रामेटिक रूप से नियंत्रित करना चाहते हैं।

दोनों विधियाँ पूरी तरह से समर्थित हैं और WebdriverIO एनवायरनमेंट वेरिएबल्स पर वापस जाने से पहले ग्लोबल डिस्पैचर की जाँच करेगा।

### Sauce Connect Proxy {#sauce-connect-proxy}

यदि आप [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5) का उपयोग करते हैं, तो इसे इस प्रकार शुरू करें:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## ब्राउज़र और ड्राइवर डाउनलोड के लिए प्रॉक्सी {#proxy-for-browser-and-driver-downloads}

जब ब्राउज़र और ड्राइवर अभी तक इंस्टॉल नहीं होते हैं, तो WebdriverIO उन्हें डाउनलोड करता है।

- **Geckodriver और Edgedriver** डाउनलोड `HTTPS_PROXY`, `HTTP_PROXY` और `NO_PROXY` का उपयोग करते हैं। `setGlobalDispatcher` के साथ सेट किए गए डिस्पैचर को इन वेरिएबल्स पर प्राथमिकता मिलती है।
- **Chrome, Chromium, Firefox और Chromedriver** डाउनलोड `HTTPS_PROXY`, `HTTP_PROXY` और `NO_PROXY` का उपयोग केवल तभी करते हैं जब इनमें से कोई एक बात सत्य हो:
  - `proxy-agent` पैकेज आपके प्रोजेक्ट में इंस्टॉल है:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js अपने बिल्ट-इन प्रॉक्सी सपोर्ट के साथ चलता है:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO आपके लिए `proxy-agent` इंस्टॉल नहीं करता, क्योंकि इसके डिपेंडेंसी ट्री में ऐसी सुरक्षा एडवाइज़रीज़ हैं जिनका कोई समाधान उपलब्ध नहीं है। जब कोई प्रॉक्सी वेरिएबल सेट होता है और कोई भी विकल्प सक्रिय नहीं होता, तो WebdriverIO पहले डाउनलोड से पहले एक चेतावनी लॉग करता है।

## ब्राउज़र और इंटरनेट के बीच प्रॉक्सी {#proxy-between-browser-and-internet}

ब्राउज़र और इंटरनेट के बीच कनेक्शन को टनल करने के लिए, आप एक प्रॉक्सी सेट अप कर सकते हैं जो (उदाहरण के लिए) [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy) जैसे टूल्स के साथ नेटवर्क जानकारी और अन्य डेटा कैप्चर करने के लिए उपयोगी हो सकती है।

`proxy` पैरामीटर्स को मानक capabilities के माध्यम से निम्न प्रकार से लागू किया जा सकता है:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

अधिक जानकारी के लिए, [WebDriver स्पेसिफिकेशन](https://w3c.github.io/webdriver/#proxy) देखें।