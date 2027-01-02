---
id: component-testing
title: تست کامپوننت
description: "اجرای تست‌های واحد و کامپوننت در مرورگرهای واقعی با browser runner مبتنی بر Vite در WebdriverIO، شامل راه‌اندازی، test harness و اشکال‌زدایی."
---

با [Browser Runner](/docs/runner#browser-runner) در WebdriverIO می‌توانید تست‌ها را درون یک مرورگر واقعی دسکتاپ یا موبایل اجرا کنید و در عین حال از WebdriverIO و پروتکل WebDriver برای خودکارسازی و تعامل با آنچه روی صفحه رندر می‌شود استفاده کنید. این رویکرد در مقایسه با سایر فریم‌ورک‌های تست که فقط امکان تست روی [JSDOM](https://www.npmjs.com/package/jsdom) را فراهم می‌کنند، [مزایای زیادی](/docs/runner#browser-runner) دارد.

## پشتیبانی مرورگر {#browser-support}

browser runner بسته‌ی تست (test bundle) را در مرورگر اجرا می‌کند. این بسته در Chrome 90، Edge 90، Firefox 90 و Safari 14.1 و نسخه‌های بعدی این مرورگرها اجرا می‌شود.

تست‌های end-to-end در Node.js اجرا می‌شوند. اما کدی که به [`browser.execute`](/docs/api/browser/execute) داده می‌شود در مرورگر خودکارشده اجرا می‌شود که ممکن است قدیمی‌تر از نسخه‌های بالا باشد. این کد را در سطح ES2021 نگه دارید.

## چگونه کار می‌کند؟ {#how-does-it-work}

Browser Runner از [Vite](https://vitejs.dev/) برای رندر کردن یک صفحه‌ی تست و مقداردهی اولیه‌ی یک فریم‌ورک تست جهت اجرای تست‌های شما در مرورگر استفاده می‌کند. در حال حاضر فقط از Mocha پشتیبانی می‌کند، اما Jasmine و Cucumber [در نقشه‌ی راه](https://github.com/orgs/webdriverio/projects/1) قرار دارند. این امکان را فراهم می‌کند که هر نوع کامپوننتی را حتی برای پروژه‌هایی که از Vite استفاده نمی‌کنند تست کنید.

سرور Vite توسط testrunner در WebdriverIO راه‌اندازی می‌شود و طوری پیکربندی شده است که بتوانید همه‌ی reporterها و سرویس‌ها را همانند تست‌های e2e معمولی استفاده کنید. علاوه بر این، یک نمونه‌ی [`browser`](/docs/api/browser) را مقداردهی اولیه می‌کند که به شما امکان دسترسی به زیرمجموعه‌ای از [WebdriverIO API](/docs/api) را برای تعامل با هر عنصری روی صفحه می‌دهد. مشابه تست‌های e2e، بسته به نحوه‌ی تنظیم [`injectGlobals`](/docs/api/globals)، می‌توانید از طریق متغیر `browser` که به دامنه‌ی سراسری متصل است یا با import کردن آن از `@wdio/globals` به این نمونه دسترسی داشته باشید.

WebdriverIO به‌صورت داخلی از فریم‌ورک‌های زیر پشتیبانی می‌کند:

- [__Nuxt__](https://nuxt.com/): testrunner در WebdriverIO یک برنامه‌ی Nuxt را تشخیص می‌دهد و به‌طور خودکار composableهای پروژه‌ی شما را راه‌اندازی می‌کند و به mock کردن بک‌اند Nuxt کمک می‌کند. برای اطلاعات بیشتر [مستندات Nuxt](/docs/component-testing/vue#testing-vue-components-in-nuxt) را بخوانید
- [__TailwindCSS__](https://tailwindcss.com/): testrunner در WebdriverIO تشخیص می‌دهد که آیا از TailwindCSS استفاده می‌کنید و محیط را به‌درستی در صفحه‌ی تست بارگذاری می‌کند

## راه‌اندازی {#setup}

برای راه‌اندازی WebdriverIO جهت تست واحد یا تست کامپوننت در مرورگر، یک پروژه‌ی جدید WebdriverIO را از این طریق ایجاد کنید:

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

با Yarn 2 یا نسخه‌های بعدی، ابتدا `nodeLinker: node-modules` را به فایل `.yarnrc.yml` پروژه اضافه کنید: Plug'n'Play پشتیبانی نمی‌شود.

پس از شروع ویزارد پیکربندی، گزینه‌ی `browser` را برای اجرای تست واحد و کامپوننت انتخاب کنید و در صورت تمایل یکی از presetها را برگزینید؛ در غیر این صورت اگر فقط می‌خواهید تست‌های واحد پایه را اجرا کنید، گزینه‌ی _"Other"_ را انتخاب کنید. اگر از قبل در پروژه‌ی خود از Vite استفاده می‌کنید، می‌توانید یک پیکربندی سفارشی Vite نیز تنظیم کنید. برای اطلاعات بیشتر همه‌ی [گزینه‌های runner](/docs/runner#runner-options) را بررسی کنید.

:::info

__نکته:__ WebdriverIO به‌طور پیش‌فرض تست‌های مرورگر را در CI به‌صورت headless اجرا می‌کند، برای مثال زمانی که متغیر محیطی `CI` روی `'1'` یا `'true'` تنظیم شده باشد. می‌توانید این رفتار را به‌صورت دستی با استفاده از گزینه‌ی [`headless`](/docs/runner#headless) برای runner پیکربندی کنید.

:::

در پایان این فرایند باید یک فایل `wdio.conf.js` داشته باشید که شامل پیکربندی‌های مختلف WebdriverIO، از جمله یک ویژگی `runner` است، برای مثال:

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

با تعریف [capabilities](/docs/configuration#capabilities) مختلف می‌توانید تست‌های خود را در مرورگرهای مختلف، و در صورت تمایل به‌صورت موازی، اجرا کنید.

اگر هنوز مطمئن نیستید که همه‌چیز چگونه کار می‌کند، آموزش زیر درباره‌ی شروع کار با تست کامپوننت در WebdriverIO را تماشا کنید:

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## Test Harness {#test-harness}

اینکه چه چیزی را در تست‌های خود اجرا کنید و کامپوننت‌ها را چگونه رندر کنید کاملاً به خودتان بستگی دارد. با این حال، توصیه می‌کنیم از [Testing Library](https://testing-library.com/) به‌عنوان فریم‌ورک کمکی استفاده کنید، زیرا افزونه‌هایی برای فریم‌ورک‌های کامپوننت مختلف مانند React، Preact، Svelte و Vue ارائه می‌دهد. این کتابخانه برای رندر کردن کامپوننت‌ها در صفحه‌ی تست بسیار مفید است و به‌طور خودکار این کامپوننت‌ها را پس از هر تست پاک‌سازی می‌کند.

می‌توانید به هر شکلی که بخواهید، توابع پایه‌ی Testing Library را با دستورات WebdriverIO ترکیب کنید، برای مثال:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__نکته:__ استفاده از متدهای render در Testing Library به حذف کامپوننت‌های ایجادشده بین تست‌ها کمک می‌کند. اگر از Testing Library استفاده نمی‌کنید، مطمئن شوید که کامپوننت‌های تست خود را به یک container متصل می‌کنید که بین تست‌ها پاک‌سازی می‌شود.

## اسکریپت‌های راه‌اندازی {#setup-scripts}

می‌توانید تست‌های خود را با اجرای اسکریپت‌های دلخواه در Node.js یا در مرورگر آماده کنید، برای مثال تزریق استایل‌ها، mock کردن APIهای مرورگر یا اتصال به یک سرویس شخص ثالث. از [hookهای](/docs/configuration#hooks) WebdriverIO می‌توان برای اجرای کد در Node.js استفاده کرد، در حالی که [`mochaOpts.require`](/docs/frameworks#require) به شما امکان می‌دهد پیش از بارگذاری تست‌ها، اسکریپت‌هایی را در مرورگر import کنید، برای مثال:

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // یک اسکریپت راه‌اندازی برای اجرا در مرورگر فراهم کنید
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // راه‌اندازی محیط تست در Node.js
    }
    // ...
}
```

برای مثال، اگر بخواهید همه‌ی فراخوانی‌های [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) را در تست خود با اسکریپت راه‌اندازی زیر mock کنید:

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// اجرای کد پیش از بارگذاری همه‌ی تست‌ها
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // اجرای کد پس از بارگذاری فایل تست
}

export const mochaGlobalTeardown = () => {
    // اجرای کد پس از اجرای فایل spec
}

```

اکنون در تست‌های خود می‌توانید مقادیر پاسخ سفارشی برای همه‌ی درخواست‌های مرورگر ارائه دهید. درباره‌ی global fixtureها در [مستندات Mocha](https://mochajs.org/#global-fixtures) بیشتر بخوانید.

## نظارت بر فایل‌های تست و برنامه {#watch-test-and-application-files}

روش‌های متعددی برای اشکال‌زدایی تست‌های مرورگر وجود دارد. ساده‌ترین روش، اجرای testrunner در WebdriverIO با فلگ `--watch` است، برای مثال:

```sh
$ npx wdio run ./wdio.conf.js --watch
```

این دستور ابتدا همه‌ی تست‌ها را اجرا می‌کند و پس از اجرای همه‌ی آن‌ها متوقف می‌شود. سپس می‌توانید فایل‌های جداگانه را تغییر دهید تا به‌صورت جداگانه دوباره اجرا شوند. اگر [`filesToWatch`](/docs/configuration#filestowatch) را طوری تنظیم کنید که به فایل‌های برنامه‌ی شما اشاره کند، با اعمال تغییرات در برنامه، همه‌ی تست‌ها دوباره اجرا می‌شوند.

## اشکال‌زدایی {#debugging}

اگرچه (هنوز) امکان تنظیم breakpoint در IDE و شناسایی آن توسط مرورگر راه دور وجود ندارد، می‌توانید از دستور [`debug`](/docs/api/browser/debug) برای متوقف کردن تست در هر نقطه‌ای استفاده کنید. این کار به شما امکان می‌دهد DevTools را باز کنید و سپس با تنظیم breakpointها در [تب sources](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools) تست را اشکال‌زدایی کنید.

هنگامی که دستور `debug` فراخوانی می‌شود، یک رابط repl در Node.js نیز در ترمینال خود دریافت می‌کنید که می‌گوید:

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

برای ادامه‌ی تست، کلیدهای `Ctrl` یا `Command` + `c` را فشار دهید یا `.exit` را وارد کنید.

## اجرا با استفاده از Selenium Grid {#run-using-a-selenium-grid}

اگر یک [Selenium Grid](https://www.selenium.dev/documentation/grid/) راه‌اندازی کرده‌اید و مرورگر خود را از طریق آن grid اجرا می‌کنید، باید گزینه‌ی `host` مربوط به browser runner را تنظیم کنید تا مرورگر بتواند به host درستی که فایل‌های تست از آن ارائه می‌شوند دسترسی داشته باشد، برای مثال:

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // آدرس IP شبکه‌ی ماشینی که فرایند WebdriverIO را اجرا می‌کند
        host: 'http://172.168.0.2'
    }]
}
```

این کار تضمین می‌کند که مرورگر به‌درستی نمونه‌ی سرور صحیحی را باز کند که روی ماشینِ اجراکننده‌ی تست‌های WebdriverIO میزبانی می‌شود.

## مثال‌ها {#examples}

می‌توانید مثال‌های مختلفی برای تست کامپوننت‌ها با استفاده از فریم‌ورک‌های کامپوننت محبوب را در [مخزن مثال‌های](https://github.com/webdriverio/component-testing-examples) ما پیدا کنید.