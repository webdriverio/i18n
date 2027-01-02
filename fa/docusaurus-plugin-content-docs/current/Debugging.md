---
id: debugging
title: دیباگ کردن
description: "دیباگ کردن تست‌های WebdriverIO با browser.debug، بازپخش اجراهای ناموفق با DevTools، نقاط توقف (breakpoint) در VS Code یا WebStorm، راهکارهایی برای تست‌های ناپایدار (flaky) و پروفایل‌گیری CPU و heap."
---

دیباگ کردن زمانی که چندین فرایند، ده‌ها تست را در چندین مرورگر اجرا می‌کنند، به‌طور قابل‌توجهی دشوارتر است.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

برای شروع، بسیار مفید است که موازی‌سازی را با تنظیم `maxInstances` روی `1` محدود کنید و فقط آن specها و مرورگرهایی را هدف قرار دهید که نیاز به دیباگ دارند.

در `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## دستور Debug {#the-debug-command}

در بسیاری از موارد، می‌توانید از [`browser.debug()`](/docs/api/browser/debug) برای متوقف کردن تست و بررسی مرورگر استفاده کنید.

رابط خط فرمان شما نیز به حالت REPL تغییر می‌کند. این حالت به شما اجازه می‌دهد با دستورات و عناصر صفحه کار و آزمایش کنید. در حالت REPL، می‌توانید به شیء `browser`&mdash;یا توابع `$` و `$$`&mdash;همان‌طور که در تست‌هایتان دسترسی دارید، دسترسی داشته باشید.

هنگام استفاده از `browser.debug()`، احتمالاً باید timeout اجراکننده تست را افزایش دهید تا اجراکننده تست به دلیل طولانی شدن زمان، تست را ناموفق اعلام نکند. برای مثال:

در `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

برای اطلاعات بیشتر درباره نحوه انجام این کار با استفاده از فریم‌ورک‌های دیگر، [timeouts](timeouts) را ببینید.

برای ادامه تست‌ها پس از دیباگ، در shell از میانبر `^C` یا دستور `.exit` استفاده کنید.

### توقف برای یک عامل کدنویسی (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` مقدار timeout فریم‌ورک را به ۲۴ ساعت افزایش می‌دهد و هنگامی که یک spec دستور `await browser.debug()` را فراخوانی می‌کند یا یک تست ناموفق می‌شود، worker را متوقف می‌کند. اجرا خطی مانند این را چاپ می‌کند:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

مرورگر متوقف‌شده را با [`wdio session`](/docs/session/debug) (`snapshot`، `exec`، …) بررسی کنید، سپس با `wdio session -s debug-0-0 resume` ادامه دهید. `wdio session -s debug-0-0 close` تست متوقف‌شده را با پیام `Session closed from wdio session` ناموفق می‌کند. نام session به صورت `debug-<cid>` است (`debug-0-0` برای اولین worker). ادامه این گردش کار در بخش [WebdriverIO Session](/docs/session) آمده است.

## بازپخش یک تست ناموفق با DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` تستی را که هنوز در حال اجراست متوقف می‌کند. برای اینکه بفهمید چرا یک تست قبلاً ناموفق شده است، از جمله تستی که فقط در CI ناموفق می‌شود، [WebdriverIO DevTools](/docs/devtools) صفحه، اسکرین‌شات، درخواست‌های شبکه و خروجی کنسول هر دستور را ضبط می‌کند تا بتوانید بعداً قدم به قدم اجرا را مرور کنید. `@wdio/devtools-service` را نصب کنید، `'devtools'` را به `services` در `wdio.conf` اضافه کنید، spec ناموفق را اجرا کنید و دستور ناموفق را در داشبورد انتخاب کنید. در CI، حالت trace یک فایل قابل بازپخش از هر تست ناموفق نگه می‌دارد.

راهنمای [Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) شما را در بررسی یک تست ناموفق روی سیستم خودتان، تستی که فقط در CI ناموفق می‌شود و یک تست ناپایدار (flaky) همراهی می‌کند. همین روش برای تست‌های [Selenium](/docs/devtools/debug-selenium-tests) (جاوااسکریپت و پایتون) و [Nightwatch](/docs/devtools/debug-nightwatch-tests) نیز کار می‌کند.

## پیکربندی پویا {#dynamic-configuration}

توجه داشته باشید که `wdio.conf.js` می‌تواند شامل کد جاوااسکریپت باشد. از آنجا که احتمالاً نمی‌خواهید مقدار timeout خود را به‌طور دائمی به ۱ روز تغییر دهید، اغلب مفید است که این تنظیمات را از خط فرمان با استفاده از یک متغیر محیطی تغییر دهید.

با استفاده از این تکنیک، می‌توانید پیکربندی را به‌صورت پویا تغییر دهید:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

سپس می‌توانید فلگ `debug` را به ابتدای دستور `wdio` اضافه کنید:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...و فایل spec خود را با DevTools دیباگ کنید!

## دیباگ کردن با Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

اگر می‌خواهید تست‌های خود را با breakpoint در آخرین نسخه VSCode دیباگ کنید، دو گزینه برای راه‌اندازی دیباگر دارید که گزینه ۱ ساده‌ترین روش است:
 1. متصل کردن خودکار دیباگر
 2. متصل کردن دیباگر با استفاده از یک فایل پیکربندی

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

می‌توانید با دنبال کردن این مراحل در VSCode، دیباگر را به‌صورت خودکار متصل کنید:
 - کلیدهای CMD + Shift + P (لینوکس و macOS) یا CTRL + Shift + P (ویندوز) را فشار دهید
 - عبارت "attach" را در فیلد ورودی تایپ کنید
 - گزینه "Debug: Toggle Auto Attach" را انتخاب کنید
 - گزینه "Only With Flag" را انتخاب کنید

 تمام! اکنون وقتی تست‌های خود را اجرا می‌کنید (به یاد داشته باشید که همان‌طور که قبلاً نشان داده شد، باید فلگ --inspect را در پیکربندی خود تنظیم کرده باشید)، دیباگر به‌طور خودکار شروع به کار می‌کند و روی اولین breakpoint که به آن برسد متوقف می‌شود.

### فایل پیکربندی VSCode {#vscode-configuration-file}

امکان اجرای همه فایل‌های spec یا فایل(های) انتخاب‌شده وجود دارد. پیکربندی(های) دیباگ باید به `.vscode/launch.json` اضافه شوند. برای دیباگ کردن spec انتخاب‌شده، پیکربندی زیر را اضافه کنید:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

برای اجرای همه فایل‌های spec، `"--spec", "${file}"` را از `"args"` حذف کنید

مثال: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

اطلاعات بیشتر: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## REPL پویا با Atom {#dynamic-repl-with-atom}

اگر از کاربران حرفه‌ای [Atom](https://atom.io/) هستید، می‌توانید [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) ساخته [@kurtharriger](https://github.com/kurtharriger) را امتحان کنید که یک REPL پویاست و به شما اجازه می‌دهد خطوط تکی کد را در Atom اجرا کنید. برای دیدن یک نمایش، [این](https://www.youtube.com/watch?v=kdM05ChhLQE) ویدیوی یوتیوب را تماشا کنید.

## دیباگ کردن با WebStorm / Intellij {#debugging-with-webstorm--intellij}
می‌توانید یک پیکربندی دیباگ node.js مانند این ایجاد کنید:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
برای اطلاعات بیشتر درباره نحوه ایجاد یک پیکربندی، این [ویدیوی یوتیوب](https://www.youtube.com/watch?v=Qcqnmle6Wu8) را تماشا کنید.

## دیباگ کردن تست‌های ناپایدار (flaky) {#debugging-flaky-tests}

دیباگ کردن تست‌های ناپایدار می‌تواند واقعاً دشوار باشد، بنابراین در اینجا چند نکته آورده شده است که چگونه می‌توانید نتیجه ناپایداری را که در CI دریافت کرده‌اید، به‌صورت محلی بازتولید کنید.

### مقایسه یک اجرای ناموفق با یک اجرای موفق {#compare-a-failed-run-with-a-passing-one}
قابلیت [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) در DevTools اجرای ناموفق را نگه می‌دارد، تست را دوباره اجرا می‌کند و دو اجرا را دستور به دستور، همراه با شبکه و کنسول‌شان، کنار هم قرار می‌دهد تا اولین نقطه‌ای که با هم تفاوت دارند برجسته شود. [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test) را ببینید.

### شبکه {#network}
برای دیباگ کردن ناپایداری مرتبط با شبکه از دستور [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork) استفاده کنید.
```js
await browser.throttleNetwork('Regular3G')
```

### سرعت رندر {#rendering-speed}
برای دیباگ کردن ناپایداری مرتبط با سرعت دستگاه از دستور [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU) استفاده کنید.
این باعث می‌شود صفحات شما کندتر رندر شوند؛ وضعیتی که می‌تواند به دلایل مختلفی مانند اجرای چندین فرایند در CI رخ دهد که ممکن است تست‌های شما را کند کند.
```js
await browser.throttleCPU(4)
```

### سرعت اجرای تست {#test-execution-speed}

اگر به نظر می‌رسد تست‌های شما تحت تأثیر قرار نمی‌گیرند، ممکن است WebdriverIO سریع‌تر از به‌روزرسانی فریم‌ورک فرانت‌اند / مرورگر باشد. این اتفاق هنگام استفاده از assertionهای همگام (synchronous) رخ می‌دهد، زیرا WebdriverIO دیگر فرصتی برای تلاش مجدد این assertionها ندارد. چند نمونه از کدهایی که به همین دلیل ممکن است دچار مشکل شوند:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
برای حل این مشکل، باید به جای آن از assertionهای ناهمگام (asynchronous) استفاده شود. نمونه‌های بالا به این شکل خواهند بود:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
با استفاده از این assertionها، WebdriverIO به‌طور خودکار صبر می‌کند تا شرط برقرار شود. هنگام بررسی متن، این یعنی عنصر باید وجود داشته باشد و متن باید برابر با مقدار مورد انتظار باشد.
در [راهنمای بهترین روش‌ها](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions) بیشتر درباره این موضوع صحبت می‌کنیم.

## پروفایل‌گیری عملکرد {#performance-profiling}

WebdriverIO به شما اجازه می‌دهد پروفایل‌های عملکرد تست‌های خود را ثبت کنید تا گلوگاه‌های اجرای تست یا نشت‌های حافظه را شناسایی کنید. این قابلیت از امکانات بومی پروفایل‌گیری Node.js استفاده می‌کند.

### پروفایل‌گیری CPU {#cpu-profiling}

برای ثبت یک پروفایل CPU، می‌توانید از فلگ CLI `--cpu-prof` استفاده کنید یا `cpuProf: true` را در پیکربندی خود تنظیم کنید.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

این کار برای هر فرایند worker یک فایل `.cpuprofile` در دایرکتوری `./profiles` (پیش‌فرض) ایجاد می‌کند. می‌توانید این فایل را در **Chrome DevTools > Performance > Load Profile** بارگذاری کنید تا اجرا را تحلیل کنید.

### پروفایل‌گیری Heap {#heap-profiling}

برای ثبت یک پروفایل Heap، از فلگ CLI `--heap-prof` استفاده کنید یا `heapProf: true` را در پیکربندی خود تنظیم کنید.

```bash
npx wdio run wdio.conf.js --heap-prof
```

این کار یک فایل `.heapprofile` در دایرکتوری `./profiles` ایجاد می‌کند (از sampling heap profiler استفاده می‌کند). می‌توانید این فایل را در **Chrome DevTools > Memory > Load** بارگذاری کنید تا مصرف حافظه را تحلیل کنید.

### معیارهای زمان‌بندی {#timing-metrics}

وقتی پروفایل‌گیری فعال باشد، WebdriverIO همچنین به‌طور خودکار معیارهای زمان‌بندی مراحل راه‌اندازی، اجرا و پاک‌سازی تست شما را ثبت می‌کند و به شما کمک می‌کند بفهمید زمان در کجا صرف می‌شود.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```