---
id: mcp
title: MCP (मॉडल कॉन्टेक्स्ट प्रोटोकॉल)
description: "WebdriverIO MCP सर्वर के माध्यम से AI सहायकों को ब्राउज़र और मोबाइल ऐप्स को ऑटोमेट करने दें, जिसमें इंस्टॉलेशन, Claude के साथ उपयोग और उपलब्ध टूल्स शामिल हैं।"
---

## यह क्या कर सकता है? {#what-can-it-do}

WebdriverIO MCP एक **Model Context Protocol (MCP) सर्वर** है जो AI सहायकों को वेब ब्राउज़र और मोबाइल एप्लिकेशन को ऑटोमेट करने और उनके साथ इंटरैक्ट करने में सक्षम बनाता है।

### WebdriverIO MCP क्यों? {#why-webdriverio-mcp}

-   **मोबाइल-फर्स्ट**: केवल-ब्राउज़र वाले MCP सर्वरों के विपरीत, WebdriverIO MCP, Appium के माध्यम से iOS और Android नेटिव ऐप ऑटोमेशन का समर्थन करता है
-   **क्रॉस-प्लेटफ़ॉर्म सेलेक्टर्स**: स्मार्ट एलिमेंट डिटेक्शन स्वचालित रूप से कई लोकेटर रणनीतियाँ (accessibility ID, XPath, UiAutomator, iOS predicates) उत्पन्न करता है
-   **WebdriverIO इकोसिस्टम**: सर्विसेज़ और रिपोर्टर्स के समृद्ध इकोसिस्टम वाले आज़माए-परखे WebdriverIO फ्रेमवर्क पर निर्मित

यह निम्नलिखित के लिए एक एकीकृत इंटरफ़ेस प्रदान करता है:

-   🖥️ **डेस्कटॉप ब्राउज़र** (Chrome, Firefox, Edge, Safari, headed या headless)
-   **Electron ऐप्स** (रेंडरर ऑटोमेशन, मेन-प्रोसेस स्क्रिप्ट्स और डीपलिंक्स)
-   📱 **नेटिव मोबाइल ऐप्स** (Appium के माध्यम से iOS सिमुलेटर / Android एमुलेटर / वास्तविक डिवाइस)
-   📳 **हाइब्रिड मोबाइल ऐप्स** (Appium के माध्यम से नेटिव + WebView कॉन्टेक्स्ट स्विचिंग)
-   ☁️ **क्लाउड डिवाइस** (BrowserStack, Sauce Labs, TestMu, TestingBot और Digital.ai के वास्तविक डिवाइस और ब्राउज़र क्लाउड)

[`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp) पैकेज के माध्यम से।

यह AI सहायकों को निम्नलिखित करने की अनुमति देता है:

-   कॉन्फ़िगर करने योग्य आयामों, headless मोड और वैकल्पिक प्रारंभिक नेविगेशन के साथ **ब्राउज़र लॉन्च और नियंत्रित करना**
-   **वेबसाइटों पर नेविगेट करना** और एलिमेंट्स के साथ इंटरैक्ट करना (क्लिक, टाइप, स्क्रॉल)
-   पेजिनेशन समर्थन के साथ accessibility tree और दृश्यमान एलिमेंट्स डिटेक्शन के माध्यम से **पेज सामग्री का विश्लेषण करना**
-   स्वचालित रूप से अनुकूलित (आकार बदले गए, अधिकतम 1MB तक संपीड़ित) **स्क्रीनशॉट लेना**
-   सेशन हैंडलिंग के लिए **कुकीज़ प्रबंधित करना**
-   जेस्चर (टैप, स्वाइप, ड्रैग एंड ड्रॉप) सहित **मोबाइल डिवाइस नियंत्रित करना**
-   हाइब्रिड ऐप्स में नेटिव और वेबव्यू के बीच **कॉन्टेक्स्ट स्विच करना**
-   **स्क्रिप्ट्स निष्पादित करना** - ब्राउज़र में JavaScript, डिवाइस पर Appium मोबाइल कमांड्स
-   रोटेशन, कीबोर्ड, जियोलोकेशन जैसी **डिवाइस सुविधाओं को संभालना**
-   और भी बहुत कुछ, [Tools](./mcp/tools) और [Configuration](./mcp/configuration) विकल्प देखें

:::info

मोबाइल ऐप्स के लिए नोट
मोबाइल ऑटोमेशन के लिए उपयुक्त ड्राइवर्स इंस्टॉल किए हुए एक चालू Appium सर्वर की आवश्यकता होती है। सेटअप निर्देशों के लिए [पूर्वापेक्षाएँ](#prerequisites) देखें।

:::

## इंस्टॉलेशन {#installation}

`@wdio/mcp` का उपयोग करने का सबसे आसान तरीका बिना किसी लोकल इंस्टॉलेशन के npx के माध्यम से है:

```sh
npx @wdio/mcp
```

या इसे ग्लोबली इंस्टॉल करें:

```sh
npm install -g @wdio/mcp
```

## Claude के साथ उपयोग {#usage-with-claude}

Claude के साथ WebdriverIO MCP का उपयोग करने के लिए, कॉन्फ़िगरेशन फ़ाइल को संशोधित करें:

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

कॉन्फ़िगरेशन जोड़ने के बाद, अपने हार्नेस को पुनः आरंभ करें। WebdriverIO MCP टूल्स ब्राउज़र और मोबाइल ऑटोमेशन कार्यों के लिए उपलब्ध होंगे।

### Claude Code के साथ उपयोग {#usage-with-claude-code}

Claude Code स्वचालित रूप से MCP सर्वरों का पता लगाता है। आप इसे अपने प्रोजेक्ट की `.claude/settings.json` या `.mcp.json` में कॉन्फ़िगर कर सकते हैं।

या इसे निम्न कमांड चलाकर ग्लोबली .claude.json में जोड़ें:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Claude Code के अंदर `/mcp` कमांड चलाकर इसे सत्यापित करें।

## त्वरित प्रारंभ उदाहरण {#quick-start-examples}

### ब्राउज़र ऑटोमेशन {#browser-automation}

Claude से ब्राउज़र कार्यों को ऑटोमेट करने के लिए कहें:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### मोबाइल ऐप ऑटोमेशन {#mobile-app-automation}

Claude से मोबाइल ऐप्स को ऑटोमेट करने के लिए कहें:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## क्षमताएँ {#capabilities}

### ब्राउज़र ऑटोमेशन {#browser-automation-1}

| सुविधा | विवरण |
|---------|-------------|
| **सेशन प्रबंधन** | कस्टम आयामों के साथ headed/headless मोड में Chrome, Firefox, Edge या Safari लॉन्च करें; CDP के माध्यम से किसी मौजूदा Chrome इंस्टेंस से अटैच करें |
| **नेविगेशन** | URLs पर नेविगेट करें; कई टैब प्रबंधित करें |
| **एलिमेंट इंटरैक्शन** | एलिमेंट्स पर क्लिक करें, टेक्स्ट टाइप करें, विभिन्न सेलेक्टर्स द्वारा एलिमेंट्स खोजें |
| **पेज विश्लेषण** | इंटरैक्टेबल एलिमेंट्स (पेजिनेशन के साथ), accessibility tree (रोल फ़िल्टरिंग के साथ) प्राप्त करें |
| **स्क्रीनशॉट** | स्क्रीनशॉट कैप्चर करें (अधिकतम 1MB तक स्वतः-अनुकूलित) |
| **स्क्रॉलिंग** | कॉन्फ़िगर करने योग्य पिक्सेल मात्रा से ऊपर/नीचे स्क्रॉल करें |
| **कुकी प्रबंधन** | कुकीज़ प्राप्त करें, सेट करें और हटाएँ |
| **डिवाइस एमुलेशन** | ब्राउज़र में मोबाइल/टैबलेट व्यूपोर्ट एमुलेट करें (BiDi आवश्यक) |
| **स्क्रिप्ट निष्पादन** | ब्राउज़र कॉन्टेक्स्ट में कस्टम JavaScript निष्पादित करें |

### Electron ऑटोमेशन {#electron-automation}

| सुविधा | विवरण |
|---------|-------------|
| **सेशन प्रबंधन** | `platform: "electron"` के साथ एक Electron ऐप शुरू करें; डीपलिंक स्कीम और प्रोजेक्ट रूट शुरुआत में सेट किए जाते हैं |
| **रेंडरर ऑटोमेशन** | ऐप के रेंडरर UI को ऑटोमेट करें |
| **मेन-प्रोसेस स्क्रिप्ट्स** | मेन प्रोसेस में Electron APIs तक पहुँच के साथ JavaScript चलाएँ |
| **डीपलिंक्स** | चल रहे ऐप के माध्यम से डीपलिंक्स ट्रिगर करें |
| **मॉकिंग** | Electron API फ़ंक्शंस को मॉक करें (`mocks` समूह के लिए `enable_tools` आवश्यक) |

### मोबाइल ऐप ऑटोमेशन (iOS/Android) {#mobile-app-automation-iosandroid}

| सुविधा | विवरण |
|---------|-------------|
| **सेशन प्रबंधन** | सिमुलेटर, एमुलेटर या वास्तविक डिवाइस पर ऐप्स लॉन्च करें |
| **टच जेस्चर** | टैप (एलिमेंट या निर्देशांक), स्वाइप, ड्रैग एंड ड्रॉप |
| **एलिमेंट डिटेक्शन** | कई लोकेटर रणनीतियों और पेजिनेशन के साथ स्मार्ट एलिमेंट डिटेक्शन |
| **ऐप लाइफ़साइकिल** | ऐप स्टेट प्राप्त करें (foreground, background, not running, not installed) |
| **कॉन्टेक्स्ट स्विचिंग** | हाइब्रिड ऐप्स में नेटिव और वेबव्यू कॉन्टेक्स्ट के बीच स्विच करें |
| **डिवाइस नियंत्रण** | डिवाइस रोटेट करें, कीबोर्ड नियंत्रण, GPS ओवरराइड |
| **अनुमतियाँ** | स्वचालित अनुमति और अलर्ट हैंडलिंग |
| **स्क्रिप्ट निष्पादन** | Appium मोबाइल कमांड्स निष्पादित करें (pressKey, deepLink, shell, आदि) |

### क्लाउड प्रदाता {#cloud-providers}

| सुविधा | विवरण |
|---------|-------------|
| **ब्राउज़र सेशन** | BrowserStack, Sauce Labs, TestMu, TestingBot या Digital.ai (Windows, macOS, Linux) पर ब्राउज़र सेशन चलाएँ |
| **मोबाइल सेशन** | BrowserStack, Sauce Labs, TestMu, TestingBot या Digital.ai के माध्यम से वास्तविक डिवाइस पर ऐप सेशन चलाएँ |
| **ऐप प्रबंधन** | `.apk`/`.ipa` फ़ाइलें अपलोड करें; सभी पाँच प्रदाताओं में पहले अपलोड किए गए ऐप्स की सूची देखें |
| **लोकल टनल** | localhost तक पहुँचने के लिए प्रदाता-विशिष्ट टनल बाइनरीज़ को स्वतः प्रबंधित करें |
| **रिपोर्टिंग** | सेशन को project/build/session लेबल के साथ टैग करें (सभी प्रदाताओं में समान रूप से काम करता है) |

## पूर्वापेक्षाएँ {#prerequisites}

### ब्राउज़र ऑटोमेशन {#browser-automation-2}

-   **Chrome, Firefox, Edge या Safari** इंस्टॉल होना चाहिए
-   WebdriverIO स्वचालित ड्राइवर प्रबंधन संभालता है

### मोबाइल ऑटोमेशन {#mobile-automation}

#### iOS {#ios}

1. Mac App Store से **Xcode इंस्टॉल करें**
2. **Xcode Command Line Tools इंस्टॉल करें**:
   ```sh
   xcode-select --install
   ```
3. **Appium इंस्टॉल करें**:
   ```sh
   npm install -g appium
   ```
4. **XCUITest ड्राइवर इंस्टॉल करें**:
   ```sh
   appium driver install xcuitest
   ```
5. **Appium सर्वर शुरू करें**:
   ```sh
   appium
   ```
6. **सिमुलेटर के लिए**: सिमुलेटर बनाने/प्रबंधित करने के लिए Xcode → Window → Devices and Simulators खोलें
7. **वास्तविक डिवाइस के लिए**: आपको डिवाइस UDID (40-अक्षरों वाला अद्वितीय पहचानकर्ता) की आवश्यकता होगी

#### Android {#android}

1. **Android Studio इंस्टॉल करें** और Android SDK सेट अप करें
2. **एनवायरनमेंट वेरिएबल्स सेट करें**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Appium इंस्टॉल करें**:
   ```sh
   npm install -g appium
   ```
4. **UiAutomator2 ड्राइवर इंस्टॉल करें**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Appium सर्वर शुरू करें**:
   ```sh
   appium
   ```
6. Android Studio → Virtual Device Manager के माध्यम से **एक एमुलेटर बनाएँ**
7. टेस्ट चलाने से पहले **एमुलेटर शुरू करें**

## आर्किटेक्चर {#architecture}

### यह कैसे काम करता है {#how-it-works}

WebdriverIO MCP, AI सहायकों और ब्राउज़र/मोबाइल ऑटोमेशन के बीच एक पुल के रूप में कार्य करता है:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### सेशन प्रबंधन {#session-management}

-   **नामित मल्टी-सेशन**: `start_session` या `attach_session` में किसी सेशन को `name` दें, और जब इसे `onExisting: "keep"` के साथ शुरू किया जाता है तो यह अन्य सेशनों के साथ-साथ चलता है। `keep` के बिना, एक नया सेशन सक्रिय सेशन को प्रतिस्थापित कर देता है
-   **लक्ष्यीकरण**: सेशनलेस टूल्स (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`) को छोड़कर प्रत्येक टूल सेशन नाम या ID के साथ एक `session` आर्गुमेंट लेता है। इसके बिना, टूल डिफ़ॉल्ट सेशन का उपयोग करता है। जब कोई लक्ष्य पास किया जाता है या एक से अधिक सेशन सक्रिय होते हैं, तो परिणामों के आगे `[session: name (id8)]` उपसर्ग लगाया जाता है
-   **सेशन स्टेट** टूल कॉल्स के बीच ग्लोबली बनाए रखी जाती है
-   **ऑटो-डिटैच**: संरक्षित स्टेट (`noReset: true`) वाले सेशन बंद होने पर स्वचालित रूप से डिटैच हो जाते हैं

### एलिमेंट डिटेक्शन {#element-detection}

#### ब्राउज़र (वेब) {#browser-web}

-   सभी दृश्यमान, इंटरैक्टेबल एलिमेंट्स खोजने के लिए एक अनुकूलित ब्राउज़र स्क्रिप्ट का उपयोग करता है
-   CSS सेलेक्टर्स, IDs, classes और ARIA जानकारी के साथ एलिमेंट्स लौटाता है
-   व्यूपोर्ट फ़िल्टरिंग और पेजिनेशन का समर्थन करता है

#### मोबाइल (नेटिव ऐप्स) {#mobile-native-apps}

-   कुशल XML पेज सोर्स पार्सिंग का उपयोग करता है (पारंपरिक क्वेरीज़ के 600+ की तुलना में 2 HTTP कॉल्स)
-   Android और iOS के लिए प्लेटफ़ॉर्म-विशिष्ट एलिमेंट वर्गीकरण
-   प्रति एलिमेंट कई लोकेटर रणनीतियाँ उत्पन्न करता है:
    -   Accessibility ID (क्रॉस-प्लेटफ़ॉर्म, सबसे स्थिर)
    -   Resource ID / Name एट्रिब्यूट
    -   Text / Label मिलान
    -   XPath (पूर्ण और सरलीकृत)
    -   UiAutomator (Android) / Predicates (iOS)

## सेलेक्टर सिंटैक्स {#selector-syntax}

MCP सर्वर कई सेलेक्टर रणनीतियों का समर्थन करता है। विस्तृत दस्तावेज़ीकरण के लिए [Selectors](./mcp/selectors) देखें।

### वेब (CSS/XPath) {#web-cssxpath}

```
# CSS सेलेक्टर्स
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# टेक्स्ट सेलेक्टर्स (WebdriverIO विशिष्ट)
button=Exact Button Text
a*=Partial Link Text
```

### मोबाइल (क्रॉस-प्लेटफ़ॉर्म) {#mobile-cross-platform}

```
# Accessibility ID (अनुशंसित - iOS और Android दोनों पर काम करता है)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (दोनों प्लेटफ़ॉर्म पर काम करता है)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## उपलब्ध टूल्स {#available-tools}

MCP सर्वर ब्राउज़र, Electron और मोबाइल ऑटोमेशन के लिए 42 टूल्स प्रदान करता है। पूर्ण संदर्भ के लिए [Tools](./mcp/tools) देखें, जिसमें यह भी शामिल है कि कौन-से टूल्स तब तक छिपे रहते हैं जब तक किसी समूह को `enable_tools` के साथ सक्षम नहीं किया जाता (देखें [Tool visibility](./mcp/tools#tool-visibility))।

### अनुशंसित वर्कफ़्लो {#recommended-workflow}

1. पेज पढ़ने के लिए एक `snapshot` लें। इसके refs, जैसे `e12`, वही हैं जिन्हें अन्य टूल्स सेलेक्टर्स के रूप में स्वीकार करते हैं।
2. `click_element`, `set_value` या `select_option` के साथ उन refs पर कार्रवाई करें।
3. लगातार कई चरणों के लिए, जैसे कोई फ़ॉर्म भरना और फिर उसे सबमिट करना, प्रति चरण एक कॉल के बजाय एक `perform_actions` कॉल भेजें।

नवीनतम परिणाम के refs तब तक मान्य रहते हैं जब तक पेज नहीं बदलता। उसके बाद, एक नया snapshot लें।

| टूल | प्लेटफ़ॉर्म | विवरण |
|------|----------|-------------|
| `start_session` | all | एक ब्राउज़र, Electron या मोबाइल सेशन शुरू करें (लोकल या क्लाउड प्रदाता) |
| `attach_session` | all | ID या नाम द्वारा किसी मौजूदा WebDriver या Appium सेशन से अटैच करें (`attach` समूह) |
| `close_session` | all | किसी सेशन को बंद करें या उससे डिटैच करें |
| `launch_chrome` | browser | CDP अटैच के लिए रिमोट डिबगिंग के साथ Chrome खोलें (`attach` समूह) |
| `navigate` | browser | वर्तमान टैब में एक URL लोड करें |
| `get_tabs` | browser | सभी खुले टैब की सूची बनाएँ |
| `switch_tab` | browser | हैंडल या इंडेक्स द्वारा किसी टैब पर फ़ोकस करें |
| `switch_frame` | browser | सेलेक्टर द्वारा किसी iframe में, या वापस टॉप-लेवल पर स्विच करें |
| `scroll` | browser | पेज को ऊपर या नीचे स्क्रॉल करें |
| `click_element` | all | किसी एलिमेंट पर क्लिक करें (ref या सेलेक्टर) |
| `set_value` | all | किसी इनपुट का टेक्स्ट बदलें (ref या सेलेक्टर) |
| `select_option` | browser | किसी `<select>` विकल्प को उसके टेक्स्ट द्वारा चुनें |
| `press_key` | browser | फ़ोकस किए गए एलिमेंट में कोई कुंजी या संयोजन दबाएँ |
| `perform_actions` | all | एक कॉल में कई click, fill, select, check, uncheck या press चरण चलाएँ |
| `snapshot` | all | पेज या ऐप स्क्रीन के लिए refs के साथ accessibility tree |
| `get_elements` | ios, android, electron | इंटरैक्टेबल एलिमेंट्स प्राप्त करें (फ़िल्टरिंग + पेजिनेशन के साथ) (`elements` समूह) |
| `get_accessibility_tree` | electron | accessibility tree प्राप्त करें (रोल फ़िल्टरिंग के साथ) |
| `get_screenshot` | all | स्क्रीनशॉट कैप्चर करें (स्वतः-अनुकूलित) |
| `get_cookies` | browser | सभी कुकीज़ या कोई विशिष्ट कुकी प्राप्त करें (`cookies` समूह) |
| `set_cookie` | browser | एक ब्राउज़र कुकी सेट करें (`cookies` समूह) |
| `delete_cookies` | browser | सभी या एक कुकी हटाएँ (`cookies` समूह) |
| `emulate_device` | browser | मोबाइल/टैबलेट डिवाइस व्यूपोर्ट एमुलेट करें (`device` समूह) |
| `set_geolocation` | all | डिवाइस GPS निर्देशांक ओवरराइड करें (`device` समूह) |
| `execute_script` | all | JavaScript (ब्राउज़र) या Appium कमांड्स (मोबाइल) चलाएँ |
| `execute_electron_script` | electron | Electron मेन प्रोसेस में JavaScript चलाएँ |
| `trigger_electron_deeplink` | electron | चल रहे Electron ऐप के माध्यम से एक डीपलिंक ट्रिगर करें |
| `mock` | all | ब्राउज़र रिक्वेस्ट्स या Electron APIs को मॉक करें (`mocks` समूह) |
| `get_mock_calls` | all | किसी मॉक की रिकॉर्ड की गई कॉल्स पढ़ें (`mocks` समूह) |
| `manage_mock` | all | किसी मॉक को clear, reset या restore करें (`mocks` समूह) |
| `open_web_extension` | browser | एक वेब एक्सटेंशन इंस्टॉल करें और उसका कोई पेज खोलें (`extensions` समूह) |
| `query_docs` | all | कीवर्ड द्वारा WebdriverIO दस्तावेज़ीकरण खोजें |
| `tap_element` | mobile | किसी एलिमेंट या स्क्रीन निर्देशांक पर टैप करें |
| `swipe` | mobile | किसी दिशा में स्वाइप जेस्चर |
| `drag_and_drop` | mobile | एलिमेंट्स या निर्देशांकों के बीच ड्रैग करें |
| `get_contexts` | mobile | उपलब्ध नेटिव/वेबव्यू कॉन्टेक्स्ट की सूची बनाएँ |
| `switch_context` | mobile | नेटिव और वेबव्यू कॉन्टेक्स्ट के बीच स्विच करें |
| `rotate_device` | mobile | पोर्ट्रेट या लैंडस्केप में रोटेट करें |
| `hide_keyboard` | mobile | सॉफ़्टवेयर कीबोर्ड बंद करें |
| `get_app_state` | mobile | ऐप लाइफ़साइकिल स्टेट प्राप्त करें |
| `list_apps` | cloud | अपलोड किए गए ऐप्स की सूची बनाएँ (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (`cloud-apps` समूह) |
| `upload_app` | cloud | किसी क्लाउड प्रदाता पर `.apk`/`.ipa` अपलोड करें (`cloud-apps` समूह) |
| `enable_tools` | all | एक या अधिक समूहों के छिपे हुए टूल्स दिखाएँ |

## MCP रिसोर्सेज़ {#mcp-resources}

टूल्स के अलावा, सर्वर लाइव सेशन स्टेट को MCP रिसोर्सेज़ के रूप में उपलब्ध कराता है। पूर्ण संदर्भ के लिए [Resources](./mcp/resources) देखें।

| रिसोर्स URI | विवरण |
|-------------|-------------|
| `wdio://sessions` | सभी सेशनों का इंडेक्स |
| `wdio://session/current/elements` | इंटरैक्टेबल एलिमेंट्स (स्क्रीनशॉट की तुलना में इसे प्राथमिकता दें) |
| `wdio://session/current/screenshot` | base64 के रूप में स्क्रीनशॉट |
| `wdio://session/current/accessibility` | Accessibility tree |
| `wdio://session/current/cookies` | ब्राउज़र कुकीज़ |
| `wdio://session/current/tabs` | खुले ब्राउज़र टैब |
| `wdio://session/current/contexts` | उपलब्ध मोबाइल कॉन्टेक्स्ट |
| `wdio://session/current/context` | सक्रिय मोबाइल कॉन्टेक्स्ट |
| `wdio://session/current/app-state/{bundleId}` | मोबाइल ऐप लाइफ़साइकिल स्टेट |
| `wdio://session/current/geolocation` | वर्तमान GPS ओवरराइड |
| `wdio://session/current/logs` | सेशन लॉग्स (ब्राउज़र कंसोल, logcat, crashlog) |
| `wdio://session/current/capabilities` | रॉ WebDriver capabilities |
| `wdio://session/current/code` | उत्पन्न WebdriverIO JS |
| `wdio://session/current/steps` | सेशन स्टेप लॉग |
| `wdio://session/{sessionId}/code` | पिछले सेशन के लिए उत्पन्न JS |
| `wdio://session/{sessionId}/steps` | पिछले सेशन के स्टेप्स |
| `wdio://browserstack/local-binary` | BrowserStack Local सेटअप निर्देश |
| `wdio://saucelabs/local-binary` | Sauce Connect Proxy सेटअप निर्देश |
| `wdio://testmu/local-binary` | TestMu Tunnel सेटअप निर्देश |
| `wdio://testingbot/local-binary` | TestingBot Tunnel सेटअप निर्देश |

## स्वचालित हैंडलिंग {#automatic-handling}

### अनुमतियाँ {#permissions}

डिफ़ॉल्ट रूप से, MCP सर्वर स्वचालित रूप से ऐप अनुमतियाँ प्रदान करता है (`autoGrantPermissions: true`), जिससे ऑटोमेशन के दौरान अनुमति डायलॉग को मैन्युअल रूप से संभालने की आवश्यकता समाप्त हो जाती है।

### सिस्टम अलर्ट {#system-alerts}

सिस्टम अलर्ट (जैसे "Allow notifications?") डिफ़ॉल्ट रूप से स्वचालित रूप से स्वीकार किए जाते हैं (`autoAcceptAlerts: true`)। इसके बजाय इन्हें खारिज करने के लिए `autoDismissAlerts: true` के साथ कॉन्फ़िगर किया जा सकता है।

## ट्रांसपोर्ट {#transport}

डिफ़ॉल्ट रूप से, सर्वर **stdio** पर चलता है (AI क्लाइंट द्वारा एक सबप्रोसेस के रूप में लॉन्च किया जाता है)। उन क्लाइंट्स के लिए जो सबप्रोसेस-आधारित MCP का समर्थन नहीं करते (llama.cpp, Codex secure mode), **HTTP ट्रांसपोर्ट** का उपयोग करें:

```bash
npx @wdio/mcp --http --port 3000
```

`--allowedHosts` और `--allowedOrigins` सहित पूर्ण विकल्पों के लिए [Transport](./mcp/transport) देखें।

## प्रदर्शन अनुकूलन {#performance-optimization}

MCP सर्वर कुशल AI सहायक संचार के लिए अनुकूलित है:

-   **TOON फ़ॉर्मेट**: न्यूनतम टोकन उपयोग के लिए Token-Oriented Object Notation का उपयोग करता है
-   **XML पार्सिंग**: मोबाइल एलिमेंट डिटेक्शन 2 HTTP कॉल्स का उपयोग करता है (पारंपरिक रूप से 600+ की तुलना में)
-   **स्क्रीनशॉट संपीड़न**: छवियाँ स्वचालित रूप से अधिकतम 1MB तक संपीड़ित होती हैं
-   **व्यूपोर्ट फ़िल्टरिंग**: डिफ़ॉल्ट रूप से केवल दृश्यमान एलिमेंट्स लौटाए जाते हैं
-   **पेजिनेशन**: रिस्पॉन्स आकार कम करने के लिए बड़ी एलिमेंट सूचियों को पेजिनेट किया जा सकता है

## त्रुटि प्रबंधन {#error-handling}

सभी टूल्स मज़बूत त्रुटि प्रबंधन के साथ डिज़ाइन किए गए हैं:

-   त्रुटियाँ टेक्स्ट सामग्री के रूप में लौटाई जाती हैं (कभी throw नहीं की जातीं), जिससे MCP प्रोटोकॉल स्थिरता बनी रहती है
-   वर्णनात्मक त्रुटि संदेश समस्याओं का निदान करने में मदद करते हैं
-   व्यक्तिगत ऑपरेशन विफल होने पर भी सेशन स्टेट संरक्षित रहती है

## उपयोग के मामले {#use-cases}

### गुणवत्ता आश्वासन {#quality-assurance}

-   AI-संचालित टेस्ट केस निष्पादन
-   स्क्रीनशॉट के साथ विज़ुअल रिग्रेशन टेस्टिंग
-   accessibility tree विश्लेषण के माध्यम से एक्सेसिबिलिटी ऑडिटिंग

### वेब स्क्रैपिंग और डेटा निष्कर्षण {#web-scraping--data-extraction}

-   जटिल मल्टी-पेज फ़्लो में नेविगेट करें
-   डायनामिक सामग्री से संरचित डेटा निकालें
-   प्रमाणीकरण और सेशन प्रबंधन संभालें

### मोबाइल ऐप टेस्टिंग {#mobile-app-testing}

-   क्रॉस-प्लेटफ़ॉर्म टेस्ट ऑटोमेशन (iOS + Android)
-   ऑनबोर्डिंग फ़्लो सत्यापन
-   डीप लिंकिंग और नेविगेशन टेस्टिंग

### इंटीग्रेशन टेस्टिंग {#integration-testing}

-   एंड-टू-एंड वर्कफ़्लो टेस्टिंग
-   API + UI इंटीग्रेशन सत्यापन
-   मल्टी-प्लेटफ़ॉर्म संगति जाँच

## समस्या निवारण {#troubleshooting}

### ब्राउज़र शुरू नहीं होगा {#browser-wont-start}

-   सुनिश्चित करें कि लक्षित ब्राउज़र इंस्टॉल है
-   जाँचें कि कोई अन्य प्रोसेस डिफ़ॉल्ट डिबगिंग पोर्ट (9222) का उपयोग नहीं कर रहा है
-   यदि डिस्प्ले समस्याएँ आती हैं तो headless मोड आज़माएँ

### Appium कनेक्शन विफल {#appium-connection-failed}

-   सत्यापित करें कि Appium सर्वर चल रहा है (`appium`)
-   `appiumConfig` में Appium होस्ट और पोर्ट जाँचें
-   सुनिश्चित करें कि उपयुक्त ड्राइवर इंस्टॉल है (`appium driver list`)

### iOS सिमुलेटर समस्याएँ {#ios-simulator-issues}

-   सुनिश्चित करें कि Xcode इंस्टॉल और अद्यतित है
-   जाँचें कि सिमुलेटर उपलब्ध हैं (`xcrun simctl list devices`)
-   वास्तविक डिवाइस के लिए, सत्यापित करें कि UDID सही है

### Android एमुलेटर समस्याएँ {#android-emulator-issues}

-   सुनिश्चित करें कि Android SDK ठीक से कॉन्फ़िगर है
-   सत्यापित करें कि एमुलेटर चल रहा है (`adb devices`)
-   जाँचें कि `ANDROID_HOME` एनवायरनमेंट वेरिएबल सेट है

## संसाधन {#resources}

-   [Tools Reference](./mcp/tools) - उपलब्ध टूल्स की पूरी सूची
-   [Resources Reference](./mcp/resources) - लाइव सेशन स्टेट के लिए MCP रिसोर्सेज़
-   [Selectors Guide](./mcp/selectors) - सेलेक्टर सिंटैक्स दस्तावेज़ीकरण
-   [Configuration](./mcp/configuration) - कॉन्फ़िगरेशन विकल्प
-   [Transport](./mcp/transport) - HTTP ट्रांसपोर्ट सेटअप
-   [Cloud Providers](./mcp/cloud-providers) - BrowserStack, Sauce Labs, TestMu और TestingBot क्लाउड इंटीग्रेशन
-   [FAQ](./mcp/faq) - अक्सर पूछे जाने वाले प्रश्न
-   [GitHub Repository](https://github.com/webdriverio/mcp) - सोर्स कोड और इश्यूज़
-   [NPM Package](https://www.npmjs.com/package/@wdio/mcp) - npm पर पैकेज
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP विनिर्देश