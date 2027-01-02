---
id: modules
title: தொகுதிகள்
description: உங்கள் சொந்த ஆட்டோமேஷன் ஃப்ரேம்வொர்க்கை உருவாக்க பயன்படுத்தக்கூடிய, WebdriverIO வெளியிடும் பல்வேறு தொகுதிகள் மற்றும் அவற்றின் API-களின் விளக்கம்.
---

WebdriverIO உங்கள் சொந்த ஆட்டோமேஷன் ஃப்ரேம்வொர்க்கை உருவாக்க பயன்படுத்தக்கூடிய பல்வேறு தொகுதிகளை NPM மற்றும் பிற பதிவகங்களில் வெளியிடுகிறது. WebdriverIO அமைப்பு வகைகள் பற்றிய கூடுதல் ஆவணங்களை [இங்கே](/docs/setuptypes) காணவும்.

## `webdriver` மற்றும் `devtools` {#webdriver-and-devtools}

நெறிமுறை தொகுப்புகள் ([`webdriver`](https://www.npmjs.com/package/webdriver) மற்றும் [`devtools`](https://www.npmjs.com/package/devtools)) அமர்வுகளைத் தொடங்க உங்களை அனுமதிக்கும் பின்வரும் static செயல்பாடுகள் இணைக்கப்பட்ட ஒரு class-ஐ வெளிப்படுத்துகின்றன:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

குறிப்பிட்ட capabilities உடன் ஒரு புதிய அமர்வைத் தொடங்குகிறது. அமர்வு பதிலின் அடிப்படையில் வெவ்வேறு நெறிமுறைகளிலிருந்து கட்டளைகள் வழங்கப்படும்.

##### அளவுருக்கள் {#paramaters}

- `options`: [WebDriver Options](/docs/configuration#webdriver-options)
- `modifier`: client instance திருப்பி அனுப்பப்படுவதற்கு முன் அதை மாற்ற அனுமதிக்கும் செயல்பாடு
- `userPrototype`: instance prototype-ஐ நீட்டிக்க அனுமதிக்கும் properties object
- `customCommandWrapper`: செயல்பாட்டு அழைப்புகளைச் சுற்றி செயல்பாட்டைச் சேர்க்க அனுமதிக்கும் செயல்பாடு

##### திருப்பி அனுப்புவது {#returns}

- [Browser](/docs/api/browser) object

##### எடுத்துக்காட்டு {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

இயங்கிக் கொண்டிருக்கும் WebDriver அல்லது DevTools அமர்வுடன் இணைக்கிறது.

##### அளவுருக்கள் {#paramaters-1}

- `attachInstance`: அமர்வை இணைக்க வேண்டிய instance அல்லது குறைந்தபட்சம் `sessionId` property கொண்ட ஒரு object (எ.கா. `{ sessionId: 'xxx' }`)
- `modifier`: client instance திருப்பி அனுப்பப்படுவதற்கு முன் அதை மாற்ற அனுமதிக்கும் செயல்பாடு
- `userPrototype`: instance prototype-ஐ நீட்டிக்க அனுமதிக்கும் properties object
- `customCommandWrapper`: செயல்பாட்டு அழைப்புகளைச் சுற்றி செயல்பாட்டைச் சேர்க்க அனுமதிக்கும் செயல்பாடு

##### திருப்பி அனுப்புவது {#returns-1}

- [Browser](/docs/api/browser) object

##### எடுத்துக்காட்டு {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

வழங்கப்பட்ட instance-இன் அடிப்படையில் அமர்வை மீண்டும் ஏற்றுகிறது.

##### அளவுருக்கள் {#paramaters-2}

- `instance`: மீண்டும் ஏற்ற வேண்டிய package instance

##### எடுத்துக்காட்டு {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

நெறிமுறை தொகுப்புகளைப் (`webdriver` மற்றும் `devtools`) போலவே, அமர்வுகளை நிர்வகிக்க WebdriverIO தொகுப்பு API-களையும் நீங்கள் பயன்படுத்தலாம். API-களை `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` மூலம் இறக்குமதி செய்யலாம், அவை பின்வரும் செயல்பாடுகளைக் கொண்டுள்ளன:

#### `remote(options, modifier)` {#remoteoptions-modifier}

ஒரு WebdriverIO அமர்வைத் தொடங்குகிறது. இந்த instance நெறிமுறை தொகுப்பில் உள்ள அனைத்து கட்டளைகளையும், கூடுதல் உயர்நிலை செயல்பாடுகளுடன் கொண்டுள்ளது, [API ஆவணங்களைப்](/docs/api) பார்க்கவும்.

##### அளவுருக்கள் {#paramaters-3}

- `options`: [WebdriverIO Options](/docs/configuration#webdriverio)
- `modifier`: client instance திருப்பி அனுப்பப்படுவதற்கு முன் அதை மாற்ற அனுமதிக்கும் செயல்பாடு

##### திருப்பி அனுப்புவது {#returns-2}

- [Browser](/docs/api/browser) object

##### எடுத்துக்காட்டு {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

இயங்கிக் கொண்டிருக்கும் WebdriverIO அமர்வுடன் இணைக்கிறது.

##### அளவுருக்கள் {#paramaters-4}

- `attachOptions`: அமர்வை இணைக்க வேண்டிய instance அல்லது குறைந்தபட்சம் `sessionId` property கொண்ட ஒரு object (எ.கா. `{ sessionId: 'xxx' }`)

##### திருப்பி அனுப்புவது {#returns-3}

- [Browser](/docs/api/browser) object

##### எடுத்துக்காட்டு {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

ஒரே instance-க்குள் பல அமர்வுகளைக் கட்டுப்படுத்த உங்களை அனுமதிக்கும் multi-remote instance-ஐத் தொடங்குகிறது. குறிப்பிட்ட பயன்பாட்டு நிகழ்வுகளுக்கு எங்கள் [multi-remote எடுத்துக்காட்டுகளைப்](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) பார்க்கவும்.

##### அளவுருக்கள் {#paramaters-5}

- `multiRemoteOptions`: உலாவி பெயரைக் குறிக்கும் keys மற்றும் அவற்றின் [WebdriverIO Options](/docs/configuration#webdriverio) கொண்ட ஒரு object.

##### திருப்பி அனுப்புவது {#returns-4}

- [Browser](/docs/api/browser) object

##### எடுத்துக்காட்டு {#example-5}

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
// ['Google', 'JSON'] ஐ திருப்பி அனுப்புகிறது
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

ஏற்கனவே இயங்கிக் கொண்டிருக்கும் அமர்வுகளுடன் ஒரு multi-remote instance-ஐ இணைக்கிறது, எ.கா. முந்தைய `multiRemote` அழைப்பின் அமர்வுகளை மீண்டும் பயன்படுத்த. ஏதேனும் ஒரு instance இணைக்கத் தவறினால், செயல்பாடு அந்தப் பிழையுடன் reject ஆகும், அமர்வுகள் திறந்தே இருக்கும்: அவை அழைப்பவருக்குச் சொந்தமானவை. இணைக்கப்பட்ட instances தங்கள் WebDriver Bidi இணைப்பை மூடுகின்றன.

##### அளவுருக்கள் {#paramaters-6}

- `attachOptions`: உலாவி பெயரைக் குறிக்கும் keys மற்றும் அவற்றின் அமர்வின் [`attach`](#attachattachoptions) options (குறைந்தபட்சம் `sessionId`) கொண்ட ஒரு object
- `automationProtocol` (விருப்பத்தேர்வு): `multiRemote`-இல் உள்ளது போல, multi-remote instance-இன் ஆட்டோமேஷன் நெறிமுறை

##### திருப்பி அனுப்புவது {#returns-5}

- இணைக்கப்பட்ட instances உடன், `attachOptions`-இன் வரிசையில் [Browser](/docs/api/browser) object

##### எடுத்துக்காட்டு {#example-6}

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

[`browser.keys`](/docs/api/browser/keys) கட்டளையுடன் பயன்படுத்துவதற்கான சிறப்பு எழுத்து மாறிலிகளைக் கொண்ட ஒரு object. இந்த மாறிலிகள் `Enter`, `Tab`, `Escape`, அம்பு விசைகள், செயல்பாட்டு விசைகள் மற்றும் பல போன்ற உலாவிக்கு அனுப்பக்கூடிய சிறப்பு விசைகளைக் குறிக்கின்றன.

##### எடுத்துக்காட்டு {#example-7}

```js
import { Key } from 'webdriverio'

// Enter விசையை அழுத்தவும்
await browser.keys(Key.Enter)

// அனைத்தையும் தேர்ந்தெடுக்க Ctrl+A ஐப் பயன்படுத்தவும் (அனைத்து தளங்களிலும் வேலை செய்யும்)
await browser.keys([Key.Ctrl, 'a'])

// அம்பு விசைகளுடன் வழிசெலுத்தவும்
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### கிடைக்கும் விசைகள் {#available-keys}

பின்வரும் சிறப்பு விசைகள் `Key` object மூலம் கிடைக்கின்றன:

**மாற்றி விசைகள் (Modifier Keys):**

| மாறிலி | விளக்கம் |
|----------|-------------|
| `Key.Ctrl` | அனைத்து தளங்களுக்குமான control விசை (Mac-இல் Command, Windows/Linux-இல் Control) |
| `Key.Control` | Control விசை |
| `Key.Shift` | Shift விசை |
| `Key.Alt` | Alt விசை |
| `Key.Command` | Command விசை (Mac) |
| `Key.NULL` | Null/release விசை — தற்போது அழுத்தப்பட்டுள்ள அனைத்து மாற்றி விசைகளையும் விடுவிக்கிறது |

**வழிசெலுத்தல் விசைகள் (Navigation Keys):**

| மாறிலி | விளக்கம் |
|----------|-------------|
| `Key.Cancel` | Cancel விசை |
| `Key.Help` | Help விசை |
| `Key.Backspace` | Backspace விசை |
| `Key.Tab` | Tab விசை |
| `Key.Clear` | Clear விசை |
| `Key.Return` | Return விசை |
| `Key.Enter` | Enter விசை |
| `Key.Pause` | Pause விசை |
| `Key.Escape` | Escape விசை |
| `Key.Space` | Space விசை |
| `Key.PageUp` | Page Up விசை |
| `Key.PageDown` | Page Down விசை |
| `Key.End` | End விசை |
| `Key.Home` | Home விசை |
| `Key.ArrowLeft` | இடது அம்பு விசை |
| `Key.ArrowUp` | மேல் அம்பு விசை |
| `Key.ArrowRight` | வலது அம்பு விசை |
| `Key.ArrowDown` | கீழ் அம்பு விசை |
| `Key.Insert` | Insert விசை |
| `Key.Delete` | Delete விசை |

**எழுத்து விசைகள் (Character Keys):**

| மாறிலி | விளக்கம் |
|----------|-------------|
| `Key.Semicolon` | Semicolon விசை |
| `Key.Equals` | Equals விசை |

**Numpad விசைகள்:**

| மாறிலி | விளக்கம் |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Numpad 0-9 |
| `Key.Multiply` | Numpad பெருக்கல் |
| `Key.Add` | Numpad கூட்டல் |
| `Key.Separator` | Numpad பிரிப்பான் |
| `Key.Subtract` | Numpad கழித்தல் |
| `Key.Decimal` | Numpad தசமம் |
| `Key.Divide` | Numpad வகுத்தல் |

**செயல்பாட்டு விசைகள் (Function Keys):**

| மாறிலி | விளக்கம் |
|----------|-------------|
| `Key.F1` - `Key.F12` | F1 முதல் F12 வரையிலான செயல்பாட்டு விசைகள் |

**பிற விசைகள்:**

| மாறிலி | விளக்கம் |
|----------|-------------|
| `Key.ZenkakuHankaku` | Zenkaku/Hankaku விசை (ஜப்பானிய) |

:::info அனைத்து தளங்களுக்குமான மாற்றி விசைகள்

`Key.Ctrl` மாறிலி வெவ்வேறு இயக்க முறைமைகளில் "control" மாற்றியைப் பயன்படுத்த ஒரு வசதியான வழியை வழங்குகிறது. macOS-இல், இது `Command` விசைக்கு பொருந்துகிறது, Windows மற்றும் Linux-இல் இது `Control` விசைக்கு பொருந்துகிறது. பல தளங்களில் வேலை செய்ய வேண்டிய சோதனைகளை எழுதும்போது இது பயனுள்ளதாக இருக்கும், எ.கா., அனைத்தையும் தேர்ந்தெடுத்தல் (`Ctrl+A`), நகலெடுத்தல் (`Ctrl+C`), அல்லது ஒட்டுதல் (`Ctrl+V`) செயல்பாடுகளுக்கு.

:::

## `@wdio/cli` {#wdiocli}

`wdio` கட்டளையை அழைப்பதற்குப் பதிலாக, test runner-ஐ ஒரு தொகுதியாகச் சேர்த்து எந்தச் சூழலிலும் இயக்கலாம். அதற்கு, `@wdio/cli` தொகுப்பை இவ்வாறு ஒரு தொகுதியாக require செய்ய வேண்டும்:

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

அதன் பிறகு, launcher-இன் ஒரு instance-ஐ உருவாக்கி, சோதனையை இயக்கவும்.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

`Launcher` class constructor, config கோப்பிற்கான URL மற்றும் config-இல் உள்ளவற்றை மேலெழுதும் அமைப்புகளுடன் கூடிய `opts` object-ஐ எதிர்பார்க்கிறது.

##### அளவுருக்கள் {#paramaters-7}

- `configPath`: இயக்க வேண்டிய `wdio.conf.js`-க்கான பாதை
- `opts`: config கோப்பிலிருந்து மதிப்புகளை மேலெழுதுவதற்கான arguments ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77))

##### எடுத்துக்காட்டு {#example-8}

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

`run` கட்டளை ஒரு [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)-ஐ திருப்பி அனுப்புகிறது. சோதனைகள் வெற்றிகரமாக இயங்கினாலோ அல்லது தோல்வியடைந்தாலோ அது resolve ஆகும், launcher சோதனைகளைத் தொடங்க முடியாவிட்டால் அது reject ஆகும்.

## `@wdio/browser-runner` {#wdiobrowser-runner}

WebdriverIO-வின் [browser runner](/docs/runner#browser-runner) பயன்படுத்தி unit அல்லது component சோதனைகளை இயக்கும்போது, உங்கள் சோதனைகளுக்கான mocking கருவிகளை இறக்குமதி செய்யலாம், எ.கா.:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

பின்வரும் பெயரிடப்பட்ட exports கிடைக்கின்றன:

#### `fn` {#fn}

Mock செயல்பாடு, அதிகாரப்பூர்வ [Vitest ஆவணங்களில்](https://vitest.dev/api/mock.html#mock-functions) மேலும் பார்க்கவும்.

#### `spyOn` {#spyon}

Spy செயல்பாடு, அதிகாரப்பூர்வ [Vitest ஆவணங்களில்](https://vitest.dev/api/mock.html#mock-functions) மேலும் பார்க்கவும்.

#### `mock` {#mock}

கோப்பு அல்லது சார்பு தொகுதியை mock செய்வதற்கான முறை.

##### அளவுருக்கள் {#paramaters-8}

- `moduleName`: mock செய்ய வேண்டிய கோப்பிற்கான சார்பு பாதை அல்லது ஒரு தொகுதியின் பெயர்.
- `factory`: mock செய்யப்பட்ட மதிப்பைத் திருப்பி அனுப்பும் செயல்பாடு (விருப்பத்தேர்வு)

##### எடுத்துக்காட்டு {#example-9}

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

கைமுறை mock (`__mocks__`) கோப்பகத்திற்குள் வரையறுக்கப்பட்ட சார்பை unmock செய்கிறது.

##### அளவுருக்கள் {#paramaters-9}

- `moduleName`: unmock செய்ய வேண்டிய தொகுதியின் பெயர்.

##### எடுத்துக்காட்டு {#example-10}

```js
unmock('lodash')
```