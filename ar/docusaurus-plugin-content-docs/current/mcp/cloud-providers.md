---
id: cloud-providers
title: مزودو الخدمات السحابية
description: "تشغيل جلسات المتصفح والأجهزة المحمولة في WebdriverIO MCP على مزارع الأجهزة السحابية، بما في ذلك بيانات الاعتماد ورفع التطبيقات والأنفاق وإعداد التقارير."
---

يدعم خادم WebdriverIO MCP بشكل أصلي تشغيل جلسات أتمتة المتصفح والأجهزة المحمولة على مزارع الأجهزة السحابية. لا حاجة إلى برامج تشغيل محلية أو محاكيات (emulators أو simulators). هناك خمسة مزودين سحابيين مدعومين:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (المتصفحات) و[App Automate](https://www.browserstack.com/app-automate) (تطبيقات الأجهزة المحمولة)
- **Sauce Labs** — سحابة الأجهزة الحقيقية والمتصفحات الافتراضية من [Sauce Labs](https://saucelabs.com)
- **TestMu AI (المعروف سابقًا باسم LambdaTest)** — سحابة الأجهزة الحقيقية والمتصفحات من [TestMu AI](https://www.testmuai.com)
- **TestingBot** — سحابة الأجهزة الحقيقية وشبكة المتصفحات من [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — جلسات المتصفح والأجهزة المحمولة على مضيف Digital.ai السحابي الخاص بك

يشترك جميع المزودين الخمسة في سير العمل نفسه: تعيين بيانات الاعتماد، ثم رفع تطبيق للأجهزة المحمولة اختياريًا، ثم استدعاء `start_session` مع اسم المزود. الاختلافات، مثل دعم الأنفاق وتسميات التقارير، مدرجة ضمن ملاحظات خاصة بكل مزود. لأي نقطة نهاية W3C WebDriver أخرى، راجع [المزود الخارجي](#external-provider).

## المتطلبات الأساسية {#prerequisites}

عيّن بيانات الاعتماد الخاصة بك كمتغيرات بيئة قبل تشغيل خادم MCP:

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

| المزود       | متغير اسم المستخدم           | متغير مفتاح الوصول        | مكان العثور عليه                                                   |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [إعدادات الحساب](https://www.browserstack.com/accounts/settings)   |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [إعدادات المستخدم](https://app.saucelabs.com/user-settings)        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [إعدادات الحساب](https://accounts.lambdatest.com/detail/profile)   |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [إعدادات الحساب](https://testingbot.com/membership)                |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (المضيف) | `DIGITALAI_ACCESS_KEY`  | حسابك في Digital.ai Testing                                        |

## أتمتة المتصفح {#browser-automation}

شغّل جلسة متصفح على أي مزود سحابي عن طريق تعيين `provider` في `start_session`:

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

يدعم جميع المزودين القيم التالية لـ `browser`: `"chrome"` و`"firefox"` و`"edge"` و`"safari"`. إذا أغفلت `os` / `osVersion`، يستخدم المزود قيمًا افتراضية معقولة (عادةً أحدث إصدار من Linux لجلسات المتصفح).

### قيم نظام التشغيل {#operating-system-values}

تُمرَّر `os` و`osVersion` إلى المزود دون تغيير، لذا استخدم الأسماء التي تستخدمها واجهة برمجة التطبيقات ووثائق ذلك المزود. القيم أصلية خاصة بكل مزود وغير موحدة بين المزودين:

| المزود       | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | استخدم الأسماء التي تدرجها سحابة Digital.ai الخاصة بك | `os: "Windows"`, `osVersion: "11"` |

يرسل BrowserStack كلًا من `os` و`osVersion` كقدرتين (capabilities) منفصلتين. أما Sauce Labs وTestMu وTestingBot وDigital.ai فتدمجهما بمسافة في اسم منصة واحد، فيصبح `macOS` و`15` هو `macOS 15`. ويُحذف `osVersion` إذا كان فارغًا.

### مناطق Sauce Labs {#sauce-labs-regions}

يدعم Sauce Labs مناطق متعددة لمراكز البيانات. عيّن المعامل `region` في `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

القيم المدعومة: `"us-west-1"` و`"eu-central-1"` (الافتراضية) و`"apac-southeast-1"`.

## أتمتة تطبيقات الأجهزة المحمولة {#mobile-app-automation}

يتكون سير عمل الأجهزة المحمولة من ثلاث خطوات، متطابقة عبر جميع المزودين:

### الخطوة 1: ارفع تطبيقك {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

يُرجع كل منها مرجعًا للتطبيق ستستخدمه في `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: قيمة `app_url` بالصيغة `tb://…` التي يُرجعها الرفع، وتُستخدم كما هي حرفيًا
- Digital.ai: `cloud:<name>`

يمكنك اختياريًا تعيين `customId` للحصول على مراجع ثابتة عبر عمليات الرفع:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

بالنسبة لـ Sauce Labs، أضف `region` ليطابق منطقة التخزين الخاصة بك (الافتراضية `"eu-central-1"`).

### الخطوة 2: اعرض التطبيقات المتاحة {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

معاملات اختيارية لجميع المزودين:
- `sortBy`: `"app_name"` أو `"uploaded_at"` (الافتراضي)
- `limit`: الحد الأقصى للنتائج (الافتراضي 20)

يدعم BrowserStack أيضًا `organizationWide: true` لعرض جميع عمليات الرفع الخاصة بالمؤسسة. ويقبل Sauce Labs المعامل `region`.

### الخطوة 3: ابدأ الجلسة {#step-3-start-the-session}

استخدم مرجع التطبيق من `upload_app`، أو `customId`:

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

## النفق المحلي {#local-tunnel}

يدعم BrowserStack وSauce Labs وTestMu وTestingBot نفقًا محليًا بحيث تتمكن الجلسات السحابية من الوصول إلى الخوادم الموجودة على جهازك (localhost، وبيئات الاختبار المرحلية، والخدمات الداخلية). لا يدعم Digital.ai الأنفاق، وليس لـ `tunnel` أي تأثير مع `provider: "digitalai"` أو `provider: "external"`.

يستخدم خادم MCP **معامل `tunnel` موحدًا** يعمل بشكل متطابق عبر المزودين:

### نفق مُدار تلقائيًا (موصى به) {#auto-managed-tunnel-recommended}

يبدأ خادم MCP النفق ويوقفه تلقائيًا:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

قبل جلستك الأولى مع `tunnel: true`، يتولى خادم MCP تنزيل الملف التنفيذي للنفق وتشغيله. إذا أردت التحقق من الإعداد يدويًا، فاقرأ مورد الملف التنفيذي المحلي الخاص بالمزود:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

يتوقف النفق تلقائيًا عند إغلاق الجلسة.

### نفق خارجي {#external-tunnel}

إذا كنت تشغّل النفق بالفعل في عملية منفصلة:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

تُخبر القيمة `"external"` خادم MCP بأن هناك نفقًا قيد التشغيل بالفعل؛ فيعيّن علامات القدرات المناسبة لكنه لا يبدأ أي عملية ولا يوقفها. عيّن `tunnelName` ليطابق النفق قيد التشغيل.

### إعداد النفق يدويًا {#manual-tunnel-setup}

إذا كنت تفضل تشغيل النفق يدويًا، فاقرأ تعليمات الإعداد من مورد MCP الخاص بمزودك ومنصتك. على سبيل المثال:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

يُرجع كل مورد رابط التنزيل، والأوامر الخاصة بكل منصة، وتعليمات تشغيله كخدمة خلفية (daemon).

## إعداد التقارير {#reporting}

ضع وسومًا على الجلسات بتسميات المشروع والبناء (build) والجلسة لتظهر في لوحة تحكم المزود. يعمل هذا بشكل متطابق عبر BrowserStack وSauce Labs وTestMu وTestingBot. يستخدم Digital.ai تسمية الجلسة، أو تسمية المشروع عند عدم تعيينها، كاسم للاختبار؛ ولا يُرسَل `build`.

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

تظهر الجلسات في لوحة تحكم المزود ضمن المشروع والبناء المحددين:
- BrowserStack: [لوحة تحكم Automate](https://automate.browserstack.com)
- Sauce Labs: [نتائج الاختبارات](https://app.saucelabs.com/dashboard/builds)
- TestMu: [لوحة تحكم الأتمتة](https://automation.lambdatest.com)
- TestingBot: [نتائج الاختبارات](https://testingbot.com/members)

## ملاحظات خاصة بكل مزود {#provider-specific-notes}

### BrowserStack {#browserstack}

- جلسات المتصفح: يقبل `os` القيمة `"Windows"` أو `"OS X"`. إصدارات Windows: `"10"` و`"11"`. إصدارات macOS: `"Ventura"` و`"Sonoma"` و`"Sequoia"`.
- واجهة برمجة تطبيقات إدارة التطبيقات: يؤدي `organizationWide: true` في `list_apps` إلى عرض جميع عمليات الرفع الخاصة بالفريق.

### Sauce Labs {#sauce-labs}

- **المناطق مهمة.** المنطقة الافتراضية هي `eu-central-1`. إذا كان حسابك في منطقة مختلفة، فعيّن `region` في `start_session` و`list_apps` و`upload_app` ليتطابق معها.
- تدعم جلسات الأجهزة المحمولة `automationName` (`"XCUITest"` أو `"UiAutomator2"`)؛ والقيم الافتراضية معقولة لكل منصة.
- لا يغيّر `SAUCE_REGION` سوى المنطقة في أمر البدء الذي يُرجعه `wdio://saucelabs/local-binary` (الافتراضي `eu-central-1`). وهو لا يعيّن المنطقة لـ `start_session`؛ مرّر `region` لذلك.
- يُدار نفق Sauce Connect تلقائيًا عبر حزمة npm ‏`saucelabs`. لا حاجة إلى ملف تنفيذي خارجي مع `tunnel: true`.

### TestMu {#testmu}

- اسم المزود هو `"testmu"` في `start_session` و`list_apps` و`upload_app`.
- تتصل جلسات المتصفح بـ `hub.lambdatest.com`؛ وتتصل جلسات الأجهزة المحمولة بـ `mobile-hub.lambdatest.com`؛ ويتم التعامل مع ذلك تلقائيًا.
- يُدار النفق تلقائيًا عبر حزمة npm ‏`@lambdatest/node-tunnel`.
- تجلب إدارة تطبيقات الأجهزة المحمولة تطبيقات Android وiOS عبر استدعاءات API منفصلة، ثم تدمج النتائج.

### TestingBot {#testingbot}

- اسم المزود هو `"testingbot"` في `start_session` و`list_apps` و`upload_app`.
- تتصل جلسات المتصفح والأجهزة المحمولة كلاهما بـ `hub.testingbot.com` على المنفذ 443 (يتم التعامل مع ذلك تلقائيًا).
- تستخدم بيانات الاعتماد `TESTINGBOT_KEY` و`TESTINGBOT_SECRET` (وليس زوج اسم مستخدم/مفتاح وصول كما لدى المزودين الآخرين).
- يُدار النفق تلقائيًا عبر حزمة npm ‏`testingbot-tunnel-launcher` (يتطلب Java 11+).
- لا يوجد معامل للمنطقة — مركز TestingBot عالمي.
- وضع متصفح الأجهزة المحمولة/المحاكي مدعوم: عيّن `platform: "android"` أو `"ios"` مع اسم `browser` (مثل `"chrome"`) بدلًا من `app`.

### Digital.ai {#digitalai}

- **المضيف.** ‏`DIGITALAI_CLOUD_URL` هو مضيفك السحابي. تُزال البادئة (scheme) واللاحقة `/wd/hub` والشرطات المائلة في النهاية، لذا يعمل كل من `https://cloud.example.com` و`cloud.example.com`. تتصل الجلسات بـ `https://<host>/wd/hub` على المنفذ 443.
- **بيانات الاعتماد.** ترسل الجلسات `DIGITALAI_ACCESS_KEY` كقدرة مفتاح الوصول. ويرسله `list_apps` و`upload_app` كرمز Bearer.
- **جلسات المتصفح.** القدرات مسطحة: `digitalai:accessKey` و`browserName` و`digitalai:osName`. يُرسَل `edge` بالقيمة `MicrosoftEdge`. يدمج `digitalai:osName` كلًا من `os` و`osVersion`، فيصبح `os: "Windows"` مع `osVersion: "11"` هو `Windows 11`. تأتي قيمة `digitalai:testName` من `reporting.session`، مع الرجوع إلى `reporting.project`.
- **جلسات الأجهزة المحمولة.** تكون قدرات Digital.ai متداخلة تحت `digitalai:options` (`accessKey` و`testName` و`deviceQuery`). يعيّن المزود `platformName` و`appium:automationName` (‏`XCUITest` لنظام iOS و`UiAutomator2` لنظام Android، ما لم تمرر `automationName`) و`appium:newCommandTimeout` (‏300 افتراضيًا). يُعيَّن إصدار Appium في مشروع Digital.ai، وليس في `start_session`.
- **الأجهزة.** مرّر `deviceQuery` لاستهداف جهاز معين. بدونه، يبني المزود استعلامًا من `platformVersion` و`deviceName`، على سبيل المثال `@os='android' and @version='14' and @name='Pixel 7'`. وبدون أي منهما، لا يُرسَل أي استعلام. تُطابَق الأجهزة الحقيقية افتراضيًا؛ ويختار `deviceQuery: "@emulator='true'"` محاكيًا.
- **التطبيقات.** مرّر `app: "cloud:<name>"` من `upload_app` أو `list_apps`. عند تعيين `browser` على منصة أجهزة محمولة، تعمل الجلسة في وضع متصفح الأجهزة المحمولة ولا حاجة إلى تطبيق.
- **التطبيقات والعرض.** يدعم `list_apps` و`upload_app` القيمة `provider: "digitalai"`. ولا ينطبق `organizationWide` و`region`.
- **لا يوجد نفق.** ليس لـ `tunnel` أي تأثير مع Digital.ai.
- **إعداد التقارير.** عند الإغلاق، يضع المزود علامة على الاختبار بأنه ناجح (Passed) أو فاشل (Failed) في السحابة. إذا أرجع Digital.ai رابط تقرير، فسيعرضه `start_session` بالشكل `Report: <url>`.
- **الإغلاق.** لا تُفصَل الجلسات تلقائيًا أبدًا؛ بل ينهيها `close_session`.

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

## المزود الخارجي {#external-provider}

يشغّل `provider: "external"` جلسة متصفح على أي نقطة نهاية W3C WebDriver، مثل Selenium Grid أو برنامج تشغيل مستقل. يتصل الخادم بنقطة النهاية ويرسل `capabilities` الخاصة بك. ولا يبدأ أو يوقف أي شيء، ولا ينشئ أي نفق.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **نقطة النهاية.** القيمة الافتراضية هي `http://127.0.0.1:4445/`. يرجع كل حقل في `webdriverConfig` إلى قيمته الافتراضية الخاصة: `protocol` ‏`http`، و`hostname` ‏`127.0.0.1`، و`port` ‏`4445`، و`path` ‏`/`.
- **المتصفح.** القيمة الافتراضية لـ `browser` هي `chrome`، وتُرسَل بوصفها `browserName`.
- **القدرات.** تُدمج `capabilities` فوق القيم الافتراضية، لذا تكون الأولوية لقيمك.
- **المنصة.** المتصفح فقط. تُرجع طلبات الأجهزة المحمولة وElectron خطأً.
- **الإغلاق.** يفصل `close_session` الجلسة افتراضيًا، فتستمر الجلسة البعيدة في العمل. مرّر `detach: false` لإنهائها.