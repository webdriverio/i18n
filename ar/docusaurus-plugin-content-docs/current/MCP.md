---
id: mcp
title: MCP (بروتوكول سياق النموذج)
description: "مكّن مساعدي الذكاء الاصطناعي من أتمتة المتصفحات وتطبيقات الهاتف المحمول عبر خادم WebdriverIO MCP، ويشمل ذلك التثبيت والاستخدام مع Claude والأدوات المتاحة."
---

## ماذا يمكنه أن يفعل؟ {#what-can-it-do}

WebdriverIO MCP هو **خادم بروتوكول سياق النموذج (MCP)** يمكّن مساعدي الذكاء الاصطناعي من أتمتة متصفحات الويب وتطبيقات الهاتف المحمول والتفاعل معها.

### لماذا WebdriverIO MCP؟ {#why-webdriverio-mcp}

-   **الأولوية للهاتف المحمول**: على عكس خوادم MCP المخصصة للمتصفحات فقط، يدعم WebdriverIO MCP أتمتة التطبيقات الأصلية على iOS وAndroid عبر Appium
-   **محددات متعددة المنصات**: يولّد الاكتشاف الذكي للعناصر تلقائيًا استراتيجيات تحديد مواقع متعددة (accessibility ID وXPath وUiAutomator وiOS predicates)
-   **منظومة WebdriverIO**: مبني على إطار عمل WebdriverIO المُجرَّب والموثوق، بمنظومته الغنية من الخدمات وأدوات إعداد التقارير

يوفر واجهة موحدة لما يلي:

-   🖥️ **متصفحات سطح المكتب** (Chrome وFirefox وEdge وSafari، بواجهة مرئية أو بدونها)
-   **تطبيقات Electron** (أتمتة الـ renderer، وسكربتات العملية الرئيسية، والروابط العميقة deeplinks)
-   📱 **تطبيقات الهاتف المحمول الأصلية** (محاكيات iOS / محاكيات Android / الأجهزة الحقيقية عبر Appium)
-   📳 **تطبيقات الهاتف المحمول الهجينة** (التبديل بين سياق Native وWebView عبر Appium)
-   ☁️ **الأجهزة السحابية** (سحابات الأجهزة الحقيقية والمتصفحات من BrowserStack وSauce Labs وTestMu وTestingBot وDigital.ai)

من خلال حزمة [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

يتيح هذا لمساعدي الذكاء الاصطناعي ما يلي:

-   **تشغيل المتصفحات والتحكم بها** مع أبعاد قابلة للتهيئة، ووضع بدون واجهة (headless)، وانتقال أولي اختياري
-   **التنقل في مواقع الويب** والتفاعل مع العناصر (النقر، الكتابة، التمرير)
-   **تحليل محتوى الصفحة** عبر شجرة إمكانية الوصول واكتشاف العناصر المرئية مع دعم الترقيم (pagination)
-   **التقاط لقطات الشاشة** مع تحسينها تلقائيًا (تغيير الحجم، والضغط حتى 1MB كحد أقصى)
-   **إدارة ملفات تعريف الارتباط (cookies)** للتعامل مع الجلسات
-   **التحكم بالأجهزة المحمولة** بما في ذلك الإيماءات (النقر، السحب، السحب والإفلات)
-   **التبديل بين السياقات** في التطبيقات الهجينة بين native وwebview
-   **تنفيذ السكربتات** - JavaScript في المتصفحات، وأوامر Appium للهاتف المحمول على الأجهزة
-   **التعامل مع ميزات الجهاز** مثل التدوير ولوحة المفاتيح والموقع الجغرافي
-   والكثير غير ذلك، راجع خيارات [الأدوات](./mcp/tools) و[التهيئة](./mcp/configuration)

:::info

ملاحظة بخصوص تطبيقات الهاتف المحمول
تتطلب أتمتة الهاتف المحمول خادم Appium قيد التشغيل مع تثبيت برامج التشغيل (drivers) المناسبة. راجع [المتطلبات الأساسية](#prerequisites) للاطلاع على تعليمات الإعداد.

:::

## التثبيت {#installation}

أسهل طريقة لاستخدام `@wdio/mcp` هي عبر npx دون أي تثبيت محلي:

```sh
npx @wdio/mcp
```

أو قم بتثبيته بشكل عام (global):

```sh
npm install -g @wdio/mcp
```

## الاستخدام مع Claude {#usage-with-claude}

لاستخدام WebdriverIO MCP مع Claude، عدّل ملف التهيئة:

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

بعد إضافة التهيئة، أعد تشغيل بيئة العمل الخاصة بك. ستكون أدوات WebdriverIO MCP متاحة لمهام أتمتة المتصفح والهاتف المحمول.

### الاستخدام مع Claude Code {#usage-with-claude-code}

يكتشف Claude Code خوادم MCP تلقائيًا. يمكنك تهيئته في ملف `.claude/settings.json` أو `.mcp.json` الخاص بمشروعك.

أو أضفه إلى .claude.json بشكل عام عبر تنفيذ:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
تحقق من ذلك بتشغيل الأمر `/mcp` داخل claude code.

## أمثلة للبدء السريع {#quick-start-examples}

### أتمتة المتصفح {#browser-automation}

اطلب من Claude أتمتة مهام المتصفح:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### أتمتة تطبيقات الهاتف المحمول {#mobile-app-automation}

اطلب من Claude أتمتة تطبيقات الهاتف المحمول:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## الإمكانيات {#capabilities}

### أتمتة المتصفح {#browser-automation-1}

| الميزة | الوصف |
|---------|-------------|
| **إدارة الجلسات** | تشغيل Chrome أو Firefox أو Edge أو Safari بواجهة مرئية/بدون واجهة مع أبعاد مخصصة؛ والارتباط بنسخة Chrome موجودة عبر CDP |
| **التنقل** | الانتقال إلى عناوين URL؛ وإدارة علامات تبويب متعددة |
| **التفاعل مع العناصر** | النقر على العناصر، وكتابة النصوص، والعثور على العناصر بمحددات مختلفة |
| **تحليل الصفحة** | الحصول على العناصر القابلة للتفاعل (مع الترقيم)، وشجرة إمكانية الوصول (مع التصفية حسب الدور) |
| **لقطات الشاشة** | التقاط لقطات الشاشة (محسّنة تلقائيًا حتى 1MB كحد أقصى) |
| **التمرير** | التمرير لأعلى/لأسفل بمقادير بكسل قابلة للتهيئة |
| **إدارة ملفات تعريف الارتباط** | الحصول على ملفات تعريف الارتباط وتعيينها وحذفها |
| **محاكاة الأجهزة** | محاكاة منافذ عرض الهاتف المحمول/الجهاز اللوحي في المتصفح (يتطلب BiDi) |
| **تنفيذ السكربتات** | تنفيذ JavaScript مخصص في سياق المتصفح |

### أتمتة Electron {#electron-automation}

| الميزة | الوصف |
|---------|-------------|
| **إدارة الجلسات** | تشغيل تطبيق Electron باستخدام `platform: "electron"`؛ ويتم تعيين مخطط الروابط العميقة وجذر المشروع عند البدء |
| **أتمتة الـ Renderer** | أتمتة واجهة المستخدم الخاصة بالـ renderer في التطبيق |
| **سكربتات العملية الرئيسية** | تشغيل JavaScript مع الوصول إلى واجهات Electron البرمجية في العملية الرئيسية |
| **الروابط العميقة** | تفعيل الروابط العميقة عبر التطبيق قيد التشغيل |
| **المحاكاة (Mocking)** | محاكاة دوال Electron API (يتطلب `enable_tools` لمجموعة `mocks`) |

### أتمتة تطبيقات الهاتف المحمول (iOS/Android) {#mobile-app-automation-iosandroid}

| الميزة | الوصف |
|---------|-------------|
| **إدارة الجلسات** | تشغيل التطبيقات على المحاكيات أو الأجهزة الحقيقية |
| **إيماءات اللمس** | النقر (على عنصر أو إحداثيات)، والسحب، والسحب والإفلات |
| **اكتشاف العناصر** | اكتشاف ذكي للعناصر مع استراتيجيات تحديد مواقع متعددة والترقيم |
| **دورة حياة التطبيق** | الحصول على حالة التطبيق (في المقدمة، في الخلفية، غير قيد التشغيل، غير مثبت) |
| **التبديل بين السياقات** | التبديل بين سياقات native وwebview في التطبيقات الهجينة |
| **التحكم بالجهاز** | تدوير الجهاز، والتحكم بلوحة المفاتيح، وتجاوز GPS |
| **الأذونات** | التعامل التلقائي مع الأذونات والتنبيهات |
| **تنفيذ السكربتات** | تنفيذ أوامر Appium للهاتف المحمول (pressKey وdeepLink وshell وغيرها) |

### مزودو الخدمات السحابية {#cloud-providers}

| الميزة | الوصف |
|---------|-------------|
| **جلسات المتصفح** | تشغيل جلسات المتصفح على BrowserStack أو Sauce Labs أو TestMu أو TestingBot أو Digital.ai (Windows وmacOS وLinux) |
| **جلسات الهاتف المحمول** | تشغيل جلسات التطبيقات على أجهزة حقيقية عبر BrowserStack أو Sauce Labs أو TestMu أو TestingBot أو Digital.ai |
| **إدارة التطبيقات** | رفع ملفات `.apk`/`.ipa`؛ وعرض التطبيقات المرفوعة سابقًا عبر جميع المزودين الخمسة |
| **النفق المحلي** | إدارة تلقائية لملفات النفق الثنائية الخاصة بكل مزود للوصول إلى localhost |
| **إعداد التقارير** | وسم الجلسات بتسميات المشروع/البناء/الجلسة (تعمل بشكل متطابق عبر جميع المزودين) |

## المتطلبات الأساسية {#prerequisites}

### أتمتة المتصفح {#browser-automation-2}

-   يجب تثبيت **Chrome أو Firefox أو Edge أو Safari**
-   يتولى WebdriverIO إدارة برامج التشغيل تلقائيًا

### أتمتة الهاتف المحمول {#mobile-automation}

#### iOS {#ios}

1. **ثبّت Xcode** من Mac App Store
2. **ثبّت أدوات سطر أوامر Xcode**:
   ```sh
   xcode-select --install
   ```
3. **ثبّت Appium**:
   ```sh
   npm install -g appium
   ```
4. **ثبّت برنامج تشغيل XCUITest**:
   ```sh
   appium driver install xcuitest
   ```
5. **شغّل خادم Appium**:
   ```sh
   appium
   ```
6. **للمحاكيات**: افتح Xcode ← Window ← Devices and Simulators لإنشاء/إدارة المحاكيات
7. **للأجهزة الحقيقية**: ستحتاج إلى UDID الخاص بالجهاز (معرّف فريد مكون من 40 حرفًا)

#### Android {#android}

1. **ثبّت Android Studio** وقم بإعداد Android SDK
2. **عيّن متغيرات البيئة**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **ثبّت Appium**:
   ```sh
   npm install -g appium
   ```
4. **ثبّت برنامج تشغيل UiAutomator2**:
   ```sh
   appium driver install uiautomator2
   ```
5. **شغّل خادم Appium**:
   ```sh
   appium
   ```
6. **أنشئ محاكيًا** عبر Android Studio ← Virtual Device Manager
7. **شغّل المحاكي** قبل تشغيل الاختبارات

## البنية {#architecture}

### كيف يعمل {#how-it-works}

يعمل WebdriverIO MCP كجسر بين مساعدي الذكاء الاصطناعي وأتمتة المتصفح/الهاتف المحمول:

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

### إدارة الجلسات {#session-management}

-   **جلسات متعددة مسماة**: امنح الجلسة اسمًا `name` في `start_session` أو `attach_session`، وستعمل جنبًا إلى جنب مع الجلسات الأخرى عند بدئها باستخدام `onExisting: "keep"`. بدون `keep`، تحل الجلسة الجديدة محل الجلسة النشطة
-   **الاستهداف**: تقبل كل أداة، باستثناء الأدوات التي لا تتطلب جلسة (`start_session` و`attach_session` و`launch_chrome` و`list_apps` و`upload_app` و`query_docs` و`enable_tools`)، وسيطًا `session` يحمل اسم الجلسة أو معرّفها. بدونه، تستخدم الأداة الجلسة الافتراضية. تُسبق النتائج بـ `[session: name (id8)]` عند تمرير هدف أو عند وجود أكثر من جلسة نشطة
-   **حالة الجلسة** يتم الحفاظ عليها بشكل عام عبر استدعاءات الأدوات
-   **الفصل التلقائي**: الجلسات ذات الحالة المحفوظة (`noReset: true`) تنفصل تلقائيًا عند الإغلاق

### اكتشاف العناصر {#element-detection}

#### المتصفح (الويب) {#browser-web}

-   يستخدم سكربت متصفح محسّنًا للعثور على جميع العناصر المرئية القابلة للتفاعل
-   يُرجع العناصر مع محددات CSS والمعرّفات (IDs) والأصناف (classes) ومعلومات ARIA
-   يدعم التصفية حسب منفذ العرض والترقيم

#### الهاتف المحمول (التطبيقات الأصلية) {#mobile-native-apps}

-   يستخدم تحليلًا فعالًا لمصدر صفحة XML (استدعاءان HTTP مقابل أكثر من 600 للاستعلامات التقليدية)
-   تصنيف للعناصر خاص بكل منصة لـ Android وiOS
-   يولّد استراتيجيات تحديد مواقع متعددة لكل عنصر:
    -   Accessibility ID (متعدد المنصات، الأكثر استقرارًا)
    -   Resource ID / سمة Name
    -   مطابقة Text / Label
    -   XPath (كامل ومبسّط)
    -   UiAutomator (Android) / Predicates (iOS)

## صيغة المحددات {#selector-syntax}

يدعم خادم MCP استراتيجيات محددات متعددة. راجع [المحددات](./mcp/selectors) للاطلاع على التوثيق التفصيلي.

### الويب (CSS/XPath) {#web-cssxpath}

```
# محددات CSS
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# محددات النص (خاصة بـ WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### الهاتف المحمول (متعدد المنصات) {#mobile-cross-platform}

```
# Accessibility ID (موصى به - يعمل على iOS و Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (يعمل على كلتا المنصتين)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## الأدوات المتاحة {#available-tools}

يوفر خادم MCP عدد 42 أداة لأتمتة المتصفح وElectron والهاتف المحمول. راجع [الأدوات](./mcp/tools) للاطلاع على المرجع الكامل، بما في ذلك الأدوات المخفية إلى أن يتم تفعيل مجموعتها باستخدام `enable_tools` (راجع [ظهور الأدوات](./mcp/tools#tool-visibility)).

### سير العمل الموصى به {#recommended-workflow}

1. التقط `snapshot` لقراءة الصفحة. المراجع (refs) الموجودة فيها، مثل `e12`، هي ما تقبله الأدوات الأخرى كمحددات.
2. نفّذ الإجراءات على تلك المراجع باستخدام `click_element` أو `set_value` أو `select_option`.
3. لعدة خطوات متتالية، مثل ملء نموذج ثم إرساله، أرسل استدعاءً واحدًا لـ `perform_actions` بدلًا من استدعاء لكل خطوة.

تظل المراجع من أحدث نتيجة صالحة حتى تتغير الصفحة. بعد ذلك، التقط لقطة جديدة.

| الأداة | المنصة | الوصف |
|------|----------|-------------|
| `start_session` | all | بدء جلسة متصفح أو Electron أو هاتف محمول (محليًا أو لدى مزود سحابي) |
| `attach_session` | all | الارتباط بجلسة WebDriver أو Appium موجودة بواسطة المعرّف أو الاسم (مجموعة `attach`) |
| `close_session` | all | إغلاق جلسة أو الانفصال عنها |
| `launch_chrome` | browser | فتح Chrome مع التصحيح عن بُعد للارتباط عبر CDP (مجموعة `attach`) |
| `navigate` | browser | تحميل عنوان URL في علامة التبويب الحالية |
| `get_tabs` | browser | عرض جميع علامات التبويب المفتوحة |
| `switch_tab` | browser | التركيز على علامة تبويب بواسطة المعرّف (handle) أو الفهرس |
| `switch_frame` | browser | التبديل إلى iframe بواسطة محدد، أو العودة إلى المستوى الأعلى |
| `scroll` | browser | تمرير الصفحة لأعلى أو لأسفل |
| `click_element` | all | النقر على عنصر (مرجع أو محدد) |
| `set_value` | all | استبدال نص حقل إدخال (مرجع أو محدد) |
| `select_option` | browser | اختيار خيار من `<select>` بواسطة نصه |
| `press_key` | browser | الضغط على مفتاح أو تركيبة مفاتيح في العنصر المُركَّز عليه |
| `perform_actions` | all | تشغيل عدة خطوات نقر أو ملء أو اختيار أو تحديد أو إلغاء تحديد أو ضغط في استدعاء واحد |
| `snapshot` | all | شجرة إمكانية الوصول مع المراجع للصفحة أو شاشة التطبيق |
| `get_elements` | ios, android, electron | الحصول على العناصر القابلة للتفاعل (مع التصفية + الترقيم) (مجموعة `elements`) |
| `get_accessibility_tree` | electron | الحصول على شجرة إمكانية الوصول (مع التصفية حسب الدور) |
| `get_screenshot` | all | التقاط لقطة شاشة (محسّنة تلقائيًا) |
| `get_cookies` | browser | الحصول على جميع ملفات تعريف الارتباط أو ملف محدد (مجموعة `cookies`) |
| `set_cookie` | browser | تعيين ملف تعريف ارتباط للمتصفح (مجموعة `cookies`) |
| `delete_cookies` | browser | حذف جميع ملفات تعريف الارتباط أو ملف واحد (مجموعة `cookies`) |
| `emulate_device` | browser | محاكاة منفذ عرض جهاز محمول/لوحي (مجموعة `device`) |
| `set_geolocation` | all | تجاوز إحداثيات GPS للجهاز (مجموعة `device`) |
| `execute_script` | all | تشغيل JavaScript (المتصفح) أو أوامر Appium (الهاتف المحمول) |
| `execute_electron_script` | electron | تشغيل JavaScript في العملية الرئيسية لـ Electron |
| `trigger_electron_deeplink` | electron | تفعيل رابط عميق عبر تطبيق Electron قيد التشغيل |
| `mock` | all | محاكاة طلبات المتصفح أو واجهات Electron البرمجية (مجموعة `mocks`) |
| `get_mock_calls` | all | قراءة الاستدعاءات المسجلة لمحاكاة (مجموعة `mocks`) |
| `manage_mock` | all | مسح محاكاة أو إعادة تعيينها أو استعادتها (مجموعة `mocks`) |
| `open_web_extension` | browser | تثبيت إضافة ويب وفتح إحدى صفحاتها (مجموعة `extensions`) |
| `query_docs` | all | البحث في توثيق WebdriverIO بالكلمات المفتاحية |
| `tap_element` | mobile | النقر على عنصر أو إحداثيات على الشاشة |
| `swipe` | mobile | إيماءة سحب في اتجاه معين |
| `drag_and_drop` | mobile | السحب بين العناصر أو الإحداثيات |
| `get_contexts` | mobile | عرض سياقات native/webview المتاحة |
| `switch_context` | mobile | التبديل بين سياقات native وwebview |
| `rotate_device` | mobile | التدوير إلى الوضع العمودي أو الأفقي |
| `hide_keyboard` | mobile | إخفاء لوحة المفاتيح البرمجية |
| `get_app_state` | mobile | الحصول على حالة دورة حياة التطبيق |
| `list_apps` | cloud | عرض التطبيقات المرفوعة (BrowserStack وSauce Labs وTestMu وTestingBot وDigital.ai) (مجموعة `cloud-apps`) |
| `upload_app` | cloud | رفع ملف `.apk`/`.ipa` إلى مزود سحابي (مجموعة `cloud-apps`) |
| `enable_tools` | all | إظهار الأدوات المخفية لمجموعة أو أكثر |

## موارد MCP {#mcp-resources}

بالإضافة إلى الأدوات، يعرض الخادم حالة الجلسة المباشرة كموارد MCP. راجع [الموارد](./mcp/resources) للاطلاع على المرجع الكامل.

| عنوان URI للمورد | الوصف |
|-------------|-------------|
| `wdio://sessions` | فهرس لجميع الجلسات |
| `wdio://session/current/elements` | العناصر القابلة للتفاعل (يُفضَّل على لقطة الشاشة) |
| `wdio://session/current/screenshot` | لقطة الشاشة بصيغة base64 |
| `wdio://session/current/accessibility` | شجرة إمكانية الوصول |
| `wdio://session/current/cookies` | ملفات تعريف الارتباط للمتصفح |
| `wdio://session/current/tabs` | علامات تبويب المتصفح المفتوحة |
| `wdio://session/current/contexts` | سياقات الهاتف المحمول المتاحة |
| `wdio://session/current/context` | سياق الهاتف المحمول النشط |
| `wdio://session/current/app-state/{bundleId}` | حالة دورة حياة تطبيق الهاتف المحمول |
| `wdio://session/current/geolocation` | تجاوز GPS الحالي |
| `wdio://session/current/logs` | سجلات الجلسة (وحدة تحكم المتصفح، logcat، crashlog) |
| `wdio://session/current/capabilities` | إمكانيات WebDriver الخام |
| `wdio://session/current/code` | كود WebdriverIO JS المُولَّد |
| `wdio://session/current/steps` | سجل خطوات الجلسة |
| `wdio://session/{sessionId}/code` | كود JS المُولَّد لجلسة سابقة |
| `wdio://session/{sessionId}/steps` | خطوات جلسة سابقة |
| `wdio://browserstack/local-binary` | تعليمات إعداد BrowserStack Local |
| `wdio://saucelabs/local-binary` | تعليمات إعداد Sauce Connect Proxy |
| `wdio://testmu/local-binary` | تعليمات إعداد TestMu Tunnel |
| `wdio://testingbot/local-binary` | تعليمات إعداد TestingBot Tunnel |

## المعالجة التلقائية {#automatic-handling}

### الأذونات {#permissions}

افتراضيًا، يمنح خادم MCP أذونات التطبيق تلقائيًا (`autoGrantPermissions: true`)، مما يلغي الحاجة إلى التعامل يدويًا مع مربعات حوار الأذونات أثناء الأتمتة.

### تنبيهات النظام {#system-alerts}

يتم قبول تنبيهات النظام (مثل "Allow notifications?") تلقائيًا بشكل افتراضي (`autoAcceptAlerts: true`). يمكن تهيئة ذلك لرفضها بدلًا من ذلك باستخدام `autoDismissAlerts: true`.

## النقل {#transport}

افتراضيًا، يعمل الخادم عبر **stdio** (يتم تشغيله كعملية فرعية بواسطة عميل الذكاء الاصطناعي). للعملاء الذين لا يدعمون MCP القائم على العمليات الفرعية (llama.cpp، ووضع Codex الآمن)، استخدم **نقل HTTP**:

```bash
npx @wdio/mcp --http --port 3000
```

راجع [النقل](./mcp/transport) للاطلاع على الخيارات الكاملة بما في ذلك `--allowedHosts` و`--allowedOrigins`.

## تحسين الأداء {#performance-optimization}

خادم MCP مُحسَّن لتواصل فعّال مع مساعدي الذكاء الاصطناعي:

-   **صيغة TOON**: يستخدم Token-Oriented Object Notation لتقليل استخدام الرموز (tokens) إلى الحد الأدنى
-   **تحليل XML**: يستخدم اكتشاف عناصر الهاتف المحمول استدعاءين HTTP (مقابل أكثر من 600 بالطريقة التقليدية)
-   **ضغط لقطات الشاشة**: تُضغط الصور تلقائيًا حتى 1MB كحد أقصى
-   **التصفية حسب منفذ العرض**: تُرجع العناصر المرئية فقط افتراضيًا
-   **الترقيم**: يمكن ترقيم قوائم العناصر الكبيرة لتقليل حجم الاستجابة

## معالجة الأخطاء {#error-handling}

صُممت جميع الأدوات بمعالجة قوية للأخطاء:

-   تُرجع الأخطاء كمحتوى نصي (ولا تُرمى أبدًا)، مما يحافظ على استقرار بروتوكول MCP
-   تساعد رسائل الخطأ الوصفية في تشخيص المشكلات
-   يتم الحفاظ على حالة الجلسة حتى عند فشل العمليات الفردية

## حالات الاستخدام {#use-cases}

### ضمان الجودة {#quality-assurance}

-   تنفيذ حالات الاختبار المدعوم بالذكاء الاصطناعي
-   اختبار الانحدار المرئي باستخدام لقطات الشاشة
-   تدقيق إمكانية الوصول عبر تحليل شجرة إمكانية الوصول

### استخراج بيانات الويب واستخلاص البيانات {#web-scraping--data-extraction}

-   التنقل في تدفقات معقدة متعددة الصفحات
-   استخراج بيانات منظمة من محتوى ديناميكي
-   التعامل مع المصادقة وإدارة الجلسات

### اختبار تطبيقات الهاتف المحمول {#mobile-app-testing}

-   أتمتة الاختبارات متعددة المنصات (iOS + Android)
-   التحقق من تدفق الإعداد الأولي (onboarding)
-   اختبار الروابط العميقة والتنقل

### اختبار التكامل {#integration-testing}

-   اختبار سير العمل من البداية إلى النهاية
-   التحقق من تكامل API + واجهة المستخدم
-   فحوصات الاتساق عبر منصات متعددة

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

### المتصفح لا يبدأ {#browser-wont-start}

-   تأكد من تثبيت المتصفح المستهدف
-   تحقق من عدم استخدام أي عملية أخرى لمنفذ التصحيح الافتراضي (9222)
-   جرّب الوضع بدون واجهة (headless) إذا حدثت مشكلات في العرض

### فشل الاتصال بـ Appium {#appium-connection-failed}

-   تحقق من أن خادم Appium قيد التشغيل (`appium`)
-   تحقق من مضيف Appium ومنفذه في `appiumConfig`
-   تأكد من تثبيت برنامج التشغيل المناسب (`appium driver list`)

### مشكلات محاكي iOS {#ios-simulator-issues}

-   تأكد من تثبيت Xcode وتحديثه
-   تحقق من توفر المحاكيات (`xcrun simctl list devices`)
-   للأجهزة الحقيقية، تحقق من صحة UDID

### مشكلات محاكي Android {#android-emulator-issues}

-   تأكد من تهيئة Android SDK بشكل صحيح
-   تحقق من أن المحاكي قيد التشغيل (`adb devices`)
-   تحقق من تعيين متغير البيئة `ANDROID_HOME`

## الموارد {#resources}

-   [مرجع الأدوات](./mcp/tools) - قائمة كاملة بالأدوات المتاحة
-   [مرجع الموارد](./mcp/resources) - موارد MCP لحالة الجلسة المباشرة
-   [دليل المحددات](./mcp/selectors) - توثيق صيغة المحددات
-   [التهيئة](./mcp/configuration) - خيارات التهيئة
-   [النقل](./mcp/transport) - إعداد نقل HTTP
-   [مزودو الخدمات السحابية](./mcp/cloud-providers) - التكامل السحابي مع BrowserStack وSauce Labs وTestMu وTestingBot
-   [الأسئلة الشائعة](./mcp/faq) - الأسئلة المتكررة
-   [مستودع GitHub](https://github.com/webdriverio/mcp) - الكود المصدري والمشكلات
-   [حزمة NPM](https://www.npmjs.com/package/@wdio/mcp) - الحزمة على npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - مواصفات MCP