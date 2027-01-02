---
id: why-webdriverio
title: لماذا WebdriverIO؟
description: ما الذي يميز WebdriverIO عن أدوات أتمتة الاختبار الأخرى - واجهة برمجة واحدة لكل منصة، ومعايير الويب، وحوكمة مفتوحة، ودعم من الدرجة الأولى لوكلاء البرمجة.
---

WebdriverIO هو إطار عمل مفتوح المصدر لأتمتة الاختبارات لـ Node.js. باستخدام مشغّل اختبارات واحد وواجهة برمجة واحدة، يمكنك أتمتة متصفحات الويب، وتطبيقات الهاتف المحمول الأصلية والهجينة، وتطبيقات سطح المكتب، وإضافات المحررات، بالإضافة إلى إجراء الاختبارات المرئية واختبارات إمكانية الوصول واختبارات المكونات. يُدار المشروع من قِبل مجتمعه تحت مظلة [OpenJS Foundation](https://openjsf.org/).

## إطار عمل واحد لكل منصة {#one-framework-for-every-platform}

معظم الفرق تُطلق أكثر من مجرد موقع ويب. يتيح لك WebdriverIO اختبار كل ذلك باستخدام نفس المحددات (selectors) والتأكيدات (assertions) والمُبلِّغات (reporters) وإعدادات CI:

| المنصة | كيف يقوم WebdriverIO بأتمتتها | ابدأ من هنا |
| --- | --- | --- |
| متصفحات الويب | WebDriver و WebDriver BiDi في Chrome و Firefox و Safari و Edge | [متصفحات الويب](/docs/platforms/web) |
| مكونات الويب | اختبارات المكونات في متصفح حقيقي لـ React و Vue و Svelte و Solid و Preact و Lit و Stencil | [اختبار المكونات](/docs/component-testing) |
| تطبيقات الهاتف المحمول | التطبيقات الأصلية والهجينة وويب الهاتف المحمول على iOS و Android عبر Appium، بما في ذلك Flutter | [تطبيقات الهاتف المحمول](/docs/platforms/mobile) |
| تطبيقات سطح المكتب | تطبيقات Electron و Tauri و Dioxus على macOS و Windows و Linux، وتطبيقات macOS الأصلية عبر Appium | [تطبيقات سطح المكتب](/docs/platforms/desktop) |
| المحررات والإضافات | إضافات VS Code وإضافات المتصفح | [الإضافات والمحررات](/docs/platforms/apps-and-extensions) |
| الانحدارات المرئية | مقارنات الشاشة والعناصر والصفحة الكاملة للويب والهاتف المحمول | [الاختبار المرئي](/docs/visual-testing) |

يمكن للاختبار نفسه أيضًا التحكم في عدة منصات منها في آن واحد، على سبيل المثال تطبيق هاتف محمول ولوحة تحكم ويب في سيناريو واحد، باستخدام [multi-remote](/docs/multiremote).

## مبني على معايير الويب {#built-on-web-standards}

يقوم WebdriverIO بأتمتة المتصفحات من خلال [WebDriver](https://w3c.github.io/webdriver/) و [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/)، وهي معايير W3C التي يطبقها كل مُصنّعي المتصفحات و[يختبرونها](https://wpt.fyi/results/webdriver/tests). تعمل اختباراتك على نفس إصدارات المتصفحات التي يستخدمها مستخدموك، ويتم إرسال التفاعلات مثل النقرات وضغطات المفاتيح من قِبل المتصفح نفسه بدلاً من محاكاتها باستخدام JavaScript. يضيف WebDriver BiDi محاكاة الشبكة (network mocking) وأحداث وحدة التحكم والسجلات والمزيد عبر جميع المتصفحات، وليس Chromium فقط.

عندما تحتاج إلى قدرات خاصة بمتصفح معين، يمنحك WebdriverIO إمكانية الوصول إلى Chrome DevTools Protocol من خلال [Puppeteer](/docs/api/browser/getPuppeteer). اقرأ المزيد في [بروتوكولات الأتمتة](/docs/automationProtocols).

## مدفوع بالمجتمع وذو حوكمة مفتوحة {#community-driven-and-openly-governed}

WebdriverIO ليس منتجًا لشركة اختبار تجارية. المشروع:

- مملوك لـ [OpenJS Foundation](https://openjsf.org/)، وهي منظمة غير ربحية محايدة تجاه الشركات، مما يُلزمه قانونيًا بخدمة مصالح جميع مستخدميه
- يتبع [نموذج حوكمة](https://github.com/webdriverio/webdriverio/blob/main/GOVERNANCE.md) عامًا: يمكن لأي شخص المساهمة، وينشأ المُلتزمون (committers) واللجنة التوجيهية التقنية من داخل المجتمع
- لا يحتوي على مستوى مدفوع ولا على ميزات مقيدة؛ كل ميزة مجانية ويمكنك تشغيل اختباراتك في أي مكان، محليًا أو على أي مزود سحابي
- يُعيد توجيه الرعايات إلى الأشخاص الذين يبنونه من خلال [برنامج منح المساهمين](/blog/2024/02/15/new-contributor-stipend-program)
- يقدم دعمًا مجتمعيًا مجانيًا على [Discord](https://discord.webdriver.io) و [GitHub Discussions](https://github.com/webdriverio/webdriverio/discussions)

## جاهز لوكلاء البرمجة {#ready-for-coding-agents}

صُممت الوثائق والأدوات ومخرجات الاختبار بحيث يمكن لوكلاء البرمجة العمل مع WebdriverIO بشكل مستقل:

- **وثائق جاهزة للوكلاء**: كل صفحة متاحة بصيغة Markdown، ويوجد ملف [`llms.txt`](https://webdriver.io/llms.txt) منسّق وخادم MCP للوثائق على `https://webdriver.io/mcp`.
- **WebdriverIO MCP**: يتيح خادم [`@wdio/mcp`](/docs/mcp) للوكيل التحكم في المتصفحات وتطبيقات الهاتف المحمول لاستكشاف واجهة المستخدم الخاصة بك والتحقق من المحددات.
- **التتبعات (Traces)**: يكتب [وضع التتبع في DevTools](/docs/devtools/wdio/trace-mode) نصًا بصيغة Markdown ولقطات شاشة ولقطات لإمكانية الوصول لكل اختبار فاشل.

راجع [WebdriverIO لوكلاء البرمجة](/docs/ai-agents) لمعرفة طريقة الإعداد.

## كل ما تحتاجه مُضمّن، وسهل التوسيع {#batteries-included-easy-to-extend}

- [مشغّل اختبارات](/docs/testrunner) يدعم Mocha و Jasmine و Cucumber، مع التنفيذ المتوازي، و[التجزئة (sharding)](/docs/sharding)، و[إعادة المحاولة](/docs/retry)، و[وضع المراقبة](/docs/watcher)
- [الانتظار التلقائي](/docs/autowait) لكل تفاعل و[مكتبة تأكيدات](/docs/assertion) مدمجة
- [محاكاة الشبكة](/docs/mocksandspies)، و[المحاكاة (emulation)](/docs/emulation)، و[اختبار اللقطات (snapshot testing)](/docs/snapshot)
- [لوحة تصحيح أخطاء وعارض تتبع](/docs/devtools)
- [أكثر من 70 خدمة ومُبلِّغ](/docs/ecosystem) للسحابات وأطر العمل و CI، بالإضافة إلى واجهات برمجة بسيطة لكتابة [الأوامر](/docs/customcommands) و[الخدمات](/docs/customservices) و[المُبلِّغات](/docs/customreporter) الخاصة بك

## متى تختار شيئًا آخر {#when-to-choose-something-else}

يُعد WebdriverIO خيارًا مناسبًا عندما تختبر أكثر من منصة واحدة، أو ترغب في التشغيل على متصفحات وأجهزة حقيقية، أو تُقدّر أداة مستقلة مملوكة للمجتمع. إذا كنت تختبر تطبيق ويب واحدًا فقط في متصفح واحد ولا تحتاج إلى أجهزة الهاتف المحمول أو سطح المكتب أو الأجهزة السحابية، فقد تبدو أداة مخصصة للمتصفح فقط أخف للبدء بها. إذا لم تكن متأكدًا، [أنشئ مشروعًا](/docs/gettingstarted) باستخدام `npm init wdio@latest` وجرّبه: يستغرق الإعداد حوالي دقيقة واحدة.

## الخطوات التالية {#next-steps}

- [البدء](/docs/gettingstarted) - أنشئ مشروعًا وشغّل اختبارك الأول
- [أنواع الإعداد](/docs/setuptypes) - مشغّل الاختبارات أو الوضع المستقل
- [WebdriverIO لوكلاء البرمجة](/docs/ai-agents) - قم بإعداد وكيلك