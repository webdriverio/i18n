---
id: capabilities
title: قابلیت‌ها
description: "قابلیت‌ها را تعریف کنید تا مرورگر یا محیط موبایلی که تست‌های شما در آن اجرا می‌شوند را انتخاب کنید، از جمله قابلیت‌های سفارشی فروشندگان و موارد استفاده خاص."
---

یک قابلیت (capability) تعریفی برای یک رابط راه دور است. این به WebdriverIO کمک می‌کند تا بفهمد در کدام مرورگر یا محیط موبایل می‌خواهید تست‌های خود را اجرا کنید. قابلیت‌ها هنگام توسعه تست‌ها به صورت محلی اهمیت کمتری دارند، زیرا بیشتر اوقات آن را روی یک رابط راه دور اجرا می‌کنید، اما هنگام اجرای مجموعه بزرگی از تست‌های یکپارچه‌سازی در CI/CD اهمیت بیشتری پیدا می‌کنند.

:::info

قالب یک شیء قابلیت به خوبی توسط [مشخصات WebDriver](https://w3c.github.io/webdriver/#capabilities) تعریف شده است. اجراکننده تست WebdriverIO در صورتی که قابلیت‌های تعریف‌شده توسط کاربر از آن مشخصات پیروی نکنند، زود شکست خواهد خورد.

:::

## قابلیت‌های سفارشی {#custom-capabilities}

در حالی که تعداد قابلیت‌های از پیش تعریف‌شده بسیار کم است، همه می‌توانند قابلیت‌های سفارشی را که مختص درایور اتوماسیون یا رابط راه دور هستند ارائه داده و بپذیرند:

### افزونه‌های قابلیت مختص مرورگر {#browser-specific-capability-extensions}

- `goog:chromeOptions`: افزونه‌های [Chromedriver](https://chromedriver.chromium.org/capabilities)، فقط برای تست در Chrome قابل استفاده است
- `moz:firefoxOptions`: افزونه‌های [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)، فقط برای تست در Firefox قابل استفاده است
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) برای مشخص کردن محیط هنگام استفاده از EdgeDriver برای تست Chromium Edge

### افزونه‌های قابلیت فروشندگان ابری {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (Formerly LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- و بسیاری موارد دیگر...

### افزونه‌های قابلیت موتور اتوماسیون {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- و بسیاری موارد دیگر...

### قابلیت‌های WebdriverIO برای مدیریت گزینه‌های درایور مرورگر {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO نصب و اجرای درایور مرورگر را برای شما مدیریت می‌کند. WebdriverIO از یک قابلیت سفارشی استفاده می‌کند که به شما اجازه می‌دهد پارامترهایی را به درایور ارسال کنید.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

گزینه‌های خاصی که هنگام راه‌اندازی Chromedriver به آن ارسال می‌شوند.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

گزینه‌های خاصی که هنگام راه‌اندازی Geckodriver به آن ارسال می‌شوند. برای مثال، `profileRoot` پوشه‌ای است که Geckodriver پروفایل موقت Firefox را در آن ایجاد می‌کند. در Windows در GitHub Actions، WebdriverIO آن را روی `RUNNER_TEMP` تنظیم می‌کند؛ به [Firefox on Windows runners](githubactions#firefox-on-windows-runners) مراجعه کنید.

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

گزینه‌های خاصی که هنگام راه‌اندازی Edgedriver به آن ارسال می‌شوند.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

گزینه‌های خاصی که هنگام راه‌اندازی Safari به آن ارسال می‌شوند.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

حداکثر تعداد کل workerهای در حال اجرای موازی برای مرورگر/قابلیت خاص. بر [maxInstances](configuration/#maxinstances) و [maxInstancesPerCapability](configuration/#maxinstancespercapability) اولویت دارد.

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

specها را برای اجرای تست در آن مرورگر/قابلیت تعریف کنید. مشابه [گزینه پیکربندی معمولی `specs`](configuration#specs)، اما مختص مرورگر/قابلیت. بر `specs` اولویت دارد.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

specها را از اجرای تست برای آن مرورگر/قابلیت مستثنی کنید. مشابه [گزینه پیکربندی معمولی `exclude`](configuration#exclude)، اما مختص مرورگر/قابلیت. پس از اعمال گزینه پیکربندی سراسری `exclude` مستثنی می‌کند.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

به طور پیش‌فرض، WebdriverIO تلاش می‌کند یک جلسه WebDriver Bidi برقرار کند. اگر این را ترجیح نمی‌دهید، می‌توانید این پرچم را برای غیرفعال کردن این رفتار تنظیم کنید.

برای Chrome روی Android از طریق Appium (درایور UiAutomator2)، WebdriverIO همچنین `appium:chromedriverForwardBiDi: true` را تنظیم می‌کند تا Appium، WebDriver Bidi را به Chromedriver ارسال کند. این به Appium نسخه 3.9.0 یا بالاتر و UiAutomator2 نسخه 8.7.3 یا بالاتر نیاز دارد. هنگامی که سرور WebDriver Bidi یک جلسه مرورگر Appium نتواند دستورات مرورگر را اجرا کند (برای مثال با نسخه‌های قدیمی‌تر)، WebdriverIO جلسه را با WebDriver Classic ادامه می‌دهد و یک هشدار ثبت می‌کند.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

در یک جلسه WebDriver BiDi، دستورات عنصر و دستورات مرورگر مانند `getTitle`، `getUrl`، `refresh` و `takeScreenshot` را به جای WebDriver Classic از طریق WebDriver BiDi اجرا می‌کند. برای [تست‌های موازی در یک فایل spec](./ParallelTests.md) الزامی است. آزمایشی: این گزینه رفتار برخی دستورات را در هر تست تغییر می‌دهد، برای مثال `addValue` و `clearValue` رویدادهای DOM مصنوعی ارسال می‌کنند و `click` از طریق Actions API ارسال می‌شود. به [تغییرات رفتاری دستورات عنصر BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands) مراجعه کنید.

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome و Edge نسخه‌های 137 تا 156 پس از هر پیام BiDi بزرگ، مانند یک اسکرین‌شات، کندتر می‌شوند ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). از Chrome 157 یا Edge 158 و بالاتر استفاده کنید.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

برای تست یک برنامه Electron که به عنوان `goog:chromeOptions.binary` تنظیم شده است، Chromedriver همراه با این نسخه Electron را به جای نسخه Chrome for Testing دانلود می‌کند. اگر `browserVersion` نیز تنظیم شده باشد، WebdriverIO در صورتی که نسخه Electron قابل دانلود نباشد یا `CHROMEDRIVER_CDNURL` تنظیم شده باشد، به جای آن از Chromedriver مربوط به آن نسخه استفاده می‌کند. نسخه‌های Nightly از [electron/nightlies](https://github.com/electron/nightlies/releases) می‌آیند. سرویس Electron آن را بر اساس نسخه Electron برنامه برای شما تنظیم می‌کند.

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

#### استفاده از Chromium مربوط به Playwright {#use-playwrights-chromium}

با نصب `playwright-core` و دانلود مرورگر آن (`npx playwright-core install chromium`)، باینری Chrome را به Chromium نصب‌شده توسط Playwright اشاره دهید:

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

این فقط زمانی اعمال می‌شود که WebdriverIO درایور مرورگر را به صورت محلی راه‌اندازی کند.

در Windows، WebdriverIO نمی‌تواند نسخه این باینری را بخواند، بنابراین Chromedriver مربوط به Chrome نصب‌شده شما را در صورت وجود انتخاب می‌کند، در غیر این صورت آخرین نسخه پایدار را. برای دریافت Chromedriver منطبق، `browserVersion` را روی نسخه‌ای که `npx playwright-core install --dry-run chromium` چاپ می‌کند تنظیم کنید، برای مثال `browserVersion: '160.0.8195.19'`.

#### گزینه‌های رایج درایور {#common-driver-options}

در حالی که همه درایورها پارامترهای متفاوتی برای پیکربندی ارائه می‌دهند، برخی موارد رایج وجود دارند که WebdriverIO آن‌ها را درک کرده و برای راه‌اندازی درایور یا مرورگر شما استفاده می‌کند:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

مسیر ریشه دایرکتوری کش. این دایرکتوری برای ذخیره همه درایورهایی استفاده می‌شود که هنگام تلاش برای شروع یک جلسه دانلود می‌شوند.

</Option>

##### `binary` {#binary}

<Option type="string">

مسیر یک باینری درایور سفارشی. در صورت تنظیم، WebdriverIO تلاشی برای دانلود درایور نمی‌کند بلکه از درایور ارائه‌شده در این مسیر استفاده خواهد کرد. مطمئن شوید که درایور با مرورگری که استفاده می‌کنید سازگار است.

می‌توانید این مسیر را از طریق متغیرهای محیطی `CHROMEDRIVER_PATH`، `GECKODRIVER_PATH` یا `EDGEDRIVER_PATH` ارائه دهید.

</Option>
:::caution

اگر `binary` درایور تنظیم شده باشد، WebdriverIO تلاشی برای دانلود درایور نمی‌کند بلکه از درایور ارائه‌شده در این مسیر استفاده خواهد کرد. مطمئن شوید که درایور با مرورگری که استفاده می‌کنید سازگار است.

:::

#### میزبان سفارشی دانلود درایور {#custom-driver-download-host}

اگر CDNهای عمومی درایور از محیط شما قابل دسترسی نیستند، برای مثال به این دلیل که تست‌های خود را پشت یک پراکسی سازمانی اجرا می‌کنید یا درایورها را در یک رجیستری artifact داخلی آینه (mirror) می‌کنید، می‌توانید با استفاده از متغیرهای محیطی زیر دانلود را به یک میزبان سفارشی هدایت کنید:

- Chrome: `CHROMEDRIVER_CDNURL`، پیش‌فرض `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`، پیش‌فرض `https://msedgedriver.microsoft.com`

انتظار می‌رود که mirror آرشیوهای درایور را در همان مسیرهای CDN اصلی ارائه دهد، برای مثال برای Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

که درایور را به `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip` تبدیل می‌کند، که در آن `<platform>` یکی از `linux64`، `linux-arm64`، `mac-x64`، `mac-arm64`، `win32` یا `win64` است، برای مثال `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info محیط‌های کاملاً آفلاین

این متغیرها فقط دانلود درایور را هدایت می‌کنند. برای اینکه WebdriverIO به هیچ وجه به اینترنت عمومی دسترسی پیدا نکند، چهار شرط دیگر باید برقرار باشد:

- **یک مرورگر باید به صورت محلی در دسترس باشد.** اگر WebdriverIO نتواند Chrome یا Firefox نصب‌شده‌ای پیدا کند، مرورگر را نیز دانلود می‌کند و آن دانلود از این متغیرها پیروی نمی‌کند. یا مرورگر را روی دستگاه نصب کنید یا WebdriverIO را از طریق `goog:chromeOptions.binary` / `moz:firefoxOptions.binary` به آن اشاره دهید.
- **از شماره نسخه کامل استفاده کنید.** اگر `browserVersion` حذف شود، WebdriverIO نسخه دقیق را از مرورگر محلی می‌خواند و نیازی به جستجوی نسخه نیست. اگر آن را تنظیم می‌کنید، از نسخه کامل چهار بخشی استفاده کنید، برای مثال `140.0.7339.207`. یک کانال انتشار (`stable`)، یک milestone (`140`) یا یک نسخه جزئی (`140.0.7339`) نیازمند جستجوی نسخه در یک endpoint عمومی Google است که قابل هدایت نیست.
- **Chromedriver باید از Chrome for Testing بیاید.** برای Chrome قدیمی‌تر از `153.0.8001.0` روی Linux ARM64، و با `wdio:electronVersion` اما بدون `browserVersion`، Chromedriver از انتشارهای GitHub مربوط به Electron دانلود می‌شود که این متغیرها آن را هدایت نمی‌کنند.
- **مطمئن شوید که mirror واقعاً نسخه مورد نیاز شما را دارد.** اگر درایور نتواند از میزبان شما دریافت شود — به این دلیل که نسخه mirror نشده است، یا به همان اندازه به این دلیل که url اشتباه است یا اعتبارنامه‌ها رد شده‌اند — WebdriverIO یک هشدار ثبت می‌کند و سپس نزدیک‌ترین نسخه سالم شناخته‌شده را جستجو می‌کند که دوباره endpoint عمومی را پرس‌وجو می‌کند. اگر یک اجرا به طور غیرمنتظره به اینترنت دسترسی پیدا کرد یا نسخه‌ای را انتخاب کرد که درخواست نکرده بودید، هشدار را برای میزبانی که امتحان کرده است بررسی کنید.

:::

#### گزینه‌های درایور مختص مرورگر {#browser-specific-driver-options}

برای انتقال گزینه‌ها به درایور می‌توانید از قابلیت‌های سفارشی زیر استفاده کنید:

- Chrome یا Chromium: `wdio:chromedriverOptions`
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

پورتی که درایور ADB باید روی آن اجرا شود.

مثال: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

پیشوند مسیر URL پایه برای دستورات، برای مثال `wd/url`.

مثال: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

لاگ سرور را به جای stderr در فایل بنویسد، سطح لاگ را به `INFO` افزایش می‌دهد

</Option>

##### logLevel {#loglevel}

<Option type="string">

تنظیم سطح لاگ. گزینه‌های ممکن `ALL`، `DEBUG`، `INFO`، `WARNING`، `SEVERE`، `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

لاگ‌گیری با جزئیات کامل (معادل `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

هیچ چیزی لاگ نشود (معادل `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

به جای بازنویسی، به فایل لاگ اضافه شود.

</Option>

##### replayable {#replayable}

<Option type="boolean">

لاگ‌گیری با جزئیات کامل و بدون کوتاه کردن رشته‌های طولانی تا لاگ قابل بازپخش باشد (آزمایشی).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

افزودن برچسب‌های زمانی خوانا به لاگ.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

نمایش لاگ‌ها از مرورگر (سایر گزینه‌های لاگ‌گیری را لغو می‌کند).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

مسیر سفارشی bidi mapper.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

لیست مجاز جداشده با کاما از آدرس‌های IP راه دور که اجازه اتصال به EdgeDriver را دارند.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

لیست مجاز جداشده با کاما از originهای درخواست که اجازه اتصال به EdgeDriver را دارند. استفاده از `*` برای اجازه دادن به هر origin میزبان خطرناک است!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

گزینه‌هایی که به فرآیند درایور ارسال می‌شوند.

</Option>
</TabItem>
<TabItem value="firefox">

همه گزینه‌های Geckodriver را در [بسته درایور](https://github.com/webdriverio-community/node-geckodriver#options) رسمی ببینید.

</TabItem>
<TabItem value="msedge">

همه گزینه‌های Edgedriver را در [بسته درایور](https://github.com/webdriverio-community/node-edgedriver#options) رسمی ببینید.

</TabItem>
<TabItem value="safari">

همه گزینه‌های Safaridriver را در [بسته درایور](https://github.com/webdriverio-community/node-safaridriver#options) رسمی ببینید.

</TabItem>
</Tabs>

## قابلیت‌های ویژه برای موارد استفاده خاص {#special-capabilities-for-specific-use-cases}

این فهرستی از مثال‌هاست که نشان می‌دهد برای دستیابی به یک مورد استفاده خاص، کدام قابلیت‌ها باید اعمال شوند.

### اجرای مرورگر به صورت Headless {#run-browser-headless}

اجرای یک مرورگر headless به معنای اجرای یک نمونه مرورگر بدون پنجره یا رابط کاربری است. این بیشتر در محیط‌های CI/CD استفاده می‌شود که در آن‌ها از نمایشگر استفاده نمی‌شود. برای اجرای یک مرورگر در حالت headless، قابلیت‌های زیر را اعمال کنید:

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
    browserName: 'chrome',   // or 'chromium'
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

به نظر می‌رسد Safari از اجرا در حالت headless [پشتیبانی نمی‌کند](https://discussions.apple.com/thread/251837694).

</TabItem>
</Tabs>

### خودکارسازی کانال‌های مختلف مرورگر {#automate-different-browser-channels}

اگر می‌خواهید نسخه‌ای از مرورگر را تست کنید که هنوز به صورت پایدار منتشر نشده است، برای مثال Chrome Canary، می‌توانید این کار را با تنظیم قابلیت‌ها و اشاره به مرورگری که می‌خواهید راه‌اندازی کنید انجام دهید، برای مثال:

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

هنگام تست روی Chrome، WebdriverIO به طور خودکار نسخه مرورگر و درایور مورد نظر را بر اساس `browserVersion` تعریف‌شده برای شما دانلود می‌کند، برای مثال:

```ts
{
    browserName: 'chrome', // or 'chromium'
    browserVersion: '116' // or '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' or 'latest' (same as 'canary')
}
```

اگر می‌خواهید یک مرورگر دانلودشده به صورت دستی را تست کنید، می‌توانید مسیر باینری مرورگر را از طریق زیر ارائه دهید:

```ts
{
    browserName: 'chrome',  // or 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

علاوه بر این، اگر می‌خواهید از یک درایور دانلودشده به صورت دستی استفاده کنید، می‌توانید مسیر باینری درایور را از طریق زیر ارائه دهید:

```ts
{
    browserName: 'chrome', // or 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

هنگام تست روی Firefox، WebdriverIO به طور خودکار نسخه مرورگر و درایور مورد نظر را بر اساس `browserVersion` تعریف‌شده برای شما دانلود می‌کند، برای مثال:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // or 'latest'
}
```

اگر می‌خواهید یک نسخه دانلودشده به صورت دستی را تست کنید، می‌توانید مسیر باینری مرورگر را از طریق زیر ارائه دهید:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

علاوه بر این، اگر می‌خواهید از یک درایور دانلودشده به صورت دستی استفاده کنید، می‌توانید مسیر باینری درایور را از طریق زیر ارائه دهید:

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

هنگام تست روی Microsoft Edge، مطمئن شوید که نسخه مرورگر مورد نظر روی دستگاه شما نصب شده است. می‌توانید WebdriverIO را از طریق زیر به مرورگر مورد نظر برای اجرا اشاره دهید:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO به طور خودکار نسخه درایور مورد نظر را بر اساس `browserVersion` تعریف‌شده برای شما دانلود می‌کند، برای مثال:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // or '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

علاوه بر این، اگر می‌خواهید از یک درایور دانلودشده به صورت دستی استفاده کنید، می‌توانید مسیر باینری درایور را از طریق زیر ارائه دهید:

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

هنگام تست روی Safari، مطمئن شوید که [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/) روی دستگاه شما نصب شده است. می‌توانید WebdriverIO را از طریق زیر به آن نسخه اشاره دهید:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## گسترش قابلیت‌های سفارشی {#extend-custom-capabilities}

اگر می‌خواهید مجموعه قابلیت‌های خود را تعریف کنید تا برای مثال داده‌های دلخواهی را برای استفاده در تست‌های مربوط به آن قابلیت خاص ذخیره کنید، می‌توانید این کار را برای مثال با تنظیم زیر انجام دهید:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // پیکربندی‌های سفارشی
        }
    }]
}
```

توصیه می‌شود در نام‌گذاری قابلیت‌ها از [پروتکل W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) پیروی کنید که به یک کاراکتر `:` (دونقطه) نیاز دارد که نشان‌دهنده یک فضای نام مختص پیاده‌سازی است. در تست‌های خود می‌توانید برای مثال از طریق زیر به قابلیت سفارشی خود دسترسی داشته باشید:

```ts
browser.capabilities['custom:caps']
```

برای اطمینان از ایمنی نوع (type safety) می‌توانید رابط قابلیت WebdriverIO را از طریق زیر گسترش دهید:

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