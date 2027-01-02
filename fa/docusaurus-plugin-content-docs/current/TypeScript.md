---
id: typescript
title: راه‌اندازی TypeScript
description: "تست‌های WebdriverIO را با tsx به زبان TypeScript بنویسید، فایل tsconfig.json را پیکربندی کنید و تعاریف نوع را برای فریم‌ورک‌ها، سرویس‌ها و دستورات سفارشی اضافه کنید."
---

شما می‌توانید تست‌ها را با استفاده از [TypeScript](http://www.typescriptlang.org) بنویسید تا از تکمیل خودکار و ایمنی نوع (type safety) بهره‌مند شوید.

شما باید [`tsx`](https://github.com/privatenumber/tsx) را در `devDependencies` نصب کنید، از طریق:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO به طور خودکار تشخیص می‌دهد که آیا این وابستگی‌ها نصب شده‌اند یا خیر و پیکربندی و تست‌های شما را کامپایل می‌کند. اطمینان حاصل کنید که یک فایل `tsconfig.json` در همان دایرکتوری پیکربندی WDIO خود دارید.

#### TSConfig سفارشی {#custom-tsconfig}

اگر نیاز دارید مسیر متفاوتی برای `tsconfig.json` تنظیم کنید، لطفاً متغیر محیطی TSCONFIG_PATH را با مسیر مورد نظر خود تنظیم کنید، یا از [تنظیم tsConfigPath](/docs/configurationfile) در پیکربندی wdio استفاده کنید.

به عنوان جایگزین، می‌توانید از [متغیر محیطی](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) مربوط به `tsx` استفاده کنید.

#### شرایط Export سفارشی {#custom-export-conditions}

اگر یک پکیج از یک شرط (condition) سفارشی در `exports` یا `imports` فایل `package.json` خود استفاده کند، برای مثال یک monorepo که از شرط `development` برای بارگذاری سورس TypeScript به جای JavaScript ساخته‌شده استفاده می‌کند، باید هنگام اجرای WebdriverIO آن شرط را در Node.js فعال کنید. تنظیم `compilerOptions.customConditions` در `tsconfig.json` کافی نیست: این تنظیم فقط resolution نوع‌ها در TypeScript را پیکربندی می‌کند و [`tsx` آن را در زمان اجرا در نظر نمی‌گیرد](https://github.com/privatenumber/tsx/issues/574).

به جای آن، شرط را از طریق `NODE_OPTIONS` ارسال کنید:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

در ویندوز، پیش از اجرای دستور، متغیر را با `$env:NODE_OPTIONS = "--conditions=development"` در PowerShell تنظیم کنید، یا از ابزاری مانند [`cross-env`](https://www.npmjs.com/package/cross-env) استفاده کنید. برای فعال کردن بیش از یک شرط، فلگ را تکرار کنید، برای مثال `--conditions=development --conditions=custom`. اگر از قبل `NODE_OPTIONS` را تنظیم کرده‌اید، فلگ را به مقدار موجود اضافه کنید به جای اینکه آن را جایگزین کنید.

تنظیم متغیر در محیط، شرط را روی فایل `wdio.conf.ts`، همه چیزهایی که آن import می‌کند و تمام پردازه‌های worker اعمال می‌کند. اگر فقط فایل‌های تست شما به این شرط نیاز دارند و از Mocha، Jasmine یا Cucumber استفاده می‌کنید، می‌توانید به جای آن، شرط را از طریق `runnerEnv` در پیکربندی خود تنظیم کنید:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

توجه داشته باشید که `runnerEnv` فقط روی پردازه‌های worker تأثیر می‌گذارد. این تنظیم هیچ تأثیری روی فایل پیکربندی یا import‌های آن ندارد، زیرا WebdriverIO باید ابتدا پیکربندی را بارگذاری کند تا بتواند `runnerEnv` را بخواند. همچنین با [فریم‌ورک Vitest](vitest-framework) کار نمی‌کند: Vitest workerهای خودش را راه‌اندازی می‌کند و `runnerEnv` را تنها پس از اجرای آن‌ها دریافت می‌کند، که برای اعمال فلگ توسط Node.js بسیار دیر است. در هر دو حالت، `NODE_OPTIONS` را همان‌طور که در بالا نشان داده شد هنگام اجرای `wdio` تنظیم کنید.

برای آشنایی با نحوه انتخاب exportهای پکیج توسط شرط‌ها، مستندات Node.js درباره [resolve کردن شرط‌های کاربر](https://nodejs.org/api/packages.html#resolving-user-conditions) را ببینید.

#### بررسی نوع (Type Checking) {#type-checking}

توجه داشته باشید که `tsx` از بررسی نوع پشتیبانی نمی‌کند - اگر می‌خواهید نوع‌های خود را بررسی کنید، باید این کار را در یک مرحله جداگانه با `tsc` انجام دهید.

## راه‌اندازی فریم‌ورک {#framework-setup}

فایل `tsconfig.json` شما به موارد زیر نیاز دارد:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

لطفاً از import کردن صریح `webdriverio` یا `@wdio/sync` خودداری کنید.
نوع‌های `WebdriverIO` و `WebDriver` پس از اضافه شدن به `types` در `tsconfig.json` از هر جایی قابل دسترسی هستند. اگر از سرویس‌ها، پلاگین‌های اضافی WebdriverIO یا پکیج اتوماسیون `devtools` استفاده می‌کنید، لطفاً آن‌ها را نیز به لیست `types` اضافه کنید، زیرا بسیاری از آن‌ها تایپ‌های اضافی ارائه می‌دهند.

## نوع‌های فریم‌ورک {#framework-types}

بسته به فریم‌ورکی که استفاده می‌کنید، باید نوع‌های آن فریم‌ورک را به ویژگی types در `tsconfig.json` اضافه کنید و همچنین تعاریف نوع آن را نصب کنید. این موضوع به‌ویژه زمانی اهمیت دارد که بخواهید از پشتیبانی نوع برای کتابخانه assertion داخلی [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio) برخوردار باشید.

برای مثال، اگر تصمیم دارید از فریم‌ورک Mocha استفاده کنید، باید `@types/mocha` را نصب کرده و آن را به این صورت اضافه کنید تا همه نوع‌ها به صورت سراسری در دسترس باشند:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` پکیج `@types/jasmine` را بارگذاری می‌کند که `jasmine`، `spyOn` و `expectAsync` را فراهم می‌کند. با `@wdio/jasmine-framework`، تابع سراسری `expect` برای matcherهای همگام Jasmine مقدار `void` و برای matcherهای WebdriverIO و matcherهای ناهمگام Jasmine یک `Promise` برمی‌گرداند. `expectAsync` نیز matcherهای WebdriverIO را دارد. export `expect` از `expect-webdriverio` همچنان matcherهای Jest خود را حفظ می‌کند.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## سرویس‌ها {#services}

اگر از سرویس‌هایی استفاده می‌کنید که دستوراتی را به scope مرورگر اضافه می‌کنند، باید آن‌ها را نیز در `tsconfig.json` خود بگنجانید. برای مثال، اگر از `@wdio/lighthouse-service` استفاده می‌کنید، مطمئن شوید که آن را نیز به `types` اضافه کرده‌اید، برای مثال:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

افزودن سرویس‌ها و گزارش‌دهنده‌ها (reporters) به پیکربندی TypeScript، ایمنی نوع فایل پیکربندی WebdriverIO شما را نیز تقویت می‌کند.

## تعاریف نوع {#type-definitions}

هنگام اجرای دستورات WebdriverIO، معمولاً همه ویژگی‌ها نوع‌دهی شده‌اند، بنابراین نیازی به import کردن نوع‌های اضافی ندارید. با این حال، مواردی وجود دارد که می‌خواهید متغیرها را از پیش تعریف کنید. برای اطمینان از ایمنی نوع این متغیرها، می‌توانید از تمام نوع‌های تعریف‌شده در پکیج [`@wdio/types`](https://www.npmjs.com/package/@wdio/types) استفاده کنید. برای مثال، اگر می‌خواهید گزینه remote را برای `webdriverio` تعریف کنید، می‌توانید این کار را انجام دهید:

```ts
import type { Options } from '@wdio/types'

// اینجا مثالی است که ممکن است بخواهید نوع‌ها را مستقیماً import کنید
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // خطا: نوع 'string' قابل انتساب به نوع 'number' نیست.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// برای موارد دیگر، می‌توانید از فضای نام `WebdriverIO` استفاده کنید
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // سایر گزینه‌های پیکربندی
}
```

## نکات و راهنمایی‌ها {#tips-and-hints}

### کامپایل و Lint {#compile--lint}

برای اطمینان کامل، می‌توانید بهترین روش‌ها را دنبال کنید: کد خود را با کامپایلر TypeScript کامپایل کنید (اجرای `tsc` یا `npx tsc`) و [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) را روی [pre-commit hook](https://github.com/typicode/husky) اجرا کنید.