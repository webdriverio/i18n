---
id: debug-appium-tests
title: تصحيح أخطاء اختبارات Appium
description: "سجّل تشغيل اختبار Appium خطوة بخطوة، مع لقطة شاشة وشجرة عناصر التطبيق بعد كل خطوة تغيّر الشاشة، وأعد تشغيله بعد فشله، على Android وiOS، على جهازك وفي CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

يمنحك اختبار Appium الفاشل رسالة خطأ، مثل `NoSuchElementError` أو انتظار انتهت مهلته، لكنه لا يُظهر ما كانت تعرضه الشاشة أو العناصر التي كانت عليها في تلك اللحظة. تسجّل [WebdriverIO DevTools](/docs/devtools) تشغيل اختبار Appium خطوة بخطوة: كل أمر مع وسائطه ونتيجته، وبعد كل أمر يمكن أن يغيّر الشاشة (نقرة، أو كتابة، أو سحب)، لقطة شاشة، وفي التطبيق الأصلي، شجرة العناصر التي كانت لدى التطبيق في تلك النقطة. تعيد تشغيل التسجيل بعد انتهاء التشغيل، فتتمكن من معرفة سبب فشل الاختبار دون تشغيله مرة أخرى. تعمل مع WebdriverIO وSelenium (JavaScript) وNightwatch وPython مع عميل Appium، على Android وiOS، للتطبيقات الأصلية والتطبيقات الهجينة ومتصفحات الأجهزة المحمولة. تعمل على جهازك وفي CI الخاص بك، والتسجيل ملف تحتفظ به.

## ما يحتويه التسجيل {#what-a-recording-contains}

| الجلسة | تحتوي كل خطوة على |
| --- | --- |
| **تطبيق أصلي** | الأمر، ولقطة الشاشة الخاصة به، وشجرة العناصر وشجرة إمكانية الوصول المقروءتين من مصدر صفحة التطبيق |
| **متصفح محمول** (Chrome على Android، وSafari على iOS) | الأمر، ولقطة الشاشة الخاصة به، وDOM الصفحة، والكونسول، وطلبات الشبكة |
| **تطبيق هجين** | الخطوات الأصلية كتطبيق. في WebdriverIO، خطوات webview كصفحة، دون بيانات العناصر لكل خطوة؛ أما المحوّلات الأخرى فتسجّل خطوات webview كخطوات أصلية |

لا يحتوي التطبيق الأصلي على DOM أو كونسول، ولا يوفّر Appium أحداث الشبكة. لعرض طلبات تطبيق Android أصلي، أضف الإضافة appium-interceptor كما هو موضح في [شبكة التطبيق الأصلي](/docs/devtools/mobile#native-app-network). تحتوي صفحة [اختبار الأجهزة المحمولة](/docs/devtools/mobile) على القائمة الكاملة لما يلتقطه كل محوّل.

## إعداد DevTools {#set-up-devtools}

يسجّل الإعداد أدناه في **وضع التتبع** (trace mode): يكتب تتبعًا واحدًا قابلًا لإعادة التشغيل لكل اختبار ويحتفظ فقط بالاختبارات التي فشلت (يكتب Nightwatch تتبعًا واحدًا لكل جلسة ويحتفظ بها جميعًا). وضع التتبع هو الوضع الذي تحصل فيه الخطوات الأصلية على شجرة عناصرها. شغّل Appium كما تفعل عادةً؛ تفترض الأمثلة أنه يستمع على `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

الخيار `'wdio:enforceWebDriverClassic': true` مطلوب لأن دعم BiDi في Appium لا يطبّق كل الأوامر التي تستخدمها DevTools. جميع الخيارات موجودة في صفحة [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

اضبط المحوّل في وحدة تستوردها ملفات الاختبار قبل أن تنشئ المشغّل (driver):

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

تعمل Mocha وJest وCucumber دون أي إعداد إضافي. جميع الخيارات موجودة في صفحة [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

اضبط `browserName: null` للتطبيق الأصلي، وإلا فسيملأ Nightwatch القيمة بـ Firefox. يكتب هذا تتبعًا واحدًا لكل جلسة؛ أما التتبعات لكل اختبار والاحتفاظ بها فموضّحة في [تصحيح أخطاء اختبارات Nightwatch](/docs/devtools/debug-nightwatch-tests). جميع الخيارات موجودة في صفحة [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

مع pytest لا تحتاج إلى إضافة أي شيء في ملفات الاختبار. اختبار Appium عادي:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

تُمرَّر خيارات التتبع في سطر الأوامر في القسم التالي. يحتاج المحوّل إلى Python 3.10+ وNode.js على `PATH` لكاتب التتبع. جميع الخيارات موجودة في صفحة [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

بالنسبة إلى iOS، استخدم `'appium:automationName': 'XCUITest'` وملف `.app` الخاص بتطبيقك أو معرّف الحزمة (bundle id). إعداد الجهاز وإصدارات المشغّلات وAppium 3 أو 4 مشروحة في [المتطلبات المسبقة](/docs/devtools/mobile#prerequisites).

## إعادة تشغيل اختبار Appium فاشل خطوة بخطوة {#replay-a-failed-appium-test-step-by-step}

شغّل الاختبار الذي يفشل:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

يُكتب تتبع كل اختبار فاشل في مجلد `test-results/`: بجوار ملف إعداد WebdriverIO (أو داخل `outputDir` إن كنت قد ضبطته)، وبجوار ملفات الاختبار بالنسبة إلى المحوّلات الأخرى. مع الأمثلة أعلاه، افتحه في مشغّل التتبع من جذر المشروع:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

يعرض المشغّل التسجيل داخل إطار الجهاز الذي جرى التشغيل عليه:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

ثم:

1. اختر الاختبار الفاشل. تُدرج أوامر Appium الخاصة به تحته بالترتيب الذي نُفّذت به، ويُميَّز الأمر الذي فشل.
2. تنقّل بين الأوامر، أو اسحب على الخط الزمني أسفل الشاشة. تعرض الشاشة لقطة الشاشة الملتقطة بعد الأمر المحدد. لا تلتقط عمليات القراءة والانتظار والبحث عن العناصر لقطة خاصة بها: بل تعرض اللقطة الخاصة بآخر أمر كان يمكن أن يغيّر الشاشة. لذلك فإن الانتظار الذي انتهت مهلته يُظهر التطبيق كما كان عند بدء الانتظار، لا عند توقفه.
3. استخدم اللوحات الموجودة على الحافة اليمنى لإيجاد السبب:

| تريد أن تعرف | انظر إلى |
| --- | --- |
| الخطأ والسطر الذي أطلقه | **Errors**، ثم **Source** لرؤية شيفرة الاختبار |
| ما إذا كان العنصر الذي بحثت عنه موجودًا على الشاشة، وتحت أي معرّف أو تسمية | **A11y**، شجرة عناصر التطبيق عند الأمر المحدد |
| الوسائط التي استُدعي بها الأمر وما أعاده | **Log** |
| الطلبات التي أرسلها التطبيق (متصفح محمول، أو تطبيق Android أصلي مع appium-interceptor) | **Network** |

المحدِّد الذي يفشل برسالة "element not found" بينما تُظهر لقطة الشاشة العنصر يعني عادةً أن معرّف العنصر أو تسميته أو نصه يختلف عن المحدِّد؛ يُظهر تبويب **A11y** ما يعرضه التطبيق فعليًا. تظهر المحدِّدات هناك بصيغة Appium، مثل `android=new UiSelector()…` أو `-ios predicate string:…`.

لفتح تتبع دون تثبيت أي شيء، أسقط المجلد على [trace.webdriver.io](https://trace.webdriver.io)؛ يُقرأ الملف في تبويب متصفحك ولا يُرفع إلى أي مكان.

## إعادة تشغيل اختبار يفشل في CI فقط {#replay-a-test-that-fails-only-in-ci}

يعمل الإعداد نفسه في CI، حيث لا يمكن فتح أي نافذة. ارفع مجلدات `test-results/` كعنصر بناء (build artifact) وافتحها كما سبق؛ مع `retain-on-failure`، لا يترك التشغيل الناجح شيئًا لرفعه. على GitHub Actions:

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

أضف [الأسرار](/docs/devtools/dashboard#secret-redaction) لكلمات المرور ورموز API وغيرها من القيم قبل مشاركة التتبع.

## تصحيح أخطاء اختبار Appium غير مستقر {#debug-a-flaky-appium-test}

يفشل الاختبار غير المستقر في تشغيل وينجح في التشغيل التالي، غالبًا لأن عنصرًا لم يكن قد ظهر على الشاشة بعد، أو لأن رسمًا متحركًا كان لا يزال قيد التشغيل، أو لأن لوحة المفاتيح غطّت الهدف. احتفظ بالمحاولة الفاشلة بجوار محاولة ناجحة وقارن خطواتهما.

مع WebdriverIO أو Selenium تحت Mocha، أعد محاولة الاختبارات الفاشلة مرة واحدة وغيّر السياسة للاحتفاظ بكل اختبار احتاج إلى إعادة محاولة:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

تكتب كل محاولة مجلدها الخاص، مع اللاحقة `-retry1` لإعادة المحاولة. افتح كليهما وابحث عن أول خطوة تختلف فيها لقطات الشاشة أو شجرة العناصر. لا تعرف محوّلات Python وNightwatch أي محاولة تسجّلها، لذا احتفظ بكل تتبع في التشغيلات التي تتعقب فيها عدم الاستقرار: `--devtools-trace-policy on` تحت pytest. يحتفظ إعداد Nightwatch أعلاه بالفعل بكل تتبع.

## مشاهدة التشغيل مباشرة {#watch-a-run-live}

احذف `mode: 'trace'` (أو خيارات `--devtools-trace-*` تحت pytest، ومرّر `--devtools` بدلًا منها) لفتح لوحة تحكم DevTools أثناء تشغيل الاختبار. تعرض كل أمر ولقطة الشاشة الخاصة به لحظة حدوثه. لا تُسجَّل شجرة العناصر لكل خطوة إلا في وضع التتبع.

## تسليم الفشل إلى وكيل برمجة {#hand-a-failure-to-a-coding-agent}

يحتوي كل تتبع على `transcript.md`، وهو ملخص بصيغة Markdown لأوامر الاختبار مع محدِّداتها وقيمها وأخطائها. وجّه وكيلك إلى تتبع الاختبار الفاشل واطلب منه قراءة `transcript.md` أولًا، أو انقر على **Copy** في تبويب **Transcript** في المشغّل. تغطي صفحة [وكلاء الذكاء الاصطناعي](/docs/ai-agents) بقية هذا الإعداد.

## الخطوات التالية {#next-steps}

- [اختبار الأجهزة المحمولة](/docs/devtools/mobile): ما يلتقطه كل محوّل على Android وiOS، وشبكة التطبيق الأصلي، وأمثلة الأجهزة المحمولة القابلة للتشغيل.
- [وضع التتبع](/docs/devtools/wdio/trace-mode): كل خيارات التتبع، بما في ذلك الدقة (granularity) والاحتفاظ.
- [مشغّل التتبع](/docs/devtools/trace-player): تبويبات المشغّل واختصارات لوحة المفاتيح والروابط القابلة للمشاركة.