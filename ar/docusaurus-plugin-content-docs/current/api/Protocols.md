---
id: protocols
title: أوامر البروتوكول
---

WebdriverIO هو إطار عمل للأتمتة يعتمد على بروتوكولات أتمتة مختلفة للتحكم في وكيل بعيد، على سبيل المثال متصفح أو جهاز محمول أو تلفزيون. وبناءً على الجهاز البعيد، تُستخدم بروتوكولات مختلفة. تُسند هذه الأوامر إلى كائن [Browser](/docs/api/browser) أو [Element](/docs/api/element) اعتمادًا على معلومات الجلسة التي يقدمها الخادم البعيد (مثل برنامج تشغيل المتصفح).

داخليًا، يستخدم WebdriverIO أوامر البروتوكول في جميع التفاعلات تقريبًا مع الوكيل البعيد. ومع ذلك، فإن الأوامر الإضافية المسندة إلى كائن [Browser](/docs/api/browser) أو [Element](/docs/api/element) تُبسّط استخدام WebdriverIO، فعلى سبيل المثال، سيبدو الحصول على نص عنصر باستخدام أوامر البروتوكول كما يلي:

```js
const searchInput = await browser.findElement('css selector', '#lst-ib')
await client.getElementText(searchInput['element-6066-11e4-a52e-4f735466cecf'])
```

باستخدام الأوامر الملائمة لكائن [Browser](/docs/api/browser) أو [Element](/docs/api/element) يمكن اختصار ذلك إلى:

```js
$('#lst-ib').getText()
```

يشرح القسم التالي كل بروتوكول على حدة.

## بروتوكول WebDriver {#webdriver-protocol}

بروتوكول [WebDriver](https://w3c.github.io/webdriver/#elements) هو معيار ويب لأتمتة المتصفحات. وعلى عكس بعض أدوات E2E الأخرى، فإنه يضمن إمكانية إجراء الأتمتة على المتصفحات الفعلية التي يستخدمها مستخدموك، مثل Firefox وSafari وChrome والمتصفحات المبنية على Chromium مثل Edge، وليس فقط على محركات المتصفحات مثل WebKit، والتي تختلف كثيرًا.

ميزة استخدام بروتوكول WebDriver مقارنةً ببروتوكولات تصحيح الأخطاء مثل [Chrome DevTools](https://w3c.github.io/webdriver/#elements) هي أن لديك مجموعة محددة من الأوامر التي تتيح التفاعل مع المتصفح بالطريقة نفسها عبر جميع المتصفحات، مما يقلل من احتمالية عدم استقرار الاختبارات. علاوة على ذلك، يوفر هذا البروتوكول إمكانيات لقابلية توسع هائلة باستخدام مزودي الخدمات السحابية مثل [Sauce Labs](https://saucelabs.com/) و[BrowserStack](https://www.browserstack.com/) و[غيرهم](https://github.com/christian-bromann/awesome-selenium#cloud-services).

## بروتوكول WebDriver Bidi {#webdriver-bidi-protocol}

بروتوكول [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) هو الجيل الثاني من البروتوكول، ويعمل عليه حاليًا معظم مطوري المتصفحات. ومقارنةً بسابقه، يدعم البروتوكول اتصالًا ثنائي الاتجاه (ومن هنا جاءت تسمية "Bidi") بين إطار العمل والجهاز البعيد. كما أنه يقدم عناصر أساسية إضافية لفحص أفضل للمتصفح من أجل أتمتة تطبيقات الويب الحديثة في المتصفح بشكل أفضل.

نظرًا لأن هذا البروتوكول لا يزال قيد التطوير حاليًا، فستُضاف المزيد من الميزات بمرور الوقت وستدعمها المتصفحات. إذا كنت تستخدم أوامر WebdriverIO الملائمة، فلن يتغير شيء بالنسبة لك. سيستفيد WebdriverIO من إمكانيات البروتوكول الجديدة هذه بمجرد توفرها ودعمها في المتصفح.

## Appium {#appium}

يوفر مشروع [Appium](https://appium.io/) إمكانيات لأتمتة الأجهزة المحمولة وأجهزة سطح المكتب وجميع أنواع أجهزة إنترنت الأشياء الأخرى. بينما يركز WebDriver على المتصفح والويب، فإن رؤية Appium هي استخدام النهج نفسه ولكن لأي جهاز كان. بالإضافة إلى الأوامر التي يحددها WebDriver، يحتوي على أوامر خاصة غالبًا ما تكون مخصصة للجهاز البعيد الذي تتم أتمتته. وبالنسبة لسيناريوهات اختبار الأجهزة المحمولة، يكون هذا مثاليًا عندما تريد كتابة الاختبارات نفسها وتشغيلها لكل من تطبيقات Android وiOS.

وفقًا لـ[وثائق](https://appium.github.io/appium.io/docs/en/about-appium/intro/?lang=en) Appium، فقد صُمم لتلبية احتياجات أتمتة الأجهزة المحمولة وفقًا لفلسفة تحددها المبادئ الأربعة التالية:

- لا ينبغي أن تضطر إلى إعادة تجميع تطبيقك أو تعديله بأي شكل من الأشكال من أجل أتمتته.
- لا ينبغي أن تكون مقيدًا بلغة أو إطار عمل محدد لكتابة اختباراتك وتشغيلها.
- لا ينبغي لإطار عمل أتمتة الأجهزة المحمولة أن يعيد اختراع العجلة عندما يتعلق الأمر بواجهات برمجة تطبيقات الأتمتة.
- ينبغي أن يكون إطار عمل أتمتة الأجهزة المحمولة مفتوح المصدر، روحًا وممارسةً واسمًا!

## Chromium {#chromium}

يوفر بروتوكول Chromium مجموعة شاملة من الأوامر إضافةً إلى بروتوكول WebDriver، وهي مدعومة فقط عند تشغيل جلسة مؤتمتة عبر [Chromedriver](https://chromedriver.chromium.org/chromedriver-canary) أو [Edgedriver](https://developer.microsoft.com/fr-fr/microsoft-edge/tools/webdriver).

## Firefox {#firefox}

يوفر بروتوكول Firefox مجموعة شاملة من الأوامر إضافةً إلى بروتوكول WebDriver، وهي مدعومة فقط عند تشغيل جلسة مؤتمتة عبر [Geckodriver](https://github.com/mozilla/geckodriver).

## Sauce Labs {#sauce-labs}

يوفر بروتوكول [Sauce Labs](https://saucelabs.com/) مجموعة شاملة من الأوامر إضافةً إلى بروتوكول WebDriver، وهي مدعومة فقط عند تشغيل جلسة مؤتمتة باستخدام سحابة Sauce Labs.

## Selenium Standalone {#selenium-standalone}

يوفر بروتوكول [Selenium Standalone](https://www.selenium.dev/documentation/grid/advanced_features/endpoints/) مجموعة شاملة من الأوامر إضافةً إلى بروتوكول WebDriver، وهي مدعومة فقط عند تشغيل جلسة مؤتمتة باستخدام Selenium Grid.