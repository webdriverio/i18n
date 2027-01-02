---
id: configuration
title: الإعدادات
description: "إعداد خادم WebdriverIO MCP، بما في ذلك خيارات الجلسة والمتصفح والأجهزة المحمولة ومزودي الخدمات السحابية واكتشاف العناصر وAppium."
---

توثّق هذه الصفحة جميع خيارات الإعداد لخادم WebdriverIO MCP.

## إعدادات خادم MCP {#mcp-server-configuration}

يتم إعداد خادم MCP من خلال ملفات الإعداد أو الأوامر.

### الإعداد الأساسي {#basic-configuration}

عدّل ملف إعداد MCP الخاص بك (مثل `./.mcp.json`) وأضف ما يلي:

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

## متغيرات البيئة {#environment-variables}

يقرأ الخادم هذه المتغيرات من البيئة التي تشغّله.

| المتغير                | القيمة الافتراضية       | الوصف                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | غير مُعيَّن         | اضبطه على `all` لعرض جميع الأدوات منذ بدء التشغيل. افتراضيًا، تبقى الأدوات التي لا تنطبق على منصة الجلسة الحالية، والأدوات الموجودة في المجموعات الاختيارية، مخفية حتى تبدأ جلسة مطابقة أو يستدعي العميل `enable_tools`. استخدم `all` للعملاء الذين يتجاهلون تغييرات قائمة الأدوات.    |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | القيمة الافتراضية لـ `networkLogs` في `start_session`: `none` أو `failures` أو `all`. تتجاوزها وسيطة `networkLogs` في الاستدعاء. تؤدي القيمة غير الصالحة إلى فشل بدء تشغيل الخادم.                                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | المجلد الخاص بمجموعة وثائق WebdriverIO المخزنة مؤقتًا والمستخدمة بواسطة `query_docs` وموارد `wdio://docs/*`.                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | اسم المضيف لخادم Appium المحلي، بدون بروتوكول.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | منفذ خادم Appium المحلي.                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | المسار الأساسي لخادم Appium المحلي.                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | بروتوكول خادم Appium المحلي.                                                                                                                                                                                                                                                         |

يتجاوز `appiumConfig` في `start_session` قيم `APPIUM_*` لتلك الجلسة.

## خيارات الجلسة {#session-options}

تُمرَّر جميع خيارات الجلسة إلى أداة `start_session`. توجد أداة موحدة واحدة لجلسات المتصفح والأجهزة المحمولة؛ ويحدد المعامل `platform` نوع الجلسة.

### الخيارات المشتركة {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

المنصة المراد أتمتتها. راجع [خيارات جلسة Electron](#electron-session-options) للقيمة `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

مكان تشغيل الجلسة. استخدم اسم مزود خدمة سحابية للأجهزة البعيدة؛ يتطلب كل منها متغيرات البيئة الخاصة به. استخدم `external` لأي نقطة نهاية W3C WebDriver. راجع [مزودو الخدمات السحابية](./cloud-providers) لمزيد من التفاصيل.

</Option>
## خيارات جلسة المتصفح {#browser-session-options}

خيارات جلسات `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

المتصفح المراد تشغيله.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

إصدار المتصفح. لمزودي الخدمات السحابية فقط (الافتراضي: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

نظام التشغيل لجلسات المتصفح لدى مزودي الخدمات السحابية. القيم خاصة بكل مزود وتُمرَّر دون تغيير؛ راجع [قيم نظام التشغيل](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

تشغيل المتصفح في الوضع الخفي (headless) بدون نافذة مرئية. اضبطه على `false` لرؤية المتصفح.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **النطاق:** `400` - `3840`

العرض الأولي لنافذة المتصفح بالبكسل.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **النطاق:** `400` - `2160`

الارتفاع الأولي لنافذة المتصفح بالبكسل.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

عنوان URL المراد الانتقال إليه فور بدء تشغيل المتصفح. أكثر كفاءة من استدعاء `start_session` ثم `navigate` بشكل منفصل.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

الارتباط بنسخة Chrome موجودة بدلًا من تشغيل نسخة جديدة. استخدمه بعد `launch_chrome` للاتصال عبر CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

إعدادات اتصال التصحيح البعيد لـ Chrome. ينطبق فقط عند `attach: true`.

</Option>
## خيارات جلسة الأجهزة المحمولة {#mobile-session-options}

خيارات جلسات `platform: "ios"` أو `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

اسم الجهاز أو المحاكي (simulator أو emulator).

**أمثلة:**
-   محاكي iOS: `"iPhone 16"`، `"iPad Air (5th generation)"`
-   محاكي Android: `"Pixel 7"`، `"Nexus 5X"`
-   جهاز حقيقي: اسم الجهاز كما يظهر في نظامك

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

إصدار نظام تشغيل الجهاز/المحاكي (مثل `"18.0"` لنظام iOS، و`"14"` لنظام Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

مشغّل الأتمتة. القيمة الافتراضية هي `XCUITest` لنظام iOS و`UiAutomator2` لنظام Android.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

المعرّف الفريد للجهاز. مطلوب لأجهزة iOS الحقيقية (معرّف مكوّن من 40 حرفًا).

**العثور على UDID:**
-   **iOS:** وصّل الجهاز، وافتح Finder، وانقر على الجهاز ← الرقم التسلسلي (انقر لإظهار UDID)
-   **Android:** شغّل `adb devices` في الطرفية

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

مسار ملف التطبيق المراد تثبيته وتشغيله.

**الصيغ المدعومة:**
-   محاكي iOS: مجلد `.app`
-   جهاز iOS حقيقي: ملف `.ipa`
-   Android: ملف `.apk`

يجب إما توفير `appPath`، أو استخدام `noReset: true` للاتصال بتطبيق قيد التشغيل بالفعل.

</Option>
### `app` {#app}

<Option type="string" required="No">

عنوان URL للتطبيق لدى مزود الخدمة السحابية (`bs://...` لـ BrowserStack، و`storage:filename=` لـ Sauce Labs، و`lt://...` لـ TestMu، وapp_url لـ TestingBot، و`cloud:<name>` لـ Digital.ai) أو `customId`. يُستخدم بدلًا من `appPath` لجلسات الأجهزة المحمولة السحابية.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

النشاط (Activity) المراد انتظاره عند تشغيل التطبيق. إذا لم يُحدَّد، يُستخدم النشاط الرئيسي/نشاط التشغيل للتطبيق.

**مثال:** `"com.example.app.MainActivity"`

</Option>
### خيارات حالة الجلسة {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

الحفاظ على حالة التطبيق بين الجلسات. عند `true`:
-   يتم الحفاظ على بيانات التطبيق (حالة تسجيل الدخول، التفضيلات، إلخ)
-   ستقوم الجلسة **بفك الارتباط** بدلًا من الإغلاق (يبقى التطبيق قيد التشغيل)
-   يمكن استخدامه بدون `appPath` للاتصال بتطبيق قيد التشغيل بالفعل

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

إعادة تعيين التطبيق بالكامل قبل الجلسة:
-   iOS: يلغي تثبيت التطبيق ثم يعيد تثبيته
-   Android: يمسح بيانات التطبيق وذاكرته المؤقتة

اضبط `fullReset: false` مع `noReset: true` للحفاظ على حالة التطبيق بالكامل.

</Option>
### مهلة الجلسة {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

المدة (بالثواني) التي سينتظرها Appium لأمر جديد قبل إنهاء الجلسة. زِدها لجلسات التصحيح الأطول.

</Option>
### المعالجة التلقائية {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

منح أذونات التطبيق تلقائيًا عند التثبيت/التشغيل (الكاميرا، الميكروفون، الموقع، إلخ).

:::note Android فقط
يؤثر هذا الخيار بشكل أساسي على Android. يجب التعامل مع أذونات iOS بشكل مختلف بسبب قيود النظام.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

قبول تنبيهات النظام (مربعات الحوار) تلقائيًا أثناء الأتمتة ("السماح بالإشعارات؟"، إلخ).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

رفض تنبيهات النظام بدلًا من قبولها. له الأولوية على `autoAcceptAlerts` عند `true`.

</Option>
### اتصال خادم Appium {#appium-server-connection}

تجاوز اتصال خادم Appium لكل جلسة على حدة باستخدام `appiumConfig`:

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

اتصال خادم Appium. القيم الافتراضية مأخوذة من متغيرات البيئة `APPIUM_*`، أو `{ host: "127.0.0.1", port: 4723, path: "/" }` عندما لا تكون مُعيَّنة.

</Option>
## خيارات جلسة Electron {#electron-session-options}

خيارات جلسات `platform: "electron"`. يعمل Electron محليًا فقط (`provider: "local"`)، ويدير الخادم دورة حياته: لا يمكن الارتباط بجلسات Electron، ولا يمكن لـ `close_session` فك ارتباطها.

وجّه الجلسة إلى التطبيق باستخدام `electronRootDir`، أو باستخدام `capabilities` التي تحتوي على `wdio:electronServiceOptions` مع `appBinaryPath` أو `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

جذر المشروع المستخدم لاكتشاف إعدادات Electron Builder أو Forge. مطلوب ما لم تضبط `capabilities` القيمة `wdio:electronServiceOptions` مع `appBinaryPath` أو `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

مخطط URI بدون النقطتين (على سبيل المثال `myapp`) الذي يستخدمه `trigger_electron_deeplink`. يُخزَّن بأحرف صغيرة.

</Option>
## خيارات مزودي الخدمات السحابية {#cloud-provider-options}

### بيانات الاعتماد {#credentials}

يتطلب كل مزود خدمة سحابية متغيرات البيئة الخاصة به:

| المزود     | متغير اسم المستخدم            | متغير مفتاح الوصول       |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (المضيف) | `DIGITALAI_ACCESS_KEY`    |

اضبط هذه المتغيرات قبل بدء تشغيل خادم MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

منطقة مركز بيانات Sauce Labs. يُتجاهل للمزودين الآخرين.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

تفعيل توجيه النفق المحلي لجلسات مزودي الخدمات السحابية (للوصول إلى localhost وبيئات الاختبار المرحلية والخدمات الداخلية). تقوم BrowserStack وSauce Labs وTestMu وTestingBot فقط بتشغيل الأنفاق؛ لا يدعم Digital.ai الأنفاق، لذا لا يكون لهذا الخيار أي تأثير هناك.

-   `true` — تشغيل النفق تلقائيًا قبل الجلسة وإيقافه عند الإغلاق
-   `"external"` — النفق قيد التشغيل بالفعل خارجيًا؛ يضبط فقط العلامات المناسبة للمزود

قبل استخدام `true`، اقرأ مورد الملف التنفيذي المحلي للمزود (`wdio://browserstack/local-binary` أو `wdio://saucelabs/local-binary` أو `wdio://testmu/local-binary` أو `wdio://testingbot/local-binary`) للحصول على تعليمات الإعداد الخاصة بنظام التشغيل والبنية لديك.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

اسم معرّف النفق. مطلوب عند `tunnel: "external"` لمطابقة النفق قيد التشغيل. عند `tunnel: true`، يُنشأ اسم فريد تلقائيًا إذا لم يُقدَّم.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

تسميات الجلسة لدى مزود الخدمة السحابية والتي تظهر في لوحة التحكم الخاصة به. يعمل بشكل متطابق عبر BrowserStack وSauce Labs وTestMu وTestingBot. يستخدم Digital.ai تسمية الجلسة، أو تسمية المشروع عند عدم تعيينها، كاسم للاختبار؛ ولا تُرسَل `build`.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

تفعيل تسجيل التتبع. عند إغلاق الجلسة، أو عندما يستبدلها استدعاء لاحق لـ `start_session`، يكتب الخادم ملف zip متوافقًا مع Playwright إلى `.trace/` في مجلد العمل، باسم `<timestamp>-<id8>.zip`. حيث `<timestamp>` هو وقت ISO مع استبدال `:` و`.` بـ `-`، و`<id8>` هي أول ثمانية أحرف من معرّف الجلسة. راجع [عرض التتبعات](#viewing-traces).

</Option>
## خيارات اكتشاف العناصر {#element-detection-options}

خيارات أداة `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

إرجاع العناصر المرئية في منطقة العرض الحالية فقط. اضبطه على `true` لتقليل النتائج في الصفحات الطويلة.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

تضمين عناصر الحاويات/التخطيط في النتائج:

**حاويات Android:** `ViewGroup`، `FrameLayout`، `LinearLayout`، `RelativeLayout`، `ConstraintLayout`، `ScrollView`، `RecyclerView`

**حاويات iOS:** `View`، `StackView`، `CollectionView`، `ScrollView`، `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

تضمين إحداثيات المربع المحيط بالعنصر (x، y، العرض، الارتفاع) في الاستجابة.

</Option>
### ترقيم الصفحات {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

الحد الأقصى لعدد العناصر المُرجعة.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

عدد العناصر المراد تخطيها قبل إرجاع النتائج.

**مثال:** الحصول على العناصر من 21 إلى 40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## خيارات شجرة إمكانية الوصول {#accessibility-tree-options}

خيارات أداة `get_accessibility_tree`، والتي تُعرض فقط لجلسات Electron. تستخدم المتصفحات `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

الحد الأقصى لعدد العُقد المُرجعة.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

عدد العُقد المراد تخطيها لترقيم الصفحات.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

التصفية حسب أدوار إمكانية وصول محددة.

**الأدوار الشائعة:** `button`، `link`، `textbox`، `checkbox`، `radio`، `heading`، `img`، `listitem`

**مثال:** الحصول على الأزرار والروابط فقط:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## لقطة الشاشة {#screenshot}

لا تأخذ أداة `get_screenshot` أي معاملات. تتم معالجة لقطات الشاشة تلقائيًا:

| التحسين  | القيمة    | الوصف                                       |
| ------------- | -------- | ------------------------------------------------- |
| الحد الأقصى للأبعاد | 2000px   | يتم تصغير الصور الأكبر من 2000px         |
| الحد الأقصى لحجم الملف | 1MB      | يتم ضغط الصور لتبقى أقل من 1MB           |
| الصيغة        | PNG/JPEG | PNG بأقصى ضغط؛ JPEG إذا لزم الأمر لتقليل الحجم |

## عرض التتبعات {#viewing-traces}

`wdio-show-trace` هو ملف تنفيذي (bin) ضمن حزمة `@wdio/mcp`. يقدّم ملف zip تتبع واحدًا على منفذ محلي ويفتحه في عارض التتبع على [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

بدون تحديد مسار، يفتح أحدث ملف `.zip` في `./.trace` حسب وقت التعديل. اضغط Ctrl+C لإيقاف الخادم.

## سلوك الجلسة {#session-behavior}

### أنواع الجلسات {#session-types}

| النوع       | الوصف          | فك الارتباط التلقائي                              |
| ---------- | -------------------- | ---------------------------------------- |
| `browser`  | جلسة متصفح      | لا                                       |
| `electron` | جلسة تطبيق Electron | لا                                       |
| `ios`      | جلسة تطبيق iOS      | نعم (إذا كان `noReset: true` أو لا يوجد `appPath`) |
| `android`  | جلسة تطبيق Android  | نعم (إذا كان `noReset: true` أو لا يوجد `appPath`) |

### الجلسات المسماة {#named-sessions}

يمكن للخادم تشغيل عدة جلسات في وقت واحد. لكل جلسة معرّف جلسة، ويمكن أن يكون لها اسم أيضًا.

-   امنح الجلسة اسمًا عبر `name` في `start_session` أو `attach_session`. يجب أن تكون الأسماء فريدة بين الجلسات النشطة.
-   يستبدل `onExisting: "close"` (الافتراضي) الجلسة النشطة. ويترك `onExisting: "keep"` الجلسات الموجودة قيد التشغيل. لا تصبح الجلسة المُحتفَظ بها هي الافتراضية عندما توجد جلسة افتراضية بالفعل، لذا استهدفها بالاسم.
-   مرّر `session` (اسمًا أو معرّف جلسة) إلى أي أداة لاستهداف تلك الجلسة. بدونه، تعمل الأداة على الجلسة الافتراضية.
-   تبدأ النتائج الصادرة عن استدعاء مُستهدَف، أو عن أي استدعاء أثناء وجود أكثر من جلسة نشطة، بـ `[session: <name> (<id8>)]`. وتظهر الجلسات غير المسماة بـ `[session: <id8>]`.
-   تُرجع الأداة التي لا تنطبق على منصة الجلسة خطأً لتلك الجلسة.
-   تبقى الأسماء فقط طوال فترة تشغيل عملية الخادم.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### فك الارتباط مقابل الإغلاق {#detach-vs-close}

| الإجراء     | `detach: false` (إغلاق)      | `detach: true` (فك الارتباط)                      |
| ---------- | ---------------------------- | -------------------------------------------- |
| المتصفح    | يغلق المتصفح بالكامل    | يُبقي المتصفح قيد التشغيل، ويقطع اتصال WebDriver |
| تطبيق الجوال | ينهي التطبيق               | يُبقي التطبيق قيد التشغيل في حالته الحالية           |
| حالة الاستخدام   | بداية نظيفة للجلسة التالية | الحفاظ على الحالة، الفحص اليدوي            |

## اعتبارات الأداء {#performance-considerations}

### أتمتة المتصفح {#browser-automation}

-   **الوضع الخفي (headless)** أسرع لكنه لا يعرض العناصر المرئية
-   **أحجام النوافذ الأصغر** تقلل وقت التقاط لقطات الشاشة
-   **اكتشاف العناصر** مُحسَّن بتنفيذ سكربت واحد
-   **تحسين لقطات الشاشة** يُبقي الصور أقل من 1MB لمعالجة فعّالة

### أتمتة الأجهزة المحمولة {#mobile-automation}

-   **تحليل مصدر الصفحة بصيغة XML** يستخدم استدعاءين HTTP فقط (مقابل أكثر من 600 لاستعلامات العناصر التقليدية)
-   **محددات Accessibility ID** هي الأسرع والأكثر موثوقية
-   **محددات XPath** هي الأبطأ؛ استخدمها فقط كملاذ أخير
-   **ترقيم الصفحات** (`limit` و`offset`) يقلل استهلاك الرموز (tokens) للشاشات التي تحتوي على عناصر كثيرة

### نصائح لاستهلاك الرموز (Tokens) {#token-usage-tips}

| الإعداد                    | التأثير                                              |
| -------------------------- | --------------------------------------------------- |
| `inViewportOnly: true`     | يستبعد العناصر خارج الشاشة، مما يقلل حجم الاستجابة |
| `includeContainers: false` | يستبعد عناصر التخطيط (ViewGroup، إلخ)          |
| `includeBounds: false`     | يحذف بيانات x/y/العرض/الارتفاع                         |
| `limit` مع ترقيم الصفحات    | معالجة العناصر على دفعات بدلًا من معالجتها كلها دفعة واحدة  |

## إعداد خادم Appium {#appium-server-setup}

قبل استخدام أتمتة الأجهزة المحمولة، تأكد من إعداد Appium بشكل صحيح.

### الإعداد الأساسي {#basic-setup}

```sh
# Install Appium globally
npm install -g appium

# Install drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Start the server
appium
```

### إعداد مخصص للخادم {#custom-server-configuration}

```sh
# Start with custom host and port
appium --address 0.0.0.0 --port 4724

# Start with logging
appium --log-level debug

# Start with specific base path
appium --base-path /wd/hub
```

### التحقق من التثبيت {#verify-installation}

```sh
# Check installed drivers
appium driver list --installed

# Check Appium version
appium --version

# Test connection
curl http://localhost:4723/status
```

## استكشاف أخطاء الإعداد وإصلاحها {#troubleshooting-configuration}

### خادم MCP لا يبدأ التشغيل {#mcp-server-not-starting}

1. تحقق من تثبيت npm/npx: `npm --version`
2. جرّب التشغيل يدويًا: `npx @wdio/mcp`
3. تحقق من سجلات أداة التشغيل (harness) الخاصة بك بحثًا عن أخطاء

### مشكلات الاتصال بـ Appium {#appium-connection-issues}

1. تحقق من أن Appium قيد التشغيل: `curl http://localhost:4723/status`
2. تحقق من أن `appiumConfig` في `start_session` يطابق إعدادات خادم Appium
3. تأكد من أن جدار الحماية يسمح بالاتصالات على منفذ Appium

### الجلسة لا تبدأ {#session-wont-start}

1. **المتصفح:** تأكد من تثبيت المتصفح المستهدف
2. **iOS:** تحقق من توفر Xcode والمحاكيات
3. **Android:** تحقق من `ANDROID_HOME` ومن أن المحاكي قيد التشغيل
4. راجع سجلات خادم Appium للحصول على رسائل خطأ مفصلة

### انتهاء مهلة الجلسات {#session-timeouts}

إذا كانت الجلسات تنتهي مهلتها أثناء التصحيح:
1. زِد قيمة `newCommandTimeout` عند بدء الجلسة
2. استخدم `noReset: true` للحفاظ على الحالة بين الجلسات
3. استخدم `detach: true` عند الإغلاق لإبقاء التطبيق قيد التشغيل