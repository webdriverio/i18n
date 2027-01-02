---
id: why-webdriverio
title: چرا WebdriverIO؟
description: آنچه WebdriverIO را از سایر ابزارهای خودکارسازی تست متمایز می‌کند - یک API برای همه پلتفرم‌ها، استانداردهای وب، حاکمیت باز و پشتیبانی درجه یک از عامل‌های کدنویسی.
---

WebdriverIO یک فریم‌ورک متن‌باز خودکارسازی تست برای Node.js است. با یک اجراکننده تست (test runner) و یک API می‌توانید مرورگرهای وب، اپلیکیشن‌های موبایل نیتیو و هیبرید، اپلیکیشن‌های دسکتاپ و افزونه‌های ویرایشگر را خودکار کنید و تست‌های بصری، دسترس‌پذیری و کامپوننت را نیز به آن اضافه کنید. این پروژه توسط جامعه کاربری‌اش و تحت چتر [OpenJS Foundation](https://openjsf.org/) اداره می‌شود.

## یک فریم‌ورک برای همه پلتفرم‌ها {#one-framework-for-every-platform}

بیشتر تیم‌ها چیزی بیش از یک وب‌سایت ارائه می‌دهند. WebdriverIO به شما امکان می‌دهد همه آن‌ها را با همان سلکتورها، اظهارات (assertions)، گزارش‌دهنده‌ها و پیکربندی CI تست کنید:

| پلتفرم | WebdriverIO چگونه آن را خودکار می‌کند | از اینجا شروع کنید |
| --- | --- | --- |
| مرورگرهای وب | WebDriver و WebDriver BiDi در Chrome، Firefox، Safari و Edge | [مرورگرهای وب](/docs/platforms/web) |
| کامپوننت‌های وب | تست کامپوننت در یک مرورگر واقعی برای React، Vue، Svelte، Solid، Preact، Lit و Stencil | [تست کامپوننت](/docs/component-testing) |
| اپلیکیشن‌های موبایل | نیتیو، هیبرید و وب موبایل در iOS و Android از طریق Appium، از جمله Flutter | [اپلیکیشن‌های موبایل](/docs/platforms/mobile) |
| اپلیکیشن‌های دسکتاپ | اپلیکیشن‌های Electron، Tauri و Dioxus در macOS، Windows و Linux، و اپلیکیشن‌های نیتیو macOS از طریق Appium | [اپلیکیشن‌های دسکتاپ](/docs/platforms/desktop) |
| ویرایشگرها و افزونه‌ها | افزونه‌های VS Code و افزونه‌های مرورگر | [افزونه‌ها و ویرایشگرها](/docs/platforms/apps-and-extensions) |
| رگرسیون‌های بصری | مقایسه صفحه، المان و کل صفحه برای وب و موبایل | [تست بصری](/docs/visual-testing) |

یک تست حتی می‌تواند چندین مورد از این‌ها را به‌طور همزمان کنترل کند، برای مثال یک اپلیکیشن موبایل و یک داشبورد وب در یک سناریو، با استفاده از [multi-remote](/docs/multiremote).

## مبتنی بر استانداردهای وب {#built-on-web-standards}

WebdriverIO مرورگرها را از طریق [WebDriver](https://w3c.github.io/webdriver/) و [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) خودکار می‌کند؛ استانداردهای W3C که همه سازندگان مرورگر آن‌ها را پیاده‌سازی و [تست](https://wpt.fyi/results/webdriver/tests) می‌کنند. تست‌های شما روی همان نسخه‌هایی از مرورگر اجرا می‌شوند که کاربرانتان دارند، و تعاملاتی مانند کلیک‌ها و فشردن کلیدها توسط خود مرورگر ارسال می‌شوند، نه اینکه با JavaScript شبیه‌سازی شوند. WebDriver BiDi قابلیت‌هایی مانند شبیه‌سازی شبکه (network mocking)، رویدادهای کنسول و لاگ و موارد دیگر را در همه مرورگرها، و نه فقط Chromium، اضافه می‌کند.

هنگامی که به قابلیت‌های خاص یک مرورگر نیاز دارید، WebdriverIO از طریق [Puppeteer](/docs/api/browser/getPuppeteer) به شما دسترسی به Chrome DevTools Protocol می‌دهد. در [پروتکل‌های خودکارسازی](/docs/automationProtocols) بیشتر بخوانید.

## جامعه‌محور و با حاکمیت باز {#community-driven-and-openly-governed}

WebdriverIO محصول یک شرکت ارائه‌دهنده خدمات تست نیست. این پروژه:

- متعلق به [OpenJS Foundation](https://openjsf.org/) است، یک سازمان غیرانتفاعی بی‌طرف نسبت به شرکت‌ها، که از نظر قانونی آن را ملزم به خدمت به منافع همه کاربرانش می‌کند
- از یک [مدل حاکمیتی](https://github.com/webdriverio/webdriverio/blob/main/GOVERNANCE.md) عمومی پیروی می‌کند: هر کسی می‌تواند مشارکت کند و committerها و کمیته راهبری فنی (Technical Steering Committee) از دل جامعه رشد می‌کنند
- هیچ سطح پولی و هیچ محدودیت قابلیتی ندارد؛ همه قابلیت‌ها رایگان هستند و می‌توانید تست‌های خود را هر جایی، به‌صورت محلی یا روی هر ارائه‌دهنده ابری، اجرا کنید
- حمایت‌های مالی را از طریق یک [برنامه کمک‌هزینه مشارکت‌کنندگان](/blog/2024/02/15/new-contributor-stipend-program) به افرادی که آن را می‌سازند بازمی‌گرداند
- پشتیبانی رایگان جامعه را در [Discord](https://discord.webdriver.io) و [GitHub Discussions](https://github.com/webdriverio/webdriverio/discussions) ارائه می‌دهد

## آماده برای عامل‌های کدنویسی {#ready-for-coding-agents}

مستندات، ابزارها و مصنوعات تست به گونه‌ای طراحی شده‌اند که عامل‌های کدنویسی (coding agents) بتوانند به‌طور مستقل با WebdriverIO کار کنند:

- **مستندات آماده برای عامل‌ها**: هر صفحه به‌صورت Markdown در دسترس است، یک فایل [`llms.txt`](https://webdriver.io/llms.txt) گزینش‌شده و یک سرور MCP مستندات در `https://webdriver.io/mcp` وجود دارد.
- **WebdriverIO MCP**: سرور [`@wdio/mcp`](/docs/mcp) به یک عامل امکان می‌دهد مرورگرها و اپلیکیشن‌های موبایل را کنترل کند تا رابط کاربری شما را کاوش کرده و سلکتورها را تأیید کند.
- **Traceها**: [حالت trace در DevTools](/docs/devtools/wdio/trace-mode) برای هر تست ناموفق یک رونوشت Markdown، اسکرین‌شات‌ها و اسنپ‌شات‌های دسترس‌پذیری می‌نویسد.

برای راه‌اندازی، [WebdriverIO برای عامل‌های کدنویسی](/docs/ai-agents) را ببینید.

## همه‌چیز آماده، با قابلیت گسترش آسان {#batteries-included-easy-to-extend}

- یک [اجراکننده تست](/docs/testrunner) با پشتیبانی از Mocha، Jasmine و Cucumber، اجرای موازی، [sharding](/docs/sharding)، [تلاش مجدد](/docs/retry) و [حالت watch](/docs/watcher)
- [انتظار خودکار](/docs/autowait) برای هر تعامل و یک [کتابخانه assertion](/docs/assertion) داخلی
- [شبیه‌سازی شبکه](/docs/mocksandspies)، [شبیه‌سازی (emulation)](/docs/emulation) و [تست اسنپ‌شات](/docs/snapshot)
- یک [داشبورد اشکال‌زدایی و نمایشگر trace](/docs/devtools)
- [بیش از ۷۰ سرویس و گزارش‌دهنده](/docs/ecosystem) برای سرویس‌های ابری، فریم‌ورک‌ها و CI، به‌علاوه APIهای ساده برای نوشتن [دستورات](/docs/customcommands)، [سرویس‌ها](/docs/customservices) و [گزارش‌دهنده‌های](/docs/customreporter) دلخواه خودتان

## چه زمانی گزینه دیگری را انتخاب کنیم {#when-to-choose-something-else}

WebdriverIO زمانی انتخاب مناسبی است که بیش از یک پلتفرم را تست می‌کنید، می‌خواهید تست‌ها را روی مرورگرها و دستگاه‌های واقعی اجرا کنید، یا برای یک ابزار مستقل و متعلق به جامعه ارزش قائل هستید. اگر همیشه فقط یک اپلیکیشن وب را در یک مرورگر تست می‌کنید و به موبایل، دسکتاپ یا دستگاه‌های ابری نیازی ندارید، ممکن است یک ابزار مخصوص مرورگر برای شروع سبک‌تر به نظر برسد. اگر مطمئن نیستید، با `npm init wdio@latest` [یک پروژه بسازید](/docs/gettingstarted) و آن را امتحان کنید: راه‌اندازی حدود یک دقیقه طول می‌کشد.

## گام‌های بعدی {#next-steps}

- [شروع به کار](/docs/gettingstarted) - یک پروژه بسازید و اولین تست خود را اجرا کنید
- [انواع راه‌اندازی](/docs/setuptypes) - حالت اجراکننده تست یا حالت مستقل (standalone)
- [WebdriverIO برای عامل‌های کدنویسی](/docs/ai-agents) - عامل خود را راه‌اندازی کنید