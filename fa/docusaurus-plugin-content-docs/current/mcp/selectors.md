---
id: selectors
title: انتخابگرها
description: "انتخابگرهایی را برای یافتن عناصر در صفحات وب و اپلیکیشن‌های موبایل هنگام خودکارسازی با سرور WebdriverIO MCP انتخاب کنید."
---

سرور WebdriverIO MCP از چندین استراتژی انتخابگر برای یافتن عناصر در صفحات وب و اپلیکیشن‌های موبایل پشتیبانی می‌کند.

:::info

برای مستندات جامع انتخابگرها شامل تمام استراتژی‌های انتخابگر WebdriverIO، راهنمای اصلی [انتخابگرها](/docs/selectors) را ببینید. این صفحه بر انتخابگرهایی تمرکز دارد که معمولاً با سرور MCP استفاده می‌شوند.

:::

## انتخابگرهای وب {#web-selectors}

برای خودکارسازی مرورگر، سرور MCP از تمام انتخابگرهای استاندارد WebdriverIO پشتیبانی می‌کند. پرکاربردترین آن‌ها عبارتند از:

| انتخابگر | مثال                           | توضیحات                       |
| -------- | ------------------------------ | ----------------------------- |
| CSS      | `#login-button`, `.submit-btn` | انتخابگرهای استاندارد CSS     |
| XPath    | `//button[@id='submit']`       | عبارات XPath                  |
| Text     | `button=Submit`, `a*=Click`    | انتخابگرهای متنی WebdriverIO  |
| ARIA     | `aria/Submit Button`           | انتخابگرهای نام دسترس‌پذیری   |
| Test ID  | `[data-testid="submit"]`       | توصیه‌شده برای تست            |

برای مثال‌های دقیق و بهترین شیوه‌ها، مستندات [انتخابگرها](/docs/selectors) را ببینید.

## انتخابگرهای موبایل {#mobile-selectors}

انتخابگرهای موبایل از طریق Appium با هر دو پلتفرم iOS و Android کار می‌کنند.

### Accessibility ID (توصیه‌شده) {#accessibility-id-recommended}

Accessibility IDها **قابل‌اعتمادترین انتخابگر چندپلتفرمی** هستند. آن‌ها هم روی iOS و هم روی Android کار می‌کنند و در به‌روزرسانی‌های اپلیکیشن پایدار می‌مانند.

```text
# نحو
~accessibilityId

# مثال‌ها
~loginButton
~submitForm
~usernameField
```

:::tip بهترین شیوه
در صورت امکان همیشه Accessibility IDها را ترجیح دهید. آن‌ها موارد زیر را فراهم می‌کنند:
- سازگاری چندپلتفرمی (iOS + Android)
- پایداری در برابر تغییرات رابط کاربری
- نگهداری‌پذیری بهتر تست‌ها
- بهبود دسترس‌پذیری اپلیکیشن شما
:::

### انتخابگرهای Android {#android-selectors}

#### UiAutomator {#uiautomator}

انتخابگرهای UiAutomator برای Android قدرتمند و سریع هستند.

```text
# بر اساس متن
android=new UiSelector().text("Login")

# بر اساس بخشی از متن
android=new UiSelector().textContains("Log")

# بر اساس Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# بر اساس نام کلاس
android=new UiSelector().className("android.widget.Button")

# بر اساس توضیحات (دسترس‌پذیری)
android=new UiSelector().description("Login button")

# شرایط ترکیبی
android=new UiSelector().className("android.widget.Button").text("Login")

# کانتینر قابل اسکرول
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource IDها شناسایی پایدار عناصر را در Android فراهم می‌کنند.

```text
# Resource ID کامل
id=com.example.app:id/login_button

# ID جزئی (پکیج اپلیکیشن استنباط می‌شود)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath روی Android کار می‌کند اما کندتر از UiAutomator است.

```text
# بر اساس کلاس و متن
//android.widget.Button[@text='Login']

# بر اساس Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# بر اساس Content Description
//android.widget.ImageButton[@content-desc='Menu']

# سلسله‌مراتبی
//android.widget.LinearLayout/android.widget.Button[1]
```

### انتخابگرهای iOS {#ios-selectors}

#### Predicate String {#predicate-string}

Predicate Stringهای iOS برای خودکارسازی iOS سریع و قدرتمند هستند.

```text
# بر اساس Label
-ios predicate string:label == "Login"

# بر اساس بخشی از Label
-ios predicate string:label CONTAINS "Log"

# بر اساس Name
-ios predicate string:name == "loginButton"

# بر اساس Type
-ios predicate string:type == "XCUIElementTypeButton"

# بر اساس Value
-ios predicate string:value == "ON"

# شرایط ترکیبی
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# قابلیت مشاهده
-ios predicate string:label == "Login" AND visible == 1

# بدون حساسیت به حروف بزرگ و کوچک
-ios predicate string:label ==[c] "login"
```

**عملگرهای Predicate:**

| عملگر        | توضیحات              |
| ------------ | -------------------- |
| `==`         | برابر است            |
| `!=`         | برابر نیست           |
| `CONTAINS`   | شامل زیررشته است     |
| `BEGINSWITH` | شروع می‌شود با       |
| `ENDSWITH`   | پایان می‌یابد با     |
| `LIKE`       | تطبیق با Wildcard    |
| `MATCHES`    | تطبیق با Regex       |
| `AND`        | AND منطقی            |
| `OR`         | OR منطقی             |

#### Class Chain {#class-chain}

Class Chainهای iOS امکان یافتن سلسله‌مراتبی عناصر را با عملکرد خوب فراهم می‌کنند.

```text
# فرزند مستقیم
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# هر نواده‌ای
-ios class chain:**/XCUIElementTypeButton

# بر اساس اندیس
-ios class chain:**/XCUIElementTypeCell[3]

# ترکیب با Predicate
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# سلسله‌مراتبی
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# آخرین عنصر
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath روی iOS کار می‌کند اما کندتر از Predicate Stringها است.

```text
# بر اساس Type و Label
//XCUIElementTypeButton[@label='Login']

# بر اساس Name
//XCUIElementTypeTextField[@name='username']

# بر اساس Value
//XCUIElementTypeSwitch[@value='1']

# سلسله‌مراتبی
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## استراتژی انتخابگر چندپلتفرمی {#cross-platform-selector-strategy}

هنگام نوشتن تست‌هایی که باید روی هر دو پلتفرم iOS و Android کار کنند، از این ترتیب اولویت استفاده کنید:

### ۱. Accessibility ID (بهترین) {#1-accessibility-id-best}

```text
# روی هر دو پلتفرم کار می‌کند
~loginButton
```

### ۲. انتخابگرهای مختص پلتفرم با منطق شرطی {#2-platform-specific-with-conditional-logic}

وقتی Accessibility IDها در دسترس نیستند، از انتخابگرهای مختص پلتفرم استفاده کنید:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### ۳. XPath (آخرین راه‌حل) {#3-xpath-last-resort}

XPath روی هر دو پلتفرم کار می‌کند اما با انواع عناصر متفاوت:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## مرجع انواع عناصر {#element-types-reference}

### انواع عناصر Android {#android-element-types}

| نوع                           | توضیحات           |
| ----------------------------- | ----------------- |
| `android.widget.Button`       | دکمه              |
| `android.widget.EditText`     | ورودی متن         |
| `android.widget.TextView`     | برچسب متنی        |
| `android.widget.ImageView`    | تصویر             |
| `android.widget.ImageButton`  | دکمه تصویری       |
| `android.widget.CheckBox`     | چک‌باکس           |
| `android.widget.RadioButton`  | دکمه رادیویی      |
| `android.widget.Switch`       | کلید تغییر وضعیت  |
| `android.widget.Spinner`      | منوی کشویی        |
| `android.widget.ListView`     | نمای لیست         |
| `android.widget.RecyclerView` | Recycler view     |
| `android.widget.ScrollView`   | کانتینر اسکرول    |

### انواع عناصر iOS {#ios-element-types}

| نوع                              | توضیحات          |
| -------------------------------- | ---------------- |
| `XCUIElementTypeButton`          | دکمه             |
| `XCUIElementTypeTextField`       | ورودی متن        |
| `XCUIElementTypeSecureTextField` | ورودی رمز عبور   |
| `XCUIElementTypeStaticText`      | برچسب متنی       |
| `XCUIElementTypeImage`           | تصویر            |
| `XCUIElementTypeSwitch`          | کلید تغییر وضعیت |
| `XCUIElementTypeSlider`          | اسلایدر          |
| `XCUIElementTypePicker`          | چرخ انتخابگر     |
| `XCUIElementTypeTable`           | نمای جدول        |
| `XCUIElementTypeCell`            | سلول جدول        |
| `XCUIElementTypeCollectionView`  | Collection view  |
| `XCUIElementTypeScrollView`      | نمای اسکرول      |

## بهترین شیوه‌ها {#best-practices}

### انجام دهید {#do}

- **از Accessibility IDها استفاده کنید** برای انتخابگرهای پایدار و چندپلتفرمی
- **ویژگی‌های data-testid را اضافه کنید** به عناصر وب برای تست
- **از Resource IDها استفاده کنید** در Android وقتی Accessibility IDها در دسترس نیستند
- **Predicate Stringها را ترجیح دهید** به XPath در iOS
- **انتخابگرها را ساده** و مشخص نگه دارید

### انجام ندهید {#dont}

- **از عبارات XPath طولانی پرهیز کنید** - آن‌ها کند و شکننده هستند
- **به اندیس‌ها تکیه نکنید** برای لیست‌های پویا
- **از انتخابگرهای مبتنی بر متن پرهیز کنید** برای اپلیکیشن‌های بومی‌سازی‌شده
- **از XPath مطلق استفاده نکنید** (شروع از ریشه)

### نمونه‌هایی از انتخابگرهای خوب در مقابل بد {#examples-of-good-vs-bad-selectors}

```text
# خوب - Accessibility ID پایدار
~loginButton

# بد - XPath شکننده با اندیس‌ها
//div[3]/form/button[2]

# خوب - CSS مشخص با Test ID
[data-testid="submit-button"]

# بد - کلاسی که ممکن است تغییر کند
.btn-primary-lg-v2

# خوب - UiAutomator با Resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# بد - متنی که ممکن است بومی‌سازی شود
android=new UiSelector().text("Submit")
```

## اشکال‌زدایی انتخابگرها {#debugging-selectors}

### وب (Chrome DevTools) {#web-chrome-devtools}

1. Chrome DevTools را باز کنید (F12)
2. از پنل Elements برای بررسی عناصر استفاده کنید
3. روی یک عنصر راست‌کلیک کنید ← Copy ← Copy selector
4. انتخابگرها را در Console تست کنید: `document.querySelector('your-selector')`

### موبایل (Appium Inspector) {#mobile-appium-inspector}

1. Appium Inspector را اجرا کنید
2. به نشست در حال اجرای خود متصل شوید
3. روی عناصر کلیک کنید تا تمام ویژگی‌های موجود را ببینید
4. از قابلیت "Search for element" برای تست انتخابگرها استفاده کنید

### استفاده از `get_elements` {#using-get_elements}

در نشست‌های iOS، Android و Electron، ابزار `get_elements` چندین استراتژی انتخابگر را برای هر عنصر برمی‌گرداند:

```text
Ask: "Get all visible elements on the screen"
```

این کار عناصر را همراه با انتخابگرهای از پیش تولیدشده‌ای برمی‌گرداند که می‌توانید مستقیماً از آن‌ها استفاده کنید.

#### گزینه‌های پیشرفته {#advanced-options}

برای کنترل بیشتر بر کشف عناصر:

```text
# دریافت عناصر همراه با مختصات آن‌ها برای اشکال‌زدایی چیدمان
Get visible elements with includeBounds enabled

# دریافت ۲۰ عنصر بعدی (صفحه‌بندی)
Get visible elements with limit 20 and offset 20

# شامل کردن کانتینرهای چیدمان برای اشکال‌زدایی
Get visible elements with includeContainers enabled
```

پاسخ صفحه‌بندی‌شده است: یک شیء با فیلدهای `total`، `showing`، `hasMore` و `elements` که به‌جای JSON با فرمت TOON کدگذاری شده است.

### استفاده از `snapshot` (مرورگر) {#using-snapshot-browser}

در مرورگرها، `get_elements` فهرست نشده است، پس از `snapshot` استفاده کنید. این ابزار صفحه را به‌صورت یک درخت دسترس‌پذیری همراه با refها برمی‌گرداند، مانند `button "Save" [ref=e3]`. یک ref را به `click_element`، `set_value` یا `select_option` ارسال کنید، یا چند ref را به `perform_actions` بدهید.

```text
# عناصر تعاملی (پیش‌فرض)
Take a snapshot

# فقط بخش‌هایی از صفحه که شامل "Save" هستند
Take a snapshot with find "Save"

# شامل کردن متن علاوه بر عناصر تعاملی
Take a snapshot with full enabled
```

### استفاده از `get_accessibility_tree` (نشست‌های Electron) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` فقط برای نشست‌های Electron فهرست شده است. این ابزار بر اساس نقش ARIA فیلتر و صفحه‌بندی می‌کند:

```text
# دریافت تمام گره‌های دسترس‌پذیری دارای نام
Get accessibility tree

# فیلتر کردن فقط به دکمه‌ها و لینک‌ها
Get accessibility tree filtered to button and link roles

# دریافت صفحه بعدی نتایج
Get accessibility tree with limit 50 and offset 50
```