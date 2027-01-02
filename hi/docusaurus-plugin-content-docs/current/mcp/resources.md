---
id: resources
title: रिसोर्सेज़
description: "WebdriverIO MCP सर्वर के केवल-पढ़ने योग्य wdio:// रिसोर्सेज़ के माध्यम से लाइव सेशन स्टेट, सेशन हिस्ट्री और क्लाउड प्रोवाइडर सेटअप विवरण पढ़ें।"
---

MCP रिसोर्सेज़ लाइव सेशन स्टेट तक केवल-पढ़ने (read-only) की पहुँच प्रदान करते हैं। टूल्स के विपरीत, रिसोर्सेज़ को AI मॉडल अपनी इच्छानुसार प्राप्त करता है; वे कोई एक्शन निष्पादित नहीं करते। सभी रिसोर्सेज़ `wdio://` URI स्कीम का उपयोग करते हैं।

## रिसोर्सेज़ बनाम टूल्स का उपयोग कब करें {#when-to-use-resources-vs-tools}

- **रिसोर्सेज़** — परिवेशीय स्टेट जो आपके इंटरैक्ट करने के साथ बदलती है: वर्तमान एलिमेंट्स, स्क्रीनशॉट, कुकीज़, एक्सेसिबिलिटी ट्री। स्क्रीन पर क्या है यह समझने के लिए कोई एक्शन लेने से पहले इन्हें पढ़ें।
- **टूल्स** — ऐसे एक्शन जो स्टेट को बदलते हैं: क्लिक करना, नेविगेट करना, वैल्यू सेट करना।

एलिमेंट खोजने के लिए `get_screenshot` के बजाय `wdio://session/current/elements` को प्राथमिकता दें; यह उपयोग के लिए तैयार सेलेक्टर्स लौटाता है और इसमें कहीं कम टोकन खर्च होते हैं।

## सेशन हिस्ट्री {#session-history}

### `wdio://sessions` {#wdiosessions}

मेटाडेटा और स्टेप काउंट के साथ सभी ब्राउज़र और ऐप सेशन्स की सूची।

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

वर्तमान में सक्रिय सेशन का JSON स्टेप लॉग। इसमें टूल नामों, पैरामीटर्स और टाइमस्टैम्प्स के साथ सभी रिकॉर्ड किए गए ऑटोमेशन स्टेप्स होते हैं।

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

वर्तमान में सक्रिय सेशन के लिए जनरेट किया गया WebdriverIO JavaScript। रिकॉर्ड किए गए स्टेप्स से स्वचालित रूप से जनरेट होता है। सेशन को दोबारा चलाने के लिए इसे किसी WebdriverIO टेस्ट फ़ाइल में पेस्ट करें।

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

ID द्वारा किसी विशिष्ट सेशन का स्टेप लॉग। URI टेम्पलेट — `{sessionId}` को `wdio://sessions` से प्राप्त ID से बदलें।

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

ID द्वारा किसी विशिष्ट सेशन के लिए जनरेट किया गया WebdriverIO JavaScript। URI टेम्पलेट — `{sessionId}` को `wdio://sessions` से प्राप्त ID से बदलें।

## लाइव पेज स्टेट (वर्तमान सेशन) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

वर्तमान पेज पर इंटरैक्ट करने योग्य एलिमेंट्स। उपयोग के लिए तैयार सेलेक्टर्स, एलिमेंट टेक्स्ट और विज़िबिलिटी की जानकारी लौटाता है।

**स्क्रीन पर क्या है यह समझने के लिए यह प्राथमिक रिसोर्स है।** क्लिक करने या टाइप करने से पहले इसे पढ़ें। यह स्क्रीनशॉट की तुलना में कहीं अधिक तेज़ और सस्ता है।

उन्नत फ़िल्टरिंग (केवल-व्यूपोर्ट, कंटेनर्स, बाउंडिंग बॉक्स, पेजिनेशन) के लिए, इसके बजाय `get_elements` टूल का उपयोग करें।

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

वर्तमान पेज का एक्सेसिबिलिटी ट्री। डिफ़ॉल्ट रूप से role, name, selector और state एट्रिब्यूट्स के साथ सभी नोड्स लौटाता है। केवल-ब्राउज़र। मोबाइल पर, `wdio://session/current/elements` का उपयोग करें।

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

फ़िल्टर किए गए परिणामों (role द्वारा, पेजिनेटेड) के लिए, `get_accessibility_tree` टूल का उपयोग करें। यह केवल Electron सेशन्स के लिए सूचीबद्ध है; ब्राउज़र्स में, `snapshot` का उपयोग करें।

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

वर्तमान पेज या स्क्रीन का base64-एन्कोडेड इमेज के रूप में स्क्रीनशॉट। स्वचालित रूप से रीसाइज़ (अधिकतम 2000px) और कंप्रेस (अधिकतम 1 MB) किया जाता है।

विज़ुअल सत्यापन या लेआउट डीबग करने के लिए उपयोग करें। एलिमेंट खोजने के लिए, `wdio://session/current/elements` को प्राथमिकता दें।

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

वर्तमान ब्राउज़र सेशन की सभी कुकीज़।

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

वर्तमान सेशन में सभी खुले ब्राउज़र टैब्स। केवल-ब्राउज़र।

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

लक्ष्य हैंडल या इंडेक्स खोजने के लिए `switch_tab` से पहले इसका उपयोग करें।

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

उपलब्ध ऑटोमेशन कॉन्टेक्स्ट्स (NATIVE_APP, WEBVIEW)। केवल-मोबाइल।

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

वर्तमान में सक्रिय ऑटोमेशन कॉन्टेक्स्ट। केवल-मोबाइल।

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

दिए गए bundle ID के लिए ऐप लाइफ़साइकल स्टेट। केवल-मोबाइल। URI टेम्पलेट — `{bundleId}` को iOS bundle ID या Android package name से बदलें।

इनमें से एक लौटाता है:
- `0` — इंस्टॉल नहीं है
- `1` — चल नहीं रहा है
- `2` — बैकग्राउंड में चल रहा है (suspended)
- `3` — बैकग्राउंड में चल रहा है
- `4` — फ़ोरग्राउंड में चल रहा है

नामित आउटपुट के लिए, इसके बजाय `get_app_state` टूल का उपयोग करें।

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

`set_geolocation` द्वारा सेट किया गया वर्तमान डिवाइस जियोलोकेशन ओवरराइड।

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

वर्तमान सेशन के सेशन लॉग्स। ब्राउज़र कंसोल संदेश और JavaScript एक्सेप्शन्स (Chromium सेशन्स), logcat आउटपुट (Android), या crash/syslog (iOS) लौटाता है।

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

वर्तमान सेशन के लिए WebDriver या Appium सर्वर द्वारा लौटाई गई रॉ capabilities। डीबगिंग के लिए उपयोग करें; यह ड्राइवर द्वारा स्वीकार किए गए वास्तविक मान दिखाता है, जिनमें क्लाउड प्रोवाइडर या Appium द्वारा लागू किए गए डिफ़ॉल्ट भी शामिल हैं।

## क्लाउड प्रोवाइडर्स {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

BrowserStack Local बाइनरी के लिए प्लेटफ़ॉर्म-विशिष्ट डाउनलोड URL और डेमन सेटअप निर्देश। `provider: "browserstack"` के साथ `tunnel: true` या `tunnel: "external"` का उपयोग करने से पहले इसे पढ़ें; इसमें आपके OS और आर्किटेक्चर के लिए सटीक कमांड्स होते हैं।

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

Sauce Connect Proxy के लिए प्लेटफ़ॉर्म-विशिष्ट डाउनलोड URL और डेमन सेटअप निर्देश। `provider: "saucelabs"` के साथ `tunnel: "external"` का उपयोग करने से पहले इसे पढ़ें; `tunnel: true` के लिए SDK स्वचालित रूप से Sauce Connect को प्रबंधित करता है।

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

TestMu Tunnel के लिए प्लेटफ़ॉर्म-विशिष्ट डाउनलोड URL और डेमन सेटअप निर्देश। केवल `provider: "testmu"` के साथ `tunnel: "external"` के लिए आवश्यक है — `tunnel: true` के लिए SDK `@lambdatest/node-tunnel` के माध्यम से टनल को स्वचालित रूप से प्रबंधित करता है।

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

TestingBot Tunnel के लिए डाउनलोड URL और डेमन सेटअप निर्देश। यह टनल एक क्रॉस-प्लेटफ़ॉर्म Java JAR है (Java 11+ आवश्यक)। केवल `provider: "testingbot"` के साथ `tunnel: "external"` के लिए आवश्यक है — `tunnel: true` के लिए SDK `testingbot-tunnel-launcher` के माध्यम से टनल को स्वचालित रूप से प्रबंधित करता है।

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## WebdriverIO डॉक्यूमेंटेशन {#webdriverio-documentation}

डॉक्स रिसोर्सेज़ आधिकारिक WebdriverIO डॉक्यूमेंटेशन प्रदान करते हैं। यह संग्रह `https://webdriver.io/llms-full.txt` से प्राप्त किया जाता है और स्थानीय रूप से कैश किया जाता है; `WDIO_MCP_CACHE_DIR` कैश का स्थान बदलता है। जब `query_docs` से मिला अंश पर्याप्त न हो, तब इन रिसोर्सेज़ का उपयोग करें।

### `wdio://docs/index` {#wdiodocsindex}

हर डॉक्स पेज टैब-सेपरेटेड पंक्तियों के रूप में: शीर्षक, सोर्स पाथ और slug। `query_docs` से खोजने से पहले यहाँ सटीक शीर्षक खोजें, फिर `wdio://docs/page/{slug}` के माध्यम से पेज पढ़ें। जिन पेजों का कोई docs-site पाथ नहीं है, उन्हें छोड़ दिया जाता है, क्योंकि वे थर्ड-पार्टी पैकेज पेजों के सेक्शन हैं और उनका कोई slug नहीं होता।

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

URI टेम्पलेट: `{slug}` को `wdio://docs/index` से प्राप्त slug से बदलें। पेज को markdown के रूप में लौटाता है, जो एक नोट के साथ 40,000 वर्णों पर काट दिया जाता है। slug पेज का पाथ होता है जिसमें शुरुआती `/` हटा दिया जाता है और शेष प्रत्येक `/` को `~` से बदल दिया जाता है। उदाहरण के लिए, `/docs/appium.md` बन जाता है `docs~appium.md`। अज्ञात slug होने पर एक प्लेन-टेक्स्ट संदेश लौटाया जाता है।