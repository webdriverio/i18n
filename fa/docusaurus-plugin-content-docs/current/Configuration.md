---
id: configuration
title: پیکربندی
description: "همه گزینه‌های پیکربندی WebDriver، WebdriverIO مستقل و WDIO testrunner، از جمله همه هوک‌های testrunner را در این صفحه ببینید."
---

بسته به [نوع راه‌اندازی](/docs/setuptypes) (مثلاً استفاده از bindingهای خام پروتکل، WebdriverIO به‌عنوان بسته مستقل یا WDIO testrunner)، مجموعه متفاوتی از گزینه‌ها برای کنترل محیط در دسترس است.

## گزینه‌های WebDriver {#webdriver-options}

گزینه‌های زیر هنگام استفاده از بسته پروتکل [`webdriver`](https://www.npmjs.com/package/webdriver) تعریف می‌شوند:

### protocol {#protocol}

<Option type="String" default="http">

پروتکلی که برای ارتباط با سرور درایور استفاده می‌شود.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

میزبان (host) سرور درایور شما.

</Option>

### port {#port}

<Option type="Number" default="undefined">

پورتی که سرور درایور شما روی آن قرار دارد.

</Option>

### path {#path}

<Option type="String" default="/">

مسیر endpoint سرور درایور.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

پارامترهای query که به سرور درایور ارسال می‌شوند.

</Option>

### user {#user}

<Option type="String" default="undefined">

نام کاربری سرویس ابری شما (فقط برای حساب‌های [Sauce Labs](https://saucelabs.com)، [Browserstack](https://www.browserstack.com)، [TestingBot](https://testingbot.com) یا [TestMu AI](https://www.testmuai.com/) کار می‌کند). در صورت تنظیم، WebdriverIO به‌طور خودکار گزینه‌های اتصال را برای شما تنظیم می‌کند. اگر از یک ارائه‌دهنده ابری استفاده نمی‌کنید، می‌توان از این گزینه برای احراز هویت در هر backend دیگر WebDriver استفاده کرد.

</Option>

### key {#key}

<Option type="String" default="undefined">

کلید دسترسی یا کلید محرمانه سرویس ابری شما (فقط برای حساب‌های [Sauce Labs](https://saucelabs.com)، [Browserstack](https://www.browserstack.com)، [TestingBot](https://testingbot.com) یا [TestMu AI](https://www.testmuai.com/) کار می‌کند). در صورت تنظیم، WebdriverIO به‌طور خودکار گزینه‌های اتصال را برای شما تنظیم می‌کند. اگر از یک ارائه‌دهنده ابری استفاده نمی‌کنید، می‌توان از این گزینه برای احراز هویت در هر backend دیگر WebDriver استفاده کرد.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

capabilityهایی را که می‌خواهید در نشست WebDriver خود اجرا کنید تعریف می‌کند. برای جزئیات بیشتر به [پروتکل WebDriver](https://w3c.github.io/webdriver/#capabilities) مراجعه کنید.

علاوه بر capabilityهای مبتنی بر WebDriver، می‌توانید گزینه‌های مخصوص مرورگر و فروشنده را اعمال کنید که امکان پیکربندی عمیق‌تر مرورگر یا دستگاه راه دور را فراهم می‌کنند. این گزینه‌ها در مستندات مربوط به هر فروشنده مستند شده‌اند، برای مثال:

- `goog:chromeOptions`: برای [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: برای [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: برای [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: برای [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: برای [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: برای [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

علاوه بر این، ابزار مفید [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) از Sauce Labs به شما کمک می‌کند با کلیک روی capabilityهای دلخواه، این شیء را بسازید.

</Option>
**مثال:**

```js
{
    browserName: 'chrome', // گزینه‌ها: `chrome`، `edge`، `firefox`، `safari`
    browserVersion: '27.0', // نسخه مرورگر
    platformName: 'Windows 10' // پلتفرم سیستم‌عامل
}
```

اگر تست‌های وب یا native را روی دستگاه‌های موبایل اجرا می‌کنید، `capabilities` با پروتکل WebDriver تفاوت دارد. برای جزئیات بیشتر به [مستندات Appium](https://appium.io/docs/en/latest/guides/caps/) مراجعه کنید.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

سطح جزئیات لاگ‌ها.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

پوشه‌ای برای ذخیره همه فایل‌های لاگ testrunner (شامل لاگ‌های reporter و لاگ‌های `wdio`). اگر تنظیم نشود، همه لاگ‌ها به `stdout` ارسال می‌شوند. از آنجا که بیشتر reporterها برای لاگ کردن در `stdout` ساخته شده‌اند، توصیه می‌شود این گزینه را فقط برای reporterهای خاصی استفاده کنید که منطقی‌تر است گزارش را در یک فایل بنویسند (مثلاً reporter `junit`).

هنگام اجرا در حالت مستقل، تنها لاگی که WebdriverIO تولید می‌کند لاگ `wdio` خواهد بود.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

مهلت زمانی (timeout) برای هر درخواست WebDriver به یک درایور یا grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

حداکثر تعداد تلاش مجدد درخواست‌ها به سرور WebDriver. خطاهای شبکه، کدهای وضعیت HTTP قابل تلاش مجدد و `unknown error` دوباره تلاش می‌شوند. بیشتر خطاهای W3C با ساختار درست، مانند `session not created` یا `timeout`، دوباره تلاش نمی‌شوند.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

مهلت زمانی (بر حسب میلی‌ثانیه) برای دریافت پاسخ یک فرمان WebDriver Bidi از مرورگر. اگر فرمان‌هایی مانند [`execute`](/docs/api/browser/execute) را اجرا می‌کنید که به‌طور مشروع بیش از مقدار پیش‌فرض طول می‌کشند، این مقدار را افزایش دهید، در غیر این صورت WebdriverIO پیش از اینکه کار مرورگر تمام شود از انتظار دست می‌کشد.

`execute` همچنین در مهلت زمانی `script` نشست متوقف می‌شود (به‌طور پیش‌فرض ۳۰ ثانیه، [`setTimeout`](/docs/api/browser/setTimeout) را ببینید). برای مهلت زمانی `script` طولانی‌تر از `bidiResponseTimeout`، هر دو را افزایش دهید.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

مهلت زمانی (بر حسب میلی‌ثانیه) برای اینکه مرورگر اتصال WebDriver Bidi را بپذیرد. پس از آن، نشست با WebDriver Classic ادامه می‌یابد و فرمان‌های مخصوص Bidi مانند [`mock`](/docs/api/browser/mock) با شکست مواجه می‌شوند. اگر مرورگری که هنگام راه‌اندازی مشغول است، مثلاً چند مرورگر که هم‌زمان روی یک CI runner راه‌اندازی می‌شوند، اتصال را دیر می‌پذیرد، این مقدار را افزایش دهید. همین مهلت زمانی، بررسی سرور WebDriver Bidi را در نشست مرورگر Appium نیز محدود می‌کند: وقتی سرور پاسخی نمی‌دهد، نشست با WebDriver Classic ادامه می‌یابد و یک هشدار لاگ می‌شود.

این گزینه برای نشست‌ها در Node.js اعمال می‌شود. در یک مرورگر، برای مثال با [browser runner](/docs/runner#browser-runner)، اتصال تا زمانی که باز شود یا شکست بخورد منتظر می‌ماند.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

به شما امکان می‌دهد از یک [agent](https://www.npmjs.com/package/got#agent) سفارشی ` http`/`https`/`http2` برای ارسال درخواست‌ها استفاده کنید.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

`headers` سفارشی را برای ارسال در هر درخواست WebDriver مشخص کنید. اگر Selenium Grid شما به احراز هویت Basic نیاز دارد، توصیه می‌کنیم از طریق این گزینه یک هدر `Authorization` ارسال کنید تا درخواست‌های WebDriver شما احراز هویت شوند، برای مثال:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// نام کاربری و رمز عبور را از متغیرهای محیطی بخوانید
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// نام کاربری و رمز عبور را با جداکننده دونقطه ترکیب کنید
const credentials = `${username}:${password}`;
// اطلاعات اعتبارسنجی را با Base64 کدگذاری کنید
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

تابعی که پیش از ارسال یک درخواست WebDriver، [گزینه‌های درخواست HTTP](https://github.com/sindresorhus/got#options) را رهگیری می‌کند

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

تابعی که پس از رسیدن پاسخ WebDriver، اشیای پاسخ HTTP را رهگیری می‌کند. شیء پاسخ اصلی به‌عنوان آرگومان اول و `RequestOptions` متناظر به‌عنوان آرگومان دوم به تابع داده می‌شود.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

اینکه آیا معتبر بودن گواهی SSL الزامی نیست.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

اینکه آیا [قابلیت اتصال مستقیم Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) فعال شود یا خیر.
اگر در حالی که این پرچم فعال است پاسخ کلیدهای مناسب را نداشته باشد، کاری انجام نمی‌دهد.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

مسیر ریشه پوشه cache. این پوشه برای ذخیره همه درایورهایی استفاده می‌شود که هنگام تلاش برای شروع یک نشست دانلود می‌شوند.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

برای لاگ‌گیری امن‌تر، عبارات منظمی که با `maskingPatterns` تنظیم می‌شوند می‌توانند اطلاعات حساس را در لاگ پنهان کنند.
 - قالب رشته، یک عبارت منظم با یا بدون پرچم (مثلاً `/.../i`) است و برای چند عبارت منظم با کاما جدا می‌شود.
 - برای جزئیات بیشتر درباره الگوهای پنهان‌سازی، [بخش Masking Patterns در README مربوط به WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns) را ببینید.

</Option>
**مثال:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

گزینه‌های زیر (شامل گزینه‌های فهرست‌شده در بالا) را می‌توان با WebdriverIO در حالت مستقل استفاده کرد:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

پروتکلی را که می‌خواهید برای خودکارسازی مرورگر استفاده کنید تعریف کنید. در حال حاضر فقط [`webdriver`](https://www.npmjs.com/package/webdriver) پشتیبانی می‌شود، زیرا فناوری اصلی خودکارسازی مرورگر است که WebdriverIO از آن استفاده می‌کند.

اگر می‌خواهید مرورگر را با فناوری خودکارسازی دیگری خودکار کنید، این ویژگی را روی مسیری تنظیم کنید که به ماژولی منتهی شود که از interface زیر پیروی می‌کند:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * یک نشست خودکارسازی را شروع کرده و یک [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) از WebdriverIO
     * به همراه فرمان‌های خودکارسازی مربوطه برمی‌گرداند. بسته [webdriver](https://www.npmjs.com/package/webdriver)
     * را به‌عنوان پیاده‌سازی مرجع ببینید
     *
     * @param {Capabilities.RemoteConfig} options گزینه‌های WebdriverIO
     * @param {Function} hook که امکان تغییر client را پیش از بازگرداندن آن از تابع فراهم می‌کند
     * @param {PropertyDescriptorMap} userPrototype به کاربر امکان افزودن فرمان‌های پروتکل سفارشی را می‌دهد
     * @param {Function} customCommandWrapper امکان تغییر نحوه اجرای فرمان را فراهم می‌کند
     * @returns یک نمونه client سازگار با WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * به کاربر امکان اتصال به نشست‌های موجود را می‌دهد
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * شناسه نشست نمونه و capabilityهای مرورگر را برای نشست جدید
     * مستقیماً در شیء مرورگر ارسال‌شده تغییر می‌دهد
     *
     * @optional
     * @param   {object} instance  شیئی که از یک نشست جدید مرورگر دریافت می‌کنیم.
     * @returns {string}           شناسه نشست جدید مرورگر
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

با تنظیم یک URL پایه، فراخوانی‌های فرمان `url` را کوتاه کنید.
- اگر پارامتر `url` شما با `/` شروع شود، `baseUrl` به ابتدای آن افزوده می‌شود (به‌جز مسیر `baseUrl`، اگر داشته باشد).
- اگر پارامتر `url` شما بدون scheme یا `/` شروع شود (مانند `some/path`)، کل `baseUrl` مستقیماً به ابتدای آن افزوده می‌شود.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

مهلت زمانی پیش‌فرض برای همه فرمان‌های `waitFor*`. (به حرف کوچک `f` در نام گزینه توجه کنید.) این مهلت زمانی __فقط__ بر فرمان‌هایی که با `waitFor*` شروع می‌شوند و زمان انتظار پیش‌فرض آن‌ها تأثیر می‌گذارد.

برای افزایش مهلت زمانی یک _تست_، لطفاً مستندات فریم‌ورک را ببینید.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

فاصله زمانی پیش‌فرض برای همه فرمان‌های `waitFor*` جهت بررسی اینکه آیا یک وضعیت مورد انتظار (مثلاً قابل مشاهده بودن) تغییر کرده است یا خیر.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

باعث می‌شود فرمان [`$`](/docs/api/browser/$) هنگامی که selector داده‌شده به بیش از یک عنصر منتهی شود، به‌جای استفاده بی‌صدا از اولین تطابق، یک `StrictSelectorError` پرتاب کند. `$$` تحت تأثیر قرار نمی‌گیرد.

می‌توانید برای یک query تکی با ارسال `{ strict: false }` به‌عنوان آرگومان دوم از این رفتار صرف‌نظر کنید، مثلاً `$('button', { strict: false })`.

برای جزئیات، راهنمای [Selectors](/docs/selectors#strict-mode) را ببینید.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

حداکثر اندازه بدنه پاسخ (بر حسب بایت) که هنگام استفاده از فرمان [`mock`](/docs/api/browser/mock) قابل بازگرداندن است. برای غیرفعال کردن جمع‌آوری داده‌های payload تحت نظر، از `0` استفاده کنید.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

اگر روی Sauce Labs اجرا می‌کنید، می‌توانید انتخاب کنید که تست‌ها در مراکز داده مختلف اجرا شوند.
از شناسه‌های کوتاه منطقه `us` (پیش‌فرض، معادل `us-west-1`) یا `eu` (معادل `eu-central-1`) استفاده کنید، یا نام کامل منطقه‌ها را مستقیماً به کار ببرید.

__نکته:__ این گزینه فقط در صورتی تأثیر دارد که گزینه‌های `user` و `key` متصل به حساب Sauce Labs خود را ارائه دهید.

</Option>
*(فقط برای vm و یا em/شبیه‌سازها، به‌جز `us-east-4` و `asia-south-2` که فقط دستگاه‌های واقعی را میزبانی می‌کنند)*

## گزینه‌های Testrunner {#testrunner-options}

گزینه‌های زیر (شامل گزینه‌های فهرست‌شده در بالا) فقط برای اجرای WebdriverIO با WDIO testrunner تعریف شده‌اند:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

specها را برای اجرای تست تعریف کنید. می‌توانید یک الگوی glob برای تطبیق هم‌زمان چند فایل مشخص کنید یا یک glob یا مجموعه‌ای از مسیرها را در یک آرایه قرار دهید تا در یک فرایند worker واحد اجرا شوند. همه مسیرها نسبت به مسیر فایل پیکربندی در نظر گرفته می‌شوند.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

specها را از اجرای تست مستثنی کنید. همه مسیرها نسبت به مسیر فایل پیکربندی در نظر گرفته می‌شوند.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

شیئی که suiteهای مختلف را توصیف می‌کند و سپس می‌توانید آن‌ها را با گزینه `--suite` در CLI ابزار `wdio` مشخص کنید.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

همانند بخش `capabilities` که در بالا توضیح داده شد، با این تفاوت که می‌توانید یک شیء [multi-remote](/docs/multiremote) یا چند نشست WebDriver را در یک آرایه برای اجرای موازی مشخص کنید.

می‌توانید همان capabilityهای مخصوص فروشنده و مرورگر را که [در بالا](/docs/configuration#capabilities) تعریف شده‌اند اعمال کنید.

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

حداکثر تعداد کل workerهای در حال اجرای موازی.

__نکته:__ این عدد ممکن است تا `100` بالا باشد، زمانی که تست‌ها روی برخی فروشندگان خارجی مانند ماشین‌های Sauce Labs انجام می‌شوند. در آنجا، تست‌ها روی یک ماشین واحد اجرا نمی‌شوند، بلکه روی چندین VM اجرا می‌شوند. اگر تست‌ها قرار است روی یک ماشین توسعه محلی اجرا شوند، از عددی معقول‌تر مانند `3`، `4` یا `5` استفاده کنید. در اصل، این تعداد مرورگرهایی است که هم‌زمان راه‌اندازی شده و تست‌های شما را هم‌زمان اجرا می‌کنند، بنابراین به میزان RAM ماشین شما و تعداد برنامه‌های دیگری که روی ماشین شما اجرا می‌شوند بستگی دارد.

همچنین می‌توانید `maxInstances` را در اشیای capability خود با استفاده از capability `wdio:maxInstances` اعمال کنید. این کار تعداد نشست‌های موازی را برای آن capability خاص محدود می‌کند.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

حداکثر تعداد کل workerهای در حال اجرای موازی برای هر capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

متغیرهای سراسری WebdriverIO (مانند `browser`، `$` و `$$`) را در محیط سراسری وارد می‌کند.
اگر آن را `false` تنظیم کنید، باید از `@wdio/globals` import کنید، برای مثال:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

نکته: WebdriverIO وارد کردن متغیرهای سراسری مخصوص فریم‌ورک تست را مدیریت نمی‌کند.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

اگر می‌خواهید اجرای تست پس از تعداد مشخصی شکست تست متوقف شود، از `bail` استفاده کنید.
(مقدار پیش‌فرض آن `0` است که در هر حال همه تست‌ها را اجرا می‌کند.) **نکته:** منظور از تست در این زمینه، همه تست‌های درون یک فایل spec واحد (هنگام استفاده از Mocha یا Jasmine) یا همه stepهای درون یک فایل feature (هنگام استفاده از Cucumber) است. اگر می‌خواهید رفتار bail را در تست‌های یک فایل تست واحد کنترل کنید، نگاهی به گزینه‌های [فریم‌ورک](frameworks) موجود بیندازید.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

حداکثر زمانی (بر حسب میلی‌ثانیه) که اجرای تست ممکن است طول بکشد. زمان از لحظه شروع اولین فایل spec شمارش می‌شود، بنابراین `onPrepare` و راه‌اندازی درایور در آن محاسبه نمی‌شوند.

وقتی زمان به پایان برسد، WebdriverIO هیچ فایل spec دیگری را شروع نمی‌کند، نشست‌های WebDriver فایل‌های در حال اجرا را خاتمه می‌دهد، workerهای آن‌ها را متوقف می‌کند، هوک‌های `onComplete` را اجرا می‌کند و با کد `1` خارج می‌شود. فایل‌های spec که متوقف شده‌اند به‌عنوان شکست‌خورده گزارش می‌شوند و دوباره تلاش نمی‌شوند. آن را چند دقیقه کمتر از مهلت زمانی job مربوط به CI خود تنظیم کنید تا reporterهایی که گزارش خود را در `onComplete` تولید می‌کنند، مثلاً Allure reporter، پیش از kill شدن job در CI فرصت نوشتن آن را داشته باشند. این گزینه در حالت watch نادیده گرفته می‌شود.

workerی که متوقف می‌شود ۵ ثانیه فرصت دارد تا هوک‌ها و reporterهای خود را به پایان برساند. فایل spec که منتظر مرورگر است در فرمان بعدی خود شکست می‌خورد و آن شکست را گزارش می‌کند. فایل spec که منتظر مرورگر نیست، مثلاً در طول یک `browser.pause()` طولانی، مانند `Ctrl+C` قطع می‌شود و ممکن است reporterهای آن گزارشی برایش ننوشته باشند. توقف اجرا ممکن است تا ۱۵ ثانیه طول بکشد، بنابراین برای آن نیز فضا در نظر بگیرید.

با فریم‌ورکی که خودش فایل‌های spec را اجرا می‌کند، مثلاً `vitest`، WebdriverIO با پایان زمان، اجرای فریم‌ورک را لغو می‌کند. تست‌هایی که به پایان نرسیده‌اند به‌عنوان شکست‌خورده گزارش نمی‌شوند، اما اجرا همچنان با کد `1` خارج می‌شود.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // job مربوط به CI پس از ۶۰ دقیقه kill می‌شود، ۵ دقیقه برای گزارش‌دهی باقی بگذارید
    globalTimeout: 55 * 60 * 1000,
}
```

همچنین می‌توانید آن را در خط فرمان ارسال کنید: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

تعداد دفعاتی که یک فایل spec کامل، وقتی به‌طور کلی شکست می‌خورد، دوباره تلاش می‌شود.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

تأخیر بر حسب ثانیه بین تلاش‌های مجدد فایل spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

اینکه آیا فایل‌های spec تلاش‌مجدد باید فوراً دوباره تلاش شوند یا به انتهای صف موکول شوند.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

نمای خروجی لاگ را انتخاب کنید.

اگر روی `false` تنظیم شود، لاگ‌های فایل‌های تست مختلف به‌صورت بلادرنگ چاپ می‌شوند. لطفاً توجه داشته باشید که این ممکن است هنگام اجرای موازی منجر به درهم‌آمیختگی خروجی‌های لاگ از فایل‌های مختلف شود.

اگر روی `true` تنظیم شود، خروجی‌های لاگ بر اساس Test Spec گروه‌بندی شده و فقط پس از تکمیل Test Spec چاپ می‌شوند.

به‌طور پیش‌فرض روی `false` تنظیم شده است، بنابراین لاگ‌ها به‌صورت بلادرنگ چاپ می‌شوند.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

کنترل می‌کند که آیا WebdriverIO به‌طور خودکار همه soft assertionها را در پایان هر تست بررسی کند یا خیر. وقتی روی `true` تنظیم شود، همه soft assertionهای انباشته‌شده به‌طور خودکار بررسی می‌شوند و در صورت شکست هر یک از assertionها، تست شکست می‌خورد. وقتی روی `false` تنظیم شود، باید `expect.assertSoftFailures()` را برای بررسی soft assertionها فراخوانی کنید.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

سرویس‌ها کار مشخصی را که نمی‌خواهید خودتان انجام دهید بر عهده می‌گیرند. آن‌ها تقریباً بدون هیچ زحمتی راه‌اندازی تست شما را بهبود می‌بخشند.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

ارائه‌دهندگان selector که `wdio session` برای ساخت selectorهای عناصر از آن‌ها استفاده می‌کند. test runner این گزینه را نمی‌خواند. کاندیدهای ارائه‌دهنده پیش از کاندیدهای داخلی رتبه‌بندی می‌شوند. هر ورودی یکی از موارد زیر است:

- یک مسیر فایل، نسبت به فایل پیکربندی، مثلاً `'./selectors/e2e.mjs'`؛
- نام یک بسته، که `<package>/selector-provider` را بارگذاری می‌کند، یا export پیش‌فرض بسته را در صورتی که چنین exportی نداشته باشد. نامی ساده مانند `'e2e-tools'` ابتدا `@wdio/e2e-tools-service/selector-provider` و `wdio-e2e-tools-service/selector-provider` را امتحان می‌کند؛
- یک tuple به شکل `[path, options]`، مثلاً `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. export پیش‌فرضی که یک تابع باشد با options فراخوانی می‌شود و یک ارائه‌دهنده یا آرایه‌ای از ارائه‌دهندگان برمی‌گرداند؛
- یک شیء ارائه‌دهنده درون‌خطی، `{ name, attributes?, candidates?, locator? }`.

[`services`](#services) نیز برای یافتن export با نام `<package>/selector-provider` بررسی می‌شوند و در صورت نداشتن آن نادیده گرفته می‌شوند.

`candidates` و `locator` در صفحه اجرا می‌شوند، بنابراین باید خودکفا باشند: بدون closure روی متغیرهای بیرونی و بدون import. متدهای generator و متدهایی با نام‌های محاسبه‌شده هنگام باز شدن نشست رد می‌شوند. یک تابع `candidates` می‌تواند یک promise برگرداند؛ promiseی که بیش از ۲ ثانیه طول بکشد هیچ کاندیدی ارائه نمی‌دهد.

یک selector به شکل `name:arg` از طریق `locator` ارائه‌دهنده و با `custom$` resolve می‌شود، بنابراین فقط ارائه‌دهنده‌ای که `locator` دارد این شکل را می‌پذیرد. هر selector دیگری که یک تابع `candidates` برمی‌گرداند باید CSS باشد که دقیقاً با یک عنصر مطابقت دارد؛ صفحه آن را با `querySelectorAll` بررسی می‌کند، بنابراین selectorهای WebdriverIO مانند `aria/Save` یا XPath حذف می‌شوند. این‌ها را به‌جای آن از طریق `name:arg` و یک `locator` برگردانید. نام ارائه‌دهندگان باید در میان `snapshots`، `services` و `--selector-provider` یکتا باشد.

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

فریم‌ورک تستی را که WDIO testrunner استفاده می‌کند تعریف می‌کند.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

گزینه‌های خاص مربوط به فریم‌ورک. برای اطلاع از گزینه‌های موجود، مستندات adapter فریم‌ورک را ببینید. درباره این موضوع در [فریم‌ورک‌ها](frameworks) بیشتر بخوانید. با Vitest، کلید مربوطه [`vitestOpts`](./VitestFramework.md#configuration) است.

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

فهرست featureهای cucumber همراه با شماره خط (هنگام [استفاده از فریم‌ورک cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

فهرست reporterهایی که باید استفاده شوند. یک reporter می‌تواند یک رشته یا یک آرایه به شکل
`['reporterName', { /* reporter options */}]` باشد که در آن عنصر اول رشته‌ای با نام reporter و عنصر دوم شیئی با گزینه‌های reporter است.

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

تعیین می‌کند reporterها در چه فاصله زمانی باید بررسی کنند که آیا همگام‌سازی شده‌اند، در صورتی که لاگ‌های خود را به‌صورت ناهمگام گزارش دهند (مثلاً اگر لاگ‌ها به یک فروشنده شخص ثالث ارسال شوند).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

حداکثر زمانی را تعیین می‌کند که reporterها برای اتمام بارگذاری همه لاگ‌های خود فرصت دارند، پیش از آنکه testrunner خطا پرتاب کند.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

آرگومان‌های Node که هنگام راه‌اندازی فرایندهای فرزند مشخص می‌شوند.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

پروفایل‌گیری CPU را برای فرایند worker فعال می‌کند. پروفایل هنگام خروج فرایند worker به‌طور خودکار تولید می‌شود.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

پروفایل‌گیری Heap را برای فرایند worker فعال می‌کند. snapshot هنگام خروج فرایند worker به‌طور خودکار تولید می‌شود (از sampling heap profiler استفاده می‌کند).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

پوشه‌ای که پروفایل‌های CPU (`.cpuprofile`) و پروفایل‌های Heap (`.heapprofile`) در آن ذخیره می‌شوند.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

فهرستی از الگوهای رشته‌ای با پشتیبانی از glob که به testrunner می‌گوید هنگام اجرا با پرچم `--watch`، فایل‌های دیگری مانند فایل‌های برنامه را نیز تحت نظر بگیرد. به‌طور پیش‌فرض testrunner همه فایل‌های spec را تحت نظر دارد.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

این گزینه کنترل می‌کند که assertionها چگونه با snapshotهای گمشده یا تغییریافته، از جمله snapshotهای درون‌خطی، برخورد کنند.

- `'new'` snapshotهای گمشده را اضافه می‌کند. عدم تطابق با یک snapshot موجود باعث شکست assertion می‌شود.
- `'all'` snapshotهای گمشده را اضافه کرده و موارد عدم تطابق را به‌روزرسانی می‌کند.
- `'none'` snapshotها را بدون تغییر باقی می‌گذارد. snapshot گمشده یا دارای عدم تطابق باعث شکست assertion می‌شود.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

برای به‌روزرسانی عمدی snapshotها، `wdio run wdio.conf.ts --updateSnapshots all` (یا `-s all`) را اجرا کنید. ارسال `-s` بدون مقدار، `'all'` را انتخاب می‌کند.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

مسیر پیش‌فرض snapshot را بازنویسی می‌کند. برای مثال، برای ذخیره snapshotها در کنار فایل‌های تست.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO از `tsx` برای کامپایل فایل‌های TypeScript استفاده می‌کند. TSConfig شما به‌طور خودکار از پوشه کاری فعلی شناسایی می‌شود، اما می‌توانید یک مسیر سفارشی را اینجا یا با تنظیم متغیر محیطی TSX_TSCONFIG_PATH مشخص کنید.

مستندات `tsx` را ببینید: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

هنگامی که در Linux نه `DISPLAY` و نه `WAYLAND_DISPLAY` تنظیم شده باشد، یک نمایشگر مجازی برای اجرا راه‌اندازی می‌کند. وقتی به‌صورت headless یا فقط روی یک سرویس ابری یا grid راه دور اجرا می‌کنید، آن را روی `false` تنظیم کنید. این گزینه فقط کنترل می‌کند که آیا display server راه‌اندازی شود یا خیر: اگر فقط `WAYLAND_DISPLAY` تنظیم شده باشد، testrunner همچنان `XDG_SESSION_TYPE`، `GDK_BACKEND` و `ELECTRON_OZONE_PLATFORM_HINT` را برای اجرا روی `wayland` تنظیم می‌کند. [Headless و Display Serverها](/docs/headless-and-display-servers) را ببینید.

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

کدام display server راه‌اندازی شود. `auto` ابتدا Weston را امتحان می‌کند و در صورتی که Weston موجود نباشد یا راه‌اندازی آن شکست بخورد، به Xvfb بازمی‌گردد. `wayland` و `xvfb` فقط همان سرور را امتحان می‌کنند.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

وقتی هیچ display server نصب‌شده‌ای راه‌اندازی نشود، display server گمشده را با مدیر بسته سیستم نصب می‌کند.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

نحوه اجرای نصب داخلی: `root` فقط هنگام اجرا با دسترسی root نصب می‌کند، `sudo` در صورت root نبودن از `sudo -n` غیرتعاملی استفاده می‌کند، یا اگر `sudo` نصب نباشد بدون آن نصب می‌کند.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

فرمانی که به‌جای نصب داخلی، به همان شکل و بدون `sudo` اجرا می‌شود. فقط با `displayServerAutoInstall: true` اجرا می‌شود. یک رشته در یک shell اجرا می‌شود و یک آرایه بدون shell اجرا می‌شود. با `auto`، ابتدا برای Weston اجرا می‌شود و فقط در صورتی که Weston همچنان در دسترس نباشد یا راه‌اندازی آن شکست بخورد و Xvfb همچنان موجود نباشد، دوباره برای Xvfb اجرا می‌شود. `displayServer` را روی سروری که این فرمان نصب می‌کند تنظیم کنید تا از تلاش برای سرور دیگر صرف‌نظر شود.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

عرض صفحه نمایشگر مجازی بر حسب پیکسل.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

ارتفاع صفحه نمایشگر مجازی بر حسب پیکسل.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

عمق رنگ نمایشگر مجازی. فقط برای Xvfb.

</Option>

## هوک‌ها {#hooks}

WDIO testrunner به شما امکان می‌دهد هوک‌هایی تنظیم کنید که در زمان‌های مشخصی از چرخه حیات تست فعال شوند. این امکان انجام اقدامات سفارشی را فراهم می‌کند (مثلاً گرفتن اسکرین‌شات در صورت شکست یک تست).

هر هوک اطلاعات مشخصی درباره چرخه حیات (مثلاً اطلاعاتی درباره test suite یا تست) را به‌عنوان پارامتر دریافت می‌کند. درباره همه ویژگی‌های هوک‌ها در [پیکربندی نمونه ما](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326) بیشتر بخوانید.

**نکته:** برخی هوک‌ها (`onPrepare`، `onWorkerStart`، `onWorkerEnd` و `onComplete`) در یک فرایند متفاوت اجرا می‌شوند و بنابراین نمی‌توانند هیچ داده سراسری را با هوک‌های دیگری که در فرایند worker قرار دارند به اشتراک بگذارند.

**خطاهایی که هیچ تستی گزارش نمی‌کند:** با Jasmine و Cucumber، promiseی که در زمانی که هیچ تست یا stepی در حال اجرا نیست، پیش از پایان worker، reject می‌شود (برای مثال فرمانی بدون `await` در آخرین هوک `afterEach` یا در هوک `after`)، باعث شکست اجرا می‌شود و worker آن را با عنوان `Unhandled promise rejection that no test reports` لاگ می‌کند. worker ادامه می‌دهد، بنابراین reporterها همچنان گزارش‌های خود را می‌نویسند. اگر یک هوک منتظر آن promise باشد، worker ۶۰ ثانیه پس از آخرین فعالیت خود، باز هم همراه با گزارش‌هایش، پایان می‌یابد. خطایی که در زمانی که هیچ تست یا stepی در حال اجرا نیست (برای مثال در یک تایمر) پس از شروع تست‌ها پرتاب شود، worker را فوراً همراه با گزارش‌هایش پایان می‌دهد. وقتی worker به این شکل پایان می‌یابد، هوک‌هایی که هنوز اجرا نشده‌اند (برای مثال `after` یا `afterSession`) اجرا نمی‌شوند. پیش از شروع تست‌ها (در هوک‌های `beforeSession` و `before`، یا در حین شروع نشست)، یک خطای پرتاب‌شده worker را فوراً و بدون گزارش پایان می‌دهد، زیرا هنوز هیچ تستی اجرا نشده است، و promiseی که reject شود از قوانین بالا پیروی می‌کند. در حین اجرای تست‌های Mocha، خود Mocha این خطاها را مدیریت می‌کند: یک rejection مدیریت‌نشده را نادیده می‌گیرد و خطایی که پس از اجرا پرتاب شود worker را پایان می‌دهد. browser runner (`runner: 'browser'`) از این قوانین استفاده نمی‌کند.

### onPrepare {#onprepare}

یک بار پیش از راه‌اندازی همه workerها اجرا می‌شود.

پارامترها:

- `config` (`object`): شیء پیکربندی WebdriverIO
- `param` (`object[]`): فهرست جزئیات capabilityها

### onWorkerStart {#onworkerstart}

پیش از ایجاد یک فرایند worker اجرا می‌شود و می‌توان از آن برای مقداردهی اولیه سرویس خاص برای آن worker و همچنین تغییر محیط‌های اجرا به‌صورت ناهمگام استفاده کرد.

پارامترها:

- `cid` (`string`): شناسه capability (مثلاً 0-0)
- `caps` (`object`): شامل capabilityهای نشستی که در worker ایجاد خواهد شد
- `specs` (`string[]`): specهایی که در فرایند worker اجرا می‌شوند
- `args` (`object`): شیئی که پس از مقداردهی اولیه worker با پیکربندی اصلی ادغام می‌شود
- `execArgv` (`string[]`): فهرست آرگومان‌های رشته‌ای ارسال‌شده به فرایند worker

### onWorkerEnd {#onworkerend}

درست پس از خروج یک فرایند worker اجرا می‌شود.

پارامترها:

- `cid` (`string`): شناسه capability (مثلاً 0-0)
- `exitCode` (`number`): 0 - موفقیت، 1 - شکست. workerی که توسط یک سیگنال خاتمه یافته باشد، به‌جای آن `128` + شماره سیگنال را گزارش می‌کند، مثلاً `139` برای `SIGSEGV`
- `specs` (`string[]`): specهایی که در فرایند worker اجرا می‌شوند
- `retries` (`number`): تعداد تلاش‌های مجدد در سطح spec که طبق [_"افزودن تلاش مجدد به‌صورت جداگانه برای هر فایل spec"_](./Retry.md#add-retries-on-a-per-specfile-basis) تعریف شده‌اند
- `signal` (`string`): سیگنالی که worker را خاتمه داده است، مثلاً `SIGSEGV`، یا `null` اگر خودش خارج شده باشد

### beforeSession {#beforesession}

درست پیش از مقداردهی اولیه نشست webdriver و فریم‌ورک تست اجرا می‌شود. به شما امکان می‌دهد پیکربندی‌ها را بسته به capability یا spec تغییر دهید.

پارامترها:

- `config` (`object`): شیء پیکربندی WebdriverIO
- `caps` (`object`): شامل capabilityهای نشستی که در worker ایجاد خواهد شد
- `specs` (`string[]`): specهایی که در فرایند worker اجرا می‌شوند

### before {#before}

پیش از شروع اجرای تست اجرا می‌شود. در این نقطه به همه متغیرهای سراسری مانند `browser` دسترسی دارید. این مکان ایده‌آلی برای تعریف فرمان‌های سفارشی است.

پارامترها:

- `caps` (`object`): شامل capabilityهای نشستی که در worker ایجاد خواهد شد
- `specs` (`string[]`): specهایی که در فرایند worker اجرا می‌شوند
- `browser` (`object`): نمونه نشست مرورگر/دستگاه ایجادشده

### beforeSuite {#beforesuite}

هوکی که پیش از شروع suite اجرا می‌شود (فقط در Mocha/Jasmine)

پارامترها:

- `suite` (`object`): جزئیات suite

### beforeHook {#beforehook}

هوکی که *پیش از* شروع یک هوک درون suite اجرا می‌شود (مثلاً پیش از فراخوانی beforeEach در Mocha اجرا می‌شود)

پارامترها:

- `test` (`object`): جزئیات تست
- `context` (`object`): context تست (نماینده شیء World در Cucumber)

### afterHook {#afterhook}

هوکی که *پس از* پایان یک هوک درون suite اجرا می‌شود (مثلاً پس از فراخوانی afterEach در Mocha اجرا می‌شود)

پارامترها:

- `test` (`object`): جزئیات تست
- `context` (`object`): context تست (نماینده شیء World در Cucumber)
- `result` (`object`): نتیجه هوک (شامل ویژگی‌های `error`، `result`، `duration`، `passed`، `retries`)

### beforeTest {#beforetest}

تابعی که پیش از یک تست اجرا می‌شود (فقط در Mocha، Jasmine و Vitest).

پارامترها:

- `test` (`object`): جزئیات تست
- `context` (`object`): شیء scope که تست با آن اجرا شده است

در Mocha و Jasmine، پرتاب یک [`SevereServiceError`](./CustomServices.md#service-error-handling) در این هوک باعث شکست تست می‌شود: بدنه آن اجرا نمی‌شود، در حالی که `afterTest` همچنان با آن خطا فراخوانی می‌شود.

### beforeCommand {#beforecommand}

پیش از اجرای یک فرمان WebdriverIO اجرا می‌شود. برای یک فرمان عنصر، پیش از آنکه WebdriverIO منتظر عنصر بماند اجرا می‌شود ([انتظار خودکار](./AutoWait.md) را ببینید).

پارامترها:

- `commandName` (`string`): نام فرمان
- `args` (`*`): آرگومان‌هایی که فرمان دریافت می‌کند

### afterCommand {#aftercommand}

پس از اجرای یک فرمان WebdriverIO اجرا می‌شود. برای یک فرمان عنصر، پس از انتظار برای عنصر اجرا می‌شود. وقتی WebdriverIO یک فرمان عنصر را دوباره تلاش می‌کند (مثلاً پس از یک عنصر stale)، هوک نتیجه یا خطای آخرین تلاش را دریافت می‌کند.

پارامترها:

- `commandName` (`string`): نام فرمان
- `args` (`*`): آرگومان‌هایی که فرمان دریافت می‌کند
- `result` (`*`): نتیجه فرمان
- `error` (`Error`): شیء خطا در صورت وجود

### afterTest {#aftertest}

تابعی که پس از پایان یک تست (در Mocha، Jasmine و Vitest) اجرا می‌شود. همچنین پس از اتمام مهلت زمانی یک تست نیز اجرا می‌شود. با Mocha، تست بعدی پس از پایان این هوک شروع می‌شود (Mocha حداکثر به اندازه یک مهلت زمانی دیگر تست منتظر آن می‌ماند، [مهلت‌های زمانی](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks) را ببینید).

پارامترها:

- `test` (`object`): جزئیات تست
- `context` (`object`): شیء scope که تست با آن اجرا شده است
- `result.error` (`Error`): شیء خطا در صورت شکست تست، در غیر این صورت `undefined`
- `result.result` (`Any`): شیء بازگشتی تابع تست
- `result.duration` (`Number`): مدت زمان تست
- `result.passed` (`Boolean`): در صورت موفقیت تست true، در غیر این صورت false
- `result.retries` (`Object`): اطلاعات مربوط به تلاش‌های مجدد یک تست تکی، طبق تعریف برای [Mocha و Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) و همچنین [Cucumber](./Retry.md#rerunning-in-cucumber)، مثلاً `{ attempts: 0, limit: 0 }`، ببینید
- `result` (`object`): نتیجه هوک (شامل ویژگی‌های `error`، `result`، `duration`، `passed`، `retries`)

در Mocha و Jasmine، پرتاب یک [`SevereServiceError`](./CustomServices.md#service-error-handling) در این هوک باعث شکست تستی می‌شود که موفق بوده است، مثلاً اگر مرورگر در طول تست خطاهایی را لاگ کرده باشد. تستی که از قبل شکست خورده است خطای خودش را حفظ می‌کند و تست skip‌شده همچنان skip‌شده باقی می‌ماند. همه هوک‌های `afterTest` پیش از شکست خوردن تست فراخوانی می‌شوند، بنابراین همچنان `result.passed` را به‌صورت `true` دریافت می‌کنند.

### afterSuite {#aftersuite}

هوکی که پس از پایان suite اجرا می‌شود (فقط در Mocha/Jasmine)

پارامترها:

- `suite` (`object`): جزئیات suite

### after {#after}

پس از اتمام همه تست‌ها اجرا می‌شود. شما همچنان به همه متغیرهای سراسری تست دسترسی دارید.

پارامترها:

- `result` (`number`): 0 - موفقیت تست، 1 - شکست تست
- `caps` (`object`): شامل capabilityهای نشستی که در worker ایجاد خواهد شد
- `specs` (`string[]`): specهایی که در فرایند worker اجرا می‌شوند

### afterSession {#aftersession}

درست پس از خاتمه نشست webdriver اجرا می‌شود.

پارامترها:

- `config` (`object`): شیء پیکربندی WebdriverIO
- `caps` (`object`): شامل capabilityهای نشستی که در worker ایجاد خواهد شد
- `specs` (`string[]`): specهایی که در فرایند worker اجرا می‌شوند

### onComplete {#oncomplete}

پس از خاموش شدن همه workerها و زمانی که فرایند در آستانه خروج است اجرا می‌شود. خطایی که در هوک onComplete پرتاب شود باعث شکست اجرای تست می‌شود.

پارامترها:

- `exitCode` (`number`): 0 - موفقیت، 1 - شکست
- `config` (`object`): شیء پیکربندی WebdriverIO
- `caps` (`object`): شامل capabilityهای نشستی که در worker ایجاد خواهد شد
- `result` (`object`): شیء نتایج شامل نتایج تست

### onReload {#onreload}

هنگام وقوع یک refresh اجرا می‌شود.

پارامترها:

- `oldSessionId` (`string`): شناسه نشست قدیمی
- `newSessionId` (`string`): شناسه نشست جدید

### beforeFeature {#beforefeature}

پیش از یک Feature در Cucumber اجرا می‌شود.

پارامترها:

- `uri` (`string`): مسیر فایل feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): شیء feature در Cucumber

### afterFeature {#afterfeature}

پس از یک Feature در Cucumber اجرا می‌شود.

پارامترها:

- `uri` (`string`): مسیر فایل feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): شیء feature در Cucumber

### beforeScenario {#beforescenario}

پیش از یک Scenario در Cucumber اجرا می‌شود.

پارامترها:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): شیء world شامل اطلاعات pickle و step تست
- `context` (`object`): شیء World در Cucumber

### afterScenario {#afterscenario}

پس از یک Scenario در Cucumber اجرا می‌شود.

پارامترها:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): شیء world شامل اطلاعات pickle و step تست
- `result` (`object`): شیء نتایج شامل نتایج scenario
- `result.passed` (`boolean`): در صورت موفقیت scenario برابر true است
- `result.error` (`string`): stack خطا در صورت شکست scenario
- `result.duration` (`number`): مدت زمان scenario بر حسب میلی‌ثانیه
- `context` (`object`): شیء World در Cucumber

### beforeStep {#beforestep}

پیش از یک Step در Cucumber اجرا می‌شود.

پارامترها:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): شیء step در Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): شیء scenario در Cucumber
- `context` (`object`): شیء World در Cucumber

### afterStep {#afterstep}

پس از یک Step در Cucumber اجرا می‌شود.

پارامترها:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): شیء step در Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): شیء scenario در Cucumber
- `result`: (`object`): شیء نتایج شامل نتایج step
- `result.passed` (`boolean`): در صورت موفقیت scenario برابر true است
- `result.error` (`string`): stack خطا در صورت شکست scenario
- `result.duration` (`number`): مدت زمان scenario بر حسب میلی‌ثانیه
- `context` (`object`): شیء World در Cucumber

### beforeAssertion {#beforeassertion}

هوکی که پیش از وقوع یک assertion در WebdriverIO اجرا می‌شود.

پارامترها:

- `params`: اطلاعات assertion
- `params.matcherName` (`string`): نام matcherی که تست فراخوانی کرده است (مثلاً `toHaveTitle`). برای یک alias، نام همان alias است (مثلاً `toBeExisting`، نه `toExist`).
- `params.expectedValue`: مقداری که به matcher ارسال می‌شود
- `params.options`: گزینه‌های assertion

### afterAssertion {#afterassertion}

هوکی که پس از وقوع یک assertion در WebdriverIO اجرا می‌شود.

پارامترها:

- `params`: اطلاعات assertion
- `params.matcherName` (`string`): نام matcherی که تست فراخوانی کرده است (مثلاً `toHaveTitle`). برای یک alias، نام همان alias است (مثلاً `toBeExisting`، نه `toExist`).
- `params.expectedValue`: مقداری که به matcher ارسال می‌شود
- `params.options`: گزینه‌های assertion
- `params.result` (`object`): نتیجه matcher، همراه با `pass` (`boolean`) و `message()`. `pass` زمانی `true` است که مقدار با مقدار مورد انتظار مطابقت داشته باشد، حتی با `.not`: با `.not`، assertion زمانی موفق است که `pass` برابر `false` باشد.