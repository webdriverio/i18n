---
id: debugging
title: تصحيح الأخطاء
description: "تصحيح أخطاء اختبارات WebdriverIO باستخدام browser.debug، وإعادة تشغيل عمليات التشغيل الفاشلة عبر DevTools، ونقاط التوقف في VS Code أو WebStorm، واستراتيجيات للتعامل مع الاختبارات غير المستقرة، وتحليل أداء CPU والذاكرة (heap)."
---

يصبح تصحيح الأخطاء أكثر صعوبة بشكل ملحوظ عندما تقوم عدة عمليات بتشغيل عشرات الاختبارات في متصفحات متعددة.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

في البداية، من المفيد للغاية تقييد التوازي عن طريق تعيين `maxInstances` إلى `1`، واستهداف ملفات المواصفات (specs) والمتصفحات التي تحتاج إلى تصحيح أخطائها فقط.

في `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## أمر Debug {#the-debug-command}

في كثير من الحالات، يمكنك استخدام [`browser.debug()`](/docs/api/browser/debug) لإيقاف اختبارك مؤقتًا وفحص المتصفح.

ستتحول واجهة سطر الأوامر أيضًا إلى وضع REPL. يتيح لك هذا الوضع تجربة الأوامر والعناصر الموجودة على الصفحة. في وضع REPL، يمكنك الوصول إلى كائن `browser`&mdash;أو الدالتين `$` و`$$`&mdash;كما تفعل في اختباراتك.

عند استخدام `browser.debug()`، ستحتاج على الأرجح إلى زيادة مهلة مشغّل الاختبار لمنعه من إفشال الاختبار بسبب استغراقه وقتًا طويلًا. على سبيل المثال:

في `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

راجع [المهلات](timeouts) لمزيد من المعلومات حول كيفية القيام بذلك باستخدام أطر عمل أخرى.

لمتابعة الاختبارات بعد تصحيح الأخطاء، استخدم في الطرفية الاختصار `^C` أو الأمر `.exit`.

### الإيقاف المؤقت لوكيل برمجي (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

يرفع الأمر `wdio run --debug=agent` مهلة إطار العمل إلى 24 ساعة ويوقف العامل (worker) مؤقتًا عندما تستدعي ملف المواصفات `await browser.debug()` أو عندما يفشل اختبار. يطبع التشغيل سطرًا مثل:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

افحص المتصفح المتوقف مؤقتًا باستخدام [`wdio session`](/docs/session/debug) (`snapshot`، `exec`، …)، ثم استخدم `wdio session -s debug-0-0 resume` للمتابعة. يؤدي الأمر `wdio session -s debug-0-0 close` إلى إفشال الاختبار المتوقف مع الرسالة `Session closed from wdio session`. اسم الجلسة هو `debug-<cid>` (‏`debug-0-0` للعامل الأول). بقية سير العمل هذا موجودة في قسم [جلسة WebdriverIO](/docs/session).

## إعادة تشغيل اختبار فاشل باستخدام DevTools {#replay-a-failed-test-with-devtools}

يوقف `browser.debug()` مؤقتًا اختبارًا لا يزال قيد التشغيل. لمعرفة سبب فشل اختبار بالفعل، بما في ذلك الاختبار الذي يفشل في CI فقط، تسجّل [WebdriverIO DevTools](/docs/devtools) لكل أمر الصفحة ولقطة الشاشة وطلبات الشبكة ومخرجات وحدة التحكم، بحيث يمكنك تتبع التشغيل خطوة بخطوة لاحقًا. ثبّت `@wdio/devtools-service`، وأضف `'devtools'` إلى `services` في `wdio.conf`، وشغّل ملف المواصفات الفاشل، ثم اختر الأمر الفاشل في لوحة التحكم. في CI، يحتفظ وضع التتبع (trace mode) بملف قابل لإعادة التشغيل لكل اختبار فاشل.

يشرح دليل [تصحيح أخطاء اختبارات WebdriverIO](/docs/devtools/debug-webdriverio-tests) خطوة بخطوة اختبارًا يفشل على جهازك، واختبارًا يفشل في CI فقط، واختبارًا غير مستقر. ويعمل الأمر نفسه مع اختبارات [Selenium](/docs/devtools/debug-selenium-tests) (‏JavaScript وPython) و[Nightwatch](/docs/devtools/debug-nightwatch-tests).

## الإعدادات الديناميكية {#dynamic-configuration}

لاحظ أن `wdio.conf.js` يمكن أن يحتوي على كود Javascript. وبما أنك على الأرجح لا تريد تغيير قيمة المهلة إلى يوم واحد بشكل دائم، فقد يكون من المفيد غالبًا تغيير هذه الإعدادات من سطر الأوامر باستخدام متغير بيئة.

باستخدام هذه التقنية، يمكنك تغيير الإعدادات ديناميكيًا:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

يمكنك بعد ذلك إضافة علامة `debug` قبل الأمر `wdio`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...وتصحيح أخطاء ملف المواصفات الخاص بك باستخدام DevTools!

## تصحيح الأخطاء باستخدام Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

إذا كنت تريد تصحيح أخطاء اختباراتك باستخدام نقاط التوقف في أحدث إصدار من VSCode، فلديك خياران لبدء مصحح الأخطاء، والخيار 1 هو الطريقة الأسهل:
 1. إرفاق مصحح الأخطاء تلقائيًا
 2. إرفاق مصحح الأخطاء باستخدام ملف إعدادات

### تفعيل الإرفاق التلقائي في VSCode {#vscode-toggle-auto-attach}

يمكنك إرفاق مصحح الأخطاء تلقائيًا باتباع هذه الخطوات في VSCode:
 - اضغط CMD + Shift + P (في Linux وMacos) أو CTRL + Shift + P (في Windows)
 - اكتب "attach" في حقل الإدخال
 - اختر "Debug: Toggle Auto Attach"
 - اختر "Only With Flag"

 هذا كل شيء! الآن عند تشغيل اختباراتك (تذكّر أنك ستحتاج إلى تعيين العلامة --inspect في إعداداتك كما هو موضح سابقًا) سيبدأ مصحح الأخطاء تلقائيًا ويتوقف عند أول نقطة توقف يصل إليها.

### ملف إعدادات VSCode {#vscode-configuration-file}

من الممكن تشغيل جميع ملفات المواصفات أو ملفات محددة منها. يجب إضافة إعدادات تصحيح الأخطاء إلى `.vscode/launch.json`، ولتصحيح أخطاء ملف مواصفات محدد أضف الإعدادات التالية:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

لتشغيل جميع ملفات المواصفات، احذف `"--spec", "${file}"` من `"args"`

مثال: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

معلومات إضافية: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## REPL ديناميكي مع Atom {#dynamic-repl-with-atom}

إذا كنت من محترفي [Atom](https://atom.io/) فيمكنك تجربة [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) من تطوير [@kurtharriger](https://github.com/kurtharriger)، وهو REPL ديناميكي يتيح لك تنفيذ أسطر كود مفردة في Atom. شاهد [هذا](https://www.youtube.com/watch?v=kdM05ChhLQE) الفيديو على YouTube لمشاهدة عرض توضيحي.

## تصحيح الأخطاء باستخدام WebStorm / Intellij {#debugging-with-webstorm--intellij}
يمكنك إنشاء إعدادات تصحيح أخطاء node.js على النحو التالي:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
شاهد [فيديو YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) هذا لمزيد من المعلومات حول كيفية إنشاء الإعدادات.

## تصحيح أخطاء الاختبارات غير المستقرة {#debugging-flaky-tests}

قد يكون تصحيح أخطاء الاختبارات غير المستقرة (flaky) صعبًا جدًا، لذا إليك بعض النصائح حول كيفية محاولة إعادة إنتاج النتيجة غير المستقرة التي حصلت عليها في CI محليًا.

### مقارنة تشغيل فاشل بتشغيل ناجح {#compare-a-failed-run-with-a-passing-one}
تحتفظ ميزة [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) في DevTools بالتشغيل الفاشل، وتعيد تشغيل الاختبار، وتصطف التشغيلين أمرًا بأمر مع بيانات الشبكة ووحدة التحكم الخاصة بهما، بحيث يتم تمييز أول نقطة يختلفان فيها. راجع [تصحيح أخطاء اختبار غير مستقر](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### الشبكة {#network}
لتصحيح عدم الاستقرار المرتبط بالشبكة، استخدم الأمر [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### سرعة العرض {#rendering-speed}
لتصحيح عدم الاستقرار المرتبط بسرعة الجهاز، استخدم الأمر [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
سيؤدي ذلك إلى عرض صفحاتك بشكل أبطأ، وهو ما قد ينتج عن أسباب عديدة مثل تشغيل عمليات متعددة في CI والتي قد تبطئ اختباراتك.
```js
await browser.throttleCPU(4)
```

### سرعة تنفيذ الاختبار {#test-execution-speed}

إذا بدت اختباراتك غير متأثرة، فمن الممكن أن يكون WebdriverIO أسرع من التحديث الصادر عن إطار عمل الواجهة الأمامية / المتصفح. يحدث هذا عند استخدام التأكيدات المتزامنة (synchronous assertions) لأن WebdriverIO لا تتاح له فرصة إعادة محاولة هذه التأكيدات بعد ذلك. بعض أمثلة الكود التي قد تتعطل بسبب ذلك:
```js
expect(elementList.length).toEqual(7) // قد لا تكون القائمة قد امتلأت وقت التأكيد
expect(await elem.getText()).toEqual('this button was clicked 3 times') // قد لا يكون النص قد تحدّث بعد وقت التأكيد مما يؤدي إلى خطأ ("this button was clicked 2 times" لا يطابق القيمة المتوقعة "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // قد لا يكون معروضًا بعد
```
لحل هذه المشكلة، يجب استخدام التأكيدات غير المتزامنة (asynchronous assertions) بدلًا من ذلك. ستبدو الأمثلة أعلاه على هذا النحو:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
باستخدام هذه التأكيدات، سينتظر WebdriverIO تلقائيًا حتى يتحقق الشرط. عند التأكيد على النص، يعني هذا أن العنصر يجب أن يكون موجودًا وأن النص يجب أن يساوي القيمة المتوقعة.
نتحدث أكثر عن هذا في [دليل أفضل الممارسات](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions) الخاص بنا.

## تحليل الأداء {#performance-profiling}

يتيح لك WebdriverIO التقاط ملفات تعريف الأداء (performance profiles) لاختباراتك لتحديد الاختناقات في تنفيذ الاختبارات أو تسريبات الذاكرة. يستخدم هذا إمكانات التحليل الأصلية في Node.js.

### تحليل CPU {#cpu-profiling}

لالتقاط ملف تعريف CPU، يمكنك استخدام علامة سطر الأوامر `--cpu-prof` أو تعيين `cpuProf: true` في إعداداتك.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

سيؤدي ذلك إلى إنشاء ملف `.cpuprofile` في المجلد `./profiles` (الافتراضي) لكل عملية عامل. يمكنك تحميل هذا الملف في **Chrome DevTools > Performance > Load Profile** لتحليل التنفيذ.

### تحليل الذاكرة (Heap) {#heap-profiling}

لالتقاط ملف تعريف Heap، استخدم علامة سطر الأوامر `--heap-prof` أو عيّن `heapProf: true` في إعداداتك.

```bash
npx wdio run wdio.conf.js --heap-prof
```

يؤدي ذلك إلى إنشاء ملف `.heapprofile` في المجلد `./profiles` (يستخدم محلل heap بأخذ العينات). يمكنك تحميله في **Chrome DevTools > Memory > Load** لتحليل استخدام الذاكرة.

### مقاييس التوقيت {#timing-metrics}

عند تفعيل التحليل، يسجّل WebdriverIO أيضًا تلقائيًا مقاييس التوقيت لمراحل الإعداد والتنفيذ والإنهاء في اختبارك، مما يساعدك على فهم أين يُستهلك الوقت.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```