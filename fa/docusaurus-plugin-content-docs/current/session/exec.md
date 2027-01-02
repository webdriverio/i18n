---
id: exec
title: اجرای کد در یک نشست
description: اجرای کد و assertionهای WebdriverIO در یک نشست زندهٔ wdio با exec.
---

`exec` کد WebdriverIO را در نشست باز اجرا می‌کند. از آن زمانی استفاده کنید که یک مرحله بیش از یک `click` یا `fill` ساده باشد، و همچنین برای همهٔ assertionها.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

همیشه دستورها را `await` کنید. `$` یک عنصر برمی‌گرداند و در صورت نبودن آن خطا می‌دهد. `$$` یک فهرست برمی‌گرداند. هیچ حالت sync و هیچ `browser.element` وجود ندارد.

نام‌هایی که تعریف می‌کنید در `exec` بعدی نیز در دسترس می‌مانند. یک `import` در سطح بالا از پوشهٔ پروژه بارگذاری می‌شود.

## آرگومان‌ها {#arguments}

`--args` یک آرایهٔ JSON ارسال می‌کند که کد آن را به‌صورت `args` می‌خواند. در کد ضبط‌شده و خروجی گرفته‌شده، مقادیر مستقیماً نوشته می‌شوند، بنابراین هر مرحله بدون آن‌ها اجرا می‌شود:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

هنگامی که args ارسال می‌شوند، کدی که `args` را تعریف یا مقداردهی کند رد می‌شود. هر استفاده از `args` به‌صورت یک مقدار تازه جایگزین (inline) می‌شود، بنابراین مقایسهٔ هویتی و تغییر از طریق یک متد، مانند `args.push(1)`، در کد ضبط‌شده و خروجی گرفته‌شده حفظ نمی‌شوند.

## Assertionها {#assertions}

assertionها را با `expect-webdriverio` در `exec` قرار دهید. آن را در پروژهٔ خود نصب کنید. بدون آن، `expect(...)` با یک راهنمای نصب شکست می‌خورد.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

وقتی پرسش این است که صفحه چگونه به نظر می‌رسد، از `visual check <tag>` استفاده کنید. این دستور به `@wdio/visual-service` نیاز دارد:

```sh
npx wdio session visual check cart
```

`visual accept cart` آخرین تصویر واقعی مربوط به آن tag را روی baseline کپی می‌کند. این دستور تصاویر قدیمی‌تری را که پیشوند tag یکسانی دارند کپی نمی‌کند.

## چه زمانی به‌جای آن از میان‌بر استفاده کنیم {#when-to-use-a-shortcut-instead}

`click`، `fill`، `type`، `press` و `tap` برای یک تعامل واحد کوتاه‌تر از `exec` هستند و خط WebdriverIO اجراشده را چاپ می‌کنند. استفاده از آن‌ها را همراه با یک ref از آخرین [snapshot](/docs/session/snapshots) ترجیح دهید. از `exec` برای انتظارها، assertionها و هر چیزی که به بیش از یک دستور نیاز دارد استفاده کنید.

## گام‌های بعدی {#next-steps}

- [خروجی گرفتن از یک تست](/docs/session/export) — ذخیرهٔ مراحل، از جمله `exec`
- [دستورها](/docs/session-commands) — فلگ‌های `exec` و `visual`