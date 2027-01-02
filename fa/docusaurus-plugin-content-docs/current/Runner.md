---
id: runner
title: اجراکننده
description: "بین اجراکننده محلی و اجراکننده مرورگر انتخاب کنید و گزینه‌های اجراکننده مرورگر مانند پیش‌تنظیم‌ها، پیکربندی Vite و پوشش کد را پیکربندی کنید."
---

import CodeBlock from '@theme/CodeBlock';

یک اجراکننده (runner) در WebdriverIO هنگام استفاده از testrunner، نحوه و محل اجرای تست‌ها را هماهنگ می‌کند. WebdriverIO در حال حاضر از دو نوع مختلف اجراکننده پشتیبانی می‌کند: اجراکننده محلی و اجراکننده مرورگر.

## اجراکننده محلی {#local-runner}

[اجراکننده محلی](https://www.npmjs.com/package/@wdio/local-runner) فریم‌ورک شما (مانند Mocha، Jasmine یا Cucumber) را درون یک فرآیند worker راه‌اندازی می‌کند و تمام فایل‌های تست شما را در محیط Node.js اجرا می‌کند. هر فایل تست در یک فرآیند worker جداگانه به ازای هر capability اجرا می‌شود که حداکثر همزمانی را ممکن می‌سازد. هر فرآیند worker از یک نمونه مرورگر واحد استفاده می‌کند و بنابراین نشست مرورگر خود را اجرا می‌کند که حداکثر جداسازی را فراهم می‌کند.

از آنجا که هر تست در فرآیند جداگانه خود اجرا می‌شود، امکان اشتراک‌گذاری داده بین فایل‌های تست وجود ندارد. دو راه برای دور زدن این محدودیت وجود دارد:

- از [`@wdio/shared-store-service`](https://www.npmjs.com/package/@wdio/shared-store-service) برای اشتراک‌گذاری داده بین تمام workerها استفاده کنید
- فایل‌های spec را گروه‌بندی کنید (در [سازماندهی مجموعه تست](https://webdriver.io/docs/organizingsuites#grouping-test-specs-to-run-sequentially) بیشتر بخوانید)

اگر چیز دیگری در `wdio.conf.js` تعریف نشده باشد، اجراکننده محلی، اجراکننده پیش‌فرض در WebdriverIO است.

### نصب {#install}

برای استفاده از اجراکننده محلی می‌توانید آن را از طریق دستور زیر نصب کنید:

```sh
npm install --save-dev @wdio/local-runner
```

### راه‌اندازی {#setup}

اجراکننده محلی، اجراکننده پیش‌فرض در WebdriverIO است، بنابراین نیازی به تعریف آن در `wdio.conf.js` نیست. اگر می‌خواهید آن را به صورت صریح تنظیم کنید، می‌توانید آن را به شکل زیر تعریف کنید:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'local',
    // ...
}
```

## اجراکننده مرورگر {#browser-runner}

برخلاف [اجراکننده محلی](https://www.npmjs.com/package/@wdio/local-runner)، [اجراکننده مرورگر](https://www.npmjs.com/package/@wdio/browser-runner) فریم‌ورک را درون مرورگر راه‌اندازی و اجرا می‌کند. این امکان را به شما می‌دهد که تست‌های واحد یا تست‌های کامپوننت را به جای JSDOM، مانند بسیاری از فریم‌ورک‌های تست دیگر، در یک مرورگر واقعی اجرا کنید. بسته تست در Chrome 90، Edge 90، Firefox 90 و Safari 14.1 یا نسخه‌های جدیدتر اجرا می‌شود. [پشتیبانی مرورگرها](/docs/component-testing#browser-support) را ببینید.

در حالی که [JSDOM](https://www.npmjs.com/package/jsdom) به طور گسترده برای اهداف تست استفاده می‌شود، در نهایت یک مرورگر واقعی نیست و نمی‌توانید محیط‌های موبایل را با آن شبیه‌سازی کنید. با این اجراکننده، WebdriverIO به شما امکان می‌دهد به راحتی تست‌های خود را در مرورگر اجرا کنید و از دستورات WebDriver برای تعامل با عناصر رندر شده در صفحه استفاده کنید.

در اینجا مروری بر اجرای تست‌ها در JSDOM در مقابل اجراکننده مرورگر WebdriverIO آمده است

| | JSDOM | اجراکننده مرورگر WebdriverIO |
|-|-------|----------------------------|
|1.| تست‌های شما را درون Node.js با استفاده از پیاده‌سازی مجدد استانداردهای وب، به‌ویژه استانداردهای WHATWG DOM و HTML، اجرا می‌کند | تست شما را در یک مرورگر واقعی اجرا می‌کند و کد را در محیطی که کاربران شما استفاده می‌کنند اجرا می‌کند |
|2.| تعامل با کامپوننت‌ها تنها از طریق JavaScript قابل تقلید است | می‌توانید از [API وب‌درایور WebdriverIO](api) برای تعامل با عناصر از طریق پروتکل WebDriver استفاده کنید |
|3.| پشتیبانی از Canvas نیازمند [وابستگی‌های اضافی](https://www.npmjs.com/package/canvas) است و [محدودیت‌هایی دارد](https://github.com/Automattic/node-canvas/issues) | به [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) واقعی دسترسی دارید |
|4.| JSDOM دارای برخی [هشدارها](https://github.com/jsdom/jsdom#caveats) و Web APIهای پشتیبانی‌نشده است | تمام Web APIها پشتیبانی می‌شوند زیرا تست در یک مرورگر واقعی اجرا می‌شود |
|5.| تشخیص خطاها در مرورگرهای مختلف غیرممکن است | پشتیبانی از تمام مرورگرها از جمله مرورگرهای موبایل |
|6.| __نمی‌تواند__ حالت‌های شبه (pseudo states) عناصر را تست کند | پشتیبانی از حالت‌های شبه مانند `:hover` یا `:active` |

این اجراکننده از [Vite](https://vitejs.dev/) برای کامپایل کد تست شما و بارگذاری آن در مرورگر استفاده می‌کند. این اجراکننده دارای پیش‌تنظیم‌هایی برای فریم‌ورک‌های کامپوننت زیر است:

- React
- Preact
- Vue.js
- Svelte
- SolidJS
- Stencil

هر فایل تست / گروه فایل تست درون یک صفحه واحد اجرا می‌شود، به این معنی که بین هر تست، صفحه مجدداً بارگذاری می‌شود تا جداسازی بین تست‌ها تضمین شود.

### نصب {#install-1}

برای استفاده از اجراکننده مرورگر می‌توانید آن را از طریق دستور زیر نصب کنید:

```sh
npm install --save-dev @wdio/browser-runner
```

### راه‌اندازی {#setup-1}

برای استفاده از اجراکننده مرورگر، باید یک ویژگی `runner` را در فایل `wdio.conf.js` خود تعریف کنید، برای مثال:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'browser',
    // ...
}
```

### گزینه‌های اجراکننده {#runner-options}

اجراکننده مرورگر پیکربندی‌های زیر را امکان‌پذیر می‌کند:

#### `preset` {#preset}

اگر کامپوننت‌ها را با استفاده از یکی از فریم‌ورک‌های ذکر شده در بالا تست می‌کنید، می‌توانید یک پیش‌تنظیم تعریف کنید که اطمینان حاصل می‌کند همه چیز به صورت آماده پیکربندی شده است. این گزینه را نمی‌توان همراه با `viteConfig` استفاده کرد.

__نوع:__ `vue` | `svelte` | `solid` | `react` | `preact` | `stencil`<br />
__مثال:__

```js title="wdio.conf.js"
export const {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

#### `viteConfig` {#viteconfig}

[پیکربندی Vite](https://vitejs.dev/config/) خود را تعریف کنید. می‌توانید یک شیء سفارشی ارسال کنید یا اگر از Vite.js برای توسعه استفاده می‌کنید، یک فایل `vite.conf.ts` موجود را import کنید. توجه داشته باشید که WebdriverIO پیکربندی‌های سفارشی Vite را برای راه‌اندازی محیط تست حفظ می‌کند.

__نوع:__ `string` یا [`UserConfig`](https://github.com/vitejs/vite/blob/52e64eb43287d241f3fd547c332e16bd9e301e95/packages/vite/src/node/config.ts#L119-L272) یا `(env: ConfigEnv) => UserConfig | Promise<UserConfig>`<br />
__مثال:__

```js title="wdio.conf.ts"
import viteConfig from '../vite.config.ts'

export const {
    // ...
    runner: ['browser', { viteConfig }],
    // یا فقط:
    runner: ['browser', { viteConfig: '../vites.config.ts' }],
    // یا اگر پیکربندی vite شما شامل پلاگین‌های زیادی است، از یک تابع استفاده کنید
    // که فقط می‌خواهید هنگام خوانده شدن مقدار، resolve شوند
    runner: ['browser', {
        viteConfig: () => ({
            // ...
        })
    }],
    // ...
}
```

#### `headless` {#headless}

اگر روی `true` تنظیم شود، اجراکننده capabilityها را به‌روزرسانی می‌کند تا تست‌ها به صورت headless اجرا شوند. به طور پیش‌فرض این گزینه در محیط‌های CI که متغیر محیطی `CI` روی `'1'` یا `'true'` تنظیم شده باشد، فعال است.

__نوع:__ `boolean`<br />
__پیش‌فرض:__ `false`، اگر متغیر محیطی `CI` تنظیم شده باشد روی `true` تنظیم می‌شود

#### `rootDir` {#rootdir}

دایرکتوری ریشه پروژه.

__نوع:__ `string`<br />
__پیش‌فرض:__ `process.cwd()`

#### `coverage` {#coverage}

WebdriverIO از گزارش پوشش تست از طریق [`istanbul`](https://istanbul.js.org/) پشتیبانی می‌کند. برای جزئیات بیشتر [گزینه‌های پوشش](#coverage-options) را ببینید.

__نوع:__ `object`<br />
__پیش‌فرض:__ `undefined`

### گزینه‌های پوشش {#coverage-options}

گزینه‌های زیر امکان پیکربندی گزارش پوشش را فراهم می‌کنند.

#### `enabled` {#enabled}

جمع‌آوری پوشش را فعال می‌کند.

__نوع:__ `boolean`<br />
__پیش‌فرض:__ `false`

#### `include` {#include}

فهرست فایل‌هایی که در پوشش گنجانده می‌شوند، به صورت الگوهای glob.

__نوع:__ `string[]`<br />
__پیش‌فرض:__ `[**]`

#### `exclude` {#exclude}

فهرست فایل‌هایی که از پوشش مستثنی می‌شوند، به صورت الگوهای glob.

__نوع:__ `string[]`<br />
__پیش‌فرض:__

```
[
  'coverage/**',
  'dist/**',
  'packages/*/test{,s}/**',
  '**/*.d.ts',
  'cypress/**',
  'test{,s}/**',
  'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
  '**/__tests__/**',
  '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
  '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}',
]
```

#### `extension` {#extension}

فهرست پسوندهای فایلی که گزارش باید شامل شود.

__نوع:__ `string | string[]`<br />
__پیش‌فرض:__ `['.js', '.cjs', '.mjs', '.ts', '.mts', '.cts', '.tsx', '.jsx', '.vue', '.svelte']`

#### `reportsDirectory` {#reportsdirectory}

دایرکتوری برای نوشتن گزارش پوشش.

__نوع:__ `string`<br />
__پیش‌فرض:__ `./coverage`

#### `reporter` {#reporter}

گزارش‌دهنده‌های پوشش مورد استفاده. برای فهرست کامل همه گزارش‌دهنده‌ها [مستندات istanbul](https://istanbul.js.org/docs/advanced/alternative-reporters/) را ببینید.

__نوع:__ `string[]`<br />
__پیش‌فرض:__ `['text', 'html', 'clover', 'json-summary']`

#### `perFile` {#perfile}

بررسی آستانه‌ها به ازای هر فایل. برای آستانه‌های واقعی `lines`، `functions`، `branches` و `statements` را ببینید.

__نوع:__ `boolean`<br />
__پیش‌فرض:__ `false`

#### `clean` {#clean}

پاک کردن نتایج پوشش قبل از اجرای تست‌ها. دایرکتوری گزارش‌ها تنها زمانی پاک می‌شود که `enabled` برابر `true` باشد، بنابراین خروجی موجود در آن تا زمانی که پوشش غیرفعال است دست‌نخورده باقی می‌ماند.

__نوع:__ `boolean`<br />
__پیش‌فرض:__ `true`

#### `lines` {#lines}

آستانه برای خطوط.

__نوع:__ `number`<br />
__پیش‌فرض:__ `undefined`

#### `functions` {#functions}

آستانه برای توابع.

__نوع:__ `number`<br />
__پیش‌فرض:__ `undefined`

#### `branches` {#branches}

آستانه برای شاخه‌ها.

__نوع:__ `number`<br />
__پیش‌فرض:__ `undefined`

#### `statements` {#statements}

آستانه برای دستورات.

__نوع:__ `number`<br />
__پیش‌فرض:__ `undefined`

### محدودیت‌ها {#limitations}

هنگام استفاده از اجراکننده مرورگر WebdriverIO، توجه به این نکته مهم است که دیالوگ‌های مسدودکننده thread مانند `alert` یا `confirm` را نمی‌توان به صورت بومی استفاده کرد. دلیل این امر آن است که این دیالوگ‌ها صفحه وب را مسدود می‌کنند، به این معنی که WebdriverIO نمی‌تواند به ارتباط با صفحه ادامه دهد و باعث توقف اجرا می‌شود.

در چنین شرایطی، WebdriverIO برای این APIها mockهای پیش‌فرض با مقادیر بازگشتی پیش‌فرض فراهم می‌کند. این امر تضمین می‌کند که اگر کاربر به طور تصادفی از Web APIهای پاپ‌آپ همزمان استفاده کند، اجرا متوقف نشود. با این حال، همچنان به کاربر توصیه می‌شود که برای تجربه بهتر، این Web APIها را mock کند. در [Mocking](/docs/component-testing/mocking) بیشتر بخوانید.

### مثال‌ها {#examples}

حتماً مستندات مربوط به [تست کامپوننت](https://webdriver.io/docs/component-testing) را بررسی کنید و برای مثال‌هایی که از این فریم‌ورک‌ها و فریم‌ورک‌های مختلف دیگر استفاده می‌کنند، نگاهی به [مخزن مثال‌ها](https://github.com/webdriverio/component-testing-examples) بیندازید.