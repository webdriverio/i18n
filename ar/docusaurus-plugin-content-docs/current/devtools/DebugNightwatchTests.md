---
id: debug-nightwatch-tests
title: تصحيح أخطاء اختبارات Nightwatch
description: "صحّح أخطاء اختبارات Nightwatch.js دون تغييرها، من خلال إعادة تشغيل الصفحة ولقطة الشاشة وطلبات الشبكة ومخرجات وحدة التحكم لكل أمر، على جهازك وفي CI."
---

يخبرك اختبار Nightwatch الفاشل بالأمر أو التأكيد الذي تعطّل، لكنه لا يخبرك كيف كانت الصفحة تبدو، أو أي طلب فشل، أو ما الذي قالته وحدة تحكم المتصفح في تلك اللحظة. تسجّل [WebdriverIO DevTools](/docs/devtools) كل ذلك لكل أمر من أوامر Nightwatch، من خلال إدخال واحد في إعدادات Nightwatch ودون أي تغيير في ملفات الاختبار. استخدم **الوضع المباشر (live mode)** لمشاهدة اختبار فاشل وفحص كل خطوة وإعادة تشغيله على جهازك، و**وضع التتبّع (trace mode)** للاحتفاظ بملف قابل لإعادة التشغيل للإخفاقات في CI. يعمل مع واجهتَي `describe`/`it` وexports-object في Nightwatch ومع Cucumber، في متصفحات سطح المكتب والجوال وفي تطبيقات Appium. لا يحتوي التطبيق الأصلي (native) على صفحة أو وحدة تحكم متصفح، لذا تسجّل DevTools هناك لقطة الشاشة وشجرة العناصر لكل خطوة بدلاً من ذلك؛ راجع [اختبار الجوال](/docs/devtools/mobile).

## إعداد DevTools

ثبّت المحوّل (adapter):

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

أضفه إلى إعداداتك بوصفه `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

يتيح `'goog:loggingPrefs'` للمحوّل قراءة طلبات الشبكة من Chrome. ويتيح `webSocketUrl: true` له تحميل مسجّل الصفحة الخاص به قبل تشغيل السكربتات الخاصة بكل صفحة، بحيث تكون الصفحة المُعاد تشغيلها دقيقة مباشرةً بعد التنقّل. يتطلب المحوّل Node.js 22.23.4+ أو 24.22.1+ أو 26.12.1+ وNightwatch 3 أو أحدث. بالنسبة إلى Cucumber، سجّل أيضاً الخطافات (hooks) الخاصة به كما هو موضّح في صفحة [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

تبقى اختباراتك كما هي. هذا اختبار Nightwatch عادي:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## تصحيح اختبار فاشل على جهازك

شغّل الاختبار الذي يفشل:

```sh
npx nightwatch tests/login.js
```

تُفتح لوحة تحكم DevTools في نافذة متصفح جديدة وتمتلئ أثناء تشغيل الاختبار. يظل التشغيل مفتوحاً بعد انتهاء الاختبارات حتى تتمكن من الاطلاع على النتائج؛ أغلق نافذة لوحة التحكم لإنهائه. ثم:

1. اختر الاختبار الفاشل في الشريط الجانبي. تعرض قائمة **Actions** أوامره بالترتيب الذي نُفّذت به، ويكون الأمر الذي فشل مُعلَّماً.
2. اختر أمراً. يعرض جزء المتصفح الصفحة كما كانت بعد ذلك الأمر، حتى تتمكن من معرفة ما إذا كان العنصر الذي توقعته موجوداً أو مخفياً أو مغطّى.
3. استخدم علامات التبويب السفلية لإيجاد السبب:

| ما تريد معرفته | أين تنظر |
| --- | --- |
| الخطأ والسطر الذي أطلقه | **Errors**، ثم **Source** لرؤية شيفرة الاختبار |
| الوسائط التي استُدعي بها الأمر المحدد وما أعاده | **Log** |
| ما إذا كان استدعاء API قد فشل أو أعاد شيئاً غير متوقع | **Network**، ثم اختر طلباً لرؤية ترويساته وحالته وتوقيته |
| ما إذا كان التطبيق قد سجّل خطأً أو أطلق استثناءً | **Console** |

4. أصلح الاختبار أو التطبيق، ثم انقر على ▶ في صف الاختبار لإعادة تشغيل ذلك الاختبار فقط. تبدأ إعادة التشغيل Nightwatch من جديد بإعداداتك، لذا فهي تشغّل شيفرتك المعدّلة، وتعرض النتائج في النافذة نفسها.

تظهر فحوصات `browser.assert` و`browser.verify`، بما فيها فحوصات `.not`، كصفوف مستقلة تحمل القيم المتوقعة والفعلية.

## تصحيح اختبار ينجح محلياً لكنه يفشل في CI

لا توجد في CI شاشة لفتح لوحة تحكم عليها، لذا سجّل تتبّعاً (trace) بدلاً من ذلك. انتقل إلى وضع التتبّع في CI فقط:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

يكتب هذا تتبّعاً واحداً لكل جلسة متصفح في مجلد `test-results/` بجوار اختباراتك. بالنسبة إلى سيناريوهات Cucumber وواجهة exports-object، يمكنك كتابة تتبّع واحد لكل اختبار والاحتفاظ بالفاشلة منها فقط:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

مع واجهة `describe`/`it`، يُشير Nightwatch إلى بدء الاختبار مرة واحدة فقط لكل ملف، لذا يغطي التتبّع لكل اختبار الملف بأكمله ويُسمّى باسم أول اختبار فيه. احتفظ هناك بالإعداد الافتراضي وهو تتبّع واحد لكل جلسة.

ارفع المجلدات كأداة بناء (build artifact). على GitHub Actions:

```yaml title=".github/workflows/test.yml"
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

لفتح التتبّعات، نزّل الأداة (artifact) وفك ضغطها وشغّل:

```sh
npx show-trace test-results/
```

يعرض [مشغّل التتبّع](/docs/devtools/trace-player) كل تتبّع مع نتيجته، بدءاً بالإخفاقات. يحتوي على علامات التبويب نفسها الموجودة في لوحة التحكم، بالإضافة إلى السفر عبر الزمن في DOM، وعلامة التبويب **A11y** وتراكب العناصر، اللذين ينسخان محدِّد CSS يمكنك لصقه في أمر Nightwatch، وشريط صور قابل للتمرير للتشغيل. لفتح تتبّع دون تثبيت أي شيء، أفلت المجلد على [trace.webdriver.io](https://trace.webdriver.io)؛ يُقرأ الملف داخل علامة تبويب متصفحك ولا يُرفع إلى أي مكان.

تُخفي التتبّعات افتراضياً حقول كلمات المرور وترويسات `Authorization` و`Cookie` و`Set-Cookie`. أضف الخيار [`secrets`](/docs/devtools/dashboard#secret-redaction) لقيم أخرى، مثل رموز API، قبل مشاركة التتبّع.

## تصحيح اختبار متقلّب (flaky)

يفشل الاختبار المتقلّب في تشغيل وينجح في التشغيل التالي. قارن بين التشغيلين بدلاً من قراءة سجلّين جنباً إلى جنب.

على جهازك، مرّر المؤشر فوق صف الاختبار الفاشل وانقر على أيقونة الحشرة والتشغيل بجوار ▶. تحتفظ ميزة [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) بالتشغيل الفاشل، وتعيد تشغيل الاختبار، وتفتح علامة التبويب **Compare** مع محاذاة التشغيلين أمراً بأمر. يُبرَز أول أمر يختلفان فيه، إلى جانب القيم المتوقعة والمستلَمة للتأكيد.

في CI، يعيد الخيار `--retries` في Nightwatch تشغيل الاختبار داخل التشغيل نفسه دون إبلاغ المحوّل، لذا لا يمكن الاحتفاظ بتتبّع لمجرد أن الاختبار احتاج إلى إعادة محاولة: فالاختبار الذي فشل ثم نجح يُحتسب ناجحاً. لالتقاط التقلّب في CI، احتفظ بكل تتبّع في التشغيلات التي تبحث فيها عنه: اترك `tracePolicy` دون تحديد، ليحتفظ وضع التتبّع بكل شيء، كما في أول إعداد لـ CI أعلاه.

## تسليم الإخفاق إلى وكيل برمجة

يحتوي كل تتبّع على `transcript.md`، وهو ملخص بصيغة Markdown لأوامر الاختبار مع محدِّداتها وقيمها وأخطائها. وجّه وكيلك إلى تتبّع الاختبار الفاشل واطلب منه قراءة `transcript.md` أولاً، أو انقر على **Copy** في علامة التبويب **Transcript** في المشغّل للصق النص والأخطاء الفاشلة في محادثة.

## استكشاف الأخطاء وإصلاحها

**علامة التبويب Network فارغة.** أضف `'goog:loggingPrefs': { performance: 'ALL' }` إلى `desiredCapabilities` كما هو موضّح في الإعداد. للحصول على رسائل وحدة التحكم وطلبات الشبكة لحظة حدوثها، مرّر أيضاً `bidi: true` إلى `nightwatchDevtools()` مع `webSocketUrl: true` في القدرات (capabilities).

**يظهر في السجل `Could not find nightwatch config` و`test rerun will be unavailable`.** يبدأ زرّا ▶ وPreserve & Rerun تشغيل Nightwatch من جديد بملف إعداداتك، لذا يجب أن يعثر المحوّل عليه. فهو يستخدم الملف المُمرَّر مع `--config` (أو `-c`)، وإلا فأول ملف `nightwatch.conf.*` في المجلد الحالي أو في مجلد أعلى منه. مرّر `--config` أو شغّل Nightwatch من مجلد في مستوى ملف الإعدادات أو أدنى منه.

**لا ينتهي التشغيل بعد انتهاء الاختبارات.** في الوضع المباشر، ينتظر التشغيل أن تغلق نافذة لوحة التحكم. اضغط Ctrl+C لإنهائه مع إبقاء النافذة مفتوحة، أو استخدم وضع التتبّع في CI.

## الخطوات التالية

- [Nightwatch DevTools](/docs/devtools/nightwatch): جميع الخيارات، وإعداد Cucumber، وتسجيلات الشاشة، والتقاط BiDi.
- [وضع التتبّع](/docs/devtools/wdio/trace-mode): ما يحتويه التتبّع وكيف تعمل الدقّة (granularity) والاحتفاظ.
- [مشغّل التتبّع](/docs/devtools/trace-player): علامات تبويب المشغّل، واختصارات لوحة المفاتيح، والروابط القابلة للمشاركة.
- [اختبار الجوال](/docs/devtools/mobile): تصحيح أخطاء اختبارات Appium على Android وiOS.