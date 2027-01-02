---
id: testmuai
title: اختبار إمكانية الوصول باستخدام TestMu AI (المعروفة سابقًا باسم LambdaTest)
description: "فعّل اختبار إمكانية الوصول باستخدام TestMu AI (المعروفة سابقًا باسم LambdaTest) في مجموعة اختبارات WebdriverIO الخاصة بك، واضبط خيارات الفحص واعرض تقارير إمكانية الوصول."
---

# اختبار إمكانية الوصول باستخدام TestMu AI

يمكنك بسهولة دمج اختبارات إمكانية الوصول في مجموعات اختبارات WebdriverIO الخاصة بك باستخدام [اختبار إمكانية الوصول من TestMu AI](https://www.testmuai.com/support/docs/accessibility-automation-settings/).

## مزايا اختبار إمكانية الوصول باستخدام TestMu AI {#advantages-of-testmu-ai-accessibility-testing}

يساعدك اختبار إمكانية الوصول من TestMu AI على تحديد مشكلات إمكانية الوصول في تطبيقات الويب الخاصة بك وإصلاحها. فيما يلي المزايا الرئيسية:

* يتكامل بسلاسة مع أتمتة اختبارات WebdriverIO الحالية لديك.
* فحص آلي لإمكانية الوصول أثناء تنفيذ الاختبارات.
* تقارير شاملة حول الامتثال لمعايير WCAG.
* تتبع تفصيلي للمشكلات مع إرشادات للمعالجة.
* دعم لمعايير WCAG متعددة (WCAG 2.0 وWCAG 2.1 وWCAG 2.2).
* رؤى فورية حول إمكانية الوصول في لوحة تحكم TestMu AI.

## البدء باختبار إمكانية الوصول باستخدام TestMu AI {#get-started-with-testmu-ai-accessibility-testing}

اتبع هذه الخطوات لدمج مجموعات اختبارات WebdriverIO الخاصة بك مع اختبار إمكانية الوصول من TestMu AI:

1. ثبّت حزمة خدمة TestMu AI لـ WebdriverIO.

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. حدّث ملف الإعدادات `wdio.conf.js` الخاص بك.

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // تفعيل اختبار إمكانية الوصول
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // إصدار WCAG (wcag20, wcag21a, wcag21aa, wcag22aa)
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. شغّل اختباراتك كالمعتاد. ستفحص TestMu AI تلقائيًا مشكلات إمكانية الوصول أثناء تنفيذ الاختبارات.

```bash
npx wdio run wdio.conf.js
```

## خيارات الإعداد {#configuration-options}

يدعم الكائن `accessibilityOptions` المعاملات التالية:

* **wcagVersion**: حدّد إصدار معيار WCAG الذي سيتم الاختبار وفقًا له
  - `wcag20` - WCAG 2.0 المستوى A
  - `wcag21a` - WCAG 2.1 المستوى A
  - `wcag21aa` - WCAG 2.1 المستوى AA (الافتراضي)
  - `wcag22aa` - WCAG 2.2 المستوى AA

* **bestPractice**: تضمين توصيات أفضل الممارسات (الافتراضي: `false`)

* **needsReview**: تضمين المشكلات التي تحتاج إلى مراجعة يدوية (الافتراضي: `true`)

## عرض تقارير إمكانية الوصول {#viewing-accessibility-reports}

بعد اكتمال اختباراتك، يمكنك عرض تقارير تفصيلية حول إمكانية الوصول في [لوحة تحكم TestMu AI](https://automation.lambdatest.com/):

1. انتقل إلى تنفيذ الاختبار الخاص بك
2. انقر على علامة التبويب "Accessibility"
3. راجع المشكلات المحددة مع مستويات خطورتها
4. احصل على إرشادات المعالجة لكل مشكلة

لمزيد من المعلومات التفصيلية، تفضل بزيارة [وثائق أتمتة إمكانية الوصول من TestMu AI](https://www.testmuai.com/support/docs/accessibility-automation-settings/).