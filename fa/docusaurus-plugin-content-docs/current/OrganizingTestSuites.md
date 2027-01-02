---
id: organizingsuites
title: سازماندهی مجموعه تست
description: "یک مجموعه تست در حال رشد را با اشتراک‌گذاری فایل‌های پیکربندی، گروه‌بندی specها در suiteها، اجرای ترتیبی specها و شامل یا مستثنی کردن تست‌ها سازماندهی کنید."
---

با رشد پروژه‌ها، ناگزیر تست‌های یکپارچه‌سازی بیشتر و بیشتری اضافه می‌شوند. این امر زمان build را افزایش داده و بهره‌وری را کاهش می‌دهد.

برای جلوگیری از این مشکل، باید تست‌های خود را به صورت موازی اجرا کنید. WebdriverIO از قبل هر spec (یا _فایل feature_ در Cucumber) را به صورت موازی در یک session واحد تست می‌کند. به طور کلی، سعی کنید در هر فایل spec فقط یک ویژگی واحد را تست کنید. سعی کنید تعداد تست‌ها در یک فایل نه خیلی زیاد باشد و نه خیلی کم. (با این حال، هیچ قانون طلایی در اینجا وجود ندارد.)

هنگامی که تست‌های شما چندین فایل spec داشته باشند، باید اجرای همزمان تست‌هایتان را آغاز کنید. برای این کار، ویژگی `maxInstances` را در فایل پیکربندی خود تنظیم کنید. WebdriverIO به شما اجازه می‌دهد تست‌های خود را با حداکثر همزمانی اجرا کنید—به این معنی که مهم نیست چند فایل و تست دارید، همه آن‌ها می‌توانند به صورت موازی اجرا شوند. (این همچنان تابع محدودیت‌های خاصی است، مانند CPU رایانه شما، محدودیت‌های همزمانی و غیره.)

> فرض کنید ۳ capability مختلف (Chrome، Firefox و Safari) دارید و `maxInstances` را روی `1` تنظیم کرده‌اید. اجراکننده تست WDIO سه پروسس ایجاد خواهد کرد. بنابراین، اگر ۱۰ فایل spec داشته باشید و `maxInstances` را روی `10` تنظیم کنید، _همه_ فایل‌های spec به طور همزمان تست خواهند شد و ۳۰ پروسس ایجاد می‌شود.

می‌توانید ویژگی `maxInstances` را به صورت سراسری تعریف کنید تا این مشخصه برای همه مرورگرها تنظیم شود.

اگر WebDriver grid خود را اجرا می‌کنید، ممکن است (برای مثال) ظرفیت بیشتری برای یک مرورگر نسبت به مرورگر دیگر داشته باشید. در این صورت، می‌توانید `maxInstances` را در شیء capability خود _محدود_ کنید:

```js
// wdio.conf.js
export const config = {
    // ...
    // set maxInstance for all browser
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstances can get overwritten per capability. So if you have an in-house WebDriver
        // grid with only 5 firefox instance available you can make sure that not more than
        // 5 instance gets started at a time.
        browserName: 'chrome'
    }],
    // ...
}
```

برای اینکه تست‌های *داخل* یک فایل spec را نیز به طور همزمان، هر کدام در پنجره مرورگر مخصوص به خود، اجرا کنید، به [تست‌های موازی در یک فایل Spec](./ParallelTests.md) مراجعه کنید.

## ارث‌بری از فایل پیکربندی اصلی {#inherit-from-main-config-file}

اگر مجموعه تست خود را در چندین محیط (مثلاً dev و integration) اجرا می‌کنید، استفاده از چندین فایل پیکربندی ممکن است به مدیریت‌پذیر ماندن امور کمک کند.

مشابه [مفهوم page object](pageobjects)، اولین چیزی که نیاز دارید یک فایل پیکربندی اصلی است. این فایل شامل تمام پیکربندی‌هایی است که بین محیط‌ها به اشتراک می‌گذارید.

سپس برای هر محیط یک فایل پیکربندی دیگر ایجاد کنید و پیکربندی اصلی را با پیکربندی‌های مخصوص هر محیط تکمیل کنید:

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// have main config file as default but overwrite environment specific information
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // more caps defined here
        // ...
    ],

    // run tests on sauce instead locally
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// add an additional reporter
config.reporters.push('allure')
```

## گروه‌بندی Specهای تست در Suiteها {#grouping-test-specs-in-suites}

می‌توانید specهای تست را در suiteها گروه‌بندی کنید و به جای اجرای همه آن‌ها، فقط suiteهای خاصی را اجرا کنید.

ابتدا suiteهای خود را در پیکربندی WDIO تعریف کنید:

```js
// wdio.conf.js
export const config = {
    // define all tests
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // define specific suites
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

اکنون، اگر بخواهید فقط یک suite واحد را اجرا کنید، می‌توانید نام suite را به عنوان آرگومان CLI ارسال کنید:

```sh
wdio wdio.conf.js --suite login
```

یا چندین suite را به طور همزمان اجرا کنید:

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## گروه‌بندی Specهای تست برای اجرای ترتیبی {#grouping-test-specs-to-run-sequentially}

همان‌طور که در بالا توضیح داده شد، اجرای همزمان تست‌ها مزایایی دارد. با این حال، مواردی وجود دارد که گروه‌بندی تست‌ها برای اجرای ترتیبی در یک instance واحد مفید خواهد بود. نمونه‌های این موضوع عمدتاً مواردی هستند که هزینه راه‌اندازی بالایی وجود دارد، مانند transpile کردن کد یا آماده‌سازی instanceهای ابری، اما مدل‌های استفاده پیشرفته‌ای نیز وجود دارند که از این قابلیت بهره می‌برند.

برای گروه‌بندی تست‌ها جهت اجرا در یک instance واحد، آن‌ها را به صورت یک آرایه در تعریف specs مشخص کنید.

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
در مثال بالا، تست‌های 'test_login.js'، 'test_product_order.js' و 'test_checkout.js' به صورت ترتیبی در یک instance واحد اجرا می‌شوند و هر یک از تست‌های "test_b*" به صورت همزمان در instanceهای جداگانه اجرا خواهند شد.

همچنین امکان گروه‌بندی specهای تعریف‌شده در suiteها وجود دارد، بنابراین اکنون می‌توانید suiteها را به این شکل نیز تعریف کنید:
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
و در این حالت تمام تست‌های suite "end2end" در یک instance واحد اجرا خواهند شد.

هنگام اجرای ترتیبی تست‌ها با استفاده از یک الگو، فایل‌های spec به ترتیب الفبایی اجرا می‌شوند

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

این کار فایل‌های منطبق با الگوی بالا را به ترتیب زیر اجرا می‌کند:

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## اجرای تست‌های انتخاب‌شده {#run-selected-tests}

در برخی موارد، ممکن است بخواهید فقط یک تست واحد (یا زیرمجموعه‌ای از تست‌ها) از suiteهای خود را اجرا کنید.

با پارامتر `--spec`، می‌توانید مشخص کنید کدام _suite_ (Mocha، Jasmine) یا _feature_ (Cucumber) باید اجرا شود. مسیر نسبت به دایرکتوری کاری فعلی شما resolve می‌شود.

برای مثال، برای اجرای فقط تست login خود:

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

یا چندین spec را به طور همزمان اجرا کنید:

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

اگر مقدار `--spec` به یک فایل spec خاص اشاره نکند، به جای آن برای فیلتر کردن نام فایل‌های spec تعریف‌شده در پیکربندی شما استفاده می‌شود.

برای اجرای تمام specهایی که کلمه "dialog" در نام فایل spec آن‌ها وجود دارد، می‌توانید از این دستور استفاده کنید:

```sh
wdio wdio.conf.js --spec dialog
```

توجه داشته باشید که هر فایل تست در یک پروسس اجراکننده تست واحد اجرا می‌شود. از آنجایی که ما فایل‌ها را از قبل اسکن نمی‌کنیم (برای اطلاعات درباره pipe کردن نام فایل‌ها به `wdio` به بخش بعدی مراجعه کنید)، شما _نمی‌توانید_ (برای مثال) از `describe.only` در بالای فایل spec خود استفاده کنید تا به Mocha دستور دهید فقط آن suite را اجرا کند.

این ویژگی به شما کمک می‌کند تا به همان هدف دست یابید.

هنگامی که گزینه `--spec` ارائه شود، هر الگویی را که توسط `specs` در پیکربندی یا `wdio:specs` یک capability تعریف شده باشد، بازنویسی می‌کند.

## مستثنی کردن تست‌های انتخاب‌شده {#exclude-selected-tests}

در صورت نیاز، اگر لازم است فایل(های) spec خاصی را از اجرا مستثنی کنید، می‌توانید از پارامتر `--exclude` (Mocha، Jasmine) یا feature (Cucumber) استفاده کنید.

برای مثال، برای مستثنی کردن تست login از اجرای تست:

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

یا چندین فایل spec را مستثنی کنید:

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

یا هنگام فیلتر کردن با استفاده از یک suite، یک فایل spec را مستثنی کنید:

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

هر مقدار `--exclude` به خودی خود یک مسیر یا یک کلیدواژه است، بنابراین می‌توانید آن‌ها را ترکیب کنید. مقداری که دارای `/`، `\` یا `*` باشد یک مسیر است. این مسیر ابتدا از پوشه کاری و سپس از پوشه فایل پیکربندی resolve می‌شود. مسیری که با هیچ فایلی منطبق نباشد یک خطا است، یا اگر یک کلیدواژه نیز ارسال کنید، یک هشدار خواهد بود.

هر مقدار دیگری، مانند `dialog` یا `login.js`، یک کلیدواژه است: نام فایل‌های spec تعریف‌شده در پیکربندی شما را فیلتر می‌کند.

برای مستثنی کردن تمام specهایی که کلمه "dialog" در نام فایل spec آن‌ها وجود دارد، می‌توانید از این دستور استفاده کنید:

```sh
wdio wdio.conf.js --exclude dialog
```

### مستثنی کردن کل یک Suite {#exclude-an-entire-suite}

همچنین می‌توانید کل یک suite را با نام آن مستثنی کنید. اگر مقدار exclusion با نام یک suite تعریف‌شده در پیکربندی شما مطابقت داشته باشد و شبیه مسیر فایل نباشد، کل آن suite نادیده گرفته می‌شود:

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

این دستور فقط suite `checkout` را اجرا می‌کند و suite `login` را به طور کامل نادیده می‌گیرد.

exclusionهای ترکیبی (suiteها و الگوهای spec) همان‌طور که انتظار می‌رود کار می‌کنند:

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

در این مثال، اگر `signup` نام یک suite تعریف‌شده باشد، آن suite مستثنی خواهد شد. الگوی `dialog` هر فایل spec که "dialog" در نام فایل آن وجود داشته باشد را فیلتر می‌کند.

:::note
اگر هم `--suite X` و هم `--exclude X` را مشخص کنید، exclusion اولویت دارد و suite `X` اجرا نخواهد شد.
:::

هنگامی که گزینه `--exclude` ارائه شود، جایگزین الگوهای `exclude` در پیکربندی می‌شود. `wdio:exclude` یک capability همچنان اعمال می‌شود.

## اجرای Suiteها و Specهای تست {#run-suites-and-test-specs}

اجرای کل یک suite همراه با specهای جداگانه.

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## اجرای چندین Spec تست خاص {#run-multiple-specific-test-specs}

گاهی اوقات لازم است&mdash;در زمینه یکپارچه‌سازی مداوم (continuous integration) و موارد دیگر&mdash;چندین مجموعه از specها را برای اجرا مشخص کنید. ابزار خط فرمان `wdio` در WebdriverIO نام فایل‌هایی را که از طریق pipe ارسال می‌شوند (از `find`، `grep` یا ابزارهای دیگر) می‌پذیرد.

نام فایل‌هایی که از طریق pipe ارسال می‌شوند، فهرست globها یا نام فایل‌های مشخص‌شده در فهرست `spec` پیکربندی را بازنویسی می‌کنند.

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**توجه:** این کار پرچم `--spec` را برای اجرای یک spec واحد_ بازنویسی نمی‌کند_._

## اجرای تست‌های خاص با MochaOpts {#running-specific-tests-with-mochaopts}

همچنین می‌توانید با ارسال یک آرگومان مخصوص mocha یعنی `--mochaOpts.grep` به CLI wdio، مشخص کنید کدام `suite|describe` و/یا `it|test` خاص را می‌خواهید اجرا کنید.

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**توجه:** Mocha تست‌ها را پس از اینکه اجراکننده تست WDIO instanceها را ایجاد کرد فیلتر می‌کند، بنابراین ممکن است ببینید چندین instance ایجاد می‌شوند اما در واقع اجرا نمی‌شوند._

## مستثنی کردن تست‌های خاص با MochaOpts {#exclude-specific-tests-with-mochaopts}

همچنین می‌توانید با ارسال یک آرگومان مخصوص mocha یعنی `--mochaOpts.invert` به CLI wdio، مشخص کنید کدام `suite|describe` و/یا `it|test` خاص را می‌خواهید مستثنی کنید. `--mochaOpts.invert` برعکس `--mochaOpts.grep` عمل می‌کند

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**توجه:** Mocha تست‌ها را پس از اینکه اجراکننده تست WDIO instanceها را ایجاد کرد فیلتر می‌کند، بنابراین ممکن است ببینید چندین instance ایجاد می‌شوند اما در واقع اجرا نمی‌شوند._

## توقف تست پس از شکست {#stop-testing-after-failure}

با گزینه `bail`، می‌توانید به WebdriverIO بگویید پس از شکست هر تستی، تست را متوقف کند.

این ویژگی در مجموعه‌های تست بزرگ مفید است، زمانی که از قبل می‌دانید build شما شکست خواهد خورد، اما می‌خواهید از انتظار طولانی یک اجرای کامل تست جلوگیری کنید.

گزینه `bail` یک عدد دریافت می‌کند که مشخص می‌کند چند شکست تست می‌تواند رخ دهد قبل از اینکه WebDriver کل اجرای تست را متوقف کند. مقدار پیش‌فرض `0` است، به این معنی که همیشه تمام specهای تستی را که پیدا کند اجرا می‌کند.

لطفاً برای اطلاعات بیشتر درباره پیکربندی bail به [صفحه گزینه‌ها](configuration) مراجعه کنید.
## سلسله‌مراتب گزینه‌های اجرا {#run-options-hierarchy}

هنگام اعلام اینکه کدام specها اجرا شوند، سلسله‌مراتب مشخصی وجود دارد که تعیین می‌کند کدام الگو اولویت دارد. در حال حاضر، نحوه کار به این صورت است، از بالاترین اولویت به پایین‌ترین:

> آرگومان CLI `--spec` > capability `wdio:specs` > پیکربندی `specs`
> آرگومان CLI `--exclude` > پیکربندی `exclude`. `wdio:exclude` یک capability همیشه اضافه می‌شود.

اگر فقط پارامتر پیکربندی داده شده باشد، برای همه capabilityها استفاده خواهد شد. با این حال، اگر الگو را در سطح capability تعریف کنید، به جای الگوی پیکربندی استفاده خواهد شد. در نهایت، هر الگوی spec که در خط فرمان تعریف شود، تمام الگوهای دیگر داده‌شده را بازنویسی می‌کند.

### استفاده از الگوهای spec تعریف‌شده در capability {#using-capability-defined-spec-patterns}

هنگامی که یک الگوی spec را در سطح capability تعریف می‌کنید، هر الگویی را که در سطح پیکربندی تعریف شده باشد بازنویسی می‌کند. این موضوع زمانی مفید است که نیاز به جداسازی تست‌ها بر اساس capabilityهای متمایز دستگاه دارید. در مواردی مانند این، استفاده از یک الگوی spec عمومی در سطح پیکربندی و الگوهای خاص‌تر در سطح capability مفیدتر است.

برای مثال، فرض کنید دو دایرکتوری داشتید، یکی برای تست‌های Android و دیگری برای تست‌های iOS.

فایل پیکربندی شما ممکن است الگو را برای تست‌های غیرمختص به دستگاه به این شکل تعریف کند:

```js
{
    specs: ['tests/general/**/*.js']
}
```

اما سپس، capabilityهای متفاوتی برای دستگاه‌های Android و iOS خود خواهید داشت، که الگوها می‌توانند به این شکل باشند:

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

اگر به هر دوی این capabilityها در فایل پیکربندی خود نیاز داشته باشید، دستگاه Android فقط تست‌های زیر فضای نام "android" را اجرا می‌کند و تست‌های iOS فقط تست‌های زیر فضای نام "ios" را اجرا می‌کنند!

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //config level specs will be used
        }
    ]
}
```