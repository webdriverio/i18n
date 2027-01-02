---
id: configuration
title: پیکربندی
description: "پیکربندی سرور MCP در WebdriverIO، شامل گزینه‌های نشست، مرورگر، موبایل، ارائه‌دهنده ابری، شناسایی عناصر و Appium."
---

این صفحه تمام گزینه‌های پیکربندی سرور MCP در WebdriverIO را مستند می‌کند.

## پیکربندی سرور MCP {#mcp-server-configuration}

سرور MCP از طریق فایل‌های پیکربندی یا دستورات پیکربندی می‌شود.

### پیکربندی پایه {#basic-configuration}

فایل پیکربندی MCP خود (مثلاً `./.mcp.json`) را ویرایش کرده و موارد زیر را اضافه کنید:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## متغیرهای محیطی {#environment-variables}

سرور این متغیرها را از محیطی که آن را اجرا می‌کند می‌خواند.

| متغیر                   | پیش‌فرض       | توضیحات                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | تنظیم‌نشده    | برای فهرست کردن تمام ابزارها از ابتدای راه‌اندازی، آن را روی `all` تنظیم کنید. به‌طور پیش‌فرض، ابزارهایی که به پلتفرم نشست فعلی مربوط نیستند و ابزارهای گروه‌های اختیاری، تا زمانی که یک نشست منطبق آغاز شود یا کلاینت `enable_tools` را فراخوانی کند، پنهان می‌مانند. برای کلاینت‌هایی که تغییرات فهرست ابزارها را نادیده می‌گیرند از `all` استفاده کنید.    |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | مقدار پیش‌فرض `networkLogs` برای `start_session`: `none`، `failures` یا `all`. آرگومان `networkLogs` در فراخوانی، این مقدار را بازنویسی می‌کند. مقدار نامعتبر باعث شکست راه‌اندازی سرور می‌شود.                                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | پوشه‌ای برای مجموعه مستندات کش‌شده WebdriverIO که توسط `query_docs` و منابع `wdio://docs/*` استفاده می‌شود.                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | نام میزبان سرور Appium محلی، بدون scheme.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | پورت سرور Appium محلی.                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | مسیر پایه سرور Appium محلی.                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | پروتکل سرور Appium محلی.                                                                                                                                                                                                                                                         |

`appiumConfig` در `start_session` مقادیر `APPIUM_*` را برای آن نشست بازنویسی می‌کند.

## گزینه‌های نشست {#session-options}

تمام گزینه‌های نشست به ابزار `start_session` ارسال می‌شوند. یک ابزار واحد برای نشست‌های مرورگر و موبایل وجود دارد؛ پارامتر `platform` نوع نشست را تعیین می‌کند.

### گزینه‌های مشترک {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

پلتفرمی که باید خودکارسازی شود. برای `"electron"` به [گزینه‌های نشست Electron](#electron-session-options) مراجعه کنید.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

محلی که نشست در آن اجرا می‌شود. برای دستگاه‌های راه‌دور از نام یک ارائه‌دهنده ابری استفاده کنید؛ هر کدام به متغیرهای محیطی مخصوص خود نیاز دارند. برای هر endpoint از نوع W3C WebDriver از `external` استفاده کنید. برای جزئیات به [ارائه‌دهندگان ابری](./cloud-providers) مراجعه کنید.

</Option>
## گزینه‌های نشست مرورگر {#browser-session-options}

گزینه‌های مربوط به نشست‌های `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

مرورگری که باید اجرا شود.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

نسخه مرورگر. فقط برای ارائه‌دهندگان ابری (پیش‌فرض: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

سیستم‌عامل برای نشست‌های مرورگر ارائه‌دهندگان ابری. مقادیر مختص هر ارائه‌دهنده هستند و بدون تغییر ارسال می‌شوند؛ به [مقادیر سیستم‌عامل](./cloud-providers#operating-system-values) مراجعه کنید.

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

اجرای مرورگر در حالت headless (بدون پنجره قابل مشاهده). برای دیدن مرورگر آن را روی `false` تنظیم کنید.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **بازه:** `400` - `3840`

عرض اولیه پنجره مرورگر بر حسب پیکسل.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **بازه:** `400` - `2160`

ارتفاع اولیه پنجره مرورگر بر حسب پیکسل.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

URL‌ای که بلافاصله پس از راه‌اندازی مرورگر باز می‌شود. کارآمدتر از فراخوانی جداگانه `start_session` و سپس `navigate` است.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

اتصال به یک نمونه موجود Chrome به‌جای راه‌اندازی نمونه جدید. پس از `launch_chrome` برای اتصال از طریق CDP استفاده کنید.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

پیکربندی اتصال اشکال‌زدایی راه‌دور Chrome. فقط زمانی اعمال می‌شود که `attach: true` باشد.

</Option>
## گزینه‌های نشست موبایل {#mobile-session-options}

گزینه‌های مربوط به نشست‌های `platform: "ios"` یا `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

نام دستگاه، شبیه‌ساز (simulator) یا امولاتور.

**مثال‌ها:**
-   شبیه‌ساز iOS: `"iPhone 16"`، `"iPad Air (5th generation)"`
-   امولاتور Android: `"Pixel 7"`، `"Nexus 5X"`
-   دستگاه واقعی: نام دستگاه همان‌طور که در سیستم شما نمایش داده می‌شود

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

نسخه سیستم‌عامل دستگاه/شبیه‌ساز/امولاتور (مثلاً `"18.0"` برای iOS، `"14"` برای Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

درایور خودکارسازی. به‌طور پیش‌فرض برای iOS مقدار `XCUITest` و برای Android مقدار `UiAutomator2` است.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

شناسه یکتای دستگاه (Unique Device Identifier). برای دستگاه‌های واقعی iOS الزامی است (شناسه ۴۰ کاراکتری).

**یافتن UDID:**
-   **iOS:** دستگاه را متصل کنید، Finder را باز کنید، روی دستگاه کلیک کنید ← Serial Number (برای نمایش UDID کلیک کنید)
-   **Android:** دستور `adb devices` را در ترمینال اجرا کنید

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

مسیر فایل برنامه برای نصب و اجرا.

**فرمت‌های پشتیبانی‌شده:**
-   شبیه‌ساز iOS: پوشه `.app`
-   دستگاه واقعی iOS: فایل `.ipa`
-   Android: فایل `.apk`

یا باید `appPath` ارائه شود، یا `noReset: true` برای اتصال به برنامه‌ای که از قبل در حال اجراست.

</Option>
### `app` {#app}

<Option type="string" required="No">

URL برنامه در ارائه‌دهنده ابری (`bs://...` برای BrowserStack، `storage:filename=` برای Sauce Labs، `lt://...` برای TestMu، app_url در TestingBot، `cloud:<name>` برای Digital.ai) یا `customId`. در نشست‌های موبایل ابری به‌جای `appPath` استفاده می‌شود.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

Activity‌ای که هنگام اجرای برنامه منتظر آن می‌ماند. اگر مشخص نشود، activity اصلی/launcher برنامه استفاده می‌شود.

**مثال:** `"com.example.app.MainActivity"`

</Option>
### گزینه‌های وضعیت نشست {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

حفظ وضعیت برنامه بین نشست‌ها. زمانی که `true` باشد:
-   داده‌های برنامه حفظ می‌شوند (وضعیت ورود، تنظیمات و غیره)
-   نشست به‌جای بسته شدن، **جدا (detach)** می‌شود (برنامه در حال اجرا باقی می‌ماند)
-   می‌توان بدون `appPath` برای اتصال به برنامه‌ای که از قبل در حال اجراست استفاده کرد

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

بازنشانی کامل برنامه پیش از نشست:
-   iOS: برنامه را حذف و دوباره نصب می‌کند
-   Android: داده‌ها و کش برنامه را پاک می‌کند

برای حفظ کامل وضعیت برنامه، `fullReset: false` را همراه با `noReset: true` تنظیم کنید.

</Option>
### مهلت زمانی نشست {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

مدت زمانی (بر حسب ثانیه) که Appium پیش از پایان دادن به نشست منتظر دستور جدید می‌ماند. برای نشست‌های اشکال‌زدایی طولانی‌تر آن را افزایش دهید.

</Option>
### مدیریت خودکار {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

اعطای خودکار مجوزهای برنامه هنگام نصب/اجرا (دوربین، میکروفون، موقعیت مکانی و غیره).

:::note فقط Android
این گزینه عمدتاً روی Android تأثیر دارد. مجوزهای iOS به دلیل محدودیت‌های سیستمی باید به روش دیگری مدیریت شوند.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

پذیرش خودکار هشدارهای سیستمی (دیالوگ‌ها) در حین خودکارسازی ("Allow notifications?" و غیره).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

رد کردن هشدارهای سیستمی به‌جای پذیرش آن‌ها. زمانی که `true` باشد، بر `autoAcceptAlerts` اولویت دارد.

</Option>
### اتصال به سرور Appium {#appium-server-connection}

اتصال به سرور Appium را می‌توانید برای هر نشست با استفاده از `appiumConfig` بازنویسی کنید:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

اتصال به سرور Appium. به‌طور پیش‌فرض از متغیرهای محیطی `APPIUM_*` استفاده می‌کند، یا در صورت تنظیم نبودن آن‌ها، از `{ host: "127.0.0.1", port: 4723, path: "/" }`.

</Option>
## گزینه‌های نشست Electron {#electron-session-options}

گزینه‌های مربوط به نشست‌های `platform: "electron"`. Electron فقط به‌صورت محلی اجرا می‌شود (`provider: "local"`) و سرور چرخه حیات آن را مدیریت می‌کند: نشست‌های Electron قابل اتصال (attach) نیستند و `close_session` نمی‌تواند آن‌ها را جدا (detach) کند.

نشست را با `electronRootDir`، یا با `capabilities` حاوی `wdio:electronServiceOptions` به همراه `appBinaryPath` یا `appEntryPoint` به برنامه ارجاع دهید.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

ریشه پروژه که برای یافتن پیکربندی Electron Builder یا Forge استفاده می‌شود. الزامی است مگر اینکه `capabilities` مقدار `wdio:electronServiceOptions` را همراه با `appBinaryPath` یا `appEntryPoint` تنظیم کند.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

scheme مربوط به URI بدون دونقطه (برای مثال `myapp`) که `trigger_electron_deeplink` از آن استفاده می‌کند. با حروف کوچک ذخیره می‌شود.

</Option>
## گزینه‌های ارائه‌دهنده ابری {#cloud-provider-options}

### اعتبارنامه‌ها {#credentials}

هر ارائه‌دهنده ابری به متغیرهای محیطی مخصوص خود نیاز دارد:

| ارائه‌دهنده     | متغیر نام کاربری            | متغیر کلید دسترسی       |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (میزبان) | `DIGITALAI_ACCESS_KEY`    |

این متغیرها را پیش از راه‌اندازی سرور MCP تنظیم کنید.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

منطقه مرکز داده Sauce Labs. برای سایر ارائه‌دهندگان نادیده گرفته می‌شود.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

فعال‌سازی مسیریابی تونل محلی برای نشست‌های ارائه‌دهنده ابری (دسترسی به localhost، محیط‌های staging، سرویس‌های داخلی). فقط BrowserStack، Sauce Labs، TestMu و TestingBot تونل راه‌اندازی می‌کنند؛ Digital.ai از تونل پشتیبانی نمی‌کند، بنابراین این گزینه در آنجا تأثیری ندارد.

-   `true` — تونل را پیش از نشست به‌طور خودکار راه‌اندازی کرده و هنگام بسته شدن متوقف می‌کند
-   `"external"` — تونل از قبل به‌صورت خارجی در حال اجراست؛ فقط پرچم‌های مناسب ارائه‌دهنده را تنظیم می‌کند

پیش از استفاده از `true`، منبع local-binary ارائه‌دهنده (`wdio://browserstack/local-binary`، `wdio://saucelabs/local-binary`، `wdio://testmu/local-binary` یا `wdio://testingbot/local-binary`) را برای دستورالعمل‌های راه‌اندازی مخصوص سیستم‌عامل و معماری خود مطالعه کنید.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

نام شناسه تونل. زمانی که `tunnel: "external"` باشد برای تطبیق با تونل در حال اجرا الزامی است. زمانی که `tunnel: true` باشد و نامی ارائه نشود، یک نام یکتا به‌طور خودکار تولید می‌شود.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

برچسب‌های نشست ارائه‌دهنده ابری که در داشبورد ارائه‌دهنده قابل مشاهده هستند. در BrowserStack، Sauce Labs، TestMu و TestingBot به‌طور یکسان کار می‌کند. Digital.ai از برچسب نشست، یا در صورت تنظیم نبودن آن از برچسب پروژه، به‌عنوان نام تست استفاده می‌کند؛ `build` ارسال نمی‌شود.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

فعال‌سازی ضبط trace. هنگامی که نشست بسته شود، یا یک `start_session` بعدی جایگزین آن شود، سرور یک فایل zip سازگار با Playwright را در `.trace/` در پوشه کاری با نام `<timestamp>-<id8>.zip` می‌نویسد. `<timestamp>` زمان ISO است که در آن `:` و `.` با `-` جایگزین شده‌اند، و `<id8>` هشت کاراکتر نخست شناسه نشست است. به [مشاهده Traceها](#viewing-traces) مراجعه کنید.

</Option>
## گزینه‌های شناسایی عناصر {#element-detection-options}

گزینه‌های مربوط به ابزار `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

فقط عناصری را برگرداند که در viewport فعلی قابل مشاهده هستند. برای کاهش نتایج در صفحات طولانی آن را روی `true` تنظیم کنید.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

گنجاندن عناصر container/layout در نتایج:

**containerهای Android:** `ViewGroup`، `FrameLayout`، `LinearLayout`، `RelativeLayout`، `ConstraintLayout`، `ScrollView`، `RecyclerView`

**containerهای iOS:** `View`، `StackView`، `CollectionView`، `ScrollView`، `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

گنجاندن مختصات کادر محیطی عنصر (x، y، width، height) در پاسخ.

</Option>
### صفحه‌بندی {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

حداکثر تعداد عناصری که برگردانده می‌شوند.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

تعداد عناصری که پیش از برگرداندن نتایج رد می‌شوند.

**مثال:** دریافت عناصر ۲۱ تا ۴۰:
```text
Get elements with limit 20 and offset 20
```

</Option>
## گزینه‌های درخت دسترسی‌پذیری {#accessibility-tree-options}

گزینه‌های مربوط به ابزار `get_accessibility_tree` که فقط برای نشست‌های Electron فهرست می‌شود. مرورگرها از `snapshot` استفاده می‌کنند.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

حداکثر تعداد گره‌هایی که برگردانده می‌شوند.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

تعداد گره‌هایی که برای صفحه‌بندی رد می‌شوند.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

فیلتر کردن بر اساس نقش‌های دسترسی‌پذیری مشخص.

**نقش‌های رایج:** `button`، `link`، `textbox`، `checkbox`، `radio`، `heading`، `img`، `listitem`

**مثال:** دریافت فقط دکمه‌ها و لینک‌ها:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## اسکرین‌شات {#screenshot}

ابزار `get_screenshot` هیچ پارامتری نمی‌گیرد. اسکرین‌شات‌ها به‌طور خودکار پردازش می‌شوند:

| بهینه‌سازی  | مقدار    | توضیحات                                       |
| ------------- | -------- | ------------------------------------------------- |
| حداکثر ابعاد | 2000px   | تصاویر بزرگ‌تر از 2000px کوچک می‌شوند         |
| حداکثر حجم فایل | 1MB      | تصاویر فشرده می‌شوند تا زیر 1MB بمانند           |
| فرمت        | PNG/JPEG | PNG با حداکثر فشرده‌سازی؛ در صورت نیاز برای کاهش حجم، JPEG |

## مشاهده Traceها {#viewing-traces}

`wdio-show-trace` یک فایل اجرایی (bin) از بسته `@wdio/mcp` است. این ابزار یک فایل zip مربوط به trace را روی یک پورت محلی ارائه می‌دهد و آن را در trace viewer در [player.vibium.dev](https://player.vibium.dev) باز می‌کند.

```sh
# جدیدترین zip در ./.trace
npx -p @wdio/mcp wdio-show-trace

# یک zip مشخص
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

بدون مسیر، جدیدترین فایل `.zip` در `./.trace` را بر اساس زمان تغییر باز می‌کند. برای متوقف کردن سرور Ctrl+C را فشار دهید.

## رفتار نشست {#session-behavior}

### انواع نشست {#session-types}

| نوع       | توضیحات          | جداسازی خودکار                              |
| ---------- | -------------------- | ---------------------------------------- |
| `browser`  | نشست مرورگر      | خیر                                       |
| `electron` | نشست برنامه Electron | خیر                                       |
| `ios`      | نشست برنامه iOS      | بله (اگر `noReset: true` باشد یا `appPath` وجود نداشته باشد) |
| `android`  | نشست برنامه Android  | بله (اگر `noReset: true` باشد یا `appPath` وجود نداشته باشد) |

### نشست‌های نام‌دار {#named-sessions}

سرور می‌تواند چندین نشست را به‌طور هم‌زمان اجرا کند. هر نشست یک شناسه نشست دارد و می‌تواند یک نام نیز داشته باشد.

-   در `start_session` یا `attach_session` به نشست یک `name` بدهید. نام‌ها باید در میان نشست‌های فعال یکتا باشند.
-   `onExisting: "close"` (پیش‌فرض) نشست فعال را جایگزین می‌کند. `onExisting: "keep"` نشست‌های موجود را در حال اجرا نگه می‌دارد. نشست نگه‌داشته‌شده زمانی که از قبل یک نشست پیش‌فرض وجود دارد، پیش‌فرض نمی‌شود؛ بنابراین آن را با نامش هدف قرار دهید.
-   برای هدف قرار دادن یک نشست، `session` (یک نام یا شناسه نشست) را به هر ابزاری ارسال کنید. بدون آن، ابزار روی نشست پیش‌فرض عمل می‌کند.
-   نتایج یک فراخوانی هدف‌دار، یا هر فراخوانی در زمانی که بیش از یک نشست فعال است، با `[session: <name> (<id8>)]` آغاز می‌شوند. نشست‌های بدون نام `[session: <id8>]` را نمایش می‌دهند.
-   ابزاری که به پلتفرم یک نشست مربوط نیست، برای آن نشست خطا برمی‌گرداند.
-   نام‌ها فقط تا زمانی که فرایند سرور در حال اجراست باقی می‌مانند.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### جداسازی در برابر بستن {#detach-vs-close}

| عملیات     | `detach: false` (بستن)      | `detach: true` (جداسازی)                      |
| ---------- | ---------------------------- | -------------------------------------------- |
| مرورگر    | مرورگر را به‌طور کامل می‌بندد    | مرورگر را در حال اجرا نگه می‌دارد و اتصال WebDriver را قطع می‌کند |
| برنامه موبایل | برنامه را خاتمه می‌دهد               | برنامه را در وضعیت فعلی در حال اجرا نگه می‌دارد           |
| کاربرد   | شروعی تمیز برای نشست بعدی | حفظ وضعیت، بررسی دستی            |

## ملاحظات کارایی {#performance-considerations}

### خودکارسازی مرورگر {#browser-automation}

-   **حالت headless** سریع‌تر است اما عناصر بصری را رندر نمی‌کند
-   **اندازه‌های کوچک‌تر پنجره** زمان گرفتن اسکرین‌شات را کاهش می‌دهند
-   **شناسایی عناصر** با یک‌بار اجرای اسکریپت بهینه شده است
-   **بهینه‌سازی اسکرین‌شات** تصاویر را برای پردازش کارآمد زیر 1MB نگه می‌دارد

### خودکارسازی موبایل {#mobile-automation}

-   **تجزیه page source به‌صورت XML** فقط از ۲ فراخوانی HTTP استفاده می‌کند (در مقابل بیش از ۶۰۰ فراخوانی در کوئری‌های سنتی عناصر)
-   **سلکتورهای Accessibility ID** سریع‌ترین و قابل‌اعتمادترین هستند
-   **سلکتورهای XPath** کندترین هستند؛ فقط به‌عنوان آخرین راه‌حل استفاده کنید
-   **صفحه‌بندی** (`limit` و `offset`) مصرف توکن را برای صفحه‌هایی با عناصر زیاد کاهش می‌دهد

### نکات مصرف توکن {#token-usage-tips}

| تنظیم                    | تأثیر                                              |
| -------------------------- | --------------------------------------------------- |
| `inViewportOnly: true`     | عناصر خارج از صفحه را فیلتر کرده و حجم پاسخ را کاهش می‌دهد |
| `includeContainers: false` | عناصر layout را حذف می‌کند (ViewGroup و غیره)          |
| `includeBounds: false`     | داده‌های x/y/width/height را حذف می‌کند                         |
| `limit` همراه با صفحه‌بندی    | عناصر را به‌جای یک‌جا، به‌صورت دسته‌ای پردازش می‌کند  |

## راه‌اندازی سرور Appium {#appium-server-setup}

پیش از استفاده از خودکارسازی موبایل، اطمینان حاصل کنید که Appium به‌درستی پیکربندی شده است.

### راه‌اندازی پایه {#basic-setup}

```sh
# نصب سراسری Appium
npm install -g appium

# نصب درایورها
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# راه‌اندازی سرور
appium
```

### پیکربندی سفارشی سرور {#custom-server-configuration}

```sh
# راه‌اندازی با میزبان و پورت سفارشی
appium --address 0.0.0.0 --port 4724

# راه‌اندازی با لاگ‌گیری
appium --log-level debug

# راه‌اندازی با مسیر پایه مشخص
appium --base-path /wd/hub
```

### بررسی نصب {#verify-installation}

```sh
# بررسی درایورهای نصب‌شده
appium driver list --installed

# بررسی نسخه Appium
appium --version

# آزمایش اتصال
curl http://localhost:4723/status
```

## عیب‌یابی پیکربندی {#troubleshooting-configuration}

### سرور MCP راه‌اندازی نمی‌شود {#mcp-server-not-starting}

1. بررسی کنید npm/npx نصب شده باشد: `npm --version`
2. اجرای دستی را امتحان کنید: `npx @wdio/mcp`
3. لاگ‌های harness خود را برای یافتن خطاها بررسی کنید

### مشکلات اتصال به Appium {#appium-connection-issues}

1. بررسی کنید Appium در حال اجرا باشد: `curl http://localhost:4723/status`
2. بررسی کنید `appiumConfig` در `start_session` با تنظیمات سرور Appium مطابقت داشته باشد
3. اطمینان حاصل کنید فایروال اجازه اتصال روی پورت Appium را می‌دهد

### نشست آغاز نمی‌شود {#session-wont-start}

1. **مرورگر:** اطمینان حاصل کنید مرورگر هدف نصب شده باشد
2. **iOS:** بررسی کنید Xcode و شبیه‌سازها در دسترس باشند
3. **Android:** `ANDROID_HOME` را بررسی کنید و مطمئن شوید امولاتور در حال اجراست
4. لاگ‌های سرور Appium را برای پیام‌های خطای دقیق بررسی کنید

### پایان مهلت زمانی نشست‌ها {#session-timeouts}

اگر نشست‌ها در حین اشکال‌زدایی با پایان مهلت زمانی مواجه می‌شوند:
1. هنگام آغاز نشست، `newCommandTimeout` را افزایش دهید
2. از `noReset: true` برای حفظ وضعیت بین نشست‌ها استفاده کنید
3. هنگام بستن، از `detach: true` برای در حال اجرا نگه داشتن برنامه استفاده کنید