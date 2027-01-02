---
id: mocksandspies
title: محاكاة الطلبات والجواسيس
description: "قم بمحاكاة طلبات الشبكة والاستجابات في اختباراتك باستخدام browser.mock، وإلغاء الطلبات وفحص الاستدعاءات باستخدام الجواسيس."
---

يأتي WebdriverIO مع دعم مدمج لتعديل استجابات الشبكة يتيح لك التركيز على اختبار تطبيق الواجهة الأمامية دون الحاجة إلى إعداد الواجهة الخلفية أو خادم محاكاة. يمكنك تحديد استجابات مخصصة لموارد الويب مثل طلبات REST API في اختبارك وتعديلها ديناميكيًا.

:::info

لاحظ أن استخدام أمر `mock` يتطلب دعم WebDriver Bidi. وهذا هو الحال عادةً عند تشغيل الاختبارات محليًا في متصفح قائم على Chromium أو على Firefox، وكذلك إذا كنت تستخدم Selenium Grid الإصدار 4 أو أعلى. إذا كنت تشغّل الاختبارات في السحابة، فتأكد من أن مزود الخدمة السحابية يدعم WebDriver Bidi.

:::

## إنشاء محاكاة {#creating-a-mock}

قبل أن تتمكن من تعديل أي استجابات، يجب عليك تحديد محاكاة أولاً. يتم وصف هذه المحاكاة بواسطة عنوان URL للمورد ويمكن تصفيتها حسب [طريقة الطلب](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) أو [الترويسات](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers). تتم مطابقة المورد باستخدام [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern)، حيث يطابق `*` أي تسلسل من الأحرف. تتم مطابقة عنوان URL بدون بروتوكول مع مسار الطلب فقط، لذا فإن `*/users/list` يطابق ذلك المسار على أي أصل:

```js
// محاكاة جميع الموارد التي تنتهي بـ "/users/list"
const userListMock = await browser.mock('*/users/list')

// أو يمكنك تحديد المحاكاة عن طريق تصفية الموارد حسب الترويسات أو
// رمز الحالة، محاكاة الطلبات الناجحة فقط لموارد json
const strictMock = await browser.mock('*', {
    // محاكاة جميع استجابات json
    requestHeaders: { 'Content-Type': 'application/json' },
    // التي كانت ناجحة
    statusCode: 200
})

// بدلاً من سلسلة نصية يمكنك أيضًا تمرير `URLPattern`؛ الـ polyfill
// يعمل أيضًا في بيئات التشغيل التي لا تدعم URLPattern بشكل أصلي
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

تطابق علامة `*` واحدة أي أحرف، بما في ذلك `/`. في نمط السلسلة النصية، يغيّر WebdriverIO `**` إلى `*`، لذا فإن `'**/api/**'` هو نفسه `'*/api/*'`.

المحاكاة الثانية التي لها نفس نمط URL ونفس خيارات التصفية تحل محل الأولى: يستعيد WebdriverIO المحاكاة الأولى، بحيث لا تعود تغيّر الطلبات أو تسجّل الاستدعاءات. للاحتفاظ بكلتا المحاكاتين، امنحهما خيارات تصفية مختلفة. على سبيل المثال، السلسلتان `'**/users'` و`'*/users'` هما نفس المحاكاة، بينما `'*/users'` و`'*/users'` مع `{ method: 'POST' }` هما محاكاتان.

:::

:::warning

لا يغيّر WebdriverIO كائن `URLPattern`. في الكائن، استخدم علامة `*` واحدة: أحرف البدل المتكررة قبل النص الثابت، مثل `{ pathname: '**/api/**' }`، قد تجعل المطابقة بطيئة جدًا على عنوان URL طويل لا يتطابق، وتؤدي إلى تجميد الاختبار. راجع [المشكلة #13548](https://github.com/webdriverio/webdriverio/issues/13548).

في اختبارات المكونات، استخدم بروتوكولاً واسم مضيف ثابتين لإبقاء حركة مرور المشغّل خارج نطاق الاعتراض؛ راجع [محاكاة الطلبات في اختبار المكونات](/docs/component-testing/mocking#requests).

:::

## تحديد استجابات مخصصة {#specifying-custom-responses}

بمجرد تحديد المحاكاة، يمكنك تحديد استجابات مخصصة لها. يمكن أن تكون هذه الاستجابات المخصصة إما كائنًا للرد بـ JSON، أو ملفًا محليًا للرد ببيانات تجريبية مخصصة (fixture)، أو مورد ويب لاستبدال الاستجابة بمورد من الإنترنت.

### محاكاة طلبات API {#mocking-api-requests}

لمحاكاة طلبات API حيث تتوقع استجابة JSON، كل ما عليك فعله هو استدعاء `respond` على كائن المحاكاة مع كائن عشوائي تريد إرجاعه، على سبيل المثال:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// المخرجات: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

يمكنك أيضًا تعديل ترويسات الاستجابة وكذلك رمز الحالة عن طريق تمرير بعض معلمات استجابة المحاكاة على النحو التالي:

```js
mock.respond({ ... }, {
    // الرد برمز الحالة 404
    statusCode: 404,
    // دمج ترويسات الاستجابة مع الترويسات التالية
    headers: { 'x-custom-header': 'foobar' }
})
```

إذا كنت تريد ألا تستدعي المحاكاة الواجهة الخلفية على الإطلاق، يمكنك تمرير `false` للعلامة `fetchResponse`.

```js
mock.respond({ ... }, {
    // عدم استدعاء الواجهة الخلفية الفعلية
    fetchResponse: false
})
```

لا يستدعي `fetchResponse: false` الواجهة الخلفية أبدًا. المحاكاة التي تم إنشاؤها باستخدام مرشح `statusCode` أو `responseHeaders` تحتاج إلى تلك الاستجابة لتقرر ما إذا كانت تتطابق، لذا فإن `respond()` و`respondOnce()` يرميان خطأً إذا جمعت بينهما. أزل مرشح الاستجابة، أو اترك `fetchResponse` دون تعيين حتى تتمكن المحاكاة من قراءة استجابة الواجهة الخلفية ثم استبدالها.

يُوصى بتخزين الاستجابات المخصصة في ملفات البيانات التجريبية (fixtures) بحيث يمكنك ببساطة استيرادها في اختبارك على النحو التالي:

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### محاكاة الموارد النصية {#mocking-text-resources}

إذا كنت ترغب في تعديل الموارد النصية مثل ملفات JavaScript أو CSS أو غيرها من الموارد النصية، يمكنك ببساطة تمرير مسار ملف وسيستبدل WebdriverIO المورد الأصلي به، على سبيل المثال:

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// أو الرد بكود JS المخصص الخاص بك
scriptMock.respond('alert("I am a mocked resource")')
```

### إعادة توجيه موارد الويب {#redirect-web-resources}

يمكنك أيضًا ببساطة استبدال مورد ويب بمورد ويب آخر إذا كانت الاستجابة المطلوبة مستضافة بالفعل على الويب. يعمل هذا مع موارد الصفحة الفردية وكذلك مع صفحة الويب نفسها، على سبيل المثال:

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // يُرجع "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"
```

### الاستجابات الديناميكية {#dynamic-responses}

إذا كانت استجابة المحاكاة تعتمد على استجابة المورد الأصلي، يمكنك أيضًا تعديل المورد ديناميكيًا عن طريق تمرير دالة تتلقى الاستجابة الأصلية كمعلمة وتعيّن المحاكاة بناءً على القيمة المُرجعة، على سبيل المثال:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // استبدال محتوى المهام برقمها في القائمة
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// يُرجع
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## إلغاء المحاكاة {#aborting-mocks}

بدلاً من إرجاع استجابة مخصصة، يمكنك أيضًا ببساطة إلغاء الطلب بأحد أخطاء HTTP التالية:

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

هذا مفيد جدًا إذا كنت تريد حظر نصوص الطرف الثالث من صفحتك التي لها تأثير سلبي على اختبارك الوظيفي. يمكنك إلغاء المحاكاة ببساطة عن طريق استدعاء `abort` أو `abortOnce`، على سبيل المثال:

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## الجواسيس {#spies}

كل محاكاة هي تلقائيًا جاسوس يحسب عدد الطلبات التي أجراها المتصفح إلى ذلك المورد. إذا لم تطبق استجابة مخصصة أو سبب إلغاء على المحاكاة، فإنها تستمر بالاستجابة الافتراضية التي ستتلقاها عادةً. يتيح لك هذا التحقق من عدد المرات التي أجرى فيها المتصفح الطلب، على سبيل المثال إلى نقطة نهاية API معينة.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // يُرجع 0

// تسجيل المستخدم
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// التحقق مما إذا تم إجراء طلب API
expect(mock.calls.length).toBe(1)

// التحقق من الاستجابة
expect(mock.calls[0].body).toEqual({ success: true })
```

إذا كنت بحاجة إلى الانتظار حتى يتم الرد على طلب مطابق، استخدم `mock.waitForResponse(options)`. راجع مرجع API: [waitForResponse](/docs/api/mock/waitForResponse).

## التحكم المتعدد عن بُعد (Multi-remote) {#multi-remote}

في متصفح [multi-remote](/docs/multiremote)، يُرجع `mock()` كائن `MultiRemoteMock` بدلاً من `Mock` واحد. تعمل الدوال مثل `respond()` و`restore()` على كل نسخة. ينتظر `waitForResponse()` حتى تحصل كل نسخة على استجابة مطابقة. تبقى الطلبات الملتقطة على المحاكاة الخاصة بذلك المتصفح:

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// تسجيل مستخدم في كل متصفح بحيث ترسل كل جلسة الطلب
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

يسرد `mock.instances` تلك الأسماء بالترتيب الذي تم به إنشاء المحاكاة. يرمي `getInstance` الخطأ `Multi-remote object has no instance named "<name>"` عندما لا يكون الاسم موجودًا في تلك القائمة. المحاكاة التي تم إنشاؤها من `browser.select('myFirefoxBrowser', 'myChromeBrowser')` تسرد Firefox أولاً، وهو ما قد يختلف عن `browser.instances`.

لمحاكاة متصفح واحد فقط، استدعِ `mock()` على تلك النسخة:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```