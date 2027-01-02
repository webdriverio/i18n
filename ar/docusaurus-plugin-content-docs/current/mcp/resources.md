---
id: resources
title: الموارد
description: "اقرأ حالة الجلسة المباشرة وسجل الجلسات وتفاصيل إعداد مزودي الخدمات السحابية من خلال موارد wdio:// للقراءة فقط في خادم WebdriverIO MCP."
---

توفر موارد MCP وصولاً للقراءة فقط إلى حالة الجلسة المباشرة. وعلى عكس الأدوات، يسحب نموذج الذكاء الاصطناعي الموارد متى شاء؛ فهي لا تنفذ أي إجراءات. تستخدم جميع الموارد مخطط URI ‏`wdio://`.

## متى تستخدم الموارد مقابل الأدوات {#when-to-use-resources-vs-tools}

- **الموارد** — الحالة المحيطة التي تتغير أثناء تفاعلك: العناصر الحالية، ولقطة الشاشة، وملفات تعريف الارتباط (cookies)، وشجرة إمكانية الوصول. اقرأها قبل تنفيذ أي إجراء لفهم ما يظهر على الشاشة.
- **الأدوات** — الإجراءات التي تغير الحالة: النقر، والتنقل، وتعيين القيمة.

فضّل استخدام `wdio://session/current/elements` بدلاً من `get_screenshot` لاكتشاف العناصر؛ فهو يعيد محددات (selectors) جاهزة للاستخدام ويستهلك عدداً أقل بكثير من الرموز (tokens).

## سجل الجلسات {#session-history}

### `wdio://sessions` {#wdiosessions}

فهرس بجميع جلسات المتصفح والتطبيقات مع البيانات الوصفية وعدد الخطوات.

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

سجل خطوات بصيغة JSON للجلسة النشطة حالياً. يحتوي على جميع خطوات الأتمتة المسجلة مع أسماء الأدوات والمعاملات والطوابع الزمنية.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

شيفرة WebdriverIO بلغة JavaScript مولّدة للجلسة النشطة حالياً. تُولَّد تلقائياً من الخطوات المسجلة. الصقها في ملف اختبار WebdriverIO لإعادة تشغيل الجلسة.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

سجل الخطوات لجلسة محددة حسب المعرّف. قالب URI — استبدل `{sessionId}` بالمعرّف من `wdio://sessions`.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

شيفرة WebdriverIO بلغة JavaScript مولّدة لجلسة محددة حسب المعرّف. قالب URI — استبدل `{sessionId}` بالمعرّف من `wdio://sessions`.

## حالة الصفحة المباشرة (الجلسة الحالية) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

العناصر القابلة للتفاعل في الصفحة الحالية. يعيد محددات جاهزة للاستخدام، ونص العناصر، ومعلومات الظهور.

**هذا هو المورد الأساسي لفهم ما يظهر على الشاشة.** اقرأه قبل النقر أو الكتابة. فهو أسرع بكثير وأقل تكلفة من لقطة الشاشة.

للتصفية المتقدمة (منفذ العرض فقط، والحاويات، والمربعات المحيطة، والترقيم)، استخدم أداة `get_elements` بدلاً من ذلك.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

شجرة إمكانية الوصول للصفحة الحالية. تعيد جميع العقد افتراضياً مع سمات الدور والاسم والمحدد والحالة. للمتصفح فقط. على الأجهزة المحمولة، استخدم `wdio://session/current/elements`.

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

للحصول على نتائج مُصفّاة (حسب الدور، مع الترقيم)، استخدم أداة `get_accessibility_tree`. وهي متاحة فقط لجلسات Electron؛ أما في المتصفحات، فاستخدم `snapshot`.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

لقطة شاشة للصفحة أو الشاشة الحالية كصورة مُرمّزة بصيغة base64. يتم تغيير حجمها تلقائياً (بحد أقصى 2000 بكسل) وضغطها (بحد أقصى 1 ميغابايت).

استخدمها للتحقق المرئي أو لتصحيح أخطاء التخطيط. لاكتشاف العناصر، فضّل استخدام `wdio://session/current/elements`.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

جميع ملفات تعريف الارتباط لجلسة المتصفح الحالية.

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

جميع علامات تبويب المتصفح المفتوحة في الجلسة الحالية. للمتصفح فقط.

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

استخدمه قبل `switch_tab` للعثور على المعرّف (handle) أو الفهرس المستهدف.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

سياقات الأتمتة المتاحة (NATIVE_APP، WEBVIEW). للأجهزة المحمولة فقط.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

سياق الأتمتة النشط حالياً. للأجهزة المحمولة فقط.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

حالة دورة حياة التطبيق لمعرّف حزمة معين. للأجهزة المحمولة فقط. قالب URI — استبدل `{bundleId}` بمعرّف حزمة iOS أو اسم حزمة Android.

يعيد إحدى القيم التالية:
- `0` — غير مثبت
- `1` — غير قيد التشغيل
- `2` — قيد التشغيل في الخلفية (معلّق)
- `3` — قيد التشغيل في الخلفية
- `4` — قيد التشغيل في الواجهة

للحصول على مخرجات بأسماء الحالات، استخدم أداة `get_app_state` بدلاً من ذلك.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

تجاوز الموقع الجغرافي الحالي للجهاز الذي تم تعيينه بواسطة `set_geolocation`.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

سجلات الجلسة الحالية. يعيد رسائل وحدة تحكم المتصفح واستثناءات JavaScript (جلسات Chromium)، أو مخرجات logcat ‏(Android)، أو سجلات الأعطال/syslog ‏(iOS).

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

الإمكانات (capabilities) الخام التي أعادها خادم WebDriver أو Appium للجلسة الحالية. استخدمها لتصحيح الأخطاء؛ فهي تعرض القيم الفعلية التي قبلها برنامج التشغيل، بما في ذلك القيم الافتراضية التي طبقها مزود الخدمة السحابية أو Appium.

## مزودو الخدمات السحابية {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

رابط تنزيل خاص بالمنصة وتعليمات إعداد الخدمة الخلفية (daemon) للملف التنفيذي BrowserStack Local. اقرأه قبل استخدام `tunnel: true` أو `tunnel: "external"` مع `provider: "browserstack"`؛ فهو يحتوي على الأوامر الدقيقة لنظام التشغيل والمعمارية الخاصين بك.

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

رابط تنزيل خاص بالمنصة وتعليمات إعداد الخدمة الخلفية لـ Sauce Connect Proxy. اقرأه قبل استخدام `tunnel: "external"` مع `provider: "saucelabs"`؛ أما مع `tunnel: true` فإن SDK يدير Sauce Connect تلقائياً.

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

رابط تنزيل خاص بالمنصة وتعليمات إعداد الخدمة الخلفية لـ TestMu Tunnel. مطلوب فقط مع `tunnel: "external"` و`provider: "testmu"` — أما مع `tunnel: true` فإن SDK يدير النفق تلقائياً عبر `@lambdatest/node-tunnel`.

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

رابط التنزيل وتعليمات إعداد الخدمة الخلفية لـ TestingBot Tunnel. النفق عبارة عن ملف Java JAR متعدد المنصات (يتطلب Java 11 أو أحدث). مطلوب فقط مع `tunnel: "external"` و`provider: "testingbot"` — أما مع `tunnel: true` فإن SDK يدير النفق تلقائياً عبر `testingbot-tunnel-launcher`.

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

## توثيق WebdriverIO {#webdriverio-documentation}

تقدّم موارد التوثيق وثائق WebdriverIO الرسمية. يتم جلب المحتوى من `https://webdriver.io/llms-full.txt` وتخزينه مؤقتاً محلياً؛ ويمكن نقل ذاكرة التخزين المؤقت باستخدام `WDIO_MCP_CACHE_DIR`. استخدم هذه الموارد عندما لا يكون المقتطف من `query_docs` كافياً.

### `wdio://docs/index` {#wdiodocsindex}

جميع صفحات التوثيق كأسطر مفصولة بعلامات جدولة (tab): العنوان، ومسار المصدر، والمعرّف النصي (slug). ابحث عن العنوان الدقيق هنا قبل البحث باستخدام `query_docs`، ثم اقرأ الصفحة عبر `wdio://docs/page/{slug}`. تُحذف الصفحات التي ليس لها مسار في موقع التوثيق، لأنها أقسام من صفحات حزم تابعة لجهات خارجية وليس لها معرّف نصي.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

قالب URI: استبدل `{slug}` بمعرّف نصي من `wdio://docs/index`. يعيد الصفحة بصيغة markdown، مقتطعة عند 40,000 حرف مع ملاحظة. المعرّف النصي هو مسار الصفحة بدون `/` البادئة، مع استبدال كل `/` متبقية بـ `~`. على سبيل المثال، يصبح `/docs/appium.md` هو `docs~appium.md`. يعيد المعرّف النصي غير المعروف رسالة نصية عادية.