---
id: modules
title: الوحدات
description: تعرّف على الوحدات التي ينشرها WebdriverIO على NPM وكيفية استخدامها لبناء إطار الأتمتة الخاص بك.
---

ينشر WebdriverIO وحدات مختلفة على NPM وسجلات أخرى يمكنك استخدامها لبناء إطار الأتمتة الخاص بك. اطّلع على المزيد من الوثائق حول أنواع إعداد WebdriverIO [هنا](/docs/setuptypes).

## `webdriver` و `devtools` {#webdriver-and-devtools}

تكشف حزم البروتوكول ([`webdriver`](https://www.npmjs.com/package/webdriver) و [`devtools`](https://www.npmjs.com/package/devtools)) عن فئة (class) مرفق بها الدوال الثابتة التالية التي تتيح لك بدء الجلسات:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

تبدأ جلسة جديدة بقدرات (capabilities) محددة. وبناءً على استجابة الجلسة، سيتم توفير أوامر من بروتوكولات مختلفة.

##### المعاملات {#paramaters}

- `options`: [خيارات WebDriver](/docs/configuration#webdriver-options)
- `modifier`: دالة تتيح تعديل نسخة العميل قبل إرجاعها
- `userPrototype`: كائن خصائص يتيح توسيع النموذج الأولي (prototype) للنسخة
- `customCommandWrapper`: دالة تتيح تغليف وظائف حول استدعاءات الدوال

##### القيمة المُرجعة {#returns}

- كائن [Browser](/docs/api/browser)

##### مثال {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

تتصل بجلسة WebDriver أو DevTools قيد التشغيل.

##### المعاملات {#paramaters-1}

- `attachInstance`: النسخة المراد ربط جلسة بها أو على الأقل كائن يحتوي على الخاصية `sessionId` (مثل `{ sessionId: 'xxx' }`)
- `modifier`: دالة تتيح تعديل نسخة العميل قبل إرجاعها
- `userPrototype`: كائن خصائص يتيح توسيع النموذج الأولي (prototype) للنسخة
- `customCommandWrapper`: دالة تتيح تغليف وظائف حول استدعاءات الدوال

##### القيمة المُرجعة {#returns-1}

- كائن [Browser](/docs/api/browser)

##### مثال {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

تعيد تحميل جلسة للنسخة المقدّمة.

##### المعاملات {#paramaters-2}

- `instance`: نسخة الحزمة المراد إعادة تحميلها

##### مثال {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

على غرار حزم البروتوكول (`webdriver` و `devtools`) يمكنك أيضًا استخدام واجهات برمجة التطبيقات (APIs) لحزمة WebdriverIO لإدارة الجلسات. يمكن استيراد واجهات برمجة التطبيقات باستخدام `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` وهي تحتوي على الوظائف التالية:

#### `remote(options, modifier)` {#remoteoptions-modifier}

تبدأ جلسة WebdriverIO. تحتوي النسخة على جميع الأوامر الموجودة في حزمة البروتوكول ولكن مع دوال إضافية عالية المستوى (higher order functions)، راجع [وثائق API](/docs/api).

##### المعاملات {#paramaters-3}

- `options`: [خيارات WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: دالة تتيح تعديل نسخة العميل قبل إرجاعها

##### القيمة المُرجعة {#returns-2}

- كائن [Browser](/docs/api/browser)

##### مثال {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

تتصل بجلسة WebdriverIO قيد التشغيل.

##### المعاملات {#paramaters-4}

- `attachOptions`: النسخة المراد ربط جلسة بها أو على الأقل كائن يحتوي على الخاصية `sessionId` (مثل `{ sessionId: 'xxx' }`)

##### القيمة المُرجعة {#returns-3}

- كائن [Browser](/docs/api/browser)

##### مثال {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

تُنشئ نسخة multi-remote تتيح لك التحكم في جلسات متعددة ضمن نسخة واحدة. اطّلع على [أمثلة multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) الخاصة بنا لحالات استخدام عملية.

##### المعاملات {#paramaters-5}

- `multiRemoteOptions`: كائن تمثّل مفاتيحه أسماء المتصفحات و[خيارات WebdriverIO](/docs/configuration#webdriverio) الخاصة بها.

##### القيمة المُرجعة {#returns-4}

- كائن [Browser](/docs/api/browser)

##### مثال {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// returns ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

تربط نسخة multi-remote بجلسات قيد التشغيل بالفعل، على سبيل المثال لإعادة استخدام جلسات استدعاء سابق لـ `multiRemote`. إذا فشل ربط إحدى النسخ، تُرفض الدالة بذلك الخطأ وتبقى الجلسات مفتوحة: فهي تعود ملكيتها للمستدعي. أما النسخ التي تم ربطها بنجاح فتغلق اتصال WebDriver Bidi الخاص بها.

##### المعاملات {#paramaters-6}

- `attachOptions`: كائن تمثّل مفاتيحه أسماء المتصفحات وخيارات [`attach`](#attachattachoptions) الخاصة بجلستها (على الأقل `sessionId`)
- `automationProtocol` (اختياري): بروتوكول الأتمتة لنسخة multi-remote، كما في `multiRemote`

##### القيمة المُرجعة {#returns-5}

- كائن [Browser](/docs/api/browser) يحتوي على النسخ المرتبطة، بترتيب `attachOptions`

##### مثال {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

كائن يحتوي على ثوابت الأحرف الخاصة لاستخدامها مع الأمر [`browser.keys`](/docs/api/browser/keys). تمثّل هذه الثوابت مفاتيح خاصة يمكن إرسالها إلى المتصفح، مثل `Enter` و `Tab` و `Escape` ومفاتيح الأسهم ومفاتيح الوظائف وغيرها.

##### مثال {#example-7}

```js
import { Key } from 'webdriverio'

// Press Enter key
await browser.keys(Key.Enter)

// Use Ctrl+A to select all (works cross-platform)
await browser.keys([Key.Ctrl, 'a'])

// Navigate with arrow keys
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### المفاتيح المتاحة {#available-keys}

المفاتيح الخاصة التالية متاحة عبر الكائن `Key`:

**مفاتيح التعديل:**

| الثابت | الوصف |
|----------|-------------|
| `Key.Ctrl` | مفتاح تحكم متوافق مع جميع المنصات (Command على Mac، وControl على Windows/Linux) |
| `Key.Control` | مفتاح Control |
| `Key.Shift` | مفتاح Shift |
| `Key.Alt` | مفتاح Alt |
| `Key.Command` | مفتاح Command (Mac) |
| `Key.NULL` | مفتاح Null/التحرير — يحرّر جميع مفاتيح التعديل المضغوطة حاليًا |

**مفاتيح التنقل:**

| الثابت | الوصف |
|----------|-------------|
| `Key.Cancel` | مفتاح Cancel |
| `Key.Help` | مفتاح Help |
| `Key.Backspace` | مفتاح Backspace |
| `Key.Tab` | مفتاح Tab |
| `Key.Clear` | مفتاح Clear |
| `Key.Return` | مفتاح Return |
| `Key.Enter` | مفتاح Enter |
| `Key.Pause` | مفتاح Pause |
| `Key.Escape` | مفتاح Escape |
| `Key.Space` | مفتاح المسافة |
| `Key.PageUp` | مفتاح Page Up |
| `Key.PageDown` | مفتاح Page Down |
| `Key.End` | مفتاح End |
| `Key.Home` | مفتاح Home |
| `Key.ArrowLeft` | مفتاح السهم الأيسر |
| `Key.ArrowUp` | مفتاح السهم العلوي |
| `Key.ArrowRight` | مفتاح السهم الأيمن |
| `Key.ArrowDown` | مفتاح السهم السفلي |
| `Key.Insert` | مفتاح Insert |
| `Key.Delete` | مفتاح Delete |

**مفاتيح الأحرف:**

| الثابت | الوصف |
|----------|-------------|
| `Key.Semicolon` | مفتاح الفاصلة المنقوطة |
| `Key.Equals` | مفتاح علامة التساوي |

**مفاتيح لوحة الأرقام:**

| الثابت | الوصف |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | أرقام لوحة الأرقام 0-9 |
| `Key.Multiply` | مفتاح الضرب في لوحة الأرقام |
| `Key.Add` | مفتاح الجمع في لوحة الأرقام |
| `Key.Separator` | مفتاح الفاصل في لوحة الأرقام |
| `Key.Subtract` | مفتاح الطرح في لوحة الأرقام |
| `Key.Decimal` | مفتاح الفاصلة العشرية في لوحة الأرقام |
| `Key.Divide` | مفتاح القسمة في لوحة الأرقام |

**مفاتيح الوظائف:**

| الثابت | الوصف |
|----------|-------------|
| `Key.F1` - `Key.F12` | مفاتيح الوظائف من F1 إلى F12 |

**مفاتيح أخرى:**

| الثابت | الوصف |
|----------|-------------|
| `Key.ZenkakuHankaku` | مفتاح Zenkaku/Hankaku (الياباني) |

:::info مفاتيح التعديل المتوافقة مع جميع المنصات

يوفر الثابت `Key.Ctrl` طريقة ملائمة لاستخدام مفتاح التعديل "control" عبر أنظمة التشغيل المختلفة. ففي macOS يُطابق مفتاح `Command`، بينما يُطابق في Windows وLinux مفتاح `Control`. يُعد هذا مفيدًا عند كتابة اختبارات يجب أن تعمل على منصات متعددة، على سبيل المثال لعمليات تحديد الكل (`Ctrl+A`) أو النسخ (`Ctrl+C`) أو اللصق (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

بدلًا من استدعاء الأمر `wdio`، يمكنك أيضًا تضمين مشغّل الاختبارات كوحدة وتشغيله في أي بيئة تريدها. لذلك، ستحتاج إلى استيراد الحزمة `@wdio/cli` كوحدة، على النحو التالي:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

بعد ذلك، أنشئ نسخة من المشغّل (launcher)، وشغّل الاختبار.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

يتوقع مُنشئ الفئة `Launcher` عنوان URL لملف الإعدادات، وكائن `opts` يحتوي على إعدادات ستستبدل تلك الموجودة في ملف الإعدادات.

##### المعاملات {#paramaters-7}

- `configPath`: مسار ملف `wdio.conf.js` المراد تشغيله
- `opts`: وسائط ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) لاستبدال القيم الموجودة في ملف الإعدادات

##### مثال {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

يُرجع الأمر `run` كائن [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). ويتم حلّه (resolved) إذا تم تشغيل الاختبارات بنجاح أو فشلت، ويتم رفضه (rejected) إذا لم يتمكن المشغّل من بدء تشغيل الاختبارات.

## `@wdio/browser-runner` {#wdiobrowser-runner}

عند تشغيل اختبارات الوحدة أو اختبارات المكونات باستخدام [مشغّل المتصفح](/docs/runner#browser-runner) الخاص بـ WebdriverIO، يمكنك استيراد أدوات المحاكاة (mocking) لاختباراتك، على سبيل المثال:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

الصادرات المُسمّاة التالية متاحة:

#### `fn` {#fn}

دالة محاكاة (mock)، اطّلع على المزيد في [وثائق Vitest](https://vitest.dev/api/mock.html#mock-functions) الرسمية.

#### `spyOn` {#spyon}

دالة تجسس (spy)، اطّلع على المزيد في [وثائق Vitest](https://vitest.dev/api/mock.html#mock-functions) الرسمية.

#### `mock` {#mock}

طريقة لمحاكاة ملف أو وحدة تبعية.

##### المعاملات {#paramaters-8}

- `moduleName`: إما مسار نسبي للملف المراد محاكاته أو اسم وحدة.
- `factory`: دالة لإرجاع القيمة المُحاكاة (اختياري)

##### مثال {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

إلغاء محاكاة تبعية معرّفة داخل مجلد المحاكاة اليدوية (`__mocks__`).

##### المعاملات {#paramaters-9}

- `moduleName`: اسم الوحدة المراد إلغاء محاكاتها.

##### مثال {#example-10}

```js
unmock('lodash')
```