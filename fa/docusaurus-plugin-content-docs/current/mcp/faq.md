---
id: faq
title: سوالات متداول
description: "پاسخ سوالات رایج درباره نصب، استفاده و عیب‌یابی سرور WebdriverIO MCP برای خودکارسازی مرورگر و موبایل را بیابید."
---

سوالات متداول درباره WebdriverIO MCP.

## عمومی {#general}

### MCP چیست؟ {#what-is-mcp}

MCP (Model Context Protocol) یک پروتکل باز است که به دستیارهای هوش مصنوعی مانند Claude امکان تعامل با ابزارها و سرویس‌های خارجی را می‌دهد. WebdriverIO MCP این پروتکل را پیاده‌سازی می‌کند تا قابلیت‌های خودکارسازی مرورگر و موبایل را در اختیار Claude Desktop و Claude Code قرار دهد.

### با WebdriverIO MCP چه چیزهایی را می‌توانم خودکارسازی کنم؟ {#what-can-i-automate-with-webdriverio-mcp}

شما می‌توانید موارد زیر را خودکارسازی کنید:
-   **مرورگرهای دسکتاپ** (Chrome، Firefox، Edge، Safari) - پیمایش، کلیک، تایپ، گرفتن اسکرین‌شات
-   **اپلیکیشن‌های iOS** - روی شبیه‌سازها یا دستگاه‌های واقعی
-   **اپلیکیشن‌های Android** - روی امولاتورها یا دستگاه‌های واقعی
-   **اپلیکیشن‌های هیبریدی** - جابه‌جایی بین کانتکست‌های native و وب
-   **دستگاه‌های ابری** - از طریق ابرهای دستگاه BrowserStack، Sauce Labs، TestMu، TestingBot و Digital.ai

### آیا نیاز به نوشتن کد دارم؟ {#do-i-need-to-write-code}

خیر! این مزیت اصلی MCP است. می‌توانید کاری را که می‌خواهید انجام دهید به زبان طبیعی توصیف کنید و Claude از ابزارهای مناسب برای انجام آن استفاده خواهد کرد.

**نمونه پرامپت‌ها:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## نصب و راه‌اندازی {#installation--setup}

### چگونه WebdriverIO MCP را نصب کنم؟ {#how-do-i-install-webdriverio-mcp}

نیازی به نصب جداگانه ندارید. سرور MCP هنگامی که آن را در harness خود پیکربندی کنید، به‌طور خودکار از طریق npx اجرا می‌شود. این را به پیکربندی خود اضافه کنید:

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

### فایل پیکربندی Claude Desktop کجاست؟ {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### آیا برای خودکارسازی مرورگر به Appium نیاز دارم؟ {#do-i-need-appium-for-browser-automation}

خیر. خودکارسازی مرورگر فقط نیاز دارد که مرورگر هدف نصب باشد. WebdriverIO مدیریت درایورها را به‌طور خودکار انجام می‌دهد.

### آیا برای خودکارسازی موبایل به Appium نیاز دارم؟ {#do-i-need-appium-for-mobile-automation}

بله. خودکارسازی موبایل به موارد زیر نیاز دارد:
1. سرور Appium در حال اجرا (`npm install -g appium && appium`)
2. درایورهای پلتفرم نصب‌شده (`appium driver install xcuitest` برای iOS، `appium driver install uiautomator2` برای Android)
3. ابزارهای توسعه مناسب (Xcode برای iOS، Android SDK برای Android)

## خودکارسازی مرورگر {#browser-automation}

### کدام مرورگرها پشتیبانی می‌شوند؟ {#which-browsers-are-supported}

Chrome، Firefox، Edge و Safari همگی پشتیبانی می‌شوند. از پارامتر `browser` در `start_session` استفاده کنید:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### آیا می‌توانم مرورگر را در حالت headless اجرا کنم؟ {#can-i-run-the-browser-in-headless-mode}

بله. حالت headless پیش‌فرض است (`headless: true`). اگر می‌خواهید مرورگر را ببینید، از Claude بخواهید آن را در حالت headed اجرا کند:

"Start Chrome in headed mode (not headless)"

### آیا می‌توانم اندازه پنجره مرورگر را تنظیم کنم؟ {#can-i-set-the-browser-window-size}

بله. می‌توانید هنگام راه‌اندازی مرورگر ابعاد را مشخص کنید:

"Start Chrome with a window size of 1920x1080"

ابعاد پشتیبانی‌شده: عرض ۴۰۰ تا ۳۸۴۰ پیکسل، ارتفاع ۴۰۰ تا ۲۱۶۰ پیکسل. پیش‌فرض ۱۲۸۰×۸۰۰ است.

### آیا می‌توانم مرورگر را راه‌اندازی کرده و در یک مرحله پیمایش کنم؟ {#can-i-start-the-browser-and-navigate-in-one-step}

بله! از پارامتر `navigationUrl` استفاده کنید:

"Start Chrome and navigate to https://webdriver.io"

این روش کارآمدتر از راه‌اندازی مرورگر و سپس پیمایش جداگانه است.

### چگونه اسکرین‌شات بگیرم؟ {#how-do-i-take-screenshots}

به سادگی بخواهید:

"Take a screenshot of the current page"

اسکرین‌شات‌ها به‌طور خودکار بهینه می‌شوند:
- مقیاس‌دهی به حداکثر ابعاد ۲۰۰۰ پیکسل
- فشرده‌سازی به حداکثر حجم ۱ مگابایت
- فرمت: PNG یا JPEG (به‌طور خودکار برای کیفیت بهینه انتخاب می‌شود)

### آیا می‌توانم با iframeها تعامل داشته باشم؟ {#can-i-interact-with-iframes}

بله. از ابزار `switch_frame` برای ورود به یک iframe با استفاده از سلکتور CSS یا XPath استفاده کنید. ابزارهای بعدی تا زمانی که به عقب برنگردید، درون فریم انتخاب‌شده عمل می‌کنند. برای بازگشت به فریم سطح بالا، سلکتور را حذف کنید. iframeها باید از همان origin صفحه اصلی باشند.

### آیا می‌توانم JavaScript سفارشی اجرا کنم؟ {#can-i-execute-custom-javascript}

بله! از ابزار `execute_script` استفاده کنید:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### آیا می‌توانم به یک جلسه Chrome موجود متصل شوم؟ {#can-i-attach-to-an-existing-chrome-session}

بله. ابتدا از `launch_chrome` استفاده کنید (Chrome را با remote debugging باز می‌کند)، سپس `start_session` را با `attach: true` اجرا کنید.

"Launch Chrome with remote debugging, then attach to it"

### آیا می‌توانم با چندین تب کار کنم؟ {#can-i-work-with-multiple-tabs}

بله. از `get_tabs` برای فهرست کردن تب‌های باز و از `switch_tab` برای تمرکز روی یک تب خاص استفاده کنید:

"Get all open tabs"
"Switch to the tab at index 1"

## خودکارسازی موبایل {#mobile-automation}

### چگونه یک جلسه iOS یا Android را شروع کنم؟ {#how-do-i-start-an-ios-or-android-session}

از `start_session` با پلتفرم مناسب استفاده کنید:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

یا برای اپلیکیشنی که از قبل نصب شده است:

"Start the app with noReset enabled on the iPhone 15 simulator"

### آیا می‌توانم روی دستگاه‌های واقعی تست کنم؟ {#can-i-test-on-real-devices}

بله! برای دستگاه‌های واقعی به UDID دستگاه نیاز دارید:

-   **iOS:** دستگاه را متصل کنید، Finder را باز کنید، روی دستگاه کلیک کنید، سپس روی شماره سریال کلیک کنید تا UDID نمایش داده شود
-   **Android:** دستور `adb devices` را در ترمینال اجرا کنید

سپس بخواهید:

"Start my iOS app on the real device with UDID abc123..."

### چگونه دیالوگ‌های مجوز را مدیریت کنم؟ {#how-do-i-handle-permission-dialogs}

به‌طور پیش‌فرض، مجوزها به‌طور خودکار اعطا می‌شوند (`autoGrantPermissions: true`). اگر نیاز به تست جریان‌های مجوز دارید، می‌توانید این را غیرفعال کنید:

"Start my app without automatically granting permissions"

### چه ژست‌هایی پشتیبانی می‌شوند؟ {#what-gestures-are-supported}

-   **Tap:** ضربه زدن روی عناصر یا مختصات (`tap_element`)
-   **Swipe:** کشیدن به بالا، پایین، چپ یا راست (`swipe`)
-   **Drag and Drop:** کشیدن از یک عنصر به عنصر دیگر یا به مختصات (`drag_and_drop`)

`long_press` یک ابزار نیست. دستور long-press مربوط به `mobile:` در Appium را از طریق `execute_script` اجرا کنید.

### چگونه در اپلیکیشن‌های موبایل اسکرول کنم؟ {#how-do-i-scroll-in-mobile-apps}

از ژست‌های swipe استفاده کنید:

"Swipe up to scroll down"
"Swipe down to scroll up"

### آیا می‌توانم دستگاه را بچرخانم؟ {#can-i-rotate-the-device}

بله:

"Rotate the device to landscape"
"Rotate the device to portrait"

### چگونه اپلیکیشن‌های هیبریدی را مدیریت کنم؟ {#how-do-i-handle-hybrid-apps}

برای اپلیکیشن‌هایی که webview دارند، می‌توانید کانتکست‌ها را تغییر دهید:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### آیا می‌توانم دستورات موبایل Appium را اجرا کنم؟ {#can-i-execute-appium-mobile-commands}

بله! از ابزار `execute_script` استفاده کنید:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // فشردن دکمه BACK در Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## انتخاب عناصر {#element-selection}

### دستیار هوش مصنوعی چگونه می‌فهمد با کدام عنصر تعامل کند؟ {#how-does-the-ai-assistant-know-which-element-to-interact-with}

از منبع `wdio://session/current/elements` یا، در موبایل و Electron، از ابزار `get_elements` برای شناسایی عناصر تعاملی در صفحه استفاده می‌کند. هر عنصر همراه با سلکتورهای آماده استفاده ارائه می‌شود. در مرورگرها، `snapshot` همین نما را به صورت یک درخت دسترسی‌پذیری (accessibility tree) همراه با refها ارائه می‌دهد.

### اگر تعداد عناصر صفحه خیلی زیاد باشد چه؟ {#what-if-there-are-too-many-elements-on-the-page}

از صفحه‌بندی برای مدیریت فهرست‌های بزرگ عناصر استفاده کنید:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

پاسخ شامل `total`، `showing` و `hasMore` است تا به پیمایش عناصر کمک کند.

### اگر Claude روی عنصر اشتباهی کلیک کند چه؟ {#what-if-claude-clicks-the-wrong-element}

می‌توانید دقیق‌تر باشید:

-   ارائه متن دقیق: "Click the button that says 'Submit Order'"
-   ارائه سلکتور: "Click the element with selector #submit-btn"
-   ارائه accessibility ID: "Click the element with accessibility ID loginButton"

### بهترین استراتژی سلکتور برای موبایل چیست؟ {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (بهترین) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (آخرین راه‌حل) - کندتر است اما همه‌جا کار می‌کند

### درخت دسترسی‌پذیری چیست و چه زمانی باید از آن استفاده کنم؟ {#what-is-the-accessibility-tree-and-when-should-i-use-it}

درخت دسترسی‌پذیری اطلاعات معنایی درباره عناصر صفحه (نقش‌ها، نام‌ها، وضعیت‌ها) ارائه می‌دهد. در مرورگرها، `snapshot` آن را همراه با refها برمی‌گرداند. از آن زمانی استفاده کنید که:
- نیاز دارید عناصر را بر اساس متن یا نقش دسترسی‌پذیری (button، link، textbox و غیره) پیدا کنید
- به اطلاعات معنایی دقیق درباره عناصر نیاز دارید

`get_accessibility_tree` فقط برای جلسات Electron فهرست می‌شود. در آنجا از آن برای فیلتر بر اساس نقش استفاده کنید:

"Get accessibility tree filtered to button and link roles"

## مدیریت جلسه {#session-management}

### آیا می‌توانم چندین جلسه به‌طور همزمان داشته باشم؟ {#can-i-have-multiple-sessions-at-once}

بله. به هر جلسه یک `name` بدهید و جلسات اضافی را با `onExisting: "keep"` شروع کنید تا جلسه پیش‌فرض در حال اجرا باقی بماند. با استفاده از `session: "<name>"` در هر ابزاری، یک جلسه را هدف قرار دهید. نتایج یک جلسه نام‌دار زمانی که آن را هدف قرار می‌دهید یا زمانی که بیش از یک جلسه فعال است، با `[session: <name> (<id8>)]` شروع می‌شوند.

"Start a Firefox session named admin and keep the Chrome session running"

### وقتی یک جلسه را می‌بندم چه اتفاقی می‌افتد؟ {#what-happens-when-i-close-a-session}

بستگی به نوع جلسه و تنظیمات دارد:

-   **مرورگر:** مرورگر به‌طور کامل بسته می‌شود
-   **موبایل با `noReset: false`:** اپلیکیشن خاتمه می‌یابد
-   **موبایل با `noReset: true` یا بدون `appPath`:** اپلیکیشن باز می‌ماند (جلسه به‌طور خودکار جدا می‌شود)

### آیا می‌توانم وضعیت اپلیکیشن را بین جلسات حفظ کنم؟ {#can-i-preserve-app-state-between-sessions}

بله! از گزینه `noReset` استفاده کنید:

"Start my app with noReset enabled"

این کار وضعیت ورود، تنظیمات و سایر داده‌های اپلیکیشن را حفظ می‌کند.

### تفاوت بین close و detach چیست؟ {#whats-the-difference-between-close-and-detach}

-   **Close:** مرورگر/اپلیکیشن را به‌طور کامل خاتمه می‌دهد
-   **Detach:** اتصال خودکارسازی را قطع می‌کند اما مرورگر/اپلیکیشن را در حال اجرا نگه می‌دارد

Detach زمانی مفید است که بخواهید پس از خودکارسازی، وضعیت را به‌صورت دستی بررسی کنید.

### جلسه من در حین دیباگ مدام دچار timeout می‌شود {#my-session-keeps-timing-out-during-debugging}

مقدار timeout دستورات را افزایش دهید:

"Start my app with newCommandTimeout of 300 seconds"

مقدار پیش‌فرض ۳۰۰ ثانیه است. برای جلسات دیباگ بسیار طولانی، ۶۰۰ ثانیه را امتحان کنید.

## عیب‌یابی {#troubleshooting}

### خطای "Session not found" {#session-not-found-error}

این به این معنی است که هیچ جلسه فعالی وجود ندارد. ابتدا یک جلسه مرورگر یا اپلیکیشن را شروع کنید:

"Start Chrome and navigate to google.com"

### خطای "Element not found" {#element-not-found-error}

ممکن است عنصر قابل مشاهده نباشد یا سلکتور متفاوتی داشته باشد. این موارد را امتحان کنید:

1. ابتدا از Claude بخواهید همه عناصر قابل مشاهده را دریافت کند
2. یک سلکتور دقیق‌تر ارائه دهید
3. منتظر بمانید تا صفحه/اپلیکیشن به‌طور کامل بارگذاری شود
4. به دنبال عناصر خارج از صفحه بگردید: در موبایل یا Electron، از `get_elements` با `inViewportOnly: false` استفاده کنید. در مرورگرها، `snapshot` به viewport محدود نیست مگر اینکه `viewport: true` را ارسال کنید.

### مرورگر راه‌اندازی نمی‌شود {#browser-wont-start}

1. مطمئن شوید مرورگر هدف نصب شده است
2. بررسی کنید که آیا فرایند دیگری از پورت دیباگ (9222) استفاده می‌کند
3. حالت headless را امتحان کنید

### اتصال به Appium ناموفق بود {#appium-connection-failed}

این رایج‌ترین مشکل هنگام شروع خودکارسازی موبایل است.

1. **بررسی کنید که Appium در حال اجرا باشد**: `curl http://localhost:4723/status`
2. در صورت نیاز Appium را اجرا کنید: `appium`
3. بررسی کنید که اتصال Appium شما با سرور مطابقت دارد (از `appiumConfig` در `start_session` استفاده کنید)
4. مطمئن شوید درایورها نصب شده‌اند: `appium driver list --installed`

:::tip
سرور MCP نیاز دارد که Appium پیش از شروع جلسات موبایل در حال اجرا باشد. حتماً ابتدا Appium را اجرا کنید:
```sh
appium
```
نسخه‌های آینده ممکن است شامل مدیریت خودکار سرویس Appium باشند.
:::

### شبیه‌ساز iOS راه‌اندازی نمی‌شود {#ios-simulator-wont-start}

1. مطمئن شوید Xcode نصب شده است: `xcode-select --install`
2. شبیه‌سازهای موجود را فهرست کنید: `xcrun simctl list devices`
3. خطاهای مربوط به شبیه‌ساز را در Console.app بررسی کنید

### امولاتور Android راه‌اندازی نمی‌شود {#android-emulator-wont-start}

1. `ANDROID_HOME` را تنظیم کنید: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. امولاتورها را بررسی کنید: `emulator -list-avds`
3. امولاتور را به‌صورت دستی اجرا کنید: `emulator -avd <avd-name>`
4. بررسی کنید که دستگاه متصل است: `adb devices`

### اسکرین‌شات‌ها کار نمی‌کنند {#screenshots-arent-working}

1. برای موبایل، مطمئن شوید جلسه فعال است
2. برای مرورگر، صفحه دیگری را امتحان کنید (برخی صفحات گرفتن اسکرین‌شات را مسدود می‌کنند)
3. لاگ‌های Claude Desktop را برای یافتن خطاها بررسی کنید

اسکرین‌شات‌ها به‌طور خودکار تا حداکثر ۱ مگابایت فشرده می‌شوند، بنابراین اسکرین‌شات‌های بزرگ کار می‌کنند اما ممکن است کیفیت پایین‌تری داشته باشند.

## عملکرد {#performance}

### چرا خودکارسازی موبایل کند است؟ {#why-is-mobile-automation-slow}

خودکارسازی موبایل شامل موارد زیر است:
1. ارتباط شبکه‌ای با سرور Appium
2. ارتباط Appium با دستگاه/شبیه‌ساز
3. رندر و پاسخ دستگاه

نکاتی برای خودکارسازی سریع‌تر:
-   برای توسعه از امولاتورها/شبیه‌سازها به‌جای دستگاه‌های واقعی استفاده کنید
-   از accessibility IDها به‌جای XPath استفاده کنید
-   `inViewportOnly: true` را برای تشخیص عناصر فعال کنید
-   از صفحه‌بندی (`limit`) برای کاهش مصرف توکن استفاده کنید

### چگونه می‌توانم تشخیص عناصر را سریع‌تر کنم؟ {#how-can-i-speed-up-element-detection}

سرور MCP از قبل تشخیص عناصر را با استفاده از تجزیه XML سورس صفحه بهینه کرده است (۲ فراخوانی HTTP در مقابل بیش از ۶۰۰ فراخوانی برای کوئری‌های سنتی عناصر). نکات بیشتر:

-   `inViewportOnly: true` را برای فیلتر کردن عناصر خارج از صفحه تنظیم کنید
-   `includeContainers: false` را تنظیم کنید (پیش‌فرض)
-   از `limit` و `offset` برای صفحه‌بندی در صفحه‌های بزرگ استفاده کنید
-   به‌جای یافتن همه عناصر، از سلکتورهای مشخص استفاده کنید

### اسکرین‌شات‌ها کند هستند یا ناموفق می‌شوند {#screenshots-are-slow-or-failing}

اسکرین‌شات‌ها به‌طور خودکار بهینه می‌شوند:
- اگر بزرگ‌تر از ۲۰۰۰ پیکسل باشند، تغییر اندازه داده می‌شوند
- فشرده می‌شوند تا زیر ۱ مگابایت بمانند
- اگر PNG خیلی بزرگ باشد، به JPEG تبدیل می‌شوند

این بهینه‌سازی زمان پردازش را کاهش می‌دهد و تضمین می‌کند که Claude می‌تواند تصویر را پردازش کند.

## محدودیت‌ها {#limitations}

### محدودیت‌های فعلی چیست؟ {#what-are-the-current-limitations}

-   **نام جلسات:** جلسات نام‌دار فقط تا زمانی که فرایند سرور در حال اجراست وجود دارند
-   **پشتیبانی از iframe:** iframeهای هم‌origin از طریق `switch_frame` پشتیبانی می‌شوند؛ iframeهای cross-origin به دلیل محدودیت‌های امنیتی مرورگر قابل دسترسی نیستند
-   **آپلود فایل:** به‌طور مستقیم از طریق ابزارها پشتیبانی نمی‌شود
-   **صوت/ویدیو:** امکان تعامل با پخش رسانه وجود ندارد
-   **افزونه‌های مرورگر:** پشتیبانی نمی‌شوند

### آیا می‌توانم از این برای تست در محیط production استفاده کنم؟ {#can-i-use-this-for-production-testing}

WebdriverIO MCP برای خودکارسازی تعاملی با کمک هوش مصنوعی طراحی شده است. برای تست CI/CD در محیط production، استفاده از test runner سنتی WebdriverIO با کنترل کامل برنامه‌نویسی را در نظر بگیرید.

## امنیت {#security}

### آیا داده‌های من امن هستند؟ {#is-my-data-secure}

سرور MCP به‌صورت محلی روی دستگاه شما اجرا می‌شود. تمام خودکارسازی‌ها از طریق اتصالات محلی مرورگر/Appium انجام می‌شوند. هیچ داده‌ای به سرورهای خارجی ارسال نمی‌شود، جز آنچه که صراحتاً به آن پیمایش می‌کنید.

هنگام استفاده از حالت انتقال HTTP (`--http`)، سرور به‌طور پیش‌فرض فقط اتصالات از `localhost` را می‌پذیرد؛ از `--allowedHosts` و `--allowedOrigins` برای کنترل دسترسی استفاده کنید. برای جزئیات بیشتر [Transport](./transport) را ببینید.

### آیا Claude می‌تواند به رمزهای عبور من دسترسی داشته باشد؟ {#can-claude-access-my-passwords}

Claude می‌تواند محتوای صفحه را ببیند و با عناصر تعامل کند، اما:
-   رمزهای عبور در فیلدهای `<input type="password">` پوشانده می‌شوند
-   باید از خودکارسازی اطلاعات ورود حساس خودداری کنید
-   برای خودکارسازی از حساب‌های تستی استفاده کنید

## مشارکت {#contributing}

### چگونه می‌توانم مشارکت کنم؟ {#how-can-i-contribute}

از [مخزن GitHub](https://github.com/webdriverio/mcp) بازدید کنید تا:
-   باگ‌ها را گزارش دهید
-   ویژگی‌های جدید درخواست کنید
-   pull request ارسال کنید

### از کجا می‌توانم کمک بگیرم؟ {#where-can-i-get-help}

-   [Discord وب‌درایورآی‌او](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [مستندات WebdriverIO](https://webdriver.io/)