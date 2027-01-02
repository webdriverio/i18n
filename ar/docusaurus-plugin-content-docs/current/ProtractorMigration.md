---
id: protractor-migration
title: من Protractor
description: "انقل مجموعة اختبارات Protractor إلى WebdriverIO خطوة بخطوة، بما في ذلك التبعيات وملف التكوين وملفات الاختبار، بمساعدة أداة codemod."
---

هذا البرنامج التعليمي مخصص للأشخاص الذين يستخدمون Protractor ويرغبون في ترحيل إطار عملهم إلى WebdriverIO. بدأ هذا البرنامج بعد أن [أعلن](https://github.com/angular/protractor/issues/5502) فريق Angular أن Protractor لن يكون مدعومًا بعد الآن. تأثر WebdriverIO بالكثير من قرارات التصميم الخاصة بـ Protractor، ولهذا السبب ربما يكون الإطار الأقرب للانتقال إليه. يقدّر فريق WebdriverIO عمل كل مساهم في Protractor ويأمل أن يجعل هذا البرنامج التعليمي الانتقال إلى WebdriverIO سهلًا ومباشرًا.

بينما نود أن تكون لدينا عملية مؤتمتة بالكامل لهذا الغرض، فإن الواقع يبدو مختلفًا. لدى كل شخص إعداد مختلف ويستخدم Protractor بطرق مختلفة. يجب النظر إلى كل خطوة على أنها إرشاد أكثر من كونها تعليمات خطوة بخطوة. إذا واجهت مشكلات في عملية الترحيل، فلا تتردد في [التواصل معنا](https://github.com/webdriverio/codemod/discussions/new).

## الإعداد {#setup}

إن واجهة برمجة التطبيقات (API) الخاصة بـ Protractor و WebdriverIO متشابهة جدًا في الواقع، لدرجة أنه يمكن إعادة كتابة غالبية الأوامر بطريقة مؤتمتة من خلال [codemod](https://github.com/webdriverio/codemod).

لتثبيت أداة codemod، قم بتشغيل:

```sh
npm install jscodeshift @wdio/codemod
```

## الاستراتيجية {#strategy}

هناك العديد من استراتيجيات الترحيل. اعتمادًا على حجم فريقك وعدد ملفات الاختبار ومدى إلحاح الترحيل، يمكنك محاولة تحويل جميع الاختبارات دفعة واحدة أو ملفًا تلو الآخر. نظرًا لأن Protractor ستستمر صيانته حتى الإصدار 15 من Angular (نهاية عام 2022)، فلا يزال لديك متسع من الوقت. يمكنك تشغيل اختبارات Protractor و WebdriverIO في نفس الوقت والبدء في كتابة اختبارات جديدة في WebdriverIO. وبحسب الوقت المتاح لك، يمكنك بعد ذلك البدء في ترحيل حالات الاختبار المهمة أولًا ثم الانتقال تدريجيًا إلى الاختبارات التي قد تتمكن حتى من حذفها.

## ملف التكوين أولًا {#first-the-config-file}

بعد تثبيت أداة codemod، يمكننا البدء في تحويل الملف الأول. ألقِ نظرة أولًا على [خيارات تكوين WebdriverIO](configuration). يمكن أن تصبح ملفات التكوين معقدة للغاية، وقد يكون من المنطقي نقل الأجزاء الأساسية فقط ورؤية كيف يمكن إضافة الباقي بمجرد ترحيل الاختبارات المقابلة التي تحتاج إلى خيارات معينة.

في عملية الترحيل الأولى، نقوم فقط بتحويل ملف التكوين ونشغّل:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./conf.ts
```

:::info

 قد يكون لملف التكوين الخاص بك اسم مختلف، ومع ذلك يجب أن يكون المبدأ هو نفسه: ابدأ بترحيل ملف التكوين أولًا.

:::

## تثبيت تبعيات WebdriverIO {#install-webdriverio-dependencies}

الخطوة التالية هي تكوين إعداد أدنى لـ WebdriverIO نبدأ في بنائه تدريجيًا أثناء الانتقال من إطار عمل إلى آخر. أولًا نقوم بتثبيت واجهة سطر الأوامر الخاصة بـ WebdriverIO عبر:

```sh
npm install --save-dev @wdio/cli
```

بعد ذلك نشغّل معالج التكوين:

```sh
npx wdio config
```

سيرشدك هذا عبر بعض الأسئلة. في سيناريو الترحيل هذا:
- اختر الخيارات الافتراضية
- نوصي بعدم إنشاء ملفات أمثلة تلقائيًا
- اختر مجلدًا مختلفًا لملفات WebdriverIO
- واختر Mocha بدلًا من Jasmine.

:::info لماذا Mocha؟
على الرغم من أنك ربما كنت تستخدم Protractor مع Jasmine من قبل، إلا أن Mocha يوفر آليات إعادة محاولة أفضل. القرار لك!
:::

بعد هذا الاستبيان القصير، سيقوم المعالج بتثبيت جميع الحزم اللازمة وتخزينها في ملف `package.json` الخاص بك.

## ترحيل ملف التكوين {#migrate-configuration-file}

بعد أن أصبح لدينا ملف `conf.ts` محوَّل وملف `wdio.conf.ts` جديد، حان الوقت الآن لترحيل التكوين من ملف إلى آخر. تأكد من نقل الكود الضروري فقط لتتمكن جميع الاختبارات من العمل. في حالتنا، نقوم بنقل دالة الخطاف (hook) ومهلة إطار العمل.

سنواصل الآن العمل على ملف `wdio.conf.ts` فقط، وبالتالي لن نحتاج إلى أي تغييرات على تكوين Protractor الأصلي بعد الآن. يمكننا التراجع عن تلك التغييرات بحيث يمكن تشغيل كلا الإطارين جنبًا إلى جنب ونقل ملف واحد في كل مرة.

## ترحيل ملف الاختبار {#migrate-test-file}

نحن الآن مستعدون لنقل ملف الاختبار الأول. للبدء بشكل بسيط، لنبدأ بملف لا يحتوي على الكثير من التبعيات لحزم خارجية أو ملفات أخرى مثل PageObjects. في مثالنا، الملف الأول المراد ترحيله هو `first-test.spec.ts`. أولًا أنشئ المجلد الذي يتوقع تكوين WebdriverIO الجديد وجود ملفاته فيه ثم انقل الملف إليه:

```sh
mv mkdir -p ./test/specs/
mv test-suites/first-test.spec.ts ./test/specs
```

الآن لنقم بتحويل هذا الملف:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./test/specs/first-test.spec.ts
```

هذا كل شيء! هذا الملف بسيط جدًا لدرجة أننا لا نحتاج إلى أي تغييرات إضافية ويمكننا مباشرة محاولة تشغيل WebdriverIO عبر:

```sh
npx wdio run wdio.conf.ts
```

تهانينا 🥳 لقد قمت للتو بترحيل الملف الأول!

## الخطوات التالية {#next-steps}

من هذه النقطة، تستمر في تحويل الاختبارات واحدًا تلو الآخر وكائنات الصفحات (page objects) واحدًا تلو الآخر. هناك احتمال أن تفشل أداة codemod مع ملفات معينة بخطأ مثل:

```
ERR /path/to/project/test/testdata/failing_submit.js Transformation error (Error transforming /test/testdata/failing_submit.js:2)
Error transforming /test/testdata/failing_submit.js:2

> login_form.submit()
  ^

The command "submit" is not supported in WebdriverIO. We advise to use the click command to click on the submit button instead. For more information on this configuration, see https://webdriver.io/docs/api/element/click.
  at /path/to/project/test/testdata/failing_submit.js:132:0
```

بالنسبة لبعض أوامر Protractor، لا يوجد ببساطة بديل لها في WebdriverIO. في هذه الحالة، ستقدم لك أداة codemod بعض النصائح حول كيفية إعادة هيكلتها. إذا صادفت رسائل الخطأ هذه كثيرًا، فلا تتردد في [فتح مشكلة](https://github.com/webdriverio/codemod/issues/new) وطلب إضافة تحويل معين. بينما تقوم أداة codemod بالفعل بتحويل غالبية واجهة برمجة تطبيقات Protractor، لا يزال هناك مجال كبير للتحسين.

## الخلاصة {#conclusion}

نأمل أن يرشدك هذا البرنامج التعليمي قليلًا خلال عملية الترحيل إلى WebdriverIO. يواصل المجتمع تحسين أداة codemod أثناء اختبارها مع فرق مختلفة في مؤسسات مختلفة. لا تتردد في [فتح مشكلة](https://github.com/webdriverio/codemod/issues/new) إذا كانت لديك ملاحظات أو [بدء نقاش](https://github.com/webdriverio/codemod/discussions/new) إذا واجهت صعوبات أثناء عملية الترحيل.