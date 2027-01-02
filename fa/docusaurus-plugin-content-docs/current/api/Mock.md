---
id: mock
title: شیء Mock
description: شیء mock نمایانگر یک mock شبکه است و اطلاعاتی درباره درخواست‌های منطبق با `url` و `filterOptions` داده‌شده در خود دارد.
---

شیء mock شیئی است که نمایانگر یک mock شبکه است و اطلاعاتی درباره درخواست‌هایی که با `url` و `filterOptions` داده‌شده منطبق بوده‌اند در خود دارد. این شیء را می‌توان با استفاده از دستور [`mock`](/docs/api/browser/mock) دریافت کرد.

:::info

توجه داشته باشید که استفاده از دستور `mock` نیازمند پشتیبانی از پروتکل Chrome DevTools است.
این پشتیبانی در صورتی فراهم است که تست‌ها را به‌صورت محلی در مرورگری مبتنی بر Chromium اجرا کنید یا
از Selenium Grid نسخه ۴ یا بالاتر استفاده کنید. این دستور را __نمی‌توان__ هنگام اجرای
تست‌های خودکار در فضای ابری استفاده کرد. اطلاعات بیشتر را در بخش [پروتکل‌های خودکارسازی](/docs/automationProtocols) بیابید.

:::

می‌توانید درباره mock کردن درخواست‌ها و پاسخ‌ها در WebdriverIO در راهنمای [Mockها و Spyها](/docs/mocksandspies) بیشتر بخوانید.

## Multi-remote {#multi-remote}

در یک مرورگر [multi-remote](/docs/multiremote)، دستور [`browser.mock()`](/docs/api/browser/mock) به‌جای این شیء، یک `MultiRemoteMock` برمی‌گرداند. `instances` نام مرورگرها را فهرست می‌کند و `getInstance(name)` شیء `Mock` مربوط به آن مرورگر را برمی‌گرداند. `respond()`، `restore()` و سایر متدهای زیر روی همه نمونه‌ها اجرا می‌شوند. `calls` روی mock هر نمونه باقی می‌ماند: `mock.getInstance('myChromeBrowser').calls`.

اگر `name` یکی از `instances` نباشد، `getInstance` خطای `Multi-remote object has no instance named "<name>"` را پرتاب می‌کند.

## ویژگی‌ها {#properties}

یک شیء mock دارای ویژگی‌های زیر است:

| نام | نوع | جزئیات |
| ---- | ---- | ------- |
| `url` | `String` | url ارسال‌شده به دستور mock |
| `filterOptions` | `Object` | گزینه‌های فیلتر منبع ارسال‌شده به دستور mock |
| `browser` | `Object` | [شیء Browser](/docs/api/browser) که برای دریافت شیء mock استفاده شده است. |
| `calls` | `Object[]` | اطلاعات درباره درخواست‌های منطبق مرورگر، شامل ویژگی‌هایی مانند `url`، `method`، `headers`، `initialPriority`، `referrerPolic`، `statusCode`، `responseHeaders` و `body` |

## متدها {#methods}

اشیاء mock دستورات مختلفی را ارائه می‌دهند که در بخش `mock` فهرست شده‌اند و به کاربران امکان می‌دهند رفتار درخواست یا پاسخ را تغییر دهند.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## رویدادها {#events}

شیء mock یک EventEmitter است و چند رویداد برای موارد استفاده شما منتشر می‌شود.

در اینجا فهرستی از رویدادها آمده است.

### `request` {#request}

این رویداد هنگام آغاز یک درخواست شبکه که با الگوهای mock منطبق است منتشر می‌شود. درخواست در callback رویداد ارسال می‌شود.

رابط Request:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

این رویداد زمانی منتشر می‌شود که پاسخ شبکه با [`respond`](/docs/api/mock/respond) یا [`respondOnce`](/docs/api/mock/respondOnce) بازنویسی شود. پاسخ در callback رویداد ارسال می‌شود.

رابط Response:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

این رویداد زمانی منتشر می‌شود که درخواست شبکه با [`abort`](/docs/api/mock/abort) یا [`abortOnce`](/docs/api/mock/abortOnce) لغو شود. Fail در callback رویداد ارسال می‌شود.

رابط Fail:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

این رویداد زمانی منتشر می‌شود که یک تطابق جدید اضافه شود، پیش از `continue` یا `overwrite`. Match در callback رویداد ارسال می‌شود.

رابط Match:
```ts
interface MatchEvent {
    url: string // URL درخواست (بدون fragment).
    urlFragment?: string // بخش fragment از URL درخواست‌شده که با hash شروع می‌شود، در صورت وجود.
    method: string // متد درخواست HTTP.
    headers: Record<string, string> // هدرهای درخواست HTTP.
    postData?: string // داده‌های درخواست HTTP POST.
    hasPostData?: boolean // زمانی true است که درخواست داده POST داشته باشد.
    mixedContentType?: MixedContentType // نوع export محتوای ترکیبی درخواست.
    initialPriority: ResourcePriority // اولویت درخواست منبع در زمان ارسال درخواست.
    referrerPolicy: ReferrerPolicy // سیاست referrer درخواست، طبق تعریف در https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // آیا از طریق link preload بارگذاری شده است.
    body: string | Buffer | JsonCompatible // بدنه پاسخ منبع واقعی.
    responseHeaders: Record<string, string> // هدرهای پاسخ HTTP.
    statusCode: number // کد وضعیت پاسخ HTTP.
    mockedResponse?: string | Buffer // اگر mockِ منتشرکننده رویداد، پاسخ آن را نیز تغییر داده باشد.
}
```

### `continue` {#continue}

این رویداد زمانی منتشر می‌شود که پاسخ شبکه نه بازنویسی شده و نه قطع شده باشد، یا اگر پاسخ قبلاً توسط mock دیگری ارسال شده باشد. `requestId` در callback رویداد ارسال می‌شود.

## کدام mock به یک درخواست پاسخ می‌دهد {#which-mock-answers-a-request}

چند mock می‌توانند با یک درخواست منطبق باشند. در هر مرحله از درخواست (پیش از ارسال درخواست، و هنگام شروع پاسخ)، یک mock به ترتیب زیر روی آن عمل می‌کند:

1. mockی که عملی انجام می‌دهد (`respond`، `abort`، `request`) بر mockی که فقط اجازه عبور درخواست را می‌دهد برتری دارد، مانند یک spy یا mockی که فراخوانی‌های `once` خود را مصرف کرده است.
2. mockِ یک تب یا یک تست موازی بر mockِ سراسری session که از `browser.mock()` ایجاد شده برتری دارد.
3. mockی که زودتر ایجاد شده برنده است.

سایر mockها برای این درخواست رویداد `continue` را منتشر می‌کنند. یک `abort()` که کنار می‌کشد و درخواست را هنگام شروع پاسخ ناموفق می‌کند، به‌جای آن `fail` را منتشر می‌کند.

هر مرحله برنده مخصوص به خود را دارد، بنابراین دو mock می‌توانند روی یک درخواست عمل کنند. برای مثال، بازنویسی `request()` یک تب می‌تواند درخواست را تغییر دهد و سپس یک `respond()` سراسری session می‌تواند پاسخ را جایگزین کند.

`browser.mock()` تنها زمانی یک mock موجود را جایگزین می‌کند که تعریف URL و دامنه (سراسری session، تب یا تست موازی) یکسان باشند.

اگر یک mock منتظر پاسخ بماند (برای مثال با فیلتر `statusCode`) و پاسخ منطبق نباشد، در Chrome mock بعدی به همین ترتیب پاسخ می‌دهد. در Firefox، mockی که منتظر پاسخ است پس از خروج درخواست نمی‌تواند body ارسال کند. این mock به mockی که زودتر پاسخ می‌دهد واگذار می‌کند و WebdriverIO برای هر چنین mockی یک هشدار ثبت می‌کند.

mockی که پیش از ارسال درخواست کنار می‌کشد، اجازه می‌دهد درخواست به سرور برسد. بازنویسی `request()` یا `redirect()` آن روی این درخواست اعمال نمی‌شود. این موضوع برای `abort()` و برای `respond()` با `fetchResponse: false` نیز صادق است. وقتی چنین `respond()`ی در مرحله پاسخ، پاسخ می‌دهد، وضعیت 200 یا گزینه `statusCode` خود را ارسال می‌کند. در Firefox، نمی‌تواند در مرحله پاسخ body ارسال کند، بنابراین پاسخ واقعی عبور می‌کند. در Chrome، یک `abort()` سراسری session که به mockی منتظر پاسخ واگذار می‌کند، تنها پس از پاسخ سرور، و فقط زمانی که پاسخ با فیلتر آن mock منطبق نباشد، درخواست را ناموفق می‌کند. همین واگذاری بین دو mock از نوع `browser.mock()` نیز زمانی که mock قدیمی‌تر منتظر پاسخ است اعمال می‌شود. در Firefox، `abort()` پیش از ارسال درخواست برنده می‌شود.

اگر یک تابع فیلتر یا یک handler رویداد `request` از یک mock منطبق خطا پرتاب کند، WebdriverIO خطا را ثبت کرده و درخواست را ناموفق می‌کند.

این ترتیب برای mockهای یک شیء browser اعمال می‌شود. دو کلاینت `attach()` از یک session آن را به اشتراک نمی‌گذارند: mockِ یک کلاینت به mockِ کلاینت دیگر واگذار نمی‌کند. اما یک `browser.mock()` با همان تعریف URL روی یک کلاینت، mockِ کلاینت دیگر را جایگزین می‌کند، زیرا هر دو کلاینت از یک session استفاده می‌کنند.

## مثال‌ها {#examples}

به‌دست آوردن تعداد درخواست‌های در انتظار:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // مهم است که همه درخواست‌ها منطبق شوند، در غیر این صورت مقدار حاصل می‌تواند بسیار گیج‌کننده باشد.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

پرتاب خطا هنگام شکست شبکه با کد 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // در اینجا منتظر می‌مانیم، زیرا برخی درخواست‌ها ممکن است هنوز در انتظار باشند
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

تشخیص اینکه آیا مقدار respond مربوط به mock استفاده شده است یا خیر:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // برای اولین درخواست به '**/foo/**' فعال می‌شود
}).on('continue', () => {
    // برای بقیه درخواست‌ها به '**/foo/**' فعال می‌شود
})

secondMock.on('continue', () => {
    // برای اولین درخواست به '**/foo/bar/**' فعال می‌شود
}).on('overwrite', () => {
    // برای بقیه درخواست‌ها به '**/foo/bar/**' فعال می‌شود
})
```

در این مثال، `firstMock` زودتر تعریف شده و یک فراخوانی `respondOnce` دارد، بنابراین مقدار پاسخ `secondMock` برای اولین درخواست استفاده نخواهد شد. پس از آنکه `firstMock` پاسخ خود را مصرف کرد، فقط اجازه عبور درخواست‌ها را می‌دهد، بنابراین مقدار پاسخ `secondMock` برای بقیه درخواست‌ها استفاده می‌شود.