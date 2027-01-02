---
id: gettingstarted
title: شروع به کار
description: با دستور npm init wdio@latest یک پروژه WebdriverIO بسازید، اولین تست خود را اجرا کنید و راهنمای بعدی را برای پلتفرم خود پیدا کنید.
---

WebdriverIO را با یک دستور در یک پروژه موجود یا جدید راه‌اندازی کنید و سپس اولین تست خود را اجرا کنید. ویزارد پیکربندی از شما می‌پرسد چه چیزی را می‌خواهید تست کنید (وب، موبایل، دسکتاپ یا افزونه‌های VS Code)، از کدام فریم‌ورک و گزارش‌دهنده‌ها استفاده کنید، و همه چیز را برای شما نصب می‌کند.

:::info
این مستندات مربوط به WebdriverIO __v10__ است. هنوز از v9 استفاده می‌کنید؟ از [مستندات v9](https://v9.webdriver.io) استفاده کنید یا [راهنمای مهاجرت به v10](/docs/v10-migration) را دنبال کنید.
:::

:::tip از یک عامل کدنویسی (coding agent) استفاده می‌کنید؟
آن را به [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) ارجاع دهید یا سرور MCP مستندات را در `https://webdriver.io/mcp` متصل کنید. [WebdriverIO برای عامل‌های کدنویسی](/docs/ai-agents) را ببینید.
:::

## راه‌اندازی WebdriverIO {#initiate-a-webdriverio-setup}

[جعبه‌ابزار شروع WebdriverIO](https://www.npmjs.com/package/create-wdio) یک راه‌اندازی کامل WebdriverIO را به یک پروژه موجود یا جدید اضافه می‌کند. در دایرکتوری ریشه یک پروژه موجود، اجرا کنید:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

یا اگر می‌خواهید یک پروژه جدید ایجاد کنید:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

در Yarn 2 یا بالاتر، Plug'n'Play پشتیبانی نمی‌شود. قبل از اجرای ویزارد، `nodeLinker: node-modules` را به فایل `.yarnrc.yml` پروژه اضافه کنید:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1 پشتیبانی نمی‌شود.

:::

```sh
yarn create wdio .
```

یا اگر می‌خواهید یک پروژه جدید ایجاد کنید:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

یا اگر می‌خواهید یک پروژه جدید ایجاد کنید:

```sh
pnpm create wdio@latest ./path/to/new/project
```

در pnpm 11 یا بالاتر، ویزارد مقدار `strictDepBuilds: false` را در فایل `pnpm-workspace.yaml` پروژه ذخیره می‌کند: در این صورت pnpm به جای اینکه با خطا متوقف شود، اسکریپت‌های build بسته‌های نصب‌شده را نادیده می‌گیرد. WebdriverIO به این اسکریپت‌ها نیازی ندارد. وقتی فقط یک پوشه والد فایل `pnpm-workspace.yaml` داشته باشد، ویزارد هیچ فایلی را تغییر نمی‌دهد و به شما می‌گوید این تنظیم را کجا اضافه کنید.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

یا اگر می‌خواهید یک پروژه جدید ایجاد کنید:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

این دستور واحد، ابزار CLI مربوط به WebdriverIO را دانلود می‌کند و یک ویزارد پیکربندی را اجرا می‌کند که به شما در پیکربندی مجموعه تست‌هایتان کمک می‌کند.

<CreateProjectAnimation />

ویزارد مجموعه‌ای از سؤالات را می‌پرسد که شما را در مراحل راه‌اندازی راهنمایی می‌کند. می‌توانید پارامتر `--yes` را ارسال کنید تا یک راه‌اندازی پیش‌فرض انتخاب شود که از Mocha با Chrome و الگوی [Page Object](https://martinfowler.com/bliki/PageObject.html) استفاده می‌کند.

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

در Yarn 2 یا بالاتر، ابتدا `nodeLinker: node-modules` را به فایل `.yarnrc.yml` پروژه اضافه کنید: Plug'n'Play پشتیبانی نمی‌شود.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### پاسخ به ویزارد با فلگ‌ها {#answer-the-wizard-with-flags}

هر سؤال در ویزارد یک فلگ خط فرمان دارد. هر فلگ به سؤال مربوط به خود پاسخ می‌دهد و ویزارد فقط بقیه سؤالات را می‌پرسد. همراه با `--yes`، ویزارد برای بقیه از مقادیر پیش‌فرض استفاده می‌کند و هرگز سؤالی نمی‌پرسد؛ این دقیقاً همان چیزی است که یک عامل کدنویسی یا یک job در CI به آن نیاز دارد:

```sh
# Cucumber in JavaScript, with the spec and JUnit reporters
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox and Edge instead of Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# An Android app with Appium
npm init wdio@latest . -- --yes --mobile-environment android

# React component tests
npm init wdio@latest . -- --yes --runner component --preset react

# Write the config, but install the dependencies yourself
npm init wdio@latest . -- --yes --no-npm-install
```

در Yarn، pnpm و bun، فلگ‌ها را بدون جداکننده `--` ارسال کنید، برای مثال `pnpm create wdio@latest . --yes --framework cucumber`.

رایج‌ترین فلگ‌ها:

| فلگ | مقادیر |
| --- | --- |
| `--runner` | `e2e` (پیش‌فرض)، `component`، `desktop`، `vscode`، `roku` |
| `--framework` | `mocha` (پیش‌فرض)، `jasmine`، `cucumber`، `vitest`، `serenity-mocha`، `serenity-jasmine`، `serenity-cucumber` |
| `--typescript` / `--no-typescript` | وقتی پروژه دارای `tsconfig.json` باشد، TypeScript پیش‌فرض است |
| `--browsers` | فهرست جداشده با کاما از `chrome` (پیش‌فرض)، `firefox`، `safari`، `edge` |
| `--mobile-environment` | `android`، `ios` |
| `--backend` | `local` (پیش‌فرض)، `saucelabs`، `browserstack`، `experitest`، `grid`، `other` |
| `--preset` | `lit`، `vue`، `svelte`، `solid`، `stencil`، `react`، `preact`، `other`، همراه با `--runner component` |
| `--desktop-framework` | `electron`، `tauri`، `dioxus`، `macos`، همراه با `--runner desktop` |
| `--reporters`، `--services`، `--plugins` | نام‌های کوتاه جداشده با کاما، برای مثال `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | نوشتن بخش `AGENTS.md` و مهارت `wdio-session` (به‌طور پیش‌فرض فعال) |
| `--npm-install` / `--no-npm-install` | نصب وابستگی‌ها (به‌طور پیش‌فرض فعال) |

دستور `npm init wdio@latest -- --help` همه فلگ‌ها، مقادیری که می‌پذیرند و سؤالی که به آن پاسخ می‌دهند را فهرست می‌کند. فلگ‌های بولین پیشوند `--no-` می‌گیرند. همین فلگ‌ها با `npx wdio config` نیز کار می‌کنند.

ویزارد هر فلگ را با راه‌اندازی شما بررسی می‌کند. یک مقدار ناشناخته، فلگی برای سؤالی که ویزارد نمی‌پرسد، یا مقداری که برای راه‌اندازی شما ارائه نمی‌شود، ویزارد را پیش از نوشتن هر فایلی با کد خروج 2 متوقف می‌کند:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## نصب دستی CLI {#install-cli-manually}

همچنین می‌توانید بسته CLI را به‌صورت دستی به پروژه خود اضافه کنید:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # prints e.g. `8.13.10`

# run configuration wizard
npx wdio config
```

pnpm 11 نصب را به دلیل اسکریپت‌های نصب `edgedriver` و `geckodriver` با خطای `ERR_PNPM_IGNORED_BUILDS` متوقف می‌کند. این اسکریپت‌ها فقط درایورها را از پیش دانلود می‌کنند و WebdriverIO هنگام شروع یک session، درایور موجود نبودن را دانلود می‌کند. برای نادیده گرفتن آن‌ها، آن‌ها را به `allowBuilds` در `pnpm-workspace.yaml` خود اضافه کنید. برای حفظ دانلود از پیش، مقدار یک مورد را به جای آن `true` قرار دهید:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## اجرای تست {#run-test}

می‌توانید مجموعه تست خود را با استفاده از دستور `run` و اشاره به فایل پیکربندی WebdriverIO که به تازگی ایجاد کرده‌اید، شروع کنید:

```sh
npx wdio run ./wdio.conf.js
```

اگر می‌خواهید فایل‌های تست خاصی را اجرا کنید، می‌توانید پارامتر `--spec` را اضافه کنید:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

یا suiteهایی را در فایل پیکربندی خود تعریف کنید و فقط فایل‌های تست تعریف‌شده در یک suite را اجرا کنید:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## اجرا در یک اسکریپت {#run-in-a-script}

اگر می‌خواهید از WebdriverIO به عنوان یک موتور اتوماسیون در [حالت مستقل (Standalone Mode)](/docs/setuptypes#standalone-mode) درون یک اسکریپت Node.JS استفاده کنید، می‌توانید WebdriverIO را مستقیماً نصب کرده و به عنوان یک بسته از آن استفاده کنید، برای مثال برای گرفتن اسکرین‌شات از یک وب‌سایت:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__توجه:__ همه دستورات WebdriverIO ناهمزمان (asynchronous) هستند و باید با استفاده از [`async/await`](https://javascript.info/async-await) به درستی مدیریت شوند.

## ضبط تست‌ها {#record-tests}

WebdriverIO ابزارهایی ارائه می‌دهد که با ضبط اقدامات تست شما روی صفحه و تولید خودکار اسکریپت‌های تست WebdriverIO، به شما در شروع کار کمک می‌کنند. برای اطلاعات بیشتر [ضبط تست‌ها با Chrome DevTools Recorder](/docs/record) را ببینید.

## پیش‌نیازهای سیستم {#system-requirements}

باید [Node.js](http://nodejs.org) را نصب داشته باشید.

- حداقل نسخه v22.23.4، v24.22.1 یا v26.12.1 (یا نسخه‌ای جدیدتر از این شاخه‌ها) را نصب کنید. این‌ها اولین نسخه‌هایی هستند که دارای [مخزن CA به‌روزشده](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) برای رفع مشکل به خطر افتادن CA میانی eMudhra هستند
- فقط نسخه‌هایی که LTS هستند یا LTS خواهند شد به‌طور رسمی پشتیبانی می‌شوند

اگر Node در حال حاضر روی سیستم شما نصب نیست، پیشنهاد می‌کنیم از ابزاری مانند [NVM](https://github.com/creationix/nvm) یا [Volta](https://volta.sh/) برای کمک به مدیریت چندین نسخه فعال Node.js استفاده کنید. NVM یک انتخاب محبوب است، در حالی که Volta نیز جایگزین خوبی است.

## تماشای معرفی {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

ویدیوهای بیشتر در [کانال رسمی YouTube](https://youtube.com/@webdriverio) موجود است.

## گام‌های بعدی {#next-steps}

- پلتفرم خود را انتخاب کنید: [مرورگرهای وب](/docs/platforms/web)، [اپلیکیشن‌های موبایل](/docs/platforms/mobile)، [اپلیکیشن‌های دسکتاپ](/docs/platforms/desktop) یا [افزونه‌ها و ویرایشگرها](/docs/platforms/apps-and-extensions)
- یاد بگیرید چگونه [عناصر را انتخاب کنید](/docs/selectors) و [assertionها](/docs/assertion) را بنویسید
- اجراکننده تست را در [`wdio.conf.ts`](/docs/configurationfile) پیکربندی کنید
- در [Discord](https://discord.webdriver.io) کمک بگیرید