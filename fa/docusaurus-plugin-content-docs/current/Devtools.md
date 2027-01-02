---
id: devtools
title: DevTools
description: "اجرای تست‌ها را در یک رابط کاربری اشکال‌زدایی مبتنی بر مرورگر که با WebdriverIO، Nightwatch.js و Selenium WebDriver کار می‌کند، مصورسازی، کنترل و بررسی کنید."
---

DevTools به شما کمک می‌کند تا بفهمید چرا یک تست end-to-end شکست می‌خورد. این ابزار در حین اجرای تست‌ها، اسکرین‌شات، صفحه، درخواست‌های شبکه و خروجی کنسول هر مرحله را در یک داشبورد زنده نمایش می‌دهد و همین اطلاعات را برای خطاهای CI در فایل‌های trace قابل بازپخش نگه می‌دارد. این ابزار با **WebdriverIO**، **Nightwatch.js**، **Selenium WebDriver** (با هر runner) و **Python Selenium**، هم در مرورگرها و هم در اپلیکیشن‌های Appium کار می‌کند.

## امکانات {#what-it-provides}

- **اجرای مجدد انتخابی تست‌ها** - روی هر test case یا suite کلیک کنید تا فوراً دوباره اجرا شود ([جزئیات](/docs/devtools/wdio/interactive-test-rerunning))
- **حفظ و اجرای مجدد (مقایسه)** - از یک تست ناموفق snapshot بگیرید، آن را دوباره اجرا کنید و تفاوت دو اجرا را به‌صورت کنار هم و هم‌تراز بر اساس command مشاهده کنید ([جزئیات](/docs/devtools/wdio/preserve-and-rerun))
- **اشکال‌زدایی بصری** - پیش‌نمایش زنده مرورگر را همراه با اسکرین‌شات‌های خودکار پس از هر command ببینید
- **پیگیری اجرا** - لاگ‌های دقیق commandها را همراه با timestamp و نتایج مشاهده کنید
- **نظارت بر شبکه و کنسول** - فراخوانی‌های API و لاگ‌های JavaScript را بررسی کنید ([شبکه](/docs/devtools/wdio/network-logs) · [کنسول](/docs/devtools/wdio/console-logs))
- **پیمایش به کد** - با TestLens مستقیماً به فایل‌های منبع تست بروید ([جزئیات](/docs/devtools/wdio/testlens))
- **ضبط sessionها** - ویدیوی پیوسته `.webm` از مرورگر، برای هر session ([جزئیات](/docs/devtools/wdio/screencast))
- **موبایل** - sessionهای Appium (مرورگر موبایل، اپلیکیشن‌های native و hybrid) در حالت زنده و حالت trace ([جزئیات](/docs/devtools/mobile))
- **حالت Trace** - مسیر ضبط headless که یک artifact قابل حمل `trace.zip` برای بازپخش آفلاین یا استفاده توسط agentها تولید می‌کند ([جزئیات](/docs/devtools/wdio/trace-mode))

## نحوه کارکرد {#how-it-works}

1. تست‌های خود را طبق روال معمول اجرا کنید
2. DevTools به‌طور خودکار یک پنجره مرورگر در `http://localhost:3000` باز می‌کند
3. رابط کاربری، سلسله‌مراتب تست‌ها، پیش‌نمایش مرورگر، timeline مربوط به commandها و لاگ‌ها را به‌صورت بلادرنگ نمایش می‌دهد
4. پس از پایان تست‌ها، روی هر تست کلیک کنید تا دوباره اجرا شود؛ اجرای مجدد در یک پروسه تست جدید انجام می‌شود و در همان پنجره داشبورد نمایش داده می‌شود

## فریم‌ورک خود را انتخاب کنید {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` تست‌های WebdriverIO را که با Mocha، Jasmine یا Cucumber اجرا می‌شوند، در مرورگرها و اپلیکیشن‌های Appium اشکال‌زدایی می‌کند.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` تست‌های Nightwatch.js را در مرورگرها و اپلیکیشن‌های Appium، بدون نیاز به هیچ تغییری در تست‌های شما، اشکال‌زدایی می‌کند.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` تست‌های Selenium WebDriver در JavaScript را که با Mocha، Jest، Cucumber یا یک اسکریپت ساده اجرا می‌شوند، اشکال‌زدایی می‌کند.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` تست‌های Python Selenium را که با pytest یا یک اسکریپت ساده اجرا می‌شوند، اشکال‌زدایی می‌کند (به تب‌های Python مراجعه کنید).

برای باز کردن یک فایل trace، دستور `show-trace` را اجرا کنید. این دستور همراه با هر adapter و همچنین با `@wdio/devtools-backend`، یعنی سروری که پشت داشبورد قرار دارد، ارائه می‌شود ([Trace Player](/docs/devtools/trace-player)).

## اشکال‌زدایی یک تست ناموفق {#debug-a-failing-test}

راهنماهای گام‌به‌گام برای یافتن علت شکست یک تست، چه روی سیستم خودتان، چه به‌عنوان یک تست flaky و چه فقط در CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests)، [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript و Python) و [Nightwatch](/docs/devtools/debug-nightwatch-tests).