---
id: githubactions
title: Github Actions
description: "تست‌های WebdriverIO خود را با افزودن یک فایل workflow به مخزن خود، روی GitHub Actions اجرا کنید."
---

اگر مخزن شما روی Github میزبانی می‌شود، می‌توانید از [Github Actions](https://docs.github.com/en/actions) برای اجرای تست‌های خود روی زیرساخت Github استفاده کنید.

1. هر بار که تغییرات را push می‌کنید
2. در هر بار ایجاد pull request
3. در زمان‌بندی مشخص
4. با اجرای دستی

در ریشه مخزن خود، یک دایرکتوری `.github/workflows` ایجاد کنید. یک فایل Yaml اضافه کنید، برای مثال `.github/workflows/ci.yaml`. در آنجا نحوه اجرای تست‌های خود را پیکربندی خواهید کرد.

برای پیاده‌سازی مرجع به [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) و برای [نمونه اجراهای تست](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI) مراجعه کنید.

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

برای اطلاعات بیشتر درباره ایجاد فایل‌های workflow به [مستندات Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) مراجعه کنید.

## Firefox روی runnerهای Windows {#firefox-on-windows-runners}

به‌طور پیش‌فرض، Geckodriver هر پروفایل موقت Firefox را در `%TEMP%` روی دیسک سیستمی `C:` ایجاد می‌کند. روی یک runner ویندوزی میزبانی‌شده توسط GitHub، چندین نشست Firefox که هم‌زمان شروع می‌شوند صف دیسک `C:` را پر می‌کنند. در نتیجه نشست‌های در حال اجرای Firefox به مدت ۵ تا ۲۰ ثانیه پاسخ نمی‌دهند و تست‌ها با timeout مواجه می‌شوند.

هنگامی که WebdriverIO، Geckodriver را روی Windows در GitHub Actions اجرا می‌کند (یعنی `RUNNER_TEMP` تنظیم شده است)، پروفایل‌های Firefox را در `RUNNER_TEMP` ایجاد می‌کند که در runnerهای میزبانی‌شده توسط GitHub روی `D:` قرار دارد. Geckodriver همچنان هر پروفایل را پس از پایان نشست حذف می‌کند. مقدار `profileRoot` که خودتان تنظیم کنید همیشه اولویت دارد. برای نگه داشتن پروفایل‌ها در `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

اندازه‌گیری‌شده روی `windows-latest` (Windows Server 2025، ۲ هسته، ۴ پردازنده منطقی)، با حداکثر ۴ نشست Chrome و Firefox به‌طور هم‌زمان، هر کدام ۱۰ job:

| محل پروفایل‌ها | توقف‌های Firefox به مدت ۵ ثانیه یا بیشتر | شروع نشست (`POST /session`)، میانه / بیشینه |
|---|---|---|
| `%TEMP%` روی `C:` | ۱۴، در ۷ از ۱۰ job | 7.3 s / 36.0 s |
| `RUNNER_TEMP` روی `D:` | 0 | 2.3 s / 13.0 s |

سایر سیستم‌های CI مقدار `RUNNER_TEMP` را تنظیم نمی‌کنند، بنابراین پروفایل‌ها در `%TEMP%` باقی می‌مانند. اگر همین توقف‌ها را در آنجا مشاهده کردید، `profileRoot` را روی پوشه‌ای در دیسکی غیر از دیسک سیستمی تنظیم کنید:

| سیستم CI | پیش‌فرض در WebdriverIO | پوشه موقت CI |
|---|---|---|
| GitHub Actions، میزبانی‌شده توسط GitHub | پروفایل‌ها در `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions، self-hosted | پروفایل‌ها در `RUNNER_TEMP` (بررسی کنید که روی دیسک سیستمی نباشد) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (اندازه‌گیری نشده) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| سایر سیستم‌های CI | `%TEMP%` | — |