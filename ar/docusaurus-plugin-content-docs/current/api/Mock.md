---
id: mock
title: كائن المحاكاة
---

كائن المحاكاة (mock) هو كائن يمثل محاكاة للشبكة ويحتوي على معلومات حول الطلبات التي تطابق `url` و `filterOptions` المحددين. يمكن الحصول عليه باستخدام أمر [`mock`](/docs/api/browser/mock).

:::info

لاحظ أن استخدام أمر `mock` يتطلب دعم بروتوكول Chrome DevTools.
يتوفر هذا الدعم إذا قمت بتشغيل الاختبارات محليًا في متصفح قائم على Chromium أو إذا
كنت تستخدم Selenium Grid الإصدار 4 أو أعلى. __لا__ يمكن استخدام هذا الأمر عند تشغيل
الاختبارات الآلية في السحابة. اكتشف المزيد في قسم [بروتوكولات الأتمتة](/docs/automationProtocols).

:::

يمكنك قراءة المزيد حول محاكاة الطلبات والاستجابات في WebdriverIO في دليل [المحاكاة والتجسس](/docs/mocksandspies) الخاص بنا.

## Multi-remote {#multi-remote}

في متصفح [multi-remote](/docs/multiremote)، يُرجع [`browser.mock()`](/docs/api/browser/mock) كائن `MultiRemoteMock` بدلاً من هذا الكائن. تسرد `instances` أسماء المتصفحات، ويُرجع `getInstance(name)` كائن `Mock` الخاص بذلك المتصفح. تعمل `respond()` و `restore()` والطرق الأخرى أدناه على كل نسخة. تبقى `calls` على محاكاة كل نسخة: `mock.getInstance('myChromeBrowser').calls`.

يرمي `getInstance` الخطأ `Multi-remote object has no instance named "<name>"` عندما لا يكون `name` أحد عناصر `instances`.

## الخصائص {#properties}

يحتوي كائن المحاكاة على الخصائص التالية:

| الاسم | النوع | التفاصيل |
| ---- | ---- | ------- |
| `url` | `String` | عنوان URL الذي تم تمريره إلى أمر المحاكاة |
| `filterOptions` | `Object` | خيارات تصفية الموارد التي تم تمريرها إلى أمر المحاكاة |
| `browser` | `Object` | [كائن المتصفح](/docs/api/browser) المستخدم للحصول على كائن المحاكاة. |
| `calls` | `Object[]` | معلومات حول طلبات المتصفح المطابقة، تحتوي على خصائص مثل `url` و `method` و `headers` و `initialPriority` و `referrerPolic` و `statusCode` و `responseHeaders` و `body` |

## الطرق {#methods}

توفر كائنات المحاكاة أوامر متنوعة، مدرجة في قسم `mock`، تسمح للمستخدمين بتعديل سلوك الطلب أو الاستجابة.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## الأحداث {#events}

كائن المحاكاة هو EventEmitter ويتم إطلاق عدد من الأحداث لحالات الاستخدام الخاصة بك.

فيما يلي قائمة بالأحداث.

### `request` {#request}

يتم إطلاق هذا الحدث عند بدء طلب شبكة يطابق أنماط المحاكاة. يتم تمرير الطلب في دالة رد النداء للحدث.

واجهة الطلب:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

يتم إطلاق هذا الحدث عندما يتم استبدال استجابة الشبكة باستخدام [`respond`](/docs/api/mock/respond) أو [`respondOnce`](/docs/api/mock/respondOnce). يتم تمرير الاستجابة في دالة رد النداء للحدث.

واجهة الاستجابة:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

يتم إطلاق هذا الحدث عندما يتم إلغاء طلب الشبكة باستخدام [`abort`](/docs/api/mock/abort) أو [`abortOnce`](/docs/api/mock/abortOnce). يتم تمرير الفشل في دالة رد النداء للحدث.

واجهة الفشل:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

يتم إطلاق هذا الحدث عند إضافة تطابق جديد، قبل `continue` أو `overwrite`. يتم تمرير التطابق في دالة رد النداء للحدث.

واجهة التطابق:
```ts
interface MatchEvent {
    url: string // عنوان URL للطلب (بدون الجزء).
    urlFragment?: string // جزء عنوان URL المطلوب الذي يبدأ بعلامة #، إن وجد.
    method: string // طريقة طلب HTTP.
    headers: Record<string, string> // ترويسات طلب HTTP.
    postData?: string // بيانات طلب HTTP POST.
    hasPostData?: boolean // صحيح عندما يحتوي الطلب على بيانات POST.
    mixedContentType?: MixedContentType // نوع تصدير المحتوى المختلط للطلب.
    initialPriority: ResourcePriority // أولوية طلب المورد في وقت إرسال الطلب.
    referrerPolicy: ReferrerPolicy // سياسة المُحيل للطلب، كما هو محدد في https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // ما إذا كان يتم تحميله عبر التحميل المسبق للرابط.
    body: string | Buffer | JsonCompatible // محتوى استجابة المورد الفعلي.
    responseHeaders: Record<string, string> // ترويسات استجابة HTTP.
    statusCode: number // رمز حالة استجابة HTTP.
    mockedResponse?: string | Buffer // إذا كانت المحاكاة التي تطلق الحدث قد عدّلت استجابته أيضًا.
}
```

### `continue` {#continue}

يتم إطلاق هذا الحدث عندما لا تكون استجابة الشبكة قد تم استبدالها أو مقاطعتها، أو إذا كانت الاستجابة قد أُرسلت بالفعل بواسطة محاكاة أخرى. يتم تمرير `requestId` في دالة رد النداء للحدث.

## أي محاكاة تجيب على الطلب {#which-mock-answers-a-request}

يمكن لعدة محاكاات أن تطابق طلبًا واحدًا. في كل مرحلة من مراحل الطلب (قبل إرسال الطلب، وعند بدء الاستجابة)، تتصرف محاكاة واحدة فيه، وفق هذا الترتيب:

1. المحاكاة التي تتصرف (`respond`، `abort`، `request`) تتقدم على المحاكاة التي تسمح فقط بمرور الطلب، مثل الجاسوس (spy) أو المحاكاة التي استنفدت استدعاءات `once` الخاصة بها.
2. محاكاة علامة تبويب أو اختبار متوازٍ تتقدم على المحاكاة على مستوى الجلسة من `browser.mock()`.
3. المحاكاة التي تم إنشاؤها أولاً هي التي تفوز.

تطلق المحاكاات الأخرى الحدث `continue` لهذا الطلب. أما `abort()` التي تتنحى وتُفشل الطلب عند بدء الاستجابة فتطلق الحدث `fail` بدلاً من ذلك.

لكل مرحلة فائز خاص بها، لذا يمكن لمحاكاتين أن تتصرفا في طلب واحد. على سبيل المثال، يمكن لاستبدال `request()` لعلامة تبويب أن يغير الطلب، ثم يمكن لـ `respond()` على مستوى الجلسة أن يستبدل الاستجابة.

تستبدل `browser.mock()` محاكاة موجودة فقط عندما يكون تعريف عنوان URL والنطاق (على مستوى الجلسة، أو علامة التبويب، أو الاختبار المتوازي) متطابقين.

إذا كانت المحاكاة تنتظر الاستجابة (على سبيل المثال مع مرشح `statusCode`) ولم تتطابق الاستجابة، فإن المحاكاة التالية في هذا الترتيب هي التي تجيب في Chrome. في Firefox، لا يمكن للمحاكاة التي تنتظر الاستجابة إرسال محتوى بعد مغادرة الطلب. فهي تتنحى لصالح محاكاة تجيب مبكرًا، ويسجل WebdriverIO تحذيرًا واحدًا لكل محاكاة من هذا النوع.

المحاكاة التي تتنحى قبل إرسال الطلب تسمح للطلب بالوصول إلى الخادم. ولا ينطبق استبدال `request()` أو `redirect()` الخاص بها على هذا الطلب. ينطبق هذا أيضًا على `abort()` وعلى `respond()` مع `fetchResponse: false`. عندما تجيب `respond()` من هذا النوع عند الاستجابة، فإنها ترسل الحالة 200، أو خيار `statusCode` الخاص بها. في Firefox، لا يمكنها إرسال محتوى عند الاستجابة، لذا تمر الاستجابة الحقيقية. في Chrome، فإن `abort()` على مستوى الجلسة التي تتنحى لصالح محاكاة تنتظر الاستجابة تُفشل الطلب فقط بعد أن يجيب الخادم، وفقط عندما لا تتطابق الاستجابة مع مرشح تلك المحاكاة. ينطبق نفس التسليم بين محاكاتين من `browser.mock()` عندما تنتظر الأقدم منهما الاستجابة. في Firefox، تفوز `abort()` قبل إرسال الطلب.

إذا رمت دالة مرشح أو معالج حدث `request` لمحاكاة مطابقة خطأً، يسجل WebdriverIO الخطأ ويُفشل الطلب.

ينطبق هذا الترتيب على محاكاات كائن متصفح واحد. لا يتشارك عميلا `attach()` لجلسة واحدة هذا الترتيب: فمحاكاة أحد العميلين لا تتنحى لصالح محاكاة العميل الآخر. لكن `browser.mock()` بنفس تعريف عنوان URL على أحد العميلين تستبدل محاكاة العميل الآخر، لأن كلا العميلين يستخدمان نفس الجلسة.

## أمثلة {#examples}

الحصول على عدد الطلبات المعلقة:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // من المهم مطابقة جميع الطلبات وإلا فقد تكون القيمة الناتجة مربكة للغاية.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

رمي خطأ عند فشل الشبكة بالخطأ 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // الانتظار هنا، لأن بعض الطلبات قد تظل معلقة
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

تحديد ما إذا تم استخدام قيمة استجابة المحاكاة:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // يُطلق للطلب الأول إلى '**/foo/**'
}).on('continue', () => {
    // يُطلق لبقية الطلبات إلى '**/foo/**'
})

secondMock.on('continue', () => {
    // يُطلق للطلب الأول إلى '**/foo/bar/**'
}).on('overwrite', () => {
    // يُطلق لبقية الطلبات إلى '**/foo/bar/**'
})
```

في هذا المثال، تم تعريف `firstMock` أولاً ولديه استدعاء واحد لـ `respondOnce`، لذلك لن يتم استخدام قيمة استجابة `secondMock` للطلب الأول. بعد أن يستخدم `firstMock` استجابته، فإنه يسمح فقط بمرور الطلبات، لذا يتم استخدام قيمة استجابة `secondMock` لبقية الطلبات.