---
id: capabilities
title: القدرات
description: "حدّد القدرات لاختيار بيئة المتصفح أو الجهاز المحمول التي تعمل فيها اختباراتك، بما في ذلك القدرات المخصصة الخاصة بالمزوّدين وحالات الاستخدام الخاصة."
---

القدرة (capability) هي تعريف لواجهة بعيدة. تساعد WebdriverIO على فهم المتصفح أو بيئة الجهاز المحمول التي ترغب في تشغيل اختباراتك عليها. تكون القدرات أقل أهمية عند تطوير الاختبارات محليًا لأنك تشغلها على واجهة بعيدة واحدة في معظم الأوقات، لكنها تصبح أكثر أهمية عند تشغيل مجموعة كبيرة من اختبارات التكامل في CI/CD.

:::info

تنسيق كائن القدرة محدد بشكل جيد في [مواصفات WebDriver](https://w3c.github.io/webdriver/#capabilities). سيفشل مشغل الاختبارات في WebdriverIO مبكرًا إذا كانت القدرات التي يحددها المستخدم لا تلتزم بتلك المواصفات.

:::

## القدرات المخصصة {#custom-capabilities}

بينما يكون عدد القدرات المحددة الثابتة منخفضًا جدًا، يمكن لأي شخص توفير وقبول قدرات مخصصة خاصة بمشغل الأتمتة أو الواجهة البعيدة:

### امتدادات القدرات الخاصة بالمتصفح {#browser-specific-capability-extensions}

- `goog:chromeOptions`: امتدادات [Chromedriver](https://chromedriver.chromium.org/capabilities)، قابلة للتطبيق فقط للاختبار في Chrome
- `moz:firefoxOptions`: امتدادات [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)، قابلة للتطبيق فقط للاختبار في Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) لتحديد البيئة عند استخدام EdgeDriver لاختبار Chromium Edge

### امتدادات القدرات الخاصة بمزودي الخدمات السحابية {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (المعروفة سابقًا باسم LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- والعديد غيرها...

### امتدادات القدرات الخاصة بمحركات الأتمتة {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- والعديد غيرها...

### قدرات WebdriverIO لإدارة خيارات مشغل المتصفح {#webdriverio-capabilities-to-manage-browser-driver-options}

تتولى WebdriverIO تثبيت مشغل المتصفح وتشغيله نيابةً عنك. تستخدم WebdriverIO قدرة مخصصة تتيح لك تمرير معلمات إلى المشغل.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

خيارات محددة يتم تمريرها إلى Chromedriver عند بدء تشغيله.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

خيارات محددة يتم تمريرها إلى Geckodriver عند بدء تشغيله. على سبيل المثال، `profileRoot` هو المجلد الذي ينشئ فيه Geckodriver ملف تعريف Firefox المؤقت. على نظام Windows في GitHub Actions، تضبطه WebdriverIO على `RUNNER_TEMP`؛ راجع [Firefox على مشغلات Windows](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

خيارات محددة يتم تمريرها إلى Edgedriver عند بدء تشغيله.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

خيارات محددة يتم تمريرها إلى Safari عند بدء تشغيله.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

الحد الأقصى لإجمالي العمال المتوازيين قيد التشغيل للمتصفح/القدرة المحددة. له الأسبقية على [maxInstances](configuration/#maxinstances) و[maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

تحديد ملفات المواصفات (specs) لتنفيذ الاختبار لذلك المتصفح/القدرة. مماثل لـ [خيار الإعداد `specs` العادي](configuration#specs)، لكنه خاص بالمتصفح/القدرة. له الأسبقية على `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

استبعاد ملفات المواصفات من تنفيذ الاختبار لذلك المتصفح/القدرة. مماثل لـ [خيار الإعداد `exclude` العادي](configuration#exclude)، لكنه خاص بالمتصفح/القدرة. يتم الاستبعاد بعد تطبيق خيار الإعداد العام `exclude`.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

بشكل افتراضي، تحاول WebdriverIO إنشاء جلسة WebDriver Bidi. إذا كنت لا تفضل ذلك، يمكنك ضبط هذه العلامة لتعطيل هذا السلوك.

بالنسبة لـ Chrome على Android عبر Appium (مشغل UiAutomator2)، تضبط WebdriverIO أيضًا `appium:chromedriverForwardBiDi: true`، بحيث يقوم Appium بتمرير WebDriver Bidi إلى Chromedriver. يتطلب ذلك Appium 3.9.0 أو أحدث وUiAutomator2 8.7.3 أو أحدث. عندما يتعذر على خادم WebDriver Bidi لجلسة متصفح Appium تشغيل أوامر المتصفح (على سبيل المثال مع الإصدارات الأقدم)، تواصل WebdriverIO الجلسة باستخدام WebDriver Classic وتسجل تحذيرًا.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

في جلسة WebDriver BiDi، يشغّل أوامر العناصر وأوامر المتصفح مثل `getTitle` و`getUrl` و`refresh` و`takeScreenshot` عبر WebDriver BiDi بدلًا من WebDriver Classic. مطلوب لـ [الاختبارات المتوازية في ملف مواصفات](./ParallelTests.md). تجريبي: يغيّر سلوك بعض الأوامر في كل اختبار، على سبيل المثال، يرسل `addValue` و`clearValue` أحداث DOM اصطناعية ويُرسَل `click` عبر Actions API. راجع [تغييرات سلوك أوامر العناصر في BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

يصبح Chrome وEdge من الإصدار 137 إلى 156 أبطأ بعد كل رسالة BiDi كبيرة، مثل لقطة الشاشة ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). استخدم Chrome 157 أو Edge 158 وما بعدهما.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

ينزّل Chromedriver المضمّن مع إصدار Electron هذا بدلًا من الإصدار الموجود في Chrome for Testing، لاختبار تطبيق Electron المعيّن كـ `goog:chromeOptions.binary`. إذا تم ضبط `browserVersion` أيضًا، تستخدم WebdriverIO بدلًا من ذلك Chromedriver الخاص بذلك الإصدار عندما يتعذر تنزيل إصدار Electron أو عند ضبط `CHROMEDRIVER_CDNURL`. تأتي الإصدارات الليلية من [electron/nightlies](https://github.com/electron/nightlies/releases). تضبطه خدمة Electron نيابةً عنك بناءً على إصدار Electron الخاص بالتطبيق.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // a BiDi session replaces the app's window with `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### استخدام Chromium الخاص بـ Playwright {#use-playwrights-chromium}

مع تثبيت `playwright-core` وتنزيل متصفحه (`npx playwright-core install chromium`)، وجّه ملف Chrome التنفيذي إلى Chromium الذي ثبّته Playwright:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

ينطبق هذا فقط عندما تبدأ WebdriverIO تشغيل مشغل المتصفح محليًا.

على Windows، لا تستطيع WebdriverIO قراءة إصدار هذا الملف التنفيذي، لذا تختار Chromedriver الخاص بمتصفح Chrome المثبت لديك إن وُجد، وإلا فأحدث إصدار مستقر. اضبط `browserVersion` على الإصدار الذي يطبعه الأمر `npx playwright-core install --dry-run chromium`، مثل `browserVersion: '160.0.8195.19'`، للحصول على Chromedriver المطابق.

#### خيارات المشغل الشائعة {#common-driver-options}

بينما تقدم جميع المشغلات معلمات مختلفة للإعداد، هناك بعض المعلمات الشائعة التي تفهمها WebdriverIO وتستخدمها لإعداد المشغل أو المتصفح الخاص بك:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

المسار إلى جذر مجلد ذاكرة التخزين المؤقت. يُستخدم هذا المجلد لتخزين جميع المشغلات التي يتم تنزيلها عند محاولة بدء جلسة.

</Option>

##### `binary` {#binary}

<Option type="string">

المسار إلى ملف تنفيذي مخصص للمشغل. إذا تم ضبطه، فلن تحاول WebdriverIO تنزيل مشغل بل ستستخدم المشغل الموجود في هذا المسار. تأكد من توافق المشغل مع المتصفح الذي تستخدمه.

يمكنك توفير هذا المسار عبر متغيرات البيئة `CHROMEDRIVER_PATH` أو `GECKODRIVER_PATH` أو `EDGEDRIVER_PATH`.

</Option>
:::caution

إذا تم ضبط `binary` الخاص بالمشغل، فلن تحاول WebdriverIO تنزيل مشغل بل ستستخدم المشغل الموجود في هذا المسار. تأكد من توافق المشغل مع المتصفح الذي تستخدمه.

:::

#### مضيف مخصص لتنزيل المشغل {#custom-driver-download-host}

إذا تعذّر الوصول إلى شبكات CDN العامة للمشغلات من بيئتك، على سبيل المثال لأنك تشغّل اختباراتك خلف وكيل (proxy) خاص بالشركة أو تنسخ المشغلات في سجل داخلي للحزم، يمكنك توجيه التنزيل إلى مضيف مخصص باستخدام متغيرات البيئة التالية:

- Chrome: `CHROMEDRIVER_CDNURL`، القيمة الافتراضية `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`، القيمة الافتراضية `https://msedgedriver.microsoft.com`

يُتوقع أن يقدّم النسخة المرآة (mirror) أرشيفات المشغل تحت نفس المسارات الموجودة في شبكة CDN الأصلية، على سبيل المثال بالنسبة لـ Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

والذي يحلّ المشغل إلى `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`، حيث `<platform>` هي إحدى القيم `linux64` أو `linux-arm64` أو `mac-x64` أو `mac-arm64` أو `win32` أو `win64`، مثل `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info البيئات غير المتصلة بالإنترنت بالكامل

تعيد هذه المتغيرات توجيه تنزيل المشغل فقط. لمنع WebdriverIO من الوصول إلى الإنترنت العام نهائيًا، يجب استيفاء أربعة شروط إضافية:

- **يجب أن يكون المتصفح متاحًا محليًا.** إذا لم تجد WebdriverIO متصفح Chrome أو Firefox مثبتًا، فإنها تنزّل المتصفح أيضًا، ولا يلتزم هذا التنزيل بهذه المتغيرات. إما أن تثبّت المتصفح على الجهاز أو توجّه WebdriverIO إليه عبر `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **استخدم رقم إصدار كاملًا.** إذا تم حذف `browserVersion`، تقرأ WebdriverIO الإصدار الدقيق من المتصفح المحلي ولا حاجة للبحث عن الإصدار. إذا قمت بضبطه، فاستخدم الإصدار الكامل المكوّن من أربعة أجزاء، مثل `140.0.7339.207`. تتطلب قناة الإصدار (`stable`) أو الإصدار الرئيسي (`140`) أو الإصدار الجزئي (`140.0.7339`) البحث عن الإصدار عبر نقطة نهاية عامة تابعة لـ Google لا يمكن إعادة توجيهها.
- **يجب أن يأتي Chromedriver من Chrome for Testing.** بالنسبة لإصدارات Chrome الأقدم من `153.0.8001.0` على Linux ARM64، وعند استخدام `wdio:electronVersion` دون `browserVersion`، يتم تنزيل Chromedriver من إصدارات Electron على GitHub، والتي لا تعيد هذه المتغيرات توجيهها.
- **تأكد من أن النسخة المرآة تحتوي فعلًا على الإصدار الذي تحتاجه.** إذا تعذّر جلب المشغل من مضيفك — لأن الإصدار غير منسوخ، أو بالقدر نفسه لأن الرابط خاطئ أو تم رفض بيانات الاعتماد — تسجل WebdriverIO تحذيرًا ثم تبحث عن أقرب إصدار معروف بأنه سليم، وهو ما يستعلم مجددًا من نقطة النهاية العامة. تحقق من التحذير لمعرفة المضيف الذي جرت المحاولة معه إذا وصل التشغيل إلى الإنترنت بشكل غير متوقع أو اختار إصدارًا لم تطلبه.

:::

#### خيارات المشغل الخاصة بالمتصفح {#browser-specific-driver-options}

لتمرير الخيارات إلى المشغل، يمكنك استخدام القدرات المخصصة التالية:

- Chrome أو Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

المنفذ الذي يجب أن يعمل عليه مشغل ADB.

مثال: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

بادئة مسار URL الأساسي للأوامر، مثل `wd/url`.

مثال: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

كتابة سجل الخادم في ملف بدلًا من stderr، ويرفع مستوى السجل إلى `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

ضبط مستوى السجل. الخيارات الممكنة `ALL` و`DEBUG` و`INFO` و`WARNING` و`SEVERE` و`OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

تسجيل مفصّل (يعادل `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

عدم تسجيل أي شيء (يعادل `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

الإلحاق بملف السجل بدلًا من إعادة كتابته.

</Option>

##### replayable {#replayable}

<Option type="boolean">

تسجيل مفصّل وعدم اقتطاع السلاسل النصية الطويلة بحيث يمكن إعادة تشغيل السجل (تجريبي).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

إضافة طوابع زمنية قابلة للقراءة إلى السجل.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

عرض السجلات من المتصفح (يتجاوز خيارات التسجيل الأخرى).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

مسار مخصص لـ bidi mapper.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

قائمة مسموح بها مفصولة بفواصل لعناوين IP البعيدة المسموح لها بالاتصال بـ EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

قائمة مسموح بها مفصولة بفواصل لمصادر الطلبات المسموح لها بالاتصال بـ EdgeDriver. استخدام `*` للسماح بأي مصدر مضيف أمر خطير!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

خيارات يتم تمريرها إلى عملية المشغل.

</Option>
</TabItem>
<TabItem value="firefox">

اطلع على جميع خيارات Geckodriver في [حزمة المشغل](https://github.com/webdriverio-community/node-geckodriver#options) الرسمية.

</TabItem>
<TabItem value="msedge">

اطلع على جميع خيارات Edgedriver في [حزمة المشغل](https://github.com/webdriverio-community/node-edgedriver#options) الرسمية.

</TabItem>
<TabItem value="safari">

اطلع على جميع خيارات Safaridriver في [حزمة المشغل](https://github.com/webdriverio-community/node-safaridriver#options) الرسمية.

</TabItem>
</Tabs>

## قدرات خاصة لحالات استخدام محددة {#special-capabilities-for-specific-use-cases}

هذه قائمة بأمثلة توضح القدرات التي يجب تطبيقها لتحقيق حالة استخدام معينة.

### تشغيل المتصفح بدون واجهة (Headless) {#run-browser-headless}

يعني تشغيل متصفح بدون واجهة تشغيل نسخة من المتصفح دون نافذة أو واجهة مستخدم. يُستخدم هذا غالبًا في بيئات CI/CD حيث لا توجد شاشة عرض. لتشغيل متصفح في الوضع بدون واجهة، طبّق القدرات التالية:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // أو 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

يبدو أن Safari [لا يدعم](https://discussions.apple.com/thread/251837694) التشغيل في الوضع بدون واجهة.

</TabItem>
</Tabs>

### أتمتة قنوات المتصفح المختلفة {#automate-different-browser-channels}

إذا كنت ترغب في اختبار إصدار متصفح لم يُطلق بعد كإصدار مستقر، مثل Chrome Canary، يمكنك القيام بذلك عن طريق ضبط القدرات والإشارة إلى المتصفح الذي ترغب في تشغيله، على سبيل المثال:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

عند الاختبار على Chrome، ستقوم WebdriverIO تلقائيًا بتنزيل إصدار المتصفح والمشغل المطلوبين بناءً على `browserVersion` المحدد، على سبيل المثال:

```ts
{
    browserName: 'chrome', // أو 'chromium'
    browserVersion: '116' // أو '116.0.5845.96' أو 'stable' أو 'dev' أو 'canary' أو 'beta' أو 'latest' (مماثل لـ 'canary')
}
```

إذا كنت ترغب في اختبار متصفح تم تنزيله يدويًا، يمكنك توفير مسار الملف التنفيذي للمتصفح عبر:

```ts
{
    browserName: 'chrome',  // أو 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

بالإضافة إلى ذلك، إذا كنت ترغب في استخدام مشغل تم تنزيله يدويًا، يمكنك توفير مسار الملف التنفيذي للمشغل عبر:

```ts
{
    browserName: 'chrome', // أو 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

عند الاختبار على Firefox، ستقوم WebdriverIO تلقائيًا بتنزيل إصدار المتصفح والمشغل المطلوبين بناءً على `browserVersion` المحدد، على سبيل المثال:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // أو 'latest'
}
```

إذا كنت ترغب في اختبار إصدار تم تنزيله يدويًا، يمكنك توفير مسار الملف التنفيذي للمتصفح عبر:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

بالإضافة إلى ذلك، إذا كنت ترغب في استخدام مشغل تم تنزيله يدويًا، يمكنك توفير مسار الملف التنفيذي للمشغل عبر:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

عند الاختبار على Microsoft Edge، تأكد من تثبيت إصدار المتصفح المطلوب على جهازك. يمكنك توجيه WebdriverIO إلى المتصفح المراد تشغيله عبر:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

ستقوم WebdriverIO تلقائيًا بتنزيل إصدار المشغل المطلوب بناءً على `browserVersion` المحدد، على سبيل المثال:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // أو '109.0.1467.0' أو 'stable' أو 'dev' أو 'canary' أو 'beta'
}
```

بالإضافة إلى ذلك، إذا كنت ترغب في استخدام مشغل تم تنزيله يدويًا، يمكنك توفير مسار الملف التنفيذي للمشغل عبر:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

عند الاختبار على Safari، تأكد من تثبيت [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/) على جهازك. يمكنك توجيه WebdriverIO إلى ذلك الإصدار عبر:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## توسيع القدرات المخصصة {#extend-custom-capabilities}

إذا كنت ترغب في تحديد مجموعتك الخاصة من القدرات، على سبيل المثال لتخزين بيانات عشوائية لاستخدامها داخل الاختبارات لتلك القدرة المحددة، يمكنك القيام بذلك على سبيل المثال عن طريق ضبط:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // إعدادات مخصصة
        }
    }]
}
```

يُنصح باتباع [بروتوكول W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) فيما يتعلق بتسمية القدرات، والذي يتطلب حرف `:` (النقطتين)، للدلالة على مساحة أسماء خاصة بالتنفيذ. داخل اختباراتك، يمكنك الوصول إلى قدرتك المخصصة عبر، على سبيل المثال:

```ts
browser.capabilities['custom:caps']
```

لضمان أمان الأنواع (type safety)، يمكنك توسيع واجهة القدرات في WebdriverIO عبر:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```