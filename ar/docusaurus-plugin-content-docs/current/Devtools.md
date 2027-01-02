---
id: devtools
title: أدوات المطور (DevTools)
description: "اعرض عمليات تشغيل الاختبارات وتحكّم فيها وافحصها في واجهة تصحيح أخطاء تعمل داخل المتصفح وتتوافق مع WebdriverIO وNightwatch.js وSelenium WebDriver."
---

تساعدك DevTools على معرفة سبب فشل اختبار شامل (end-to-end). فهي تعرض لقطة الشاشة والصفحة وطلبات الشبكة ومخرجات وحدة التحكم لكل خطوة في لوحة معلومات مباشرة أثناء تشغيل اختباراتك، وتحتفظ بالمعلومات نفسها في ملفات تتبّع (trace) قابلة لإعادة التشغيل لحالات الفشل في بيئة CI. وهي تعمل مع **WebdriverIO** و**Nightwatch.js** و**Selenium WebDriver** (مع أي مشغّل) و**Python Selenium**، في المتصفحات وفي تطبيقات Appium.

## ما الذي توفره {#what-it-provides}

- **إعادة تشغيل الاختبارات بشكل انتقائي** - انقر على أي حالة اختبار أو مجموعة اختبارات لإعادة تنفيذها فورًا ([التفاصيل](/docs/devtools/wdio/interactive-test-rerunning))
- **الحفظ وإعادة التشغيل (المقارنة)** - التقط لقطة لاختبار فاشل، ثم أعد تشغيله، وقارن بين عمليتي التشغيل جنبًا إلى جنب مع محاذاتهما حسب الأمر ([التفاصيل](/docs/devtools/wdio/preserve-and-rerun))
- **تصحيح الأخطاء بصريًا** - شاهد معاينات مباشرة للمتصفح مع لقطات شاشة تلقائية بعد كل أمر
- **تتبّع التنفيذ** - اعرض سجلات أوامر مفصّلة مع الطوابع الزمنية والنتائج
- **مراقبة الشبكة ووحدة التحكم** - افحص استدعاءات API وسجلات JavaScript ([الشبكة](/docs/devtools/wdio/network-logs) · [وحدة التحكم](/docs/devtools/wdio/console-logs))
- **الانتقال إلى الشيفرة** - انتقل مباشرة إلى ملفات مصدر الاختبار باستخدام TestLens ([التفاصيل](/docs/devtools/wdio/testlens))
- **تسجيل الجلسات** - فيديو متواصل بصيغة `.webm` للمتصفح لكل جلسة ([التفاصيل](/docs/devtools/wdio/screencast))
- **الأجهزة المحمولة** - جلسات Appium (متصفح الأجهزة المحمولة، والتطبيقات الأصلية والهجينة) في الوضع المباشر ووضع التتبّع ([التفاصيل](/docs/devtools/mobile))
- **وضع التتبّع** - مسار التقاط دون واجهة (headless) يُنتج ملف `trace.zip` قابلًا للنقل لإعادة التشغيل دون اتصال أو للاستخدام من قِبل الوكلاء الذكيين ([التفاصيل](/docs/devtools/wdio/trace-mode))

## كيف تعمل {#how-it-works}

1. ابدأ اختباراتك كالمعتاد
2. تفتح DevTools تلقائيًا نافذة متصفح على العنوان `http://localhost:3000`
3. تعرض الواجهة تسلسل الاختبارات الهرمي ومعاينة المتصفح والخط الزمني للأوامر والسجلات في الوقت الفعلي
4. بعد اكتمال الاختبارات، انقر على أي اختبار لإعادة تشغيله؛ إذ تتم إعادة التشغيل في عملية اختبار جديدة وتُبث نتائجها في نافذة لوحة المعلومات نفسها

## اختر إطار العمل الخاص بك {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: تتيح `@wdio/devtools-service` تصحيح أخطاء اختبارات WebdriverIO المُشغّلة باستخدام Mocha أو Jasmine أو Cucumber، في المتصفحات وتطبيقات Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: تتيح `@wdio/nightwatch-devtools` تصحيح أخطاء اختبارات Nightwatch.js، في المتصفحات وتطبيقات Appium، دون أي تغيير في اختباراتك.
- **[Selenium](/docs/devtools/selenium)**: تتيح `@wdio/selenium-devtools` تصحيح أخطاء اختبارات Selenium WebDriver المكتوبة بلغة JavaScript والمُشغّلة باستخدام Mocha أو Jest أو Cucumber أو سكربت عادي.
- **[Python Selenium](/docs/devtools/selenium)**: تتيح `selenium-devtools-py` تصحيح أخطاء اختبارات Python Selenium المُشغّلة باستخدام pytest أو سكربت عادي (راجع علامات تبويب Python).

لفتح ملف تتبّع، شغّل الأمر `show-trace`. وهو مُضمَّن مع كل محوّل (adapter) ومع `@wdio/devtools-backend`، وهو الخادم الذي تعتمد عليه لوحة المعلومات ([مشغّل التتبّع](/docs/devtools/trace-player)).

## تصحيح أخطاء اختبار فاشل {#debug-a-failing-test}

أدلة خطوة بخطوة لمعرفة سبب فشل الاختبار، سواء على جهازك، أو كاختبار متقلّب (flaky)، أو في بيئة CI فقط: [WebdriverIO](/docs/devtools/debug-webdriverio-tests) و[Selenium](/docs/devtools/debug-selenium-tests) (JavaScript وPython) و[Nightwatch](/docs/devtools/debug-nightwatch-tests).