---
id: modules
title: ماژول‌ها
description: ماژول‌هایی که WebdriverIO در NPM و سایر رجیستری‌ها منتشر می‌کند و می‌توانید از آن‌ها برای ساخت فریم‌ورک اتوماسیون خود استفاده کنید.
---

WebdriverIO ماژول‌های مختلفی را در NPM و سایر رجیستری‌ها منتشر می‌کند که می‌توانید از آن‌ها برای ساخت فریم‌ورک اتوماسیون خود استفاده کنید. مستندات بیشتر درباره انواع راه‌اندازی WebdriverIO را [اینجا](/docs/setuptypes) ببینید.

## `webdriver` و `devtools` {#webdriver-and-devtools}

پکیج‌های پروتکل ([`webdriver`](https://www.npmjs.com/package/webdriver) و [`devtools`](https://www.npmjs.com/package/devtools)) یک کلاس با توابع استاتیک زیر ارائه می‌دهند که به شما امکان شروع سشن‌ها را می‌دهند:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

یک سشن جدید با قابلیت‌های (capabilities) مشخص شروع می‌کند. بر اساس پاسخ سشن، دستورات پروتکل‌های مختلف ارائه خواهند شد.

##### پارامترها {#paramaters}

- `options`: [گزینه‌های WebDriver](/docs/configuration#webdriver-options)
- `modifier`: تابعی که امکان تغییر نمونه کلاینت را پیش از بازگردانده شدن آن فراهم می‌کند
- `userPrototype`: شیء ویژگی‌ها که امکان گسترش پروتوتایپ نمونه را فراهم می‌کند
- `customCommandWrapper`: تابعی که امکان پیچیدن عملکرد پیرامون فراخوانی‌های توابع را فراهم می‌کند

##### مقدار بازگشتی {#returns}

- شیء [Browser](/docs/api/browser)

##### مثال {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

به یک سشن WebDriver یا DevTools در حال اجرا متصل می‌شود.

##### پارامترها {#paramaters-1}

- `attachInstance`: نمونه‌ای که سشن باید به آن متصل شود یا حداقل یک شیء با ویژگی `sessionId` (مثلاً `{ sessionId: 'xxx' }`)
- `modifier`: تابعی که امکان تغییر نمونه کلاینت را پیش از بازگردانده شدن آن فراهم می‌کند
- `userPrototype`: شیء ویژگی‌ها که امکان گسترش پروتوتایپ نمونه را فراهم می‌کند
- `customCommandWrapper`: تابعی که امکان پیچیدن عملکرد پیرامون فراخوانی‌های توابع را فراهم می‌کند

##### مقدار بازگشتی {#returns-1}

- شیء [Browser](/docs/api/browser)

##### مثال {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

سشن را با توجه به نمونه ارائه‌شده مجدداً بارگذاری می‌کند.

##### پارامترها {#paramaters-2}

- `instance`: نمونه پکیج برای بارگذاری مجدد

##### مثال {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

مشابه پکیج‌های پروتکل (`webdriver` و `devtools`)، می‌توانید از APIهای پکیج WebdriverIO نیز برای مدیریت سشن‌ها استفاده کنید. این APIها را می‌توان با استفاده از `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` وارد کرد و شامل عملکردهای زیر هستند:

#### `remote(options, modifier)` {#remoteoptions-modifier}

یک سشن WebdriverIO را شروع می‌کند. این نمونه شامل تمام دستورات پکیج پروتکل است، اما با توابع مرتبه بالاتر اضافی؛ [مستندات API](/docs/api) را ببینید.

##### پارامترها {#paramaters-3}

- `options`: [گزینه‌های WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: تابعی که امکان تغییر نمونه کلاینت را پیش از بازگردانده شدن آن فراهم می‌کند

##### مقدار بازگشتی {#returns-2}

- شیء [Browser](/docs/api/browser)

##### مثال {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

به یک سشن WebdriverIO در حال اجرا متصل می‌شود.

##### پارامترها {#paramaters-4}

- `attachOptions`: نمونه‌ای که سشن باید به آن متصل شود یا حداقل یک شیء با ویژگی `sessionId` (مثلاً `{ sessionId: 'xxx' }`)

##### مقدار بازگشتی {#returns-3}

- شیء [Browser](/docs/api/browser)

##### مثال {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

یک نمونه multi-remote را راه‌اندازی می‌کند که به شما امکان کنترل چندین سشن را درون یک نمونه واحد می‌دهد. برای موارد استفاده عملی، [نمونه‌های multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) ما را ببینید.

##### پارامترها {#paramaters-5}

- `multiRemoteOptions`: شیئی با کلیدهایی که نام مرورگر و [گزینه‌های WebdriverIO](/docs/configuration#webdriverio) آن را نشان می‌دهند.

##### مقدار بازگشتی {#returns-4}

- شیء [Browser](/docs/api/browser)

##### مثال {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// returns ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

یک نمونه multi-remote را به سشن‌هایی که از قبل در حال اجرا هستند متصل می‌کند، برای مثال برای استفاده مجدد از سشن‌های یک فراخوانی قبلی `multiRemote`. اگر اتصال یکی از نمونه‌ها ناموفق باشد، تابع با همان خطا رد (reject) می‌شود و سشن‌ها باز می‌مانند: آن‌ها متعلق به فراخواننده هستند. نمونه‌هایی که متصل شده بودند، اتصال WebDriver Bidi خود را می‌بندند.

##### پارامترها {#paramaters-6}

- `attachOptions`: شیئی با کلیدهایی که نام مرورگر و گزینه‌های [`attach`](#attachattachoptions) سشن آن را نشان می‌دهند (حداقل `sessionId`)
- `automationProtocol` (اختیاری): پروتکل اتوماسیون نمونه multi-remote، همانند `multiRemote`

##### مقدار بازگشتی {#returns-5}

- شیء [Browser](/docs/api/browser) با نمونه‌های متصل‌شده، به ترتیب `attachOptions`

##### مثال {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

شیئی شامل ثابت‌های کاراکترهای ویژه برای استفاده با دستور [`browser.keys`](/docs/api/browser/keys). این ثابت‌ها نمایانگر کلیدهای ویژه‌ای هستند که می‌توان به مرورگر ارسال کرد، مانند `Enter`، `Tab`، `Escape`، کلیدهای جهت‌نما، کلیدهای تابعی و موارد دیگر.

##### مثال {#example-7}

```js
import { Key } from 'webdriverio'

// فشردن کلید Enter
await browser.keys(Key.Enter)

// استفاده از Ctrl+A برای انتخاب همه (به‌صورت چندسکویی کار می‌کند)
await browser.keys([Key.Ctrl, 'a'])

// پیمایش با کلیدهای جهت‌نما
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### کلیدهای موجود {#available-keys}

کلیدهای ویژه زیر از طریق شیء `Key` در دسترس هستند:

**کلیدهای اصلاح‌گر (Modifier):**

| ثابت | توضیحات |
|----------|-------------|
| `Key.Ctrl` | کلید کنترل چندسکویی (Command در Mac، Control در Windows/Linux) |
| `Key.Control` | کلید Control |
| `Key.Shift` | کلید Shift |
| `Key.Alt` | کلید Alt |
| `Key.Command` | کلید Command (Mac) |
| `Key.NULL` | کلید Null/رهاسازی — تمام کلیدهای اصلاح‌گری که در حال حاضر نگه داشته شده‌اند را رها می‌کند |

**کلیدهای پیمایش:**

| ثابت | توضیحات |
|----------|-------------|
| `Key.Cancel` | کلید Cancel |
| `Key.Help` | کلید Help |
| `Key.Backspace` | کلید Backspace |
| `Key.Tab` | کلید Tab |
| `Key.Clear` | کلید Clear |
| `Key.Return` | کلید Return |
| `Key.Enter` | کلید Enter |
| `Key.Pause` | کلید Pause |
| `Key.Escape` | کلید Escape |
| `Key.Space` | کلید Space |
| `Key.PageUp` | کلید Page Up |
| `Key.PageDown` | کلید Page Down |
| `Key.End` | کلید End |
| `Key.Home` | کلید Home |
| `Key.ArrowLeft` | کلید جهت‌نمای چپ |
| `Key.ArrowUp` | کلید جهت‌نمای بالا |
| `Key.ArrowRight` | کلید جهت‌نمای راست |
| `Key.ArrowDown` | کلید جهت‌نمای پایین |
| `Key.Insert` | کلید Insert |
| `Key.Delete` | کلید Delete |

**کلیدهای کاراکتری:**

| ثابت | توضیحات |
|----------|-------------|
| `Key.Semicolon` | کلید نقطه‌ویرگول (Semicolon) |
| `Key.Equals` | کلید مساوی (Equals) |

**کلیدهای صفحه‌کلید عددی (Numpad):**

| ثابت | توضیحات |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Numpad 0-9 |
| `Key.Multiply` | ضرب در Numpad |
| `Key.Add` | جمع در Numpad |
| `Key.Separator` | جداکننده در Numpad |
| `Key.Subtract` | تفریق در Numpad |
| `Key.Decimal` | اعشار در Numpad |
| `Key.Divide` | تقسیم در Numpad |

**کلیدهای تابعی:**

| ثابت | توضیحات |
|----------|-------------|
| `Key.F1` - `Key.F12` | کلیدهای تابعی F1 تا F12 |

**سایر کلیدها:**

| ثابت | توضیحات |
|----------|-------------|
| `Key.ZenkakuHankaku` | کلید Zenkaku/Hankaku (ژاپنی) |

:::info کلیدهای اصلاح‌گر چندسکویی

ثابت `Key.Ctrl` راهی آسان برای استفاده از اصلاح‌گر «control» در سیستم‌عامل‌های مختلف فراهم می‌کند. در macOS به کلید `Command` و در Windows و Linux به کلید `Control` نگاشت می‌شود. این ویژگی هنگام نوشتن تست‌هایی که باید روی چندین پلتفرم کار کنند مفید است، برای مثال برای عملیات انتخاب همه (`Ctrl+A`)، کپی (`Ctrl+C`) یا چسباندن (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

به جای فراخوانی دستور `wdio`، می‌توانید test runner را به‌عنوان ماژول وارد کرده و آن را در هر محیط دلخواهی اجرا کنید. برای این کار، باید پکیج `@wdio/cli` را به‌عنوان ماژول require کنید، به این صورت:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

پس از آن، یک نمونه از launcher بسازید و تست را اجرا کنید.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

سازنده کلاس `Launcher` آدرس فایل پیکربندی و یک شیء `opts` با تنظیماتی که تنظیمات موجود در پیکربندی را بازنویسی می‌کنند، دریافت می‌کند.

##### پارامترها {#paramaters-7}

- `configPath`: مسیر فایل `wdio.conf.js` برای اجرا
- `opts`: آرگومان‌ها ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) برای بازنویسی مقادیر فایل پیکربندی

##### مثال {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

دستور `run` یک [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) برمی‌گرداند. اگر تست‌ها با موفقیت اجرا شوند یا شکست بخورند، این Promise حل (resolve) می‌شود و اگر launcher نتواند اجرای تست‌ها را آغاز کند، رد (reject) می‌شود.

## `@wdio/browser-runner` {#wdiobrowser-runner}

هنگام اجرای تست‌های واحد یا کامپوننت با استفاده از [browser runner](/docs/runner#browser-runner) در WebdriverIO، می‌توانید ابزارهای mock کردن را برای تست‌های خود وارد کنید، برای مثال:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

خروجی‌های نام‌دار زیر در دسترس هستند:

#### `fn` {#fn}

تابع mock، اطلاعات بیشتر را در [مستندات رسمی Vitest](https://vitest.dev/api/mock.html#mock-functions) ببینید.

#### `spyOn` {#spyon}

تابع spy، اطلاعات بیشتر را در [مستندات رسمی Vitest](https://vitest.dev/api/mock.html#mock-functions) ببینید.

#### `mock` {#mock}

متدی برای mock کردن فایل یا ماژول وابستگی.

##### پارامترها {#paramaters-8}

- `moduleName`: یا مسیر نسبی فایلی که باید mock شود یا نام یک ماژول.
- `factory`: تابعی برای بازگرداندن مقدار mock شده (اختیاری)

##### مثال {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

وابستگی‌ای را که در دایرکتوری mock دستی (`__mocks__`) تعریف شده است، از حالت mock خارج می‌کند.

##### پارامترها {#paramaters-9}

- `moduleName`: نام ماژولی که باید از حالت mock خارج شود.

##### مثال {#example-10}

```js
unmock('lodash')
```