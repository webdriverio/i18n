---
id: cloud-providers
title: क्लाउड प्रोवाइडर्स
description: "क्लाउड डिवाइस फ़ार्म पर WebdriverIO MCP ब्राउज़र और मोबाइल सेशन चलाएँ, जिसमें क्रेडेंशियल्स, ऐप अपलोड, टनल और रिपोर्टिंग शामिल हैं।"
---

WebdriverIO MCP सर्वर क्लाउड डिवाइस फ़ार्म पर ब्राउज़र और मोबाइल ऑटोमेशन सेशन चलाने के लिए नेटिव सपोर्ट प्रदान करता है। किसी लोकल ड्राइवर, एमुलेटर या सिम्युलेटर की आवश्यकता नहीं है। पाँच क्लाउड प्रोवाइडर्स समर्थित हैं:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (ब्राउज़र) और [App Automate](https://www.browserstack.com/app-automate) (मोबाइल ऐप्स)
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) रियल डिवाइस क्लाउड और वर्चुअल ब्राउज़र
- **TestMu AI (पूर्व में LambdaTest)** — [TestMu AI](https://www.testmuai.com) रियल डिवाइस और ब्राउज़र क्लाउड
- **TestingBot** — [TestingBot](https://testingbot.com) रियल डिवाइस क्लाउड और ब्राउज़र ग्रिड
- **Digital.ai Testing** — आपके अपने Digital.ai क्लाउड होस्ट पर ब्राउज़र और मोबाइल सेशन

सभी पाँचों प्रोवाइडर्स एक ही वर्कफ़्लो साझा करते हैं: क्रेडेंशियल्स सेट करें, वैकल्पिक रूप से एक मोबाइल ऐप अपलोड करें, फिर प्रोवाइडर के नाम के साथ `start_session` कॉल करें। अंतर, जैसे टनल सपोर्ट और रिपोर्टिंग लेबल, प्रोवाइडर-विशिष्ट नोट्स के अंतर्गत सूचीबद्ध हैं। किसी भी अन्य W3C WebDriver एंडपॉइंट के लिए, [External Provider](#external-provider) देखें।

## पूर्वापेक्षाएँ {#prerequisites}

MCP सर्वर शुरू करने से पहले अपने क्रेडेंशियल्स को एनवायरनमेंट वेरिएबल्स के रूप में सेट करें:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| प्रोवाइडर     | यूज़रनेम वेरिएबल            | एक्सेस की वेरिएबल       | कहाँ मिलेगा                                                      |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [अकाउंट सेटिंग्स](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [यूज़र सेटिंग्स](https://app.saucelabs.com/user-settings)           |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [अकाउंट सेटिंग्स](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [अकाउंट सेटिंग्स](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (होस्ट) | `DIGITALAI_ACCESS_KEY`    | आपका Digital.ai Testing अकाउंट                                    |

## ब्राउज़र ऑटोमेशन {#browser-automation}

`start_session` में `provider` सेट करके किसी भी क्लाउड प्रोवाइडर पर ब्राउज़र सेशन चलाएँ:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

सभी प्रोवाइडर्स `browser` के लिए `"chrome"`, `"firefox"`, `"edge"`, `"safari"` सपोर्ट करते हैं। यदि आप `os` / `osVersion` छोड़ देते हैं, तो प्रोवाइडर उचित डिफ़ॉल्ट का उपयोग करता है (आमतौर पर ब्राउज़र सेशन के लिए नवीनतम Linux)।

### ऑपरेटिंग सिस्टम वैल्यूज़ {#operating-system-values}

`os` और `osVersion` बिना बदलाव के प्रोवाइडर को पास किए जाते हैं, इसलिए उन्हीं नामों का उपयोग करें जो उस प्रोवाइडर के API और डॉक्स में उपयोग होते हैं। ये वैल्यूज़ प्रोवाइडर-नेटिव हैं और सभी प्रोवाइडर्स में मानकीकृत नहीं हैं:

| प्रोवाइडर     | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | वही नाम उपयोग करें जो आपका Digital.ai क्लाउड सूचीबद्ध करता है | `os: "Windows"`, `osVersion: "11"` |

BrowserStack `os` और `osVersion` को अलग-अलग capabilities के रूप में भेजता है। Sauce Labs, TestMu, TestingBot और Digital.ai उन्हें एक स्पेस के साथ जोड़कर एक प्लेटफ़ॉर्म नाम बनाते हैं, इसलिए `macOS` और `15` मिलकर `macOS 15` बन जाते हैं। खाली `osVersion` हटा दिया जाता है।

### Sauce Labs रीजन {#sauce-labs-regions}

Sauce Labs कई डेटा सेंटर रीजन सपोर्ट करता है। `start_session` में `region` पैरामीटर सेट करें:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

समर्थित वैल्यूज़: `"us-west-1"`, `"eu-central-1"` (डिफ़ॉल्ट), `"apac-southeast-1"`।

## मोबाइल ऐप ऑटोमेशन {#mobile-app-automation}

मोबाइल वर्कफ़्लो में तीन चरण हैं, जो सभी प्रोवाइडर्स में एक समान हैं:

### चरण 1: अपना ऐप अपलोड करें {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

प्रत्येक एक ऐप रेफ़रेंस लौटाता है जिसका उपयोग आप `start_session` में करेंगे:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: अपलोड द्वारा लौटाया गया `tb://…` `app_url`, जैसा का तैसा उपयोग किया जाता है
- Digital.ai: `cloud:<name>`

अपलोड्स में स्थिर रेफ़रेंस के लिए आप वैकल्पिक रूप से एक `customId` सेट कर सकते हैं:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Sauce Labs के लिए, अपने स्टोरेज रीजन से मेल खाने के लिए `region` जोड़ें (डिफ़ॉल्ट `"eu-central-1"`)।

### चरण 2: उपलब्ध ऐप्स की सूची देखें {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

सभी प्रोवाइडर्स के लिए वैकल्पिक पैरामीटर:
- `sortBy`: `"app_name"` या `"uploaded_at"` (डिफ़ॉल्ट)
- `limit`: अधिकतम परिणाम (डिफ़ॉल्ट 20)

BrowserStack सभी ऑर्गनाइज़ेशन अपलोड्स की सूची के लिए `organizationWide: true` भी सपोर्ट करता है। Sauce Labs `region` स्वीकार करता है।

### चरण 3: सेशन शुरू करें {#step-3-start-the-session}

`upload_app` से मिले ऐप रेफ़रेंस या `customId` का उपयोग करें:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## लोकल टनल {#local-tunnel}

BrowserStack, Sauce Labs, TestMu और TestingBot एक लोकल टनल सपोर्ट करते हैं ताकि क्लाउड सेशन आपकी मशीन पर मौजूद सर्वर (localhost, स्टेजिंग एनवायरनमेंट, आंतरिक सेवाएँ) तक पहुँच सकें। Digital.ai में टनल सपोर्ट नहीं है, और `provider: "digitalai"` या `provider: "external"` के साथ `tunnel` का कोई प्रभाव नहीं होता।

MCP सर्वर एक **एकीकृत `tunnel` पैरामीटर** का उपयोग करता है जो सभी प्रोवाइडर्स में एक समान काम करता है:

### ऑटो-मैनेज्ड टनल (अनुशंसित) {#auto-managed-tunnel-recommended}

MCP सर्वर टनल को स्वचालित रूप से शुरू और बंद करता है:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

`tunnel: true` के साथ आपके पहले सेशन से पहले, MCP सर्वर टनल बाइनरी को डाउनलोड करने और शुरू करने का काम संभालता है। यदि आप सेटअप को मैन्युअल रूप से सत्यापित करना चाहते हैं, तो प्रोवाइडर का local-binary रिसोर्स पढ़ें:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

जब आप सेशन बंद करते हैं तो टनल स्वचालित रूप से बंद हो जाता है।

### एक्सटर्नल टनल {#external-tunnel}

यदि आप पहले से ही एक अलग प्रोसेस में टनल चला रहे हैं:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` MCP सर्वर को बताता है कि एक टनल पहले से चल रहा है; यह उपयुक्त capability फ़्लैग्स सेट करता है लेकिन कोई प्रोसेस शुरू या बंद नहीं करता। चल रहे टनल से मेल खाने के लिए `tunnelName` सेट करें।

### मैन्युअल टनल सेटअप {#manual-tunnel-setup}

यदि आप टनल को मैन्युअल रूप से चलाना पसंद करते हैं, तो अपने प्रोवाइडर और प्लेटफ़ॉर्म के लिए MCP रिसोर्स से सेटअप निर्देश पढ़ें। उदाहरण के लिए:

```text
// सेटअप निर्देश पढ़ें (अपने AI क्लाइंट से)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

प्रत्येक रिसोर्स डाउनलोड URL, प्लेटफ़ॉर्म-विशिष्ट कमांड और डेमन निर्देश लौटाता है।

## रिपोर्टिंग {#reporting}

प्रोवाइडर के डैशबोर्ड के लिए सेशन को प्रोजेक्ट, बिल्ड और सेशन लेबल के साथ टैग करें। यह BrowserStack, Sauce Labs, TestMu और TestingBot में एक समान काम करता है। Digital.ai अपने टेस्ट नाम के रूप में सेशन लेबल का उपयोग करता है, या यदि वह सेट नहीं है तो प्रोजेक्ट लेबल का; `build` नहीं भेजा जाता।

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

सेशन प्रोवाइडर के डैशबोर्ड में निर्दिष्ट प्रोजेक्ट और बिल्ड के अंतर्गत दिखाई देते हैं:
- BrowserStack: [Automate डैशबोर्ड](https://automate.browserstack.com)
- Sauce Labs: [टेस्ट परिणाम](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Automation डैशबोर्ड](https://automation.lambdatest.com)
- TestingBot: [टेस्ट परिणाम](https://testingbot.com/members)

## प्रोवाइडर-विशिष्ट नोट्स {#provider-specific-notes}

### BrowserStack {#browserstack}

- ब्राउज़र सेशन: `os` के लिए `"Windows"` या `"OS X"` स्वीकार्य है। Windows वर्ज़न: `"10"`, `"11"`। macOS वर्ज़न: `"Ventura"`, `"Sonoma"`, `"Sequoia"`।
- ऐप मैनेजमेंट API: `list_apps` पर `organizationWide: true` सभी टीम अपलोड्स की सूची देता है।

### Sauce Labs {#sauce-labs}

- **रीजन मायने रखते हैं।** डिफ़ॉल्ट रीजन `eu-central-1` है। यदि आपका अकाउंट किसी अलग रीजन में है, तो मेल खाने के लिए `start_session`, `list_apps` और `upload_app` पर `region` सेट करें।
- मोबाइल सेशन `automationName` (`"XCUITest"` या `"UiAutomator2"`) सपोर्ट करते हैं; डिफ़ॉल्ट प्रत्येक प्लेटफ़ॉर्म के लिए उपयुक्त हैं।
- `SAUCE_REGION` केवल `wdio://saucelabs/local-binary` द्वारा लौटाए गए स्टार्ट कमांड में रीजन बदलता है (डिफ़ॉल्ट `eu-central-1`)। यह `start_session` के लिए रीजन सेट नहीं करता; उसके लिए `region` पास करें।
- Sauce Connect टनल `saucelabs` npm पैकेज के माध्यम से ऑटो-मैनेज्ड है। `tunnel: true` के लिए किसी बाहरी बाइनरी की आवश्यकता नहीं है।

### TestMu {#testmu}

- `start_session`, `list_apps` और `upload_app` में प्रोवाइडर का नाम `"testmu"` है।
- ब्राउज़र सेशन `hub.lambdatest.com` से कनेक्ट होते हैं; मोबाइल सेशन `mobile-hub.lambdatest.com` से कनेक्ट होते हैं; यह स्वचालित रूप से संभाला जाता है।
- टनल `@lambdatest/node-tunnel` npm पैकेज के माध्यम से ऑटो-मैनेज्ड है।
- मोबाइल ऐप मैनेजमेंट Android और iOS दोनों ऐप्स को अलग-अलग API कॉल्स के माध्यम से प्राप्त करता है, फिर परिणामों को मर्ज करता है।

### TestingBot {#testingbot}

- `start_session`, `list_apps` और `upload_app` में प्रोवाइडर का नाम `"testingbot"` है।
- ब्राउज़र और मोबाइल दोनों सेशन पोर्ट 443 पर `hub.testingbot.com` से कनेक्ट होते हैं (स्वचालित रूप से संभाला जाता है)।
- क्रेडेंशियल्स `TESTINGBOT_KEY` और `TESTINGBOT_SECRET` का उपयोग करते हैं (अन्य प्रोवाइडर्स की तरह यूज़रनेम/एक्सेस-की जोड़ी नहीं)।
- टनल `testingbot-tunnel-launcher` npm पैकेज के माध्यम से ऑटो-मैनेज्ड है (Java 11+ आवश्यक)।
- कोई region पैरामीटर नहीं — TestingBot का हब ग्लोबल है।
- मोबाइल ब्राउज़र/एमुलेटर मोड समर्थित है: `app` के बजाय `browser` नाम (जैसे, `"chrome"`) के साथ `platform: "android"` या `"ios"` सेट करें।

### Digital.ai {#digitalai}

- **होस्ट।** `DIGITALAI_CLOUD_URL` आपका क्लाउड होस्ट है। स्कीम, अंत में `/wd/hub` और अंत के स्लैश हटा दिए जाते हैं, इसलिए `https://cloud.example.com` और `cloud.example.com` दोनों काम करते हैं। सेशन पोर्ट 443 पर `https://<host>/wd/hub` से कनेक्ट होते हैं।
- **क्रेडेंशियल्स।** सेशन `DIGITALAI_ACCESS_KEY` को एक्सेस की capability के रूप में भेजते हैं। `list_apps` और `upload_app` इसे Bearer टोकन के रूप में भेजते हैं।
- **ब्राउज़र सेशन।** Capabilities फ़्लैट होती हैं: `digitalai:accessKey`, `browserName` और `digitalai:osName`। `edge` को `MicrosoftEdge` के रूप में भेजा जाता है। `digitalai:osName` `os` और `osVersion` को जोड़ता है, इसलिए `osVersion: "11"` के साथ `os: "Windows"` मिलकर `Windows 11` बन जाता है। `digitalai:testName` `reporting.session` से आता है, और उसके न होने पर `reporting.project` का उपयोग होता है।
- **मोबाइल सेशन।** Digital.ai capabilities `digitalai:options` (`accessKey`, `testName`, `deviceQuery`) के अंतर्गत नेस्टेड होती हैं। प्रोवाइडर `platformName`, `appium:automationName` (iOS के लिए `XCUITest`, Android के लिए `UiAutomator2`, जब तक आप `automationName` पास न करें) और `appium:newCommandTimeout` (डिफ़ॉल्ट रूप से 300) सेट करता है। Appium वर्ज़न Digital.ai प्रोजेक्ट पर सेट किया जाता है, `start_session` में नहीं।
- **डिवाइस।** किसी डिवाइस को टारगेट करने के लिए `deviceQuery` पास करें। इसके बिना, प्रोवाइडर `platformVersion` और `deviceName` से एक क्वेरी बनाता है, उदाहरण के लिए `@os='android' and @version='14' and @name='Pixel 7'`। यदि दोनों में से कोई नहीं है, तो कोई क्वेरी नहीं भेजी जाती। डिफ़ॉल्ट रूप से रियल डिवाइस मैच होते हैं; `deviceQuery: "@emulator='true'"` एक एमुलेटर चुनता है।
- **ऐप्स।** `upload_app` या `list_apps` से `app: "cloud:<name>"` पास करें। मोबाइल प्लेटफ़ॉर्म पर `browser` सेट होने पर, सेशन मोबाइल ब्राउज़र मोड में चलता है और किसी ऐप की आवश्यकता नहीं होती।
- **ऐप्स और लिस्टिंग।** `list_apps` और `upload_app` `provider: "digitalai"` सपोर्ट करते हैं। `organizationWide` और `region` लागू नहीं होते।
- **कोई टनल नहीं।** Digital.ai के साथ `tunnel` का कोई प्रभाव नहीं होता।
- **रिपोर्टिंग।** बंद होने पर, प्रोवाइडर क्लाउड पर टेस्ट को Passed या Failed के रूप में चिह्नित करता है। यदि Digital.ai एक रिपोर्ट URL लौटाता है, तो `start_session` इसे `Report: <url>` के रूप में दिखाता है।
- **बंद करना।** सेशन कभी भी ऑटो-डिटैच नहीं होते; `close_session` उन्हें समाप्त करता है।

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## External Provider {#external-provider}

`provider: "external"` किसी भी W3C WebDriver एंडपॉइंट, जैसे Selenium Grid या एक standalone ड्राइवर, पर ब्राउज़र सेशन चलाता है। सर्वर एंडपॉइंट से कनेक्ट होता है और आपकी `capabilities` भेजता है। यह कुछ भी शुरू, बंद या टनल नहीं करता।

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **एंडपॉइंट।** डिफ़ॉल्ट `http://127.0.0.1:4445/` है। प्रत्येक `webdriverConfig` फ़ील्ड अपने स्वयं के डिफ़ॉल्ट पर वापस आता है: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`।
- **ब्राउज़र।** `browser` का डिफ़ॉल्ट `chrome` है, जिसे `browserName` के रूप में भेजा जाता है।
- **Capabilities।** `capabilities` डिफ़ॉल्ट के ऊपर मर्ज होती हैं, इसलिए आपकी वैल्यूज़ को प्राथमिकता मिलती है।
- **प्लेटफ़ॉर्म।** केवल ब्राउज़र। मोबाइल और Electron अनुरोध एक एरर लौटाते हैं।
- **बंद करना।** `close_session` डिफ़ॉल्ट रूप से डिटैच करता है, इसलिए रिमोट सेशन चलता रहता है। इसे समाप्त करने के लिए `detach: false` पास करें।