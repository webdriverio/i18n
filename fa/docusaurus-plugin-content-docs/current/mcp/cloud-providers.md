---
id: cloud-providers
title: ارائه‌دهندگان ابری
description: "اجرای جلسات مرورگر و موبایل WebdriverIO MCP روی مزارع دستگاه ابری، شامل اعتبارنامه‌ها، آپلود اپلیکیشن، تونل‌ها و گزارش‌دهی."
---

سرور WebdriverIO MCP به‌صورت بومی از اجرای جلسات اتوماسیون مرورگر و موبایل روی مزارع دستگاه ابری (cloud device farms) پشتیبانی می‌کند. به هیچ درایور محلی، امولاتور یا شبیه‌سازی نیاز نیست. پنج ارائه‌دهنده ابری پشتیبانی می‌شوند:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (مرورگرها) و [App Automate](https://www.browserstack.com/app-automate) (اپلیکیشن‌های موبایل)
- **Sauce Labs** — ابر دستگاه‌های واقعی و مرورگرهای مجازی [Sauce Labs](https://saucelabs.com)
- **TestMu AI (با نام قبلی LambdaTest)** — ابر دستگاه‌های واقعی و مرورگرهای [TestMu AI](https://www.testmuai.com)
- **TestingBot** — ابر دستگاه‌های واقعی و گرید مرورگر [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — جلسات مرورگر و موبایل روی میزبان ابری Digital.ai خودتان

هر پنج ارائه‌دهنده گردش کار یکسانی دارند: اعتبارنامه‌ها را تنظیم کنید، در صورت تمایل یک اپلیکیشن موبایل آپلود کنید، سپس `start_session` را با نام ارائه‌دهنده فراخوانی کنید. تفاوت‌ها، مانند پشتیبانی از تونل و برچسب‌های گزارش‌دهی، در بخش نکات مختص هر ارائه‌دهنده فهرست شده‌اند. برای هر endpoint دیگر W3C WebDriver، به [ارائه‌دهنده خارجی](#external-provider) مراجعه کنید.

## پیش‌نیازها {#prerequisites}

پیش از راه‌اندازی سرور MCP، اعتبارنامه‌های خود را به‌عنوان متغیرهای محیطی تنظیم کنید:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| ارائه‌دهنده     | متغیر نام کاربری            | متغیر کلید دسترسی       | محل یافتن                                                      |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [تنظیمات حساب](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [تنظیمات کاربر](https://app.saucelabs.com/user-settings)           |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [تنظیمات حساب](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [تنظیمات حساب](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (میزبان) | `DIGITALAI_ACCESS_KEY`    | حساب Digital.ai Testing شما                                    |

## اتوماسیون مرورگر {#browser-automation}

با تنظیم `provider` در `start_session`، یک جلسه مرورگر را روی هر ارائه‌دهنده ابری اجرا کنید:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

همه ارائه‌دهندگان از مقادیر `"chrome"`، `"firefox"`، `"edge"` و `"safari"` برای `browser` پشتیبانی می‌کنند. اگر `os` / `osVersion` را حذف کنید، ارائه‌دهنده از مقادیر پیش‌فرض معقول استفاده می‌کند (معمولاً آخرین نسخه Linux برای جلسات مرورگر).

### مقادیر سیستم‌عامل {#operating-system-values}

`os` و `osVersion` بدون تغییر به ارائه‌دهنده ارسال می‌شوند، بنابراین از نام‌هایی استفاده کنید که API و مستندات آن ارائه‌دهنده به کار می‌برند. این مقادیر بومیِ هر ارائه‌دهنده هستند و بین ارائه‌دهندگان یکسان‌سازی نمی‌شوند:

| ارائه‌دهنده     | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | از نام‌هایی استفاده کنید که ابر Digital.ai شما فهرست می‌کند | `os: "Windows"`, `osVersion: "11"` |

BrowserStack مقادیر `os` و `osVersion` را به‌عنوان capabilityهای جداگانه ارسال می‌کند. Sauce Labs، TestMu، TestingBot و Digital.ai آن‌ها را با یک فاصله به یک نام پلتفرم واحد تبدیل می‌کنند، بنابراین `macOS` و `15` به `macOS 15` تبدیل می‌شوند. مقدار خالی `osVersion` نادیده گرفته می‌شود.

### مناطق Sauce Labs {#sauce-labs-regions}

Sauce Labs از چندین منطقه دیتاسنتر پشتیبانی می‌کند. پارامتر `region` را در `start_session` تنظیم کنید:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

مقادیر پشتیبانی‌شده: `"us-west-1"`، `"eu-central-1"` (پیش‌فرض)، `"apac-southeast-1"`.

## اتوماسیون اپلیکیشن موبایل {#mobile-app-automation}

گردش کار موبایل سه مرحله دارد که برای همه ارائه‌دهندگان یکسان است:

### مرحله ۱: اپلیکیشن خود را آپلود کنید {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

هر کدام یک مرجع اپلیکیشن برمی‌گرداند که در `start_session` از آن استفاده خواهید کرد:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: مقدار `app_url` به شکل `tb://…` که توسط آپلود برگردانده می‌شود و عیناً استفاده می‌شود
- Digital.ai: `cloud:<name>`

در صورت تمایل می‌توانید یک `customId` برای داشتن مرجعی پایدار در آپلودهای مختلف تنظیم کنید:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

برای Sauce Labs، پارامتر `region` را مطابق با منطقه ذخیره‌سازی خود اضافه کنید (پیش‌فرض `"eu-central-1"`).

### مرحله ۲: فهرست اپلیکیشن‌های موجود {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

پارامترهای اختیاری برای همه ارائه‌دهندگان:
- `sortBy`: `"app_name"` یا `"uploaded_at"` (پیش‌فرض)
- `limit`: حداکثر تعداد نتایج (پیش‌فرض ۲۰)

BrowserStack همچنین از `organizationWide: true` برای فهرست کردن همه آپلودهای سازمان پشتیبانی می‌کند. Sauce Labs پارامتر `region` را می‌پذیرد.

### مرحله ۳: جلسه را شروع کنید {#step-3-start-the-session}

از مرجع اپلیکیشن برگردانده‌شده توسط `upload_app` یا یک `customId` استفاده کنید:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## تونل محلی {#local-tunnel}

BrowserStack، Sauce Labs، TestMu و TestingBot از تونل محلی پشتیبانی می‌کنند تا جلسات ابری بتوانند به سرورهای روی دستگاه شما (localhost، محیط‌های staging، سرویس‌های داخلی) دسترسی داشته باشند. Digital.ai از تونل پشتیبانی نمی‌کند و `tunnel` با `provider: "digitalai"` یا `provider: "external"` هیچ تأثیری ندارد.

سرور MCP از یک **پارامتر یکپارچه `tunnel`** استفاده می‌کند که در همه ارائه‌دهندگان به‌طور یکسان عمل می‌کند:

### تونل با مدیریت خودکار (توصیه‌شده) {#auto-managed-tunnel-recommended}

سرور MCP تونل را به‌طور خودکار راه‌اندازی و متوقف می‌کند:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

پیش از اولین جلسه شما با `tunnel: true`، سرور MCP دانلود و راه‌اندازی فایل اجرایی تونل را انجام می‌دهد. اگر می‌خواهید راه‌اندازی را به‌صورت دستی بررسی کنید، منبع local-binary ارائه‌دهنده را بخوانید:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

تونل هنگام بستن جلسه به‌طور خودکار متوقف می‌شود.

### تونل خارجی {#external-tunnel}

اگر از قبل تونل را در یک فرایند جداگانه اجرا کرده‌اید:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

مقدار `"external"` به سرور MCP اعلام می‌کند که یک تونل از قبل در حال اجراست؛ این مقدار پرچم‌های capability مناسب را تنظیم می‌کند اما هیچ فرایندی را راه‌اندازی یا متوقف نمی‌کند. `tunnelName` را مطابق با تونل در حال اجرا تنظیم کنید.

### راه‌اندازی دستی تونل {#manual-tunnel-setup}

اگر ترجیح می‌دهید تونل را به‌صورت دستی اجرا کنید، دستورالعمل‌های راه‌اندازی را از منبع MCP مربوط به ارائه‌دهنده و پلتفرم خود بخوانید. برای مثال:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

هر منبع، URL دانلود، دستورات مختص پلتفرم و دستورالعمل‌های daemon را برمی‌گرداند.

## گزارش‌دهی {#reporting}

جلسات را با برچسب‌های پروژه، build و جلسه برای داشبورد ارائه‌دهنده برچسب‌گذاری کنید. این قابلیت در BrowserStack، Sauce Labs، TestMu و TestingBot به‌طور یکسان کار می‌کند. Digital.ai از برچسب جلسه، یا در صورت عدم تنظیم آن، از برچسب پروژه به‌عنوان نام تست استفاده می‌کند؛ `build` ارسال نمی‌شود.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

جلسات در داشبورد ارائه‌دهنده زیر پروژه و build مشخص‌شده نمایش داده می‌شوند:
- BrowserStack: [داشبورد Automate](https://automate.browserstack.com)
- Sauce Labs: [نتایج تست](https://app.saucelabs.com/dashboard/builds)
- TestMu: [داشبورد Automation](https://automation.lambdatest.com)
- TestingBot: [نتایج تست](https://testingbot.com/members)

## نکات مختص هر ارائه‌دهنده {#provider-specific-notes}

### BrowserStack {#browserstack}

- جلسات مرورگر: `os` مقادیر `"Windows"` یا `"OS X"` را می‌پذیرد. نسخه‌های Windows: `"10"`، `"11"`. نسخه‌های macOS: `"Ventura"`، `"Sonoma"`، `"Sequoia"`.
- API مدیریت اپلیکیشن: `organizationWide: true` در `list_apps` همه آپلودهای تیم را فهرست می‌کند.

### Sauce Labs {#sauce-labs}

- **منطقه اهمیت دارد.** منطقه پیش‌فرض `eu-central-1` است. اگر حساب شما در منطقه دیگری است، `region` را در `start_session`، `list_apps` و `upload_app` مطابق با آن تنظیم کنید.
- جلسات موبایل از `automationName` (`"XCUITest"` یا `"UiAutomator2"`) پشتیبانی می‌کنند؛ مقادیر پیش‌فرض برای هر پلتفرم معقول هستند.
- `SAUCE_REGION` تنها منطقه را در دستور راه‌اندازی برگردانده‌شده توسط `wdio://saucelabs/local-binary` تغییر می‌دهد (پیش‌فرض `eu-central-1`). این متغیر منطقه را برای `start_session` تنظیم نمی‌کند؛ برای آن، `region` را ارسال کنید.
- تونل Sauce Connect از طریق بسته npm `saucelabs` به‌طور خودکار مدیریت می‌شود. برای `tunnel: true` به هیچ فایل اجرایی خارجی نیاز نیست.

### TestMu {#testmu}

- نام ارائه‌دهنده در `start_session`، `list_apps` و `upload_app` برابر `"testmu"` است.
- جلسات مرورگر به `hub.lambdatest.com` و جلسات موبایل به `mobile-hub.lambdatest.com` متصل می‌شوند؛ این کار به‌طور خودکار انجام می‌شود.
- تونل از طریق بسته npm `@lambdatest/node-tunnel` به‌طور خودکار مدیریت می‌شود.
- مدیریت اپلیکیشن موبایل، اپلیکیشن‌های Android و iOS را از طریق فراخوانی‌های جداگانه API دریافت کرده و سپس نتایج را ادغام می‌کند.

### TestingBot {#testingbot}

- نام ارائه‌دهنده در `start_session`، `list_apps` و `upload_app` برابر `"testingbot"` است.
- جلسات مرورگر و موبایل هر دو به `hub.testingbot.com` روی پورت 443 متصل می‌شوند (به‌طور خودکار انجام می‌شود).
- اعتبارنامه‌ها از `TESTINGBOT_KEY` و `TESTINGBOT_SECRET` استفاده می‌کنند (نه یک جفت نام کاربری/کلید دسترسی مانند سایر ارائه‌دهندگان).
- تونل از طریق بسته npm `testingbot-tunnel-launcher` به‌طور خودکار مدیریت می‌شود (به Java 11+ نیاز دارد).
- پارامتر منطقه وجود ندارد — hub مربوط به TestingBot جهانی است.
- حالت مرورگر موبایل/امولاتور پشتیبانی می‌شود: به‌جای `app`، `platform: "android"` یا `"ios"` را همراه با یک نام `browser` (مثلاً `"chrome"`) تنظیم کنید.

### Digital.ai {#digitalai}

- **میزبان.** `DIGITALAI_CLOUD_URL` میزبان ابری شماست. scheme، پسوند `/wd/hub` و اسلش‌های انتهایی حذف می‌شوند، بنابراین هم `https://cloud.example.com` و هم `cloud.example.com` کار می‌کنند. جلسات به `https://<host>/wd/hub` روی پورت 443 متصل می‌شوند.
- **اعتبارنامه‌ها.** جلسات، `DIGITALAI_ACCESS_KEY` را به‌عنوان capability کلید دسترسی ارسال می‌کنند. `list_apps` و `upload_app` آن را به‌عنوان توکن Bearer ارسال می‌کنند.
- **جلسات مرورگر.** capabilityها مسطح هستند: `digitalai:accessKey`، `browserName` و `digitalai:osName`. مقدار `edge` به‌صورت `MicrosoftEdge` ارسال می‌شود. `digitalai:osName` مقادیر `os` و `osVersion` را به هم متصل می‌کند، بنابراین `os: "Windows"` همراه با `osVersion: "11"` به `Windows 11` تبدیل می‌شود. `digitalai:testName` از `reporting.session` گرفته می‌شود و در صورت نبود آن، از `reporting.project` استفاده می‌شود.
- **جلسات موبایل.** capabilityهای Digital.ai زیر `digitalai:options` (`accessKey`، `testName`، `deviceQuery`) قرار می‌گیرند. ارائه‌دهنده مقادیر `platformName`، `appium:automationName` (`XCUITest` برای iOS، `UiAutomator2` برای Android، مگر اینکه `automationName` را ارسال کنید) و `appium:newCommandTimeout` (به‌طور پیش‌فرض 300) را تنظیم می‌کند. نسخه Appium در پروژه Digital.ai تنظیم می‌شود، نه در `start_session`.
- **دستگاه‌ها.** برای هدف قرار دادن یک دستگاه، `deviceQuery` را ارسال کنید. بدون آن، ارائه‌دهنده یک query از `platformVersion` و `deviceName` می‌سازد، برای مثال `@os='android' and @version='14' and @name='Pixel 7'`. بدون هیچ‌کدام، هیچ queryای ارسال نمی‌شود. به‌طور پیش‌فرض دستگاه‌های واقعی انتخاب می‌شوند؛ `deviceQuery: "@emulator='true'"` یک امولاتور را انتخاب می‌کند.
- **اپلیکیشن‌ها.** مقدار `app: "cloud:<name>"` را از `upload_app` یا `list_apps` ارسال کنید. با تنظیم `browser` روی یک پلتفرم موبایل، جلسه در حالت مرورگر موبایل اجرا می‌شود و به اپلیکیشن نیازی نیست.
- **اپلیکیشن‌ها و فهرست‌کردن.** `list_apps` و `upload_app` از `provider: "digitalai"` پشتیبانی می‌کنند. `organizationWide` و `region` کاربردی ندارند.
- **بدون تونل.** `tunnel` با Digital.ai هیچ تأثیری ندارد.
- **گزارش‌دهی.** هنگام بستن، ارائه‌دهنده تست را در ابر به‌عنوان Passed یا Failed علامت‌گذاری می‌کند. اگر Digital.ai یک URL گزارش برگرداند، `start_session` آن را به‌صورت `Report: <url>` نمایش می‌دهد.
- **بستن.** جلسات هرگز به‌طور خودکار جدا (detach) نمی‌شوند؛ `close_session` آن‌ها را پایان می‌دهد.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## ارائه‌دهنده خارجی {#external-provider}

`provider: "external"` یک جلسه مرورگر را روی هر endpoint مربوط به W3C WebDriver، مانند Selenium Grid یا یک درایور مستقل، اجرا می‌کند. سرور به endpoint متصل می‌شود و `capabilities` شما را ارسال می‌کند. این حالت هیچ چیزی را راه‌اندازی، متوقف یا تونل نمی‌کند.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** به‌طور پیش‌فرض `http://127.0.0.1:4445/` است. هر فیلد `webdriverConfig` به مقدار پیش‌فرض خود بازمی‌گردد: `protocol` برابر `http`، `hostname` برابر `127.0.0.1`، `port` برابر `4445`، `path` برابر `/`.
- **مرورگر.** مقدار پیش‌فرض `browser` برابر `chrome` است که به‌صورت `browserName` ارسال می‌شود.
- **Capabilityها.** `capabilities` روی مقادیر پیش‌فرض ادغام می‌شوند، بنابراین مقادیر شما اولویت دارند.
- **پلتفرم.** فقط مرورگر. درخواست‌های موبایل و Electron خطا برمی‌گردانند.
- **بستن.** `close_session` به‌طور پیش‌فرض جلسه را جدا (detach) می‌کند، بنابراین جلسه راه دور همچنان در حال اجرا باقی می‌ماند. برای پایان دادن به آن، `detach: false` را ارسال کنید.