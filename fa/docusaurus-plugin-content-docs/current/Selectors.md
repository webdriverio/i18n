---
id: selectors
title: انتخابگرها
description: "عناصر را با CSS، متن، XPath، نام دسترسی‌پذیری، نقش ARIA و دیگر راهبردهای انتخابگر پیدا کنید و بیاموزید کدام‌یک پایدارتر هستند."
---

[پروتکل WebDriver](https://w3c.github.io/webdriver/) چندین راهبرد انتخابگر برای جستجوی یک عنصر ارائه می‌دهد. WebdriverIO آن‌ها را ساده می‌کند تا انتخاب عناصر ساده بماند. لطفاً توجه داشته باشید که با وجود اینکه دستورهای جستجوی عناصر `$` و `$$` نام دارند، هیچ ارتباطی با jQuery یا [موتور انتخابگر Sizzle](https://github.com/jquery/sizzle) ندارند.

با اینکه انتخابگرهای مختلف بسیاری در دسترس هستند، تنها تعداد کمی از آن‌ها روشی پایدار برای یافتن عنصر درست ارائه می‌دهند. برای مثال، دکمهٔ زیر را در نظر بگیرید:

```html
<button
  id="main"
  class="btn btn-large"
  name="submission"
  role="button"
  data-testid="submit"
>
  Submit
</button>
```

ما انتخابگرهای زیر را __توصیه می‌کنیم__ یا __توصیه نمی‌کنیم__:

| انتخابگر | توصیه‌شده | یادداشت‌ها |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 هرگز | بدترین - بیش از حد کلی، بدون زمینه. |
| `$('.btn.btn-large')` | 🚨 هرگز | بد. وابسته به استایل‌دهی. به‌شدت در معرض تغییر. |
| `$('#main')` | ⚠️ به‌ندرت | بهتر. اما همچنان وابسته به استایل‌دهی یا شنونده‌های رویداد JS. |
| `$(() => document.queryElement('button'))` | ⚠️ به‌ندرت | جستجوی مؤثر، اما نوشتنش پیچیده است. |
| `$('button[name="submission"]')` | ⚠️ به‌ندرت | وابسته به ویژگی `name` که معنای HTML دارد. |
| `$('button[data-testid="submit"]')` | ✅ خوب | نیازمند ویژگی اضافی است، به a11y مرتبط نیست. |
| `$('aria/Submit')` | ✅ خوب | خوب. شبیه نحوهٔ تعامل کاربر با صفحه است. توصیه می‌شود از فایل‌های ترجمه استفاده کنید تا تست‌هایتان با به‌روزرسانی ترجمه‌ها از کار نیفتند. در نشست‌های WebDriver BiDi این انتخابگر از درخت دسترسی‌پذیری مرورگر استفاده می‌کند. در نشست‌های Classic به XPath بازمی‌گردد و ممکن است در صفحات بزرگ کندتر باشد. |
| `$('button=Submit')` | ✅ همیشه | بهترین. شبیه نحوهٔ تعامل کاربر با صفحه است و سریع است. توصیه می‌شود از فایل‌های ترجمه استفاده کنید تا تست‌هایتان با به‌روزرسانی ترجمه‌ها از کار نیفتند. |

## حالت سخت‌گیرانه {#strict-mode}

از نسخهٔ v10، دستور [`$`](/docs/api/browser/$) __سخت‌گیرانه__ است: دقیقاً یک عنصر را نمایش می‌دهد. اگر انتخابگر با بیش از یک عنصر مطابقت داشته باشد، دستور به‌جای انتخاب بی‌صدای اولین مورد منطبق، خطای `StrictSelectorError` پرتاب می‌کند:

```js
// ۱۲ دکمه در صفحه وجود دارد
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

این همان رفتار [لوکیتورهای Playwright](https://playwright.dev/docs/locators#strictness) است. Cypress متفاوت است: پرس‌وجوهای آن ممکن است به چند عنصر برسند و این دستورهای عملیاتی مانند [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) هستند که به‌طور پیش‌فرض یک سوژهٔ چندعنصری را رد می‌کنند. حالت سخت‌گیرانه انتخابگرهای بیش از حد گسترده را آشکار می‌کند؛ انتخابگرهایی که در غیر این صورت به‌محض بزرگ‌تر شدن صفحه، بی‌صدا با عنصر اشتباه تعامل می‌کردند.

این قانون برای هر مرحله از یک [زنجیره](#chain-selectors) و برای هر نوع انتخابگری که `$` می‌پذیرد اعمال می‌شود — انتخابگرهای رشته‌ای (از جمله آن‌هایی که به shadow DOM نفوذ می‌کنند)، [توابع JS](#js-function)، [انتخابگرهای موبایل](#mobile-selectors) و ارجاع‌های [راهبرد سفارشی](#custom-selector-strategies).

### چه چیزهایی تحت تأثیر قرار نمی‌گیرند {#what-is-not-affected}

- `$$` همچنان صفر یا چند عنصر را به‌صورت یک [`ElementArray`](/docs/api/browser/$$) برمی‌گرداند. پیش از خواندن تعداد یا استفاده از `for...of`، لیست (یا `.length` آن) را await کنید. `for await` مستقیماً روی لیست کار می‌کند.
- دستورهای کمکی اختصاصی `custom$`، `shadow$` و `react$` سخت‌گیرانه نیستند — آن‌ها همچنان اولین مورد منطبق را برمی‌گردانند، همان‌طور که همتایان `$$` آن‌ها نیز چنین می‌کنند.
- انتخابگری که با هیچ چیز مطابقت ندارد همچنان یک عنصر با تفکیک تنبل (lazily-resolved) برمی‌گرداند، بنابراین [`waitForExist`](/docs/api/element/waitForExist) و رفتار [انتظار خودکار](/docs/autowait) تغییری نکرده‌اند.
- ارسال ارجاع یک عنصر، مثلاً `$(await browser.getActiveElement())`، همیشه به یک گره اشاره دارد و هرگز بررسی نمی‌شود.

:::info مهاجرت به v10

برای اینکه بدانید چگونه مجموعهٔ تست خود را برای نقض‌های حالت سخت‌گیرانه بررسی کنید، پرس‌وجوهای منفرد را محدودتر کنید یا از آن‌ها صرف‌نظر کنید، و حالت سخت‌گیرانه را در کل پروژه غیرفعال کنید، [راهنمای مهاجرت v10](/docs/v10-migration) را ببینید.

:::

## انتخابگر پرس‌وجوی CSS {#css-query-selector}

اگر خلاف آن مشخص نشده باشد، WebdriverIO عناصر را با استفاده از الگوی [انتخابگر CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) جستجو می‌کند، برای مثال:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## متن پیوند {#link-text}

برای به‌دست آوردن یک عنصر anchor که متن خاصی در آن وجود دارد، متن را با یک علامت مساوی (`=`) در ابتدای آن جستجو کنید.

برای مثال:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

می‌توانید این عنصر را با فراخوانی زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## متن جزئی پیوند {#partial-link-text}

برای یافتن یک عنصر anchor که متن قابل مشاهدهٔ آن تا حدی با مقدار جستجوی شما مطابقت دارد،
آن را با قرار دادن `*=` در ابتدای رشتهٔ جستجو (مثلاً `*=driver`) جستجو کنید.

همچنین می‌توانید عنصر مثال بالا را با فراخوانی زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__نکته:__ نمی‌توانید چند راهبرد انتخابگر را در یک انتخابگر ترکیب کنید. برای رسیدن به همان هدف از چند پرس‌وجوی زنجیره‌ای عناصر استفاده کنید، برای مثال:

```js
const elem = await $('header h1*=Welcome') // کار نمی‌کند!!!
// به‌جای آن از این استفاده کنید
const elem = await $('header').$('*=driver')
```

## عنصر با متن مشخص {#element-with-certain-text}

همین تکنیک را می‌توان برای عناصر نیز به کار برد. علاوه بر این، امکان تطبیق بدون حساسیت به حروف کوچک و بزرگ با استفاده از `.=` یا `.*=` در پرس‌وجو نیز وجود دارد.

برای مثال، این یک پرس‌وجو برای یک سرتیتر سطح ۱ با متن «Welcome to my Page» است:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

می‌توانید این عنصر را با فراخوانی زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

یا با استفاده از جستجوی متن جزئی:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

همین روش برای نام‌های `id` و `class` نیز کار می‌کند:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

می‌توانید این عنصر را با فراخوانی زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__نکته:__ نمی‌توانید چند راهبرد انتخابگر را در یک انتخابگر ترکیب کنید. برای رسیدن به همان هدف از چند پرس‌وجوی زنجیره‌ای عناصر استفاده کنید، برای مثال:

```js
const elem = await $('header h1*=Welcome') // کار نمی‌کند!!!
// به‌جای آن از این استفاده کنید
const elem = await $('header').$('h1*=Welcome')
```

## نام تگ {#tag-name}

برای جستجوی عنصری با نام تگ مشخص، از `<tag>` یا `<tag />` استفاده کنید.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

می‌توانید این عنصر را با فراخوانی زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## ویژگی Name {#name-attribute}

برای جستجوی عناصری با ویژگی name مشخص، از یک انتخابگر CSS مانند `[name="some-name"]` استفاده کنید. در یک نشست موبایل، همین شکل کوتاه با راهبرد لوکیتور `name` در Appium ارسال می‌شود:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__نکته:__ راهبرد لوکیتور `name` یک لوکیتور Appium است. نشست‌های دسکتاپ `[name="some-name"]` را روی راهبرد CSS نگه می‌دارند.

## xPath {#xpath}

همچنین امکان جستجوی عناصر از طریق یک [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath) مشخص وجود دارد.

یک انتخابگر xPath قالبی مانند `//body/div[6]/div[1]/span[1]` دارد.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

می‌توانید پاراگراف دوم را با فراخوانی زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

همچنین می‌توانید از xPath برای پیمایش به بالا و پایین درخت DOM استفاده کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## انتخابگر نام دسترسی‌پذیری {#accessibility-name-selector}

عناصر را بر اساس نام دسترسی‌پذیر (accessible name) آن‌ها جستجو کنید. نام دسترسی‌پذیر همان چیزی است که صفحه‌خوان هنگام دریافت فوکوس توسط آن عنصر اعلام می‌کند. مقدار نام دسترسی‌پذیر می‌تواند هم محتوای بصری و هم جایگزین‌های متنی پنهان باشد.

در نشست‌های [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) (Chrome، Edge، Firefox و دیگر مرورگرهای دارای قابلیت BiDi)، WebdriverIO ابتدا از [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes) با یک لوکیتور دسترسی‌پذیری استفاده می‌کند. این روش مستقیماً درخت دسترسی‌پذیری مرورگر را جستجو می‌کند و معمولاً بسیار سریع‌تر از تقریب XPath است. اگر لوکیتور دسترسی‌پذیری چیزی پیدا نکند، WebdriverIO به روش ابتکاری XPath کلاسیک بازمی‌گردد تا پرس‌وجوهای `aria/` موجود همچنان تطبیق داده شوند.

:::info

می‌توانید دربارهٔ این انتخابگر در [پست وبلاگ انتشار](/blog/2022/09/05/accessibility-selector) ما بیشتر بخوانید.

:::

### دریافت با `aria-label` {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### دریافت با `aria-labelledby` {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### دریافت با محتوا {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### دریافت با عنوان {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### دریافت با ویژگی `alt` {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## انتخابگر نقش {#role-selector}

عناصر را بر اساس نقش ARIA و نام دسترسی‌پذیر آن‌ها جستجو کنید، به همان شکلی که یک صفحه‌خوان آن‌ها را توصیف می‌کند: «دکمهٔ *Add to cart*». ترکیب نقش و نام حتی زمانی که نام کلاس‌ها، شناسه‌های تست یا ساختار DOM تغییر می‌کنند، همچنان تطبیق پیدا می‌کند.

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// فقط نقش
const rows = await $$('role/row')

// محدود به یک عنصر والد
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

نحو آن `role/<role>` یا `role/<role>[name="<accessible name>"]` است. نقل‌قول تکی نیز کار می‌کند و یک علامت نقل‌قول درون نام با یک بک‌اسلش escape می‌شود: `role/button[name="Say \"hi\""]`.

- نام باید با کل نام دسترسی‌پذیر مطابقت داشته باشد.
- نقش باید یک نقش ARIA باشد. یک غلط تایپی با نزدیک‌ترین نقش معتبر خطا می‌دهد، برای مثال `"buton" is not an ARIA role. Did you mean "button"?`.
- `img` و نام ARIA 1.3 آن یعنی `image` یک نقش یکسان هستند.
- این انتخابگر مانند هر انتخابگر دیگری از [حالت سخت‌گیرانه](#strict-mode) `$` پیروی می‌کند.

در یک نشست [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/)، WebdriverIO نقش و نام را به [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes) ارسال می‌کند. مرورگر هر دو را خودش محاسبه می‌کند، به همان شکلی که فناوری‌های کمکی صفحه را می‌بینند. عناصر درون shadow rootهای باز و درون فریم‌ها، از جمله فریم‌هایی از مبدأ دیگر، پیدا می‌شوند. اگر مرورگر هیچ عنصری پیدا نکند، بازگشتی به روش ابتکاری وجود ندارد. توجه داشته باشید که مرورگر نقش را تعیین می‌کند: برای مثال، یک `<table>` بدون سرستون یا caption می‌تواند یک جدول چیدمان باشد و در این صورت ردیف‌های آن نقش `row` ندارند.

در یک نشست WebDriver Classic، و زمانی که مرورگر از لوکیتور نقش پشتیبانی نمی‌کند، WebdriverIO نقش و نام دسترسی‌پذیر را در صفحه با [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api) محاسبه می‌کند؛ همان پیاده‌سازی‌ای که Testing Library استفاده می‌کند. یک فیلد متنی بدون برچسب، همان‌طور که مرورگرها عمل می‌کنند، با `placeholder` خود نام‌گذاری می‌شود. انتخابگر نقش در زمینهٔ اپلیکیشن بومی موبایل در دسترس نیست. در آنجا از یک [accessibility id](#accessibility-id) استفاده کنید.

## ARIA - ویژگی Role {#aria---role-attribute}

برای جستجوی عناصر بر اساس [نقش‌های ARIA](https://www.w3.org/TR/html-aria/#docconformance)، می‌توانید مستقیماً نقش عنصر را مانند `[role=button]` به‌عنوان پارامتر انتخابگر مشخص کنید. این انتخابگر نقش را از نام و ویژگی‌های عنصر تقریب می‌زند. [انتخابگر نقش](#role-selector) را ترجیح دهید، که از نقشی که مرورگر محاسبه می‌کند استفاده می‌کند و می‌تواند نام دسترسی‌پذیر را نیز تطبیق دهد:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## ویژگی ID {#id-attribute}

راهبرد لوکیتور «id» در پروتکل WebDriver پشتیبانی نمی‌شود و برای یافتن عناصر با استفاده از ID باید به‌جای آن از راهبردهای انتخابگر CSS یا xPath استفاده کرد.

با این حال، برخی درایورها (مثلاً [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)) ممکن است همچنان از این انتخابگر [پشتیبانی](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies) کنند.

نحوهای انتخابگر پشتیبانی‌شدهٔ فعلی برای ID عبارت‌اند از:

```js
//لوکیتور css
const button = await $('#someid')
//لوکیتور xpath
const button = await $('//*[@id="someid"]')
//راهبرد id
// نکته: فقط در Appium یا فریم‌ورک‌های مشابهی که از راهبرد لوکیتور "ID" پشتیبانی می‌کنند کار می‌کند
const button = await $('id=resource-id/iosname')
```

## تابع JS {#js-function}

همچنین می‌توانید از توابع جاوااسکریپت برای دریافت عناصر با استفاده از APIهای بومی وب استفاده کنید. البته این کار را فقط در یک زمینهٔ وب (مثلاً `browser`، یا زمینهٔ وب در موبایل) می‌توانید انجام دهید.

با فرض ساختار HTML زیر:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

می‌توانید عنصر هم‌نیای `#elem` را به شکل زیر جستجو کنید:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## انتخابگرهای عمیق {#deep-selectors}

:::warning

از نسخهٔ `v9` در WebdriverIO دیگر نیازی به این انتخابگر خاص نیست، زیرا WebdriverIO به‌طور خودکار برای شما به Shadow DOM نفوذ می‌کند. توصیه می‌شود با حذف `>>>` از ابتدای این انتخابگر، استفاده از آن را کنار بگذارید.

:::

در یک نشست WebDriver BiDi، `$` و `$$` درون هر shadow root باز را جستجو می‌کنند: rootهایی که با `attachShadow()` ایجاد شده‌اند و shadow rootهای اعلانی (`<template shadowrootmode="open">`) که صفحه یا `setHTMLUnsafe()` به سند اضافه می‌کند. آن‌ها درون یک shadow root اعلانی بسته، یا درون یک shadow root اعلانی که `setHTMLUnsafe()` در عنصری ایجاد می‌کند که هنوز در سند نیست، جستجو نمی‌کنند. برای این موارد، از [`shadow$`](https://webdriver.io/docs/api/element/shadow$) روی عنصر میزبان استفاده کنید.

بسیاری از اپلیکیشن‌های فرانت‌اند به‌شدت به عناصر دارای [shadow DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM) متکی هستند. از نظر فنی، جستجوی عناصر درون shadow DOM بدون راه‌حل‌های جانبی غیرممکن است. [`shadow$`](https://webdriver.io/docs/api/element/shadow$) و [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$) چنین راه‌حل‌هایی بودند که [محدودیت‌های](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow) خود را داشتند. با انتخابگر عمیق اکنون می‌توانید تمام عناصر درون هر shadow DOM را با استفاده از دستور جستجوی معمول پیدا کنید.

فرض کنید اپلیکیشنی با ساختار زیر داریم:

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

با این انتخابگر می‌توانید عنصر `<button />` را که درون یک shadow DOM دیگر تودرتو شده است جستجو کنید، برای مثال:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## انتخابگرهای موبایل {#mobile-selectors}

برای تست موبایل هیبریدی، مهم است که سرور اتوماسیون پیش از اجرای دستورها در *زمینهٔ* (context) درست قرار داشته باشد. برای خودکارسازی ژست‌ها، درایور در حالت ایدئال باید روی زمینهٔ بومی (native) تنظیم شود. اما برای انتخاب عناصر از DOM، درایور باید روی زمینهٔ webview پلتفرم تنظیم شود. *تنها در این صورت* می‌توان از روش‌های ذکرشده در بالا استفاده کرد.

برای تست موبایل بومی، جابه‌جایی بین زمینه‌ها وجود ندارد، زیرا باید از راهبردهای موبایل استفاده کنید و مستقیماً از فناوری اتوماسیون زیربنایی دستگاه بهره ببرید. این به‌ویژه زمانی مفید است که یک تست به کنترل دقیق‌تری بر یافتن عناصر نیاز دارد.

### Android UiAutomator {#android-uiautomator}

فریم‌ورک UI Automator اندروید روش‌های متعددی برای یافتن عناصر ارائه می‌دهد. می‌توانید از [API مربوط به UI Automator](https://developer.android.com/tools/testing-support-library/index.html#uia-apis)، به‌ویژه [کلاس UiSelector](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector) برای یافتن عناصر استفاده کنید. در Appium شما کد Java را به‌صورت یک رشته به سرور ارسال می‌کنید، که آن را در محیط اپلیکیشن اجرا کرده و عنصر یا عناصر را برمی‌گرداند.

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher و ViewMatcher (فقط Espresso) {#android-datamatcher-and-viewmatcher-espresso-only}

راهبرد DataMatcher اندروید روشی برای یافتن عناصر با [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction) فراهم می‌کند

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

و به همین ترتیب [View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag (فقط Espresso) {#android-view-tag-espresso-only}

راهبرد view tag روشی آسان برای یافتن عناصر بر اساس [tag](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29) آن‌ها فراهم می‌کند.

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

هنگام خودکارسازی یک اپلیکیشن iOS، می‌توان از [فریم‌ورک UI Automation](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html) اپل برای یافتن عناصر استفاده کرد.

این [API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771) جاوااسکریپت متدهایی برای دسترسی به نما (view) و هر چیزی که روی آن قرار دارد ارائه می‌دهد.

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

همچنین می‌توانید از جستجوی predicate در iOS UI Automation در Appium برای پالایش بیشتر انتخاب عناصر استفاده کنید. برای جزئیات [اینجا](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md) را ببینید.

### رشته‌های predicate و class chainها در iOS XCUITest {#ios-xcuitest-predicate-strings-and-class-chains}

در iOS 10 و بالاتر (با استفاده از درایور `XCUITest`)، می‌توانید از [رشته‌های predicate](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules) استفاده کنید:

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

و [class chainها](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules):

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### رشته‌های predicate و class chainها در Android UiAutomator2 {#android-uiautomator2-predicate-strings-and-class-chains}

با `appium-uiautomator2-driver` نسخهٔ 10.2.0 و بالاتر، می‌توانید از راهبرد لوکیتور `-android predicate string` استفاده کنید:

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

و با `appium-uiautomator2-driver` نسخهٔ 10.1.0 و بالاتر، از راهبرد لوکیتور `-android class chain`:

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

راهبرد لوکیتور `accessibility id` برای خواندن یک شناسهٔ یکتا برای یک عنصر رابط کاربری طراحی شده است. مزیت آن این است که در طول بومی‌سازی یا هر فرایند دیگری که ممکن است متن را تغییر دهد، تغییر نمی‌کند. علاوه بر این، اگر عناصری که از نظر عملکردی یکسان هستند accessibility id یکسانی داشته باشند، می‌تواند در ایجاد تست‌های چندسکویی کمک کند.

- برای iOS این همان `accessibility identifier` است که اپل [اینجا](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html) شرح داده است.
- برای اندروید، `accessibility id` به `content-description` عنصر نگاشت می‌شود، همان‌طور که [اینجا](https://developer.android.com/training/accessibility/accessible-app.html) توضیح داده شده است.

برای هر دو پلتفرم، دریافت یک عنصر (یا چند عنصر) بر اساس `accessibility id` معمولاً بهترین روش است. همچنین این روش بر راهبرد منسوخ‌شدهٔ `name` ترجیح دارد.

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### نام کلاس {#class-name}

راهبرد `class name` یک `string` است که نمایانگر یک عنصر رابط کاربری در نمای فعلی است.

- برای iOS این نام کامل یک [کلاس UIAutomation](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html) است و با `UIA-` آغاز می‌شود، مانند `UIATextField` برای یک فیلد متنی. مرجع کامل را می‌توانید [اینجا](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation) بیابید.
- برای اندروید این نام کاملاً مشخص (fully qualified) یک [کلاس](https://developer.android.com/reference/android/widget/package-summary.html) [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator) است، مانند `android.widget.EditText` برای یک فیلد متنی. مرجع کامل را می‌توانید [اینجا](https://developer.android.com/reference/android/widget/package-summary.html) بیابید.
- برای Youi.tv این نام کامل یک کلاس Youi.tv است و با `CYI-` آغاز می‌شود، مانند `CYIPushButtonView` برای یک عنصر دکمهٔ فشاری. مرجع کامل را می‌توانید در [صفحهٔ GitHub درایور You.i Engine](https://github.com/YOU-i-Labs/appium-youiengine-driver) بیابید.

```js
// مثال iOS
await $('UIATextField').click()
// مثال اندروید
await $('android.widget.DatePicker').click()
// مثال Youi.tv
await $('CYIPushButtonView').click()
```

## انتخابگرهای زنجیره‌ای {#chain-selectors}

اگر می‌خواهید در پرس‌وجوی خود دقیق‌تر باشید، می‌توانید انتخابگرها را تا زمانی که عنصر درست را پیدا کنید
به هم زنجیر کنید. اگر `element` را پیش از دستور اصلی خود فراخوانی کنید، WebdriverIO پرس‌وجو را از آن عنصر آغاز می‌کند.

برای مثال، اگر ساختار DOM زیر را داشته باشید:

```html
<div class="row">
  <div class="entry">
    <label>Product A</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product B</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product C</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
</div>
```

و بخواهید محصول B را به سبد خرید اضافه کنید، انجام این کار فقط با استفاده از انتخابگر CSS دشوار خواهد بود.

با زنجیره‌سازی انتخابگرها، کار بسیار آسان‌تر است. کافی است عنصر مورد نظر را گام‌به‌گام محدود کنید:

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### انتخابگر تصویر Appium {#appium-image-selector}

با استفاده از راهبرد لوکیتور `-image`، می‌توان یک فایل تصویری را که نمایانگر عنصری است که می‌خواهید به آن دسترسی داشته باشید، به Appium ارسال کرد.

قالب‌های فایل پشتیبانی‌شده: `jpg,png,gif,bmp,svg`

مرجع کامل را می‌توانید [اینجا](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md) بیابید.

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**نکته**: نحوهٔ کار Appium با این انتخابگر به این صورت است که به‌طور داخلی یک اسکرین‌شات (از اپ) می‌گیرد و از انتخابگر تصویر ارائه‌شده
برای بررسی اینکه آیا عنصر در آن اسکرین‌شات (اپ) یافت می‌شود یا نه استفاده می‌کند.

توجه داشته باشید که Appium ممکن است اندازهٔ اسکرین‌شات (اپ) گرفته‌شده را تغییر دهد تا با اندازهٔ CSS صفحهٔ (اپ) شما مطابقت داشته باشد (این اتفاق
در آیفون‌ها و همچنین در دستگاه‌های Mac با نمایشگر Retina رخ می‌دهد، زیرا DPR بزرگ‌تر از ۱ است). این باعث می‌شود تطابقی پیدا نشود، زیرا
انتخابگر تصویر ارائه‌شده ممکن است از اسکرین‌شات اصلی گرفته شده باشد.
می‌توانید این مشکل را با به‌روزرسانی تنظیمات سرور Appium برطرف کنید؛ برای تنظیمات، [مستندات Appium](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings)
و برای توضیح مفصل، [این نظر](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579) را ببینید.

## انتخابگرهای React {#react-selectors}

WebdriverIO روشی برای انتخاب کامپوننت‌های React بر اساس نام کامپوننت فراهم می‌کند. برای این کار، دو دستور در اختیار دارید: `react$` و `react$$`.

این دستورها به شما امکان می‌دهند کامپوننت‌ها را از [React VirtualDOM](https://reactjs.org/docs/faq-internals.html) انتخاب کنید و (بسته به تابعی که استفاده می‌شود) یا یک Element منفرد WebdriverIO یا آرایه‌ای از عناصر را برگردانید.

**نکته**: دستورهای `react$` و `react$$` از نظر عملکرد مشابه هستند، با این تفاوت که `react$$` *همهٔ* نمونه‌های منطبق را به‌صورت آرایه‌ای از عناصر WebdriverIO برمی‌گرداند و `react$` اولین نمونهٔ یافت‌شده را برمی‌گرداند.

این دستورها با React نسخهٔ ۱۶ تا ۱۹، برای اپلیکیشنی که با `createRoot` یا با `ReactDOM.render` آغاز می‌شود، کار می‌کنند. آن‌ها کامپوننت‌های رندر فعلی را می‌خوانند، بنابراین کامپوننت‌هایی را که یک تغییر state اضافه کرده نیز پیدا می‌کنند. اگر React هنوز یک root از صفحه را رندر نکرده باشد، تا ۵ ثانیه برای آن صبر می‌کنند.

#### مثال پایه {#basic-example}

```jsx
// index.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'

function MyComponent() {
    return (
        <div>
            MyComponent
        </div>
    )
}

function App() {
    return (<MyComponent />)
}

createRoot(document.querySelector('#root')).render(<App />)
```

در کد بالا یک نمونهٔ ساده از `MyComponent` درون اپلیکیشن وجود دارد که React آن را درون یک عنصر HTML با `id="root"` رندر می‌کند.

با دستور `browser.react$` می‌توانید یک نمونه از `MyComponent` را انتخاب کنید:

```js
const myCmp = await browser.react$('MyComponent')
```

اکنون که عنصر WebdriverIO را در متغیر `myCmp` ذخیره کرده‌اید، می‌توانید دستورهای عنصر را روی آن اجرا کنید.

#### فیلتر کردن کامپوننت‌ها {#filtering-components}

می‌توانید انتخاب خود را بر اساس props و/یا state کامپوننت فیلتر کنید. برای این کار، `props` و/یا `state` را در آرگومان دوم دستور ارسال کنید.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent(props) {
    return (
        <div>
            Hello { props.name || 'World' }!
        </div>
    )
}

function App() {
    return (
        <div>
            <MyComponent name="WebdriverIO" />
            <MyComponent />
        </div>
    )
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

اگر می‌خواهید نمونه‌ای از `MyComponent` را انتخاب کنید که prop `name` آن برابر `WebdriverIO` است، می‌توانید دستور را به این شکل اجرا کنید:

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

اگر می‌خواستید انتخاب خود را بر اساس state فیلتر کنید، دستور `browser` چیزی شبیه به این خواهد بود:

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

یک فیلتر زمانی تطبیق پیدا می‌کند که هر یک از کلیدهای آن که کامپوننت نیز دارد، مطابقت داشته باشد. کلیدی که کامپوننت ندارد نادیده گرفته می‌شود. یک شیء تودرتو به همین شکل تطبیق پیدا می‌کند و یک آرایه زمانی تطبیق پیدا می‌کند که حداقل یک مقدار مشترک با آرایهٔ کامپوننت داشته باشد. `null`، `false` و `0` با همان مقدار تطبیق پیدا می‌کنند. برای یک کامپوننت تابعی دارای hook، state همان state اولین hook (`useState` یا `useReducer`) است: اگر اولین hook، hook دیگری مانند `useRef` باشد، فیلتر state تطبیق پیدا نمی‌کند. با وجود هر دوی `props` و `state`، کامپوننت باید با هر دو مطابقت داشته باشد.

#### قواعد انتخابگر {#selector-rules}

- `*` با یک یا چند کاراکتر مطابقت دارد: `browser.react$$('My*')` کامپوننت‌های `MyComponent` و `MyOtherComponent` را پیدا می‌کند.
- نام‌هایی که با فاصله از هم جدا شده‌اند، کامپوننتی درون کامپوننت دیگر را پیدا می‌کنند: `browser.react$$('List Item')` هر `Item` درون یک `List` را پیدا می‌کند.
- نام یک کامپوننت، `displayName` آن یا در غیر این صورت نام تابع یا کلاس آن است. یک کامپوننت `React.memo` نام تابع خود را دارد (بیلد توسعهٔ React 17 همچنین `displayName` شیء memo را به آن می‌دهد). یک کامپوننت `React.forwardRef` هیچ نامی ندارد، مگر اینکه `displayName` داشته باشد.
- برای یک کامپوننت مرتبه‌بالا با نامی مانند `withRouter(MyComponent)`، نام درون پرانتز استفاده می‌شود: `MyComponent`.
- بدون محدودهٔ عنصر، دستورها تمام rootهای React صفحه را به ترتیب سند جستجو می‌کنند، از جمله rootهای درون rootهای دیگر و rootهای درون shadow rootهای باز. `react$` اولین مورد منطبق را برمی‌گرداند. برای جستجو فقط در یک root، دستور را روی container آن یا روی یک عنصر از آن root فراخوانی کنید: `$('#other-root').react$$('MyComponent')`.
- نتایج root به root می‌آیند. در هر root، آن‌ها به ترتیب درخت کامپوننت، سطح به سطح، و نه به ترتیب سند، می‌آیند. `react$$` هر گرهٔ DOM را فقط یک بار برمی‌گرداند.
- برای اپلیکیشنی درون یک فریم، دستور را روی browsing context فریم یا روی یک عنصر از فریم فراخوانی کنید: `(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`.

محدودیت‌های شناخته‌شده:

- کامپوننتی که فقط متن رندر می‌کند، یک گرهٔ متنی برمی‌گرداند. با WebDriver Classic، یک گرهٔ متنی قابل بازگرداندن نیست و دستور با خطای `javascript error: circular reference` شکست می‌خورد.
- در حالی که React یک مرز `Suspense` از یک صفحهٔ رندرشده در سرور را hydrate می‌کند، کامپوننت‌های درون آن هنوز وجود ندارند. صبر کنید تا hydrate شدن صفحه تمام شود.

#### کار با `React.Fragment` {#dealing-with-reactfragment}

هنگام استفاده از دستور `react$` برای انتخاب [fragmentهای](https://reactjs.org/docs/fragments.html) React، WebdriverIO اولین فرزند آن کامپوننت را به‌عنوان گرهٔ کامپوننت برمی‌گرداند. اگر از `react$$` استفاده کنید، آرایه‌ای شامل تمام گره‌های HTML درون fragmentهایی که با انتخابگر مطابقت دارند دریافت خواهید کرد.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent() {
    return (
        <React.Fragment>
            <div>
                MyComponent
            </div>
            <div>
                MyComponent
            </div>
        </React.Fragment>
    )
}

function App() {
    return (<MyComponent />)
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

با توجه به مثال بالا، دستورها به این شکل کار می‌کنند:

```js
await browser.react$('MyComponent') // عنصر WebdriverIO مربوط به اولین <div /> را برمی‌گرداند
await browser.react$$('MyComponent') // عناصر WebdriverIO مربوط به آرایهٔ [<div />, <div />] را برمی‌گرداند
```

**نکته:** اگر چند نمونه از `MyComponent` داشته باشید و از `react$$` برای انتخاب این کامپوننت‌های fragment استفاده کنید، یک آرایهٔ تک‌بعدی از تمام گره‌ها به شما برگردانده می‌شود. به عبارت دیگر، اگر ۳ نمونه از `<MyComponent />` داشته باشید، آرایه‌ای با شش عنصر WebdriverIO به شما برگردانده می‌شود.

## راهبردهای انتخابگر سفارشی {#custom-selector-strategies}


اگر اپلیکیشن شما به روش خاصی برای دریافت عناصر نیاز دارد، می‌توانید خودتان یک راهبرد انتخابگر سفارشی تعریف کنید که با `custom$` و `custom$$` قابل استفاده باشد. برای این کار، راهبرد خود را یک بار در ابتدای تست، مثلاً در یک hook از نوع `before`، ثبت کنید:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

با فرض قطعه‌کد HTML زیر:

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

سپس با فراخوانی زیر از آن استفاده کنید:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**نکته:** این فقط در یک محیط وب کار می‌کند که در آن دستور [`execute`](/docs/api/browser/execute) قابل اجرا باشد.