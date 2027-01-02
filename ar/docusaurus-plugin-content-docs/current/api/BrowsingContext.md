---
id: browsingContext
title: كائن BrowsingContext
description: احتفظ بعلامة تبويب أو نافذة أو إطار ككائن ونفّذ الأوامر فيه مباشرةً، دون تبديل الجلسة إليه.
---

سياق التصفح (browsing context) هو علامة تبويب أو نافذة أو إطار تحتفظ به ككائن. الأوامر التي تستدعيها عليه تُنفَّذ في علامة التبويب أو الإطار ذاك، بينما تبقى الجلسة وكل سياق آخر على حالها. منذ الإصدار v10، هذه هي الطريقة التي يتعامل بها WebdriverIO مع علامات التبويب والنوافذ والإطارات في جلسة WebDriver BiDi، وهي تحل محل `switchWindow()` و`switchFrame()` هناك.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## الحصول على سياق تصفح {#get-a-browsing-context}

| الاستدعاء | القيمة المُرجَعة |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | أول سياق علوي (top-level) في الجلسة، بعد الانتقال به إلى العنوان. يقوم `browser.url()` دائمًا بالتنقل في هذا السياق. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | علامة تبويب جديدة (`type: 'tab'`) أو نافذة جديدة، بعد اكتمال تحميل صفحتها. لا تنتقل الجلسة إليها. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | كل سياق علوي مفتوح (علامات التبويب والنوافذ، وليس الإطارات)، مثل علامة تبويب فتحتها الصفحة بنفسها. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | إطار تابع لسياق ما، بما في ذلك الإطارات من أصل مختلف (cross-origin) والإطارات المتداخلة. |

احتفظ بالكائن واستدعِ الأوامر عليه. لا توجد علامة تبويب أو إطار "حالي" للتبديل بينها، لذا يمكن أيضًا استخدام السياقات بالتوازي:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## جلسات WebDriver BiDi وClassic {#webdriver-bidi-and-classic-sessions}

تحتاج سياقات التصفح إلى جلسة WebDriver BiDi، وهي الافتراضية منذ الإصدار v10 لكل من Chrome وEdge وFirefox. في جلسة WebDriver Classic، مثلًا مع Appium أو Safari، لا يوجد سوى السياق الحالي للجلسة. وفي هذه الحالة:

- يُرجع `browser.url()` بديلًا يمثّل المتصفح. الأوامر مثل `$` و`execute` و`getTitle` تُنفَّذ على المتصفح، وتصف `url` و`isFrame` و`parent` الصفحة الحالية، وتكون قيمة `contextId` هي `undefined`.
- ترفض `frame()` و`navigate()` و`activate()` التنفيذ وتذكر أمر Classic الذي يجب استخدامه بدلًا منها: [`browser.switchFrame()`](/docs/api/browser/switchFrame) أو [`browser.url()`](/docs/api/browser/url) أو [`browser.switchWindow()`](/docs/api/browser/switchWindow).

تحقق من `browser.isBidi` عندما يعمل الكود نفسه في كلا نوعي الجلسات.

## الخصائص {#properties}

| الاسم | النوع | التفاصيل |
| ---- | ---- | ------- |
| `contextId` | `String` | معرّف سياق التصفح في WebDriver BiDi. قيمته `undefined` في جلسة Classic. |
| `url` | `String` | آخر عنوان URL تم الانتقال إليه في السياق باستخدام `browser.url()` أو `navigate()` أو `newWindow()`. عمليات التنقل التي تقوم بها الصفحة بنفسها (الروابط، `location`، `history.pushState`) لا تظهر إلا بعد استدعاء [`getUrl()`](/docs/api/browsingContext/getUrl). |
| `isFrame` | `Boolean` | `true` للإطار، و`false` لعلامة التبويب أو النافذة. |
| `parent` | `BrowsingContext \| undefined` | بالنسبة للإطار، السياق الذي استُدعي عليه `frame()` (أو الإطار الوسيط، في حالة إطار متداخل بعمق أكبر). قيمته `undefined` لعلامة التبويب أو النافذة. |
| `browser` | `Browser` | [كائن المتصفح](/docs/api/browser) الخاص بالجلسة. |
| `request` | `Request \| undefined` | معلومات التحميل لآخر عملية تنقل عبر `browser.url()` أو `navigate()`: العنوان URL، والترويسات (headers)، والاستجابة، وعمليات إعادة التوجيه، والطلبات التي أجرتها الصفحة. |
| `sessionId` | `String` | معرّف الجلسة، وهو نفسه `browser.sessionId`. |
| `capabilities` | `Object` | قدرات الجلسة (capabilities)، وهي نفسها `browser.capabilities`. |
| `options` | `Object` | خيارات WebdriverIO، وهي نفسها `browser.options`. |
| `isBidi` | `Boolean` | ما إذا كانت الجلسة تستخدم WebDriver BiDi. |
| `isMobile` | `Boolean` | ما إذا كانت الجلسة تقوم بأتمتة جهاز محمول. |

## الدوال {#methods}

### أوامر سياق التصفح {#commands-of-a-browsing-context}

تعمل هذه الأوامر على السياق الذي تُستدعى عليه. لكل منها صفحة مرجعية خاصة بها.

| الأمر | التفاصيل |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | الحصول على إطار من هذا السياق كسياق تصفح مستقل. |
| [`navigate`](/docs/api/browsingContext/navigate) | التنقل في هذا السياق، بنفس خيارات `browser.url()`. |
| [`refresh`](/docs/api/browsingContext/refresh) | إعادة تحميل هذا السياق. الإطار يعيد تحميل مستنده الخاص فقط. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | التنقل عبر سجل هذه العلامة أو النافذة. |
| [`activate`](/docs/api/browsingContext/activate) | إحضار علامة التبويب أو النافذة هذه إلى المقدمة. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | إغلاق علامة التبويب أو النافذة هذه. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | قراءة عنوان أو URL المستند المعروض في هذا السياق. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | الرد على موجّه المستخدم (user prompt) المفتوح في هذا السياق أو قراءته. |

### أوامر المتصفح التي تُنفَّذ في سياق {#browser-commands-that-run-in-a-context}

هذه هي [أوامر المتصفح](/docs/api/browser) التي تحمل الاسم نفسه، مطبّقة على هذا السياق بدلًا من السياق الأول للجلسة. وهي تأخذ نفس الوسائط.

| الأمر | في سياق التصفح |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | البحث عن العناصر في مستند هذا السياق. |
| [`execute`](/docs/api/browser/execute) | تشغيل سكربت في مستند هذا السياق. |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | إرسال الإدخال إلى هذا السياق، حتى عندما يكون علامة تبويب في الخلفية. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | التقاط هذا السياق. |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | قراءة وتغيير ملفات تعريف الارتباط (cookies) الخاصة بقسم التخزين (storage partition) لهذا السياق. |
| [`setViewport`](/docs/api/browser/setViewport) | تغيير حجم منفذ العرض (viewport) لعلامة التبويب أو النافذة هذه. |
| [`addInitScript`](/docs/api/browser/addInitScript) | تشغيل سكربت قبل سكربتات الصفحة، في علامة التبويب أو النافذة هذه فقط. |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | محاكاة (mock) طلبات علامة التبويب أو النافذة هذه فقط. تنتهي المحاكاة عند إغلاق علامة التبويب الخاصة بها. لا يؤثر `mockClearAll` و`mockRestoreAll` إلا على محاكاات علامة التبويب هذه. |
| [`emulate`](/docs/api/browser/emulate) | محاكاة خاصية من خصائص الجهاز، مثل الموقع الجغرافي أو الساعة، في علامة التبويب أو النافذة هذه فقط. |
| [`restore`](/docs/api/browser/restore) | استعادة عمليات المحاكاة، تمامًا مثل `browser.restore()`. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | نفس سلوكها على المتصفح. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // طلبات `tab` تحصل على الاستجابة المحاكاة، وطلبات `page` تصل إلى الخادم
})
```

عندما يكون لمحاكاة على مستوى الجلسة من `browser.mock()` نفس العنوان URL، فإن محاكاة علامة التبويب تجيب في علامة التبويب الخاصة بها، بينما تجيب المحاكاة على مستوى الجلسة في جميع علامات التبويب الأخرى. وينطبق هذا بغض النظر عن ترتيب الإنشاء. محاكاة علامة التبويب التي تكتفي بتسجيل الطلبات، أو التي استنفدت استدعاءات `once` الخاصة بها (`respondOnce`)، لا تحجب المحاكاة على مستوى الجلسة.

يمكن لمحاكاة علامة التبويب أن تنتظر الاستجابة، على سبيل المثال باستخدام مرشّح `statusCode`. في Chrome، تجيب المحاكاة على مستوى الجلسة عندما لا تطابق الاستجابة ذلك المرشّح. في Firefox، لا يمكن للمحاكاة التي تنتظر الاستجابة إرسال محتوى (body) بعد مغادرة الطلب. فهي تفسح المجال لمحاكاة على مستوى الجلسة تجيب مبكرًا، ويسجّل WebdriverIO تحذيرًا واحدًا لتلك المحاكاة. راجع [أي محاكاة تجيب على الطلب](/docs/api/mock#which-mock-answers-a-request).

### للسياق العلوي فقط {#top-level-only}

يتشارك الإطار مع علامة التبويب التابع لها السجلَّ ومنفذ العرض والشبكة والمحاكاة، لذا ترفض هذه الأوامر التنفيذ على الإطار مع الرسالة `` `<command>` is only available on a top-level browsing context ``. استدعِها على علامة التبويب: اتبع `frame.parent` إلى أن تصبح قيمة `parent` هي `undefined`، أو استخدم السياق الذي استدعيت عليه `frame()`.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### غير متاحة على سياق التصفح {#not-available-on-a-browsing-context}

أوامر الجلسة، مثل `deleteSession` أو `newWindow` أو `browsingContexts`، متاحة فقط على [كائن المتصفح](/docs/api/browser). وكذلك الأوامر المخصصة: يرفض [`addCommand`](/docs/customcommands) و`overwriteCommand` التنفيذ على السياق، لذا سجّلها على `browser`.

### الأحداث {#events}

تسجّل `on` و`once` و`off` و`emit` و`removeListener` و`removeAllListeners` المستمعين على المتصفح، لذا تكون الأحداث هي أحداث الجلسة بأكملها. على سبيل المثال، يُطلق حدث [`dialog`](/docs/api/dialog) لأي موجّه في أي علامة تبويب أو إطار.

## عناصر سياق التصفح {#elements-of-a-browsing-context}

العنصر الذي تحصل عليه عبر سياق ما ينتمي إلى ذلك السياق. أوامر العناصر مثل `click` أو `setValue` أو `getText` تُنفَّذ في مستند ذلك السياق، حتى عندما يكون علامة تبويب في الخلفية أو إطارًا. وهي تتبع مواصفات WebDriver كما تفعل برامج التشغيل (drivers)، لذا تُرجع نفس النتائج ونفس الأخطاء (مثل `element click intercepted`) كما هو الحال مع عنصر في الصفحة الظاهرة في المقدمة. يرفض `getComputedRole` و`getComputedLabel` التنفيذ لعنصر ينتمي إلى سياق غير السياق الأول للجلسة.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // المخرجات: "BOTTOM"
```

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

| الخطأ | السبب والحل |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | استدعِ [`frame()`](/docs/api/browsingContext/frame) على السياق الذي يُرجعه `browser.url()` أو `browser.newWindow()`. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | احتفظ بالسياق الذي يُرجعه `browser.url()` أو `browser.newWindow()`، أو ابحث عن سياق باستخدام `browser.browsingContexts()`. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | الجلسة من نوع Classic (مثل Appium أو Safari). استخدم أمر Classic المذكور في الرسالة. |
| `` `<command>` is only available on a top-level browsing context `` | تم استدعاء الأمر على إطار. استدعِه على علامة التبويب التابع لها الإطار، راجع [للسياق العلوي فقط](#top-level-only). |
| `` `addCommand` is only available on the browser, not on a browsing context `` | سجّل الأوامر المخصصة على `browser`. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | انتقلت الصفحة التي كانت تحتوي على الإطار إلى عنوان آخر. احصل على الإطار مجددًا باستخدام `frame()` على الصفحة الجديدة. |

## ذو صلة {#related}

- [كائن المتصفح](/docs/api/browser)
- [الترحيل إلى v10: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [مربعات الحوار](/docs/api/dialog)