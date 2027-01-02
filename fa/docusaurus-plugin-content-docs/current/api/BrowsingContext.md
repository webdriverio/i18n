---
id: browsingContext
title: شیء BrowsingContext
description: یک تب، پنجره یا فریم را به‌صورت یک شیء نگه دارید و دستورات را مستقیماً در آن اجرا کنید، بدون اینکه نشست را به آن سوئیچ کنید.
---

یک browsing context، تب، پنجره یا فریمی است که آن را به‌صورت یک شیء نگه می‌دارید. دستوراتی که روی آن فراخوانی می‌کنید در همان تب یا فریم اجرا می‌شوند، در حالی که نشست و همه‌ی contextهای دیگر در جای خود باقی می‌مانند. از نسخه‌ی v10، WebdriverIO به این روش با تب‌ها، پنجره‌ها و فریم‌ها در یک نشست WebDriver BiDi کار می‌کند و در آنجا جایگزین `switchWindow()` و `switchFrame()` می‌شود.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## دریافت یک browsing context {#get-a-browsing-context}

| فراخوانی | مقدار بازگشتی |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | اولین context سطح بالای نشست، پس از پیمایش آن. `browser.url()` همیشه همین context را پیمایش می‌کند. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | یک تب جدید (`type: 'tab'`) یا پنجره‌ی جدید، پس از بارگذاری صفحه‌ی آن. نشست به آن سوئیچ نمی‌کند. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | همه‌ی contextهای سطح بالای باز (تب‌ها و پنجره‌ها، نه فریم‌ها)، برای مثال تبی که خود صفحه باز کرده است. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | یک فریم از یک context، شامل فریم‌های cross-origin و تودرتو. |

شیء را نگه دارید و دستورات را روی آن فراخوانی کنید. هیچ تب یا فریم «جاری»ای وجود ندارد که بین آن‌ها سوئیچ کنید، بنابراین contextها را می‌توان به‌صورت موازی نیز استفاده کرد:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## نشست‌های WebDriver BiDi و Classic {#webdriver-bidi-and-classic-sessions}

browsing contextها به یک نشست WebDriver BiDi نیاز دارند که از نسخه‌ی v10 برای Chrome، Edge و Firefox پیش‌فرض است. در یک نشست WebDriver Classic، برای مثال با Appium یا Safari، فقط context جاری نشست وجود دارد. در آنجا:

- `browser.url()` یک جایگزین برای مرورگر برمی‌گرداند. دستوراتی مانند `$`، `execute` یا `getTitle` روی مرورگر اجرا می‌شوند، `url`، `isFrame` و `parent` صفحه‌ی جاری را توصیف می‌کنند و `contextId` برابر `undefined` است.
- `frame()`، `navigate()` و `activate()` رد (reject) می‌شوند و دستور Classic جایگزین را نام می‌برند: [`browser.switchFrame()`](/docs/api/browser/switchFrame)، [`browser.url()`](/docs/api/browser/url) یا [`browser.switchWindow()`](/docs/api/browser/switchWindow).

وقتی یک کد یکسان در هر دو نوع نشست اجرا می‌شود، `browser.isBidi` را بررسی کنید.

## ویژگی‌ها {#properties}

| نام | نوع | جزئیات |
| ---- | ---- | ------- |
| `contextId` | `String` | شناسه‌ی browsing context در WebDriver BiDi. در نشست Classic برابر `undefined` است. |
| `url` | `String` | URLی که context آخرین بار با `browser.url()`، `navigate()` یا `newWindow()` به آن پیمایش شده است. پیمایش‌هایی که خود صفحه انجام می‌دهد (لینک‌ها، `location`، `history.pushState`) فقط پس از [`getUrl()`](/docs/api/browsingContext/getUrl) نمایش داده می‌شوند. |
| `isFrame` | `Boolean` | برای فریم `true` و برای تب یا پنجره `false`. |
| `parent` | `BrowsingContext \| undefined` | برای یک فریم، contextی که `frame()` روی آن فراخوانی شده است (یا فریم میانی، برای فریمی که عمیق‌تر تودرتو است). برای تب یا پنجره `undefined`. |
| `browser` | `Browser` | [شیء browser](/docs/api/browser) نشست. |
| `request` | `Request \| undefined` | اطلاعات بارگذاری آخرین پیمایش از طریق `browser.url()` یا `navigate()`: URL، هدرها، پاسخ، ریدایرکت‌ها و درخواست‌هایی که صفحه ارسال کرده است. |
| `sessionId` | `String` | شناسه‌ی نشست، همانند `browser.sessionId`. |
| `capabilities` | `Object` | قابلیت‌های نشست، همانند `browser.capabilities`. |
| `options` | `Object` | گزینه‌های WebdriverIO، همانند `browser.options`. |
| `isBidi` | `Boolean` | اینکه آیا نشست از WebDriver BiDi استفاده می‌کند. |
| `isMobile` | `Boolean` | اینکه آیا نشست یک دستگاه موبایل را خودکارسازی می‌کند. |

## متدها {#methods}

### دستورات یک browsing context {#commands-of-a-browsing-context}

این دستورات روی contextی که روی آن فراخوانی می‌شوند عمل می‌کنند. هر کدام صفحه‌ی مرجع مخصوص به خود را دارد.

| دستور | جزئیات |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | یک فریم از این context را به‌عنوان یک browsing context مستقل دریافت می‌کند. |
| [`navigate`](/docs/api/browsingContext/navigate) | این context را با همان گزینه‌های `browser.url()` پیمایش می‌کند. |
| [`refresh`](/docs/api/browsingContext/refresh) | این context را دوباره بارگذاری می‌کند. یک فریم فقط سند خودش را دوباره بارگذاری می‌کند. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | در تاریخچه‌ی این تب یا پنجره جابه‌جا می‌شود. |
| [`activate`](/docs/api/browsingContext/activate) | این تب یا پنجره را به جلو می‌آورد. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | این تب یا پنجره را می‌بندد. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | عنوان یا URL سندی را که در این context نمایش داده می‌شود می‌خواند. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | به اعلان کاربری باز در این context پاسخ می‌دهد یا آن را می‌خواند. |

### دستورات browser که در یک context اجرا می‌شوند {#browser-commands-that-run-in-a-context}

این‌ها [دستورات browser](/docs/api/browser) هم‌نام هستند که به جای اولین context نشست، روی این context اعمال می‌شوند. آن‌ها همان آرگومان‌ها را می‌پذیرند.

| دستور | در یک browsing context |
| --- | --- |
| [`$`](/docs/api/browser/$)، [`$$`](/docs/api/browser/$$)، [`custom$`](/docs/api/browser/custom$)، [`custom$$`](/docs/api/browser/custom$$)، [`react$`](/docs/api/browser/react$)، [`react$$`](/docs/api/browser/react$$) | عناصر را در سند این context پیدا می‌کند. |
| [`execute`](/docs/api/browser/execute) | یک اسکریپت را در سند این context اجرا می‌کند. |
| [`action`](/docs/api/browser/action)، [`actions`](/docs/api/browser/actions)، [`keys`](/docs/api/browser/keys)، [`scroll`](/docs/api/browser/scroll) | ورودی را به این context ارسال می‌کند، حتی وقتی یک تب پس‌زمینه باشد. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot)، [`savePDF`](/docs/api/browser/savePDF) | از این context تصویر می‌گیرد. |
| [`getCookies`](/docs/api/browser/getCookies)، [`setCookies`](/docs/api/browser/setCookies)، [`deleteCookies`](/docs/api/browser/deleteCookies) | کوکی‌های پارتیشن ذخیره‌سازی این context را می‌خواند و تغییر می‌دهد. |
| [`setViewport`](/docs/api/browser/setViewport) | اندازه‌ی viewport این تب یا پنجره را تغییر می‌دهد. |
| [`addInitScript`](/docs/api/browser/addInitScript) | یک اسکریپت را پیش از اسکریپت‌های صفحه، فقط در این تب یا پنجره اجرا می‌کند. |
| [`mock`](/docs/api/browser/mock)، [`mockClearAll`](/docs/api/browser/mockClearAll)، [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | فقط درخواست‌های این تب یا پنجره را mock می‌کند. یک mock با بسته شدن تب آن پایان می‌یابد. `mockClearAll` و `mockRestoreAll` فقط روی mockهای این تب اثر می‌گذارند. |
| [`emulate`](/docs/api/browser/emulate) | یک ویژگی دستگاه، مثلاً موقعیت جغرافیایی یا ساعت، را فقط در این تب یا پنجره شبیه‌سازی می‌کند. |
| [`restore`](/docs/api/browser/restore) | شبیه‌سازی‌ها را بازمی‌گرداند، همانند `browser.restore()`. |
| [`waitUntil`](/docs/api/browser/waitUntil)، [`pause`](/docs/api/browser/pause) | همانند روی browser. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // درخواست‌های `tab` پاسخ mock شده را دریافت می‌کنند، درخواست‌های `page` به سرور می‌رسند
})
```

وقتی یک mock در سطح نشست از `browser.mock()` همان URL را داشته باشد، mock تب در تب خودش پاسخ می‌دهد و mock سطح نشست در همه‌ی تب‌های دیگر پاسخ می‌دهد. این موضوع در هر دو ترتیب ایجاد صادق است. mock تبی که فقط درخواست‌ها را ثبت می‌کند، یا فراخوانی‌های `once` خود (`respondOnce`) را مصرف کرده است، مانع mock سطح نشست نمی‌شود.

mock یک تب می‌تواند منتظر پاسخ بماند، برای مثال با یک فیلتر `statusCode`. در Chrome، وقتی پاسخ با آن فیلتر مطابقت نداشته باشد، mock سطح نشست پاسخ می‌دهد. در Firefox، mockی که منتظر پاسخ می‌ماند نمی‌تواند پس از ارسال درخواست، بدنه‌ای بفرستد. این mock جای خود را به mock سطح نشستی می‌دهد که زودتر پاسخ می‌دهد، و WebdriverIO یک هشدار برای آن mock ثبت می‌کند. به [کدام mock به یک درخواست پاسخ می‌دهد](/docs/api/mock#which-mock-answers-a-request) مراجعه کنید.

### فقط سطح بالا {#top-level-only}

یک فریم تاریخچه، viewport، شبکه و شبیه‌سازی تب خود را به اشتراک می‌گذارد، بنابراین این دستورات روی یک فریم با خطای `` `<command>` is only available on a top-level browsing context `` رد می‌شوند. آن‌ها را روی تب فراخوانی کنید: `frame.parent` را تا زمانی که `parent` برابر `undefined` شود دنبال کنید، یا از contextی که `frame()` را روی آن فراخوانی کردید استفاده کنید.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### در دسترس نبودن روی browsing context {#not-available-on-a-browsing-context}

دستورات نشست، مانند `deleteSession`، `newWindow` یا `browsingContexts`، فقط روی [شیء browser](/docs/api/browser) وجود دارند. دستورات سفارشی نیز همین‌طور: [`addCommand`](/docs/customcommands) و `overwriteCommand` روی یک context رد می‌شوند؛ آن‌ها را روی `browser` ثبت کنید.

### رویدادها {#events}

`on`، `once`، `off`، `emit`، `removeListener` و `removeAllListeners` شنونده‌ها را روی browser ثبت می‌کنند، بنابراین رویدادها متعلق به کل نشست هستند. برای مثال، یک رویداد [`dialog`](/docs/api/dialog) برای یک اعلان در هر تب یا فریمی رخ می‌دهد.

## عناصر یک browsing context {#elements-of-a-browsing-context}

عنصری که از طریق یک context دریافت می‌کنید متعلق به همان context است. دستورات عنصر مانند `click`، `setValue` یا `getText` در سند آن context اجرا می‌شوند، حتی وقتی یک تب پس‌زمینه یا یک فریم باشد. آن‌ها مانند درایورها از مشخصات WebDriver پیروی می‌کنند، بنابراین همان نتایج و همان خطاها (مثلاً `element click intercepted`) را مانند عنصری از صفحه‌ی جلویی برمی‌گردانند. `getComputedRole` و `getComputedLabel` برای عنصری از contextی غیر از اولین context نشست رد می‌شوند.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // خروجی: "BOTTOM"
```

## عیب‌یابی {#troubleshooting}

| خطا | علت و راه‌حل |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | [`frame()`](/docs/api/browsingContext/frame) را روی contextی که توسط `browser.url()` یا `browser.newWindow()` بازگردانده شده فراخوانی کنید. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | contextی را که توسط `browser.url()` یا `browser.newWindow()` بازگردانده شده نگه دارید، یا با `browser.browsingContexts()` یکی را پیدا کنید. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | نشست از نوع Classic است (مثلاً Appium یا Safari). از دستور Classicی که پیام نام می‌برد استفاده کنید. |
| `` `<command>` is only available on a top-level browsing context `` | دستور روی یک فریم فراخوانی شده است. آن را روی تب فریم فراخوانی کنید، به [فقط سطح بالا](#top-level-only) مراجعه کنید. |
| `` `addCommand` is only available on the browser, not on a browsing context `` | دستورات سفارشی را روی `browser` ثبت کنید. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | صفحه‌ای که فریم را در بر داشت پیمایش شده است. فریم را دوباره با `frame()` روی صفحه‌ی جدید دریافت کنید. |

## مطالب مرتبط {#related}

- [شیء Browser](/docs/api/browser)
- [مهاجرت به v10: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [دیالوگ‌ها](/docs/api/dialog)