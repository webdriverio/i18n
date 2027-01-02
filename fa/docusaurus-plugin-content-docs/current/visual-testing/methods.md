---
id: methods
title: متدها
description: "از متدهای save و check سرویس بصری برای گرفتن اسکرین‌شات و مقایسهٔ صفحه‌ها، المنت‌ها و صفحه‌های کامل با تصاویر مبنا استفاده کنید."
---

متدهای زیر به آبجکت سراسری [`browser`](/docs/api/browser) در WebdriverIO اضافه می‌شوند.

## متدهای ذخیره {#save-methods}

:::info نکته
از متدهای ذخیره فقط زمانی استفاده کنید که **نمی‌خواهید** صفحه‌ها را مقایسه کنید و فقط می‌خواهید از یک المنت یا صفحه اسکرین‌شات بگیرید.
:::

### `saveElement` {#saveelement}

تصویری از یک المنت را ذخیره می‌کند.

#### نحوهٔ استفاده {#usage}

```ts
await browser.saveElement(
    // element
    await $('#element-selector'),
    // tag
    'your-reference',
    // saveElementOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support}

- مرورگرهای دسکتاپ
- مرورگرهای موبایل
- اپلیکیشن‌های هیبریدی موبایل
- اپلیکیشن‌های نیتیو موبایل

#### پارامترها {#parameters}

-   **`element`:**
    -   **اجباری:** بله
    -   **نوع:** WebdriverIO Element
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`saveElementOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های ذخیره](./method-options#save-options) مراجعه کنید

#### خروجی: {#output}

به صفحهٔ [خروجی تست](./test-output#savescreenelementfullpagescreen) مراجعه کنید.

### `saveScreen` {#savescreen}

تصویری از viewport را ذخیره می‌کند.

#### نحوهٔ استفاده {#usage-1}

```ts
await browser.saveScreen(
    // tag
    'your-reference',
    // saveScreenOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-1}

- مرورگرهای دسکتاپ
- مرورگرهای موبایل
- اپلیکیشن‌های هیبریدی موبایل
- اپلیکیشن‌های نیتیو موبایل

#### پارامترها {#parameters-1}
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`saveScreenOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های ذخیره](./method-options#save-options) مراجعه کنید

#### خروجی: {#output-1}

به صفحهٔ [خروجی تست](./test-output#savescreenelementfullpagescreen) مراجعه کنید.

### `saveFullPageScreen` {#savefullpagescreen}

#### نحوهٔ استفاده {#usage-2}

تصویری از کل صفحه را ذخیره می‌کند.

```ts
await browser.saveFullPageScreen(
    // tag
    'your-reference',
    // saveFullPageScreenOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-2}

- مرورگرهای دسکتاپ
- مرورگرهای موبایل

#### پارامترها {#parameters-2}
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`saveFullPageScreenOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های ذخیره](./method-options#save-options) مراجعه کنید

#### خروجی: {#output-2}

به صفحهٔ [خروجی تست](./test-output#savescreenelementfullpagescreen) مراجعه کنید.

### `saveTabbablePage` {#savetabbablepage}

تصویری از کل صفحه به همراه خطوط و نقاط قابل پیمایش با Tab (tabbable) را ذخیره می‌کند.

#### نحوهٔ استفاده {#usage-3}

```ts
await browser.saveTabbablePage(
    // tag
    'your-reference',
    // saveTabbableOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-3}

- مرورگرهای دسکتاپ

#### پارامترها {#parameters-3}
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`saveTabbableOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های ذخیره](./method-options#save-options) مراجعه کنید

#### خروجی: {#output-3}

به صفحهٔ [خروجی تست](./test-output#savescreenelementfullpagescreen) مراجعه کنید.

## متدهای بررسی {#check-methods}

:::info نکته
هنگامی که متدهای `check` برای اولین بار استفاده می‌شوند، هشدار زیر را در لاگ‌ها مشاهده خواهید کرد. این بدان معناست که اگر می‌خواهید تصویر مبنای (baseline) خود را ایجاد کنید، نیازی به ترکیب متدهای `save` و `check` ندارید.

```shell
#####################################################################################
 Baseline image not found, save the actual image manually to the baseline.
 The image can be found here:
 /Users/wswebcreation/project/.tmp/actual/desktop_chrome/examplePage-chrome-latest-1366x768.png
 If you want the module to auto save a non existing image to the baseline you
 can provide 'autoSaveBaseline: true' to the options.
#####################################################################################
```

:::

### `checkElement` {#checkelement}

تصویری از یک المنت را با یک تصویر مبنا مقایسه می‌کند.

#### نحوهٔ استفاده {#usage-4}

```ts
await browser.checkElement(
    // element
    '#element-selector',
    // tag
    'your-reference',
    // checkElementOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-4}

- مرورگرهای دسکتاپ
- مرورگرهای موبایل
- اپلیکیشن‌های هیبریدی موبایل
- اپلیکیشن‌های نیتیو موبایل

#### پارامترها {#parameters-4}
-   **`element`:**
    -   **اجباری:** بله
    -   **نوع:** WebdriverIO Element
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`checkElementOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های مقایسه/بررسی](./method-options#compare-check-options) مراجعه کنید

#### خروجی: {#output-4}

به صفحهٔ [خروجی تست](./test-output#checkscreenelementfullpagescreen) مراجعه کنید.

### `checkScreen` {#checkscreen}

تصویری از viewport را با یک تصویر مبنا مقایسه می‌کند.

#### نحوهٔ استفاده {#usage-5}

```ts
await browser.checkScreen(
    // tag
    'your-reference',
    // checkScreenOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-5}

- مرورگرهای دسکتاپ
- مرورگرهای موبایل
- اپلیکیشن‌های هیبریدی موبایل
- اپلیکیشن‌های نیتیو موبایل

#### پارامترها {#parameters-5}
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`checkScreenOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های مقایسه/بررسی](./method-options#compare-check-options) مراجعه کنید

#### خروجی: {#output-5}

به صفحهٔ [خروجی تست](./test-output#checkscreenelementfullpagescreen) مراجعه کنید.

### `checkFullPageScreen` {#checkfullpagescreen}

تصویری از کل صفحه را با یک تصویر مبنا مقایسه می‌کند.

#### نحوهٔ استفاده {#usage-6}

```ts
await browser.checkFullPageScreen(
    // tag
    'your-reference',
    // checkFullPageOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-6}

- مرورگرهای دسکتاپ
- مرورگرهای موبایل

#### پارامترها {#parameters-6}
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`checkFullPageOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های مقایسه/بررسی](./method-options#compare-check-options) مراجعه کنید

#### خروجی: {#output-6}

به صفحهٔ [خروجی تست](./test-output#checkscreenelementfullpagescreen) مراجعه کنید.

### `checkTabbablePage` {#checktabbablepage}

تصویری از کل صفحه به همراه خطوط و نقاط قابل پیمایش با Tab (tabbable) را با یک تصویر مبنا مقایسه می‌کند.

#### نحوهٔ استفاده {#usage-7}

```ts
await browser.checkTabbablePage(
    // tag
    'your-reference',
    // checkTabbableOptions
    {
        // ...
    }
);
```

#### پشتیبانی {#support-7}

- مرورگرهای دسکتاپ

#### پارامترها {#parameters-7}
-   **`tag`:**
    -   **اجباری:** بله
    -   **نوع:** string
-   **`checkTabbableOptions`:**
    -   **اجباری:** خیر
    -   **نوع:** آبجکتی از گزینه‌ها، به [گزینه‌های مقایسه/بررسی](./method-options#compare-check-options) مراجعه کنید

#### خروجی: {#output-7}

به صفحهٔ [خروجی تست](./test-output#checkscreenelementfullpagescreen) مراجعه کنید.