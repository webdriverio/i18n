---
id: debug-selenium-tests
title: تصحيح أخطاء اختبارات Selenium
description: "صحّح أخطاء اختبارات Selenium WebDriver المكتوبة بلغة JavaScript أو Python مع pytest عبر إعادة تشغيل الصفحة ولقطة الشاشة وطلبات الشبكة ومخرجات وحدة التحكم لكل أمر، على جهازك وفي CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

يمنحك اختبار Selenium الفاشل تتبّعًا للمكدّس (stack trace)، مثل `NoSuchElementException` أو انتظار انتهت مهلته، لكنه لا يُظهر لك كيف بدت الصفحة، ولا الطلب الذي فشل، ولا ما قالته وحدة تحكم المتصفح في تلك اللحظة. تسجّل [WebdriverIO DevTools](/docs/devtools) كل ذلك لكل أمر WebDriver في اختبار Selenium، سواء بلغة JavaScript (‏Mocha أو Jest أو Cucumber أو سكربت عادي) أو Python (‏pytest أو سكربت عادي). استخدم **الوضع المباشر (live mode)** لمشاهدة اختبار فاشل وفحص كل خطوة وإعادة تشغيله على جهازك، و**وضع التتبّع (trace mode)** للاحتفاظ بملف قابل لإعادة التشغيل لكل فشل في CI. لا تحتاج إلى إعادة كتابة اختباراتك أو الانتقال إلى WebdriverIO.

## تصحيح أخطاء اختبار Selenium فاشل في Python باستخدام pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

يثبّت مستخدمو Python الحزمة `selenium-devtools-py` من PyPI، وليس حزمة npm المسماة `@wdio/selenium-devtools`. تتكوّن الحلقة كاملةً من ثلاثة أوامر، وتبقى ملفات اختبارك كما هي:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

يفتح `--devtools` لوحة التحكم أثناء تشغيل الاختبارات. في CI، أضف بدلًا من ذلك `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` للاحتفاظ بتتبّع قابل لإعادة التشغيل لكل اختبار فاشل. اختر **Python** في علامات التبويب أدناه للاطلاع على تفاصيل كل خطوة.

## إعداد DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

ثبّت المحوّل (adapter):

```sh
npm install @wdio/selenium-devtools --save-dev
```

استورده في أعلى ملف الاختبار. مع Mocha وJest وCucumber، هذا السطر الواحد هو كل الإعداد المطلوب؛ إذ يعثر المحوّل على المشغّل واختباراته بنفسه.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

يحتاج المحوّل إلى Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+ و`selenium-webdriver` بالإصدار 4.8 أو أحدث. تجد إعدادات Jest وCucumber والسكربت العادي في صفحة [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

ثبّت المحوّل، ثم الواجهة الخلفية للوحة التحكم مرة واحدة:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

مع pytest لا تضيف شيئًا إلى ملفات اختبارك. هذا اختبار Selenium عادي:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

يحتاج المحوّل إلى Python 3.10+ و`selenium>=4.44` وNode.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+ على `PATH`، لأن الواجهة الخلفية للوحة التحكم تطبيق Node. تجد إعداد السكربت العادي في صفحة [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## تصحيح أخطاء اختبار فاشل على جهازك {#debug-a-failing-test-on-your-machine}

شغّل الاختبار الذي يفشل:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

تُفتح لوحة تحكم DevTools في نافذة متصفح جديدة وتمتلئ بالبيانات أثناء تشغيل الاختبار. عند انتهاء التشغيل:

1. اختر الاختبار الفاشل في الشريط الجانبي. تعرض قائمة **Actions** أوامر WebDriver الخاصة به بترتيب تنفيذها، مع تمييز الأمر الذي فشل.
2. اختر أمرًا. يعرض جزء المتصفح الصفحة كما كانت بعد ذلك الأمر، فترى ما إذا كان العنصر الذي كنت تنتظره موجودًا أو مخفيًا أو مغطّى.
3. استخدم علامات التبويب السفلية لإيجاد السبب:

| تريد أن تعرف | انظر إلى |
| --- | --- |
| الخطأ والسطر الذي أطلقه | **Errors**، ثم **Source** لرؤية شيفرة الاختبار |
| الوسائط التي استُدعي بها الأمر المحدد وما أعاده | **Log** |
| ما إذا كان استدعاء API قد فشل أو أعاد شيئًا غير متوقع | **Network**، ثم اختر طلبًا لرؤية ترويساته وحالته وتوقيته |
| ما إذا كان التطبيق قد سجّل خطأً أو أطلق استثناءً | **Console** |

4. أصلح الاختبار أو التطبيق، ثم انقر ▶ في صف الاختبار لإعادة تشغيل ذلك الاختبار وحده. تبدأ إعادة التشغيل عملية جديدة، فتُنفَّذ شيفرتك المعدّلة، وتُعرض النتائج في النافذة نفسها.

التأكيدات (assertions)، من `node:assert` في JavaScript و`assert` العادي مع pytest، تظهر كصفوف مستقلة تحمل القيمتين المتوقعة والفعلية، فتظهر القيمة الخاطئة في القائمة بجانب الأوامر التي قرأتها.

## تصحيح أخطاء اختبار ينجح محليًا ويفشل في CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

لا توجد شاشة في CI لفتح لوحة التحكم عليها، لذا سجّل تتبّعًا بدلًا من ذلك، واحتفظ فقط بالاختبارات التي فشلت.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

اضبط المحوّل مرة واحدة في وحدة (module) تستوردها ملفات اختبارك، وانتقل إلى وضع التتبّع في CI فقط:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

في كل ملف اختبار، استورد تلك الوحدة بدلًا من `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

تُنفَّذ الوحدة مرة واحدة مهما كان عدد ملفات الاختبار التي تستوردها، وقبل بناء أول driver، وهو الوقت الذي يقرأ فيه المحوّل خياراته.

</TabItem>
<TabItem value="python" label="Python">

مرّر خيارات التتبّع في سطر أوامر CI. تحديد درجة تفصيل (granularity) أو سياسة يفعّل وضع التتبّع تلقائيًا:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

تُكتب التتبّعات في مجلد `test-results/` بجوار ملفات الاختبار. لا يكتب الاختبار الناجح شيئًا، لذا لا يترك التشغيل الناجح بالكامل شيئًا لرفعه. ارفع المجلدات كأداة بناء (build artifact). على GitHub Actions:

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

لفتح التتبّعات، نزّل الأداة (artifact) وفك ضغطها ثم شغّل:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

يعرض [مشغّل التتبّع](/docs/devtools/trace-player) كل اختبار مع نتيجته، والفاشلة أولًا. يحتوي على علامات التبويب نفسها الموجودة في لوحة التحكم، إضافةً إلى التنقل الزمني في DOM، وعلامة التبويب **A11y** وتراكب العناصر، اللذين ينسخان محدِّد موقع (locator) صالحًا لأي عنصر تعامل معه الاختبار، وشريط صور قابل للتمرير للتشغيل. لفتح تتبّع دون تثبيت أي شيء، أفلت المجلد على [trace.webdriver.io](https://trace.webdriver.io)؛ إذ يُقرأ الملف في علامة تبويب متصفحك ولا يُرفع إلى أي مكان.

تُخفي التتبّعات حقول كلمات المرور والترويسات `Authorization` و`Cookie` و`Set-Cookie` افتراضيًا. أضف [أسرارًا](/docs/devtools/dashboard#secret-redaction) لقيم أخرى، مثل رموز API، قبل مشاركة أي تتبّع: الخيار `secrets` في JavaScript، و`--devtools-secret-env <NAME>` مع pytest.

## تصحيح أخطاء اختبار متقلّب {#debug-a-flaky-test}

الاختبار المتقلّب (flaky) يفشل في تشغيل وينجح في التالي. قارن بين التشغيلين بدلًا من قراءة سجلّين جنبًا إلى جنب.

على جهازك، مرّر المؤشر فوق صف الاختبار الفاشل وانقر أيقونة الحشرة والتشغيل بجوار ▶. تحتفظ ميزة [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) بالتشغيل الفاشل، وتعيد تشغيل الاختبار، وتفتح علامة التبويب **Compare** مع محاذاة التشغيلين أمرًا بأمر، بما في ذلك وحدة التحكم والشبكة. ويُميَّز أول أمر يختلفان فيه. يعمل هذا مع JavaScript وPython على حدّ سواء.

في CI، أعد محاولة الاختبارات الفاشلة واحتفظ بتتبّع كل اختبار احتاج إلى إعادة محاولة:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

غيّر السياسة في `test/devtools.js` من القسم السابق:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

ثم شغّل Mocha مع إعادة المحاولات:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

تكتب كل محاولة مجلدها الخاص، مع اللاحقة `-retry1` لإعادة المحاولة، فتتمكن من فتح المحاولة الفاشلة بجوار المحاولة الناجحة. تم التحقق من الاحتفاظ المدرك لإعادة المحاولات مع Mocha؛ أما السياسات الأخرى فمدرجة في قسم [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

لا يعرف محوّل Python رقم المحاولة التي يسجّلها للاختبار، لذا تتصرف السياسات المدركة لإعادة المحاولات مثل `retain-on-failure`: لا يُحتفظ بالاختبار الذي فشل ثم نجح عند إعادة المحاولة. لالتقاط التقلّب في CI، احتفظ بتتبّع كل اختبار في التشغيلات التي تتعقّبه فيها:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## تسليم فشل إلى وكيل برمجة {#hand-a-failure-to-a-coding-agent}

يحتوي كل تتبّع على `transcript.md`، وهو ملخص بصيغة Markdown لأوامر الاختبار مع محدِّداتها وقيمها وأخطائها. وجّه وكيلك إلى تتبّع الاختبار الفاشل واطلب منه قراءة `transcript.md` أولًا، أو انقر **Copy** في علامة التبويب **Transcript** في المشغّل للصق النص والأخطاء الفاشلة في محادثة.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). لم يتمكن المحوّل من العثور على Chrome لفتح نافذة لوحة التحكم فيه. يستمر التشغيل؛ افتح عنوان URL المطبوع في أي متصفح.

**تحاول نافذة لوحة التحكم الفتح في CI.** استخدم وضع التتبّع في CI كما هو موضح أعلاه. للإبقاء على الوضع المباشر دون نافذة، اضبط `openUi: false` في `DevTools.configure()` (JavaScript) أو `DEVTOOLS_OPEN=0` (Python).

**تشغيل Python لا يلتقط شيئًا.** الالتقاط اختياري: مرّر `--devtools` أو `--devtools-trace`، أو اضبط `devtools = true` في إعدادات pytest. تحقق من وجود Node.js على `PATH`، لأن الواجهة الخلفية مطلوبة في وضع التتبّع أيضًا، وشغّل `selenium-devtools backend-path` لمعرفة ما إذا كانت الواجهة الخلفية مثبتة.

**يظهر صفّان لاختبار واحد.** الدالتان `DevTools.startTest()` و`DevTools.endTest()` مخصصتان للسكربتات العادية فقط. مع Mocha أو Jest أو Cucumber يعرف المحوّل مسبقًا أين يبدأ كل اختبار وأين ينتهي؛ احذف هذه الاستدعاءات.

## الخطوات التالية {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): جميع الخيارات لـ JavaScript وPython، وإعدادات Jest وCucumber والسكربت العادي.
- [وضع التتبّع](/docs/devtools/wdio/trace-mode): ما يحتويه التتبّع وكيف تعمل درجة التفصيل والاحتفاظ.
- [مشغّل التتبّع](/docs/devtools/trace-player): علامات تبويب المشغّل واختصارات لوحة المفاتيح والروابط القابلة للمشاركة.
- [اختبار الأجهزة المحمولة](/docs/devtools/mobile): تصحيح أخطاء اختبارات Appium على Android وiOS.
- [تكامل Allure](/docs/devtools/allure): إرفاق التتبّعات بتقرير Allure.