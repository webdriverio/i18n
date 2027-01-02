---
id: emulation
title: المحاكاة
description: "حاكِ الموقع الجغرافي وميزات الوسائط ووكيل المستخدم والشبكة والإعدادات المحلية والمنطقة الزمنية والشاشة والأجهزة باستخدام أمر emulate."
---

باستخدام WebdriverIO يمكنك محاكاة سلوك المتصفح باستخدام الأمر [`emulate`](/docs/api/browser/emulate). يقود هذا الأمر [وحدة المحاكاة في WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-emulation) لسياق التصفح الحالي ذي المستوى الأعلى. يُطبَّق التجاوز فورًا، ولا حاجة إلى إعادة تحميل الصفحة. الاستثناء هو `clock`: لا يحتوي BiDi على أمر للساعة، لذلك لا يزال هذا النطاق يثبّت مؤقتات وهمية.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

تتطلب هذه الميزة دعم WebDriver Bidi في المتصفح. بينما تتمتع الإصدارات الحديثة من Chrome وEdge وFirefox بهذا الدعم، فإن Safari __لا يدعمه__. لمتابعة التحديثات راجع [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned). علاوة على ذلك، إذا كنت تستخدم مزودًا سحابيًا لتشغيل المتصفحات، فتأكد من أن مزودك يدعم أيضًا WebDriver Bidi.

لتمكين WebDriver Bidi في اختبارك، تأكد من تعيين `webSocketUrl: true` في الإمكانيات (capabilities) الخاصة بك.

المتصفح الذي لا يطبّق أمرًا ما يرفض الاستدعاء بخطأ خاص به، `unknown command` أو `unsupported operation`. يُعيد WebdriverIO ذلك الخطأ، ولا يلجأ إلى نص برمجي للتحميل المسبق (preload script) أو إلى CDP كبديل.

:::

يُعيد `emulate` دالةً تمسح ذلك النطاق. يمسح [`browser.restore()`](/docs/api/browser/restore) كل نطاق نشط، أو النطاقات التي تحددها.

## الموقع الجغرافي {#geolocation}

غيّر الموقع الجغرافي للمتصفح إلى منطقة محددة، على سبيل المثال:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

يستخدم هذا حزمة الموقع الجغرافي الخاصة بالمتصفح، بما في ذلك `getCurrentPosition` و`watchPosition`. قد تظل الصفحة بحاجة إلى منح إذن الموقع الجغرافي، كما في المثال. الحقول الاختيارية هي `accuracy` و`altitude` و`altitudeAccuracy` و`heading` و`speed`.

لجعل الصفحة تفشل في قراءة الموقع:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## نظام الألوان وميزات الوسائط الأخرى {#color-scheme-and-other-media-features}

غيّر ميزة الوسائط `prefers-color-scheme`:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

يُحدّث هذا CSS `@media (prefers-color-scheme)` بالإضافة إلى [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia). لا حاجة إلى إعادة التحميل.

يعيّن `media` بقية خريطة ميزات الوسائط، على سبيل المثال تقليل الحركة:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

يتشارك `colorScheme` و`media` خريطة واحدة. يستبدل أمر BiDi الخريطة بأكملها، لذا يسود الاستدعاء الأخير. استعادة أيٍّ من النطاقين تمسح الخريطة.

`forcedColors` أمر مختلف. فهو يعيّن سمة الألوان المفروضة (`'light'` أو `'dark'`)، وليس ميزة الوسائط `forced-colors`. تبقى ميزة الوسائط تلك ضمن `media` بالشكل `forcedColors: 'none' | 'active'`.

## وكيل المستخدم {#user-agent}

غيّر وكيل المستخدم (user agent) للمتصفح عبر:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

هذا هو تجاوز وكيل المستخدم الخاص بالمتصفح، وليس خاصية `navigator.userAgent` معدّلة. يعمل مطورو المتصفحات تدريجيًا على إيقاف استخدام وكيل المستخدم.

## حالة الاتصال {#online-state}

افصل سياق التصفح عن الشبكة:

```ts
await browser.emulate('onLine', false)
```

ترسل القيمة `false` الأمر `emulation.setNetworkConditions` مع `{ type: 'offline' }`. تفشل طلبات Fetch وWebSocket وWebTransport، ويتبعها [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine). القيمة `true`، وكذلك استعادة النطاق، تمسح هذا الشرط. تبقى سرعة النقل وزمن الاستجابة ضمن [`throttleNetwork`](/docs/api/browser/throttleNetwork). تدعم ظروف الشبكة في BiDi وضع عدم الاتصال فقط.

## الإعدادات المحلية والمنطقة الزمنية واللمس {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` هو وسم BCP 47. `timezone` هو اسم IANA أو إزاحة مثل `+02:00`. `touch` هو `maxTouchPoints` ويجب أن يكون عددًا صحيحًا `>= 1`. استعادة `touch` تمسح التجاوز، ولا يمكنه تعيين `0`.

## الشاشة والاتجاه والتخطيط {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` هو منطقة الشاشة المكشوفة للويب، وليس منفذ العرض (viewport). قيمة `orientation.natural` هي `'portrait'` أو `'landscape'`. وقيمة `orientation.type` هي `'portrait-primary'` أو `'portrait-secondary'` أو `'landscape-primary'` أو `'landscape-secondary'`.

يقبل `viewportMeta` القيمة `true` فقط. قيمة المواصفة هي `true | null`، لذا لا توجد قيمة `false`. الاستعادة تمسحه. يقبل `textLayout` القيمة `'mobile'` فقط. يمكن تعطيل `scripting` فقط، إذ لا تستطيع المواصفة فرض تشغيل البرمجة النصية. قيمة `scrollbar` هي `'classic'` أو `'overlay'`.

## الساعة {#clock}

يمكنك تعديل ساعة نظام المتصفح باستخدام الأمر [`emulate`](/docs/emulation). فهو يتجاوز الدوال العامة الأصلية المتعلقة بالوقت، مما يسمح بالتحكم فيها بشكل متزامن عبر `clock.tick()` أو كائن الساعة المُعاد. يشمل ذلك التحكم في:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

تبدأ الساعة عند حقبة يونكس (الطابع الزمني 0). هذا يعني أنه عند إنشاء كائن Date جديد في تطبيقك، سيكون وقته 1 يناير 1970 إذا لم تمرر أي خيارات أخرى إلى الأمر `emulate`.

##### مثال {#example}

عند استدعاء `browser.emulate('clock', { ... })` سيستبدل فورًا الدوال العامة للصفحة الحالية وكذلك لجميع الصفحات اللاحقة، على سبيل المثال:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

يمكنك تعديل وقت النظام عن طريق استدعاء [`setSystemTime`](/docs/api/clock/setSystemTime) أو [`tick`](/docs/api/clock/tick).

يمكن أن يحتوي الكائن `FakeTimerInstallOpts` على الخصائص التالية:

 ```ts
interface FakeTimerInstallOpts {
    // يثبّت مؤقتات وهمية بحقبة يونكس المحددة
    // @default: 0
    now?: number | Date | undefined;

    // مصفوفة بأسماء الدوال العامة وواجهات البرمجة المراد محاكاتها. افتراضيًا، لا يستبدل WebdriverIO
    // الدالتين `nextTick()` و`queueMicrotask()`. على سبيل المثال،
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` سيحاكي فقط
    // `setTimeout()` و`nextTick()`
    toFake?: FakeMethod[] | undefined;

    // الحد الأقصى لعدد المؤقتات التي سيتم تشغيلها عند استدعاء runAll() (الافتراضي: 1000)
    loopLimit?: number | undefined;

    // يخبر WebdriverIO بزيادة الوقت المحاكى تلقائيًا بناءً على تغيّر وقت النظام الحقيقي
    // (على سبيل المثال، سيزداد الوقت المحاكى بمقدار 20 مللي ثانية لكل تغيّر بمقدار 20 مللي ثانية
    // في وقت النظام الحقيقي)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // ذو صلة فقط عند الاستخدام مع shouldAdvanceTime: true. يزيد الوقت المحاكى بمقدار
    // advanceTimeDelta مللي ثانية لكل تغيّر بمقدار advanceTimeDelta مللي ثانية في وقت النظام الحقيقي
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // يخبر FakeTimers بمسح المؤقتات "الأصلية" (أي غير الوهمية) عن طريق تفويضها إلى
    // المعالجات الخاصة بها. لا يتم مسحها افتراضيًا، مما قد يؤدي إلى سلوك
    // غير متوقع إذا كانت هناك مؤقتات موجودة قبل تثبيت FakeTimers.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## الجهاز {#device}

يدعم الأمر `emulate` أيضًا محاكاة جهاز محمول أو مكتبي معيّن. لا ينبغي بأي حال من الأحوال استخدام هذا لاختبار الأجهزة المحمولة، لأن محركات متصفحات سطح المكتب تختلف عن محركات الأجهزة المحمولة. يجب استخدام هذا فقط إذا كان تطبيقك يقدم سلوكًا محددًا لأحجام منافذ العرض الأصغر.

بالنسبة للجهاز، يقوم WebdriverIO بما يلي:

- يعيّن وكيل المستخدم من الواصف (descriptor)
- يعيّن منفذ العرض ومعامل قياس الجهاز (device scale factor)
- يعيّن `maxTouchPoints` إلى `1` عندما يدعم الواصف اللمس، ويمسح اللمس بخلاف ذلك
- يعيّن تخطيط النص الخاص بالأجهزة المحمولة ووسم meta الخاص بمنفذ العرض عندما يكون الواصف لجهاز محمول، ويمسحهما بخلاف ذلك

في Chrome وEdge، لا يعيّن الجهاز المحمول وسم meta الخاص بمنفذ العرض. مع هذا التجاوز، يرتّب Chromium عناصر `position: fixed` في مربع أكبر بأربع مرات من منفذ العرض. إذا كانت صفحتك تحتاج إلى وسم meta الخاص بمنفذ العرض، على سبيل المثال `width=1024`، فاستدعِ `browser.emulate('viewportMeta', true)` أيضًا. عندها تصبح العناصر الثابتة كبيرة جدًا مرة أخرى.

لا يختلق حجم شاشة أو اتجاهًا من اسم الجهاز. منفذ العرض ليس `screen.width`. استخدم النطاقين `screen` و`orientation` لذلك.

يُرسَل تغيير منفذ العرض إلى السياق ذي المستوى الأعلى الذي كان حاليًا عند استدعاء `emulate`. استعادة الجهاز تعيد تحجيم ذلك السياق، حتى بعد التبديل إلى نافذة أخرى.

إذا رفض المتصفح أحد هذه الأوامر، تُعاد القيم السابقة لوكيل المستخدم ومنفذ العرض واللمس وتخطيط النص ووسم meta الخاص بمنفذ العرض، ويُعاد الخطأ. لا يُستبدل وكيل المستخدم المخصص أو حجم `setViewport` بقيمة افتراضية.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// test your application ...

// reset user agent, viewport, touch, text layout and viewport meta
await restore()
```

يحتفظ WebdriverIO بقائمة ثابتة لـ[جميع الأجهزة المعرّفة](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts).