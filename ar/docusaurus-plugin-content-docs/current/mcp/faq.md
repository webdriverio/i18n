---
id: faq
title: الأسئلة الشائعة
description: "اعثر على إجابات للأسئلة الشائعة حول تثبيت خادم WebdriverIO MCP واستخدامه واستكشاف أخطائه وإصلاحها لأتمتة المتصفحات والأجهزة المحمولة."
---

الأسئلة الشائعة حول WebdriverIO MCP.

## عام {#general}

### ما هو MCP؟ {#what-is-mcp}

MCP (Model Context Protocol) هو بروتوكول مفتوح يُمكّن مساعدي الذكاء الاصطناعي مثل Claude من التفاعل مع الأدوات والخدمات الخارجية. يُطبّق WebdriverIO MCP هذا البروتوكول لتوفير إمكانيات أتمتة المتصفحات والأجهزة المحمولة لكلٍّ من Claude Desktop وClaude Code.

### ما الذي يمكنني أتمتته باستخدام WebdriverIO MCP؟ {#what-can-i-automate-with-webdriverio-mcp}

يمكنك أتمتة:
-   **متصفحات سطح المكتب** (Chrome وFirefox وEdge وSafari) - التنقل والنقر والكتابة ولقطات الشاشة
-   **تطبيقات iOS** - على المحاكيات أو الأجهزة الحقيقية
-   **تطبيقات Android** - على المحاكيات أو الأجهزة الحقيقية
-   **التطبيقات الهجينة** - التبديل بين السياقات الأصلية (native) وسياقات الويب
-   **الأجهزة السحابية** - عبر السحابات الخاصة بالأجهزة من BrowserStack وSauce Labs وTestMu وTestingBot وDigital.ai

### هل أحتاج إلى كتابة التعليمات البرمجية؟ {#do-i-need-to-write-code}

لا! هذه هي الفائدة الرئيسية من MCP. يمكنك وصف ما تريد فعله بلغة طبيعية، وسيستخدم Claude الأدوات المناسبة لإنجاز المهمة.

**أمثلة على الطلبات:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## التثبيت والإعداد {#installation--setup}

### كيف أقوم بتثبيت WebdriverIO MCP؟ {#how-do-i-install-webdriverio-mcp}

لا تحتاج إلى تثبيته بشكل منفصل. يعمل خادم MCP تلقائيًا عبر npx عند تهيئته في بيئة التشغيل الخاصة بك. أضف ما يلي إلى ملف التهيئة:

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

### أين يوجد ملف تهيئة Claude Desktop؟ {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### هل أحتاج إلى Appium لأتمتة المتصفح؟ {#do-i-need-appium-for-browser-automation}

لا. تتطلب أتمتة المتصفح فقط أن يكون المتصفح المستهدف مثبتًا. يتولى WebdriverIO إدارة برامج التشغيل (drivers) تلقائيًا.

### هل أحتاج إلى Appium لأتمتة الأجهزة المحمولة؟ {#do-i-need-appium-for-mobile-automation}

نعم. تتطلب أتمتة الأجهزة المحمولة:
1. تشغيل خادم Appium (`npm install -g appium && appium`)
2. تثبيت برامج تشغيل المنصات (`appium driver install xcuitest` لنظام iOS، و`appium driver install uiautomator2` لنظام Android)
3. أدوات التطوير المناسبة (Xcode لنظام iOS، وAndroid SDK لنظام Android)

## أتمتة المتصفح {#browser-automation}

### ما المتصفحات المدعومة؟ {#which-browsers-are-supported}

جميع المتصفحات Chrome وFirefox وEdge وSafari مدعومة. استخدم المعامل `browser` في `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### هل يمكنني تشغيل المتصفح في الوضع دون واجهة (headless)؟ {#can-i-run-the-browser-in-headless-mode}

نعم. الوضع دون واجهة هو الإعداد الافتراضي (`headless: true`). اطلب من Claude التشغيل مع الواجهة إذا كنت تريد رؤية المتصفح:

"Start Chrome in headed mode (not headless)"

### هل يمكنني تعيين حجم نافذة المتصفح؟ {#can-i-set-the-browser-window-size}

نعم. يمكنك تحديد الأبعاد عند بدء تشغيل المتصفح:

"Start Chrome with a window size of 1920x1080"

الأبعاد المدعومة: من 400 إلى 3840 بكسل عرضًا، ومن 400 إلى 2160 بكسل ارتفاعًا. القيمة الافتراضية هي 1280×800.

### هل يمكنني بدء تشغيل المتصفح والتنقل في خطوة واحدة؟ {#can-i-start-the-browser-and-navigate-in-one-step}

نعم! استخدم المعامل `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

هذه الطريقة أكثر كفاءة من بدء تشغيل المتصفح ثم التنقل بشكل منفصل.

### كيف ألتقط لقطات الشاشة؟ {#how-do-i-take-screenshots}

ما عليك سوى أن تطلب:

"Take a screenshot of the current page"

يتم تحسين لقطات الشاشة تلقائيًا:
- تغيير الحجم بحيث لا يتجاوز البُعد الأقصى 2000 بكسل
- الضغط بحيث لا يتجاوز حجم الملف 1 ميجابايت
- التنسيق: PNG أو JPEG (يتم اختياره تلقائيًا للحصول على أفضل جودة)

### هل يمكنني التفاعل مع الإطارات المضمنة (iframes)؟ {#can-i-interact-with-iframes}

نعم. استخدم الأداة `switch_frame` للتبديل إلى إطار iframe باستخدام محدد CSS أو XPath. تعمل الأدوات اللاحقة داخل الإطار الذي تم التبديل إليه حتى تعود منه. احذف المحدد للعودة إلى الإطار الرئيسي. يجب أن تكون الإطارات المضمنة من نفس مصدر (origin) الصفحة الرئيسية.

### هل يمكنني تنفيذ JavaScript مخصص؟ {#can-i-execute-custom-javascript}

نعم! استخدم الأداة `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### هل يمكنني الارتباط بجلسة Chrome موجودة؟ {#can-i-attach-to-an-existing-chrome-session}

نعم. استخدم `launch_chrome` أولًا (يفتح Chrome مع تمكين التصحيح عن بُعد)، ثم `start_session` مع `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### هل يمكنني العمل مع علامات تبويب متعددة؟ {#can-i-work-with-multiple-tabs}

نعم. استخدم `get_tabs` لعرض علامات التبويب المفتوحة و`switch_tab` للتركيز على علامة تبويب محددة:

"Get all open tabs"
"Switch to the tab at index 1"

## أتمتة الأجهزة المحمولة {#mobile-automation}

### كيف أبدأ جلسة iOS أو Android؟ {#how-do-i-start-an-ios-or-android-session}

استخدم `start_session` مع المنصة المناسبة:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

أو لتطبيق مثبت مسبقًا:

"Start the app with noReset enabled on the iPhone 15 simulator"

### هل يمكنني الاختبار على أجهزة حقيقية؟ {#can-i-test-on-real-devices}

نعم! بالنسبة للأجهزة الحقيقية، ستحتاج إلى معرّف UDID الخاص بالجهاز:

-   **iOS:** وصّل الجهاز، وافتح Finder، وانقر على الجهاز، ثم انقر على الرقم التسلسلي لإظهار UDID
-   **Android:** نفّذ الأمر `adb devices` في الطرفية

ثم اطلب:

"Start my iOS app on the real device with UDID abc123..."

### كيف أتعامل مع مربعات حوار الأذونات؟ {#how-do-i-handle-permission-dialogs}

بشكل افتراضي، يتم منح الأذونات تلقائيًا (`autoGrantPermissions: true`). إذا كنت بحاجة إلى اختبار تدفقات الأذونات، يمكنك تعطيل ذلك:

"Start my app without automatically granting permissions"

### ما الإيماءات المدعومة؟ {#what-gestures-are-supported}

-   **النقر:** النقر على العناصر أو الإحداثيات (`tap_element`)
-   **السحب السريع:** السحب لأعلى أو لأسفل أو لليسار أو لليمين (`swipe`)
-   **السحب والإفلات:** السحب من عنصر إلى آخر أو إلى إحداثيات (`drag_and_drop`)

`long_press` ليست أداة. نفّذ أمر الضغط المطوّل `mobile:` الخاص بـ Appium عبر `execute_script`.

### كيف أقوم بالتمرير في تطبيقات الأجهزة المحمولة؟ {#how-do-i-scroll-in-mobile-apps}

استخدم إيماءات السحب:

"Swipe up to scroll down"
"Swipe down to scroll up"

### هل يمكنني تدوير الجهاز؟ {#can-i-rotate-the-device}

نعم:

"Rotate the device to landscape"
"Rotate the device to portrait"

### كيف أتعامل مع التطبيقات الهجينة؟ {#how-do-i-handle-hybrid-apps}

بالنسبة للتطبيقات التي تحتوي على عروض ويب (webviews)، يمكنك التبديل بين السياقات:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### هل يمكنني تنفيذ أوامر Appium الخاصة بالأجهزة المحمولة؟ {#can-i-execute-appium-mobile-commands}

نعم! استخدم الأداة `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // الضغط على زر الرجوع في Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## اختيار العناصر {#element-selection}

### كيف يعرف مساعد الذكاء الاصطناعي العنصر الذي يجب التفاعل معه؟ {#how-does-the-ai-assistant-know-which-element-to-interact-with}

يستخدم المورد `wdio://session/current/elements` أو، على الأجهزة المحمولة وElectron، الأداة `get_elements` لتحديد العناصر التفاعلية في الصفحة/الشاشة. يأتي كل عنصر مع محددات جاهزة للاستخدام. في المتصفحات، يوفر `snapshot` نفس العرض على شكل شجرة إمكانية الوصول مع مراجع (refs).

### ماذا لو كان هناك عدد كبير جدًا من العناصر في الصفحة؟ {#what-if-there-are-too-many-elements-on-the-page}

استخدم ترقيم الصفحات لإدارة قوائم العناصر الكبيرة:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

تتضمن الاستجابة `total` و`showing` و`hasMore` للمساعدة في التنقل بين العناصر.

### ماذا لو نقر Claude على العنصر الخطأ؟ {#what-if-claude-clicks-the-wrong-element}

يمكنك أن تكون أكثر تحديدًا:

-   قدّم النص الدقيق: "Click the button that says 'Submit Order'"
-   قدّم المحدد: "Click the element with selector #submit-btn"
-   قدّم معرّف إمكانية الوصول: "Click the element with accessibility ID loginButton"

### ما أفضل استراتيجية للمحددات على الأجهزة المحمولة؟ {#whats-the-best-selector-strategy-for-mobile}

1. **معرّف إمكانية الوصول (Accessibility ID)** (الأفضل) - `~loginButton`
2. **معرّف المورد (Resource ID)** (Android) - `id=login_button`
3. **سلسلة Predicate** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (الملاذ الأخير) - أبطأ لكنه يعمل في كل مكان

### ما هي شجرة إمكانية الوصول ومتى يجب أن أستخدمها؟ {#what-is-the-accessibility-tree-and-when-should-i-use-it}

توفر شجرة إمكانية الوصول معلومات دلالية حول عناصر الصفحة (الأدوار والأسماء والحالات). في المتصفحات، يُرجعها `snapshot` مع مراجع. استخدمها عندما:
- تحتاج إلى العثور على العناصر حسب النص أو حسب دور إمكانية الوصول (button وlink وtextbox وغيرها)
- تحتاج إلى معلومات دلالية مفصلة حول العناصر

تظهر `get_accessibility_tree` فقط لجلسات Electron. استخدمها هناك للتصفية حسب الدور:

"Get accessibility tree filtered to button and link roles"

## إدارة الجلسات {#session-management}

### هل يمكنني امتلاك جلسات متعددة في وقت واحد؟ {#can-i-have-multiple-sessions-at-once}

نعم. امنح كل جلسة اسمًا `name`، وابدأ الجلسات الإضافية مع `onExisting: "keep"` حتى تستمر الجلسة الافتراضية في العمل. استهدف جلسة معينة باستخدام `session: "<name>"` في أي أداة. تبدأ النتائج الصادرة من جلسة مسماة بـ `[session: <name> (<id8>)]` عندما تستهدفها أو عندما تكون هناك أكثر من جلسة نشطة.

"Start a Firefox session named admin and keep the Chrome session running"

### ماذا يحدث عندما أغلق جلسة؟ {#what-happens-when-i-close-a-session}

يعتمد ذلك على نوع الجلسة وإعداداتها:

-   **المتصفح:** يُغلق المتصفح بالكامل
-   **الأجهزة المحمولة مع `noReset: false`:** يتم إنهاء التطبيق
-   **الأجهزة المحمولة مع `noReset: true` أو بدون `appPath`:** يبقى التطبيق مفتوحًا (تنفصل الجلسة تلقائيًا)

### هل يمكنني الحفاظ على حالة التطبيق بين الجلسات؟ {#can-i-preserve-app-state-between-sessions}

نعم! استخدم الخيار `noReset`:

"Start my app with noReset enabled"

يحافظ هذا على حالة تسجيل الدخول والتفضيلات وبيانات التطبيق الأخرى.

### ما الفرق بين الإغلاق والفصل؟ {#whats-the-difference-between-close-and-detach}

-   **الإغلاق (Close):** يُنهي المتصفح/التطبيق بالكامل
-   **الفصل (Detach):** يقطع اتصال الأتمتة لكنه يُبقي المتصفح/التطبيق قيد التشغيل

يكون الفصل مفيدًا عندما تريد فحص الحالة يدويًا بعد الأتمتة.

### تنتهي مهلة جلستي باستمرار أثناء التصحيح {#my-session-keeps-timing-out-during-debugging}

زِد مهلة الأوامر:

"Start my app with newCommandTimeout of 300 seconds"

القيمة الافتراضية هي 300 ثانية. لجلسات التصحيح الطويلة جدًا، جرّب 600 ثانية.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

### خطأ "Session not found" {#session-not-found-error}

يعني هذا عدم وجود جلسة نشطة. ابدأ جلسة متصفح أو تطبيق أولًا:

"Start Chrome and navigate to google.com"

### خطأ "Element not found" {#element-not-found-error}

قد لا يكون العنصر مرئيًا أو قد يكون له محدد مختلف. جرّب:

1. أن تطلب من Claude الحصول على جميع العناصر المرئية أولًا
2. تقديم محدد أكثر تحديدًا
3. الانتظار حتى يتم تحميل الصفحة/التطبيق بالكامل
4. البحث عن العناصر خارج الشاشة: على الأجهزة المحمولة أو Electron، استخدم `get_elements` مع `inViewportOnly: false`. في المتصفحات، لا يقتصر `snapshot` على منطقة العرض إلا إذا مررت `viewport: true`.

### المتصفح لا يبدأ التشغيل {#browser-wont-start}

1. تأكد من تثبيت المتصفح المستهدف
2. تحقق مما إذا كانت هناك عملية أخرى تستخدم منفذ التصحيح (9222)
3. جرّب الوضع دون واجهة

### فشل الاتصال بـ Appium {#appium-connection-failed}

هذه هي المشكلة الأكثر شيوعًا عند بدء أتمتة الأجهزة المحمولة.

1. **تحقق من أن Appium قيد التشغيل**: `curl http://localhost:4723/status`
2. ابدأ تشغيل Appium إذا لزم الأمر: `appium`
3. تحقق من تطابق اتصال Appium الخاص بك مع الخادم (استخدم `appiumConfig` في `start_session`)
4. تأكد من تثبيت برامج التشغيل: `appium driver list --installed`

:::tip
يتطلب خادم MCP أن يكون Appium قيد التشغيل قبل بدء جلسات الأجهزة المحمولة. تأكد من تشغيل Appium أولًا:
```sh
appium
```
قد تتضمن الإصدارات المستقبلية إدارة تلقائية لخدمة Appium.
:::

### محاكي iOS لا يبدأ التشغيل {#ios-simulator-wont-start}

1. تأكد من تثبيت Xcode: `xcode-select --install`
2. اعرض المحاكيات المتاحة: `xcrun simctl list devices`
3. تحقق من وجود أخطاء خاصة بالمحاكي في Console.app

### محاكي Android لا يبدأ التشغيل {#android-emulator-wont-start}

1. عيّن `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. تحقق من المحاكيات: `emulator -list-avds`
3. ابدأ تشغيل المحاكي يدويًا: `emulator -avd <avd-name>`
4. تحقق من اتصال الجهاز: `adb devices`

### لقطات الشاشة لا تعمل {#screenshots-arent-working}

1. بالنسبة للأجهزة المحمولة، تأكد من أن الجلسة نشطة
2. بالنسبة للمتصفح، جرّب صفحة مختلفة (بعض الصفحات تحظر لقطات الشاشة)
3. تحقق من سجلات Claude Desktop بحثًا عن أخطاء

يتم ضغط لقطات الشاشة تلقائيًا بحد أقصى 1 ميجابايت، لذا ستعمل لقطات الشاشة الكبيرة ولكن قد تكون جودتها أقل.

## الأداء {#performance}

### لماذا تكون أتمتة الأجهزة المحمولة بطيئة؟ {#why-is-mobile-automation-slow}

تتضمن أتمتة الأجهزة المحمولة:
1. الاتصال الشبكي مع خادم Appium
2. اتصال Appium بالجهاز/المحاكي
3. عرض الجهاز واستجابته

نصائح لأتمتة أسرع:
-   استخدم المحاكيات بدلًا من الأجهزة الحقيقية أثناء التطوير
-   استخدم معرّفات إمكانية الوصول بدلًا من XPath
-   فعّل `inViewportOnly: true` لاكتشاف العناصر
-   استخدم ترقيم الصفحات (`limit`) لتقليل استهلاك الرموز (tokens)

### كيف يمكنني تسريع اكتشاف العناصر؟ {#how-can-i-speed-up-element-detection}

يُحسّن خادم MCP بالفعل اكتشاف العناصر باستخدام تحليل مصدر الصفحة بصيغة XML (استدعاءان HTTP مقابل أكثر من 600 لاستعلامات العناصر التقليدية). نصائح إضافية:

-   عيّن `inViewportOnly: true` لتصفية العناصر خارج الشاشة
-   عيّن `includeContainers: false` (الإعداد الافتراضي)
-   استخدم `limit` و`offset` لترقيم الصفحات على الشاشات الكبيرة
-   استخدم محددات دقيقة بدلًا من البحث عن جميع العناصر

### لقطات الشاشة بطيئة أو تفشل {#screenshots-are-slow-or-failing}

يتم تحسين لقطات الشاشة تلقائيًا:
- تغيير حجمها إذا كانت أكبر من 2000 بكسل
- ضغطها لتبقى أقل من 1 ميجابايت
- تحويلها إلى JPEG إذا كانت صيغة PNG كبيرة جدًا

يقلل هذا التحسين من وقت المعالجة ويضمن قدرة Claude على التعامل مع الصورة.

## القيود {#limitations}

### ما هي القيود الحالية؟ {#what-are-the-current-limitations}

-   **أسماء الجلسات:** توجد الجلسات المسماة فقط أثناء تشغيل عملية الخادم
-   **دعم iframe:** الإطارات المضمنة من نفس المصدر مدعومة عبر `switch_frame`؛ أما الإطارات المضمنة من مصادر مختلفة فلا يمكن الوصول إليها بسبب قيود أمان المتصفح
-   **رفع الملفات:** غير مدعوم مباشرة عبر الأدوات
-   **الصوت/الفيديو:** لا يمكن التفاعل مع تشغيل الوسائط
-   **إضافات المتصفح:** غير مدعومة

### هل يمكنني استخدام هذا لاختبارات الإنتاج؟ {#can-i-use-this-for-production-testing}

صُمم WebdriverIO MCP للأتمتة التفاعلية بمساعدة الذكاء الاصطناعي. لاختبارات CI/CD في بيئة الإنتاج، فكّر في استخدام مُشغّل الاختبارات التقليدي الخاص بـ WebdriverIO مع تحكم برمجي كامل.

## الأمان {#security}

### هل بياناتي آمنة؟ {#is-my-data-secure}

يعمل خادم MCP محليًا على جهازك. تتم جميع عمليات الأتمتة عبر اتصالات محلية بالمتصفح/Appium. لا يتم إرسال أي بيانات إلى خوادم خارجية بخلاف ما تنتقل إليه صراحةً.

عند استخدام وضع النقل عبر HTTP (`--http`)، يقبل الخادم افتراضيًا الاتصالات من `localhost` فقط؛ استخدم `--allowedHosts` و`--allowedOrigins` للتحكم في الوصول. راجع [Transport](./transport) لمزيد من التفاصيل.

### هل يمكن لـ Claude الوصول إلى كلمات المرور الخاصة بي؟ {#can-claude-access-my-passwords}

يمكن لـ Claude رؤية محتوى الصفحة والتفاعل مع العناصر، ولكن:
-   كلمات المرور في حقول `<input type="password">` تكون مخفية
-   يجب عليك تجنب أتمتة بيانات الاعتماد الحساسة
-   استخدم حسابات اختبار للأتمتة

## المساهمة {#contributing}

### كيف يمكنني المساهمة؟ {#how-can-i-contribute}

قم بزيارة [مستودع GitHub](https://github.com/webdriverio/mcp) من أجل:
-   الإبلاغ عن الأخطاء
-   طلب الميزات
-   تقديم طلبات السحب (pull requests)

### أين يمكنني الحصول على المساعدة؟ {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [توثيق WebdriverIO](https://webdriver.io/)