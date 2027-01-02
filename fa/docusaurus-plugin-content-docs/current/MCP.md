---
id: mcp
title: MCP (پروتکل زمینه مدل)
description: "به دستیارهای هوش مصنوعی امکان دهید تا از طریق سرور WebdriverIO MCP مرورگرها و اپلیکیشن‌های موبایل را خودکارسازی کنند؛ شامل نصب، استفاده با Claude و ابزارهای موجود."
---

## چه کارهایی می‌تواند انجام دهد؟ {#what-can-it-do}

WebdriverIO MCP یک **سرور Model Context Protocol (MCP)** است که به دستیارهای هوش مصنوعی امکان می‌دهد مرورگرهای وب و اپلیکیشن‌های موبایل را خودکارسازی کرده و با آن‌ها تعامل داشته باشند.

### چرا WebdriverIO MCP؟ {#why-webdriverio-mcp}

-   **موبایل‌محور**: برخلاف سرورهای MCP که فقط از مرورگر پشتیبانی می‌کنند، WebdriverIO MCP از خودکارسازی اپلیکیشن‌های بومی iOS و Android از طریق Appium پشتیبانی می‌کند
-   **انتخابگرهای چندسکویی**: تشخیص هوشمند عناصر به‌طور خودکار چندین استراتژی مکان‌یابی (accessibility ID، XPath، UiAutomator، iOS predicates) تولید می‌کند
-   **اکوسیستم WebdriverIO**: بر پایه فریم‌ورک آزموده‌شده WebdriverIO با اکوسیستم غنی از سرویس‌ها و گزارشگرها ساخته شده است

این سرور یک رابط یکپارچه برای موارد زیر فراهم می‌کند:

-   🖥️ **مرورگرهای دسکتاپ** (Chrome، Firefox، Edge، Safari، در حالت headed یا headless)
-   **اپلیکیشن‌های Electron** (خودکارسازی renderer، اسکریپت‌های main-process و deeplinkها)
-   📱 **اپلیکیشن‌های بومی موبایل** (شبیه‌سازهای iOS / امولاتورهای Android / دستگاه‌های واقعی از طریق Appium)
-   📳 **اپلیکیشن‌های ترکیبی موبایل** (جابه‌جایی بین زمینه‌های Native و WebView از طریق Appium)
-   ☁️ **دستگاه‌های ابری** (ابرهای دستگاه و مرورگر واقعی BrowserStack، Sauce Labs، TestMu، TestingBot و Digital.ai)

از طریق پکیج [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

این امر به دستیارهای هوش مصنوعی اجازه می‌دهد:

-   **مرورگرها را راه‌اندازی و کنترل کنند** با ابعاد قابل پیکربندی، حالت headless و ناوبری اولیه اختیاری
-   **در وب‌سایت‌ها پیمایش کنند** و با عناصر تعامل داشته باشند (کلیک، تایپ، اسکرول)
-   **محتوای صفحه را تحلیل کنند** از طریق درخت دسترسی‌پذیری و تشخیص عناصر قابل مشاهده با پشتیبانی از صفحه‌بندی
-   **اسکرین‌شات بگیرند** که به‌طور خودکار بهینه می‌شوند (تغییر اندازه، فشرده‌سازی تا حداکثر 1MB)
-   **کوکی‌ها را مدیریت کنند** برای مدیریت نشست
-   **دستگاه‌های موبایل را کنترل کنند** شامل ژست‌ها (ضربه، کشیدن، کشیدن و رها کردن)
-   **زمینه‌ها را جابه‌جا کنند** در اپلیکیشن‌های ترکیبی بین native و webview
-   **اسکریپت اجرا کنند** - JavaScript در مرورگرها، دستورات موبایل Appium روی دستگاه‌ها
-   **ویژگی‌های دستگاه را مدیریت کنند** مانند چرخش، صفحه‌کلید، موقعیت جغرافیایی
-   و موارد بسیار دیگر؛ گزینه‌های [ابزارها](./mcp/tools) و [پیکربندی](./mcp/configuration) را ببینید

:::info

نکته برای اپلیکیشن‌های موبایل
خودکارسازی موبایل به یک سرور Appium در حال اجرا با درایورهای مناسب نصب‌شده نیاز دارد. برای دستورالعمل‌های راه‌اندازی، [پیش‌نیازها](#prerequisites) را ببینید.

:::

## نصب {#installation}

ساده‌ترین روش استفاده از `@wdio/mcp` از طریق npx و بدون هیچ نصب محلی است:

```sh
npx @wdio/mcp
```

یا آن را به‌صورت سراسری نصب کنید:

```sh
npm install -g @wdio/mcp
```

## استفاده با Claude {#usage-with-claude}

برای استفاده از WebdriverIO MCP با Claude، فایل پیکربندی را ویرایش کنید:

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

پس از افزودن پیکربندی، محیط خود را مجدداً راه‌اندازی کنید. ابزارهای WebdriverIO MCP برای وظایف خودکارسازی مرورگر و موبایل در دسترس خواهند بود.

### استفاده با Claude Code {#usage-with-claude-code}

Claude Code به‌طور خودکار سرورهای MCP را تشخیص می‌دهد. می‌توانید آن را در `.claude/settings.json` یا `.mcp.json` پروژه خود پیکربندی کنید.

یا با اجرای دستور زیر آن را به‌صورت سراسری به .claude.json اضافه کنید:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
با اجرای دستور `/mcp` درون claude code آن را اعتبارسنجی کنید.

## نمونه‌های شروع سریع {#quick-start-examples}

### خودکارسازی مرورگر {#browser-automation}

از Claude بخواهید وظایف مرورگر را خودکارسازی کند:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### خودکارسازی اپلیکیشن موبایل {#mobile-app-automation}

از Claude بخواهید اپلیکیشن‌های موبایل را خودکارسازی کند:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## قابلیت‌ها {#capabilities}

### خودکارسازی مرورگر {#browser-automation-1}

| ویژگی | توضیحات |
|---------|-------------|
| **مدیریت نشست** | راه‌اندازی Chrome، Firefox، Edge یا Safari در حالت headed/headless با ابعاد سفارشی؛ اتصال به یک نمونه موجود Chrome از طریق CDP |
| **ناوبری** | رفتن به URLها؛ مدیریت چندین تب |
| **تعامل با عناصر** | کلیک روی عناصر، تایپ متن، یافتن عناصر با انتخابگرهای مختلف |
| **تحلیل صفحه** | دریافت عناصر قابل تعامل (با صفحه‌بندی)، درخت دسترسی‌پذیری (با فیلتر نقش) |
| **اسکرین‌شات‌ها** | گرفتن اسکرین‌شات (بهینه‌سازی خودکار تا حداکثر 1MB) |
| **اسکرول** | اسکرول به بالا/پایین به میزان پیکسل قابل پیکربندی |
| **مدیریت کوکی** | دریافت، تنظیم و حذف کوکی‌ها |
| **شبیه‌سازی دستگاه** | شبیه‌سازی viewportهای موبایل/تبلت در مرورگر (نیازمند BiDi) |
| **اجرای اسکریپت** | اجرای JavaScript سفارشی در زمینه مرورگر |

### خودکارسازی Electron {#electron-automation}

| ویژگی | توضیحات |
|---------|-------------|
| **مدیریت نشست** | شروع یک اپلیکیشن Electron با `platform: "electron"`؛ طرح deeplink و ریشه پروژه در زمان شروع تنظیم می‌شوند |
| **خودکارسازی Renderer** | خودکارسازی رابط کاربری renderer اپلیکیشن |
| **اسکریپت‌های Main-Process** | اجرای JavaScript با دسترسی به APIهای Electron در main process |
| **Deeplinkها** | فعال‌سازی deeplinkها از طریق اپلیکیشن در حال اجرا |
| **Mock کردن** | Mock کردن توابع API در Electron (نیازمند `enable_tools` برای گروه `mocks`) |

### خودکارسازی اپلیکیشن موبایل (iOS/Android) {#mobile-app-automation-iosandroid}

| ویژگی | توضیحات |
|---------|-------------|
| **مدیریت نشست** | راه‌اندازی اپلیکیشن‌ها روی شبیه‌سازها، امولاتورها یا دستگاه‌های واقعی |
| **ژست‌های لمسی** | ضربه (روی عنصر یا مختصات)، کشیدن، کشیدن و رها کردن |
| **تشخیص عناصر** | تشخیص هوشمند عناصر با چندین استراتژی مکان‌یابی و صفحه‌بندی |
| **چرخه حیات اپلیکیشن** | دریافت وضعیت اپلیکیشن (foreground، background، در حال اجرا نیست، نصب نشده) |
| **جابه‌جایی زمینه** | جابه‌جایی بین زمینه‌های native و webview در اپلیکیشن‌های ترکیبی |
| **کنترل دستگاه** | چرخاندن دستگاه، کنترل صفحه‌کلید، بازنویسی GPS |
| **مجوزها** | مدیریت خودکار مجوزها و هشدارها |
| **اجرای اسکریپت** | اجرای دستورات موبایل Appium (pressKey، deepLink، shell و غیره) |

### ارائه‌دهندگان ابری {#cloud-providers}

| ویژگی | توضیحات |
|---------|-------------|
| **نشست‌های مرورگر** | اجرای نشست‌های مرورگر روی BrowserStack، Sauce Labs، TestMu، TestingBot یا Digital.ai (Windows، macOS، Linux) |
| **نشست‌های موبایل** | اجرای نشست‌های اپلیکیشن روی دستگاه‌های واقعی از طریق BrowserStack، Sauce Labs، TestMu، TestingBot یا Digital.ai |
| **مدیریت اپلیکیشن** | بارگذاری فایل‌های `.apk`/`.ipa`؛ فهرست کردن اپلیکیشن‌های بارگذاری‌شده قبلی در هر پنج ارائه‌دهنده |
| **تونل محلی** | مدیریت خودکار فایل‌های باینری تونل مخصوص هر ارائه‌دهنده برای دسترسی به localhost |
| **گزارش‌دهی** | برچسب‌گذاری نشست‌ها با برچسب‌های project/build/session (در همه ارائه‌دهندگان به‌طور یکسان کار می‌کند) |

## پیش‌نیازها {#prerequisites}

### خودکارسازی مرورگر {#browser-automation-2}

-   **Chrome، Firefox، Edge یا Safari** باید نصب باشد
-   WebdriverIO مدیریت خودکار درایورها را بر عهده دارد

### خودکارسازی موبایل {#mobile-automation}

#### iOS {#ios}

1. **Xcode را نصب کنید** از Mac App Store
2. **Xcode Command Line Tools را نصب کنید**:
   ```sh
   xcode-select --install
   ```
3. **Appium را نصب کنید**:
   ```sh
   npm install -g appium
   ```
4. **درایور XCUITest را نصب کنید**:
   ```sh
   appium driver install xcuitest
   ```
5. **سرور Appium را اجرا کنید**:
   ```sh
   appium
   ```
6. **برای شبیه‌سازها**: برای ایجاد/مدیریت شبیه‌سازها، Xcode ← Window ← Devices and Simulators را باز کنید
7. **برای دستگاه‌های واقعی**: به UDID دستگاه (شناسه یکتای ۴۰ کاراکتری) نیاز خواهید داشت

#### Android {#android}

1. **Android Studio را نصب کنید** و Android SDK را راه‌اندازی کنید
2. **متغیرهای محیطی را تنظیم کنید**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Appium را نصب کنید**:
   ```sh
   npm install -g appium
   ```
4. **درایور UiAutomator2 را نصب کنید**:
   ```sh
   appium driver install uiautomator2
   ```
5. **سرور Appium را اجرا کنید**:
   ```sh
   appium
   ```
6. **یک امولاتور ایجاد کنید** از طریق Android Studio ← Virtual Device Manager
7. **امولاتور را اجرا کنید** پیش از اجرای تست‌ها

## معماری {#architecture}

### نحوه کار {#how-it-works}

WebdriverIO MCP به‌عنوان پلی بین دستیارهای هوش مصنوعی و خودکارسازی مرورگر/موبایل عمل می‌کند:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### مدیریت نشست {#session-management}

-   **چند نشست نام‌گذاری‌شده**: در `start_session` یا `attach_session` به نشست یک `name` بدهید؛ در این صورت وقتی با `onExisting: "keep"` شروع شود، در کنار بقیه نشست‌ها اجرا می‌شود. بدون `keep`، نشست جدید جایگزین نشست فعال می‌شود
-   **هدف‌گیری**: همه ابزارها به‌جز ابزارهای بدون نشست (`start_session`، `attach_session`، `launch_chrome`، `list_apps`، `upload_app`، `query_docs`، `enable_tools`) یک آرگومان `session` با نام یا شناسه نشست می‌پذیرند. بدون آن، ابزار از نشست پیش‌فرض استفاده می‌کند. وقتی هدفی ارسال شود یا بیش از یک نشست فعال باشد، نتایج با پیشوند `[session: name (id8)]` نمایش داده می‌شوند
-   **وضعیت نشست** به‌صورت سراسری در میان فراخوانی‌های ابزار حفظ می‌شود
-   **جداسازی خودکار**: نشست‌هایی با وضعیت حفظ‌شده (`noReset: true`) هنگام بسته شدن به‌طور خودکار جدا (detach) می‌شوند

### تشخیص عناصر {#element-detection}

#### مرورگر (وب) {#browser-web}

-   از یک اسکریپت بهینه‌شده مرورگر برای یافتن همه عناصر قابل مشاهده و قابل تعامل استفاده می‌کند
-   عناصر را همراه با انتخابگرهای CSS، شناسه‌ها، کلاس‌ها و اطلاعات ARIA برمی‌گرداند
-   از فیلتر viewport و صفحه‌بندی پشتیبانی می‌کند

#### موبایل (اپلیکیشن‌های بومی) {#mobile-native-apps}

-   از تجزیه کارآمد منبع صفحه XML استفاده می‌کند (۲ فراخوانی HTTP در مقابل بیش از ۶۰۰ فراخوانی در پرس‌وجوهای سنتی)
-   دسته‌بندی عناصر مخصوص هر پلتفرم برای Android و iOS
-   برای هر عنصر چندین استراتژی مکان‌یابی تولید می‌کند:
    -   Accessibility ID (چندسکویی، پایدارترین)
    -   Resource ID / ویژگی Name
    -   تطبیق Text / Label
    -   XPath (کامل و ساده‌شده)
    -   UiAutomator (Android) / Predicates (iOS)

## نحو انتخابگرها {#selector-syntax}

سرور MCP از چندین استراتژی انتخابگر پشتیبانی می‌کند. برای مستندات مفصل، [انتخابگرها](./mcp/selectors) را ببینید.

### وب (CSS/XPath) {#web-cssxpath}

```
# انتخابگرهای CSS
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# انتخابگرهای متنی (مخصوص WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### موبایل (چندسکویی) {#mobile-cross-platform}

```
# Accessibility ID (توصیه‌شده - روی iOS و Android کار می‌کند)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (روی هر دو پلتفرم کار می‌کند)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## ابزارهای موجود {#available-tools}

سرور MCP تعداد ۴۲ ابزار برای خودکارسازی مرورگر، Electron و موبایل فراهم می‌کند. برای مرجع کامل، از جمله اینکه کدام ابزارها تا زمان فعال‌سازی یک گروه با `enable_tools` پنهان هستند، [ابزارها](./mcp/tools) را ببینید ([نمایش ابزارها](./mcp/tools#tool-visibility) را ببینید).

### گردش کار توصیه‌شده {#recommended-workflow}

1. برای خواندن صفحه یک `snapshot` بگیرید. ارجاع‌های (ref) آن، مانند `e12`، همان چیزی هستند که سایر ابزارها به‌عنوان انتخابگر می‌پذیرند.
2. با `click_element`، `set_value` یا `select_option` روی آن ارجاع‌ها عمل کنید.
3. برای چند مرحله پشت سر هم، مانند پر کردن یک فرم و سپس ارسال آن، به‌جای یک فراخوانی برای هر مرحله، یک فراخوانی `perform_actions` ارسال کنید.

ارجاع‌های آخرین نتیجه تا زمانی که صفحه تغییر کند معتبر می‌مانند. پس از آن، یک snapshot جدید بگیرید.

| ابزار | پلتفرم | توضیحات |
|------|----------|-------------|
| `start_session` | all | شروع یک نشست مرورگر، Electron یا موبایل (محلی یا ارائه‌دهنده ابری) |
| `attach_session` | all | اتصال به یک نشست موجود WebDriver یا Appium با شناسه یا نام (گروه `attach`) |
| `close_session` | all | بستن یا جدا شدن از یک نشست |
| `launch_chrome` | browser | باز کردن Chrome با اشکال‌زدایی از راه دور برای اتصال CDP (گروه `attach`) |
| `navigate` | browser | بارگذاری یک URL در تب فعلی |
| `get_tabs` | browser | فهرست همه تب‌های باز |
| `switch_tab` | browser | فوکوس روی یک تب با handle یا اندیس |
| `switch_frame` | browser | ورود به یک iframe با انتخابگر، یا بازگشت به سطح بالا |
| `scroll` | browser | اسکرول صفحه به بالا یا پایین |
| `click_element` | all | کلیک روی یک عنصر (ref یا انتخابگر) |
| `set_value` | all | جایگزینی متن یک ورودی (ref یا انتخابگر) |
| `select_option` | browser | انتخاب یک گزینه `<select>` با متن آن |
| `press_key` | browser | فشردن یک کلید یا ترکیب کلیدها در عنصر دارای فوکوس |
| `perform_actions` | all | اجرای چند مرحله click، fill، select، check، uncheck یا press در یک فراخوانی |
| `snapshot` | all | درخت دسترسی‌پذیری همراه با ارجاع‌ها برای صفحه یا صفحه اپلیکیشن |
| `get_elements` | ios, android, electron | دریافت عناصر قابل تعامل (با فیلتر + صفحه‌بندی) (گروه `elements`) |
| `get_accessibility_tree` | electron | دریافت درخت دسترسی‌پذیری (با فیلتر نقش) |
| `get_screenshot` | all | گرفتن اسکرین‌شات (بهینه‌سازی خودکار) |
| `get_cookies` | browser | دریافت همه کوکی‌ها یا یک کوکی خاص (گروه `cookies`) |
| `set_cookie` | browser | تنظیم یک کوکی مرورگر (گروه `cookies`) |
| `delete_cookies` | browser | حذف همه کوکی‌ها یا یک کوکی (گروه `cookies`) |
| `emulate_device` | browser | شبیه‌سازی viewport دستگاه موبایل/تبلت (گروه `device`) |
| `set_geolocation` | all | بازنویسی مختصات GPS دستگاه (گروه `device`) |
| `execute_script` | all | اجرای JavaScript (مرورگر) یا دستورات Appium (موبایل) |
| `execute_electron_script` | electron | اجرای JavaScript در main process در Electron |
| `trigger_electron_deeplink` | electron | فعال‌سازی یک deeplink از طریق اپلیکیشن Electron در حال اجرا |
| `mock` | all | Mock کردن درخواست‌های مرورگر یا APIهای Electron (گروه `mocks`) |
| `get_mock_calls` | all | خواندن فراخوانی‌های ثبت‌شده یک mock (گروه `mocks`) |
| `manage_mock` | all | پاک کردن، بازنشانی یا بازگرداندن یک mock (گروه `mocks`) |
| `open_web_extension` | browser | نصب یک افزونه وب و باز کردن یکی از صفحات آن (گروه `extensions`) |
| `query_docs` | all | جستجوی مستندات WebdriverIO با کلیدواژه |
| `tap_element` | mobile | ضربه روی یک عنصر یا مختصات صفحه |
| `swipe` | mobile | ژست کشیدن در یک جهت |
| `drag_and_drop` | mobile | کشیدن بین عناصر یا مختصات |
| `get_contexts` | mobile | فهرست زمینه‌های native/webview موجود |
| `switch_context` | mobile | جابه‌جایی بین زمینه‌های native و webview |
| `rotate_device` | mobile | چرخش به حالت عمودی یا افقی |
| `hide_keyboard` | mobile | بستن صفحه‌کلید نرم‌افزاری |
| `get_app_state` | mobile | دریافت وضعیت چرخه حیات اپلیکیشن |
| `list_apps` | cloud | فهرست اپلیکیشن‌های بارگذاری‌شده (BrowserStack، Sauce Labs، TestMu، TestingBot، Digital.ai) (گروه `cloud-apps`) |
| `upload_app` | cloud | بارگذاری یک `.apk`/`.ipa` در یک ارائه‌دهنده ابری (گروه `cloud-apps`) |
| `enable_tools` | all | نمایش ابزارهای پنهان یک یا چند گروه |

## منابع MCP {#mcp-resources}

علاوه بر ابزارها، سرور وضعیت زنده نشست را به‌صورت منابع MCP در اختیار قرار می‌دهد. برای مرجع کامل، [منابع](./mcp/resources) را ببینید.

| URI منبع | توضیحات |
|-------------|-------------|
| `wdio://sessions` | فهرست همه نشست‌ها |
| `wdio://session/current/elements` | عناصر قابل تعامل (بر اسکرین‌شات ترجیح داده شود) |
| `wdio://session/current/screenshot` | اسکرین‌شات به‌صورت base64 |
| `wdio://session/current/accessibility` | درخت دسترسی‌پذیری |
| `wdio://session/current/cookies` | کوکی‌های مرورگر |
| `wdio://session/current/tabs` | تب‌های باز مرورگر |
| `wdio://session/current/contexts` | زمینه‌های موبایل موجود |
| `wdio://session/current/context` | زمینه فعال موبایل |
| `wdio://session/current/app-state/{bundleId}` | وضعیت چرخه حیات اپلیکیشن موبایل |
| `wdio://session/current/geolocation` | بازنویسی فعلی GPS |
| `wdio://session/current/logs` | لاگ‌های نشست (کنسول مرورگر، logcat، crashlog) |
| `wdio://session/current/capabilities` | قابلیت‌های خام WebDriver |
| `wdio://session/current/code` | کد JS تولیدشده WebdriverIO |
| `wdio://session/current/steps` | لاگ مراحل نشست |
| `wdio://session/{sessionId}/code` | کد JS تولیدشده برای نشست گذشته |
| `wdio://session/{sessionId}/steps` | مراحل نشست گذشته |
| `wdio://browserstack/local-binary` | دستورالعمل‌های راه‌اندازی BrowserStack Local |
| `wdio://saucelabs/local-binary` | دستورالعمل‌های راه‌اندازی Sauce Connect Proxy |
| `wdio://testmu/local-binary` | دستورالعمل‌های راه‌اندازی TestMu Tunnel |
| `wdio://testingbot/local-binary` | دستورالعمل‌های راه‌اندازی TestingBot Tunnel |

## مدیریت خودکار {#automatic-handling}

### مجوزها {#permissions}

به‌طور پیش‌فرض، سرور MCP به‌طور خودکار مجوزهای اپلیکیشن را اعطا می‌کند (`autoGrantPermissions: true`) و نیاز به مدیریت دستی دیالوگ‌های مجوز در حین خودکارسازی را از بین می‌برد.

### هشدارهای سیستمی {#system-alerts}

هشدارهای سیستمی (مانند "Allow notifications?") به‌طور پیش‌فرض به‌صورت خودکار پذیرفته می‌شوند (`autoAcceptAlerts: true`). می‌توان این رفتار را با `autoDismissAlerts: true` طوری پیکربندی کرد که به‌جای آن رد شوند.

## انتقال (Transport) {#transport}

به‌طور پیش‌فرض، سرور روی **stdio** اجرا می‌شود (به‌عنوان یک زیرفرایند توسط کلاینت هوش مصنوعی راه‌اندازی می‌شود). برای کلاینت‌هایی که از MCP مبتنی بر زیرفرایند پشتیبانی نمی‌کنند (llama.cpp، حالت امن Codex)، از **انتقال HTTP** استفاده کنید:

```bash
npx @wdio/mcp --http --port 3000
```

برای گزینه‌های کامل از جمله `--allowedHosts` و `--allowedOrigins`، [انتقال](./mcp/transport) را ببینید.

## بهینه‌سازی عملکرد {#performance-optimization}

سرور MCP برای ارتباط کارآمد با دستیار هوش مصنوعی بهینه شده است:

-   **قالب TOON**: از Token-Oriented Object Notation برای حداقل مصرف توکن استفاده می‌کند
-   **تجزیه XML**: تشخیص عناصر موبایل از ۲ فراخوانی HTTP استفاده می‌کند (در مقابل بیش از ۶۰۰ در روش سنتی)
-   **فشرده‌سازی اسکرین‌شات**: تصاویر به‌طور خودکار تا حداکثر 1MB فشرده می‌شوند
-   **فیلتر Viewport**: به‌طور پیش‌فرض فقط عناصر قابل مشاهده برگردانده می‌شوند
-   **صفحه‌بندی**: فهرست‌های بزرگ عناصر را می‌توان برای کاهش اندازه پاسخ صفحه‌بندی کرد

## مدیریت خطا {#error-handling}

همه ابزارها با مدیریت خطای قدرتمند طراحی شده‌اند:

-   خطاها به‌صورت محتوای متنی برگردانده می‌شوند (هرگز throw نمی‌شوند) و پایداری پروتکل MCP حفظ می‌شود
-   پیام‌های خطای توصیفی به تشخیص مشکلات کمک می‌کنند
-   وضعیت نشست حتی در صورت شکست عملیات‌های منفرد حفظ می‌شود

## موارد استفاده {#use-cases}

### تضمین کیفیت {#quality-assurance}

-   اجرای موارد تست با کمک هوش مصنوعی
-   تست رگرسیون بصری با اسکرین‌شات‌ها
-   ممیزی دسترسی‌پذیری از طریق تحلیل درخت دسترسی‌پذیری

### استخراج داده و Web Scraping {#web-scraping--data-extraction}

-   پیمایش جریان‌های پیچیده چندصفحه‌ای
-   استخراج داده‌های ساختاریافته از محتوای پویا
-   مدیریت احراز هویت و نشست

### تست اپلیکیشن موبایل {#mobile-app-testing}

-   خودکارسازی تست چندسکویی (iOS + Android)
-   اعتبارسنجی جریان Onboarding
-   تست Deep linking و ناوبری

### تست یکپارچه‌سازی {#integration-testing}

-   تست گردش کار سرتاسری (End-to-end)
-   تأیید یکپارچگی API + UI
-   بررسی سازگاری میان چند پلتفرم

## عیب‌یابی {#troubleshooting}

### مرورگر اجرا نمی‌شود {#browser-wont-start}

-   مطمئن شوید مرورگر مورد نظر نصب شده است
-   بررسی کنید که هیچ فرایند دیگری از پورت پیش‌فرض اشکال‌زدایی (9222) استفاده نمی‌کند
-   در صورت بروز مشکلات نمایشی، حالت headless را امتحان کنید

### اتصال Appium ناموفق بود {#appium-connection-failed}

-   اطمینان حاصل کنید که سرور Appium در حال اجراست (`appium`)
-   میزبان و پورت Appium را در `appiumConfig` بررسی کنید
-   مطمئن شوید درایور مناسب نصب شده است (`appium driver list`)

### مشکلات شبیه‌ساز iOS {#ios-simulator-issues}

-   مطمئن شوید Xcode نصب و به‌روز است
-   بررسی کنید که شبیه‌سازها در دسترس هستند (`xcrun simctl list devices`)
-   برای دستگاه‌های واقعی، صحت UDID را بررسی کنید

### مشکلات امولاتور Android {#android-emulator-issues}

-   مطمئن شوید Android SDK به‌درستی پیکربندی شده است
-   اطمینان حاصل کنید که امولاتور در حال اجراست (`adb devices`)
-   بررسی کنید که متغیر محیطی `ANDROID_HOME` تنظیم شده باشد

## منابع {#resources}

-   [مرجع ابزارها](./mcp/tools) - فهرست کامل ابزارهای موجود
-   [مرجع منابع](./mcp/resources) - منابع MCP برای وضعیت زنده نشست
-   [راهنمای انتخابگرها](./mcp/selectors) - مستندات نحو انتخابگرها
-   [پیکربندی](./mcp/configuration) - گزینه‌های پیکربندی
-   [انتقال](./mcp/transport) - راه‌اندازی انتقال HTTP
-   [ارائه‌دهندگان ابری](./mcp/cloud-providers) - یکپارچه‌سازی ابری BrowserStack، Sauce Labs، TestMu و TestingBot
-   [پرسش‌های متداول](./mcp/faq) - پرسش‌های متداول
-   [مخزن GitHub](https://github.com/webdriverio/mcp) - کد منبع و issueها
-   [پکیج NPM](https://www.npmjs.com/package/@wdio/mcp) - پکیج در npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - مشخصات MCP