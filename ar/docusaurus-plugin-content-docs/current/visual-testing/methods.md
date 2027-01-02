---
id: methods
title: الطرق
description: "استخدم طرق الحفظ والتحقق في الخدمة المرئية لالتقاط لقطات الشاشة ومقارنة الشاشات والعناصر والصفحات الكاملة مع الصور المرجعية."
---

تتم إضافة الطرق التالية إلى كائن [`browser`](/docs/api/browser) العام في WebdriverIO.

## طرق الحفظ {#save-methods}

:::info نصيحة
استخدم طرق الحفظ فقط عندما **لا** تريد مقارنة الشاشات، وإنما تريد فقط الحصول على صورة لعنصر أو لقطة شاشة.
:::

### `saveElement` {#saveelement}

يحفظ صورة لعنصر.

#### الاستخدام {#usage}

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

#### الدعم {#support}

- متصفحات سطح المكتب
- متصفحات الهاتف المحمول
- تطبيقات الهاتف المحمول الهجينة
- تطبيقات الهاتف المحمول الأصلية

#### المعلمات {#parameters}

-   **`element`:**
    -   **إلزامي:** نعم
    -   **النوع:** عنصر WebdriverIO
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`saveElementOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات الحفظ](./method-options#save-options)

#### المخرجات: {#output}

راجع صفحة [مخرجات الاختبار](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

يحفظ صورة لإطار العرض.

#### الاستخدام {#usage-1}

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

#### الدعم {#support-1}

- متصفحات سطح المكتب
- متصفحات الهاتف المحمول
- تطبيقات الهاتف المحمول الهجينة
- تطبيقات الهاتف المحمول الأصلية

#### المعلمات {#parameters-1}
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`saveScreenOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات الحفظ](./method-options#save-options)

#### المخرجات: {#output-1}

راجع صفحة [مخرجات الاختبار](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### الاستخدام {#usage-2}

يحفظ صورة للشاشة الكاملة.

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

#### الدعم {#support-2}

- متصفحات سطح المكتب
- متصفحات الهاتف المحمول

#### المعلمات {#parameters-2}
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`saveFullPageScreenOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات الحفظ](./method-options#save-options)

#### المخرجات: {#output-2}

راجع صفحة [مخرجات الاختبار](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

يحفظ صورة للشاشة الكاملة مع خطوط ونقاط التنقل بمفتاح Tab.

#### الاستخدام {#usage-3}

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

#### الدعم {#support-3}

- متصفحات سطح المكتب

#### المعلمات {#parameters-3}
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`saveTabbableOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات الحفظ](./method-options#save-options)

#### المخرجات: {#output-3}

راجع صفحة [مخرجات الاختبار](./test-output#savescreenelementfullpagescreen).

## طرق التحقق {#check-methods}

:::info نصيحة
عند استخدام طرق `check` لأول مرة، سترى التحذير أدناه في السجلات. هذا يعني أنك لا تحتاج إلى الجمع بين طرق `save` و`check` إذا كنت تريد إنشاء الصورة المرجعية الخاصة بك.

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

يقارن صورة لعنصر مع صورة مرجعية.

#### الاستخدام {#usage-4}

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

#### الدعم {#support-4}

- متصفحات سطح المكتب
- متصفحات الهاتف المحمول
- تطبيقات الهاتف المحمول الهجينة
- تطبيقات الهاتف المحمول الأصلية

#### المعلمات {#parameters-4}
-   **`element`:**
    -   **إلزامي:** نعم
    -   **النوع:** عنصر WebdriverIO
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`checkElementOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات المقارنة/التحقق](./method-options#compare-check-options)

#### المخرجات: {#output-4}

راجع صفحة [مخرجات الاختبار](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

يقارن صورة لإطار العرض مع صورة مرجعية.

#### الاستخدام {#usage-5}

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

#### الدعم {#support-5}

- متصفحات سطح المكتب
- متصفحات الهاتف المحمول
- تطبيقات الهاتف المحمول الهجينة
- تطبيقات الهاتف المحمول الأصلية

#### المعلمات {#parameters-5}
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`checkScreenOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات المقارنة/التحقق](./method-options#compare-check-options)

#### المخرجات: {#output-5}

راجع صفحة [مخرجات الاختبار](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

يقارن صورة للشاشة الكاملة مع صورة مرجعية.

#### الاستخدام {#usage-6}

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

#### الدعم {#support-6}

- متصفحات سطح المكتب
- متصفحات الهاتف المحمول

#### المعلمات {#parameters-6}
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`checkFullPageOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات المقارنة/التحقق](./method-options#compare-check-options)

#### المخرجات: {#output-6}

راجع صفحة [مخرجات الاختبار](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

يقارن صورة للشاشة الكاملة مع خطوط ونقاط التنقل بمفتاح Tab مع صورة مرجعية.

#### الاستخدام {#usage-7}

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

#### الدعم {#support-7}

- متصفحات سطح المكتب

#### المعلمات {#parameters-7}
-   **`tag`:**
    -   **إلزامي:** نعم
    -   **النوع:** string
-   **`checkTabbableOptions`:**
    -   **إلزامي:** لا
    -   **النوع:** كائن من الخيارات، راجع [خيارات المقارنة/التحقق](./method-options#compare-check-options)

#### المخرجات: {#output-7}

راجع صفحة [مخرجات الاختبار](./test-output#checkscreenelementfullpagescreen).