---
id: tools
title: ابزارها
description: "مرجع ابزارهای سرور MCP در WebdriverIO برای نشست‌ها، پیمایش، snapshot صفحه، تعامل با عناصر، Electron، mock، اسکرین‌شات، ژست‌های لمسی و چرخهٔ عمر اپلیکیشن."
---

سرور MCP در WebdriverIO تعداد 42 ابزار را ارائه می‌دهد که بر اساس کاربردشان دسته‌بندی شده‌اند. اینکه کلاینت شما کدام‌یک را ببیند به نشست فعال و گروه‌هایی که فعال کرده‌اید بستگی دارد. پس پیش از آنکه فرض کنید ابزاری در فهرست هست، بخش [نمایش ابزارها](#tool-visibility) را بخوانید. در هر بخش، محدودیت‌های پلتفرم یا گروهِ ابزارهای آن بخش ذکر شده است.

همهٔ ابزارها به‌جز `start_session`، `attach_session`، `launch_chrome`، `list_apps`، `upload_app`، `query_docs` و `enable_tools` یک آرگومان اختیاری `session` هم می‌پذیرند. این آرگومان یک نشست زنده را مشخص می‌کند، یا با `name`ی که نشست با آن شروع شده یا با شناسهٔ نشست. اگر آن را حذف کنید، نشست پیش‌فرض استفاده می‌شود. وقتی `session` را ارسال کنید یا بیش از یک نشست زنده وجود داشته باشد، نتیجه با خطی مانند `[session: admin (1a2b3c4d)]` شروع می‌شود تا بدانید کدام نشست پاسخ داده است. ابزارهای بدون نشست `session` نمی‌پذیرند، چون یا خودشان نشست می‌سازند یا اصلاً از نشست استفاده نمی‌کنند.

## نمایش ابزارها {#tool-visibility}

تعریف همهٔ ابزارها همراه هر درخواست به مدل ارسال می‌شود. به همین دلیل سرور ابزارهایی را که هنوز کاربردی ندارند پنهان می‌کند. سه عامل تعیین می‌کنند چه چیزی فهرست شود.

**پلتفرم.** بعضی ابزارها فقط روی پلتفرم‌های خاصی کار می‌کنند. این ابزارها فقط وقتی فهرست می‌شوند که نشستی با پلتفرم متناظر فعال باشد. وقتی هیچ نشستی فعال نیست، مجموعهٔ browser اعمال می‌شود. ابزارهای محدود به پلتفرم عبارت‌اند از:

| پلتفرم        | ابزارها                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`، `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`، `trigger_electron_deeplink`، `get_accessibility_tree`، `get_elements`                                                                   |
| `ios`، `android` | `tap_element`، `swipe`، `drag_and_drop`، `switch_context`، `get_contexts`، `rotate_device`، `hide_keyboard`، `get_app_state`، `get_elements`                    |

سایر ابزارها روی همهٔ پلتفرم‌ها فهرست می‌شوند. `get_elements` در نشست‌های browser فهرست نمی‌شود؛ در آنجا به‌جای آن resource `wdio://session/current/elements` را بخوانید. فراخوانی ابزاری که برای نشست فعال کاربرد ندارد اجرا نمی‌شود و خطا برمی‌گرداند.

**گروه‌ها.** ابزارهایی که عامل‌ها به‌ندرت به آن‌ها نیاز دارند تا زمانی که گروهشان با `enable_tools` فعال نشود پنهان می‌مانند. ابزارهای یک گروه همچنان باید با پلتفرم فعلی سازگار باشند تا نمایش داده شوند.

| گروه         | ابزارها                                                  | کاربرد                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`، `get_mock_calls`، `manage_mock`                  | mock کردن درخواست‌های شبکه یا APIهای Electron                                           |
| `cookies`    | `get_cookies`، `set_cookie`، `delete_cookies`            | خواندن، تنظیم و حذف کوکی‌ها                                                             |
| `device`     | `emulate_device`، `set_geolocation`                      | شبیه‌سازی گوشی یا تبلت، جعل موقعیت مکانی                                                |
| `extensions` | `open_web_extension`                                     | نصب و باز کردن افزونهٔ مرورگر                                                           |
| `attach`     | `launch_chrome`، `attach_session`                        | اجرای Chrome با remote debugging، اتصال به یک نشست WebDriver یا Appium در حال اجرا      |
| `elements`   | `get_elements`                                           | فهرست خام عناصر همراه با محدوده‌ها                                                      |
| `cloud-apps` | `list_apps`، `upload_app`                                | آپلود و فهرست کردن اپلیکیشن‌های موبایل روی BrowserStack، Sauce Labs، TestMu، TestingBot و Digital.ai |

**همه‌چیز از ابتدا.** بعضی کلاینت‌ها اعلان‌های تغییر فهرست ابزارها را نادیده می‌گیرند. برای این کلاینت‌ها، `WDIO_MCP_TOOLS=all` را در محیط سرور تنظیم کنید. در این حالت همهٔ ابزارها از ابتدا فهرست می‌شوند و قواعد پلتفرم و گروه بالا دیگر چیزی را پنهان نمی‌کنند. در این حالت `enable_tools` اصلاً ثبت نمی‌شود، پس سرور به‌جای 42 ابزار، 41 ابزار ارائه می‌دهد. فراخوانی ابزاری که برای نشست فعال کاربرد ندارد همچنان خطا برمی‌گرداند.

### `enable_tools` {#enable_tools}

ابزارهای یک یا چند گروه را به فهرست اضافه می‌کند. گروه‌های فعال‌شده تا پایان عمر فرایند سرور فعال می‌مانند و ابزارها بلافاصله در کلاینت‌هایی که تغییرات فهرست ابزارها را رعایت می‌کنند ظاهر می‌شوند. فقط‌خواندنی و بدون نشست.

| پارامتر   | نوع                                                                                               | الزامی   | توضیحات                                                |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | آرایه‌ای از `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | گروه‌هایی که باید فعال شوند. حداقل یکی را ارسال کنید.  |

نتیجه نام ابزارهای اضافه‌شده را اعلام می‌کند. اگر هیچ‌یک از ابزارهای گروه‌های درخواستی برای نشست فعلی کاربرد نداشته باشد، نتیجه همین را اعلام می‌کند؛ مثلاً وقتی `elements` را در یک نشست browser فعال کنید.

```js
// mock و کوکی، برای یک نشست browser
enable_tools({ groups: ["mocks", "cookies"] })
```

## مدیریت نشست {#session-management}

### `start_session` {#start_session}

یک نشست مرورگر، اپلیکیشن Electron یا اپلیکیشن موبایل را شروع می‌کند. به‌طور پیش‌فرض ابتدا نشست فعال را می‌بندد. با `onExisting: "keep"` نشست جدید در کنار نشست‌های زندهٔ موجود اجرا می‌شود و می‌توانید با استفاده از `name` در آرگومان `session` آن را هدف بگیرید. مرورگرها به‌طور پیش‌فرض به‌صورت headless و با ابعاد 1280×800 اجرا می‌شوند. برای باز کردن فوری یک صفحه، `navigationUrl` را ارسال کنید.

| پارامتر                | نوع                                                                                                    | الزامی       | پیش‌فرض          | توضیحات                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | نام این نشست که باید در میان نشست‌های زنده یکتا باشد. از ابزارهای دیگر با `session: <name>` آن را هدف بگیرید                                              |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` نشست فعال را جایگزین می‌کند. `keep` نشست جدید را در کنار نشست‌های موجود اجرا می‌کند و آن را پیش‌فرض نمی‌کند                                         |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | پلتفرم نشست                                                                                                                                                  |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | ارائه‌دهندهٔ نشست. ارائه‌دهندگان ابری اطلاعات احراز هویت را از متغیرهای محیطی می‌خوانند. `external` به یک endpoint از نوع W3C WebDriver که با `webdriverConfig` تنظیم شده وصل می‌شود |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | فقط browser  | —                | مرورگری که باید اجرا شود                                                                                                                                     |
| `browserVersion`       | string                                                                                                 | —            | —                | نسخهٔ مرورگر در ارائه‌دهندگان ابری؛ نسخهٔ Electron در نشست‌های `electron`                                                                                   |
| `os`                   | string                                                                                                 | —            | —                | سیستم‌عامل (فقط ارائه‌دهندگان ابری). مقادیر بومی هر ارائه‌دهنده؛ [ارائه‌دهندگان ابری](./cloud-providers#operating-system-values) را ببینید                  |
| `osVersion`            | string                                                                                                 | —            | —                | نسخهٔ سیستم‌عامل (فقط ارائه‌دهندگان ابری). مقادیر بومی هر ارائه‌دهنده؛ [ارائه‌دهندگان ابری](./cloud-providers#operating-system-values) را ببینید             |
| `headless`             | boolean                                                                                                | —            | `true`           | اجرای مرورگر به‌صورت headless                                                                                                                                |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | عرض پنجرهٔ مرورگر (400–3840)                                                                                                                                  |
| `windowHeight`         | number                                                                                                 | —            | `800`            | ارتفاع پنجرهٔ مرورگر (400–2160)                                                                                                                               |
| `navigationUrl`        | string                                                                                                 | —            | —                | URLی که پس از شروع باز می‌شود                                                                                                                                |
| `electronRootDir`      | string                                                                                                 | شرطی         | —                | ریشهٔ پروژهٔ اپلیکیشن Electron که برای یافتن پیکربندی Electron Builder یا Forge استفاده می‌شود. نشست‌های Electron به این یا به `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` نیاز دارند |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | URI scheme بدون دونقطه، مانند `"myapp"`. پیش از اجرای `trigger_electron_deeplink` الزامی است. با حروف کوچک ذخیره می‌شود                                     |
| `deviceName`           | string                                                                                                 | فقط موبایل   | —                | نام دستگاه، emulator یا simulator                                                                                                                            |
| `deviceQuery`          | string                                                                                                 | —            | —                | کوئری دستگاه موبایل در Digital.ai                                                                                                                            |
| `platformVersion`      | string                                                                                                 | —            | —                | نسخهٔ سیستم‌عامل موبایل (مثلاً `"17.0"`، `"14"`)                                                                                                             |
| `appPath`              | string                                                                                                 | —            | —                | فایل محلی `.app`، `.apk` یا `.ipa` برای نصب                                                                                                                 |
| `app`                  | string                                                                                                 | —            | —                | URL اپلیکیشن ابری از `upload_app`: `bs://…` (BrowserStack)، `storage:filename=…` (Sauce Labs)، `lt://…` (TestMu)، `tb://…` (TestingBot) یا `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | درایور اتوماسیون (فقط موبایل)                                                                                                                                |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | اعطای خودکار مجوزهای اپلیکیشن (فقط موبایل)                                                                                                                  |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | پذیرش خودکار هشدارها (فقط موبایل)                                                                                                                            |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | رد خودکار هشدارها (فقط موبایل)                                                                                                                               |
| `appWaitActivity`      | string                                                                                                 | —            | —                | activity اندرویدی که هنگام اجرا منتظر آن می‌ماند                                                                                                             |
| `udid`                 | string                                                                                                 | —            | —                | UDID دستگاه واقعی iOS                                                                                                                                        |
| `noReset`              | boolean                                                                                                | —            | —                | حفظ داده‌های اپلیکیشن بین نشست‌ها                                                                                                                            |
| `fullReset`            | boolean                                                                                                | —            | —                | حذف اپلیکیشن قبل و بعد از نشست                                                                                                                               |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | مهلت زمانی فرمان Appium (ثانیه)                                                                                                                              |
| `attach`               | boolean                                                                                                | —            | `false`          | اتصال به یک Chrome در حال اجرا از طریق CDP با استفاده از `attachConfig`. ابتدا `launch_chrome` را اجرا کنید                                                 |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | اتصال CDP. کلیدهای غایب به این مقادیر پیش‌فرض برمی‌گردند                                                                   |
| `webdriverConfig`      | object                                                                                                 | فقط `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | endpoint از نوع W3C WebDriver برای `provider: "external"`. کلیدهای غایب به این مقادیر پیش‌فرض برمی‌گردند     |
| `appiumConfig`         | object                                                                                                 | —            | —                | سرور محلی Appium: `{ host, port, path, protocol }`                                                                                                           |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | ارائه‌دهندگان ابری. `true` یک تونل راه‌اندازی می‌کند و `"external"` از تونلی استفاده می‌کند که از قبل در حال اجراست                                         |
| `tunnelName`           | string                                                                                                 | —            | —                | نام شناسهٔ تونل                                                                                                                                              |
| `reporting`            | object                                                                                                 | —            | —                | برچسب‌های گزارش‌دهی ارائه‌دهندهٔ ابری: `{ project, build, session }`                                                                                        |
| `trace`                | boolean                                                                                                | —            | `false`          | ذخیرهٔ یک فایل zip از trace سازگار با Playwright در `.trace/` هنگام `close_session`                                                                          |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | ثبت لاگ performance در Chromium محلی. اگر `WDIO_MCP_NETWORK_LOGS` تنظیم شده باشد، مقدار پیش‌فرض از آن گرفته می‌شود                                          |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | منطقهٔ دیتاسنتر Sauce Labs                                                                                                                                   |
| `capabilities`         | object                                                                                                 | —            | —                | capabilityهای خام اضافی برای ادغام، مثلاً `"wdio:electronServiceOptions"`                                                                                    |

```js
// مرورگر Chrome محلی
start_session({ platform: "browser", browser: "chrome" })

// یک نشست browser نام‌دار که در کنار نشست فعال اجرا می‌شود
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// نشست browser با WebDriver BiDi، مورد نیاز برای mockها، emulate_device و open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// اپلیکیشن Electron، با یک deeplink scheme برای trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// simulator در iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// اندروید روی BrowserStack
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// iOS روی Sauce Labs
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// مرورگر روی TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// مرورگر روی TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// اندروید روی Digital.ai
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// ارائه‌دهندهٔ ابری همراه با تونل
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// اتصال به Chrome موجود (پس از launch_chrome؛ گروه attach باید فعال باشد)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

بدون ایجاد نشست جدید، با استفاده از شناسه به یک نشست راه دور WebDriver یا Appium موجود متصل می‌شود. نشست فعال را می‌بندد، مگر اینکه `onExisting: "keep"` را ارسال کنید. اگر فقط `name` داده شود و `sessionId` نباشد، نشستی را جست‌وجو می‌کند که از قبل با آن نام زنده است. دامنهٔ نام‌ها محدود به همین فرایند سرور است. نشستی که به‌صورت خارجی مدیریت می‌شود، هنگام بسته شدن به‌طور پیش‌فرض جدا (detach) می‌شود، نه خاتمه. بدون نشست است و تا `enable_tools({ groups: ["attach"] })` پنهان می‌ماند. امکان اتصال به نشست‌های Electron وجود ندارد.

| پارامتر         | نوع                                                                                            | الزامی   | پیش‌فرض   | توضیحات                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | شناسهٔ نشست راه دور WebDriver یا Appium موجود. الزامی است، مگر اینکه فقط یک نشست زنده را با `name` جست‌وجو کنید                             |
| `name`          | string                                                                                         | —        | —         | نامی که نشست با آن ثبت می‌شود، یا نام یک نشست زنده برای جست‌وجو وقتی `sessionId` حذف شده است                                                |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` نشست فعال را جایگزین می‌کند. `keep` نشست متصل‌شده را در کنار نشست‌های موجود اجرا می‌کند                                             |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | ارائه‌دهنده‌ای که میزبان نشست موجود است. برای یک endpoint سفارشی W3C WebDriver از `"external"` استفاده کنید                                 |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | همراه با `sessionId` | —    | پلتفرم نشست موجود                                                                                                                            |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | مرورگر برای ثبت محلی فرمان‌ها (فقط پلتفرم browser)                                                                                          |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | درایور اتوماسیون Appium برای ثبت محلی فرمان‌ها (فقط موبایل)                                                                                  |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | endpoint از نوع W3C WebDriver، همراه با `provider: "external"`                                          |
| `appiumConfig`  | object                                                                                         | —        | —         | اتصال به سرور Appium (فقط ارائه‌دهندهٔ local): `{ host, port, path, protocol }`                                                             |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | منطقهٔ Sauce Labs، همراه با `provider: "saucelabs"`                                                                                   |
| `trace`         | boolean                                                                                        | —        | `false`   | ضبط trace برای فرمان‌های بعدی که هنگام `close_session` در `.trace/` ذخیره می‌شود                                                             |
| `capabilities`  | object                                                                                         | —        | —         | capabilityهایی که برای ثبت محلی مجموعهٔ درست فرمان‌های مرورگر یا Appium استفاده می‌شوند. این‌ها به endpoint راه دور ارسال نمی‌شوند          |

```js
// اتصال به نشستی که از قبل روی یک سرور محلی Appium در حال اجراست
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// جست‌وجوی نشستی که از قبل با یک نام زنده است
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

نشست فعلی را می‌بندد یا از آن جدا می‌شود.

| پارامتر   | نوع     | الزامی   | پیش‌فرض | توضیحات                                                          |
| --------- | ------- | -------- | ------- | ---------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | قطع اتصال بدون خاتمهٔ نشست (وضعیت اپلیکیشن را در Appium حفظ می‌کند) |

نشست‌هایی که با `noReset: true` شروع شده‌اند به‌طور پیش‌فرض به‌صورت خودکار جدا می‌شوند.

---

### `launch_chrome` {#launch_chrome}

یک نمونه از Chrome را با remote debugging فعال آماده می‌کند تا `start_session({ attach: true })` بتواند به آن متصل شود. بدون نشست است و تا `enable_tools({ groups: ["attach"] })` پنهان می‌ماند. دو حالت دارد:

- `newInstance` (پیش‌فرض): Chrome را در کنار نمونهٔ موجود شما و با یک پوشهٔ پروفایل جداگانه باز می‌کند؛ نشست فعلی شما دست‌نخورده می‌ماند.
- `freshSession`: Chrome را با یک پروفایل خالی (بدون کوکی، بدون ورود به حساب‌ها) اجرا می‌کند. برای انتقال کوکی‌ها و ورودها از `copyProfileFiles: true` استفاده کنید.

| پارامتر            | نوع                               | الزامی   | پیش‌فرض         | توضیحات                                                          |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | پورت remote debugging                                            |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | حالت اجرا                                                        |
| `copyProfileFiles` | boolean                           | —        | `false`         | کپی پروفایل Default در Chrome (کوکی‌ها، ورودها) به نشست debug    |

پس از موفقیت این ابزار، `start_session({ platform: "browser", browser: "chrome", attach: true })` را فراخوانی کنید.

## پیمایش و زبانه‌ها {#navigation--tabs}

### `navigate` {#navigate}

یک URL را در زبانهٔ فعلی بارگذاری می‌کند و منتظر رویداد load صفحه می‌ماند. وضعیت صفحه (DOM، محیط اجرای JS) را بازنشانی می‌کند. **فقط مرورگر.**

| پارامتر   | نوع    | الزامی   | توضیحات              |
| --------- | ------ | -------- | -------------------- |
| `url`     | string | ✓        | URL مقصد             |

---

### `get_tabs` {#get_tabs}

همهٔ زبانه‌های مرورگر را همراه با handle، عنوان، URL و زبانهٔ فعال فهرست می‌کند. پیش از `switch_tab` برای یافتن handle مقصد از آن استفاده کنید. **فقط مرورگر.**

بدون پارامتر.

---

### `switch_tab` {#switch_tab}

یک زبانهٔ مرورگر را با window handle یا اندیس مبتنی بر صفر فعال می‌کند. همهٔ فراخوانی‌های بعدی ابزارها روی زبانهٔ تازه فعال‌شده انجام می‌شوند. **فقط مرورگر.**

| پارامتر   | نوع    | الزامی   | توضیحات                          |
| --------- | ------ | -------- | -------------------------------- |
| `handle`  | string | —        | window handle مقصد               |
| `index`   | number | —        | اندیس زبانه با شروع از صفر (≥ 0) |

یا `handle` را ارسال کنید یا `index` را. handleها را از `get_tabs` یا `wdio://session/current/tabs` به دست آورید.

---

### `switch_frame` {#switch_frame}

context فریم WebDriver را با یک selector از نوع CSS/XPath به داخل یک iframe می‌برد، یا اگر selector حذف شود به سطح بالا برمی‌گرداند. این تغییر پایدار است؛ همهٔ فراخوانی‌های بعدی `click_element`، `set_value` و `get_elements` تا زمانی که برگردید درون فریم انتخاب‌شده اجرا می‌شوند. تا 5 ثانیه منتظر iframe می‌ماند. **فقط مرورگر.**

| پارامتر    | نوع    | الزامی   | توضیحات                                                                                |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | selector از نوع CSS/XPath برای عنصر iframe. برای بازگشت به فریم سطح بالا آن را حذف کنید. |

```js
// رفتن به داخل یک iframe
switch_frame({ selector: "#my-iframe" })

// تعامل با عناصر داخل iframe
click_element({ selector: "button.submit" })

// بازگشت به سطح بالا
switch_frame()
```

## تعامل با عناصر {#element-interaction}

### `click_element` {#click_element}

روی یک عنصر کلیک می‌کند. در صفحات وب، نتیجه تغییرات را فهرست می‌کند: عناصر جدید همراه با refها یا صفحهٔ جدید. در اپلیکیشن‌ها این کار انجام نمی‌شود، پس برای دیدن صفحهٔ جدید یک snapshot بگیرید. چند گام پشت سر هم باید در یک فراخوانی `perform_actions` قرار بگیرند.

| پارامتر    | نوع    | الزامی   | پیش‌فرض | توضیحات                                                                                                |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | ref از `snapshot` (مثلاً `e12`)، یا یک selector از نوع CSS، XPath، `button=Exact text` یا `a*=Partial text` |

---

### `set_value` {#set_value}

متن یک input یا textarea را جایگزین می‌کند. در صفحات وب، نتیجه تغییرات را فهرست می‌کند. در اپلیکیشن‌ها این کار انجام نمی‌شود، پس برای دیدن صفحهٔ جدید یک snapshot بگیرید. برای پر کردن چند فیلد، یا پر کردن و سپس کلیک، از یک فراخوانی `perform_actions` استفاده کنید.

| پارامتر    | نوع    | الزامی   | پیش‌فرض | توضیحات                                                                                                |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | ref از `snapshot` (مثلاً `e12`)، یا یک selector از نوع CSS، XPath، `button=Exact text` یا `a*=Partial text` |
| `value`    | string | ✓        | —       | متنی که در عنصر وارد می‌شود                                                                            |

---

### `select_option` {#select_option}

یک گزینه از `<select>` را بر اساس متن آن انتخاب می‌کند. نتیجه تغییرات صفحه را فهرست می‌کند. **فقط مرورگر.**

| پارامتر    | نوع    | الزامی   | توضیحات                                                           |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | ref از `snapshot` (مثلاً `e12`)، یا یک selector برای `<select>`   |
| `value`    | string | ✓        | متن گزینه‌ای که باید انتخاب شود                                   |

---

### `press_key` {#press_key}

یک کلید یا ترکیب کلید را در عنصر دارای فوکوس فشار می‌دهد، مانند `Enter`، `Tab`، `Escape` یا `Control+a`. نتیجه تغییرات صفحه را فهرست می‌کند. **فقط مرورگر.**

| پارامتر   | نوع     | الزامی   | پیش‌فرض | توضیحات                                                          |
| --------- | ------- | -------- | ------- | ---------------------------------------------------------------- |
| `keys`    | string  | ✓        | —       | کلید یا ترکیب کلید                                               |
| `times`   | number  | —        | —       | تعداد دفعات فشردن، مثلاً برای حرکت دادن یک slider (1–100)        |

---

### `perform_actions` {#perform_actions}

چند عمل را در یک فراخوانی روی صفحه یا صفحهٔ اپلیکیشن اجرا می‌کند، مثلاً پر کردن یک فرم و سپس ارسال آن. در صفحات وب، تغییرات هر گام را برمی‌گرداند. همهٔ گام‌های یک توالی را در یک فراخوانی قرار دهید، به‌جای اینکه برای هر گام یک فراخوانی ابزار جداگانه بفرستید.

هر مدخل در `actions` یکی از این مقادیر `action` را مشخص می‌کند: `click`، `fill`، `select`، `check`، `uncheck` یا `press`. `value` برای `fill` متن، برای `select` گزینه و برای `press` کلیدهاست. `times` فقط برای `press` کاربرد دارد.

اجرا در این موارد متوقف می‌شود: در اولین شکست، وقتی یک گام صفحهٔ جدیدی بارگذاری کند، یا پیش از فشردن کلیدی که بعد از یک click، select، check یا uncheck تغییردهندهٔ صفحه آمده باشد. با refهای نتیجهٔ جدید ادامه دهید. گام‌هایی که نشست فعلی پشتیبانی نمی‌کند پیش از اجرای هر گامی رد می‌شوند.

| پارامتر             | نوع      | الزامی   | پیش‌فرض | توضیحات                                                                     |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | گام‌هایی که به ترتیب اجرا می‌شوند. حداقل یک گام                             |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | ref (مثلاً `e12`) یا selector. در `press` استفاده نمی‌شود                   |
| `actions[].value`   | string   | —        | —       | متن برای `fill`، گزینه برای `select`، کلیدها برای `press`                   |
| `actions[].times`   | number   | —        | —       | فقط `press`: تعداد تکرار (1–100)                                            |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

صفحه را به اندازهٔ تعداد مشخصی پیکسل اسکرول می‌کند. **فقط مرورگر.** برای موبایل از `swipe` استفاده کنید.

| پارامتر     | نوع              | الزامی   | پیش‌فرض | توضیحات              |
| ----------- | ---------------- | -------- | ------- | -------------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | جهت اسکرول           |
| `pixels`    | number           | —        | `500`   | تعداد پیکسل اسکرول   |

## تحلیل عناصر {#element-analysis}

### `snapshot` {#snapshot}

صفحه یا صفحهٔ اپلیکیشن را به‌صورت یک درخت دسترس‌پذیری همراه با refها برمی‌گرداند، مانند `button "Save" [ref=e3]`. این روش اصلی خواندن صفحه است: یک snapshot بگیرید، سپس refی مانند `e12` را به `click_element`، `set_value`، `select_option` یا `perform_actions` بدهید. refهای آخرین نتیجه تا زمان تغییر صفحه معتبر می‌مانند.

به‌طور پیش‌فرض snapshot فقط عناصر تعاملی را فهرست می‌کند و متن ساده را کنار می‌گذارد. برای شامل کردن متن، `full: true` را ارسال کنید. با ارسال `find` فقط بخش‌هایی از صفحه که شامل آن متن هستند همراه با refهایشان برگردانده می‌شوند. با ارسال `viewport: true` snapshot به آنچه روی صفحه دیده می‌شود محدود می‌شود. `find` را نمی‌توان با `viewport` ترکیب کرد. طول snapshotها حداکثر 12,000 کاراکتر است، پس برای محدود کردن یک صفحهٔ بزرگ از `find` یا `scope` استفاده کنید.

| پارامتر    | نوع     | الزامی   | پیش‌فرض | توضیحات                                                                        |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | متن مورد جست‌وجو. فقط بخش‌های منطبق صفحه را همراه با refها برمی‌گرداند         |
| `full`     | boolean | —        | `false` | شامل کردن متن، نه فقط عناصر تعاملی                                             |
| `scope`    | string  | —        | —       | فقط بخش زیر این ref یا selector                                                |
| `viewport` | boolean | —        | `false` | فقط آنچه روی صفحه دیده می‌شود (نه همراه با `find`)                             |

```js
// صفحه را بخوانید، سپس روی یک ref از نتیجه عمل کنید
snapshot()
click_element({ selector: "e12" })

// بخشی از صفحه را که به یک عبارت اشاره می‌کند پیدا کنید
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

عناصر قابل تعامل صفحهٔ فعلی را همراه با selectorهای آمادهٔ استفاده برمی‌گرداند. برای آگاهی کلی از محیط، resource `wdio://session/current/elements` را ترجیح دهید؛ وقتی به فیلتر یا صفحه‌بندی نیاز دارید از این ابزار استفاده کنید.

**پلتفرم:** فقط در نشست‌های `ios`، `android` و `electron` فهرست می‌شود. در نشست‌های browser فهرست نمی‌شود. **گروه:** `elements`، پس ابتدا آن را با `enable_tools({ groups: ["elements"] })` فعال کنید.

| پارامتر             | نوع     | الزامی   | پیش‌فرض | توضیحات                                          |
| ------------------- | ------- | -------- | ------- | ------------------------------------------------ |
| `inViewportOnly`    | boolean | —        | `false` | فقط عناصر قابل مشاهده در viewport را برمی‌گرداند |
| `includeContainers` | boolean | —        | `false` | شامل کردن عناصر نگه‌دارنده (divها، sectionها)    |
| `includeBounds`     | boolean | —        | `false` | شامل کردن مختصات کادر محدوده                     |
| `limit`             | number  | —        | `0`     | حداکثر تعداد عناصر بازگشتی (0 = نامحدود)         |
| `offset`            | number  | —        | `0`     | تعداد عناصری که رد می‌شوند (صفحه‌بندی)           |

---

### `get_accessibility_tree` {#get_accessibility_tree}

درخت دسترس‌پذیری را همراه با نقش‌ها، نام‌ها و selectorها برمی‌گرداند. از فیلتر و صفحه‌بندی پشتیبانی می‌کند. **در نشست‌های Electron فهرست می‌شود:** محدودیت پلتفرم در [نمایش ابزارها](#tool-visibility) آن را فقط در نشست‌های `electron` فهرست می‌کند. این ابزار در هر context وب کار می‌کند، پس با `WDIO_MCP_TOOLS=all` در نشست‌های browser هم اجرا می‌شود؛ اما iOS و Android بومی را رد می‌کند.

| پارامتر   | نوع      | الزامی   | پیش‌فرض | توضیحات                                                    |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | حداکثر تعداد گره‌های بازگشتی (0 = نامحدود)                 |
| `offset`  | number   | —        | `0`     | تعداد گره‌هایی که رد می‌شوند (صفحه‌بندی)                   |
| `roles`   | string[] | —        | —       | فیلتر بر اساس نقش‌های ARIA، مثلاً `["button", "link", "heading"]` |

## اسکرین‌شات‌ها {#screenshots}

### `get_screenshot` {#get_screenshot}

از صفحهٔ فعلی یا صفحه‌نمایش اسکرین‌شات می‌گیرد. یک تصویر کدگذاری‌شده با base64 برمی‌گرداند که به‌طور خودکار تغییر اندازه داده و فشرده می‌شود تا در محدودهٔ context مدل بماند (حداکثر 1 MB، حداکثر 2000px).

بدون پارامتر. برای کشف عناصر، `wdio://session/current/elements` را به اسکرین‌شات ترجیح دهید؛ سریع‌تر است و توکن بسیار کمتری مصرف می‌کند. از اسکرین‌شات برای تأیید بصری یا اشکال‌زدایی چیدمان استفاده کنید.

## مدیریت کوکی‌ها {#cookie-management}

ابزارهای کوکی تا `enable_tools({ groups: ["cookies"] })` پنهان هستند.

### `get_cookies` {#get_cookies}

همهٔ کوکی‌های نشست فعلی یا یک کوکی خاص را بر اساس نام برمی‌گرداند. **فقط مرورگر.**

| پارامتر   | نوع    | الزامی   | توضیحات                                          |
| --------- | ------ | -------- | ------------------------------------------------ |
| `name`    | string | —        | نام کوکی. برای بازگرداندن همهٔ کوکی‌ها حذف کنید. |

---

### `set_cookie` {#set_cookie}

یک کوکی مرورگر تنظیم می‌کند. مرورگر باید از قبل روی دامنهٔ مقصد باشد؛ کوکی را نمی‌توان میان‌دامنه‌ای تنظیم کرد. برای تزریق توکن‌های نشست یا feature flagها بدون گذر از فرایند ورود استفاده کنید. **فقط مرورگر.**

| پارامتر    | نوع                           | الزامی   | توضیحات                                    |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | نام کوکی                                   |
| `value`    | string                        | ✓        | مقدار کوکی                                 |
| `domain`   | string                        | —        | دامنهٔ کوکی (پیش‌فرض: دامنهٔ فعلی)         |
| `path`     | string                        | —        | مسیر کوکی (پیش‌فرض: `/`)                   |
| `expiry`   | number                        | —        | زمان انقضا به‌صورت Unix timestamp (ثانیه)  |
| `httpOnly` | boolean                       | —        | پرچم HttpOnly                              |
| `secure`   | boolean                       | —        | پرچم Secure                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | ویژگی SameSite                             |

---

### `delete_cookies` {#delete_cookies}

همهٔ کوکی‌ها یا یک کوکی خاص را بر اساس نام حذف می‌کند. **فقط مرورگر.**

| پارامتر   | نوع    | الزامی   | توضیحات                                              |
| --------- | ------ | -------- | ---------------------------------------------------- |
| `name`    | string | —        | نام کوکی برای حذف. برای حذف همهٔ کوکی‌ها آن را حذف کنید. |

## ژست‌های لمسی (موبایل) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

`element.tap()` را روی یک عنصر منطبق فراخوانی می‌کند یا روی مختصات مطلق صفحه ضربه می‌زند. در iOS وقتی `click_element` نادیده گرفته می‌شود از آن استفاده کنید؛ tap ژست بومی‌ای است که iOS به آن پاسخ می‌دهد. **فقط موبایل.**

| پارامتر    | نوع    | الزامی   | توضیحات                                          |
| ---------- | ------ | -------- | ------------------------------------------------ |
| `selector` | string | —        | selector عنصر                                    |
| `x`        | number | —        | مختصات X برای ضربه روی صفحه (اگر selector نباشد) |
| `y`        | number | —        | مختصات Y برای ضربه روی صفحه (اگر selector نباشد) |

یا `selector` را ارسال کنید یا مختصات `x`/`y` را.

---

### `swipe` {#swipe}

یک ژست swipe تمام‌صفحه انجام می‌دهد. جهت، همان جهت حرکت محتواست (مثلاً `"up"` یک فهرست را رو به بالا اسکرول می‌کند). برای اسکرول فراتر از محدودهٔ قابل مشاهده استفاده کنید. برای جابه‌جایی یک عنصر خاص، از `drag_and_drop` استفاده کنید. **فقط موبایل.** برای مرورگرها از `scroll` استفاده کنید.

| پارامتر     | نوع                                   | الزامی   | پیش‌فرض        | توضیحات                               |
| ----------- | ------------------------------------- | -------- | -------------- | ------------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | جهت swipe                             |
| `duration`  | number                                | —        | `500`          | مدت swipe (میلی‌ثانیه، 100–5000)      |
| `percent`   | number                                | —        | `0.5` / `0.95` | کسری از صفحه که swipe می‌شود (0–1)    |

---

### `drag_and_drop` {#drag_and_drop}

یک عنصر را به عنصری دیگر یا به مختصاتی مشخص می‌کشد. **فقط موبایل.**

| پارامتر          | نوع    | الزامی   | پیش‌فرض | توضیحات                                    |
| ---------------- | ------ | -------- | ------- | ------------------------------------------ |
| `sourceSelector` | string | ✓        | —       | عنصر مبدأ برای کشیدن                       |
| `targetSelector` | string | —        | —       | عنصر مقصد برای رها کردن روی آن             |
| `x`              | number | —        | —       | جابه‌جایی X مقصد (اگر targetSelector نباشد) |
| `y`              | number | —        | —       | جابه‌جایی Y مقصد (اگر targetSelector نباشد) |
| `duration`       | number | —        | —       | مدت کشیدن (میلی‌ثانیه، 100–5000)           |

## تغییر context (موبایل) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

contextهای اتوماسیون موجود و context فعال فعلی را برمی‌گرداند. پیش از `switch_context` برای یافتن مقصدهای `NATIVE_APP` و `WEBVIEW_*` از آن استفاده کنید. **فقط موبایل.**

بدون پارامتر.

---

### `switch_context` {#switch_context}

در یک اپلیکیشن موبایل هیبریدی، بین contextهای اتوماسیون native و webview جابه‌جا می‌شود. پیش از استفاده از selectorهای CSS/XPath درون یک webview تعبیه‌شده الزامی است. **فقط موبایل.**

| پارامتر   | نوع    | الزامی   | توضیحات                                                          |
| --------- | ------ | -------- | ---------------------------------------------------------------- |
| `context` | string | ✓        | نام context، مثلاً `"NATIVE_APP"`، `"WEBVIEW_com.example.app"`   |

نام contextهای موجود را از `get_contexts` یا `wdio://session/current/contexts` به دست آورید.

```js
// 1. بررسی کنید چه چیزهایی در دسترس است
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. برای CSS/XPath به webview بروید
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. با استفاده از selectorهای CSS با عناصر webview تعامل کنید
click_element({ selector: "#login-button" })

// 4. برای رابط کاربری بومی به native برگردید
switch_context({ context: "NATIVE_APP" })
```

## کنترل دستگاه (موبایل) {#device-control-mobile}

### `rotate_device` {#rotate_device}

دستگاه را به حالت عمودی یا افقی می‌چرخاند و منتظر تکمیل چرخش توسط سیستم‌عامل می‌ماند. برای آزمودن چیدمان‌های وابسته به جهت صفحه استفاده کنید. **فقط موبایل.**

| پارامتر       | نوع                         | الزامی   | توضیحات        |
| ------------- | --------------------------- | -------- | -------------- |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | جهت مقصد       |

---

### `hide_keyboard` {#hide_keyboard}

صفحه‌کلید نرم‌افزاری را می‌بندد. پس از ورود متن، وقتی صفحه‌کلید عناصری را که در ادامه لازم دارید می‌پوشاند، آن را فراخوانی کنید. اگر صفحه‌کلید از قبل پنهان باشد کاری انجام نمی‌دهد. **فقط موبایل.**

بدون پارامتر.

---

### `set_geolocation` {#set_geolocation}

مختصات GPS دستگاه را برای نشست بازنویسی می‌کند. روی `navigator.geolocation` در وب و سرویس‌های موقعیت مکانی در موبایل اثر می‌گذارد. مجوزهای موقعیت مکانی باید از قبل به اپلیکیشن داده شده باشند. تا `enable_tools({ groups: ["device"] })` پنهان است.

| پارامتر     | نوع    | الزامی   | توضیحات                     |
| ----------- | ------ | -------- | --------------------------- |
| `latitude`  | number | ✓        | عرض جغرافیایی (−90 تا 90)   |
| `longitude` | number | ✓        | طول جغرافیایی (−180 تا 180) |
| `altitude`  | number | —        | ارتفاع بر حسب متر           |

## چرخهٔ عمر اپلیکیشن (موبایل) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

وضعیت فعلی چرخهٔ عمر یک اپلیکیشن موبایل را برمی‌گرداند. **فقط موبایل.**

| پارامتر    | نوع    | الزامی   | توضیحات                                                             |
| ---------- | ------ | -------- | ------------------------------------------------------------------- |
| `bundleId` | string | ✓        | bundle ID در iOS یا نام package در Android، مثلاً `"com.example.app"` |

یکی از این مقادیر را برمی‌گرداند: `not installed`، `not running`، `background (suspended)`، `background`، `foreground`.

## ابزارهای کمکی مرورگر {#browser-utilities}

### `emulate_device` {#emulate_device}

یک دستگاه موبایل یا تبلت را در نشست مرورگر فعلی شبیه‌سازی می‌کند (viewport، DPR، user-agent و رویدادهای لمسی را تنظیم می‌کند). به یک نشست با BiDi فعال نیاز دارد: `start_session({ capabilities: { webSocketUrl: true } })`. **فقط مرورگر.** تا `enable_tools({ groups: ["device"] })` پنهان است.

| پارامتر   | نوع    | الزامی   | توضیحات                                                                                                                 |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | نام preset دستگاه (مثلاً `"iPhone 15"`، `"Pixel 7"`). برای فهرست کردن presetها حذف کنید. برای بازگرداندن پیش‌فرض‌های دسکتاپ، `"reset"` را ارسال کنید. |

---

### `execute_script` {#execute_script}

JavaScript را در مرورگر، یا فرمان‌های موبایل را از طریق Appium اجرا می‌کند.

| پارامتر   | نوع    | الزامی   | توضیحات                                                          |
| --------- | ------ | -------- | ---------------------------------------------------------------- |
| `script`  | string | ✓        | کد JS (مرورگر) یا فرمان Appium مانند `"mobile: pressKey"`        |
| `args`    | any[]  | —        | آرگومان‌هایی که به اسکریپت یا فرمان داده می‌شوند                 |

**مرورگر:** برای دریافت مقادیر از `return` استفاده کنید.

```javascript
// دریافت عنوان صفحه
execute_script({ script: "return document.title" })

// اسکرول کردن عنصر به محدودهٔ دید
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**موبایل (Appium):** از نحو `mobile: <command>` استفاده می‌کند.

```javascript
// فشردن کلید back در Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// فعال کردن اپلیکیشن (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

یک افزونهٔ وب را از طریق WebDriver BiDi نصب می‌کند و یکی از صفحات آن را باز می‌کند تا ابزارهای دیگر بتوانند رابط کاربری آن را بررسی و کنترل کنند. **فقط مرورگر.** به یک نشست با BiDi فعال نیاز دارد: `start_session({ capabilities: { webSocketUrl: true } })`. تا `enable_tools({ groups: ["extensions"] })` پنهان است.

برای نشست‌های ابری یا راه دور که درایور مرورگر نمی‌تواند فایل‌سیستم سرور MCP را بخواند، از شکل `base64` استفاده کنید.

| پارامتر                 | نوع                                                   | الزامی   | توضیحات                                                                                      |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | یکی از `{ type: "path", path }` (پوشهٔ بازشده)، `{ type: "archivePath", path }` (آرشیو بسته‌بندی‌شده) یا `{ type: "base64", value }` (آرشیو کدگذاری‌شده با base64). مسیرها مربوط به سمت راه دور هستند |
| `path`                  | string                                                | ✓        | صفحه‌ای درون افزونه، مانند `options.html` یا `popup.html`. اسلش‌های ابتدایی نادیده گرفته می‌شوند |

```js
// نصب یک افزونهٔ بازشده و باز کردن صفحهٔ تنظیمات آن
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

ابزارهای Electron فقط در نشست‌های Electron اجرا می‌شوند که با `start_session({ platform: "electron" })` شروع شده‌اند. این ابزارها فقط زمانی فهرست می‌شوند که چنین نشستی فعال باشد.

### `execute_electron_script` {#execute_electron_script}

JavaScript را در main process در Electron و با دسترسی به APIهای Electron اجرا می‌کند. این اجرای کد با دسترسی ممتاز است، پس فقط با اسکریپت‌های مورد اعتماد از آن استفاده کنید. **فقط Electron.**

| پارامتر   | نوع    | الزامی   | توضیحات                                                                                                      |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | بدنهٔ JavaScript. `electron` دسترسی به APIهای Electron، `args` مقادیر ارسالی را می‌دهد و `return` یک نتیجه برمی‌گرداند |
| `args`    | any[]  | —        | مقادیری که به‌صورت `args[0]`، `args[1]` و غیره در اختیار اسکریپت قرار می‌گیرند                               |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

یک deeplink را از طریق اپلیکیشن Electron در حال اجرا فعال می‌کند. نشست باید با `electronDeeplinkScheme` شروع شده باشد و scheme مربوط به URL باید با آن مطابقت داشته باشد. برای deeplink در Windows و Linux به باینری‌های بسته‌بندی‌شده نیاز است. **فقط Electron.**

| پارامتر   | نوع    | الزامی   | توضیحات                                                                            |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI مربوط به deeplink، مانند `myapp://route/settings`. باید یک URL معتبر با scheme نشست باشد |

## Mock کردن {#mocking}

دامنهٔ mockها محدود به نشستی است که آن‌ها را ساخته است. سه ابزار mock تا `enable_tools({ groups: ["mocks"] })` پنهان هستند. یک mock یا مرورگر را هدف می‌گیرد یا یک API در Electron را، که با `mockType` انتخاب می‌شود. مقدار پیش‌فرض `mockType` در نشست‌های WebDriver برابر `browser` است و در نشست‌های Electron الزامی است. نشست‌های Appium از mock پشتیبانی نمی‌کنند.

| پارامتر      | نوع                     | الزامی                    | توضیحات                                                                           |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | نشست‌های Electron         | نوع mockی که ساخته یا خوانده می‌شود. در نشست‌های WebDriver پیش‌فرض `browser` است   |
| `apiName`    | string                  | mockهای `electron`        | ماژول API در Electron، مانند `dialog`، `app` یا `clipboard`                       |
| `funcName`   | string                  | mockهای `electron`        | تابع API، مانند `showOpenDialog` یا `getName`                                     |
| `url`        | string                  | mockهای `browser`         | الگوی glob برای URLهایی که رهگیری می‌شوند، مانند `**/api/todos`                   |
| `method`     | string                  | —                         | فقط mockهای مرورگر: فیلتر متد درخواست، مانند `get`                                |

### `mock` {#mock}

یک mock با دامنهٔ نشست پیکربندی می‌کند. mockهای مرورگر درخواست‌های شبکه‌ای را که با `url` منطبق‌اند رهگیری می‌کنند. این mockها به یک نشست با BiDi فعال نیاز دارند که با `capabilities: { webSocketUrl: true }` شروع شده باشد. mockهای Electron یک تابع API در Electron را در main process جایگزین می‌کنند و به یک نشست Electron نیاز دارند.

برای مشاهده، `behavior` را حذف کنید. در این حالت mock درخواست‌های منطبق را بدون تغییر ثبت می‌کند و شما آن‌ها را با `get_mock_calls` می‌خوانید. اگر `mock` را دوباره بدون behavior فراخوانی کنید، mock موجود رفتار پیکربندی‌شدهٔ خود را حفظ می‌کند؛ پس برای بازگرداندن آن به حالت فقط‌مشاهده از `manage_mock` با `action: "reset"` استفاده کنید.

| پارامتر      | نوع                                                                                                               | الزامی   | پیش‌فرض                                              | توضیحات                                                                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron)، یا `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (مرورگر) | — | Electron: `mockReturnValue`. مرورگر: هیچ (مشاهده) | کاری که mock انجام می‌دهد. رفتارهای `Once` فقط روی فراخوانی منطبق بعدی اعمال می‌شوند          |
| `value`      | هر مقدار JSON                                                                                                     | —        | —                                                    | Electron: مقداری که برگردانده، resolve یا reject می‌شود. مرورگر `respond`: بدنهٔ پاسخ، الزامی (`""` برای بدنهٔ خالی). مرورگر `redirect`: URL مقصد، الزامی. برای `abort` و مشاهده حذف کنید |
| `statusCode` | number                                                                                                            | —        | —                                                    | فقط رفتارهای `respond` مرورگر: کد وضعیت پاسخ                                                                                                           |
| `headers`    | object با مقادیر string                                                                                           | —        | —                                                    | فقط رفتارهای `respond` مرورگر: بازنویسی هدرهای پاسخ                                                                                                    |

فراخوانی‌های مکرر تاریخچهٔ فراخوانی‌ها را حفظ می‌کنند. مقادیر `Once` در صف، با فراخوانی‌های `Once` بعدی باقی می‌مانند، اما یک رفتار پایدار بعدی (رفتاری غیر از `Once` مانند `respond`، `abort`، `redirect` یا `mockResolvedValue`) صف را جایگزین می‌کند.

```js
// مشاهدهٔ همهٔ درخواست‌ها به API بدون تغییر آن‌ها
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// پاسخ دادن به درخواست‌های GET به API با یک فهرست خالی
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// فراخوانی بعدی dialog.showOpenDialog را در یک نشست Electron به‌صورت لغوشده resolve کنید
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

آرگومان‌های همهٔ فراخوانی‌های ثبت‌شده برای یک mock را با همان فیلدهای هدف `mock` می‌خواند. `{ "calls": [...], "callCount": n }` را به‌صورت JSON برمی‌گرداند. اگر هنوز mockی برای آن هدف وجود نداشته باشد، با شکست مواجه می‌شود. **فقط‌خواندنی.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

یک mock موجود را با همان فیلدهای هدف `mock` مدیریت می‌کند. `action` تعیین می‌کند پاک‌سازی تا چه حد پیش برود:

| `action`  | اثر                                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | تاریخچهٔ فراخوانی‌ها را حذف می‌کند. رفتار پیکربندی‌شده سر جای خود می‌ماند                                  |
| `reset`   | تاریخچهٔ فراخوانی‌ها، رفتار پیکربندی‌شده و هر مقدار `Once` در صف را حذف می‌کند. mock به مشاهده ادامه می‌دهد |
| `restore` | رفتار اصلی را بازمی‌گرداند و mock را آزاد می‌کند. یک فراخوانی بعدی `mock` آن را دوباره می‌سازد            |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## ارائه‌دهندگان ابری {#cloud-providers}

### `list_apps` {#list_apps}

اپلیکیشن‌های آپلودشده روی یک ارائه‌دهندهٔ ابری (BrowserStack App Automate، Sauce Labs App Storage، TestMu، TestingBot Storage یا Digital.ai Applications) را فهرست می‌کند. اطلاعات احراز هویت مخصوص هر ارائه‌دهنده را از متغیرهای محیطی می‌خواند. بدون نشست است و تا `enable_tools({ groups: ["cloud-apps"] })` پنهان می‌ماند.

| پارامتر            | نوع                                                                                        | الزامی   | پیش‌فرض          | توضیحات                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | ارائه‌دهندهٔ ابری                                                           |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | ترتیب مرتب‌سازی                                                             |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (فقط BrowserStack) فهرست اپلیکیشن‌های آپلودشده توسط همهٔ کاربران سازمان     |
| `limit`            | number                                                                                     | —        | `20`             | حداکثر تعداد نتایج. وقتی `organizationWide` برابر `true` باشد اعمال می‌شود   |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | منطقهٔ Sauce Labs                                                           |

```js
// فهرست اپلیکیشن‌ها روی هر ارائه‌دهنده
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

یک فایل محلی `.apk` یا `.ipa` را روی یک ارائه‌دهندهٔ ابری (BrowserStack، Sauce Labs، TestMu، TestingBot یا Digital.ai) آپلود می‌کند. URL اپلیکیشن را برای استفاده در `start_session` برمی‌گرداند. بدون نشست است و تا `enable_tools({ groups: ["cloud-apps"] })` پنهان می‌ماند.

| پارامتر    | نوع                                                                                        | الزامی   | پیش‌فرض          | توضیحات                                              |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ---------------------------------------------------- |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | ارائه‌دهندهٔ ابری                                    |
| `path`     | string                                                                                     | ✓        | —                | مسیر مطلق فایل `.apk` یا `.ipa`                      |
| `customId` | string                                                                                     | —        | —                | شناسهٔ سفارشی اختیاری برای ارجاع بعدی به اپلیکیشن    |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | منطقهٔ Sauce Labs                                    |

```js
// آپلود روی هر ارائه‌دهنده
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## مستندات {#documentation}

### `query_docs` {#query_docs}

مستندات رسمی WebdriverIO را جست‌وجو می‌کند و مرتبط‌ترین بخش‌ها را برمی‌گرداند، هر کدام همراه با عنوان صفحه، مسیر بخش‌ها، `path` و امتیاز. مجموعهٔ مستندات در اولین استفاده دریافت و به‌صورت محلی cache می‌شود. بدون نشست و فقط‌خواندنی است و روی همهٔ پلتفرم‌ها فهرست می‌شود. نتایج در قالب TOON برگردانده می‌شوند.

با 2 تا 3 کلیدواژهٔ متمایز جست‌وجو کنید، نه یک جمله. `appium setup`، `devtools trace.zip` و `allure reporter` هر کدام صفحهٔ درست را در رتبهٔ اول برمی‌گردانند، در حالی که یک پرسش کامل رتبه‌بندی را ضعیف می‌کند. یک واژه ممکن است با صفحه‌ای نامرتبط هم تداخل داشته باشد: `wire` با Wire Protocol منطبق می‌شود، پس اگر کوئری به نتیجه نرسید، با عنوان دقیق صفحه دوباره امتحان کنید. برای مرور به‌جای جست‌وجو، resource `wdio://docs/index` را برای دیدن عنوان و slug همهٔ صفحات بخوانید، سپس `wdio://docs/page/{slug}` را برای دیدن کامل یک صفحه.

به `path` هر صفحه‌ای که به آن تکیه می‌کنید ارجاع دهید.

| پارامتر    | نوع     | الزامی   | پیش‌فرض | توضیحات                                                                            |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2 تا 3 کلیدواژهٔ متمایز: نام یک API، کلید پیکربندی، عنوان صفحه یا یک قابلیت        |
| `limit`    | number  | —        | `5`     | تعداد نتایج (1–20)                                                                 |
| `fullPage` | boolean | —        | `false` | بازگرداندن کامل صفحات منطبق به‌جای بخش‌های منتخب                                  |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```