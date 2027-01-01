---
id: debug-webdriverio-tests
title: تصحيح أخطاء اختبارات WebdriverIO
description: "اكتشف سبب فشل اختبار WebdriverIO، سواء على جهازك أو في CI فقط، من خلال إعادة تشغيل الصفحة ولقطة الشاشة وطلبات الشبكة ومخرجات وحدة التحكم لكل خطوة باستخدام DevTools."
---

يخبرك اختبار WebdriverIO الفاشل بالأمر أو التأكيد الذي تعطّل، لكنه لا يخبرك كيف بدت الصفحة، أو أي طلب فشل، أو ماذا قالت وحدة تحكم المتصفح في تلك اللحظة. تسجّل [WebdriverIO DevTools](/docs/devtools) كل ذلك لكل أمر. استخدم **الوضع المباشر (live mode)** لمشاهدة اختبار فاشل وفحص كل خطوة وإعادة تشغيله على جهازك، و**وضع التتبع (trace mode)** للاحتفاظ بملف قابل لإعادة التشغيل لكل حالة فشل في CI. يعمل مع Mocha وJasmine وCucumber، في متصفحات سطح المكتب والهواتف المحمولة وفي تطبيقات Appium. لا يحتوي التطبيق الأصلي (native app) على صفحة أو وحدة تحكم متصفح، لذا تسجّل DevTools هناك لقطة الشاشة وشجرة العناصر لكل خطوة بدلاً من ذلك؛ راجع [اختبار الهواتف المحمولة](/docs/devtools/mobile).

## إعداد DevTools

ثبّت الخدمة:

```sh
npm install @wdio/devtools-service --save-dev
```

أضفها إلى ملف الإعدادات:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

تحتاج الخدمة إلى Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+ وجلسة متصفح تدعم WebDriver BiDi (Chrome 114+، Firefox 130+)، والتي يفعّلها WebdriverIO تلقائياً. جميع الخيارات موجودة في صفحة [WebdriverIO DevTools](/docs/devtools/wdio).

## تصحيح اختبار فاشل على جهازك

شغّل ملف المواصفات (spec) الذي يفشل:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

تُفتح لوحة تحكم DevTools في نافذة متصفح جديدة وتمتلئ بالبيانات أثناء تشغيل الاختبار. عند انتهاء التشغيل:

1. حدّد الاختبار الفاشل في الشريط الجانبي. تعرض قائمة **Actions** أوامره بالترتيب الذي نُفّذت به، ويكون الأمر الذي فشل مميّزاً.
2. حدّد أمراً. تعرض لوحة المتصفح الصفحة كما كانت بعد ذلك الأمر، بحيث يمكنك معرفة ما إذا كان العنصر الذي توقعته موجوداً أو مخفياً أو مغطّى.
3. استخدم علامات التبويب السفلية للعثور على السبب:

| ما تريد معرفته | أين تنظر |
| --- | --- |
| الخطأ والسطر الذي تسبب فيه | **Errors**، ثم **Source** لرؤية كود الاختبار |
| الوسائط التي استُدعي بها الأمر المحدد وما أعاده | **Log** |
| ما إذا فشل استدعاء API أو أعاد شيئاً غير متوقع | **Network**، ثم حدّد طلباً لعرض ترويساته وحالته وتوقيته |
| ما إذا سجّل التطبيق خطأً أو ألقى استثناءً | **Console** |

4. أصلح الاختبار أو التطبيق، ثم انقر على ▶ في صف الاختبار لإعادة تشغيل ذلك الاختبار فقط. تبدأ إعادة التشغيل عملية اختبار جديدة، لذا فهي تشغّل الكود الذي عدّلته، وتُعرض نتائجها في النافذة نفسها.

للتوقف عند نقطة معيّنة في الاختبار وتجربة الأوامر يدوياً بدلاً من ذلك، استخدم [`browser.debug()`](/docs/debugging#the-debug-command).

## تصحيح اختبار ينجح محلياً لكنه يفشل في CI

لا توجد في CI شاشة لفتح لوحة تحكم عليها، لذا سجّل تتبعاً (trace) بدلاً من ذلك. انتقل إلى وضع التتبع في CI فقط، واحتفظ فقط بالاختبارات التي فشلت:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

في نهاية كل عامل (worker)، تطبع الخدمة مسار كل تتبع احتفظت به:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

تُكتب التتبعات في مجلد `test-results/` بجوار ملف إعدادات WebdriverIO، أو داخل `outputDir` إذا قمت بتعيينه. لا يكتب الاختبار الناجح أي شيء، لذا لا يترك التشغيل الناجح شيئاً للرفع. ارفع المجلد كعنصر بناء (build artifact). على GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

لفتح التتبعات، نزّل العنصر (artifact) وفك ضغطه ثم شغّل:

```sh
npx show-trace test-results/
```

يسرد [مشغّل التتبع](/docs/devtools/trace-player) كل اختبار مع نتيجته، مع عرض حالات الفشل أولاً. يحتوي على علامات التبويب نفسها الموجودة في لوحة التحكم، بالإضافة إلى التنقل الزمني في DOM، وعلامة التبويب **A11y** لنسخ محدِّد (selector) يعمل، وشريط صور (filmstrip) قابل للتمرير للتشغيل. لفتح تتبع دون تثبيت أي شيء، أفلت المجلد على [trace.webdriver.io](https://trace.webdriver.io)؛ إذ يُقرأ الملف داخل علامة تبويب متصفحك ولا يُرفع إلى أي مكان.

تُخفي التتبعات حقول كلمات المرور والترويسات `Authorization` و`Cookie` و`Set-Cookie` افتراضياً. أضف الخيار [`secrets`](/docs/devtools/dashboard#secret-redaction) لقيم أخرى، مثل رموز API، قبل مشاركة أي تتبع.

## تصحيح اختبار متقلّب (flaky)

يفشل الاختبار المتقلّب في تشغيل وينجح في التشغيل التالي. قارن بين التشغيلين بدلاً من قراءة سجلّين جنباً إلى جنب.

على جهازك، مرّر المؤشر فوق صف الاختبار الفاشل وانقر على أيقونة الحشرة والتشغيل بجوار ▶. تحتفظ ميزة [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) بالتشغيل الفاشل، وتعيد تشغيل الاختبار، وتفتح علامة التبويب **Compare** مع محاذاة التشغيلين أمراً بأمر. يُميَّز أول أمر يختلفان عنده، إلى جانب القيم المتوقعة والمستلمة للتأكيد.

في CI، أعد محاولة الاختبارات الفاشلة مرة واحدة، وغيّر السياسة من القسم السابق بحيث تحتفظ أيضاً بكل اختبار احتاج إلى إعادة محاولة:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

تكتب كل محاولة مجلدها الخاص، على سبيل المثال `test-results/login_e2e-logs-in-chrome/trace.zip` للمحاولة الأولى و`test-results/login_e2e-logs-in-chrome-retry1/trace.zip` لإعادة المحاولة، بحيث يمكنك فتح المحاولة الفاشلة بجوار المحاولة التي نجحت. تعمل إعادات المحاولة المعيّنة عبر `specFileRetries` في عامل جديد ولا تُتتبّع كإعادات محاولة؛ استخدم إعادات المحاولة الخاصة بإطار العمل (`mochaOpts.retries` أو `cucumberOpts.retry`). السياسات الأخرى مدرجة ضمن [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## تسليم حالة فشل إلى وكيل برمجة

يحتوي كل تتبع على `transcript.md`، وهو ملخص بصيغة Markdown لأوامر الاختبار مع محدِّداتها وقيمها وأخطائها. وجّه وكيلك إلى مجلد الاختبار الفاشل واطلب منه قراءة `transcript.md` أولاً، أو انقر على **Copy** في علامة التبويب **Transcript** في المشغّل للصق النص والأخطاء الفاشلة في محادثة. عيّن `traceFormat: 'ndjson-directory'` لكتابة التتبع كملفات عادية يستطيع الوكيل قراءتها دون فك الضغط. تغطي صفحة [وكلاء الذكاء الاصطناعي](/docs/ai-agents) بقية هذا الإعداد.

## استكشاف الأخطاء وإصلاحها

**المجلد `test-results/` فارغ بعد تشغيل فاشل.** تحقق من أن المهمة تعمل مع تعيين `CI`، حتى تختار الإعدادات أعلاه وضع التتبع، وابحث عن السطر `DevTools trace saved to` في المخرجات. مع `tracePolicy: 'retain-on-failure'`، يُحتسب الاختبار الذي فشل ثم نجح في إعادة المحاولة على أنه ناجح ولا يُحتفظ به؛ استخدم `'retain-on-failure-and-retries'` للاحتفاظ به.

**علامة التبويب Network فارغة لتطبيق أصلي.** لا يحتوي التطبيق الأصلي على صفحة لقراءة الطلبات منها، ولا يوفّر Appium دعم WebDriver BiDi. التقط حركة مرور التطبيق باستخدام الإضافة appium-interceptor، التي تعمل على Android مع Appium 3، كما هو موضح في [شبكة التطبيق الأصلي](/docs/devtools/mobile#native-app-network). بالنسبة لجلسات Appium، عيّن أيضاً `'wdio:enforceWebDriverClassic': true` في كتلة الإمكانيات (capabilities).

## الخطوات التالية

- [وضع التتبع](/docs/devtools/wdio/trace-mode): جميع خيارات التتبع، بما في ذلك الدقة والاحتفاظ ولقطات الشاشة والفيديو.
- [مشغّل التتبع](/docs/devtools/trace-player): علامات تبويب المشغّل واختصارات لوحة المفاتيح والروابط القابلة للمشاركة.
- [اختبار الهواتف المحمولة](/docs/devtools/mobile): تصحيح اختبارات Appium على Android وiOS.
- [التكامل مع Allure](/docs/devtools/allure): إرفاق التتبعات بتقرير Allure.
- [تصحيح الأخطاء](/docs/debugging): `browser.debug()` ونقاط التوقف في بيئة التطوير (IDE) والتحليل (profiling).