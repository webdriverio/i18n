---
id: selenium
title: Selenium DevTools
description: "أضف واجهة تصحيح الأخطاء DevTools إلى اختبارات Selenium WebDriver المكتوبة بلغة JavaScript أو Python مع أي مشغّل اختبارات، وفعّل وضع التتبع."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

محوّل Selenium WebDriver لأداة [WebdriverIO DevTools](https://github.com/webdriverio/devtools)، لتصحيح أخطاء اختبارات Selenium المكتوبة بلغة **JavaScript** أو **Python** مع أي مشغّل اختبارات: لوحة معلومات حية وملفات تتبع قابلة لإعادة العرض تتضمن لكل خطوة لقطة الشاشة والصفحة وطلبات الشبكة ووحدة التحكم (console).

تعمل JavaScript مع **Mocha** أو **Jest** أو **Cucumber** أو سكربت عادي - إذ تكتشف الإضافة المشغّل تلقائيًا وتربط حدود الاختبارات وفقًا لذلك. وتعمل Python مع **pytest** أو سكربت عادي، ولا تحتاج تحت pytest إلى أي تغيير في ملفات اختباراتك على الإطلاق.

لمعرفة سبب فشل اختبار ما، سواء على جهازك أو في CI فقط، اتبع [تصحيح أخطاء اختبارات Selenium](/docs/devtools/debug-selenium-tests). هذه الصفحة هي المرجع لكل إعداد وخيار.

اختر لغتك من علامات التبويب أدناه؛ وسيبقى اختيارك ساريًا في بقية الصفحة.

## التثبيت

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

يتطلب Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+ و`selenium-webdriver` بالإصدار 4.8 أو أحدث. يحتاج ترميز تسجيل الشاشة بصيغة `.webm` إلى وجود `ffmpeg` في `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**يتطلب Python 3.10+ و`selenium>=4.44`.** كلاهما مُعلَن في البيانات الوصفية للحزمة، لذا يفرضهما pip بدلًا من أن تكتشف تبويب Network فارغًا أثناء التشغيل. يشترك التقاط الشبكة عبر واجهة أحداث BiDi العامة التي أعاد selenium توليدها في الإصدار 4.44؛ وقد أُزيل الاتصال الخاص الذي حلّت محله في الإصدار نفسه، والإصدار 4.44 هو ما يحدد الحد الأدنى لـ Python.

ثم ثبّت الواجهة الخلفية (backend)، مرة واحدة:

```bash
selenium-devtools install-backend
```

لا يستطيع pip فعل ذلك نيابةً عنك: فحزمة wheel لا تملك خطافًا للتثبيت، والواجهة الخلفية حزمة Node. إن تخطّيت هذه الخطوة فستظل عمليات التشغيل تعمل، مع الرجوع إلى جلب `@wdio/devtools-backend` باستخدام `npx` عند أول استخدام. يكلّف هذا البديل رحلة ذهاب وإياب إلى السجل في كل تشغيل، ويفشل في منتصف الجلسة إذا رفض وكيلٌ (proxy) الحزمة. يخبرك `selenium-devtools backend-path` ما إذا كانت الواجهة الخلفية مثبتة، ويعيد `install-backend --force` تثبيت نسخة معطوبة، ويزيلها `uninstall-backend`. يتم التثبيت تحت `$XDG_CACHE_HOME` (الافتراضي `~/.cache`).

وجود `chromedriver` في `PATH` لا يطابق إصدار Chrome لديك يعطّل كل تشغيل لـ Selenium؛ وإن لم يوجد أي منه في `PATH` فإن Selenium Manager يحدد نسخة مطابقة.

</TabItem>
</Tabs>

## الإعداد

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

الحد الأدنى هو استيراد واحد، `import '@wdio/selenium-devtools'`، في ملف الاختبار. تحت Mocha وJest وCucumber لا يلزم شيء آخر؛ فاستدعاء `DevTools.configure(...)` اختياري ويغيّر القيم الافتراضية فقط.

كل كتلة أدناه هي **مثال كامل جاهز للنسخ واللصق** يتضمن استدعاء `DevTools.configure(...)`. اختر المشغّل الذي تستخدمه، وضع المقتطف في مشروعك، وشغّله.

### Mocha

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

شغّله:

```bash
mocha --timeout 60000 tests/example.test.js
```

> بديل: تخطَّ الاستيراد في كل ملف واستخدم `mocha --require @wdio/selenium-devtools` لتحميل الإضافة مرة واحدة للتشغيل بأكمله. ستظل بحاجة إلى استدعاء `DevTools.configure(...)` مرة واحدة في مكان ما إن أردت خيارات غير افتراضية.

### Jest

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

شغّله (يحتاج ESM إلى العلم التجريبي):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber

يعني التخطيط المقسّم لـ Cucumber وجود ثلاثة ملفات صغيرة - واحد لتحميل الإضافة، وواحد لـ World/الخطافات، وواحد لتعريفات الخطوات.

`features/support/setup.js` - تحميل الإضافة وضبطها مرة واحدة:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - دورة حياة المشغّل (driver):

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - اربط ملف الإعداد **أولًا** حتى تعدّل الإضافة Selenium قبل تشغيل أي خطوة:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

شغّله:

```bash
cucumber-js --config cucumber.json
```

### سكربت Node عادي (بدون مشغّل اختبارات)

إذا شغّلت `node tests/google.test.js` مباشرةً فلا يوجد مشغّل يمكن للإضافة أن ترتبط به تلقائيًا. افتراضيًا تحصل على اختبار واحد باسم "Selenium Session" في لوحة المعلومات يمثّل السكربت بأكمله: عند انتهاء السكربت يُغلَق على أنه ناجح (أو يحتفظ بالحالة التي كانت لديه مسبقًا) وتُنهى مجموعته، فتعرض لوحة المعلومات التشغيل على أنه منتهٍ. والسكربت الذي يُنهي مشغّله ويبني آخر يظل ذلك الاختبار الواحد نفسه. للحصول على حدّ اختبار مُسمّى، استدعِ `DevTools.startTest` / `endTest` حول عملك؛ فالاختبار المفتوح بـ `startTest` يُغلَق باستدعائك أنت لـ `endTest`، وليس عند انتهاء السكربت:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // اختياري - يسمّي صف الاختبار

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> استخدم `startTest` / `endTest` لسكربتات Node العادية فقط. تحت Mocha / Jest / Cucumber تعرف الإضافة مسبقًا متى يبدأ كل اختبار وينتهي - واستدعاؤهما يدويًا سيُنشئ صفوفًا مكررة.

</TabItem>
<TabItem value="python" label="Python">

### pytest

لا يُضاف شيء إلى ملفات اختباراتك - إذ تُكتشف الإضافة تلقائيًا، ويفعّلها علمٌ للتشغيل:

```bash
pytest --devtools tests/              # لوحة معلومات حية
pytest --devtools-trace tests/        # اكتب أرشيف تتبع بدلًا من ذلك (يتضمن --devtools)
```

أو ثبّت الاختيار في المشروع، حتى لا يضطر أحد إلى تذكّر العلم:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # أرشيف تتبع بدلًا من لوحة معلومات
# devtools_trace_granularity = "test"            # ... أرشيف واحد لكل اختبار
# devtools_trace_policy = "retain-on-failure"    # ... مع الاحتفاظ بما فشل فقط
```

يقبل ملف `pytest.ini` الذي يحتوي على قسم `[pytest]` المفاتيح نفسها. يُغطّى إعدادا التتبع في [كم أرشيفًا، وأيها يُحتفظ به](#how-many-archives-and-which-ones-to-keep).

الالتقاط اختياري دائمًا - يجب ألا يغيّر تثبيت الحزمة أبدًا سلوك مجموعة اختبارات قائمة. كل ما يختلف هو *كيف* تعلن موافقتك:

| طريقة التفعيل | النطاق |
|---|---|
| `--devtools` / `--devtools-trace` | هذا التشغيل |
| `devtools` / `devtools_trace` في `[tool.pytest.ini_options]` | هذا المشروع |
| `DEVTOOLS_ENABLE=1` (أو `DEVTOOLS_PORT=<n>`، الذي يتصل أيضًا بلوحة معلومات تعمل مسبقًا) | هذه الصدفة (shell) - لـ CI |

الأعلى يفوز: سطر الأوامر، ثم ini، ثم البيئة. يُوقف `pytest -o devtools=false` الإعداد الافتراضي للمشروع لتشغيل واحد، ولهذا لا يوجد `--no-devtools`. يختار `DEVTOOLS_TRACE=1` وضع التتبع لكنه **لا** يفعّل الالتقاط بمفرده، لذا فإن تصديره لسكربتاتك الخاصة لا يلتقط أبدًا تشغيل pytest لم تطلبه.

في الوضع الحي تُفتح لوحة المعلومات في نافذة متصفح مخصصة و**تبقى مفتوحة بعد التشغيل** حتى تتمكن من فحص ما حدث؛ أغلقها (أو اضغط `Ctrl-C`) للإنهاء. يبقى نوعان من التشغيل دون التقاط حتى عند التفعيل: `--collect-only`، حيث لا يُنفَّذ شيء، والتشغيل الذي لم يجمع أي اختبارات - وإلا لأوقف مسارٌ مكتوب خطأً طرفيتك أمام لوحة معلومات فارغة.

### سكربت Python عادي (بدون مشغّل اختبارات)

سطران حول كود Selenium الموجود لديك:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # افتح لوحة المعلومات والتقط كل أمر
# devtools.enable(trace=True)         # أو: اكتب trace.zip ولا تفتح أي نافذة

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # أبقِ الواجهة مفتوحة للفحص (لا يفعل شيئًا إن لم تكن هناك نافذة مفتوحة)
devtools.disable()
```

إذا تعذّر تشغيل الواجهة الخلفية أو الوصول إليها، يسجّل `enable()` تحذيرًا ويعيد `None`. يُتخطّى الالتقاط وتستمر اختباراتك في العمل - فغياب لوحة المعلومات لا يُفشل مجموعة اختبارات أبدًا.

### عمليات التشغيل المتوازية (`pytest -n`)

**يعمل pytest-xdist دون أي إعداد إضافي.** يجب أن تتفق كل عملية ترسل تقاريرها إلى تشغيل واحد على معرّف تشغيل (run id)، وإلا تعامل الواجهة الخلفية كل اتصال على أنه تشغيل جديد وتمسح ما التقطه السابق. ومع xdist فهي تتفق فعلًا: إذ تُحمَّل الإضافة في **المتحكّم (controller)** أيضًا، وتفعيل الالتقاط هناك يحدد المعرّف قبل أن يُنشئ xdist أي عامل - والعمال عمليات فرعية، لذا يرثونه.

ما يُقرأ فعلًا كتشغيلات منفصلة: استدعاءان مستقلان لـ `pytest`، أو عامل بدأ دون البيئة. صدّر `DEVTOOLS_RUN_ID` بنفسك لضم مثل هذه العمليات في تشغيل واحد.

### أدوات التحكم بالتشغيل (Run وRerun وRun-all)

تعمل الثلاثة جميعها تحت pytest ومع السكربت العادي. إعادة التشغيل ليست رسالة إلى العملية الجارية: إذ تُنشئ الواجهة الخلفية عملية جديدة من أمر ينشره المحوّل عند بدء التشغيل، وتبقى أداة التحكم التي لا يمكنها خدمتها معطّلة مع ذكر السبب.

- تحت pytest تختار كل أداة تحكم صفها بواسطة **nodeid** (`file.py`، `file.py::Class`، `file.py::Class::test`)، باستخدام المفسّر الذي شغّل اختباراتك. أما في السكربت العادي فتعيد الثلاثة جميعها تشغيل السكربت.
- تُحذف الخيارات التي تضيّق نطاق التشغيل من إعادة التشغيل المستهدفة: `-k` و`-m` و`--deselect` و`--lf`/`--ff`/`--sw` و`-n`/`--dist`. فأي مرشّح متبقٍّ لن يفعل سوى تضييق الاختبار المسمّى إلى لا شيء، وهو ما يعدّه pytest خروجًا نظيفًا.
- تُنشأ إعادة التشغيل في **rootdir** الخاص بـ pytest، وتُحوَّل المسارات الموضعية في أمر Run-all إلى مسارات مطلقة. والخيار الذي يحمل مسارًا *نسبيًا* (`-c`، `--junitxml`) يُحلّ نسبةً إلى rootdir عند إعادة التشغيل.
- ترسل إعادة التشغيل تقاريرها إلى **لوحة المعلومات التي ضغطت فيها الزر** ولا تفتح نافذة ثانية. ويحتفظ Run-all باستدعائك الأصلي حتى بعد إعادة تشغيل مستهدفة.

قيدان: لوحة المعلومات التي كانت تعمل مسبقًا عند اتصالك تحتفظ بالمجلد الذي بدأت فيه، وتحت `pytest -n` تعود حالة لوحة المعلومات إلى العامل الذي اتصل أخيرًا.

### Preserve & Rerun

يحمل الصف الفاشل زرًا ثانيًا بجانب Rerun. يأخذ لقطة للمحاولة، ثم يعيد تشغيل الاختبار، ويعرض تبويب **Compare** الفروق بين الاثنين: الأوامر ووحدة التحكم والشبكة جنبًا إلى جنب. تُؤخذ اللقطة قبل بدء إعادة التشغيل؛ ويُرفض الحفظ بعد اتصال تشغيل جديد (HTTP 409). يُسقط Rerun العادي كل خط أساس، لذا يختفي تبويب Compare بعد إعادة تشغيل عادية.

</TabItem>
</Tabs>

## خيارات الإعداد {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| الخيار | النوع | الافتراضي | الوصف |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | منفذ خادم الواجهة الخلفية لـ DevTools. يُزاد تلقائيًا إذا كان مستخدمًا مسبقًا. |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به خادم الواجهة الخلفية. |
| `openUi` | `boolean` | `true` | فتح واجهة DevTools تلقائيًا في نافذة Chrome جديدة. اضبطه على `false` في CI. |
| `captureScreenshots` | `boolean` | `true` | التقاط لقطة شاشة بعد كل أمر WebDriver ناجح. |
| `headless` | `boolean` | `false` | تشغيل متصفح **الاختبار** دون واجهة (يحقن `--headless=old`). لا تتأثر نافذة واجهة DevTools. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | تسجيل فيديو `.webm` لكل جلسة. الخيارات مطابقة لصفحة [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | تلقائي | قالب أمر إعادة التشغيل لكل اختبار. يُستبدل `{{testName}}`. يُشتق تلقائيًا من argv المشغّل إن لم يُحدَّد. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | يفتح `live` واجهة DevTools؛ ويتخطاها `trace` ويكتب بدلًا من ذلك ملفًا ناتجًا قابلًا للنقل؛ ويكتب [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) بيان الملفات الناتجة فقط دون تتبع. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode). يتجاوز `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | تخطيط ملف التتبع الناتج. ينطبق فقط عند `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبع واحد لكل جلسة / ملف مواصفات / اختبار. يكتب `'test'` كل واحد إلى `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. ينطبق فقط عند `mode: 'trace'`. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | أي التتبعات يُحتفظ بها. يُستخدم مع `traceGranularity: 'test'`. ينطبق فقط عند `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | تسجيل تسجيل شاشة كثيف ومتواصل داخل التتبع للتنقل إطارًا بإطار في المشغّل. ينطبق فقط عند `mode: 'trace'`. يتخطى المسجّل القائم على الاستطلاع دورةً ما دام أمرٌ ما أو التقاطٌ خاص بإجراء يستحوذ على المشغّل (وبمجرد أن يصبح عمر أحدث إطار ثلاث فترات يستطلع على أي حال، فتكون أطول فجوة نحو ثلاث فترات إضافة إلى لقطة شاشة واحدة؛ ولا يحدث ذلك أبدًا أثناء نقرة أو كتابة أو التقاط)، ويحتفظ بلقطة الشاشة الخاصة بكل التقاط لإجراء كإطار، فلا تصطف استطلاعاته أمام الاختبار. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات، ليعيد المشغّل عرضها من الأرشيف بدلًا من الموقع؛ ولا يخزّن `'none'` شيئًا. تُعرض الصور دائمًا من الموقع. ينطبق فقط عند `mode: 'trace'`. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | وضع التتبع + `traceGranularity: 'test'`. لقطة شاشة لكل اختبار، تُرفق مضمّنة في Allure (`image/png`) عبر `allure-js-commons` عندما يكون محوّل مشغّل Allure نشطًا. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | وضع التتبع + `traceGranularity: 'test'`. فيديو تسجيل شاشة لكل اختبار، يُحتفظ به وفق السياسة المحددة، ويُرفق مضمّنًا في Allure (`video/webm`) عبر `allure-js-commons` عندما يكون محوّل مشغّل Allure نشطًا. |
| `emitArtifactsManifest` | `boolean` | تلقائي | كتابة البيان `devtools-artifacts-<sessionId>.json` — الفهرس العام الذي تستهلكه أدوات التقارير/CI لاكتشاف الملفات الناتجة — بجوار التتبع. معطّل افتراضيًا؛ و**يتفعّل تلقائيًا** عندما تكون بيئة تشغيل `allure-js-commons` نشطة. وضع التتبع فقط. |
| `captureAssertions` | `boolean` | `true` | التقاط تأكيدات `node:assert` و`expect` في jest وchai (الناجحة والفاشلة) كصفوف إجراءات في التتبع. راجع [التأكيدات](#assertions). اضبطه على `false` لإلغاء الاشتراك. |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي تلقّت به كل صفحة ردود `fetch`/XHR والمؤقتات وإطارات الحركة وأحداث الإدخال، وموقع كل أمر ضمنه (استدعاء صفحة إضافي واحد لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبع. عندئذٍ يعيد Replay network العرض بذلك الترتيب. راجع [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المعاد عرضها، وحجب ما كُتب فيها وقيم ترويسات `Authorization` و`Proxy-Authorization` و`Cookie` و`Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبع، في الوضع الحي ووضع التتبع على حد سواء. يعطّل `false` كليهما ([راجع إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء نص وقيمة كل عنصر تطابقه محددات CSS هذه، وكل ما بداخله أيضًا، في الصفحة المعاد عرضها. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة المعلومات والتتبع، إضافةً إلى كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر ووحدة التحكم والشبكة وDOM والمصادر. يقرأ `{ env: 'NAME' }` القيمة من ذلك المتغير عند البدء؛ وتُتجاهل القيمة التي تقل عن 4 أحرف مع تحذير ([راجع حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> لا يسري `port` و`hostname` إلا قبل بدء الواجهة الخلفية، وهو ما يحدث عند بناء أول مشغّل، لذا استدعِ `DevTools.configure(...)` قبل ذلك؛ فالاستدعاء اللاحق يتجاهلهما مع تحذير. وتحتفظ إعادة التشغيل بالواجهة الخلفية للعملية الأم أيًا كانت قيمتهما.

> **في CI**، اضبط كلًا من `headless: true` (إخفاء متصفح الاختبار) و`openUi: false` (عدم محاولة فتح نافذة لوحة المعلومات - فبيئات CI لا تملك شاشة عرض). تستمر الواجهة الخلفية في العمل على المنفذ المُعدّ حتى تتمكن من فتح الواجهة لاحقًا عند الحاجة.

### التأكيدات {#assertions}

تظهر التأكيدات الناجحة والفاشلة كصفوف في قائمة Actions وفي التتبع، وتصل حالات الفشل إلى تبويب Errors:

- **`node:assert`:** يظهر `assert.equal(actual, expected)` كصف `assert.equal` يحمل **expected** و**actual**.
- **`expect` العام في jest:** كل استدعاء لمطابِق (matcher) هو صف مسمّى باسم الاستدعاء، مثل `expect.toBe` أو `expect.not.toBe` أو `expect.resolves.toEqual`. يحمل الصف الفاشل رسالة jest والقيم التي قارنها المطابِق. أما `expect` الذي يستورده ملف مواصفات (`import { expect } from '@jest/globals'`) فهو خاص به ولا يُلتقط.
- **chai:** يظهر `expect(x).to.equal(y)` و`x.should.equal(y)` كصفوف `expect.equal` (و`expect.not.equal` عند النفي)، ويظهر `assert.equal(a, b)` كصف `assert.equal`. تُلتقط نسخة chai التي تحلّها ملفات مواصفاتك؛ أما إضافة chai المسجّلة بعد تحميل المحوّل فلا تُلتقط.

التأكيد على قيمة مقروءة من الصفحة يسمّي العنصر الذي قُرئت منه، لذا فإن اختيار الصف يؤطّر ذلك العنصر: يحمل `expect(await heading.getText()).toBe('Secure Area')` المحدِّد (locator) الذي عُثر بواسطته على `heading`. تبقى أخطاء jest وchai ومخرجاتهما دون تغيير.

</TabItem>
<TabItem value="python" label="Python">

لا يوجد كائن خيارات - ولا يلزم أن يظهر أي شيء خاص بـ devtools في كود اختباراتك. تحت pytest تضبط المحوّل بالطريقة التي تضبط بها pytest؛ ويمرر السكربت وسائط مسمّاة إلى `enable()`؛ وكل ما ليس له علم فهو متغير بيئة.

| علم pytest | `[tool.pytest.ini_options]` | التأثير |
|---|---|---|
| `--devtools` | `devtools = true` | التقاط هذا التشغيل وفتح لوحة المعلومات. |
| `--devtools-trace` | `devtools_trace = true` | التقاط هذا التشغيل وكتابة أرشيف تتبع بدلًا من فتح لوحة المعلومات. يتضمن `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | وضع التتبع: تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات (`styles`، الافتراضي) أو لا شيء (`none`). راجع [أوراق الأنماط والخطوط](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | أرشيف واحد للتشغيل بأكمله (`session`، الافتراضي) أو واحد لكل اختبار. يتضمن `--devtools-trace`، ما لم تكن هناك قيمة صريحة لـ `devtools_trace` تتقدّم عليه (راجع [جدول الأسبقية](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | أي الأرشيفات تستحق الاحتفاظ بها. يتضمن `--devtools-trace` بالطريقة نفسها. راجع [كم أرشيفًا، وأيها يُحتفظ به](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | تسجيل حقول كلمات المرور كما كُتبت في الصفحة المعاد عرضها، والتوقف عن حجب كلمات المرور المكتوبة وترويسات بيانات الاعتماد مما يرسله المحوّل. راجع [إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (قابل للتكرار) | `devtools_mask_selectors` (واحد في كل سطر) | إخفاء نص وقيمة كل عنصر يطابقه المحدد في الصفحة المعاد عرضها أيضًا. |
| `--devtools-record-order` | `devtools_record_order = true` | تسجيل ترتيب ردود كل صفحة ومؤقتاتها وإطاراتها وأحداث الإدخال فيها ووضع كل أمر ضمنه، ليعيد Replay network العرض بذلك الترتيب. وأيضًا `record_order=True` في `enable()` و`DEVTOOLS_RECORD_ORDER=1`. راجع [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (قابل للتكرار) | | حجب هذه القيمة من كل ما يرسله المحوّل، منذ بداية التشغيل. تُحذف من أوامر Run-all وإعادة التشغيل التي تحتفظ بها لوحة المعلومات، لذا لا تحجبها إعادة التشغيل من لوحة المعلومات؛ فضّل `--devtools-secret-env`. راجع [حجب الأسرار](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (قابل للتكرار) | `devtools_secret_envs` (أسماء المتغيرات، واحد في كل سطر) | حجب قيمة متغير البيئة هذا، المقروءة عند البدء؛ وترثها إعادة التشغيل. ويفعل `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` الشيء نفسه. |

الأعلى يفوز: سطر الأوامر، ثم ini، ثم البيئة أدناه. يُوقف `pytest -o devtools=false` الإعداد الافتراضي للمشروع لتشغيل واحد، ويفعل `pytest -o devtools_trace_policy=on` الشيء نفسه لأي من الإعدادات الأخرى.

| المتغير | التأثير |
|---|---|
| `DEVTOOLS_ENABLE=1` | تفعيل الالتقاط، عندما لا يكون علمٌ أو خيار ini قد فعّله مسبقًا. |
| `DEVTOOLS_PORT=<n>` | الاتصال بلوحة معلومات تستمع مسبقًا على هذا المنفذ؛ ويفعّل الالتقاط أيضًا. |
| `DEVTOOLS_HOST=<host>` | المضيف الذي يُوصَل عبره إلى لوحة المعلومات (الافتراضي `localhost`). |
| `DEVTOOLS_TRACE=1` | كتابة أرشيف تتبع بدلًا من فتح لوحة المعلومات. يختار الوضع للسكربت العادي؛ وتحت pytest لا يفعّل التشغيل بمفرده. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | وضع التتبع: أرشيف واحد للتشغيل بأكمله، أو واحد لكل اختبار. محيطي، لذا لا يختار وضع التتبع بمفرده أبدًا - استخدمه مع `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | وضع التتبع: عدم تخزين أي أوراق أنماط أو خطوط في الأرشيف. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | وضع التتبع: أي الأرشيفات تستحق الاحتفاظ بها. محيطي، لذا لا يختار وضع التتبع بمفرده أبدًا - استخدمه مع `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | وضع التتبع: استبعاد شريط الإطارات الكثيف من الأرشيف. |
| `DEVTOOLS_A11Y=0` | وضع التتبع: تخطي شجرة A11y ومستطيلات العناصر لكل إجراء. |
| `DEVTOOLS_MASK_INPUTS=0` | تسجيل حقول كلمات المرور كما كُتبت في الصفحة المعاد عرضها، والتوقف عن حجب كلمات المرور المكتوبة وترويسات بيانات الاعتماد مما يرسله المحوّل. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | حجب قيم متغيرات البيئة هذه، المقروءة عند البدء، من كل ما يرسله المحوّل. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | محددات CSS مفصولة بفواصل تُخفى مطابقاتها أيضًا في الصفحة المعاد عرضها. |
| `DEVTOOLS_OPEN=0` | عدم فتح نافذة لوحة المعلومات (CI). |
| `DEVTOOLS_BIDI=0` | تعطيل BiDi، ومعه التقاط وحدة التحكم والشبكة. |
| `DEVTOOLS_RUN_ID=<id>` | ضم عدة عمليات في تشغيل واحد. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | بدء الواجهة الخلفية بأمر صريح بدلًا من الأمر المحدَّد تلقائيًا. |

تُضبط نيابةً عنك وليس من قِبلك (مدرجة حتى يمكن التعرف على أي قيمة غير متوقعة): `DEVTOOLS_RUNNER_CWD` و`DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` و`DEVTOOLS_RERUN_LAUNCH_COMMAND`.

الواجهة الخلفية تطبيق Node، لذا **يجب أن يتوفر Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+ في كل الأوضاع** (وهي أولى الإصدارات التي تتضمن إصلاح مخزن شهادات CA الخاص باختراق شهادة eMudhra الوسيطة؛ وتُرفض الخطوط الفردية 23 و25) - حتى في وضع التتبع، حيث لا تُفتح أي نافذة للوحة المعلومات. والأمر لا يقتصر على الواجهة: فجامع الصفحة (page collector) تقدّمه الواجهة الخلفية، ويمر تدفق الأحداث بأكمله عبر WebSocket الخاص بها، وفي وضع التتبع هي أيضًا ما يبني الأرشيف. يتحقق `enable()` من وجود Node مسبقًا ويسمّي ما هو مفقود بدلًا من الفشل لاحقًا كمهلة إنشاء منتهية. يعثر المحوّل على الواجهة الخلفية أو يشغّلها نيابةً عنك، بهذا الترتيب: واجهة خلفية أنشأت هذا التشغيل كإعادة تشغيل، ثم `DEVTOOLS_PORT` (اتصال)، ثم `DEVTOOLS_BACKEND_CMD`، ثم الواجهة الخلفية المثبتة بواسطة `selenium-devtools install-backend`، ثم `npx @wdio/devtools-backend@<pinned version>`. يُثبَّت الإصدار لكل إصدار من المحوّل حتى تتحدث الواجهة الخلفية دائمًا وفق عقد الاتصال الخاص بالمحوّل. تقدّم الواجهة الخلفية أيضًا سكربتات الصفحة التي يشغّلها المحوّل بعد كل أمر (فحص جاهزية الجامع، وحقنه وتفريغه، وقراءة توقيتات التنقل)، لذا فالسكربتات هي نفسها التي تشغّلها محوّلات JavaScript. يجب أن تكون الواجهة الخلفية التي تبدؤها بنفسك أو تتصل بها عبر `DEVTOOLS_PORT` أو `DEVTOOLS_BACKEND_CMD` على الأقل بحداثة الإصدار المثبَّت للمحوّل: فمع إصدار أقدم يسجّل التشغيل تحذيرًا ويستمر مع تعطيل إعادة عرض DOM وتوقيتات التنقل. راجع [تشغيل الواجهة الخلفية بمفردها](/docs/devtools/dashboard#running-the-backend-on-its-own) إن كنت تفضّل إدارتها بنفسك، أو وجّه `DEVTOOLS_PORT` إلى واحدة تعمل لديك مسبقًا، وفي هذه الحالة لا يلزم Node محليًا.

### التأكيدات

تظهر عبارات `assert` الناجحة والفاشلة كصفوف تحمل **expected** و**actual**، وتصل حالات الفشل إلى تبويب Errors. إن `assert` في Python عبارة (statement) وليس استدعاءً، لذا على خلاف تعديل `node:assert` في محوّل Node لا يوجد ما يُغلَّف - فالنتيجة تأتي من المشغّل.

يسمّي صف التأكيد أيضًا العنصر الذي قُرئت منه قيمته، لذا فإن اختيار الصف يؤطّر ذلك العنصر: يحمل `assert heading.text == "Secure Area"` المحدِّد الذي عُثر بواسطته على `heading`، وكذلك القيمة الآتية من `get_attribute` أو `is_displayed` أو أي قراءة أخرى لعنصر. لا تُحتسب إلا القراءة التي أُجريت في وقت سابق من الاختبار نفسه. والقيمة المقروءة من الصفحة نفسها، مثل `driver.title` أو `driver.current_url`، لا تسمّي أي عنصر، حتى عندما يكون نص عنصر ما مطابقًا لها.

**تحت pytest**، تأتي القيم من معيد كتابة التأكيدات (assertion rewriter)، لذا يحمل كل صف معاملات حقيقية. يحتاج التقاط التأكيدات *الناجحة* إلى `enable_assertion_pass_hook` في pytest، الذي تفعّله الإضافة بنفسها. تحفّظ واحد: يقرر pytest لكل وحدة، *أثناء إعادة كتابتها*، ما إذا كان سيُصدر ذلك الخطاف، لذا فالوحدة التي خُزّن الـ bytecode المعاد كتابته الخاص بها قبل تثبيت الإضافة تستمر في الإبلاغ عن حالات الفشل فقط. يذكر المحوّل ذلك مرة واحدة عند الجمع ويسمّي ذاكرة التخزين المؤقت التي يجب حذفها - وهي **ليست** دائمًا `__pycache__` المجاور لاختباراتك، إذ إن `sys.pycache_prefix` (المضبوط افتراضيًا في Python النظام على macOS) يرسل كل وحدة معاد كتابتها إلى شجرة مركزية واحدة.

**في السكربت العادي** لا يوجد معيد كتابة، لذا تأتي النتائج من أحداث الأسطر في المفسّر وتُقرأ القيم من الإطار الذي على وشك تشغيل التأكيد. لا تُحلّ إلا القراءات التي لا يمكن أن تنفّذ كودك: فالقيمة الحرفية أو المتغير المحلي يُحلّان، أما الخاصية أو الاستدعاء فلا، لأن تقييم `driver.current_url` مرة ثانية سيصدر أمر WebDriver آخر. والتأكيد الذي تعذّرت قراءة قيمته المرصودة بهذه الطريقة لا يسمّي أي عنصر، لأن التخمين من القيمة المتوقعة وحدها قد يؤطّر عنصرًا كان نصه مطابقًا في وقت ما.

</TabItem>
</Tabs>

## وضع التتبع {#trace-mode}

مسار التقاط دون واجهة، في **كلتا اللغتين** - لا تُفتح أي نافذة لواجهة DevTools، ويكتب التشغيل أرشيف تتبع قابلًا للنقل في مجلد `test-results/`، بالشكل نفسه لملف التتبع الناتج في WebdriverIO. يختلف الاثنان فقط في مقدار ما يمكنك ضبطه من الملف الناتج، وفي الجهة التي تبنيه.

يقيس `DEVTOOLS_CAPTURE_TIMING=1` في تشغيل بوضع التتبع، بأي من اللغتين، توقيت كل التقاط لإجراء. عند كتابة التتبع، يطبع التشغيل جدولًا لكل فحص إلى stderr ويُلحق السجلات الخام بـ `capture-timing-<pid>.ndjson` بجوار التتبع. هو يقيس فقط؛ راجع [قياس تكلفة الالتقاط](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

عند انتهاء الجلسة يكتب المحوّل بنفسه `trace-<sessionId>.zip` (أو مجلدًا)، في `test-results/` بجوار مجلد الاختبار / الإعداد المحدَّد.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختياري؛ الافتراضي 'zip'
})
```

يُتخطى ربط منفذ الواجهة الخلفية ونافذة الواجهة وخيار `screencast` جميعها في وضع التتبع. للاطلاع على المرجع الكامل للميزات (محتويات الملف الناتج، والعارض، واختبار الأجهزة المحمولة، ومتى تختار `zip` مقابل `ndjson-directory`)، راجع [صفحة وضع التتبع](/docs/devtools/wdio/trace-mode).

### الملفات الناتجة لكل اختبار والاحتفاظ بها

عند `traceGranularity: 'test'` يحصل كل اختبار على مجلد ملفات ناتجة خاص به، ويقرر `tracePolicy` أيها يُحتفظ به (مثل `retain-on-failure`). في هذا الوضع يمكنك أيضًا التقاط `screenshot` (PNG) و`video` (`.webm`) لكل اختبار، وتفعيل `filmstrip` كثيف يُسجَّل داخل التتبع للتنقل إطارًا بإطار. عندما يكون محوّل مشغّل `allure-js-commons` نشطًا، تُرفق التتبعات / لقطات الشاشة / الفيديوهات الخاصة بكل اختبار مضمّنة في تقرير Allure (ويتفعّل `emitArtifactsManifest` تلقائيًا)؛ وإلا فإنها تُكتب إلى `test-results/` وتُسجَّل في البيان.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

لا يوجد كائن خيارات لضبطه - علمٌ تحت pytest، ووسيط مسمّى في السكربت:

```bash
pytest --devtools-trace tests/        # يتضمن --devtools
DEVTOOLS_TRACE=1 python3 login.py     # سكربت عادي؛ مماثل لـ devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # اكتب trace.zip بدلًا من فتح لوحة المعلومات
```

يوضع الأرشيف في `test-results/` بجوار ملف الاختبار الذي جاء منه أول أمر مُلتقط - وهو المجلد نفسه الذي تُكتب إليه فيديوهات تسجيل الشاشة مسبقًا - باسم `trace-<sessionId>.zip`، أو باسم كل اختبار عندما تطلب [أرشيفًا واحدًا لكل اختبار](#how-many-archives-and-which-ones-to-keep). عندما لا يحمل أي أمر موقعًا مصدريًا من كودك، يعود إلى `test-results/` تحت المجلد الحالي.

**لا تُفتح أي نافذة للوحة المعلومات.** الملف الناتج هو المخرَج، والتشغيل الحي ينتظر النافذة حتى تغلقها - فالنافذة ستحوّل كتابة ملف إلى جلسة تفاعلية. ومع ذلك تبدأ الواجهة الخلفية، لأنها ما *يبني* الأرشيف: فتحويلات التتبع مكتوبة بـ TypeScript، لذا يطلبها تشغيل Python من الواجهة الخلفية بدلًا من شحن نسخة ثانية منها. هذا هو الاختلاف الوحيد عن وضع التتبع في محوّل JavaScript الذي لا يحتاج إلى واجهة خلفية، وهو سبب [اشتراط Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+ في كل الأوضاع](#configuration-options).

يلتقط وضع التتبع الصفحة (لقطة شاشة، إضافة إلى شجرة A11y في الصفحة) فقط بعد أمر يمكن أن يغيّرها، كما يفعل محوّل JavaScript. القراءة أو الانتظار أو البحث (`find_element`، `.text`، `is_displayed()`، `is_enabled()`، `current_url`، `title`، `get_attribute`، ...) لا يأخذ لقطة شاشة، ويعرض صفه الالتقاط الخاص بآخر أمر أخذ لقطة. والأمر الذي لا يعرف المحوّل أنه قراءة يُلتقط، لذا يُلتقط السكربت أو سلسلة `actions` التي تحرّك الصفحة. أول أمر لكل اختبار له صف في التتبع يُلتقط حتى لو كان قراءة، ليكون للاختبار الذي يبدأ بقراءات إطار، وعندما تلي قراءاتٌ آخرَ التقاطٍ للاختبار، تأخذ نهاية الاختبار التقاطًا إضافيًا، مختومًا بتوقيت ذلك الالتقاط ويحلّ محله. في التطبيق الأصلي (native) يكون الالتقاط هو لقطة الشاشة ومصدر الصفحة.

بدون تسجيل شاشة مُرسَل (تطبيق أصلي، Safari، Firefox) يُبنى شريط الإطارات من لقطات الشاشة هذه، لذا فالأمر الذي لا يأخذ التقاطًا يمكنه مع ذلك أخذ واحد لشريط الإطارات وحده، دون لقطة شاشة للصف ودون شجرة A11y: كل أمر يصدره `WebDriverWait` ويعود (الاستطلاع الذي يرفع استثناءً، مثل `NoSuchElementException`، لا يأخذ أي التقاط)، وأي قراءة أخرى بمجرد مرور 200 مللي ثانية (فترة الاستطلاع في محوّل JavaScript) منذ آخر إطار. والتقاط نهاية الاختبار إطار أيضًا، لذا ينتهي شريط الإطارات حيث انتهى الاختبار.

إلى جانب صفوف الأوامر ولقطات الشاشة والمحددات ووحدة التحكم والشبكة الموصوفة أعلاه، يحمل الأرشيف:

| في الأرشيف | الافتراضي | إلغاء الاشتراك |
|---|---|---|
| السفر عبر الزمن في DOM - تدفق التغييرات الذي يعيد المشغّل عرضه خطوة بخطوة | مفعّل | - |
| شريط إطارات كثيف - إطارات تسجيل الشاشة، محمولة في التتبع بدلًا من `.webm` | مفعّل | `DEVTOOLS_FILMSTRIP=0` |
| شجرة A11y وطبقة العناصر - تُقرأ بجانب كل أمر مُلتقط، بتكلفة رحلتي ذهاب وإياب إضافيتين لكل منها | مفعّل | `DEVTOOLS_A11Y=0` |

لا يرمّز وضع التتبع أي `.webm`، لذا لا يحتاج إلى `ffmpeg` - فالإطارات *هي* شريط الإطارات.

**يُطلب التصدير عند انتهاء التشغيل، وليس عند خروج العملية** - إذ يطلبه pytest عند `sessionfinish` ويصدّر `disable()` في السكربت قبل إغلاق قناة النقل، لذا يحصل CI على الملف الناتج سواء استُخدمت نافذة أم لا.

### كم أرشيفًا، وأيها يُحتفظ به {#how-many-archives-and-which-ones-to-keep}

يقرر ذلك إعدادان، ولا يعني أي منهما شيئًا خارج وضع التتبع.

**الدقة (Granularity)** - كم أرشيفًا يكتب التشغيل:

| `--devtools-trace-granularity` | النتيجة |
|---|---|
| `session` (الافتراضي) | أرشيف واحد للتشغيل بأكمله. |
| `test` | أرشيف واحد لكل اختبار، يحوي فقط أوامر ذلك الاختبار ووحدة التحكم والشبكة وتغييرات DOM وأشجار a11y وإطارات تسجيل الشاشة الخاصة به. |

لا توجد هنا قيمة `spec` عن قصد. فملف المواصفات في هذا المحوّل *هو* ملف الاختبار، لذا فإن اسمًا ثالثًا لن يعني إلا بصمت إحدى القيمتين أعلاه.

**السياسة (Policy)** - أي تلك الأرشيفات يُحتفظ به:

| `--devtools-trace-policy` | النتيجة |
|---|---|
| `on` (الافتراضي) | الاحتفاظ بكل شيء. |
| `retain-on-failure` | الاحتفاظ بما فشل فقط. |
| `retain-on-first-failure`، `on-first-retry`، `on-all-retries`، `retain-on-failure-and-retries` | مقبولة، لكنها تتصرف حاليًا **تمامًا مثل `retain-on-failure`**. |

هذه الأربع الأخيرة لا تدرك إعادة المحاولات بعد، ومن الأفضل قول ذلك بوضوح بدلًا من اكتشافه من أرشيف كنت تتوقعه: لا شيء مما يرسله هذا المحوّل يحمل رقم محاولة، لذا فالاختبار المعاد محاولته يكتب فوق نتيجته السابقة ولا يمكن طرح السؤال المتعلق بإعادة المحاولة أصلًا. تسجّل الواجهة الخلفية هذا التراجع بدلًا من التظاهر بخلافه. اختر إحداها فقط إن أردت `retain-on-failure` تحت اسم سيكون له معنى أكبر لاحقًا.

يتركّب الإعدادان:

| الدقة | السياسة | ما تحصل عليه |
|---|---|---|
| `test` | `retain-on-failure` | الاختبارات التي فشلت فقط. |
| `session` | `retain-on-failure` | أرشيف التشغيل بأكمله، إن فشل أي شيء فيه. |
| أيٌّ منهما | `on` | كل شيء. |

كل أرشيف يُحتفظ به عند دقة `test` يُسمّى باسم اختباره (`trace-<test>-<hash>.zip`، حيث تُؤخذ قيمة التجزئة من nodeid الخاص بالاختبار حتى لا تكتب حالتان مُعلَّمتان (parametrised) تتشاركان العنوان فوق بعضهما). والتشغيل الذي لا يحتفظ بشيء لا يكتب شيئًا على الإطلاق، وهذا هو المقصود - فالأرشيفات المتبقية لديك هي التي تستحق الفتح، والتصدير المرفوض يعني أن السياسة تعمل وليس فشلًا.

اضبطهما لتشغيل واحد:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

أو ثبّتهما في المشروع، حتى يلتقط المساهم الذي ينسخ المشروع بالطريقة نفسها دون أن يُخبَر:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

يقبل `[tool.pytest.ini_options]` في `pyproject.toml` المفاتيح نفسها، ويتجاوز `pytest -o devtools_trace_policy=on tests/` أحدها لتشغيل واحد دون تعديل الملف. توجد نسخة مشروحة بالكامل - تضم كل إعداد وكل متغير بيئة، مع الغرض من كل منها - في المستودع ضمن [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

يمرر السكربت العادي الإعدادين نفسيهما كوسائط مسمّاة:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**تسمية أي منهما صراحةً تختار وضع التتبع.** فعلم سطر الأوامر وخيار ini ووسيط `enable()` كلها تتضمنه، لأن السياسة أو الدقة لا تعني شيئًا في الوضع الحي واحترام أي منهما دون الوضع سيُسقط بصمت ما طلبته. أما `DEVTOOLS_TRACE_POLICY` و`DEVTOOLS_TRACE_GRANULARITY` فعن قصد **لا** يفعلان ذلك: فالمتغير المُصدَّر محيطي وربما ضُبط لسكربت مختلف في الصدفة نفسها، لذا فإن تحويل تشغيل حي إلى وضع التتبع على هذا الأساس سيسلب لوحة المعلومات التي لم يطلب أحد خسارتها - استخدمهما مع `DEVTOOLS_TRACE=1`. والتشغيل الذي ينتهي به الأمر إلى تجاهل إعداد تتبع مُصدَّر يسجّل تحذيرًا، بدلًا من أن يتركك تلاحظ أرشيفًا لم يظهر قط.

تحت pytest، تتقدّم القيمة الصريحة لـ `devtools_trace` على ذلك التضمين في مستواها وما دونه، لذا فإن `pytest -o devtools_trace=false` يحصل على تشغيل حي من مشروع يثبّت ملف ini الخاص به سياسةً أو دقة. سطر الأوامر (أعلام `--devtools-trace*` و`-o`) مستوى واحد، وملف ini المستوى التالي، وأول صف مما يلي ينطبق هو الذي يقرر:

| يُقرَّر وضع التتبع بواسطة | النتيجة |
|---|---|
| `--devtools-trace` | مفعّل |
| `-o devtools_trace=<bool>` | تلك القيمة |
| `--devtools-trace-policy` / `--devtools-trace-granularity`، أو `-o` لأي منهما | مفعّل |
| `devtools_trace` في ملف ini | تلك القيمة |
| سياسة أو دقة في ملف ini | مفعّل |
| `DEVTOOLS_TRACE` | يقرؤه `enable()` عندما لا يقرر أي مما سبق |

لا يوجد علم لـ "إيقاف التتبع"، لذا فإن `-o devtools_trace=false` هو طريقة سطر الأوامر للتعبير عن ذلك. السياسة أو الدقة المتروكة دون وضع التتبع ليس لها أي تأثير، ولا تفعّل الالتقاط بمفردها، ويسجّل التشغيل تحذيرًا واحدًا يسمّيها.

</TabItem>
</Tabs>

### عرض التتبع

افتح أي ملف تتبع `.zip` في المشغّل الرسمي — واجهة DevTools نفسها في وضع **player** مخصص:

```bash
npx show-trace path/to/trace.zip      # في مشروع يثبّت المحوّل
npx show-trace test-results/          # مجلد من ملفات zip لكل اختبار، مدرجة حسب الاختبار
pnpm show-trace path/to/trace.zip     # من المستودع الأحادي لـ devtools
```

يأتي الملف التنفيذي `show-trace` مع `@wdio/selenium-devtools`، لذا فهو متاح في أي مشروع يثبّته — دون أي اعتمادية إضافية. لا يثبّت مشروع Python أي محوّل JavaScript، لكن المشغّل نفسه يأتي مع الواجهة الخلفية التي يجلبها المحوّل نيابةً عنك مسبقًا: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

لأن محوّل Selenium يلتقط **تدفق تغييرات DOM** الخاص بالصفحة ولقطة للعناصر / إمكانية الوصول لكل أمر إلى جانب كل لقطة شاشة، فإن تتبع Selenium يشغّل المجموعة الكاملة لميزات المشغّل — السفر عبر الزمن في DOM، وتبويب A11y وطبقة اختيار المحدِّد، وتبويب Transcript مع Copy-for-LLM، وتداخل Cucumber Feature → Scenario → Step، والخط الزمني القابل للتمرير. يحمل تتبع Python تدفق التغييرات نفسه واللقطة الخاصة بكل إجراء (قراءة العناصر / a11y متاحة في وضع التتبع فقط هناك، ومفعّلة افتراضيًا)؛ وتداخل Gherkin هو العنصر الوحيد الذي ليس له مقابل في pytest.

يستخدم التتبع مخطط NDJSON قابلًا للنقل، لذا يُفتح ملف `.zip` نفسه (أو المجلد) أيضًا في عارضات تتبع متوافقة أخرى. راجع صفحة **[Trace Player](/docs/devtools/trace-player)** للشرح الكامل.

لفتح تتبع دون تثبيت أي شيء، أو لمشاركة رابط إليه، استخدم [المشغّل المستضاف](/docs/devtools/trace-player#hosted-player) على [trace.webdriver.io](https://trace.webdriver.io): فهو يحلّل ملف zip في تبويب متصفحك ولا يرفع شيئًا، ويفتح ملف zip من عنوان URL باستخدام `?trace=<url>`، ويمكن لـ [الرابط](/docs/devtools/trace-player#links) أن يحدد الإجراء والتبويب اللذين يُفتح عليهما.

## الواجهة البرمجية العامة

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // ضبط خيارات وقت التشغيل (انظر أعلاه)
DevTools.startTest(name, meta?)      // وضع حدّ اختبار مسمّى (لسكربتات Node العادية فقط)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

تحت Mocha / Jest / Cucumber ترتبط الإضافة تلقائيًا بدورة حياة المشغّل، لذا لا تحتاج إلى `startTest` / `endTest` يدويًا - واستدعاؤهما سيُنشئ صفوفًا مكررة.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # الاتصال والتجهيز؛ متكرر الأثر (idempotent)
devtools.disable()                    # الإنهاء؛ آمن عند استدعائه مرتين
devtools.wait_for_dashboard_close()   # الانتظار حتى تُغلق النافذة
devtools.get_capturer()               # SessionCapturer الحي، أو None
devtools.dashboard_url()              # عنوان URL الذي تُقدَّم عليه لوحة المعلومات
devtools.export_trace()               # كتابة أرشيف التتبع الآن (وضع التتبع فقط)
```

يقبل `enable()` وسيطين اختياريين `host` و`port`، إضافةً إلى وسائط مسمّاة:

```python
devtools.enable(trace=True)                            # اكتب trace.zip؛ لا تفتح أي نافذة
devtools.enable(trace=True, filmstrip=False)           # ... دون شريط الإطارات الكثيف
devtools.enable(trace=True, a11y=False)                # ... دون قراءة العناصر / a11y لكل إجراء
devtools.enable(trace_granularity='test')              # ... أرشيف واحد لكل اختبار (يتضمن trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... احتفظ بما فشل فقط (يتضمن trace=True)
```

ينطبق `filmstrip` و`a11y` على وضع التتبع فقط، وكلاهما مفعّل افتراضيًا (يضبط `DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` الشيء نفسه من البيئة). يعود `trace` إلى `DEVTOOLS_TRACE`. ويعود `trace_granularity` و`trace_policy` إلى `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`، وتمرير أي منهما يفعّل وضع التتبع بمفرده - راجع [كم أرشيفًا، وأيها يُحتفظ به](#how-many-archives-and-which-ones-to-keep). والقيمة خارج المجموعة المقبولة تُصدر تحذيرًا وتعود إلى القيمة الافتراضية بدلًا من أن تُكتشف لاحقًا كملف مفقود.

تحت pytest تقود الإضافة كل هذا من `--devtools` / `--devtools-trace` (أو خيار ini المقابل، أو `DEVTOOLS_ENABLE=1`)، وتأتي حدود الاختبارات من خطافات pytest نفسه - فلا يوجد مقابل لـ `startTest` / `endTest` يمكن استدعاؤه.

</TabItem>
</Tabs>

## أمثلة

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

توجد أمثلة عاملة في مجلد `examples/` على المستوى الأعلى من المستودع. ابنِ مساحة العمل مرة واحدة (`pnpm install && pnpm build`)، ثم شغّل من جذر المستودع. يشغّل `pnpm demo:selenium` المثال الافتراضي (Cucumber)؛ والمتغيرات الخاصة بكل مشغّل هي:

| المجلد | المشغّل | الأمر |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha على Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

توجد أمثلة Python في [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). ثبّت المحوّل وابنِ مساحة العمل مرة واحدة (`pnpm install && pnpm build`، حتى تكون الواجهة الخلفية موجودة)، ثم شغّل من جذر المستودع. تعمل العروض التوضيحية باستخدام `python3` مباشرةً، لذا يجب تثبيت المحوّل في ذلك المفسّر: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| المثال | ما يوضحه | الأمر |
|---|---|---|
| `scripts/web_form.py` | إعداد السكربت العادي بثلاثة أسطر | `pnpm demo:python` |
| `scripts/login.py` | سكربت أطول: تنقل، وملء نموذج، وتأكيدات | `pnpm demo:python:login` |
| `mobile/android/`، `mobile/ios/` | Appium: تطبيق الساعة في Android، أو إعدادات iOS مع `DEVTOOLS_MOBILE_PLATFORM=ios` (نفّذ `pip install -r examples/selenium-py/requirements-mobile.txt` أولًا) | `pnpm demo:python:mobile` |
| `pytest/` | pytest مع اختبار داخل صنف واختبار على مستوى الوحدة، إضافةً إلى `pytest.ini` يثبّت `devtools = true` ويشرح كل إعداد آخر ووظيفته. يعمل بالوضع الحي؛ ويحوّله `DEVTOOLS_MODE=trace` إلى أرشيف واحد لكل اختبار فاشل عبر `conftest.py` الخاص بالمثال (المحوّل نفسه لا يقرأ `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## الميزات

يوفر محوّل Selenium تجربة واجهة DevTools نفسها التي يوفرها WebdriverIO، في كلتا اللغتين. تُلتقط كل ميزة أدناه تلقائيًا دون أي إعداد خاص بها — يكفي `DevTools.configure({})` الأساسي في JavaScript، أو `pytest --devtools` في Python. تتدفق وحدة التحكم والشبكة عبر معالجات BiDi في Selenium، مع بديل قائم على جامع محقون في JavaScript. تؤدي الروابط إلى المرجع الكامل لكل ميزة.

- **[إعادة تشغيل الاختبارات التفاعلية والتصوير المرئي](/docs/devtools/wdio/interactive-test-rerunning)** - معاينات حية للمتصفح، ولقطات شاشة لكل أمر، وإعادة تشغيل الاختبار/المجموعة بنقرة واحدة
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - أخذ لقطة لاختبار فاشل، وإعادة تشغيله، وعرض الفروق بين التشغيلين جنبًا إلى جنب
- **[دعم أطر متعددة](/docs/devtools/wdio/multi-framework-support)** - يكتشف تلقائيًا Mocha أو Jest أو Cucumber أو سكربتًا عاديًا في JavaScript؛ وpytest أو سكربتًا عاديًا في Python
- **[سجلات وحدة التحكم](/docs/devtools/wdio/console-logs)** - التقاط مخرجات وحدة تحكم المتصفح وفحصها
- **[سجلات الشبكة](/docs/devtools/wdio/network-logs)** - مراقبة استدعاءات API ونشاط الشبكة
- **[البيانات الوصفية](/docs/devtools/wdio/metadata)** - قدرات الجلسة والبيئة والتوقيت لكل جلسة متصفح
- **[TestLens](/docs/devtools/wdio/testlens)** - الانتقال من أي أمر إلى سطر المصدر الذي أطلقه
- **[تسجيل شاشة الجلسة](/docs/devtools/wdio/screencast)** - تسجيل فيديو تلقائي لجلسات المتصفح
- **توقيتات التنقل** - بعد كل أمر تنقل، تُرفق بصف ذلك الأمر توقيتات التحميل / جاهزية DOM / الاستجابة، وأعداد الموارد، وملفات تعريف الارتباط، ومعلومات المستند. يعرض ملخص الصف زمن التحميل بالمللي ثانية بمنزلتين عشريتين، مثل `246.40 ms`؛ وتبقى التوقيتات بالدقة الكاملة في بيانات الأداء الخاصة بالصف
- **[وضع التتبع](/docs/devtools/wdio/trace-mode)** - التقاط دون واجهة ينتج `trace.zip` قابلًا للنقل (دون نافذة واجهة)، في كلتا اللغتين، مع التقسيم لكل اختبار والاحتفاظ في كلتيهما (`traceGranularity` / `tracePolicy` في JavaScript؛ و`--devtools-trace-granularity` / `--devtools-trace-policy` في Python). تبقى `screenshot` / `video` لكل اختبار والإرفاق المضمّن في Allure خاصة بـ JavaScript فقط؛ راجع [وضع التتبع](#trace-mode)

في JavaScript، تسجيل الشاشة هو الميزة الوحيدة التي لها خياراتها الخاصة (راجع [خيارات الإعداد](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

في Python تصل مخرجات التشغيل نفسه أيضًا إلى تبويب Console: سجلات `logging` في Python (الخاصة بـ selenium والمحوّل) ومخرجات `print()` الخاصة بالاختبار، التي تُنسخ (tee) بحيث تظل طرفيتك تعرضها.

في Python لا يحتاج تسجيل الشاشة إلى أي إعداد: يبث Chrome الإطارات عبر CDP، وتعود المتصفحات الأخرى إلى لقطة الشاشة الخاصة بكل أمر، ويحتاج ترميز `.webm` إلى `ffmpeg` في `PATH`. في وضع التتبع تصبح الإطارات نفسها شريط الإطارات الكثيف في الأرشيف بدلًا من `.webm`، لذا لا يُرمَّز شيء ولا حاجة إلى `ffmpeg`؛ وبدون بث مُرسَل يُبنى شريط الإطارات هذا من لقطات شاشة الأوامر المُلتقطة إضافةً إلى استطلاعات الانتظار والقراءات بحد أقصى مرة كل 200 مللي ثانية (راجع [وضع التتبع](#trace-mode)).

## كيف يعمل

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

تعدّل الإضافة نماذج (prototypes) `Builder` و`WebDriver` و`WebElement` في `selenium-webdriver` وقت الاستيراد:

- **`Builder.build()`** - بعد الإنشاء، يُسجَّل المشغّل لدى ملتقط الجلسة وتبدأ الواجهة الخلفية لـ DevTools في عملية فرعية منفصلة.
- **كل تابع عام في `WebDriver` / `WebElement`** - يُغلَّف بالتقاط الأمر (الوسائط + النتيجة + لقطة الشاشة + مصدر الاستدعاء).
- **`WebDriver.quit()`** - خطاف تنظيف يُنتظر تنفيذه يفرّغ ترميز تسجيل الشاشة ومخزن WebSocket المؤقت والبيانات الوصفية النهائية قبل تنفيذ quit الأصلي.

عندما يكون BiDi متاحًا (Chrome ≥114)، تتدفق سجلات وحدة التحكم واستثناءات JavaScript وأحداث الشبكة مباشرةً عبر معالجات BiDi في Selenium. وإلا تعود الإضافة إلى سكربت جامع محقون في جهة المتصفح، لذا تظل جلسة Safari أو Appium تُدرج كل طلب، من مصدرين خاصين بالصفحة نفسها. يمر استدعاء `fetch` / `XMLHttpRequest` عبر تعديل الجامع ويحمل طريقته وترويساته وحالته ومتنه. وكل تحميل آخر (المستند، والسكربتات، والأنماط، والصور، والخطوط) يأتي من مخزن Resource Timing المؤقت للصفحة مع توقيته وحجمه، لكن دون ترويسات أو متن، ودون حالة على Safari؛ ويذكر تبويب Network ذلك في كل صف من هذا النوع.

يظهر `driver.wait()` كصف واحد مسمّى باسم ما انتظره، مع تداخل الأوامر التي أصدرها شرطه تحته بدلًا من صف لكل استطلاع؛ راجع [الانتظارات](/docs/devtools/wdio/trace-mode#waits).

يُسجَّل الجامع في جهة الصفحة عند بداية المستند عبر BiDi (`script.addPreloadScript`)، لذا تجهّز كل صفحة نفسها قبل تشغيل أي من سكربتاتها؛ وبدون BiDi يعود إلى حقن `<script>` بعد كل تنقل. يسجّل **تدفق تغييرات DOM** الخاص بالصفحة ولقطة للعناصر / إمكانية الوصول لكل أمر، لذا يحمل التتبع ما يكفي لإعادة بناء DOM الحي في كل خطوة (تعيين لكل تنقل) — وهذا ما يشغّل السفر عبر الزمن في DOM وتبويب A11y في المشغّل بدلًا من إعادة عرض تقتصر على لقطات الشاشة.

</TabItem>
<TabItem value="python" label="Python">

لا توجد نماذج لتعديلها، لذا يغلّف محوّل Python التابع الوحيد الذي يمر عبره كل أمر، إضافةً إلى حلقة الانتظار في selenium:

- **`WebDriver.execute()`** - نقطة الاختناق الوحيدة التي يمر عبرها كل أمر. توابع العناصر تفوّض إليه أيضًا (`self._parent.execute`)، لذا تُلتقط `click` و`send_keys` و`text` بواسطة المغلّف نفسه دون المساس بأصناف العناصر.
- **`WebDriverWait.until()` / `until_not()`** - الانتظار حلقة في جهة العميل لا يراها `execute` إلا كاستطلاعاتها، لذا تُعدَّل هي أيضًا: فتصبح صفًا واحدًا مسمّى باسم ما انتظرته، مع تداخل الأوامر التي أصدرها شرطها تحتها، والانتظار الذي انتهت مهلته صف فاشل يحمل `TimeoutException`. راجع [الانتظارات](/docs/devtools/wdio/trace-mode#waits).
- **إعداد الجلسة** - عند أول أمر حقيقي يُسجَّل المشغّل، وتُرسل البيانات الوصفية، ويُجهَّز BiDi والجامع وتسجيل الشاشة.
- **`quit()`** - يُعترض قبل إنهاء الجلسة، فيُرمَّز تسجيل الشاشة وتُفرَّغ الإطارات النهائية بينما لا يزال المشغّل موجودًا.

تتدفق وحدة التحكم واستثناءات JavaScript والشبكة عبر طبقة BiDi في selenium (4.44+)، التي يفعّلها المحوّل نيابةً عنك بحقن القدرة `webSocketUrl` في طلب `newSession`. وحيث لا يوفّر المشغّل BiDi إطلاقًا (Safari، وكل جلسة يقدّمها Appium) يملأ جامع الصفحة المحقون تبويب Network بدلًا من ذلك، من مصدرين خاصين بالصفحة نفسها. يمر استدعاء `fetch` / `XMLHttpRequest` عبر تعديله ويحمل الطريقة والترويسات والحالة والمتن. وكل تحميل آخر يأتي من مخزن Resource Timing المؤقت للمستند مع توقيته وحجمه، لكن دون ترويسات أو متن، ودون حالة على Safari.

يأتي **تدفق تغييرات DOM** من جامع جهة المتصفح نفسه المستخدم في JavaScript، المسجَّل عند بداية المستند عبر BiDi حتى تجهّز الصفحة نفسها قبل تشغيل أي من سكربتاتها. ومع تعطيل BiDi (`DEVTOOLS_BIDI=0`) يُحقن الجامع لكل مستند عبر `<script>` بدلًا من ذلك. على Chrome يُرسَل تسجيل الشاشة من المتصفح عبر websocket خاص بـ CDP — منفصل عن قناة أوامر الجلسة، وهذا ما يجعل بث الإطارات الحقيقي آمنًا في حين أن جلسة Selenium ليست آمنة للخيوط المتعددة (thread-safe).

</TabItem>
</Tabs>

## الأجهزة المحمولة (Appium)

تُلتقط جلسات Appium في الوضع الحي ووضع التتبع، في كلتا اللغتين. تُلتقط جلسة متصفح الجهاز المحمول مثل جلسة سطح المكتب؛ أما التطبيق الأصلي فيحصل على الأوامر ولقطات الشاشة وبيانات العناصر من شجرة XML الخاصة بالمنصة، دون DOM: في وضع التتبع تُبنى قائمة العناصر وشجرة إمكانية الوصول لكل إجراء من مصدر صفحة التطبيق، المقروء بجانب لقطة شاشته، وهو ما يشكّل معظم تكلفة الالتقاط على iOS. يرسل محوّل Python مصدر الصفحة إلى الواجهة الخلفية للوحة المعلومات، التي تبنيهما عند كتابة التتبع. يقرر هذا المحوّل بناءً على القدرات عند بدء التشغيل، لذا يُلتقط نصف webview في التطبيق الهجين كما لو كان لا يزال أصليًا (خدمة WebdriverIO وحدها تتبع تبديلات السياق).

جرّبه باستخدام `pnpm demo:selenium:mobile` (JavaScript) أو `pnpm demo:python:mobile` (Python)، من جذر نسخة مبنية من مستودع devtools (خطوات الإعداد في [تشغيل مثال](/docs/devtools/mobile#running-an-example)). يشغّل `DEVTOOLS_MOBILE_PLATFORM=ios` مواصفات iOS، ويقود `DEVTOOLS_MOBILE=web` متصفح الجهاز نفسه. المتطلبات المسبقة موجودة في [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md)؛ وراجع [صفحة اختبار الأجهزة المحمولة](/docs/devtools/mobile) للمرجع الكامل الخاص بالأجهزة المحمولة. تُلتقط شبكة التطبيق الأصلي عندما تضبط الجلسة `appium:intercept: true` ويشغّل Appium الإضافة appium-interceptor؛ راجع [شبكة التطبيق الأصلي](/docs/devtools/mobile#native-app-network).

## القيود

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| القيد | التفاصيل |
|-----------|--------|
| إعادة تشغيل الخطوات الطرفية في Cucumber | يستهدف مرشّح `--name` في Cucumber السيناريوهات، وليس خطوات Gherkin الفردية. إعادة التشغيل لكل خطوة في لوحة المعلومات معطّلة تحت Cucumber. |
| تحفّظ على الوضع دون واجهة | يحقن `headless: true` الخيار `--headless=old`؛ إذ ينتج `--headless=new` إطارات CDP سوداء بالكامل في تسجيل الشاشة. |
| منفذ العرض الأولي | يعود iframe اللقطة في لوحة المعلومات إلى 1280×800 حتى يكتمل أول تنقل ويبلّغ الجامع في جهة المتصفح عن منفذ العرض الحقيقي. |
| العمال المتوازيون | تحمّل كل عملية عامل في Jest/Vitest الإضافة وتبلّغ كتشغيل منفصل، لذا تحتفظ لوحة المعلومات فقط بحالة أحدث عامل. شغّل بشكل تسلسلي (`--runInBand`) للحصول على تشغيل واحد في لوحة المعلومات. |
| Safari في الوضع الحي | يوصل Safari الإدخال المُصطنع إلى نافذته الأمامية فقط ويظل يبلّغ بالنجاح، لذا فالإدخال الصادر بينما توجد نافذة أخرى في المقدمة لا يصل إلى أي شيء. على Safari تفتح الإضافة لوحة المعلومات خلف المتصفح وتُحضر نافذة الجلسة نفسها إلى المقدمة قبل كل نقرة على عنصر أو إدخال مفاتيح أو مسح أو إرسال. وضع التتبع لا يفتح أي نافذة ولا يتأثر. |

</TabItem>
<TabItem value="python" label="Python">

| القيد | التفاصيل |
|-----------|--------|
| لا لقطة شاشة أو فيديو أو إرفاق Allure لكل اختبار | **أرشيفات التتبع** لكل اختبار مدعومة (`--devtools-trace-granularity test`)، لكن خيارَي `screenshot` و`video` لكل اختبار في محوّل JavaScript وإرفاقه المضمّن عبر `allure-js-commons` ليس لها مقابل في Python - فالأرشيفات هي الملفات الناتجة. |
| تراجع الاحتفاظ المدرك لإعادة المحاولات | تُقبل `retain-on-first-failure` و`on-first-retry` و`on-all-retries` و`retain-on-failure-and-retries` لكنها تتصرف تمامًا مثل `retain-on-failure`: لا شيء مما يُرسل يحمل رقم محاولة، لذا فالاختبار المعاد محاولته يكتب فوق نتيجته السابقة. تسجّل الواجهة الخلفية هذا التراجع. |
| Node مطلوب في كل الأوضاع | الواجهة الخلفية تطبيق Node - تقدّم جامع الصفحة، وتحمل تدفق الأحداث، وتبني أرشيف التتبع - لذا يجب أن يتوفر Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+ حتى في وضع التتبع، حيث لا تُفتح أي نافذة. يعثر المحوّل عليه أو يشغّله نيابةً عنك. |
| خيارات المتصفح مسؤوليتك | لا يوجد خيار `headless`؛ اضبط Chrome عبر كائن `Options` الخاص بـ selenium كما تفعل عادةً. |
| فيديو الوضع الحي يحتاج إلى ffmpeg | بدون `ffmpeg` في `PATH` يُتخطى ترميز `.webm` مع تحذير بدلًا من خطأ. وضع التتبع لا يرمّز شيئًا - إذ تذهب إطاراته إلى شريط الإطارات - لذا لا يحتاج إلى ffmpeg أبدًا. |

</TabItem>
</Tabs>