---
id: proxy
title: راه‌اندازی پراکسی
description: "درخواست‌ها را از طریق یک پراکسی هدایت کنید، چه بین تست‌ها و درایور و چه بین مرورگر و اینترنت."
---

شما می‌توانید دو نوع مختلف از درخواست‌ها را از طریق یک پراکسی تونل کنید:

- اتصال بین اسکریپت تست شما و درایور مرورگر (یا endpoint مربوط به WebDriver)
- اتصال بین مرورگر و اینترنت

## پراکسی بین درایور و تست {#proxy-between-driver-and-test}

اگر شرکت شما یک پراکسی سازمانی (مثلاً روی `http://my.corp.proxy.com:9090`) برای همه درخواست‌های خروجی دارد، دو گزینه برای پیکربندی WebdriverIO جهت استفاده از پراکسی دارید:

### گزینه ۱: استفاده از متغیرهای محیطی (توصیه‌شده) {#option-1-using-environment-variables-recommended}

از نسخه v9.12.0 در WebdriverIO به بعد، می‌توانید به‌سادگی متغیرهای محیطی استاندارد پراکسی را تنظیم کنید:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

سپس تست‌های خود را طبق معمول اجرا کنید. WebdriverIO به‌طور خودکار از این متغیرهای محیطی برای پیکربندی پراکسی استفاده خواهد کرد.

### گزینه ۲: استفاده از setGlobalDispatcher در undici {#option-2-using-undicis-setglobaldispatcher}

برای پیکربندی‌های پیشرفته‌تر پراکسی یا در صورتی که به کنترل برنامه‌نویسی نیاز دارید، می‌توانید از متد `setGlobalDispatcher` در undici استفاده کنید:

#### نصب undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

از نسخه v10، WebdriverIO از `undici` نسخه 8 استفاده می‌کند. این نسخه dispatcherی را که توسط `undici` 6 یا `undici` 7 قدیمی‌تر از 7.27 تنظیم شده باشد نمی‌بیند: در این صورت درخواست‌های آن بدون هیچ خطایی از پراکسی عبور نمی‌کنند.

#### افزودن setGlobalDispatcher از undici به فایل پیکربندی {#add-undici-setglobaldispatcher-to-your-config-file}

دستور require زیر را به بالای فایل پیکربندی خود اضافه کنید.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

اطلاعات بیشتر درباره پیکربندی پراکسی را می‌توانید [اینجا](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md) پیدا کنید.

### از کدام روش استفاده کنم؟ {#which-method-should-i-use}

- **از متغیرهای محیطی استفاده کنید** اگر رویکردی ساده و استاندارد می‌خواهید که در ابزارهای مختلف کار کند و نیازی به تغییر کد نداشته باشد.
- **از setGlobalDispatcher استفاده کنید** اگر به قابلیت‌های پیشرفته پراکسی مانند احراز هویت سفارشی، پیکربندی‌های متفاوت پراکسی برای هر محیط نیاز دارید، یا می‌خواهید رفتار پراکسی را به‌صورت برنامه‌نویسی کنترل کنید.

هر دو روش به‌طور کامل پشتیبانی می‌شوند و WebdriverIO ابتدا وجود یک dispatcher سراسری را بررسی می‌کند و سپس در صورت نبود آن به سراغ متغیرهای محیطی می‌رود.

### Sauce Connect Proxy {#sauce-connect-proxy}

اگر از [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5) استفاده می‌کنید، آن را به این صورت اجرا کنید:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## پراکسی برای دانلود مرورگر و درایور {#proxy-for-browser-and-driver-downloads}

WebdriverIO مرورگر و درایور مورد نیاز خود را در صورتی که هنوز نصب نشده باشند دانلود می‌کند.

- دانلودهای **Geckodriver و Edgedriver** از `HTTPS_PROXY`، `HTTP_PROXY` و `NO_PROXY` استفاده می‌کنند. dispatcherی که با `setGlobalDispatcher` تنظیم شده باشد بر این متغیرها اولویت دارد.
- دانلودهای **Chrome، Chromium، Firefox و Chromedriver** تنها زمانی از `HTTPS_PROXY`، `HTTP_PROXY` و `NO_PROXY` استفاده می‌کنند که یکی از شرایط زیر برقرار باشد:
  - بسته `proxy-agent` در پروژه شما نصب شده باشد:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js با پشتیبانی داخلی از پراکسی اجرا شود:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO بسته `proxy-agent` را برای شما نصب نمی‌کند، زیرا درخت وابستگی‌های آن دارای هشدارهای امنیتی بدون راه‌حل است. هنگامی که یک متغیر پراکسی تنظیم شده باشد و هیچ‌یک از این گزینه‌ها فعال نباشد، WebdriverIO پیش از اولین دانلود یک هشدار ثبت می‌کند.

## پراکسی بین مرورگر و اینترنت {#proxy-between-browser-and-internet}

برای تونل کردن اتصال بین مرورگر و اینترنت، می‌توانید یک پراکسی راه‌اندازی کنید که (برای مثال) می‌تواند برای ثبت اطلاعات شبکه و سایر داده‌ها با ابزارهایی مانند [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy) مفید باشد.

پارامترهای `proxy` را می‌توان از طریق capabilities استاندارد به روش زیر اعمال کرد:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

برای اطلاعات بیشتر، [مشخصات WebDriver](https://w3c.github.io/webdriver/#proxy) را ببینید.