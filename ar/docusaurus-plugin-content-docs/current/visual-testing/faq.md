---
id: faq
title: الأسئلة الشائعة
description: "اعثر على إجابات للأسئلة الشائعة حول الاختبار المرئي، مثل تحديث الصور المرجعية، وإصلاح أخطاء تثبيت canvas، والترقية إلى الإصدار v10."
---

### هل أحتاج إلى استخدام توابع `save(Screen/Element/FullPageScreen)` عندما أريد تشغيل `check(Screen/Element/FullPageScreen)`؟ {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

لا، لست بحاجة إلى ذلك. سيقوم `check(Screen/Element/FullPageScreen)` بذلك تلقائيًا نيابةً عنك.

### تفشل اختباراتي المرئية بسبب وجود اختلاف، كيف يمكنني تحديث الصورة المرجعية (baseline)؟ {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

يمكنك تحديث الصور المرجعية من خلال سطر الأوامر عن طريق إضافة الوسيط `--update-visual-baseline`. سيؤدي ذلك إلى

-   نسخ لقطة الشاشة الفعلية الملتقطة تلقائيًا ووضعها في مجلد الصور المرجعية
-   إذا كانت هناك اختلافات، فسيسمح للاختبار بالنجاح لأن الصورة المرجعية قد تم تحديثها

**الاستخدام:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

عند التشغيل في وضع السجلات info/debug سترى السجلات التالية مضافة

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### لا يمكن أن يكون العرض والارتفاع سالبين {#width-and-height-cannot-be-negative}

قد يتم إطلاق الخطأ `Width and height cannot be negative`. في 9 من كل 10 مرات يكون هذا مرتبطًا بإنشاء صورة لعنصر غير موجود في نطاق العرض. يُرجى التأكد دائمًا من أن العنصر موجود في نطاق العرض قبل محاولة إنشاء صورة له.

### فشل تثبيت Canvas على Windows مع ظهور سجلات Node-Gyp {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

إذا واجهت مشكلات في تثبيت Canvas على Windows بسبب أخطاء Node-Gyp، فيُرجى ملاحظة أن هذا ينطبق فقط على الإصدار 4 وما دونه. لتجنب هذه المشكلات، فكّر في الترقية إلى الإصدار 5 أو أعلى، والذي لا يحتوي على هذه الاعتماديات. استخدمت الإصدارات من 5 إلى 9 مكتبة [Jimp](https://github.com/jimp-dev/jimp) لمعالجة الصور؛ بينما تستخدم الإصدارات 10 وما فوق [fast-png](https://github.com/image-js/fast-png) و[Pixelmatch](https://github.com/mapbox/pixelmatch) دون أي اعتماديات أصلية (native).

إذا كنت لا تزال بحاجة إلى حل المشكلات مع الإصدار 4، فيُرجى مراجعة:

-   قسم Node Canvas في دليل [البدء](/docs/visual-testing#system-requirements)
-   [هذا المنشور](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) حول إصلاح مشكلات Node-Gyp على Windows. (شكرًا لـ [IgorSasovets](https://github.com/IgorSasovets))

### قمت بالترقية إلى v11، لماذا تغيّرت نسبة عدم التطابق؟ {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

في الإصدار v11، محرك المقارنة هو pixelmatch 8، والذي يقيس اختلافات الألوان في فضاء الألوان OKLab باستخدام مسافة HyAB بدلاً من YIQ. لم يتغير مقياس العتبة (من `0` إلى `1`) ولا الإعدادات المسبقة `ignore*`، لكن عدد البكسلات المختلفة قد يتغير قليلاً لنفس الصور (بحوالي −3 % إلى +3 % في لقطات الشاشة الحقيقية). إذا كان أحد الفحوصات يعتمد على نسبة عدم تطابق دقيقة أو هامش تسامح ضيق، فتحقق منه مرة أخرى، وقم بتحديث الصورة المرجعية باستخدام `--update-visual-baseline` فقط عندما تكون النتيجة الجديدة صحيحة. قد تؤدي بعض الإصلاحات أيضًا إلى تغيير الصورة المرجعية مرة واحدة، على سبيل المثال لقطات شاشة العناصر على iOS للعناصر الأكبر من نطاق العرض، والتي لم تعد تحتوي على منطقة سوداء. راجع [دليل الترحيل إلى v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

### قمت بالترقية إلى v10، لماذا تفشل اختباراتي المرئية؟ {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

تغيّر محرك المقارنة من ResembleJS إلى [Pixelmatch](https://github.com/mapbox/pixelmatch) في الإصدار v10. يستخدم Pixelmatch نموذج ألوان إدراكيًا (YIQ) بدلاً من RGB الخام، لذا تختلف نسب عدم التطابق عن الإصدار v9. اختباراتك لم تتعطل؛ كل ما في الأمر أن الصور المرجعية تحتاج إلى إعادة إنشائها مرة واحدة. شغّل اختباراتك باستخدام `--update-visual-baseline` لقبول القيم الجديدة، أو احذف مجلد الصور المرجعية ودع `autoSaveBaseline` يعيد إنشاءه.