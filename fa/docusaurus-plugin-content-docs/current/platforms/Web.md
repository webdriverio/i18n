---
id: web
title: مرورگرهای وب
description: راه‌اندازی و اجرای تست‌های end-to-end، کامپوننت، بصری و دسترس‌پذیری WebdriverIO در Chrome، Firefox، Microsoft Edge و Safari.
---

WebdriverIO مرورگرهای دسکتاپ (Chrome، Chromium، Firefox، Microsoft Edge و Safari) را از طریق درایورهای استاندارد مرورگر خودکارسازی می‌کند. به‌طور پیش‌فرض تلاش می‌کند یک نشست [WebDriver BiDi](/docs/automationProtocols) باز کند؛ BiDi جانشین دوطرفه‌ی پروتکل کلاسیک WebDriver است. BiDi قابلیت‌هایی مانند mock کردن شبکه و شبیه‌سازی Web API را فراهم می‌کند. برای انصراف از آن، `wdio:enforceWebDriverClassic: true` را در capabilities خود تنظیم کنید. نیازی نیست درایورها را خودتان نصب کنید: کافی است یک `browserName` تنظیم کنید تا WebdriverIO درایور متناظر یعنی Chromedriver، Geckodriver یا Edgedriver را دانلود و اجرا کند. همچنین اگر نسخه‌ی محلی‌ای یافت نشود، Chrome، Chromium یا Firefox را نصب می‌کند. Microsoft Edge باید از قبل نصب شده باشد و Safaridriver همراه با macOS ارائه می‌شود. همین testrunner می‌تواند با Browser Runner تست‌ها را داخل مرورگر نیز اجرا کند. این شامل تست‌های واحد و کامپوننت برای React، Vue، Svelte، SolidJS، Preact، Lit و Stencil می‌شود.

## شروع سریع {#quick-start}

با دستور `npm init wdio@latest .` یک پروژه را به‌صورت تعاملی ایجاد کنید. استفاده از `--yes` گزینه‌های پیش‌فرض را انتخاب می‌کند: Mocha، Chrome و page objectها. برای راه‌اندازی دستی پروژه، testrunner، یک آداپتور فریم‌ورک، یک reporter و `tsx` را برای TypeScript نصب کنید:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

هر capability پردازه‌های worker مخصوص به خود را دریافت می‌کند، بنابراین این دستور spec را هم در Chrome و هم در Firefox اجرا می‌کند. سایر مقادیر معتبر برای `browserName` عبارت‌اند از `chromium`، `msedge` و `safari`. برای اجرای headless، آرگومان‌های مرورگر مانند `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }` را اضافه کنید. برای Firefox و Edge به [اجرای مرورگر به‌صورت Headless](/docs/capabilities#run-browser-headless) مراجعه کنید؛ Safari حالت headless ندارد.

## مسیر خود را انتخاب کنید {#choose-your-path}

تست end-to-end در مرورگرهای مختلف:

- [Capabilities](/docs/capabilities): گزینه‌های مرورگر، حالت headless، کانال‌های مرورگر (Canary، Nightly، Safari Technology Preview) و گزینه‌های درایور `wdio:*`.
- [فایل‌های اجرایی درایور](/docs/driverbinaries): نحوه‌ی کار راه‌اندازی خودکار مرورگر و درایور، و چگونگی اشاره به فایل‌های اجرایی سفارشی.
- [پروتکل‌های خودکارسازی](/docs/automationProtocols): WebDriver در مقابل WebDriver BiDi.
- [دستورات WebDriver BiDi](/docs/api/webdriverBidi): دستورات خام پروتکل BiDi که روی شیء `browser` در دسترس هستند.
- [انتخابگرها](/docs/selectors): انتخابگرهای CSS، متن، ARIA، deep (shadow DOM) و React.
- [انتظار خودکار](/docs/autowait) و [Timeoutها](/docs/timeouts): نحوه‌ی انتظار WebdriverIO برای عناصر و مواردی که باید تنظیم شوند.
- [Multi-remote](/docs/multiremote): کنترل چند مرورگر در یک تست، به‌عنوان مثال برای برنامه‌های چت یا WebRTC.

قابلیت‌های مرورگر که به WebDriver BiDi نیاز دارند (Chrome، Edge و Firefox؛ نه Safari):

- [Mockها و Spyهای درخواست](/docs/mocksandspies): رهگیری، تغییر یا stub کردن درخواست‌های شبکه با `browser.mock()`. همچنین [شیء Mock](/docs/api/mock) را ببینید.
- [شبیه‌سازی](/docs/emulation): شبیه‌سازی موقعیت جغرافیایی، ویژگی‌های رسانه، user agent، وضعیت آفلاین، locale، منطقه‌ی زمانی، صفحه‌نمایش و دستگاه‌ها با `browser.emulate()`.

تست کامپوننت و تست واحد در یک مرورگر واقعی:

- [تست کامپوننت](/docs/component-testing): نحوه‌ی کار [Browser Runner](/docs/runner#browser-runner) مبتنی بر Vite و چگونگی راه‌اندازی آن.
- راهنماهای فریم‌ورک: [React](/docs/component-testing/react)، [Vue.js](/docs/component-testing/vue)، [Svelte](/docs/component-testing/svelte)، [SolidJS](/docs/component-testing/solid)، [Preact](/docs/component-testing/preact)، [Lit](/docs/component-testing/lit)، [Stencil](/docs/component-testing/stencil).
- [Mock کردن](/docs/component-testing/mocking) و [پوشش کد](/docs/component-testing/coverage) برای تست‌های کامپوننت.

تست بصری و دسترس‌پذیری:

- [تست بصری](/docs/visual-testing): مقایسه‌ی تصویری صفحه، عنصر و کل صفحه با `@wdio/visual-service`.
- [Snapshot](/docs/snapshot): assertionهای snapshot برای DOM و اشیاء.
- [Axe Core](/docs/accessibility-testing/axe-core): اجرای اسکن‌های دسترس‌پذیری Deque axe از داخل تست‌ها.

مقیاس‌پذیری:

- [Selenium Grid](/docs/seleniumgrid)، [سرویس‌های ابری](/docs/cloudservices) و [Docker](/docs/docker): اجرای مرورگرها به‌صورت راه دور.
- [Sharding](/docs/sharding): تقسیم یک مجموعه تست بین ماشین‌های CI.

یک تست کامپوننت از همان فایل پیکربندی با runner متفاوتی استفاده می‌کند. به‌عنوان مثال، برای استفاده از preset مربوط به React:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner به `@wdio/browser-runner` نیاز دارد. preset مربوط به React همچنین به `@vitejs/plugin-react` نیاز دارد و راهنماها استفاده از `@testing-library/react` را برای رندر کردن توصیه می‌کنند. presetها برای `vue`، `svelte`، `solid`، `react`، `preact` و `stencil` وجود دارند. برای موارد دیگر، به‌جای آن از `viteConfig` استفاده کنید.

## عیب‌یابی {#troubleshooting}

- Chrome در CI با خطای "user data directory is already in use" یا "DevToolsActivePort file doesn't exist" اجرا نمی‌شود: به [Headless و سرورهای نمایش](/docs/headless-and-display-servers#troubleshooting) مراجعه کنید.
- تست‌های hover یا `moveTo()` با مرورگر headed و workerهای موازی، در Windows یا تحت Xvfb در Linux، به‌صورت متناوب شکست می‌خورند: وقتی پنجره‌ی مرورگر یک worker دیگر زیر اشاره‌گر سیستم‌عامل باز یا بسته می‌شود، صفحه‌ی زیر آن رویدادهای واقعی ماوس را دریافت می‌کند. به‌صورت headless اجرا کنید، با `wdio run --headless` یا آرگومان‌های موجود در [اجرای مرورگر به‌صورت Headless](/docs/capabilities#run-browser-headless). در Linux، [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) نیز از این مشکل جلوگیری می‌کند.
- `browser.mock()` یا `browser.emulate()` تأثیری ندارد: نشست از WebDriver BiDi استفاده نمی‌کند. مرورگر خود (Safari از BiDi پشتیبانی نمی‌کند)، ارائه‌دهنده‌ی سرویس ابری و `wdio:enforceWebDriverClassic` را بررسی کنید.
- درایورها یا مرورگرها پشت یک پروکسی قابل دانلود نیستند: به [میزبان سفارشی دانلود درایور](/docs/capabilities#custom-driver-download-host) و [راه‌اندازی پروکسی](/docs/proxy) مراجعه کنید.
- تست‌های ناپایدار (flaky): به [تلاش مجدد تست‌های ناپایدار](/docs/retry) و [دیباگ کردن](/docs/debugging) مراجعه کنید.

## گام‌های بعدی {#next-steps}

- مرجع [پیکربندی](/docs/configuration) برای تمام گزینه‌های `wdio.conf.ts`.
- [راه‌اندازی TypeScript](/docs/typescript) و [فریم‌ورک‌ها](/docs/frameworks) (Mocha، Jasmine، Cucumber).
- [الگوی Page Object](/docs/pageobjects) برای ساختاردهی مجموعه تست‌های بزرگ‌تر.
- [MCP](/docs/mcp) برای اینکه یک عامل هوش مصنوعی بتواند از طریق WebdriverIO یک نشست مرورگر را هدایت کند.
- سایر پلتفرم‌ها: [برنامه‌های موبایل](/docs/platforms/mobile)، [برنامه‌های دسکتاپ](/docs/platforms/desktop)، [افزونه‌ها و ویرایشگرها](/docs/platforms/apps-and-extensions).