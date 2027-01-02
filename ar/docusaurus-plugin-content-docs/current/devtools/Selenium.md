---
id: selenium
title: أدوات DevTools لـ Selenium
description: "أضف واجهة تصحيح الأخطاء DevTools إلى اختبارات Selenium WebDriver المكتوبة بلغة JavaScript أو Python مع أي مشغّل اختبارات، وفعّل وضع التتبع."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

محوّل Selenium WebDriver لـ [WebdriverIO DevTools](https://github.com/webdriverio/devtools)، لتصحيح أخطاء اختبارات Selenium المكتوبة بلغة **JavaScript** أو **Python** مع أي مشغّل اختبارات: لوحة تحكم حية وملفات تتبع قابلة لإعادة التشغيل تتضمن لكل خطوة لقطة شاشتها وصفحتها وطلبات الشبكة ووحدة التحكم.

تعمل JavaScript مع **Mocha** أو **Jest** أو **Cucumber** أو سكربت عادي - إذ يكتشف الملحق المشغّل تلقائيًا ويربط حدود الاختبارات وفقًا لذلك. وتعمل Python مع **pytest** أو سكربت عادي، ولا تحتاج تحت pytest إلى أي تغيير في ملفات الاختبار على الإطلاق.

لمعرفة سبب فشل اختبار ما، سواء على جهازك أو في CI فقط، اتبع [تصحيح أخطاء اختبارات Selenium](/docs/devtools/debug-selenium-tests). هذه الصفحة هي المرجع لكل إعداد وخيار.

اختر لغتك من علامات التبويب أدناه؛ وسيبقى اختيارك ساريًا على طول الصفحة.

## التثبيت {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

يتطلب Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+ و`selenium-webdriver` بالإصدار 4.8 أو أحدث. ويحتاج ترميز تسجيل الشاشة `.webm` إلى وجود `ffmpeg` في `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**يتطلب Python 3.10+ و`selenium>=4.44`.** كلاهما مُعلَن في بيانات تعريف الحزمة، لذا يفرضهما pip بدلًا من أن تكتشف علامة تبويب Network فارغة أثناء التشغيل. يشترك التقاط الشبكة عبر واجهة أحداث BiDi العامة التي أعاد selenium توليدها في الإصدار 4.44؛ وقد أُزيل الاتصال الخاص الذي حلّت محله في الإصدار نفسه، والإصدار 4.44 هو ما يحدد الحد الأدنى لـ Python.

ثم ثبّت الواجهة الخلفية (backend)، مرة واحدة:

```bash
selenium-devtools install-backend
```

لا يستطيع pip القيام بذلك نيابة عنك: فحزمة wheel لا تملك خطاف تثبيت، والواجهة الخلفية حزمة Node. إن تخطيت هذه الخطوة فستظل عمليات التشغيل تعمل، متراجعةً إلى جلب `@wdio/devtools-backend` عبر `npx` عند أول استخدام. لكن هذا البديل يكلّف رحلة ذهاب وإياب إلى السجل في كل تشغيل، ويفشل في منتصف الجلسة إذا رفض وكيلٌ (proxy) الحزمة. يخبرك `selenium-devtools backend-path` ما إذا كانت الواجهة الخلفية مثبّتة، ويعيد `install-backend --force` تثبيت واجهة معطوبة، ويزيلها `uninstall-backend`. يتم التثبيت تحت `$XDG_CACHE_HOME` (الافتراضي `~/.cache`).

وجود `chromedriver` في `PATH` لا يطابق متصفح Chrome لديك يُفسد كل تشغيل لـ Selenium؛ أما في حال عدم وجود أي منها في `PATH`، فيحدد Selenium Manager نسخة مطابقة.

</TabItem>
</Tabs>

## الإعداد {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

الحد الأدنى هو استيراد واحد، `import '@wdio/selenium-devtools'`، في ملف الاختبار. تحت Mocha وJest وCucumber لا حاجة لأي شيء آخر؛ فاستدعاء `DevTools.configure(...)` اختياري ولا يغيّر إلا القيم الافتراضية.

كل كتلة أدناه هي **مثال كامل جاهز للنسخ واللصق** يتضمن استدعاء `DevTools.configure(...)`. اختر المشغّل الذي تستخدمه، وضع المقتطف في مشروعك، ثم شغّله.

### Mocha {#mocha}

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

> بديل: تخطَّ الاستيراد في كل ملف واستخدم `mocha --require @wdio/selenium-devtools` لتحميل الملحق مرة واحدة للتشغيل بأكمله. ستظل بحاجة إلى استدعاء `DevTools.configure(...)` مرة واحدة في مكان ما إن أردت خيارات غير افتراضية.

### Jest {#jest}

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

شغّله (تحتاج وحدات ESM إلى العلم التجريبي):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

يعني التقسيم الخاص بـ Cucumber وجود ثلاثة ملفات صغيرة - واحد لتحميل الملحق، وواحد لـ World/الخطافات، وواحد لتعريفات الخطوات.

`features/support/setup.js` - حمّل الملحق واضبطه مرة واحدة:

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

`cucumber.json` - اربط ملف الإعداد **أولًا** حتى يعدّل الملحق Selenium قبل تشغيل أي خطوة:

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

### سكربت Node عادي (دون مشغّل اختبارات) {#plain-node-script-no-test-runner}

إذا شغّلت `node tests/google.test.js` مباشرة فلا يوجد مشغّل يستطيع الملحق الارتباط به تلقائيًا. افتراضيًا ستحصل على اختبار واحد باسم "Selenium Session" في لوحة التحكم يمثّل السكربت بأكمله: عند انتهاء السكربت يُغلق على أنه ناجح (أو يحتفظ بالحالة التي كانت لديه مسبقًا) وتُنهى مجموعته، فتعرض لوحة التحكم التشغيل على أنه منتهٍ. والسكربت الذي يُنهي المشغّل (driver) وينشئ آخر يظل ذلك الاختبار الواحد نفسه. للحصول على حدّ اختبار مُسمّى، استدعِ `DevTools.startTest` / `endTest` حول عملك؛ فالاختبار الذي يُفتح بـ `startTest` يُغلق بواسطة `endTest` الخاص بك، لا عند نهاية السكربت:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // اختياري - يحدد اسم صف الاختبار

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

> استخدم `startTest` / `endTest` فقط مع سكربتات Node العادية. تحت Mocha / Jest / Cucumber يعرف الملحق مسبقًا متى يبدأ كل اختبار وينتهي - واستدعاؤهما يدويًا سينشئ صفوفًا مكررة.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

لا يُضاف شيء إلى ملفات الاختبار - فالملحق يُكتشف تلقائيًا، وعلمٌ واحد يفعّله للتشغيل:

```bash
pytest --devtools tests/              # لوحة تحكم حية
pytest --devtools-trace tests/        # كتابة أرشيف تتبع بدلًا من ذلك (يتضمن --devtools)
```

أو ثبّت الاختيار في المشروع، حتى لا يضطر أحد لتذكّر العلم:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # أرشيف تتبع بدلًا من لوحة تحكم
# devtools_trace_granularity = "test"            # ... أرشيف واحد لكل اختبار
# devtools_trace_policy = "retain-on-failure"    # ... مع الاحتفاظ بما فشل فقط
```

يقبل ملف `pytest.ini` الذي يحتوي على قسم `[pytest]` المفاتيح نفسها. يُغطّى إعدادا التتبع تحت [كم عدد الأرشيفات، وأيها يُحتفظ به](#how-many-archives-and-which-ones-to-keep).

الالتقاط اختياري دائمًا - إذ يجب ألا يغيّر تثبيت الحزمة أبدًا سلوك مجموعة اختبارات موجودة. كل ما يختلف هو *كيفية* موافقتك:

| طريقة التفعيل | النطاق |
|---|---|
| `--devtools` / `--devtools-trace` | هذا التشغيل |
| `devtools` / `devtools_trace` في `[tool.pytest.ini_options]` | هذا المشروع |
| `DEVTOOLS_ENABLE=1` (أو `DEVTOOLS_PORT=<n>`، الذي يرتبط أيضًا بلوحة تحكم قيد التشغيل بالفعل) | هذه الصدفة (shell) - لبيئة CI |

الأعلى أولوية يفوز: سطر الأوامر، ثم ini، ثم البيئة. يوقف `pytest -o devtools=false` قيمة المشروع الافتراضية لتشغيل واحد، ولهذا لا يوجد `--no-devtools`. يختار `DEVTOOLS_TRACE=1` وضع التتبع لكنه **لا** يشغّل الالتقاط بمفرده، لذا فإن تصديره لسكربتاتك الخاصة لا يلتقط أبدًا تشغيل pytest لم تطلبه.

في الوضع الحي تُفتح لوحة التحكم في نافذة متصفح مخصصة و**تبقى مفتوحة بعد التشغيل** لتتمكن من فحص ما حدث؛ أغلقها (أو اضغط `Ctrl-C`) للإنهاء. يبقى نوعان من التشغيل دون التقاط حتى عند التفعيل: `--collect-only`، حيث لا يُنفَّذ شيء، والتشغيل الذي لم يجمع أي اختبارات - وإلا فإن مسارًا مكتوبًا بشكل خاطئ سيُبقي الطرفية معلقة على لوحة تحكم فارغة.

### سكربت Python عادي (دون مشغّل اختبارات) {#plain-python-script-no-test-runner}

سطران حول كود Selenium الموجود لديك:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # افتح لوحة التحكم والتقط كل أمر
# devtools.enable(trace=True)         # أو: اكتب ملف trace.zip دون فتح أي نافذة

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # أبقِ الواجهة مفتوحة للفحص (لا يفعل شيئًا إن لم تكن هناك نافذة مفتوحة)
devtools.disable()
```

إذا تعذّر تشغيل الواجهة الخلفية أو الوصول إليها، يسجّل `enable()` تحذيرًا ويُرجع `None`. يُتخطى الالتقاط وتستمر اختباراتك في العمل - فغياب لوحة التحكم لا يُفشل مجموعة اختبارات أبدًا.

### التشغيل المتوازي (`pytest -n`) {#parallel-runs-pytest--n}

**يعمل pytest-xdist دون أي إعداد إضافي.** يجب على كل عملية تُبلغ ضمن تشغيل واحد أن تتفق على معرّف تشغيل (run id)، وإلا فستعامل الواجهة الخلفية كل اتصال على أنه تشغيل جديد وتمسح ما التقطه التشغيل السابق. ومع xdist فإنها تتفق: يُحمَّل الملحق في **المتحكم (controller)** أيضًا، وتفعيل الالتقاط هناك يحدد المعرّف قبل أن يُنشئ xdist أي عامل - والعمّال عمليات فرعية، لذا فهم يرثونه.

ما يُقرأ فعلًا على أنه تشغيلات منفصلة: استدعاءان مستقلان لـ `pytest`، أو عامل بدأ دون البيئة. صدّر `DEVTOOLS_RUN_ID` بنفسك لضم هذه العمليات في تشغيل واحد.

### عناصر التحكم في التشغيل (Run وRerun وRun-all) {#run-controls-run-rerun-run-all}

تعمل الثلاثة تحت pytest ومع السكربت العادي. إعادة التشغيل ليست رسالة تُرسل إلى العملية الجارية: إذ تُنشئ الواجهة الخلفية عملية جديدة من أمر ينشره المحوّل عند بدء التشغيل، وأي عنصر تحكم لا تستطيع خدمته يبقى معطلًا مع ذكر السبب.

- تحت pytest يختار كل عنصر تحكم صفه عبر **nodeid** (`file.py` أو `file.py::Class` أو `file.py::Class::test`)، باستخدام المفسّر الذي شغّل اختباراتك. أما مع السكربت العادي فتعيد الثلاثة تشغيل السكربت.
- تُحذف الخيارات التي تضيّق نطاق التشغيل من إعادة التشغيل المستهدفة: `-k` و`-m` و`--deselect` و`--lf`/`--ff`/`--sw` و`-n`/`--dist`. فأي مرشّح متبقٍ لا يمكنه إلا أن يضيّق الاختبار المُسمّى إلى لا شيء، وهو ما يُبلغ عنه pytest على أنه خروج سليم.
- تُنشأ إعادة التشغيل في **rootdir** الخاص بـ pytest، وتُحوَّل المسارات الموضعية في أمر Run-all إلى مسارات مطلقة. والخيار الذي يحمل مسارًا *نسبيًا* (`-c` و`--junitxml`) يُحلّ بالنسبة إلى rootdir عند إعادة التشغيل.
- تُبلغ إعادة التشغيل إلى **لوحة التحكم التي ضغطت فيها الزر** ولا تفتح نافذة ثانية. ويحتفظ Run-all باستدعائك الأصلي حتى بعد إعادة تشغيل مستهدفة.

هناك قيدان: لوحة التحكم التي كانت تعمل بالفعل عند اتصالك تحتفظ بالمجلد الذي بدأت فيه، وتحت `pytest -n` تعود حالة لوحة التحكم إلى آخر عامل اتصل.

### Preserve & Rerun {#preserve--rerun}

يحمل الصف الفاشل زرًا ثانيًا بجوار Rerun. يأخذ لقطة للمحاولة، ويعيد تشغيل الاختبار، وتعرض علامة التبويب **Compare** الفروق بين الاثنين: الأوامر ووحدة التحكم والشبكة جنبًا إلى جنب. تُؤخذ اللقطة قبل بدء إعادة التشغيل؛ ويُرفض الحفظ بعد اتصال تشغيل جديد (HTTP 409). أما Rerun العادي فيُسقط كل خط أساس، لذا تختفي علامة التبويب Compare بعد إعادة تشغيل عادية.

</TabItem>
</Tabs>

## خيارات الإعداد {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| الخيار | النوع | الافتراضي | الوصف |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | منفذ خادم الواجهة الخلفية لـ DevTools. يُزاد تلقائيًا إذا كان قيد الاستخدام. |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به خادم الواجهة الخلفية. |
| `openUi` | `boolean` | `true` | فتح واجهة DevTools تلقائيًا في نافذة Chrome جديدة. اضبطه على `false` في CI. |
| `captureScreenshots` | `boolean` | `true` | التقاط لقطة شاشة بعد كل أمر WebDriver ناجح. |
| `headless` | `boolean` | `false` | تشغيل متصفح **الاختبار** دون واجهة (يحقن `--headless=old`). لا تتأثر نافذة واجهة DevTools. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | تسجيل فيديو `.webm` لكل جلسة. تطابق الخيارات صفحة [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | تلقائي | قالب الأمر لإعادة تشغيل كل اختبار. يُستبدل `{{testName}}`. يُشتق تلقائيًا من معاملات المشغّل (argv) إذا أُغفل. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | يفتح `live` واجهة DevTools؛ ويتخطاها `trace` ويكتب أثرًا قابلًا للنقل بدلًا منها؛ ويكتب [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) بيان الآثار (artifacts manifest) فقط، دون تتبع. انظر [وضع التتبع](/docs/devtools/wdio/trace-mode). يتجاوز `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | تخطيط أثر التتبع. يُطبّق فقط عند `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبع واحد لكل جلسة / ملف مواصفات / اختبار. يكتب `'test'` كل واحد إلى `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. يُطبّق فقط عند `mode: 'trace'`. انظر [وضع التتبع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | أي التتبعات يُحتفظ بها. يقترن بـ `traceGranularity: 'test'`. يُطبّق فقط عند `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | تسجيل تسجيل شاشة كثيف ومتواصل داخل التتبع للتنقل إطارًا بإطار في المشغّل. يُطبّق فقط عند `mode: 'trace'`. يتخطى المسجّل القائم على الاستطلاع نبضةً بينما يشغل أمرٌ أو التقاطٌ خاص بإجراءٍ المشغّلَ (driver) (وبمجرد أن يصبح أحدث إطار بعمر ثلاث فترات يستطلع على أي حال، لذا فإن أطول فجوة تقارب ثلاث فترات مضافًا إليها لقطة شاشة واحدة؛ ولا يحدث ذلك أبدًا أثناء نقرة أو كتابة أو التقاط)، ويحتفظ بلقطة الشاشة الخاصة بكل التقاط لإجراء كإطار، حتى لا تصطف عمليات استطلاعه أمام الاختبار. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات، ليعيد المشغّل تشغيلها من الأرشيف بدلًا من الموقع؛ أما `'none'` فلا يخزّن شيئًا. تُعاد الصور دائمًا من الموقع. يُطبّق فقط عند `mode: 'trace'`. انظر [وضع التتبع](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | وضع التتبع + `traceGranularity: 'test'`. لقطة شاشة لكل اختبار، تُرفق مضمّنة في Allure (`image/png`) عبر `allure-js-commons` عندما يكون محوّل مشغّل Allure نشطًا. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | وضع التتبع + `traceGranularity: 'test'`. فيديو تسجيل شاشة لكل اختبار، يُحتفظ به وفق السياسة المحددة، ويُرفق مضمّنًا في Allure (`video/webm`) عبر `allure-js-commons` عندما يكون محوّل مشغّل Allure نشطًا. |
| `emitArtifactsManifest` | `boolean` | تلقائي | كتابة البيان `devtools-artifacts-<sessionId>.json` — الفهرس العام الذي تستهلكه المُبلِّغات/CI لاكتشاف الآثار المُنتَجة — بجوار التتبع. معطّل افتراضيًا؛ و**يُفعَّل تلقائيًا** عندما تكون بيئة تشغيل `allure-js-commons` نشطة. في وضع التتبع فقط. |
| `captureAssertions` | `boolean` | `true` | التقاط تأكيدات `node:assert` و`expect` الخاصة بـ jest وchai (الناجحة والفاشلة) كصفوف إجراءات في التتبع. انظر [التأكيدات](#assertions). اضبطه على `false` لإلغاء التفعيل. |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي رأت به كل صفحة إجابات `fetch`/XHR والمؤقتات وإطارات الحركة وأحداث الإدخال، وموقع كل أمر ضمنه (استدعاء إضافي واحد للصفحة لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبع. ثم يعيد Replay network التشغيل بذلك الترتيب. انظر [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المُعاد تشغيلها، وحجب ما كُتب فيها وقيم ترويسات `Authorization` و`Proxy-Authorization` و`Cookie` و`Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبع، في الوضع الحي ووضع التتبع على حد سواء. يوقف `false` كليهما ([انظر إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء نص وقيمة كل عنصر تطابقه محددات CSS هذه، وكل ما بداخله، في الصفحة المُعاد تشغيلها أيضًا. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة التحكم والتتبع، إضافة إلى كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر ووحدة التحكم والشبكة وDOM والمصادر. يقرأ `{ env: 'NAME' }` القيمة من ذلك المتغير عند البدء؛ وتُتجاهل القيمة التي تقل عن 4 أحرف مع تحذير ([انظر حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> لا يسري مفعول `port` و`hostname` إلا قبل بدء الواجهة الخلفية، وهو ما يحدث عند إنشاء أول مشغّل (driver)، لذا استدعِ `DevTools.configure(...)` قبل ذلك؛ فالاستدعاء اللاحق يتجاهلهما مع تحذير. وتحتفظ إعادة التشغيل بالواجهة الخلفية لعمليتها الأم أيًا كانت قيمتاهما.

> **في CI**، اضبط كلًا من `headless: true` (لإخفاء متصفح الاختبار) و`openUi: false` (لعدم محاولة فتح نافذة لوحة التحكم - فبيئات CI لا تملك شاشة عرض). تستمر الواجهة الخلفية في العمل على المنفذ المُعدّ لتتمكن من فتح الواجهة لاحقًا عند الحاجة.

### التأكيدات {#assertions}

تظهر التأكيدات الناجحة والفاشلة كصفوف في قائمة Actions وفي التتبع، وتصل حالات الفشل إلى علامة التبويب Errors:

- **`node:assert`:** يكون `assert.equal(actual, expected)` صف `assert.equal` يحمل **expected** و**actual**.
- **`expect` العام في jest:** كل استدعاء لمطابِق (matcher) هو صف مُسمّى باسم الاستدعاء، مثل `expect.toBe` أو `expect.not.toBe` أو `expect.resolves.toEqual`. يحمل الصف الفاشل رسالة jest والقيم التي قارنها المطابِق. أما `expect` الذي تستورده المواصفة (`import { expect } from '@jest/globals'`) فهو خاص بها ولا يُلتقط.
- **chai:** يكون `expect(x).to.equal(y)` و`x.should.equal(y)` صفوف `expect.equal` (و`expect.not.equal` عند النفي)، ويكون `assert.equal(a, b)` صف `assert.equal`. تُلتقط نسخة chai التي تحلّها مواصفاتك؛ أما ملحق chai المسجَّل بعد تحميل المحوّل فلا يُلتقط.

التأكيد على قيمة مقروءة من الصفحة يسمّي العنصر الذي قُرئت منه، لذا فإن تحديد الصف يؤطّر ذلك العنصر: يحمل `expect(await heading.getText()).toBe('Secure Area')` المحدِّد الذي عُثر به على `heading`. وتبقى أخطاء jest وchai ومخرجاتهما دون تغيير.

</TabItem>
<TabItem value="python" label="Python">

لا يوجد كائن خيارات - إذ لا يلزم ظهور أي شيء خاص بـ devtools في كود الاختبار. تحت pytest تضبط المحوّل بالطريقة التي تضبط بها pytest؛ ويمرر السكربت معاملات مُسمّاة إلى `enable()`؛ وكل ما لا يملك علمًا هو متغير بيئة.

| علم pytest | `[tool.pytest.ini_options]` | التأثير |
|---|---|---|
| `--devtools` | `devtools = true` | التقاط هذا التشغيل وفتح لوحة التحكم. |
| `--devtools-trace` | `devtools_trace = true` | التقاط هذا التشغيل وكتابة أرشيف تتبع بدلًا من فتح لوحة تحكم. يتضمن `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | وضع التتبع: تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات (`styles`، الافتراضي) أو لا شيء (`none`). انظر [أوراق الأنماط والخطوط](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | أرشيف واحد للتشغيل بأكمله (`session`، الافتراضي) أو واحد لكل اختبار. يتضمن `--devtools-trace`، ما لم تتفوق عليه قيمة صريحة لـ `devtools_trace` (انظر [جدول الأولوية](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | أي الأرشيفات تستحق الاحتفاظ بها. يتضمن `--devtools-trace` بالطريقة نفسها. انظر [كم عدد الأرشيفات، وأيها يُحتفظ به](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | تسجيل حقول كلمات المرور كما كُتبت في الصفحة المُعاد تشغيلها، والتوقف عن حجب كلمات المرور المكتوبة وترويسات الاعتماد مما يرسله المحوّل. انظر [إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (قابل للتكرار) | `devtools_mask_selectors` (واحد في كل سطر) | إخفاء نص وقيمة كل عنصر يطابقه المحدِّد في الصفحة المُعاد تشغيلها أيضًا. |
| `--devtools-record-order` | `devtools_record_order = true` | تسجيل ترتيب إجابات كل صفحة ومؤقتاتها وإطاراتها وأحداث إدخالها ووضع كل أمر ضمنه، ليعيد Replay network التشغيل بذلك الترتيب. يتوفر أيضًا `record_order=True` في `enable()` و`DEVTOOLS_RECORD_ORDER=1`. انظر [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (قابل للتكرار) | | حجب هذه القيمة من كل ما يرسله المحوّل، منذ بدء التشغيل. تُحذف من أوامر Run-all وإعادة التشغيل التي تحتفظ بها لوحة التحكم، لذا فإن إعادة التشغيل من لوحة التحكم لا تحجبها؛ فضّل `--devtools-secret-env`. انظر [حجب الأسرار](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (قابل للتكرار) | `devtools_secret_envs` (أسماء المتغيرات، واحد في كل سطر) | حجب قيمة متغير البيئة هذا، المقروءة عند البدء؛ وترثها إعادة التشغيل. يفعل `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` الشيء نفسه. |

الأعلى أولوية يفوز: سطر الأوامر، ثم ini، ثم البيئة أدناه. يوقف `pytest -o devtools=false` قيمة المشروع الافتراضية لتشغيل واحد، ويفعل `pytest -o devtools_trace_policy=on` الشيء نفسه لأيٍّ من الخيارات الأخرى.

| المتغير | التأثير |
|---|---|
| `DEVTOOLS_ENABLE=1` | تشغيل الالتقاط، عندما لا يكون أي علم أو خيار ini قد فعّله بالفعل. |
| `DEVTOOLS_PORT=<n>` | الارتباط بلوحة تحكم تستمع بالفعل على هذا المنفذ؛ ويفعّل الالتقاط أيضًا. |
| `DEVTOOLS_HOST=<host>` | المضيف الذي يُوصل إلى لوحة التحكم عبره (الافتراضي `localhost`). |
| `DEVTOOLS_TRACE=1` | كتابة أرشيف تتبع بدلًا من فتح لوحة تحكم. يختار الوضع للسكربت العادي؛ أما تحت pytest فلا يفعّل التشغيل بمفرده. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | وضع التتبع: أرشيف واحد للتشغيل بأكمله، أو واحد لكل اختبار. قيمة محيطة، لذا لا يختار وضع التتبع بمفرده أبدًا - اقرنه بـ `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | وضع التتبع: عدم تخزين أي أوراق أنماط أو خطوط في الأرشيف. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | وضع التتبع: أي الأرشيفات تستحق الاحتفاظ بها. قيمة محيطة، لذا لا يختار وضع التتبع بمفرده أبدًا - اقرنه بـ `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | وضع التتبع: استبعاد شريط الإطارات الكثيف من الأرشيف. |
| `DEVTOOLS_A11Y=0` | وضع التتبع: تخطي شجرة A11y ومستطيلات العناصر لكل إجراء. |
| `DEVTOOLS_MASK_INPUTS=0` | تسجيل حقول كلمات المرور كما كُتبت في الصفحة المُعاد تشغيلها، والتوقف عن حجب كلمات المرور المكتوبة وترويسات الاعتماد مما يرسله المحوّل. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | حجب قيم متغيرات البيئة هذه، المقروءة عند البدء، من كل ما يرسله المحوّل. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | محددات CSS مفصولة بفواصل تُخفى مطابقاتها أيضًا في الصفحة المُعاد تشغيلها. |
| `DEVTOOLS_OPEN=0` | عدم فتح نافذة لوحة التحكم (CI). |
| `DEVTOOLS_BIDI=0` | تعطيل BiDi، ومعه التقاط وحدة التحكم والشبكة. |
| `DEVTOOLS_RUN_ID=<id>` | ضم عدة عمليات في تشغيل واحد. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | تشغيل الواجهة الخلفية بأمر صريح بدلًا من الأمر المُحدَّد تلقائيًا. |

متغيرات تُضبط لك لا بواسطتك (مذكورة هنا لتتعرف على أي قيمة غير متوقعة): `DEVTOOLS_RUNNER_CWD` و`DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` و`DEVTOOLS_RERUN_LAUNCH_COMMAND`.

الواجهة الخلفية تطبيق Node، لذا **يجب أن يتوفر Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+ في كل الأوضاع** (وهي أولى الإصدارات التي تتضمن إصلاح مخزن شهادات CA الخاص باختراق شهادة eMudhra الوسيطة، وعلى الإصدار 26 أول إصدار يتضمن إصلاح `JSON.parse` للثغرة CVE-2026-143945؛ ويُرفض الخطّان الفرديان 23 و25) - حتى في وضع التتبع، حيث لا تُفتح أي نافذة للوحة التحكم. فالأمر لا يقتصر على الواجهة: إذ تقدّم الواجهة الخلفية مُجمِّع الصفحة، ويمر تدفق الأحداث بأكمله عبر WebSocket الخاص بها، وفي وضع التتبع هي أيضًا من يبني الأرشيف. يتحقق `enable()` من وجود Node مسبقًا ويسمّي ما هو مفقود بدلًا من الفشل لاحقًا بانتهاء مهلة الإنشاء. يعثر المحوّل على الواجهة الخلفية أو يشغّلها لك، بهذا الترتيب: واجهة خلفية أنشأت هذا التشغيل كإعادة تشغيل، ثم `DEVTOOLS_PORT` (ارتباط)، ثم `DEVTOOLS_BACKEND_CMD`، ثم الواجهة الخلفية المثبّتة بواسطة `selenium-devtools install-backend`، ثم `npx @wdio/devtools-backend@<pinned version>`. يُثبَّت الإصدار لكل إصدار من المحوّل حتى تتحدث الواجهة الخلفية دائمًا وفق عقد الاتصال الخاص بالمحوّل. تقدّم الواجهة الخلفية أيضًا سكربتات الصفحة التي يشغّلها المحوّل بعد كل أمر (فحص جاهزية المُجمِّع، وحقنه وتفريغه، وقراءة توقيتات التنقل)، لذا فهي السكربتات نفسها التي تشغّلها محوّلات JavaScript. يجب أن تكون الواجهة الخلفية التي تشغّلها بنفسك أو ترتبط بها عبر `DEVTOOLS_PORT` أو `DEVTOOLS_BACKEND_CMD` بإصدار لا يقل عن الإصدار المُثبَّت للمحوّل: فمع إصدار أقدم يسجّل التشغيل تحذيرًا ويستمر مع تعطيل إعادة تشغيل DOM وتوقيتات التنقل. انظر [تشغيل الواجهة الخلفية بمفردها](/docs/devtools/dashboard#running-the-backend-on-its-own) إن كنت تفضّل إدارتها بنفسك، أو وجّه `DEVTOOLS_PORT` إلى واحدة تعمل بالفعل، وفي هذه الحالة لا حاجة إلى Node محلي.

### التأكيدات {#assertions-1}

تظهر عبارات `assert` الناجحة والفاشلة كصفوف تحمل **expected** و**actual**، وتصل حالات الفشل إلى علامة التبويب Errors. عبارة `assert` في Python هي جملة لا استدعاء، لذا لا يوجد ما يمكن تغليفه خلافًا لتعديل `node:assert` في محوّل Node - فالنتيجة تأتي من المشغّل.

يسمّي صف التأكيد أيضًا العنصر الذي قُرئت منه قيمته، لذا فإن تحديد الصف يؤطّر ذلك العنصر: يحمل `assert heading.text == "Secure Area"` المحدِّد الذي عُثر به على `heading`، وكذلك القيمة المأخوذة من `get_attribute` أو `is_displayed` أو أي قراءة أخرى لعنصر. ولا تُحتسب إلا القراءة التي تمت في وقت سابق من الاختبار نفسه. أما القيمة المقروءة من الصفحة نفسها، مثل `driver.title` أو `driver.current_url`، فلا تسمّي أي عنصر، حتى لو تطابق نص عنصر ما معها.

**تحت pytest**، تأتي القيم من مُعيد كتابة التأكيدات (assertion rewriter)، لذا يحمل كل صف معاملات حقيقية. يحتاج التقاط التأكيدات *الناجحة* إلى `enable_assertion_pass_hook` الخاص بـ pytest، والذي يفعّله الملحق بنفسه. تحفّظ واحد: يقرر pytest لكل وحدة، *أثناء إعادة كتابتها*، ما إذا كان سيُطلق ذلك الخطاف، لذا فإن الوحدة التي خُزّن الكود البايتي المُعاد كتابته لها مؤقتًا قبل تثبيت الملحق تستمر في الإبلاغ عن حالات الفشل فقط. يذكر المحوّل ذلك مرة واحدة أثناء الجمع ويسمّي ذاكرة التخزين المؤقت التي يجب حذفها - وهي **ليست** دائمًا `__pycache__` المجاور لاختباراتك، إذ إن `sys.pycache_prefix` (المضبوط افتراضيًا في Python النظام على macOS) يرسل كل وحدة مُعاد كتابتها إلى شجرة مركزية واحدة.

**في السكربت العادي** لا يوجد مُعيد كتابة، لذا تأتي النتائج من أحداث الأسطر الخاصة بالمفسّر وتُقرأ القيم من الإطار الذي على وشك تنفيذ التأكيد. ولا تُحلّ إلا القراءات التي لا يمكنها تنفيذ كودك: تُحلّ القيمة الحرفية أو المتغير المحلي، ولا تُحلّ الخاصية أو الاستدعاء، لأن تقييم `driver.current_url` مرة ثانية سيُصدر أمر WebDriver آخر. والتأكيد الذي تعذّرت قراءة قيمته المرصودة بهذه الطريقة لا يسمّي أي عنصر، لأن التخمين من القيمة المتوقعة وحدها قد يؤطّر عنصرًا كان نصه مطابقًا في وقت ما.

</TabItem>
</Tabs>

## وضع التتبع {#trace-mode}

مسار التقاط دون واجهة، في **كلتا اللغتين** - لا تُفتح أي نافذة لواجهة DevTools، ويكتب التشغيل أرشيف تتبع قابلًا للنقل في مجلد `test-results/`، بالبنية نفسها لأثر تتبع WebdriverIO. ولا يختلفان إلا في مقدار ما يمكنك ضبطه من الأثر، وفي الجهة التي تبنيه.

يؤدي `DEVTOOLS_CAPTURE_TIMING=1` في تشغيل بوضع التتبع، بأي من اللغتين، إلى قياس زمن كل التقاط خاص بإجراء. عند كتابة التتبع، يطبع التشغيل جدولًا لكل مِجَسّ إلى stderr ويُلحق السجلات الخام بالملف `capture-timing-<pid>.ndjson` بجوار التتبع. إنه يقيس فقط؛ انظر [قياس تكلفة الالتقاط](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

عند نهاية الجلسة يكتب المحوّل نفسه `trace-<sessionId>.zip` (أو مجلدًا) في `test-results/` بجوار مجلد الاختبار / الإعداد المُحدَّد.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختياري؛ الافتراضي 'zip'
})
```

تُتخطى في وضع التتبع كلٌّ من عملية ربط منفذ الواجهة الخلفية، ونافذة الواجهة، وخيار `screencast`. للاطلاع على المرجع الكامل للميزات (محتويات الأثر، والعارض، واختبار الأجهزة المحمولة، ومتى تختار `zip` مقابل `ndjson-directory`)، انظر [صفحة وضع التتبع](/docs/devtools/wdio/trace-mode).

### آثار لكل اختبار والاحتفاظ بها {#per-test-artifacts-and-retention}

عند `traceGranularity: 'test'` يحصل كل اختبار على مجلد آثار خاص به، ويحدد `tracePolicy` أيها يُحتفظ به (مثل `retain-on-failure`). في هذا الوضع يمكنك أيضًا التقاط `screenshot` (PNG) و`video` (`.webm`) لكل اختبار، وتفعيل `filmstrip` كثيف يُسجَّل داخل التتبع للتنقل إطارًا بإطار. عندما يكون محوّل مشغّل `allure-js-commons` نشطًا، تُرفق التتبعات / لقطات الشاشة / الفيديوهات الخاصة بكل اختبار مضمّنةً في تقرير Allure (ويُفعَّل `emitArtifactsManifest` تلقائيًا)؛ وإلا فإنها تُكتب إلى `test-results/` وتُسجَّل في البيان.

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

لا يوجد كائن خيارات لضبطه - علم تحت pytest، ومعامل مُسمّى في السكربت:

```bash
pytest --devtools-trace tests/        # يتضمن --devtools
DEVTOOLS_TRACE=1 python3 login.py     # سكربت عادي؛ مكافئ لـ devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # اكتب ملف trace.zip بدلًا من فتح لوحة تحكم
```

يُحفظ الأرشيف في `test-results/` بجوار ملف الاختبار الذي جاء منه أول أمر مُلتقط - وهو المجلد نفسه الذي تُكتب إليه فيديوهات تسجيل الشاشة بالفعل - باسم `trace-<sessionId>.zip`، أو باسم كل اختبار عندما تطلب [أرشيفًا واحدًا لكل اختبار](#how-many-archives-and-which-ones-to-keep). وعندما لا يحمل أي أمر موقعًا مصدريًا من كودك، فإنه يتراجع إلى `test-results/` تحت المجلد الحالي.

**لا تُفتح أي نافذة للوحة التحكم.** الأثر هو المُخرَج، والتشغيل الحي يتوقف عند النافذة حتى تغلقها - فوجود نافذة سيحوّل كتابة ملف إلى جلسة تفاعلية. ومع ذلك تبدأ الواجهة الخلفية، لأنها هي من *يبني* الأرشيف: فتحويلات التتبع مكتوبة بـ TypeScript، لذا يطلبها تشغيل Python من الواجهة الخلفية بدلًا من شحن نسخة ثانية منها. وهذا هو الاختلاف الوحيد عن وضع التتبع في محوّل JavaScript الذي لا يحتاج إلى واجهة خلفية، وهو سبب [اشتراط Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+ في كل الأوضاع](#configuration-options).

يلتقط وضع التتبع الصفحة (لقطة شاشة، إضافة إلى شجرة A11y في الصفحة) فقط بعد أمر يمكنه تغييرها، كما يفعل محوّل JavaScript. القراءة أو الانتظار أو البحث (`find_element` و`.text` و`is_displayed()` و`is_enabled()` و`current_url` و`title` و`get_attribute` و...) لا تأخذ لقطة شاشة، ويعرض صفها التقاط آخر أمر أخذ واحدة. والأمر الذي لا يعرف المحوّل أنه قراءة يُلتقط، لذا يُلتقط السكربت أو سلسلة `actions` التي تحرّك الصفحة. يُلتقط أول أمر لكل اختبار له صف في التتبع حتى لو كان قراءة، ليكون للاختبار الذي يبدأ بقراءات إطار، وعندما تلي قراءاتٌ آخر التقاط في الاختبار، تأخذ نهاية الاختبار التقاطًا إضافيًا، يُختم بتوقيت ذلك الالتقاط ويحل محله. في التطبيق الأصلي (native)، يتمثل الالتقاط في لقطة الشاشة ومصدر الصفحة.

بدون تسجيل شاشة مدفوع (تطبيق أصلي، أو Safari، أو Firefox) يُبنى شريط الإطارات من لقطات الشاشة هذه، لذا فإن الأمر الذي لا يأخذ التقاطًا يظل قادرًا على أخذ واحد لشريط الإطارات فقط، دون لقطة شاشة للصف ودون شجرة A11y: كل أمر يُصدره `WebDriverWait` ويعود (الاستطلاع الذي يرفع استثناءً، مثل `NoSuchElementException`، لا يأخذ أيًا منها)، وأي قراءة أخرى بمجرد مرور 200 ms (فترة الاستطلاع في محوّل JavaScript) منذ آخر إطار. والتقاط نهاية الاختبار إطار أيضًا، لذا ينتهي شريط الإطارات حيث انتهى الاختبار.

إلى جانب صفوف الأوامر ولقطات الشاشة والمحددات ووحدة التحكم والشبكة الموصوفة أعلاه، يحمل الأرشيف:

| في الأرشيف | الافتراضي | إلغاء التفعيل |
|---|---|---|
| التنقل الزمني في DOM - تدفق التغييرات الذي يعيد المشغّل تشغيله خطوة بخطوة | مفعّل | - |
| شريط إطارات كثيف - إطارات تسجيل الشاشة، محمولة داخل التتبع بدلًا من `.webm` | مفعّل | `DEVTOOLS_FILMSTRIP=0` |
| شجرة A11y وتراكب العناصر - تُقرأ بجوار كل أمر مُلتقط، بتكلفة رحلتي ذهاب وإياب إضافيتين لكل منها | مفعّل | `DEVTOOLS_A11Y=0` |

لا يرمّز وضع التتبع أي ملف `.webm`، لذا لا يحتاج إلى `ffmpeg` - فالإطارات *هي* شريط الإطارات.

**يُطلب التصدير عند انتهاء التشغيل، لا عند خروج العملية** - يطلبه pytest عند `sessionfinish` ويصدّر `disable()` الخاص بالسكربت قبل أن يغلق قناة النقل، لذا تحصل CI على الأثر سواء وُجدت نافذة أم لم توجد.

### كم عدد الأرشيفات، وأيها يُحتفظ به {#how-many-archives-and-which-ones-to-keep}

يحدد ذلك إعدادان، ولا يعني أيٌّ منهما شيئًا خارج وضع التتبع.

**الدقة (Granularity)** - كم عدد الأرشيفات التي يكتبها التشغيل:

| `--devtools-trace-granularity` | النتيجة |
|---|---|
| `session` (الافتراضي) | أرشيف واحد للتشغيل بأكمله. |
| `test` | أرشيف واحد لكل اختبار، يحتوي كلٌّ منها فقط على أوامر ذلك الاختبار ووحدة تحكمه وشبكته وتغييرات DOM وأشجار a11y وإطارات تسجيل الشاشة الخاصة به. |

لا توجد قيمة `spec` هنا عن قصد. فالمواصفة في هذا المحوّل *هي* ملف الاختبار، لذا فإن اسمًا ثالثًا لن يعني إلا أحد الاثنين أعلاه بصمت.

**السياسة (Policy)** - أي من تلك الأرشيفات يُحتفظ به:

| `--devtools-trace-policy` | النتيجة |
|---|---|
| `on` (الافتراضي) | الاحتفاظ بكل شيء. |
| `retain-on-failure` | الاحتفاظ بما فشل فقط. |
| `retain-on-first-failure` و`on-first-retry` و`on-all-retries` و`retain-on-failure-and-retries` | مقبولة، لكنها تتصرف اليوم **تمامًا مثل `retain-on-failure`**. |

هذه القيم الأربع الأخيرة لا تراعي إعادة المحاولة بعد، ومن المفيد قول ذلك صراحةً بدلًا من اكتشافه من أرشيف كنت تتوقعه: لا شيء مما يضعه هذا المحوّل على قناة الاتصال يحمل رقم محاولة، لذا فإن الاختبار المُعاد يستبدل نتيجته السابقة ولا يمكن طرح السؤال المتعلق بإعادة المحاولة أصلًا. تسجّل الواجهة الخلفية هذا التراجع بدلًا من التظاهر بخلافه. اختر إحداها فقط إن أردت `retain-on-failure` تحت اسم سيحمل معنى أكبر لاحقًا.

يتحد الإعدادان:

| الدقة | السياسة | ما تحصل عليه |
|---|---|---|
| `test` | `retain-on-failure` | الاختبارات التي فشلت فقط. |
| `session` | `retain-on-failure` | أرشيف التشغيل بأكمله، إن فشل أي شيء فيه. |
| أيٌّ منهما | `on` | كل شيء. |

كل أرشيف يُحتفظ به بدقة `test` يُسمّى باسم اختباره (`trace-<test>-<hash>.zip`، حيث تُؤخذ قيمة التجزئة من nodeid الخاص بالاختبار حتى لا تستبدل حالتان مُعلّمتان تتشاركان العنوان نفسه بعضهما). والتشغيل الذي لا يحتفظ بشيء لا يكتب شيئًا على الإطلاق، وهذا هو المقصود - فالأرشيفات المتبقية لديك هي التي تستحق الفتح، والتصدير المرفوض هو السياسة وهي تعمل لا فشل.

اضبطهما لتشغيل واحد:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

أو ثبّتهما في المشروع، ليلتقط المساهم الذي يستنسخ المشروع بالطريقة نفسها دون أن يُخبَر:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

يقبل `[tool.pytest.ini_options]` في `pyproject.toml` المفاتيح نفسها، ويتجاوز `pytest -o devtools_trace_policy=on tests/` أحدها لتشغيل واحد دون تعديل الملف. توجد نسخة مشروحة بالكامل - تتضمن كل إعداد وكل متغير بيئة مع الغرض من كلٍّ منها - في المستودع في [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

يمرر السكربت العادي الإعدادين نفسيهما كمعاملات مُسمّاة:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**تسمية أيٍّ منهما صراحةً تختار وضع التتبع.** فعلم سطر الأوامر وخيار ini ومعامل `enable()` كلها تتضمنه، لأن السياسة أو الدقة لا تعني شيئًا في الوضع الحي واحترام أيٍّ منهما دون الوضع سيُسقط ما طلبته بصمت. أما `DEVTOOLS_TRACE_POLICY` و`DEVTOOLS_TRACE_GRANULARITY` فلا **يفعلان** ذلك عن قصد: فالمتغير المُصدَّر محيطي وقد يكون ضُبط لسكربت مختلف في الصدفة نفسها، لذا فإن تحويل تشغيل حي إلى وضع التتبع على هذا الأساس سيسلب لوحة التحكم التي لم يطلب أحد فقدانها - اقرنهما بـ `DEVTOOLS_TRACE=1`. والتشغيل الذي ينتهي به الأمر إلى تجاهل إعداد تتبع مُصدَّر يسجّل تحذيرًا، بدلًا من أن يتركك تلاحظ أرشيفًا لم يظهر أبدًا.

تحت pytest، تتفوق قيمة `devtools_trace` الصريحة على ذلك التضمين في مستواها وما دونه، لذا يحصل `pytest -o devtools_trace=false` على تشغيل حي من مشروع يثبّت ملف ini الخاص به سياسةً أو دقة. سطر الأوامر (أعلام `--devtools-trace*` و`-o`) مستوى واحد، وملف ini المستوى التالي، وأول صف منطبق أدناه هو الحاسم:

| يُحدَّد وضع التتبع بواسطة | النتيجة |
|---|---|
| `--devtools-trace` | مفعّل |
| `-o devtools_trace=<bool>` | تلك القيمة |
| `--devtools-trace-policy` / `--devtools-trace-granularity`، أو `-o` لأيٍّ منهما | مفعّل |
| `devtools_trace` في ملف ini | تلك القيمة |
| سياسة أو دقة في ملف ini | مفعّل |
| `DEVTOOLS_TRACE` | يقرؤه `enable()` عندما لا يكون أيٌّ مما سبق قد حسم الأمر |

لا يوجد علم لـ "إيقاف التتبع"، لذا فإن `-o devtools_trace=false` هي طريقة سطر الأوامر للتعبير عن ذلك. والسياسة أو الدقة المتروكة دون وضع التتبع لا تأثير لها، ولا تشغّل الالتقاط بمفردها، ويسجّل التشغيل تحذيرًا واحدًا يسمّيها.

</TabItem>
</Tabs>

### عرض التتبع {#viewing-the-trace}

افتح أي ملف تتبع `.zip` في المشغّل الرسمي — واجهة DevTools نفسها في وضع **المشغّل (player)** المخصص:

```bash
npx show-trace path/to/trace.zip      # في مشروع يثبّت المحوّل
npx show-trace test-results/          # مجلد من ملفات zip لكل اختبار، مُدرجة حسب الاختبار
pnpm show-trace path/to/trace.zip     # من المستودع الأحادي devtools
```

يأتي الملف التنفيذي `show-trace` مع `@wdio/selenium-devtools`، لذا فهو متاح في أي مشروع يثبّته — دون أي تبعية إضافية. لا يثبّت مشروع Python أي محوّل JavaScript، لكن المشغّل نفسه يأتي مع الواجهة الخلفية التي يجلبها المحوّل لك بالفعل: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

لأن محوّل Selenium يلتقط **تدفق تغييرات DOM** الخاص بالصفحة ولقطة للعناصر / إمكانية الوصول لكل أمر إلى جانب كل لقطة شاشة، فإن تتبع Selenium يشغّل مجموعة ميزات المشغّل الكاملة — التنقل الزمني في DOM، وعلامة التبويب A11y وتراكب اختيار المحدِّد، وعلامة التبويب Transcript مع Copy-for-LLM، وتداخل Cucumber من Feature ← Scenario ← Step، والخط الزمني القابل للتمرير. يحمل تتبع Python تدفق التغييرات نفسه واللقطة لكل إجراء (قراءة العناصر / a11y هناك في وضع التتبع فقط، ومفعّلة افتراضيًا)؛ وتداخل Gherkin هو البند الوحيد الذي لا مكافئ له في pytest.

يستخدم التتبع مخطط NDJSON قابلًا للنقل، لذا يُفتح ملف `.zip` نفسه (أو المجلد) أيضًا في عارضات تتبع أخرى متوافقة. انظر صفحة **[مشغّل التتبع](/docs/devtools/trace-player)** للشرح الكامل.

لفتح تتبع دون تثبيت أي شيء، أو لمشاركة رابط إليه، استخدم [المشغّل المستضاف](/docs/devtools/trace-player#hosted-player) على [trace.webdriver.io](https://trace.webdriver.io): فهو يحلّل ملف zip داخل علامة تبويب متصفحك ولا يرفع شيئًا، ويفتح ملف zip من رابط عبر `?trace=<url>`، ويمكن لـ[الرابط](/docs/devtools/trace-player#links) أن يحدد الإجراء وعلامة التبويب اللذين يُفتح عليهما.

## الواجهة البرمجية العامة {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // ضبط خيارات وقت التشغيل (انظر أعلاه)
DevTools.startTest(name, meta?)      // تحديد حدّ اختبار مُسمّى (لسكربتات Node العادية فقط)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

تحت Mocha / Jest / Cucumber يرتبط الملحق تلقائيًا بدورة حياة المشغّل، لذا لا تحتاج إلى `startTest` / `endTest` يدويًا - واستدعاؤهما سينشئ صفوفًا مكررة.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # الاتصال والتجهيز؛ متساوي القوة (idempotent)
devtools.disable()                    # الإنهاء والتفكيك؛ آمن عند استدعائه مرتين
devtools.wait_for_dashboard_close()   # الانتظار حتى تُغلق النافذة
devtools.get_capturer()               # كائن SessionCapturer الحي، أو None
devtools.dashboard_url()              # الرابط الذي تُقدَّم عليه لوحة التحكم
devtools.export_trace()               # كتابة أرشيف التتبع الآن (في وضع التتبع فقط)
```

يقبل `enable()` معاملي `host` و`port` اختياريين، إضافة إلى معاملات مُسمّاة:

```python
devtools.enable(trace=True)                            # اكتب ملف trace.zip؛ دون فتح أي نافذة
devtools.enable(trace=True, filmstrip=False)           # ... دون شريط الإطارات الكثيف
devtools.enable(trace=True, a11y=False)                # ... دون قراءة العناصر / a11y لكل إجراء
devtools.enable(trace_granularity='test')              # ... أرشيف واحد لكل اختبار (يتضمن trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... الاحتفاظ بما فشل فقط (يتضمن trace=True)
```

يُطبّق `filmstrip` و`a11y` في وضع التتبع فقط، وكلٌّ منهما مفعّل افتراضيًا (يضبط `DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` الشيء نفسه من البيئة). يتراجع `trace` إلى `DEVTOOLS_TRACE`. ويتراجع `trace_granularity` و`trace_policy` إلى `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`، وتمرير أيٍّ منهما يشغّل وضع التتبع بمفرده - انظر [كم عدد الأرشيفات، وأيها يُحتفظ به](#how-many-archives-and-which-ones-to-keep). والقيمة الواقعة خارج المجموعة المقبولة تُصدر تحذيرًا وتتراجع إلى القيمة الافتراضية بدلًا من أن تُكتشف لاحقًا كملف مفقود.

تحت pytest يدير الملحق كل هذا من `--devtools` / `--devtools-trace` (أو خيار ini المطابق، أو `DEVTOOLS_ENABLE=1`)، وتأتي حدود الاختبارات من خطافات pytest نفسها - فلا يوجد مكافئ لـ `startTest` / `endTest` لاستدعائه.

</TabItem>
</Tabs>

## أمثلة {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

توجد أمثلة عاملة في مجلد `examples/` في المستوى الأعلى من المستودع. ابنِ مساحة العمل مرة واحدة (`pnpm install && pnpm build`)، ثم شغّل من جذر المستودع. يشغّل `pnpm demo:selenium` المثال الافتراضي (Cucumber)؛ أما المتغيرات الخاصة بكل مشغّل فهي:

| المجلد | المشغّل | الأمر |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha على Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

توجد أمثلة Python في [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). ثبّت المحوّل وابنِ مساحة العمل مرة واحدة (`pnpm install && pnpm build`، لتكون الواجهة الخلفية موجودة)، ثم شغّل من جذر المستودع. تعمل العروض التوضيحية باستخدام `python3` مباشرة، لذا يجب تثبيت المحوّل في ذلك المفسّر: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| المثال | ما يوضحه | الأمر |
|---|---|---|
| `scripts/web_form.py` | إعداد السكربت العادي بثلاثة أسطر | `pnpm demo:python` |
| `scripts/login.py` | سكربت أطول: تنقل، وملء نموذج، وتأكيدات | `pnpm demo:python:login` |
| `mobile/android/`، `mobile/ios/` | Appium: تطبيق الساعة على Android، أو الإعدادات على iOS مع `DEVTOOLS_MOBILE_PLATFORM=ios` (نفّذ `pip install -r examples/selenium-py/requirements-mobile.txt` أولًا) | `pnpm demo:python:mobile` |
| `pytest/` | pytest مع صنف واختبار على مستوى الوحدة، إضافة إلى ملف `pytest.ini` يثبّت `devtools = true` ويشرح كل إعداد آخر ووظيفته. يعمل في الوضع الحي؛ ويحوّله `DEVTOOLS_MODE=trace` إلى أرشيف واحد لكل اختبار فاشل عبر ملف `conftest.py` الخاص بالمثال (المحوّل نفسه لا يقرأ `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## الميزات {#features}

يوفر محوّل Selenium تجربة واجهة DevTools نفسها التي يوفرها WebdriverIO، في كلتا اللغتين. كل ميزة أدناه تُلتقط تلقائيًا دون أي إعداد خاص بكل ميزة — يكفي `DevTools.configure({})` الأساسي في JavaScript، أو `pytest --devtools` في Python. تتدفق بيانات وحدة التحكم والشبكة عبر معالجات BiDi الخاصة بـ Selenium، مع بديل المُجمِّع المحقون في JavaScript. وتقود الروابط إلى المرجع الكامل لكل ميزة.

- **[إعادة تشغيل الاختبارات تفاعليًا وعرضها](/docs/devtools/wdio/interactive-test-rerunning)** - معاينات حية للمتصفح، ولقطات شاشة لكل أمر، وإعادة تشغيل الاختبار/المجموعة بنقرة واحدة
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - أخذ لقطة لاختبار فاشل، وإعادة تشغيله، وعرض الفروق بين التشغيلين جنبًا إلى جنب
- **[دعم أطر عمل متعددة](/docs/devtools/wdio/multi-framework-support)** - اكتشاف تلقائي لـ Mocha أو Jest أو Cucumber أو سكربت عادي في JavaScript؛ وpytest أو سكربت عادي في Python
- **[سجلات وحدة التحكم](/docs/devtools/wdio/console-logs)** - التقاط مخرجات وحدة تحكم المتصفح وفحصها
- **[سجلات الشبكة](/docs/devtools/wdio/network-logs)** - مراقبة استدعاءات API ونشاط الشبكة
- **[البيانات الوصفية](/docs/devtools/wdio/metadata)** - قدرات الجلسة والبيئة والتوقيتات لكل جلسة متصفح
- **[TestLens](/docs/devtools/wdio/testlens)** - الانتقال من أي أمر إلى سطر المصدر الذي أطلقه
- **[تسجيل شاشة الجلسة](/docs/devtools/wdio/screencast)** - تسجيل فيديو تلقائي لجلسات المتصفح
- **توقيتات التنقل** - بعد كل أمر تنقل، تُرفق بصف ذلك الأمر توقيتات التحميل / جاهزية DOM / الاستجابة، وأعداد الموارد، وملفات تعريف الارتباط، ومعلومات المستند. يعرض ملخص الصف زمن التحميل بالمللي ثانية بمنزلتين عشريتين، مثل `246.40 ms`؛ وتبقى التوقيتات بدقتها الكاملة في بيانات أداء الصف
- **[وضع التتبع](/docs/devtools/wdio/trace-mode)** - التقاط دون واجهة يُنتج ملف `trace.zip` قابلًا للنقل (دون نافذة واجهة)، في كلتا اللغتين، مع تقسيم لكل اختبار واحتفاظ في كلتيهما (`traceGranularity` / `tracePolicy` في JavaScript؛ و`--devtools-trace-granularity` / `--devtools-trace-policy` في Python). تبقى `screenshot` / `video` لكل اختبار والإرفاق المضمّن في Allure خاصة بـ JavaScript فقط؛ انظر [وضع التتبع](#trace-mode)

في JavaScript، تسجيل الشاشة هو الميزة الوحيدة التي لها خيارات خاصة بها (انظر [خيارات الإعداد](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

في Python تصل مخرجات التشغيل نفسه أيضًا إلى علامة التبويب Console: سجلات `logging` في Python (الخاصة بـ selenium والمحوّل) ومخرجات `print()` الخاصة بالاختبار، والتي تُنسخ بحيث تظل طرفيتك تعرضها.

في Python لا يحتاج تسجيل الشاشة إلى أي إعداد: يبث Chrome الإطارات عبر CDP، وتتراجع المتصفحات الأخرى إلى لقطة الشاشة الخاصة بكل أمر، ويحتاج ترميز `.webm` إلى وجود `ffmpeg` في `PATH`. في وضع التتبع تصبح الإطارات نفسها شريط الإطارات الكثيف للأرشيف بدلًا من `.webm`، لذا لا يُرمَّز شيء ولا حاجة إلى `ffmpeg`؛ وفي غياب بث مدفوع يُبنى شريط الإطارات ذاك من لقطات شاشة الأوامر المُلتقطة إضافة إلى استطلاعات الانتظار والقراءات بحد أقصى كل 200 ms (انظر [وضع التتبع](#trace-mode)).

## آلية العمل {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

يعدّل الملحق النماذج الأولية (prototypes) لـ `Builder` و`WebDriver` و`WebElement` في `selenium-webdriver` وقت الاستيراد:

- **`Builder.build()`** - بعد الإنشاء، يُسجَّل المشغّل (driver) لدى ملتقط الجلسة وتُشغَّل الواجهة الخلفية لـ DevTools في عملية فرعية منفصلة.
- **كل تابع عام في `WebDriver` / `WebElement`** - يُغلَّف بالتقاط الأوامر (المعاملات + النتيجة + لقطة الشاشة + مصدر الاستدعاء).
- **`WebDriver.quit()`** - خطاف تنظيف يُنتظر يُفرغ ترميز تسجيل الشاشة، ومخزن WebSocket المؤقت، والبيانات الوصفية النهائية قبل تنفيذ quit الأصلي.

عندما يكون BiDi متاحًا (Chrome ≥114)، تتدفق سجلات وحدة التحكم واستثناءات JavaScript وأحداث الشبكة مباشرة عبر معالجات BiDi الخاصة بـ Selenium. وإلا يتراجع الملحق إلى سكربت مُجمِّع محقون في جانب المتصفح، لذا تظل جلسة Safari أو Appium تُدرج كل طلب، من مصدرين خاصين بالصفحة نفسها. يمر استدعاء `fetch` / `XMLHttpRequest` عبر تعديل المُجمِّع ويحمل طريقته وترويساته وحالته وجسمه. أما كل تحميل آخر (المستند، والسكربتات، والأنماط، والصور، والخطوط) فيأتي من مخزن Resource Timing الخاص بالصفحة مع توقيته وحجمه، لكن دون ترويسات أو جسم، ودون حالة على Safari؛ وتوضح علامة التبويب Network ذلك في كل صف من هذا النوع.

يكون `driver.wait()` صفًا واحدًا مُسمّى باسم ما انتظره، مع تداخل الأوامر التي أصدرها شرطه تحته بدلًا من صف لكل استطلاع؛ انظر [الانتظارات](/docs/devtools/wdio/trace-mode#waits).

يُسجَّل المُجمِّع في جانب الصفحة عند بداية المستند عبر BiDi (`script.addPreloadScript`)، لذا تجهّز كل صفحة نفسها قبل تشغيل أي من سكربتاتها الخاصة؛ وفي غياب BiDi يتراجع إلى حقن `<script>` بعد كل تنقل. يسجّل **تدفق تغييرات DOM** الخاص بالصفحة ولقطة للعناصر / إمكانية الوصول لكل أمر، لذا يحمل التتبع ما يكفي لإعادة بناء DOM الحي عند كل خطوة (مع تعيين لكل تنقل) — وهذا ما يشغّل التنقل الزمني في DOM وعلامة التبويب A11y في المشغّل بدلًا من إعادة تشغيل تعتمد على لقطات الشاشة فقط.

</TabItem>
<TabItem value="python" label="Python">

لا توجد نماذج أولية لتعديلها، لذا يغلّف محوّل Python التابع الوحيد الذي يمر عبره كل أمر، إضافة إلى حلقة الانتظار في selenium:

- **`WebDriver.execute()`** - نقطة الاختناق الوحيدة التي يمر عبرها كل أمر. تفوّض توابع العناصر إليها أيضًا (`self._parent.execute`)، لذا تُلتقط `click` و`send_keys` و`text` بواسطة الغلاف نفسه دون المساس بأصناف العناصر.
- **`WebDriverWait.until()` / `until_not()`** - الانتظار حلقة في جانب العميل لا يراها `execute` إلا كاستطلاعاتها، لذا تُعدَّل أيضًا: فتصبح صفًا واحدًا مُسمّى باسم ما انتظرته، مع تداخل الأوامر التي أصدرها شرطها تحتها، والانتظار الذي انتهت مهلته صف فاشل يحمل `TimeoutException`. انظر [الانتظارات](/docs/devtools/wdio/trace-mode#waits).
- **إعداد الجلسة** - عند أول أمر حقيقي يُسجَّل المشغّل (driver)، وتُرسل البيانات الوصفية، ويُجهَّز BiDi والمُجمِّع وتسجيل الشاشة.
- **`quit()`** - يُعترض قبل تفكيك الجلسة، ليُرمَّز تسجيل الشاشة وتُفرغ الإطارات النهائية بينما لا يزال المشغّل موجودًا.

تتدفق بيانات وحدة التحكم واستثناءات JavaScript والشبكة عبر طبقة BiDi في selenium (4.44+)، والتي يفعّلها المحوّل لك بحقن القدرة `webSocketUrl` في طلب `newSession`. وحيث لا يوفر المشغّل أي BiDi على الإطلاق (Safari، وكل جلسة يقدّمها Appium) يملأ مُجمِّع الصفحة المحقون علامة التبويب Network بدلًا من ذلك، من مصدرين خاصين بالصفحة نفسها. يمر استدعاء `fetch` / `XMLHttpRequest` عبر تعديله ويحمل الطريقة والترويسات والحالة والجسم. أما كل تحميل آخر فيأتي من مخزن Resource Timing الخاص بالمستند مع توقيته وحجمه، لكن دون ترويسات أو جسم، ودون حالة على Safari.

يأتي **تدفق تغييرات DOM** من المُجمِّع نفسه في جانب المتصفح الذي تستخدمه JavaScript، مسجَّلًا عند بداية المستند عبر BiDi لتجهّز الصفحة نفسها قبل تشغيل أي من سكربتاتها الخاصة. ومع تعطيل BiDi (`DEVTOOLS_BIDI=0`) يُحقن المُجمِّع لكل مستند عبر `<script>` بدلًا من ذلك. على Chrome يدفع المتصفح تسجيل الشاشة عبر websocket خاص به لـ CDP — منفصل عن قناة أوامر الجلسة، وهذا ما يجعل بث إطارات حقيقي آمنًا في حين أن جلسة Selenium ليست آمنة للاستخدام من عدة خيوط.

</TabItem>
</Tabs>

## الأجهزة المحمولة (Appium) {#mobile-appium}

تُلتقط جلسات Appium في الوضع الحي ووضع التتبع، في كلتا اللغتين. تُلتقط جلسة متصفح الجوال مثل جلسة سطح المكتب؛ أما التطبيق الأصلي فيحصل على الأوامر ولقطات الشاشة وبيانات العناصر من شجرة XML الخاصة بالمنصة، دون DOM: في وضع التتبع تُبنى قائمة العناصر وشجرة إمكانية الوصول لكل إجراء من مصدر صفحة التطبيق، المقروء بجوار لقطة شاشته، وهو ما يمثّل على iOS معظم تكلفة الالتقاط. يرسل محوّل Python مصدر الصفحة إلى الواجهة الخلفية للوحة التحكم، التي تبنيهما عند كتابة التتبع. يقرر هذا المحوّل بناءً على قدرات بدء التشغيل، لذا يُلتقط نصف webview في التطبيق الهجين كما لو كان لا يزال أصليًا (خدمة WebdriverIO وحدها تتبع تبديلات السياق).

جرّبه باستخدام `pnpm demo:selenium:mobile` (JavaScript) أو `pnpm demo:python:mobile` (Python)، مع التشغيل من جذر نسخة مبنية من مستودع devtools (خطوات الإعداد في [تشغيل مثال](/docs/devtools/mobile#running-an-example)). يشغّل `DEVTOOLS_MOBILE_PLATFORM=ios` مواصفة iOS، ويقود `DEVTOOLS_MOBILE=web` المتصفح الخاص بالجهاز. المتطلبات المسبقة موجودة في [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md)؛ وانظر [صفحة اختبار الأجهزة المحمولة](/docs/devtools/mobile) للمرجع الكامل للأجهزة المحمولة. تُلتقط شبكة التطبيق الأصلي عندما تضبط الجلسة `appium:intercept: true` ويشغّل Appium الملحق appium-interceptor؛ انظر [شبكة التطبيق الأصلي](/docs/devtools/mobile#native-app-network).

## القيود {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| القيد | التفاصيل |
|-----------|--------|
| إعادة تشغيل خطوة فرعية في Cucumber | يستهدف مرشّح `--name` في Cucumber السيناريوهات، لا خطوات Gherkin الفردية. لذا تُعطَّل إعادة التشغيل لكل خطوة في لوحة التحكم تحت Cucumber. |
| تحفّظ وضع التشغيل دون واجهة | يحقن `headless: true` الخيار `--headless=old`؛ إذ يُنتج `--headless=new` إطارات CDP سوداء بالكامل في تسجيل الشاشة. |
| منفذ العرض الأولي | يتراجع iframe اللقطة في لوحة التحكم إلى 1280×800 حتى يكتمل أول تنقل ويُبلغ المُجمِّع في جانب المتصفح عن منفذ العرض الحقيقي. |
| العمّال المتوازيون | تحمّل كل عملية عامل في Jest/Vitest الملحق وتُبلغ كتشغيل منفصل، لذا لا تحتفظ لوحة التحكم إلا بحالة أحدث عامل. شغّل بشكل متسلسل (`--runInBand`) للحصول على تشغيل واحد في لوحة التحكم. |
| Safari في الوضع الحي | لا يوصل Safari الإدخال المُصطنع إلا إلى نافذته الأمامية ويُبلغ عن النجاح مع ذلك، لذا فإن الإدخال الصادر بينما تكون نافذة أخرى في الأمام لا يصل إلى شيء. على Safari يفتح الملحق لوحة التحكم خلف المتصفح ويُحضر نافذة الجلسة نفسها إلى الأمام قبل كل نقرة على عنصر أو إدخال مفاتيح أو مسح أو إرسال. لا يفتح وضع التتبع أي نافذة ولا يتأثر. |

</TabItem>
<TabItem value="python" label="Python">

| القيد | التفاصيل |
|-----------|--------|
| لا لقطة شاشة أو فيديو أو إرفاق Allure لكل اختبار | **أرشيفات التتبع** لكل اختبار مدعومة (`--devtools-trace-granularity test`)، لكن خياري `screenshot` و`video` لكل اختبار في محوّل JavaScript وإرفاقه المضمّن عبر `allure-js-commons` لا مكافئ لها في Python - فالأرشيفات هي الآثار. |
| تراجع الاحتفاظ المراعي لإعادة المحاولة | تُقبل `retain-on-first-failure` و`on-first-retry` و`on-all-retries` و`retain-on-failure-and-retries` لكنها تتصرف تمامًا مثل `retain-on-failure`: لا شيء على قناة الاتصال يحمل رقم محاولة، لذا فإن الاختبار المُعاد يستبدل نتيجته السابقة. وتسجّل الواجهة الخلفية هذا التراجع. |
| Node مطلوب في كل الأوضاع | الواجهة الخلفية تطبيق Node - تقدّم مُجمِّع الصفحة، وتحمل تدفق الأحداث، وتبني أرشيف التتبع - لذا يجب أن يتوفر Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+ حتى في وضع التتبع، حيث لا تُفتح أي نافذة. يعثر المحوّل عليها أو يشغّلها لك. |
| خيارات المتصفح متروكة لك | لا يوجد خيار `headless`؛ اضبط Chrome عبر كائن `Options` الخاص بـ selenium كما تفعل عادةً. |
| فيديو الوضع الحي يحتاج إلى ffmpeg | في غياب `ffmpeg` في `PATH` يُتخطى ترميز `.webm` مع تحذير بدلًا من خطأ. لا يرمّز وضع التتبع أي فيديو - إذ تذهب إطاراته إلى شريط الإطارات - لذا لا يحتاج إلى ffmpeg أبدًا. |

</TabItem>
</Tabs>