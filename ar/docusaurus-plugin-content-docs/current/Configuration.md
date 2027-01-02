---
id: configuration
title: الإعدادات
description: "اطّلع على جميع خيارات الإعدادات الخاصة بـ WebDriver وWebdriverIO المستقل ومشغّل اختبارات WDIO، بما في ذلك جميع خطافات مشغّل الاختبارات."
---

تختلف مجموعة الخيارات المتاحة للتحكم في البيئة بحسب [نوع الإعداد](/docs/setuptypes) (مثل استخدام روابط البروتوكول الخام، أو WebdriverIO كحزمة مستقلة، أو مشغّل اختبارات WDIO).

## خيارات WebDriver {#webdriver-options}

الخيارات التالية مُعرَّفة عند استخدام حزمة البروتوكول [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

البروتوكول المستخدم عند الاتصال بخادم برنامج التشغيل (driver server).

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

المضيف (Host) الخاص بخادم برنامج التشغيل.

</Option>

### port {#port}

<Option type="Number" default="undefined">

المنفذ الذي يعمل عليه خادم برنامج التشغيل.

</Option>

### path {#path}

<Option type="String" default="/">

المسار إلى نقطة النهاية (endpoint) الخاصة بخادم برنامج التشغيل.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

معاملات الاستعلام (Query parameters) التي يتم تمريرها إلى خادم برنامج التشغيل.

</Option>

### user {#user}

<Option type="String" default="undefined">

اسم المستخدم الخاص بخدمتك السحابية (يعمل فقط مع حسابات [Sauce Labs](https://saucelabs.com) أو [Browserstack](https://www.browserstack.com) أو [TestingBot](https://testingbot.com) أو [TestMu AI](https://www.testmuai.com/)). إذا تم تعيينه، سيقوم WebdriverIO تلقائيًا بتعيين خيارات الاتصال نيابةً عنك. إذا كنت لا تستخدم مزوّدًا سحابيًا، فيمكن استخدامه للمصادقة مع أي واجهة WebDriver خلفية أخرى.

</Option>

### key {#key}

<Option type="String" default="undefined">

مفتاح الوصول أو المفتاح السري الخاص بخدمتك السحابية (يعمل فقط مع حسابات [Sauce Labs](https://saucelabs.com) أو [Browserstack](https://www.browserstack.com) أو [TestingBot](https://testingbot.com) أو [TestMu AI](https://www.testmuai.com/)). إذا تم تعيينه، سيقوم WebdriverIO تلقائيًا بتعيين خيارات الاتصال نيابةً عنك. إذا كنت لا تستخدم مزوّدًا سحابيًا، فيمكن استخدامه للمصادقة مع أي واجهة WebDriver خلفية أخرى.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

يحدد الإمكانيات (capabilities) التي تريد تشغيلها في جلسة WebDriver الخاصة بك. راجع [بروتوكول WebDriver](https://w3c.github.io/webdriver/#capabilities) لمزيد من التفاصيل.

إلى جانب الإمكانيات المستندة إلى WebDriver، يمكنك تطبيق خيارات خاصة بالمتصفح والمزوّد تتيح إعدادًا أعمق للمتصفح أو الجهاز البعيد. هذه الخيارات موثّقة في وثائق المزوّد المعني، مثل:

- `goog:chromeOptions`: لـ [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: لـ [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: لـ [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: لـ [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: لـ [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: لـ [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

بالإضافة إلى ذلك، من الأدوات المفيدة [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) من Sauce Labs، والتي تساعدك على إنشاء هذا الكائن عبر اختيار الإمكانيات التي تريدها بالنقر.

</Option>
**مثال:**

```js
{
    browserName: 'chrome', // الخيارات: `chrome`، `edge`، `firefox`، `safari`
    browserVersion: '27.0', // إصدار المتصفح
    platformName: 'Windows 10' // منصة نظام التشغيل
}
```

إذا كنت تشغّل اختبارات ويب أو اختبارات أصلية (native) على أجهزة محمولة، فإن `capabilities` تختلف عن بروتوكول WebDriver. راجع [وثائق Appium](https://appium.io/docs/en/latest/guides/caps/) لمزيد من التفاصيل.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

مستوى تفصيل السجلات (logging).

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

المجلد الذي تُخزَّن فيه جميع ملفات سجلات مشغّل الاختبارات (بما في ذلك سجلات المُبلِّغات (reporters) وسجلات `wdio`). إذا لم يتم تعيينه، تُرسَل جميع السجلات إلى `stdout`. بما أن معظم المُبلِّغات مصممة للكتابة إلى `stdout`، يُنصح باستخدام هذا الخيار فقط مع مُبلِّغات معينة يكون من المنطقي فيها إرسال التقرير إلى ملف (مثل مُبلِّغ `junit` على سبيل المثال).

عند التشغيل في الوضع المستقل، فإن السجل الوحيد الذي يُنشئه WebdriverIO هو سجل `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

المهلة الزمنية لأي طلب WebDriver إلى برنامج تشغيل أو شبكة (grid).

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

الحد الأقصى لعدد مرات إعادة محاولة الطلب إلى خادم WebDriver. تتم إعادة المحاولة عند أعطال الشبكة، ورموز حالة HTTP القابلة لإعادة المحاولة، و`unknown error`. أما معظم أخطاء W3C سليمة البنية، مثل `session not created` أو `timeout`، فلا تتم إعادة المحاولة عندها.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

المهلة الزمنية (بالمللي ثانية) لتلقي أمر WebDriver Bidi استجابةً من المتصفح. قم بزيادتها إذا كنت تشغّل أوامر، مثل [`execute`](/docs/api/browser/execute)، تستغرق فعليًا وقتًا أطول من القيمة الافتراضية لإتمامها، وإلا فسيتوقف WebdriverIO عن الانتظار قبل أن ينتهي المتصفح.

يتوقف `execute` أيضًا عند مهلة `script` الخاصة بالجلسة (30 ثانية افتراضيًا، راجع [`setTimeout`](/docs/api/browser/setTimeout)). لاستخدام مهلة `script` أطول من `bidiResponseTimeout`، قم بزيادة كلتيهما.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

المهلة الزمنية (بالمللي ثانية) لقبول المتصفح اتصال WebDriver Bidi. بعد انقضائها، تستمر الجلسة باستخدام WebDriver Classic، وتفشل الأوامر الخاصة بـ Bidi فقط مثل [`mock`](/docs/api/browser/mock). قم بزيادتها إذا كان المتصفح المشغول عند بدء التشغيل، مثل عدة متصفحات تبدأ في الوقت نفسه على مُشغِّل CI، يقبل الاتصال متأخرًا. تحدّ المهلة نفسها من فحص خادم WebDriver Bidi في جلسة متصفح Appium: عندما لا يستجيب الخادم، تستمر الجلسة باستخدام WebDriver Classic وتسجّل تحذيرًا.

ينطبق هذا الخيار على الجلسات في Node.js. أما في المتصفح، على سبيل المثال مع [مشغّل المتصفح](/docs/runner#browser-runner)، فينتظر الاتصال حتى يُفتح أو يفشل.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

يتيح لك استخدام [وكيل (agent)](https://www.npmjs.com/package/got#agent) مخصص من نوع ` http`/`https`/`http2` لإجراء الطلبات.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

حدد `headers` مخصصة لتمريرها في كل طلب WebDriver. إذا كانت شبكة Selenium Grid لديك تتطلب المصادقة الأساسية (Basic Authentification)، فإننا نوصي بتمرير ترويسة `Authorization` عبر هذا الخيار لمصادقة طلبات WebDriver الخاصة بك، على سبيل المثال:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// قراءة اسم المستخدم وكلمة المرور من متغيرات البيئة
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// دمج اسم المستخدم وكلمة المرور مع فاصل النقطتين
const credentials = `${username}:${password}`;
// ترميز بيانات الاعتماد باستخدام Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

دالة تعترض [خيارات طلب HTTP](https://github.com/sindresorhus/got#options) قبل إجراء طلب WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

دالة تعترض كائنات استجابة HTTP بعد وصول استجابة WebDriver. يُمرَّر إلى الدالة كائن الاستجابة الأصلي كمعامل أول، و`RequestOptions` المقابلة كمعامل ثانٍ.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

ما إذا كان لا يتطلب أن تكون شهادة SSL صالحة.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

ما إذا كان سيتم تفعيل [ميزة الاتصال المباشر في Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
لا يفعل شيئًا إذا لم تحتوِ الاستجابة على المفاتيح المناسبة أثناء تفعيل هذا الخيار.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

المسار إلى جذر مجلد التخزين المؤقت (cache). يُستخدم هذا المجلد لتخزين جميع برامج التشغيل التي يتم تنزيلها عند محاولة بدء جلسة.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

لتسجيل أكثر أمانًا، يمكن للتعبيرات النمطية المعيّنة عبر `maskingPatterns` إخفاء المعلومات الحساسة من السجل.
 - صيغة السلسلة النصية هي تعبير نمطي مع أو بدون رايات (flags) (مثل `/.../i`)، ومفصولة بفواصل عند استخدام عدة تعبيرات نمطية.
 - لمزيد من التفاصيل حول أنماط الإخفاء، راجع [قسم Masking Patterns في ملف README الخاص بـ WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**مثال:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

يمكن استخدام الخيارات التالية (بما في ذلك الخيارات المذكورة أعلاه) مع WebdriverIO في الوضع المستقل:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

حدد البروتوكول الذي تريد استخدامه لأتمتة المتصفح. حاليًا، البروتوكول الوحيد المدعوم هو [`webdriver`](https://www.npmjs.com/package/webdriver)، لأنه تقنية أتمتة المتصفح الرئيسية التي يستخدمها WebdriverIO.

إذا كنت تريد أتمتة المتصفح باستخدام تقنية أتمتة مختلفة، فتأكد من تعيين هذه الخاصية إلى مسار يشير إلى وحدة (module) تلتزم بالواجهة التالية:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * بدء جلسة أتمتة وإرجاع [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) خاص بـ WebdriverIO
     * مع أوامر الأتمتة المعنية. راجع حزمة [webdriver](https://www.npmjs.com/package/webdriver)
     * كتطبيق مرجعي
     *
     * @param {Capabilities.RemoteConfig} options خيارات WebdriverIO
     * @param {Function} hook يتيح تعديل العميل قبل إرجاعه من الدالة
     * @param {PropertyDescriptorMap} userPrototype يتيح للمستخدم إضافة أوامر بروتوكول مخصصة
     * @param {Function} customCommandWrapper يتيح تعديل تنفيذ الأوامر
     * @returns نسخة عميل متوافقة مع WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * يتيح للمستخدم الارتباط بجلسات موجودة
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * يغيّر معرّف جلسة النسخة وإمكانيات المتصفح للجلسة الجديدة
     * مباشرةً في كائن المتصفح المُمرَّر
     *
     * @optional
     * @param   {object} instance  الكائن الذي نحصل عليه من جلسة متصفح جديدة.
     * @returns {string}           معرّف الجلسة الجديد للمتصفح
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

اختصر استدعاءات الأمر `url` عن طريق تعيين عنوان URL أساسي.
- إذا كان معامل `url` يبدأ بـ `/`، فستتم إضافة `baseUrl` قبله (باستثناء مسار `baseUrl` إن وُجد).
- إذا كان معامل `url` يبدأ بدون مخطط (scheme) أو `/` (مثل `some/path`)، فستتم إضافة `baseUrl` كاملًا قبله مباشرةً.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

المهلة الزمنية الافتراضية لجميع أوامر `waitFor*`. (لاحظ الحرف الصغير `f` في اسم الخيار.) تؤثر هذه المهلة __فقط__ على الأوامر التي تبدأ بـ `waitFor*` ووقت الانتظار الافتراضي لها.

لزيادة المهلة الزمنية لـ _اختبار_، يرجى مراجعة وثائق إطار العمل.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

الفاصل الزمني الافتراضي لجميع أوامر `waitFor*` للتحقق مما إذا كانت حالة متوقعة (مثل الظهور) قد تغيّرت.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

يجعل الأمر [`$`](/docs/api/browser/$) يطلق الخطأ `StrictSelectorError` عندما يطابق المحدِّد المُعطى أكثر من عنصر واحد، بدلًا من استخدام أول تطابق بصمت. لا يتأثر `$$` بذلك.

يمكنك إلغاء هذا السلوك لاستعلام واحد بتمرير `{ strict: false }` كمعامل ثانٍ، مثل `$('button', { strict: false })`.

راجع دليل [المحدِّدات](/docs/selectors#strict-mode) للحصول على التفاصيل.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

الحد الأقصى لحجم جسم الاستجابة (بالبايت) الذي يمكن إرجاعه عند استخدام الأمر [`mock`](/docs/api/browser/mock). استخدم `0` لتعطيل جمع بيانات الحمولة المُراقَبة.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

إذا كنت تشغّل الاختبارات على Sauce Labs، فيمكنك اختيار تشغيلها عبر مراكز بيانات مختلفة.
استخدم معرّفات المناطق المختصرة `us` (الافتراضي، ويقابل `us-west-1`) أو `eu` (ويقابل `eu-central-1`)، أو أسماء المناطق الكاملة مباشرةً.

__ملاحظة:__ لهذا الخيار تأثير فقط إذا قدّمت خياري `user` و`key` المرتبطين بحسابك على Sauce Labs.

</Option>
*(فقط للأجهزة الافتراضية و/أو المحاكيات، باستثناء `us-east-4` و`asia-south-2` اللتين تستضيفان أجهزة حقيقية فقط)*

## خيارات مشغّل الاختبارات {#testrunner-options}

الخيارات التالية (بما في ذلك الخيارات المذكورة أعلاه) مُعرَّفة فقط لتشغيل WebdriverIO باستخدام مشغّل اختبارات WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

حدد ملفات المواصفات (specs) لتنفيذ الاختبارات. يمكنك إما تحديد نمط glob لمطابقة عدة ملفات في آن واحد، أو تضمين نمط glob أو مجموعة من المسارات في مصفوفة لتشغيلها ضمن عملية عامل (worker) واحدة. تُعتبر جميع المسارات نسبية إلى مسار ملف الإعدادات.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

استبعاد ملفات مواصفات من تنفيذ الاختبارات. تُعتبر جميع المسارات نسبية إلى مسار ملف الإعدادات.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

كائن يصف مجموعات اختبار (suites) متنوعة، يمكنك بعد ذلك تحديدها باستخدام الخيار `--suite` في واجهة سطر الأوامر `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

مماثل لقسم `capabilities` الموصوف أعلاه، باستثناء إمكانية تحديد إما كائن [multi-remote](/docs/multiremote)، أو عدة جلسات WebDriver في مصفوفة للتنفيذ المتوازي.

يمكنك تطبيق نفس الإمكانيات الخاصة بالمزوّد والمتصفح كما هو موضّح [أعلاه](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

الحد الأقصى لإجمالي عدد العمّال (workers) العاملين بالتوازي.

__ملاحظة:__ قد يصل هذا العدد إلى `100` عند إجراء الاختبارات لدى بعض المزوّدين الخارجيين مثل أجهزة Sauce Labs. هناك، لا تُجرى الاختبارات على جهاز واحد، بل على عدة أجهزة افتراضية. إذا كانت الاختبارات ستُشغَّل على جهاز تطوير محلي، فاستخدم عددًا أكثر معقولية، مثل `3` أو `4` أو `5`. في الأساس، هذا هو عدد المتصفحات التي سيتم تشغيلها بشكل متزامن لتنفيذ اختباراتك في الوقت نفسه، لذا فهو يعتمد على حجم ذاكرة RAM في جهازك، وعدد التطبيقات الأخرى التي تعمل عليه.

يمكنك أيضًا تطبيق `maxInstances` داخل كائنات الإمكانيات باستخدام الإمكانية `wdio:maxInstances`. سيحدّ ذلك من عدد الجلسات المتوازية لتلك الإمكانية بعينها.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

الحد الأقصى لإجمالي عدد العمّال العاملين بالتوازي لكل إمكانية.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

يُدرج المتغيرات العامة الخاصة بـ WebdriverIO (مثل `browser` و`$` و`$$`) في البيئة العامة.
إذا عيّنته إلى `false`، فيجب عليك الاستيراد من `@wdio/globals`، على سبيل المثال:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

ملاحظة: لا يتولى WebdriverIO حقن المتغيرات العامة الخاصة بإطار عمل الاختبار.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

إذا كنت تريد أن يتوقف تشغيل الاختبارات بعد عدد معين من حالات فشل الاختبارات، فاستخدم `bail`.
(قيمته الافتراضية `0`، أي تشغيل جميع الاختبارات مهما حدث.) **ملاحظة:** الاختبار في هذا السياق يعني جميع الاختبارات داخل ملف مواصفات واحد (عند استخدام Mocha أو Jasmine) أو جميع الخطوات داخل ملف ميزة (feature) (عند استخدام Cucumber). إذا كنت تريد التحكم في سلوك التوقف داخل اختبارات ملف اختبار واحد، فاطّلع على خيارات [إطار العمل](frameworks) المتاحة.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

الحد الأقصى للوقت بالمللي ثانية الذي قد يستغرقه تشغيل الاختبارات. يُحتسب الوقت منذ لحظة بدء أول ملف مواصفات، لذا لا يُحتسب `onPrepare` وإعداد برنامج التشغيل ضمنه.

عند انتهاء الوقت، لا يبدأ WebdriverIO أي ملفات مواصفات إضافية، وينهي جلسات WebDriver للملفات قيد التشغيل، ويوقف عمّالها، ويشغّل خطافات `onComplete`، ثم يخرج برمز `1`. تُعتبر ملفات المواصفات التي تم إيقافها فاشلة في التقارير ولا تُعاد محاولتها. عيّنه بقيمة أقل ببضع دقائق من المهلة الزمنية لمهمة CI الخاصة بك، حتى تتمكن المُبلِّغات التي تُنشئ تقاريرها في `onComplete`، مثل مُبلِّغ Allure، من كتابتها قبل إنهاء مهمة CI. يتم تجاهله في وضع المراقبة (watch mode).

يحصل العامل الذي يتم إيقافه على 5 ثوانٍ لإنهاء خطافاته ومُبلِّغاته. ملف المواصفات الذي ينتظر المتصفح يفشل عند أمره التالي ويُبلغ عن هذا الفشل. أما ملف المواصفات الذي لا ينتظر المتصفح، مثلًا أثناء `browser.pause()` طويل، فتتم مقاطعته كما في حالة `Ctrl+C`، وقد لا تكون مُبلِّغاته قد كتبت تقريرًا عنه. قد يستغرق إيقاف التشغيل ما يصل إلى 15 ثانية، لذا اترك هامشًا لذلك أيضًا.

مع إطار عمل يشغّل ملفات المواصفات بنفسه، مثل `vitest`، يلغي WebdriverIO تشغيل إطار العمل عند انتهاء الوقت. لا يتم الإبلاغ عن الاختبارات التي لم تنتهِ على أنها فاشلة، لكن التشغيل يخرج مع ذلك برمز `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // يتم إنهاء مهمة CI بعد 60 دقيقة، اترك 5 دقائق لإعداد التقارير
    globalTimeout: 55 * 60 * 1000,
}
```

يمكنك أيضًا تمريره عبر سطر الأوامر: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

عدد مرات إعادة محاولة ملف مواصفات كامل عندما يفشل ككل.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

التأخير بالثواني بين محاولات إعادة تشغيل ملف المواصفات

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

ما إذا كان يجب إعادة محاولة ملفات المواصفات فورًا أو تأجيلها إلى نهاية قائمة الانتظار.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

اختر طريقة عرض مخرجات السجلات.

إذا تم تعيينه إلى `false`، فستُطبع السجلات من ملفات الاختبار المختلفة في الوقت الفعلي. يرجى ملاحظة أن هذا قد يؤدي إلى تداخل مخرجات السجلات من ملفات مختلفة عند التشغيل المتوازي.

إذا تم تعيينه إلى `true`، فسيتم تجميع مخرجات السجلات حسب ملف المواصفات (Test Spec) وطباعتها فقط عند اكتماله.

افتراضيًا، يتم تعيينه إلى `false` بحيث تُطبع السجلات في الوقت الفعلي.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

يتحكم فيما إذا كان WebdriverIO يتحقق تلقائيًا من جميع التأكيدات المرنة (soft assertions) في نهاية كل اختبار. عند تعيينه إلى `true`، سيتم فحص أي تأكيدات مرنة متراكمة تلقائيًا، وسيفشل الاختبار إذا فشل أي منها. عند تعيينه إلى `false`، يجب عليك استدعاء `expect.assertSoftFailures()` للتحقق من التأكيدات المرنة.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

تتولى الخدمات (services) مهمة محددة لا ترغب في الاهتمام بها بنفسك. فهي تعزّز إعداد اختباراتك دون أي جهد يُذكر تقريبًا.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

مزوّدو المحدِّدات (selector providers) الذين يستخدمهم `wdio session` لبناء محدِّدات العناصر. لا يقرأ مشغّل الاختبارات هذا الخيار. تُرتَّب المحدِّدات المرشّحة من المزوّدين قبل المحدِّدات المدمجة. يكون كل إدخال واحدًا مما يلي:

- مسار ملف، نسبي إلى ملف الإعدادات، مثل `'./selectors/e2e.mjs'`؛
- اسم حزمة، يقوم بتحميل `<package>/selector-provider`، أو التصدير الافتراضي للحزمة إذا لم يكن لديها هذا التصدير. الاسم البسيط مثل `'e2e-tools'` يجرّب أولًا `@wdio/e2e-tools-service/selector-provider` و`wdio-e2e-tools-service/selector-provider`؛
- صف (tuple) بالشكل `[path, options]`، مثل `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. إذا كان التصدير الافتراضي دالة، فإنها تُستدعى مع الخيارات وتُرجع مزوّدًا أو مصفوفة من المزوّدين؛
- كائن مزوّد مُضمَّن، `{ name, attributes?, candidates?, locator? }`.

يتم أيضًا فحص [`services`](#services) بحثًا عن تصدير `<package>/selector-provider`، ويتم تخطيها إذا لم يكن لديها هذا التصدير.

تعمل `candidates` و`locator` داخل الصفحة، لذا يجب أن تكون مكتفية ذاتيًا: بلا إغلاقات (closures) على متغيرات خارجية وبلا استيرادات. يتم رفض الدوال المولِّدة (generator methods) والدوال ذات الأسماء المحسوبة عند فتح الجلسة. يمكن لدالة `candidates` أن تُرجع وعدًا (promise)؛ والدالة التي تستغرق أكثر من ثانيتين لا تساهم بأي محدِّدات مرشّحة.

يتم حلّ المحدِّد بالشكل `name:arg` عبر `locator` الخاص بالمزوّد من خلال `custom$`، لذا لا يقبل هذا الشكل سوى مزوّد لديه `locator`. أي محدِّد آخر تُرجعه دالة `candidates` يجب أن يكون CSS يطابق عنصرًا واحدًا بالضبط؛ تتحقق الصفحة منه باستخدام `querySelectorAll`، لذا يتم استبعاد محدِّدات WebdriverIO مثل `aria/Save` أو XPath. أرجِعها بدلًا من ذلك عبر `name:arg` و`locator`. يجب أن تكون أسماء المزوّدين فريدة عبر `snapshots` و`services` و`--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

يحدد إطار عمل الاختبار الذي سيستخدمه مشغّل اختبارات WDIO.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

خيارات خاصة بإطار العمل. راجع وثائق محوّل (adapter) إطار العمل لمعرفة الخيارات المتاحة. اقرأ المزيد عن ذلك في [أطر العمل](frameworks). مع Vitest، يكون المفتاح هو [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

قائمة بميزات cucumber مع أرقام الأسطر (عند [استخدام إطار عمل cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

قائمة المُبلِّغات المراد استخدامها. يمكن أن يكون المُبلِّغ إما سلسلة نصية، أو مصفوفة بالشكل
`['reporterName', { /* خيارات المُبلِّغ */}]` حيث يكون العنصر الأول سلسلة نصية تحتوي على اسم المُبلِّغ، والعنصر الثاني كائنًا يحتوي على خيارات المُبلِّغ.

</Option>
مثال:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

يحدد الفاصل الزمني الذي يجب أن تتحقق فيه المُبلِّغات مما إذا كانت متزامنة، في حال كانت تُبلغ عن سجلاتها بشكل غير متزامن (مثلًا إذا كانت السجلات تُرسَل إلى مزوّد خارجي).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

يحدد الحد الأقصى للوقت المتاح للمُبلِّغات لإنهاء رفع جميع سجلاتها قبل أن يطلق مشغّل الاختبارات خطأً.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

وسائط Node التي يتم تحديدها عند تشغيل العمليات الفرعية.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

تفعيل تحليل أداء المعالج (CPU profiling) لعملية العامل. سيتم إنشاء ملف التحليل تلقائيًا عند خروج عملية العامل.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

تفعيل تحليل الذاكرة (Heap profiling) لعملية العامل. سيتم إنشاء اللقطة تلقائيًا عند خروج عملية العامل (يستخدم محلّل الذاكرة القائم على أخذ العيّنات).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

المجلد الذي ستُحفظ فيه ملفات تحليل المعالج (`.cpuprofile`) وملفات تحليل الذاكرة (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

قائمة بأنماط سلاسل نصية تدعم glob، تُخبر مشغّل الاختبارات بمراقبة ملفات أخرى إضافية، مثل ملفات التطبيق، عند تشغيله باستخدام الراية `--watch`. افتراضيًا، يراقب مشغّل الاختبارات بالفعل جميع ملفات المواصفات.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

يتحكم هذا الخيار في كيفية تعامل التأكيدات مع اللقطات (snapshots) المفقودة أو المتغيّرة، بما في ذلك اللقطات المضمّنة (inline).

- `'new'` يضيف اللقطات المفقودة. يؤدي عدم التطابق مع لقطة موجودة إلى فشل التأكيد.
- `'all'` يضيف اللقطات المفقودة ويحدّث حالات عدم التطابق.
- `'none'` يترك اللقطات دون تغيير. تؤدي اللقطة المفقودة أو غير المتطابقة إلى فشل التأكيد.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

لتحديث اللقطات عن قصد، شغّل `wdio run wdio.conf.ts --updateSnapshots all` (أو `-s all`). تمرير `-s` بدون قيمة يختار `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

يتجاوز مسار اللقطات الافتراضي. على سبيل المثال، لتخزين اللقطات بجوار ملفات الاختبار.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

يستخدم WDIO أداة `tsx` لترجمة ملفات TypeScript. يتم اكتشاف ملف TSConfig الخاص بك تلقائيًا من مجلد العمل الحالي، لكن يمكنك تحديد مسار مخصص هنا أو عبر تعيين متغير البيئة TSX_TSCONFIG_PATH.

راجع وثائق `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

تشغيل شاشة افتراضية للتشغيل على Linux عندما لا يكون أيٌّ من `DISPLAY` أو `WAYLAND_DISPLAY` معيّنًا. عيّنه إلى `false` عندما تشغّل الاختبارات في الوضع بدون واجهة (headless) أو فقط على خدمة سحابية أو شبكة بعيدة. يتحكم فقط فيما إذا كان خادم العرض سيبدأ: عند تعيين `WAYLAND_DISPLAY` فقط، يظل مشغّل الاختبارات يعيّن `XDG_SESSION_TYPE` و`GDK_BACKEND` و`ELECTRON_OZONE_PLATFORM_HINT` إلى `wayland` للتشغيل. راجع [الوضع بدون واجهة وخوادم العرض](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

خادم العرض المراد تشغيله. يجرّب `auto` خادم Weston ويعود إلى Xvfb عندما يكون Weston مفقودًا أو يفشل في البدء. أما `wayland` و`xvfb` فيجرّبان ذلك الخادم فقط.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

تثبيت خادم العرض المفقود باستخدام مدير حزم النظام عندما لا يبدأ أي خادم مثبّت.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

طريقة تشغيل التثبيت المدمج: `root` يثبّت فقط عند التشغيل كمستخدم root، و`sudo` يستخدم `sudo -n` غير التفاعلي عند عدم التشغيل كـ root، أو يثبّت بدونه عندما لا يكون `sudo` مثبّتًا.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

أمر يتم تشغيله بدلًا من التثبيت المدمج، كما هو وبدون `sudo`. لا يعمل إلا مع `displayServerAutoInstall: true`. السلسلة النصية تعمل داخل صدفة (shell)، أما المصفوفة فتعمل بدونها. مع `auto`، يعمل أولًا لـ Weston، ثم مرة أخرى لـ Xvfb فقط إذا ظل Weston غير متاح أو فشل في البدء، وكان Xvfb لا يزال مفقودًا. عيّن `displayServer` إلى الخادم الذي يثبّته الأمر لتخطي محاولة الخادم الآخر.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

عرض شاشة العرض الافتراضية بالبكسل.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

ارتفاع شاشة العرض الافتراضية بالبكسل.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

عمق الألوان لشاشة العرض الافتراضية. لـ Xvfb فقط.

</Option>

## الخطافات (Hooks) {#hooks}

يتيح لك مشغّل اختبارات WDIO تعيين خطافات (hooks) ليتم تفعيلها في أوقات محددة من دورة حياة الاختبار. يتيح ذلك تنفيذ إجراءات مخصصة (مثل التقاط لقطة شاشة إذا فشل اختبار ما).

يتلقى كل خطاف كمعامل معلومات محددة حول دورة الحياة (مثل معلومات حول مجموعة الاختبار أو الاختبار). اقرأ المزيد عن جميع خصائص الخطافات في [ملف الإعدادات النموذجي الخاص بنا](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**ملاحظة:** يتم تنفيذ بعض الخطافات (`onPrepare` و`onWorkerStart` و`onWorkerEnd` و`onComplete`) في عملية مختلفة، وبالتالي لا يمكنها مشاركة أي بيانات عامة مع الخطافات الأخرى الموجودة في عملية العامل.

**الأخطاء التي لا يُبلغ عنها أي اختبار:** مع Jasmine وCucumber، فإن الوعد (promise) الذي يُرفَض عندما لا يكون هناك اختبار أو خطوة قيد التشغيل، قبل انتهاء العامل (على سبيل المثال أمر بدون `await` في آخر خطاف `afterEach`، أو في خطاف `after`)، يؤدي إلى فشل التشغيل، ويسجّله العامل على أنه `Unhandled promise rejection that no test reports`. يستمر العامل في العمل، لذا تظل المُبلِّغات تكتب تقاريرها. إذا انتظر خطافٌ هذا الوعد، ينتهي العامل بعد 60 ثانية من آخر نشاط له، مع تقاريره أيضًا. أما الخطأ الذي يُطلَق عندما لا يكون هناك اختبار أو خطوة قيد التشغيل (على سبيل المثال في مؤقت) بعد بدء الاختبارات، فينهي العامل فورًا مع تقاريره. عندما ينتهي العامل بهذه الطريقة، لا تعمل الخطافات التي لم تُنفَّذ بعد (مثل `after` أو `afterSession`). قبل بدء الاختبارات (في خطافي `beforeSession` و`before`، أو أثناء بدء الجلسة)، ينهي الخطأ المُطلَق العامل فورًا بدون تقارير، لأنه لم يتم تشغيل أي اختبار بعد، أما الوعد الذي يُرفَض فيتبع القواعد المذكورة أعلاه. أثناء تشغيل اختبارات Mocha، يتعامل Mocha مع هذه الأخطاء بنفسه: فهو يتجاهل الرفض غير المعالَج، والخطأ المُطلَق بعد انتهاء التشغيل ينهي العامل. لا يستخدم مشغّل المتصفح (`runner: 'browser'`) هذه القواعد.

### onPrepare {#onprepare}

يتم تنفيذه مرة واحدة قبل تشغيل جميع العمّال.

المعاملات:

- `config` (`object`): كائن إعدادات WebdriverIO
- `param` (`object[]`): قائمة بتفاصيل الإمكانيات

### onWorkerStart {#onworkerstart}

يتم تنفيذه قبل إنشاء عملية عامل، ويمكن استخدامه لتهيئة خدمة معينة لذلك العامل، وكذلك لتعديل بيئات وقت التشغيل بطريقة غير متزامنة.

المعاملات:

- `cid` (`string`): معرّف الإمكانية (مثل 0-0)
- `caps` (`object`): يحتوي على الإمكانيات الخاصة بالجلسة التي سيتم إنشاؤها في العامل
- `specs` (`string[]`): ملفات المواصفات التي سيتم تشغيلها في عملية العامل
- `args` (`object`): كائن سيتم دمجه مع الإعدادات الرئيسية بمجرد تهيئة العامل
- `execArgv` (`string[]`): قائمة بوسائط السلاسل النصية المُمرَّرة إلى عملية العامل

### onWorkerEnd {#onworkerend}

يتم تنفيذه مباشرةً بعد خروج عملية العامل.

المعاملات:

- `cid` (`string`): معرّف الإمكانية (مثل 0-0)
- `exitCode` (`number`): 0 - نجاح، 1 - فشل. العامل الذي تم إنهاؤه بواسطة إشارة (signal) يُبلغ بدلًا من ذلك عن `128` + رقم الإشارة، مثل `139` للإشارة `SIGSEGV`
- `specs` (`string[]`): ملفات المواصفات التي سيتم تشغيلها في عملية العامل
- `retries` (`number`): عدد إعادات المحاولة على مستوى ملف المواصفات المستخدمة كما هو محدد في [_"إضافة إعادات المحاولة على أساس كل ملف مواصفات"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): الإشارة التي أنهت العامل، مثل `SIGSEGV`، أو `null` إذا خرج من تلقاء نفسه

### beforeSession {#beforesession}

يتم تنفيذه مباشرةً قبل تهيئة جلسة webdriver وإطار عمل الاختبار. يتيح لك تعديل الإعدادات بحسب الإمكانية أو ملف المواصفات.

المعاملات:

- `config` (`object`): كائن إعدادات WebdriverIO
- `caps` (`object`): يحتوي على الإمكانيات الخاصة بالجلسة التي سيتم إنشاؤها في العامل
- `specs` (`string[]`): ملفات المواصفات التي سيتم تشغيلها في عملية العامل

### before {#before}

يتم تنفيذه قبل بدء تنفيذ الاختبارات. في هذه المرحلة يمكنك الوصول إلى جميع المتغيرات العامة مثل `browser`. إنه المكان المثالي لتعريف الأوامر المخصصة.

المعاملات:

- `caps` (`object`): يحتوي على الإمكانيات الخاصة بالجلسة التي سيتم إنشاؤها في العامل
- `specs` (`string[]`): ملفات المواصفات التي سيتم تشغيلها في عملية العامل
- `browser` (`object`): نسخة من جلسة المتصفح/الجهاز التي تم إنشاؤها

### beforeSuite {#beforesuite}

خطاف يتم تنفيذه قبل بدء مجموعة الاختبار (في Mocha/Jasmine فقط)

المعاملات:

- `suite` (`object`): تفاصيل مجموعة الاختبار

### beforeHook {#beforehook}

خطاف يتم تنفيذه *قبل* بدء خطاف داخل مجموعة الاختبار (مثلًا يعمل قبل استدعاء beforeEach في Mocha)

المعاملات:

- `test` (`object`): تفاصيل الاختبار
- `context` (`object`): سياق الاختبار (يمثّل كائن World في Cucumber)

### afterHook {#afterhook}

خطاف يتم تنفيذه *بعد* انتهاء خطاف داخل مجموعة الاختبار (مثلًا يعمل بعد استدعاء afterEach في Mocha)

المعاملات:

- `test` (`object`): تفاصيل الاختبار
- `context` (`object`): سياق الاختبار (يمثّل كائن World في Cucumber)
- `result` (`object`): نتيجة الخطاف (تحتوي على الخصائص `error` و`result` و`duration` و`passed` و`retries`)

### beforeTest {#beforetest}

دالة يتم تنفيذها قبل الاختبار (في Mocha وJasmine وVitest فقط).

المعاملات:

- `test` (`object`): تفاصيل الاختبار
- `context` (`object`): كائن النطاق الذي تم تنفيذ الاختبار به

في Mocha وJasmine، يؤدي إطلاق [`SevereServiceError`](./CustomServices.md#service-error-handling) في هذا الخطاف إلى فشل الاختبار: لا يتم تشغيل جسم الاختبار، بينما يظل `afterTest` يُستدعى مع الخطأ.

### beforeCommand {#beforecommand}

يعمل قبل تنفيذ أمر WebdriverIO. بالنسبة لأوامر العناصر، يعمل قبل أن ينتظر WebdriverIO العنصر (راجع [الانتظار التلقائي](./AutoWait.md)).

المعاملات:

- `commandName` (`string`): اسم الأمر
- `args` (`*`): الوسائط التي سيتلقاها الأمر

### afterCommand {#aftercommand}

يعمل بعد تنفيذ أمر WebdriverIO. بالنسبة لأوامر العناصر، يعمل بعد انتظار العنصر. عندما يعيد WebdriverIO محاولة أمر عنصر (مثلًا بعد عنصر قديم (stale))، يتلقى الخطاف النتيجة أو الخطأ الخاص بالمحاولة الأخيرة.

المعاملات:

- `commandName` (`string`): اسم الأمر
- `args` (`*`): الوسائط التي سيتلقاها الأمر
- `result` (`*`): نتيجة الأمر
- `error` (`Error`): كائن الخطأ إن وُجد

### afterTest {#aftertest}

دالة يتم تنفيذها بعد انتهاء الاختبار (في Mocha وJasmine وVitest). تعمل أيضًا بعد انتهاء مهلة الاختبار. مع Mocha، يبدأ الاختبار التالي بعد انتهاء هذا الخطاف (ينتظره Mocha حتى مهلة إضافية واحدة للاختبار، راجع [المهلات الزمنية](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

المعاملات:

- `test` (`object`): تفاصيل الاختبار
- `context` (`object`): كائن النطاق الذي تم تنفيذ الاختبار به
- `result.error` (`Error`): كائن الخطأ في حال فشل الاختبار، وإلا `undefined`
- `result.result` (`Any`): الكائن المُرجَع من دالة الاختبار
- `result.duration` (`Number`): مدة الاختبار
- `result.passed` (`Boolean`): true إذا نجح الاختبار، وإلا false
- `result.retries` (`Object`): معلومات حول إعادات المحاولة المتعلقة باختبار واحد كما هو محدد لـ [Mocha وJasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) وكذلك [Cucumber](./Retry.md#rerunning-in-cucumber)، مثل `{ attempts: 0, limit: 0 }`، راجع
- `result` (`object`): نتيجة الخطاف (تحتوي على الخصائص `error` و`result` و`duration` و`passed` و`retries`)

في Mocha وJasmine، يؤدي إطلاق [`SevereServiceError`](./CustomServices.md#service-error-handling) في هذا الخطاف إلى فشل اختبار كان قد نجح، مثلًا إذا سجّل المتصفح أخطاءً أثناء الاختبار. الاختبار الذي فشل بالفعل يحتفظ بخطئه الخاص، والاختبار الذي تم تخطيه يبقى متخطّى. يتم استدعاء جميع خطافات `afterTest` قبل إفشال الاختبار، لذا فإنها لا تزال تتلقى `result.passed` بالقيمة `true`.

### afterSuite {#aftersuite}

خطاف يتم تنفيذه بعد انتهاء مجموعة الاختبار (في Mocha/Jasmine فقط)

المعاملات:

- `suite` (`object`): تفاصيل مجموعة الاختبار

### after {#after}

يتم تنفيذه بعد انتهاء جميع الاختبارات. لا يزال بإمكانك الوصول إلى جميع المتغيرات العامة من الاختبار.

المعاملات:

- `result` (`number`): 0 - نجاح الاختبار، 1 - فشل الاختبار
- `caps` (`object`): يحتوي على الإمكانيات الخاصة بالجلسة التي سيتم إنشاؤها في العامل
- `specs` (`string[]`): ملفات المواصفات التي سيتم تشغيلها في عملية العامل

### afterSession {#aftersession}

يتم تنفيذه مباشرةً بعد إنهاء جلسة webdriver.

المعاملات:

- `config` (`object`): كائن إعدادات WebdriverIO
- `caps` (`object`): يحتوي على الإمكانيات الخاصة بالجلسة التي سيتم إنشاؤها في العامل
- `specs` (`string[]`): ملفات المواصفات التي سيتم تشغيلها في عملية العامل

### onComplete {#oncomplete}

يتم تنفيذه بعد إيقاف جميع العمّال وقبل خروج العملية مباشرةً. سيؤدي الخطأ المُطلَق في خطاف onComplete إلى فشل تشغيل الاختبارات.

المعاملات:

- `exitCode` (`number`): 0 - نجاح، 1 - فشل
- `config` (`object`): كائن إعدادات WebdriverIO
- `caps` (`object`): يحتوي على الإمكانيات الخاصة بالجلسة التي سيتم إنشاؤها في العامل
- `result` (`object`): كائن النتائج الذي يحتوي على نتائج الاختبارات

### onReload {#onreload}

يتم تنفيذه عند حدوث تحديث (refresh).

المعاملات:

- `oldSessionId` (`string`): معرّف الجلسة القديمة
- `newSessionId` (`string`): معرّف الجلسة الجديدة

### beforeFeature {#beforefeature}

يعمل قبل ميزة (Feature) في Cucumber.

المعاملات:

- `uri` (`string`): المسار إلى ملف الميزة
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): كائن الميزة في Cucumber

### afterFeature {#afterfeature}

يعمل بعد ميزة (Feature) في Cucumber.

المعاملات:

- `uri` (`string`): المسار إلى ملف الميزة
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): كائن الميزة في Cucumber

### beforeScenario {#beforescenario}

يعمل قبل سيناريو (Scenario) في Cucumber.

المعاملات:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): كائن world الذي يحتوي على معلومات حول pickle وخطوة الاختبار
- `context` (`object`): كائن World في Cucumber

### afterScenario {#afterscenario}

يعمل بعد سيناريو (Scenario) في Cucumber.

المعاملات:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): كائن world الذي يحتوي على معلومات حول pickle وخطوة الاختبار
- `result` (`object`): كائن النتائج الذي يحتوي على نتائج السيناريو
- `result.passed` (`boolean`): true إذا نجح السيناريو
- `result.error` (`string`): مكدّس الخطأ (error stack) إذا فشل السيناريو
- `result.duration` (`number`): مدة السيناريو بالمللي ثانية
- `context` (`object`): كائن World في Cucumber

### beforeStep {#beforestep}

يعمل قبل خطوة (Step) في Cucumber.

المعاملات:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): كائن الخطوة في Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): كائن السيناريو في Cucumber
- `context` (`object`): كائن World في Cucumber

### afterStep {#afterstep}

يعمل بعد خطوة (Step) في Cucumber.

المعاملات:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): كائن الخطوة في Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): كائن السيناريو في Cucumber
- `result`: (`object`): كائن النتائج الذي يحتوي على نتائج الخطوة
- `result.passed` (`boolean`): true إذا نجح السيناريو
- `result.error` (`string`): مكدّس الخطأ (error stack) إذا فشل السيناريو
- `result.duration` (`number`): مدة السيناريو بالمللي ثانية
- `context` (`object`): كائن World في Cucumber

### beforeAssertion {#beforeassertion}

خطاف يتم تنفيذه قبل حدوث تأكيد (assertion) في WebdriverIO.

المعاملات:

- `params`: معلومات التأكيد
- `params.matcherName` (`string`): اسم المُطابِق (matcher) الذي استدعاه الاختبار (مثل `toHaveTitle`). بالنسبة للاسم المستعار (alias)، يكون هو اسم الاسم المستعار (مثل `toBeExisting`، وليس `toExist`).
- `params.expectedValue`: القيمة المُمرَّرة إلى المُطابِق
- `params.options`: خيارات التأكيد

### afterAssertion {#afterassertion}

خطاف يتم تنفيذه بعد حدوث تأكيد (assertion) في WebdriverIO.

المعاملات:

- `params`: معلومات التأكيد
- `params.matcherName` (`string`): اسم المُطابِق (matcher) الذي استدعاه الاختبار (مثل `toHaveTitle`). بالنسبة للاسم المستعار (alias)، يكون هو اسم الاسم المستعار (مثل `toBeExisting`، وليس `toExist`).
- `params.expectedValue`: القيمة المُمرَّرة إلى المُطابِق
- `params.options`: خيارات التأكيد
- `params.result` (`object`): نتيجة المُطابِق، مع `pass` (`boolean`) و`message()`. تكون قيمة `pass` هي `true` عندما تطابق القيمةُ القيمةَ المتوقعة، وكذلك مع `.not`: مع `.not`، ينجح التأكيد عندما تكون قيمة `pass` هي `false`.