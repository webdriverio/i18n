---
id: configuration
title: कॉन्फ़िगरेशन
description: "WebdriverIO MCP सर्वर को कॉन्फ़िगर करें, जिसमें सेशन, ब्राउज़र, मोबाइल, क्लाउड प्रोवाइडर, एलिमेंट डिटेक्शन और Appium विकल्प शामिल हैं।"
---

यह पेज WebdriverIO MCP सर्वर के सभी कॉन्फ़िगरेशन विकल्पों का दस्तावेज़ीकरण करता है।

## MCP सर्वर कॉन्फ़िगरेशन {#mcp-server-configuration}

MCP सर्वर को कॉन्फ़िगरेशन फ़ाइलों या कमांड्स के माध्यम से कॉन्फ़िगर किया जाता है।

### बेसिक कॉन्फ़िगरेशन {#basic-configuration}

अपनी MCP कॉन्फ़िगरेशन फ़ाइल (जैसे `./.mcp.json`) को एडिट करें और निम्नलिखित जोड़ें:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## एनवायरनमेंट वेरिएबल्स {#environment-variables}

सर्वर इन वेरिएबल्स को उस एनवायरनमेंट से पढ़ता है जो इसे शुरू करता है।

| वेरिएबल                 | डिफ़ॉल्ट      | विवरण                                                                                                                                                                                                                                                                                        |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | unset         | स्टार्टअप से ही हर टूल को सूचीबद्ध करने के लिए `all` पर सेट करें। डिफ़ॉल्ट रूप से, जो टूल वर्तमान सेशन के प्लेटफ़ॉर्म पर लागू नहीं होते, और वैकल्पिक समूहों के टूल, तब तक छिपे रहते हैं जब तक कोई मेल खाता सेशन शुरू नहीं होता या क्लाइंट `enable_tools` को कॉल नहीं करता। उन क्लाइंट्स के लिए `all` का उपयोग करें जो टूल सूची में बदलावों को अनदेखा करते हैं। |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | `start_session` के लिए डिफ़ॉल्ट `networkLogs`: `none`, `failures`, या `all`। कॉल पर दिया गया `networkLogs` आर्गुमेंट इसे ओवरराइड करता है। अमान्य मान होने पर सर्वर स्टार्टअप विफल हो जाता है।                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | `query_docs` और `wdio://docs/*` रिसोर्सेज़ द्वारा उपयोग किए जाने वाले कैश्ड WebdriverIO डॉक्स कॉर्पस के लिए डायरेक्टरी।                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | लोकल Appium सर्वर का होस्टनेम, बिना स्कीम के।                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | लोकल Appium सर्वर का पोर्ट।                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | लोकल Appium सर्वर का बेस पाथ।                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | लोकल Appium सर्वर का प्रोटोकॉल।                                                                                                                                                                                                                                                         |

`start_session` पर `appiumConfig` उस सेशन के लिए `APPIUM_*` मानों को ओवरराइड करता है।

## सेशन विकल्प {#session-options}

सभी सेशन विकल्प `start_session` टूल को पास किए जाते हैं। ब्राउज़र और मोबाइल सेशन के लिए एक ही एकीकृत टूल है; `platform` पैरामीटर सेशन का प्रकार निर्धारित करता है।

### सामान्य विकल्प {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

ऑटोमेट किया जाने वाला प्लेटफ़ॉर्म। `"electron"` के लिए [Electron सेशन विकल्प](#electron-session-options) देखें।

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

सेशन कहाँ चलता है। रिमोट डिवाइसेज़ के लिए क्लाउड प्रोवाइडर का नाम उपयोग करें; प्रत्येक को अपने स्वयं के एनवायरनमेंट वेरिएबल्स की आवश्यकता होती है। किसी भी W3C WebDriver एंडपॉइंट के लिए `external` का उपयोग करें। विवरण के लिए [क्लाउड प्रोवाइडर्स](./cloud-providers) देखें।

</Option>
## ब्राउज़र सेशन विकल्प {#browser-session-options}

`platform: "browser"` सेशन के लिए विकल्प।

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

लॉन्च किया जाने वाला ब्राउज़र।

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

ब्राउज़र वर्ज़न। केवल क्लाउड प्रोवाइडर्स के लिए (डिफ़ॉल्ट: latest)।

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

क्लाउड प्रोवाइडर ब्राउज़र सेशन के लिए ऑपरेटिंग सिस्टम। मान प्रोवाइडर-नेटिव होते हैं और बिना बदलाव के पास किए जाते हैं; [ऑपरेटिंग सिस्टम मान](./cloud-providers#operating-system-values) देखें।

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

ब्राउज़र को हेडलेस मोड में चलाएँ (कोई दृश्य विंडो नहीं)। ब्राउज़र देखने के लिए `false` पर सेट करें।

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **रेंज:** `400` - `3840`

पिक्सेल में प्रारंभिक ब्राउज़र विंडो की चौड़ाई।

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **रेंज:** `400` - `2160`

पिक्सेल में प्रारंभिक ब्राउज़र विंडो की ऊँचाई।

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

ब्राउज़र शुरू होने के तुरंत बाद नेविगेट करने के लिए URL। `start_session` और उसके बाद अलग से `navigate` को कॉल करने की तुलना में अधिक कुशल।

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

नया Chrome लॉन्च करने के बजाय किसी मौजूदा Chrome इंस्टेंस से अटैच करें। CDP के माध्यम से कनेक्ट करने के लिए `launch_chrome` के बाद उपयोग करें।

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Chrome रिमोट डिबगिंग कनेक्शन कॉन्फ़िग। केवल तब लागू होता है जब `attach: true` हो।

</Option>
## मोबाइल सेशन विकल्प {#mobile-session-options}

`platform: "ios"` या `platform: "android"` सेशन के लिए विकल्प।

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

डिवाइस, सिम्युलेटर या एम्युलेटर का नाम।

**उदाहरण:**
-   iOS सिम्युलेटर: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android एम्युलेटर: `"Pixel 7"`, `"Nexus 5X"`
-   रियल डिवाइस: आपके सिस्टम में दिखाया गया डिवाइस का नाम

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

डिवाइस/सिम्युलेटर/एम्युलेटर का OS वर्ज़न (जैसे, iOS के लिए `"18.0"`, Android के लिए `"14"`)।

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

ऑटोमेशन ड्राइवर। iOS के लिए डिफ़ॉल्ट `XCUITest` और Android के लिए `UiAutomator2` है।

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

यूनिक डिवाइस आइडेंटिफ़ायर। रियल iOS डिवाइसेज़ के लिए आवश्यक (40-कैरेक्टर आइडेंटिफ़ायर)।

**UDID खोजना:**
-   **iOS:** डिवाइस कनेक्ट करें, Finder खोलें, डिवाइस पर क्लिक करें → Serial Number (UDID दिखाने के लिए क्लिक करें)
-   **Android:** टर्मिनल में `adb devices` चलाएँ

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

इंस्टॉल और लॉन्च की जाने वाली एप्लिकेशन फ़ाइल का पाथ।

**समर्थित फ़ॉर्मेट:**
-   iOS सिम्युलेटर: `.app` डायरेक्टरी
-   iOS रियल डिवाइस: `.ipa` फ़ाइल
-   Android: `.apk` फ़ाइल

या तो `appPath` प्रदान किया जाना चाहिए, या पहले से चल रहे ऐप से कनेक्ट करने के लिए `noReset: true`।

</Option>
### `app` {#app}

<Option type="string" required="No">

क्लाउड प्रोवाइडर ऐप URL (BrowserStack के लिए `bs://...`, Sauce Labs के लिए `storage:filename=`, TestMu के लिए `lt://...`, TestingBot app_url, Digital.ai के लिए `cloud:<name>`) या `customId`। क्लाउड मोबाइल सेशन के लिए `appPath` के बजाय उपयोग किया जाता है।

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

ऐप लॉन्च पर जिस एक्टिविटी की प्रतीक्षा करनी है। यदि निर्दिष्ट नहीं है, तो ऐप की main/launcher एक्टिविटी का उपयोग किया जाता है।

**उदाहरण:** `"com.example.app.MainActivity"`

</Option>
### सेशन स्टेट विकल्प {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

सेशन के बीच ऐप की स्टेट को सुरक्षित रखें। जब `true` हो:
-   ऐप डेटा सुरक्षित रहता है (लॉगिन स्टेट, प्रेफ़रेंसेज़, आदि)
-   सेशन बंद होने के बजाय **डिटैच** होगा (ऐप चलता रहता है)
-   पहले से चल रहे ऐप से कनेक्ट करने के लिए `appPath` के बिना उपयोग किया जा सकता है

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

सेशन से पहले ऐप को पूरी तरह रीसेट करें:
-   iOS: ऐप को अनइंस्टॉल और पुनः इंस्टॉल करता है
-   Android: ऐप डेटा और कैश साफ़ करता है

ऐप स्टेट को पूरी तरह सुरक्षित रखने के लिए `noReset: true` के साथ `fullReset: false` सेट करें।

</Option>
### सेशन टाइमआउट {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

सेशन समाप्त करने से पहले Appium नए कमांड के लिए कितनी देर (सेकंड में) प्रतीक्षा करेगा। लंबे डिबगिंग सेशन के लिए इसे बढ़ाएँ।

</Option>
### स्वचालित हैंडलिंग {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

इंस्टॉल/लॉन्च पर ऐप अनुमतियाँ स्वचालित रूप से प्रदान करें (कैमरा, माइक्रोफ़ोन, लोकेशन, आदि)।

:::note केवल Android
यह विकल्प मुख्य रूप से Android को प्रभावित करता है। सिस्टम प्रतिबंधों के कारण iOS अनुमतियों को अलग तरीके से हैंडल करना पड़ता है।
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

ऑटोमेशन के दौरान सिस्टम अलर्ट (डायलॉग) को स्वचालित रूप से स्वीकार करें ("Allow notifications?", आदि)।

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

सिस्टम अलर्ट को स्वीकार करने के बजाय खारिज करें। `true` होने पर `autoAcceptAlerts` पर प्राथमिकता लेता है।

</Option>
### Appium सर्वर कनेक्शन {#appium-server-connection}

`appiumConfig` का उपयोग करके प्रति-सेशन आधार पर Appium सर्वर कनेक्शन को ओवरराइड करें:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Appium सर्वर कनेक्शन। डिफ़ॉल्ट रूप से `APPIUM_*` एनवायरनमेंट वेरिएबल्स, या जब वे सेट नहीं हैं तो `{ host: "127.0.0.1", port: 4723, path: "/" }`।

</Option>
## Electron सेशन विकल्प {#electron-session-options}

`platform: "electron"` सेशन के लिए विकल्प। Electron केवल लोकली चलता है (`provider: "local"`), और सर्वर इसके लाइफ़साइकल को मैनेज करता है: Electron सेशन को अटैच नहीं किया जा सकता, और `close_session` उन्हें डिटैच नहीं कर सकता।

सेशन को ऐप की ओर `electronRootDir` से इंगित करें, या `capabilities` के साथ जिसमें `appBinaryPath` या `appEntryPoint` के साथ `wdio:electronServiceOptions` हो।

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Electron Builder या Forge कॉन्फ़िगरेशन खोजने के लिए उपयोग किया जाने वाला प्रोजेक्ट रूट। आवश्यक है, जब तक कि `capabilities` में `appBinaryPath` या `appEntryPoint` के साथ `wdio:electronServiceOptions` सेट न हो।

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

कोलन के बिना URI स्कीम (उदाहरण के लिए `myapp`) जिसका उपयोग `trigger_electron_deeplink` करता है। लोअरकेस में संग्रहीत।

</Option>
## क्लाउड प्रोवाइडर विकल्प {#cloud-provider-options}

### क्रेडेंशियल्स {#credentials}

प्रत्येक क्लाउड प्रोवाइडर को अपने स्वयं के एनवायरनमेंट वेरिएबल्स की आवश्यकता होती है:

| प्रोवाइडर    | यूज़रनेम वेरिएबल             | एक्सेस की वेरिएबल         |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (होस्ट) | `DIGITALAI_ACCESS_KEY`    |

MCP सर्वर शुरू करने से पहले इन्हें सेट करें।

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Sauce Labs डेटा सेंटर रीजन। अन्य प्रोवाइडर्स के लिए अनदेखा किया जाता है।

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

क्लाउड प्रोवाइडर सेशन के लिए लोकल टनल रूटिंग सक्षम करें (localhost, स्टेजिंग एनवायरनमेंट, आंतरिक सेवाओं तक पहुँचने के लिए)। केवल BrowserStack, Sauce Labs, TestMu और TestingBot टनल शुरू करते हैं; Digital.ai में टनल सपोर्ट नहीं है, इसलिए वहाँ इस फ़्लैग का कोई प्रभाव नहीं होता।

-   `true` — सेशन से पहले टनल को ऑटो-स्टार्ट करें और बंद होने पर इसे रोकें
-   `"external"` — टनल पहले से बाहरी रूप से चल रहा है; केवल प्रोवाइडर-उपयुक्त फ़्लैग सेट करता है

`true` का उपयोग करने से पहले, अपने OS और आर्किटेक्चर के लिए विशिष्ट सेटअप निर्देशों के लिए प्रोवाइडर का local-binary रिसोर्स (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary`, या `wdio://testingbot/local-binary`) पढ़ें।

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

टनल आइडेंटिफ़ायर नाम। `tunnel: "external"` होने पर चल रहे टनल से मेल खाने के लिए आवश्यक। `tunnel: true` होने पर, यदि प्रदान नहीं किया गया तो एक यूनिक नाम ऑटो-जनरेट किया जाता है।

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

प्रोवाइडर के डैशबोर्ड में दिखाई देने वाले क्लाउड प्रोवाइडर सेशन लेबल। BrowserStack, Sauce Labs, TestMu और TestingBot में समान रूप से काम करता है। Digital.ai अपने टेस्ट नाम के रूप में session लेबल, या जब वह सेट न हो तो project लेबल का उपयोग करता है; `build` नहीं भेजा जाता।

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

ट्रेस रिकॉर्डिंग सक्षम करें। जब सेशन बंद होता है, या बाद का कोई `start_session` इसे प्रतिस्थापित करता है, तो सर्वर वर्किंग डायरेक्टरी में `.trace/` में एक Playwright-संगत zip लिखता है, जिसका नाम `<timestamp>-<id8>.zip` होता है। `<timestamp>` ISO समय है जिसमें `:` और `.` को `-` से बदल दिया गया है, और `<id8>` सेशन ID के पहले आठ कैरेक्टर हैं। [ट्रेस देखना](#viewing-traces) देखें।

</Option>
## एलिमेंट डिटेक्शन विकल्प {#element-detection-options}

`get_elements` टूल के लिए विकल्प।

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

केवल वर्तमान व्यूपोर्ट में दिखाई देने वाले एलिमेंट्स लौटाएँ। लंबे पेजों पर परिणाम कम करने के लिए `true` पर सेट करें।

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

परिणामों में कंटेनर/लेआउट एलिमेंट्स शामिल करें:

**Android कंटेनर:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**iOS कंटेनर:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

रिस्पॉन्स में एलिमेंट बाउंडिंग बॉक्स कोऑर्डिनेट्स (x, y, width, height) शामिल करें।

</Option>
### पेजिनेशन {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

लौटाए जाने वाले एलिमेंट्स की अधिकतम संख्या।

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

परिणाम लौटाने से पहले छोड़े जाने वाले एलिमेंट्स की संख्या।

**उदाहरण:** एलिमेंट्स 21–40 प्राप्त करें:
```text
Get elements with limit 20 and offset 20
```

</Option>
## एक्सेसिबिलिटी ट्री विकल्प {#accessibility-tree-options}

`get_accessibility_tree` टूल के लिए विकल्प, जो केवल Electron सेशन के लिए सूचीबद्ध है। ब्राउज़र `snapshot` का उपयोग करते हैं।

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

लौटाए जाने वाले नोड्स की अधिकतम संख्या।

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

पेजिनेशन के लिए छोड़े जाने वाले नोड्स की संख्या।

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

विशिष्ट एक्सेसिबिलिटी रोल्स तक फ़िल्टर करें।

**सामान्य रोल्स:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**उदाहरण:** केवल बटन और लिंक प्राप्त करें:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## स्क्रीनशॉट {#screenshot}

`get_screenshot` टूल कोई पैरामीटर नहीं लेता। स्क्रीनशॉट स्वचालित रूप से प्रोसेस किए जाते हैं:

| ऑप्टिमाइज़ेशन   | मान      | विवरण                                                    |
| --------------- | -------- | -------------------------------------------------------- |
| अधिकतम आयाम     | 2000px   | 2000px से बड़ी इमेजेज़ को छोटा किया जाता है                 |
| अधिकतम फ़ाइल साइज़ | 1MB      | इमेजेज़ को 1MB से कम रखने के लिए कंप्रेस किया जाता है          |
| फ़ॉर्मेट          | PNG/JPEG | अधिकतम कंप्रेशन के साथ PNG; साइज़ के लिए आवश्यक होने पर JPEG |

## ट्रेस देखना {#viewing-traces}

`wdio-show-trace`, `@wdio/mcp` पैकेज का एक bin है। यह एक ट्रेस zip को लोकल पोर्ट पर सर्व करता है और इसे [player.vibium.dev](https://player.vibium.dev) पर ट्रेस व्यूअर में खोलता है।

```sh
# ./.trace में सबसे नई zip
npx -p @wdio/mcp wdio-show-trace

# एक विशिष्ट zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

पाथ के बिना, यह संशोधन समय के अनुसार `./.trace` में सबसे नई `.zip` खोलता है। सर्वर रोकने के लिए Ctrl+C दबाएँ।

## सेशन व्यवहार {#session-behavior}

### सेशन प्रकार {#session-types}

| प्रकार      | विवरण                | ऑटो-डिटैच                                 |
| ---------- | -------------------- | ---------------------------------------- |
| `browser`  | ब्राउज़र सेशन         | नहीं                                      |
| `electron` | Electron ऐप सेशन     | नहीं                                      |
| `ios`      | iOS ऐप सेशन          | हाँ (यदि `noReset: true` या कोई `appPath` नहीं) |
| `android`  | Android ऐप सेशन      | हाँ (यदि `noReset: true` या कोई `appPath` नहीं) |

### नामित सेशन {#named-sessions}

सर्वर एक साथ कई सेशन चला सकता है। हर सेशन की एक सेशन ID होती है, और इसका एक नाम भी हो सकता है।

-   `start_session` या `attach_session` में सेशन को एक `name` दें। नाम लाइव सेशन के बीच यूनिक होने चाहिए।
-   `onExisting: "close"` (डिफ़ॉल्ट) सक्रिय सेशन को प्रतिस्थापित करता है। `onExisting: "keep"` मौजूदा सेशन को चलता रहने देता है। जब पहले से कोई डिफ़ॉल्ट सेशन मौजूद हो तो रखा गया सेशन डिफ़ॉल्ट नहीं बनता, इसलिए इसे नाम से टारगेट करें।
-   किसी सेशन को टारगेट करने के लिए किसी भी टूल को `session` (एक नाम या सेशन ID) पास करें। इसके बिना, टूल डिफ़ॉल्ट सेशन पर कार्य करता है।
-   टारगेट किए गए कॉल के परिणाम, या जब एक से अधिक सेशन लाइव हों तब किसी भी कॉल के परिणाम, `[session: <name> (<id8>)]` से शुरू होते हैं। बिना नाम वाले सेशन `[session: <id8>]` दिखाते हैं।
-   जो टूल किसी सेशन के प्लेटफ़ॉर्म पर लागू नहीं होता, वह उस सेशन के लिए एक एरर लौटाता है।
-   नाम केवल तब तक रहते हैं जब तक सर्वर प्रोसेस चलता है।

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### डिटैच बनाम क्लोज़ {#detach-vs-close}

| एक्शन       | `detach: false` (क्लोज़)           | `detach: true` (डिटैच)                          |
| ---------- | ---------------------------------- | ----------------------------------------------- |
| ब्राउज़र     | ब्राउज़र को पूरी तरह बंद करता है       | ब्राउज़र चलता रहता है, WebDriver डिस्कनेक्ट करता है |
| मोबाइल ऐप   | ऐप को समाप्त करता है                  | ऐप को वर्तमान स्टेट में चलता रखता है              |
| उपयोग का मामला | अगले सेशन के लिए साफ़ शुरुआत          | स्टेट सुरक्षित रखें, मैन्युअल निरीक्षण              |

## परफ़ॉर्मेंस संबंधी विचार {#performance-considerations}

### ब्राउज़र ऑटोमेशन {#browser-automation}

-   **हेडलेस मोड** तेज़ है लेकिन विज़ुअल एलिमेंट्स रेंडर नहीं करता
-   **छोटे विंडो साइज़** स्क्रीनशॉट कैप्चर समय कम करते हैं
-   **एलिमेंट डिटेक्शन** एक ही स्क्रिप्ट एक्ज़ीक्यूशन के साथ ऑप्टिमाइज़ किया गया है
-   **स्क्रीनशॉट ऑप्टिमाइज़ेशन** कुशल प्रोसेसिंग के लिए इमेजेज़ को 1MB से कम रखता है

### मोबाइल ऑटोमेशन {#mobile-automation}

-   **XML पेज सोर्स पार्सिंग** केवल 2 HTTP कॉल का उपयोग करती है (पारंपरिक एलिमेंट क्वेरीज़ के लिए 600+ की तुलना में)
-   **Accessibility ID सेलेक्टर्स** सबसे तेज़ और सबसे विश्वसनीय हैं
-   **XPath सेलेक्टर्स** सबसे धीमे हैं; केवल अंतिम उपाय के रूप में उपयोग करें
-   **पेजिनेशन** (`limit` और `offset`) कई एलिमेंट्स वाली स्क्रीन के लिए टोकन उपयोग कम करता है

### टोकन उपयोग टिप्स {#token-usage-tips}

| सेटिंग                      | प्रभाव                                                    |
| -------------------------- | --------------------------------------------------------- |
| `inViewportOnly: true`     | ऑफ़-स्क्रीन एलिमेंट्स को फ़िल्टर करता है, रिस्पॉन्स साइज़ कम करता है |
| `includeContainers: false` | लेआउट एलिमेंट्स को बाहर रखता है (ViewGroup, आदि)              |
| `includeBounds: false`     | x/y/width/height डेटा को छोड़ देता है                         |
| पेजिनेशन के साथ `limit`      | सभी को एक साथ के बजाय बैचों में एलिमेंट्स प्रोसेस करें             |

## Appium सर्वर सेटअप {#appium-server-setup}

मोबाइल ऑटोमेशन का उपयोग करने से पहले, सुनिश्चित करें कि Appium ठीक से कॉन्फ़िगर है।

### बेसिक सेटअप {#basic-setup}

```sh
# Appium को ग्लोबली इंस्टॉल करें
npm install -g appium

# ड्राइवर्स इंस्टॉल करें
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# सर्वर शुरू करें
appium
```

### कस्टम सर्वर कॉन्फ़िगरेशन {#custom-server-configuration}

```sh
# कस्टम होस्ट और पोर्ट के साथ शुरू करें
appium --address 0.0.0.0 --port 4724

# लॉगिंग के साथ शुरू करें
appium --log-level debug

# विशिष्ट बेस पाथ के साथ शुरू करें
appium --base-path /wd/hub
```

### इंस्टॉलेशन सत्यापित करें {#verify-installation}

```sh
# इंस्टॉल किए गए ड्राइवर्स जाँचें
appium driver list --installed

# Appium वर्ज़न जाँचें
appium --version

# कनेक्शन टेस्ट करें
curl http://localhost:4723/status
```

## कॉन्फ़िगरेशन समस्या निवारण {#troubleshooting-configuration}

### MCP सर्वर शुरू नहीं हो रहा {#mcp-server-not-starting}

1. सत्यापित करें कि npm/npx इंस्टॉल है: `npm --version`
2. मैन्युअल रूप से चलाने का प्रयास करें: `npx @wdio/mcp`
3. एरर के लिए अपने हार्नेस के लॉग्स जाँचें

### Appium कनेक्शन समस्याएँ {#appium-connection-issues}

1. सत्यापित करें कि Appium चल रहा है: `curl http://localhost:4723/status`
2. जाँचें कि `start_session` में `appiumConfig` Appium सर्वर सेटिंग्स से मेल खाता है
3. सुनिश्चित करें कि फ़ायरवॉल Appium पोर्ट पर कनेक्शन की अनुमति देता है

### सेशन शुरू नहीं होगा {#session-wont-start}

1. **ब्राउज़र:** सुनिश्चित करें कि टारगेट ब्राउज़र इंस्टॉल है
2. **iOS:** सत्यापित करें कि Xcode और सिम्युलेटर उपलब्ध हैं
3. **Android:** `ANDROID_HOME` जाँचें और सुनिश्चित करें कि एम्युलेटर चल रहा है
4. विस्तृत एरर संदेशों के लिए Appium सर्वर लॉग्स की समीक्षा करें

### सेशन टाइमआउट {#session-timeouts}

यदि डिबगिंग के दौरान सेशन टाइमआउट हो रहे हैं:
1. सेशन शुरू करते समय `newCommandTimeout` बढ़ाएँ
2. सेशन के बीच स्टेट सुरक्षित रखने के लिए `noReset: true` का उपयोग करें
3. ऐप को चलता रखने के लिए बंद करते समय `detach: true` का उपयोग करें