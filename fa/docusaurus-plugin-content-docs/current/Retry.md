---
id: retry
title: تکرار تست‌های ناپایدار
description: "تست‌های ناپایدار را در Mocha، Jasmine یا Cucumber مجدداً اجرا کنید، کل فایل‌های spec را دوباره اجرا کنید و یک تست خاص را چندین بار اجرا کنید تا ناپایداری را شناسایی کنید."
---

شما می‌توانید با testrunner در WebdriverIO تست‌های خاصی را که به دلایلی مانند شبکه ناپایدار یا شرایط رقابتی (race conditions) ناپایدار از آب درمی‌آیند، مجدداً اجرا کنید. (با این حال، توصیه نمی‌شود که در صورت ناپایدار شدن تست‌ها، صرفاً تعداد اجرای مجدد را افزایش دهید!)

## اجرای مجدد suiteها در Mocha {#rerun-suites-in-mocha}

از نسخه ۳ Mocha، می‌توانید کل test suiteها (همه چیز داخل یک بلوک `describe`) را مجدداً اجرا کنید. اگر از Mocha استفاده می‌کنید، بهتر است از این مکانیزم تکرار به جای پیاده‌سازی WebdriverIO استفاده کنید که فقط امکان اجرای مجدد بلوک‌های تست خاص (همه چیز داخل یک بلوک `it`) را فراهم می‌کند. برای استفاده از متد `this.retries()`، بلوک suite یعنی `describe` باید از یک تابع unbound یعنی `function(){}` به جای تابع پیکانی (fat arrow) `() => {}` استفاده کند، همان‌طور که در [مستندات Mocha](https://mochajs.org/#arrow-functions) توضیح داده شده است. با استفاده از Mocha همچنین می‌توانید تعداد تکرار را برای همه specها با استفاده از `mochaOpts.retries` در فایل `wdio.conf.js` خود تنظیم کنید.

در اینجا یک مثال آورده شده است:

```js
describe('retries', function () {
    // همه تست‌های این suite را حداکثر ۴ بار تکرار کن
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // مشخص کن که این تست فقط حداکثر ۲ بار تکرار شود
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## اجرای مجدد تست‌های تکی در Jasmine یا Mocha {#rerun-single-tests-in-jasmine-or-mocha}

برای اجرای مجدد یک بلوک تست خاص، کافی است تعداد اجراهای مجدد را به عنوان آخرین پارامتر بعد از تابع بلوک تست قرار دهید:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * specی که حداکثر ۴ بار اجرا می‌شود (۱ اجرای واقعی + ۳ اجرای مجدد)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // تعداد تکرارها را برمی‌گرداند
        // ...
    }, 3)
})
```

همین روش برای hookها نیز کار می‌کند:

```js
describe('my flaky app', () => {
    /**
     * hookی که حداکثر ۲ بار اجرا می‌شود (۱ اجرای واقعی + ۱ اجرای مجدد)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * specی که حداکثر ۴ بار اجرا می‌شود (۱ اجرای واقعی + ۳ اجرای مجدد)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // تعداد تکرارها را برمی‌گرداند
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

همین روش برای hookها نیز کار می‌کند:

```js
describe('my flaky app', () => {
    /**
     * hookی که حداکثر ۲ بار اجرا می‌شود (۱ اجرای واقعی + ۱ اجرای مجدد)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

اگر از Jasmine استفاده می‌کنید، پارامتر دوم برای timeout رزرو شده است. برای اعمال پارامتر تکرار، باید timeout را روی مقدار پیش‌فرض آن یعنی `jasmine.DEFAULT_TIMEOUT_INTERVAL` تنظیم کنید و سپس تعداد تکرار خود را اعمال کنید.

</TabItem>
</Tabs>

این مکانیزم تکرار فقط امکان تکرار hookها یا بلوک‌های تست تکی را فراهم می‌کند. اگر تست شما همراه با یک hook برای راه‌اندازی برنامه‌تان باشد، این hook اجرا نمی‌شود. [Mocha](https://mochajs.org/#retry-tests) تکرار بومی تست‌ها را ارائه می‌دهد که این رفتار را فراهم می‌کند، در حالی که Jasmine این قابلیت را ندارد. می‌توانید در hook `afterTest` به تعداد تکرارهای اجرا شده دسترسی داشته باشید.

در Mocha، همه تلاش‌های یک تست یا hook از timeout مشترک آن استفاده می‌کنند: Mocha تایمر را یک بار شروع می‌کند و زمانی که مجموع همه تلاش‌ها بیشتر از timeout طول بکشد، تست را ناموفق اعلام می‌کند. بنابراین این مکانیزم تست یا hookی را که ناموفق می‌شود (برای مثال یک assertion یا دستور ناموفق) تکرار می‌کند، اما تست یا hookی را که به timeout خود می‌رسد تکرار نمی‌کند، زیرا تلاش بعدی نمی‌تواند به موقع به پایان برسد. خطای timeout یک تست یا hook با تکرارهای WebdriverIO، تلاشی را که دچار timeout شده است نام می‌برد، برای مثال `(WDIO attempt 2/3)`. برای تست‌هایی که ممکن است دچار timeout شوند، از [تکرارهای Mocha](https://mochajs.org/#retry-tests) (`this.retries()`) استفاده کنید: Mocha هر تلاش را دوباره با یک timeout کامل اجرا می‌کند.

## اجرای مجدد در Cucumber {#rerunning-in-cucumber}

### اجرای مجدد کامل suiteها در Cucumber {#rerun-full-suites-in-cucumber}

برای cucumber >=6 می‌توانید گزینه پیکربندی [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) را همراه با پارامتر اختیاری `retryTagFilter` ارائه دهید تا همه یا برخی از سناریوهای ناموفق شما تکرارهای اضافی دریافت کنند تا زمانی که موفق شوند.

### اجرای مجدد Step Definitionها در Cucumber {#rerun-step-definitions-in-cucumber}

برای تعریف نرخ اجرای مجدد برای step definitionهای خاص، کافی است یک گزینه retry به آن اعمال کنید، مانند:

```js
export default function () {
    /**
     * step definitionی که حداکثر ۳ بار اجرا می‌شود (۱ اجرای واقعی + ۲ اجرای مجدد)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

اجراهای مجدد فقط می‌توانند در فایل step definitionهای شما تعریف شوند، هرگز در فایل feature شما.

## افزودن تکرار به ازای هر فایل spec {#add-retries-on-a-per-specfile-basis}

پیش از این، فقط تکرارهای سطح تست و سطح suite در دسترس بودند که در بیشتر موارد کافی هستند.

اما در هر تستی که شامل state باشد (مانند روی یک سرور یا در یک پایگاه داده)، ممکن است state پس از اولین شکست تست نامعتبر باقی بماند. هر تکرار بعدی ممکن است به دلیل state نامعتبری که با آن شروع می‌شود، هیچ شانسی برای موفقیت نداشته باشد.

یک نمونه جدید `browser` برای هر فایل spec ایجاد می‌شود، که این را به مکانی ایده‌آل برای hook کردن و راه‌اندازی هر state دیگری (سرور، پایگاه‌های داده) تبدیل می‌کند. تکرار در این سطح به این معناست که کل فرایند راه‌اندازی به سادگی تکرار خواهد شد، درست مانند اینکه برای یک فایل spec جدید باشد.

فریم‌ورک Vitest گزینه `specFileRetries` را نادیده می‌گیرد: از `vitestOpts.retry` استفاده کنید.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * تعداد دفعاتی که کل فایل spec در صورت شکست کلی آن تکرار می‌شود
     */
    specFileRetries: 1,
    /**
     * تأخیر بر حسب ثانیه بین تلاش‌های تکرار فایل spec
     */
    specFileRetriesDelay: 0,
    /**
     * فایل‌های spec تکرار شده در ابتدای صف قرار می‌گیرند و بلافاصله تکرار می‌شوند
     */
    specFileRetriesDeferred: false
}
```

## اجرای یک تست خاص به دفعات متعدد {#run-a-specific-test-multiple-times}

این کار به جلوگیری از ورود تست‌های ناپایدار به کدبیس کمک می‌کند. با افزودن گزینه cli `--repeat`، specها یا suiteهای مشخص شده N بار اجرا می‌شوند. هنگام استفاده از این فلگ cli، فلگ `--spec` یا `--suite` نیز باید مشخص شود.

هنگام افزودن تست‌های جدید به یک کدبیس، به ویژه از طریق یک فرایند CI/CD، ممکن است تست‌ها موفق شوند و merge شوند اما بعداً ناپایدار شوند. این ناپایداری می‌تواند ناشی از عوامل متعددی مانند مشکلات شبکه، بار سرور، اندازه پایگاه داده و غیره باشد. استفاده از فلگ `--repeat` در فرایند CD/CD شما می‌تواند به شناسایی این تست‌های ناپایدار پیش از merge شدن آن‌ها به کدبیس اصلی کمک کند.

یک استراتژی قابل استفاده این است که تست‌های خود را به طور معمول در فرایند CI/CD اجرا کنید، اما اگر تست جدیدی معرفی می‌کنید، می‌توانید مجموعه دیگری از تست‌ها را با spec جدید مشخص شده در `--spec` همراه با `--repeat` اجرا کنید تا تست جدید x بار اجرا شود. اگر تست در هر یک از این دفعات ناموفق شود، تست merge نخواهد شد و باید بررسی شود که چرا ناموفق بوده است.

```sh
# این دستور spec مربوط به example.e2e.js را ۵ بار اجرا می‌کند
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```