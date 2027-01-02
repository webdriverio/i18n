---
id: frameworks
title: ஃப்ரேம்வொர்க்குகள்
description: "WDIO testrunner-க்கான டெஸ்ட் ஃப்ரேம்வொர்க்காக Mocha, Jasmine, Cucumber.js அல்லது Vitest-ஐ கட்டமைக்கவும், அல்லது Serenity/JS போன்ற மூன்றாம் தரப்பு ஃப்ரேம்வொர்க்குகளை ஒருங்கிணைக்கவும்."
---

WebdriverIO Runner-இல் [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/), மற்றும் [Vitest](vitest-framework) ஆகியவற்றுக்கான உள்ளமைந்த ஆதரவு உள்ளது. [Serenity/JS](#using-serenityjs) போன்ற மூன்றாம் தரப்பு ஓப்பன்-சோர்ஸ் ஃப்ரேம்வொர்க்குகளுடனும் இதை ஒருங்கிணைக்கலாம்.

:::tip WebdriverIO-வை டெஸ்ட் ஃப்ரேம்வொர்க்குகளுடன் ஒருங்கிணைத்தல்
WebdriverIO-வை ஒரு டெஸ்ட் ஃப்ரேம்வொர்க்குடன் ஒருங்கிணைக்க, NPM-இல் கிடைக்கும் ஒரு அடாப்டர் பேக்கேஜ் தேவை.
WebdriverIO நிறுவப்பட்டுள்ள அதே இடத்திலேயே அடாப்டர் பேக்கேஜும் நிறுவப்பட வேண்டும் என்பதைக் கவனிக்கவும்.
எனவே, நீங்கள் WebdriverIO-வை குளோபலாக நிறுவியிருந்தால், அடாப்டர் பேக்கேஜையும் குளோபலாக நிறுவுவதை உறுதிசெய்யவும்.
:::

WebdriverIO-வை ஒரு டெஸ்ட் ஃப்ரேம்வொர்க்குடன் ஒருங்கிணைப்பதன் மூலம், உங்கள் spec கோப்புகள் அல்லது step definitions-இல் குளோபல் `browser` மாறியைப் பயன்படுத்தி WebDriver instance-ஐ அணுகலாம்.
WebdriverIO, Selenium session-ஐ உருவாக்குவதையும் முடிப்பதையும் தானே கவனித்துக்கொள்ளும் என்பதைக் கவனிக்கவும், எனவே நீங்கள் அதைச் செய்ய வேண்டியதில்லை.

## Mocha-வைப் பயன்படுத்துதல் {#using-mocha}

முதலில், NPM-இலிருந்து அடாப்டர் பேக்கேஜை நிறுவவும்:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

இயல்பாக, WebdriverIO ஒரு உள்ளமைந்த [assertion library](assertion)-ஐ வழங்குகிறது, அதை நீங்கள் உடனே பயன்படுத்தத் தொடங்கலாம்:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10, [Mocha 12](https://mochajs.org/)-உடன் வருகிறது மற்றும் Mocha-வின் `BDD` (இயல்புநிலை), `TDD`, மற்றும் `QUnit` [interfaces](https://mochajs.org/#interfaces)-ஐ ஆதரிக்கிறது.

உங்கள் specs-ஐ TDD பாணியில் எழுத விரும்பினால், உங்கள் `mochaOpts` config-இல் `ui` பண்பை `tdd` என அமைக்கவும். இப்போது உங்கள் டெஸ்ட் கோப்புகள் இவ்வாறு எழுதப்பட வேண்டும்:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

பிற Mocha-சார்ந்த அமைப்புகளை வரையறுக்க விரும்பினால், உங்கள் கட்டமைப்புக் கோப்பில் உள்ள `mochaOpts` key மூலம் அதைச் செய்யலாம். அனைத்து விருப்பங்களின் பட்டியலையும் [Mocha திட்ட இணையதளத்தில்](https://mochajs.org/api/mocha) காணலாம்.

__குறிப்பு:__ Mocha-வில் நீக்கப்பட்ட (deprecated) `done` callbacks பயன்பாட்டை WebdriverIO ஆதரிக்காது:

```js
it('should test something', (done) => {
    done() // "done is not a function" என்ற பிழையை எறியும்
})
```

### Mocha விருப்பங்கள் {#mocha-options}

உங்கள் Mocha சூழலைக் கட்டமைக்க, பின்வரும் விருப்பங்களை உங்கள் `wdio.conf.js`-இல் பயன்படுத்தலாம். __குறிப்பு:__ அனைத்து Mocha விருப்பங்களும் ஆதரிக்கப்படுவதில்லை. `parallel` இன்னும் Mocha-வின் சொந்த worker pool-க்கே உரியது, இங்கு பிழையை ஏற்படுத்தும் — WDIO testrunner ஏற்கனவே capabilities மற்றும் workers முழுவதும் specs-ஐ இணையாக இயக்குகிறது. ஒரு spec கோப்பின் டெஸ்ட்களை ஒரே நேரத்தில் இயக்க, [`parallelMode`](#parallelmode)-ஐப் பயன்படுத்தவும். Mocha 12-இன் CLI, yargs-இலிருந்து Node-இன் `util.parseArgs`-க்கு மாறியுள்ளது; இது நேரடியாக `mocha`-வை அழைப்பதை மட்டுமே பாதிக்கும், `wdio` வழியாக அனுப்பப்படும் `mochaOpts`-ஐ அல்ல. இந்த ஃப்ரேம்வொர்க் விருப்பங்களை arguments-ஆக அனுப்பலாம், எ.கா.:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

இது பின்வரும் Mocha விருப்பங்களை அனுப்பும்:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

பின்வரும் Mocha விருப்பங்கள் ஆதரிக்கப்படுகின்றன:

#### require {#require}

<Option type="string|string[]" default="[]">

சில அடிப்படை செயல்பாடுகளைச் சேர்க்க அல்லது விரிவாக்க விரும்பும்போது `require` விருப்பம் பயனுள்ளதாக இருக்கும் (WebdriverIO ஃப்ரேம்வொர்க் விருப்பம்).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

பிடிக்கப்படாத பிழைகளைப் பரப்பு.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

முதல் டெஸ்ட் தோல்விக்குப் பிறகு நிறுத்து.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

குளோபல் மாறி கசிவுகளைச் சரிபார்.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

root suite இயக்கத்தைத் தாமதப்படுத்து.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

தோல்வியடைந்த `before` அல்லது `beforeEach` hook காரணமாகத் தவிர்க்கப்பட்ட ஒவ்வொரு டெஸ்டையும் தோல்வியாக அறிவி. உடைந்த setup hook அது தவிர்த்த ஒவ்வொரு spec-இலும் தெரியும்படி WebdriverIO இதை இயக்குகிறது. hook-ஐ மட்டும் அறிவிக்க இதை `false` என அமைக்கவும்.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

கொடுக்கப்பட்ட string மூலம் டெஸ்ட் வடிகட்டி.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

`only` எனக் குறிக்கப்பட்ட டெஸ்ட்கள் suite-ஐ தோல்வியடையச் செய்யும்.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

நிலுவையிலுள்ள (pending) டெஸ்ட்கள் suite-ஐ தோல்வியடையச் செய்யும்.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

தோல்வியின்போது முழு stacktrace.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

குளோபல் scope-இல் எதிர்பார்க்கப்படும் மாறிகள்.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

கொடுக்கப்பட்ட regular expression மூலம் டெஸ்ட் வடிகட்டி. Mocha 12 இந்த வடிகட்டியில் நவீன RegExp flags-ஐ ஏற்கிறது (எடுத்துக்காட்டாக `s` அல்லது `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

டெஸ்ட் வடிகட்டிப் பொருத்தங்களைத் தலைகீழாக்கு.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

[`parallelMode`](#parallelmode) அமைக்கப்படும்போது ஒரே நேரத்தில் இயங்கும் டெஸ்ட்களின் எண்ணிக்கை. [Spec கோப்பில் இணை டெஸ்ட்கள்](./ParallelTests.md#options) பார்க்கவும்.

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

ஒரு spec கோப்பின் டெஸ்ட்களை ஒரே நேரத்தில், ஒவ்வொன்றையும் அதன் சொந்த WebDriver BiDi browsing context-இல் இயக்கு. `'contexts'` டெஸ்ட்களுக்கு இடையே cookies மற்றும் storage-ஐப் பகிர்கிறது, `'userContexts'` அவற்றைத் தனிமைப்படுத்துகிறது. `'wdio:experimentalBiDiCommands': true` capability தேவை. இந்த முறையில் `bail` மற்றும் `retries` ஆதரிக்கப்படுவதில்லை. [Spec கோப்பில் இணை டெஸ்ட்கள்](./ParallelTests.md) பார்க்கவும்.

</Option>

#### retries {#retries}

<Option type="number" default="0">

தோல்வியடைந்த டெஸ்ட்களை மீண்டும் முயற்சிக்கும் எண்ணிக்கை.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Timeout வரம்பு மதிப்பு (ms-இல்).

</Option>

## Jasmine-ஐப் பயன்படுத்துதல் {#using-jasmine}

முதலில், NPM-இலிருந்து அடாப்டர் பேக்கேஜை நிறுவவும்:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

பின்னர் உங்கள் config-இல் `jasmineOpts` பண்பை அமைப்பதன் மூலம் உங்கள் Jasmine சூழலைக் கட்டமைக்கலாம். அனைத்து விருப்பங்களின் பட்டியலையும் [Jasmine திட்ட இணையதளத்தில்](https://jasmine.github.io/api/edge/Configuration.html) காணலாம்.

### Jasmine விருப்பங்கள் {#jasmine-options}

`jasmineOpts` பண்பைப் பயன்படுத்தி உங்கள் Jasmine சூழலைக் கட்டமைக்க, பின்வரும் விருப்பங்களை உங்கள் `wdio.conf.js`-இல் பயன்படுத்தலாம். இந்தக் கட்டமைப்பு விருப்பங்கள் பற்றிய கூடுதல் தகவலுக்கு, [Jasmine ஆவணங்களைப்](https://jasmine.github.io/api/edge/Configuration) பார்க்கவும். இந்த ஃப்ரேம்வொர்க் விருப்பங்களை arguments-ஆக அனுப்பலாம், எ.கா.:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

இது பின்வரும் Jasmine விருப்பங்களை அனுப்பும்:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

பின்வரும் Jasmine விருப்பங்கள் ஆதரிக்கப்படுகின்றன:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Jasmine செயல்பாடுகளுக்கான இயல்புநிலை Timeout இடைவெளி.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

jasmine specs-க்கு முன் சேர்க்க வேண்டிய, spec_dir-உடன் தொடர்புடைய கோப்புப் பாதைகளின் (மற்றும் globs) array.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

சில அடிப்படை செயல்பாடுகளைச் சேர்க்க அல்லது விரிவாக்க விரும்பும்போது `requires` விருப்பம் பயனுள்ளதாக இருக்கும்.

</Option>

#### random {#random}

<Option type="boolean" default="false">

spec இயக்க வரிசையை சீரற்றதாக்க வேண்டுமா என்பது. Jasmine-இன் சொந்த இயல்புநிலை `true`, ஆனால் நீங்கள் இந்த விருப்பத்தை அமைக்காவிட்டால் WebdriverIO specs-ஐ வரிசைப்படி இயக்கும்.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

சீரற்றமைப்பின் அடிப்படையாகப் பயன்படுத்த வேண்டிய seed. Null என்றால், இயக்கத்தின் தொடக்கத்தில் seed சீரற்ற முறையில் தீர்மானிக்கப்படும்.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

எந்த expectations-உம் இயங்காத spec-ஐ தோல்வியடையச் செய்ய வேண்டுமா என்பது. இயல்பாக, எந்த expectations-உம் இயங்காத spec தேர்ச்சி பெற்றதாக அறிவிக்கப்படும். இதை true என அமைத்தால் அத்தகைய spec தோல்வியாக அறிவிக்கப்படும்.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

ஒரு spec-ஐ அதன் முதல் தோல்வியடைந்த expectation-இல் நிறுத்து. தோல்வியடைந்த sync matcher உடனே spec-ஐ நிறுத்தும், await செய்யப்பட்ட async matcher அதன் promise நிறைவடையும்போது நிறுத்தும். மற்ற specs தொடர்ந்து இயங்கும்.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

specs-ஐ வடிகட்டப் பயன்படுத்த வேண்டிய function.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

இந்த string அல்லது regexp-உடன் பொருந்தும் டெஸ்ட்களை மட்டும் இயக்கு. (தனிப்பயன் `specFilter` function அமைக்கப்படாவிட்டால் மட்டுமே பொருந்தும்)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

true எனில், பொருந்தும் டெஸ்ட்களைத் தலைகீழாக்கி, `grep`-இல் பயன்படுத்தப்பட்ட expression-உடன் பொருந்தாத டெஸ்ட்களை மட்டும் இயக்கும். (தனிப்பயன் `specFilter` function அமைக்கப்படாவிட்டால் மட்டுமே பொருந்தும்)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

spec கோப்பை அதன் முதல் தோல்வியடைந்த spec-இல் (`it`) நிறுத்து: கோப்பின் மற்ற specs, பிற `describe` blocks-இல் உள்ளவையும் கூட, இயங்காது. பிற spec கோப்புகள் அவற்றின் சொந்த workers-இல் இயங்கி தொடரும்.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

தோல்விகளின் stack traces-இலிருந்து `node_modules` பேக்கேஜ்களின் வரிகளை அகற்று.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

ஒவ்வொரு expectation-க்கும் `(passed, assertion)` உடன் அழைக்கப்படும், எடுத்துக்காட்டாக ஒரு expectation தோல்வியடையும்போது screenshot எடுக்க. தேர்ச்சி பெற்ற expectation-க்கு இந்த function பிழையை எறிந்தால், அந்த expectation அந்தப் பிழையுடன் தோல்வியடையும்.

</Option>

### Assertions {#assertions}

Jasmine-உடன், குளோபல் `expect` Jasmine-இன் matchers மற்றும் [WebdriverIO matchers](/docs/api/expect-webdriverio) ஆகியவற்றை இணைக்கிறது:

- Jasmine-இன் matchers (`toBe`, `toEqual`, `toHaveBeenCalled`, …) மற்றும் `jasmine.addMatchers` மூலம் நீங்கள் சேர்க்கும் matchers synchronous ஆனவை. அவை `undefined`-ஐத் திருப்பித் தரும், எனவே உங்களுக்கு `await` தேவையில்லை.
- WebdriverIO matchers, Jasmine-இன் async matchers (`toBeResolved`, `toBeRejectedWith`, …) மற்றும் `jasmine.addAsyncMatchers` மூலம் நீங்கள் சேர்க்கும் matchers ஒரு promise-ஐத் திருப்பித் தரும். அவற்றை எப்போதும் `await` செய்யவும்.

இரண்டு வகைகளுக்கும் `expect()`-ஐப் பயன்படுத்தவும்: அது ஒவ்வொரு matcher-ஐயும் உங்களுக்காக Jasmine-இன் `expect` அல்லது `expectAsync`-க்கு அனுப்பும். `await expectAsync($('#logo')).toBeDisplayed()` கூட வேலை செய்யும். TypeScript-க்கு, `types`-இல் உள்ள `@wdio/jasmine-framework`, `expectAsync()`-க்கும் WebdriverIO matchers-ஐ வழங்குகிறது.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, sync
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, async
    await expect(loadData()).toBeResolved()                        // Jasmine async matcher
})
```

`toHaveSize` இரண்டு libraries-இலும் உள்ளது. WebdriverIO matcher, WebdriverIO மதிப்புகளில் இயங்கும்: ஒரு element, ஒரு element array அல்லது `Element[]` (எடுத்துக்காட்டாக `$$().filter()`-இன் முடிவு), ஒரு multi-remote element, ஒரு browser, ஒரு browsing context, ஒரு mock, `some()` wrapper, அல்லது chainable `$()` போன்ற ஒரு promise. Jasmine-இன் matcher மற்ற எல்லா மதிப்புகளிலும் இயங்கும்.

இரண்டு libraries-இன் asymmetric matchers-உம் Jasmine-இலும் WebdriverIO matchers-இலும் வேலை செய்யும்: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … மற்றும் `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. `some()`-ஐப் பயன்படுத்த, அதை import செய்யவும்:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

`expect`-இன் Jest பகுதிகள் Jasmine-உடன் கிடைக்காது: `toStrictEqual` அல்லது `toHaveLength` போன்ற Jest-க்கு மட்டுமேயான matchers, மற்றும் `expect.soft()`. தனிப்பயன் matcher-ஐச் சேர்க்க, spec கோப்பில் அல்லது `before` hook-இல் `expect.extend()`-ஐப் பயன்படுத்தவும் ([தனிப்பயன் Matchers](/docs/custommatchers) பார்க்கவும்), அல்லது sync matcher-க்கு `jasmine.addMatchers` மற்றும் async matcher-க்கு `jasmine.addAsyncMatchers`-ஐப் பயன்படுத்தவும்.

TypeScript-க்கு, `types`-இல் `jasmine`-ஐச் சேர்க்கவும், [TypeScript அமைப்பு](/docs/typescript) பார்க்கவும்.

## Cucumber-ஐப் பயன்படுத்துதல் {#using-cucumber}

முதலில், NPM-இலிருந்து அடாப்டர் பேக்கேஜை நிறுவவும்:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

நீங்கள் Cucumber-ஐப் பயன்படுத்த விரும்பினால், [config கோப்பில்](configurationfile) `framework: 'cucumber'` என்பதைச் சேர்ப்பதன் மூலம் `framework` பண்பை `cucumber` என அமைக்கவும்.

Cucumber-க்கான விருப்பங்களை config கோப்பில் `cucumberOpts` மூலம் கொடுக்கலாம். விருப்பங்களின் முழுப் பட்டியலை [இங்கே](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options) பார்க்கவும். அடாப்டர் Cucumber 13-ஐப் பயன்படுத்துகிறது. `tagExpression` அகற்றப்பட்டுவிட்டது; `tags` மூலம் வடிகட்டவும். [v10 இடம்பெயர்வு வழிகாட்டியைப்](v10-migration#cucumber) பார்க்கவும்.

Cucumber-உடன் விரைவாகத் தொடங்க, எங்கள் [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate) திட்டத்தைப் பாருங்கள். தொடங்குவதற்குத் தேவையான அனைத்து step definitions-உடனும் இது வருகிறது, நீங்கள் உடனே feature கோப்புகளை எழுதத் தொடங்கலாம்.

### Cucumber விருப்பங்கள் {#cucumber-options}

`cucumberOpts` பண்பைப் பயன்படுத்தி உங்கள் Cucumber சூழலைக் கட்டமைக்க, பின்வரும் விருப்பங்களை உங்கள் `wdio.conf.js`-இல் பயன்படுத்தலாம்:

:::tip கட்டளை வரி மூலம் விருப்பங்களைச் சரிசெய்தல்
டெஸ்ட்களை வடிகட்டுவதற்கான தனிப்பயன் `tags` போன்ற `cucumberOpts`-ஐ கட்டளை வரி மூலம் குறிப்பிடலாம். இது `cucumberOpts.{optionName}="value"` வடிவத்தைப் பயன்படுத்துவதன் மூலம் செய்யப்படுகிறது.

எடுத்துக்காட்டாக, `@smoke` என tag செய்யப்பட்ட டெஸ்ட்களை மட்டும் இயக்க விரும்பினால், பின்வரும் கட்டளையைப் பயன்படுத்தலாம்:

```sh
# "@smoke" tag கொண்ட டெஸ்ட்களை மட்டும் இயக்க விரும்பும்போது
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

இந்தக் கட்டளை `cucumberOpts`-இல் உள்ள `tags` விருப்பத்தை `@smoke` என அமைக்கிறது, இந்த tag கொண்ட டெஸ்ட்கள் மட்டுமே இயக்கப்படுவதை உறுதிசெய்கிறது.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

பிழைகளுக்கு முழு backtrace-ஐக் காட்டு.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

ஏதேனும் support கோப்புகளை require செய்வதற்கு முன் modules-ஐ require செய்.

</Option>
எடுத்துக்காட்டு:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // அல்லது
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

முதல் தோல்வியில் இயக்கத்தை நிறுத்து.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

expression-உடன் பொருந்தும் பெயர் கொண்ட scenarios-ஐ மட்டும் இயக்கு (மீண்டும் பயன்படுத்தக்கூடியது).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

features-ஐ இயக்குவதற்கு முன் உங்கள் step definitions கொண்ட கோப்புகளை require செய். உங்கள் step definitions-க்கு ஒரு glob-ஐயும் குறிப்பிடலாம்.

</Option>
எடுத்துக்காட்டு:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

ESM-க்கு, உங்கள் support code இருக்கும் இடத்திற்கான பாதைகள்.

</Option>
எடுத்துக்காட்டு:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

நிலுவையிலுள்ள (pending) step-இல் இயக்கத்தைத் தோல்வியடையச் செய். Cucumber-இல் உள்ளது போலவே இயல்புநிலை `true`. Reporters இன்னும் அந்த step-ஐ pending எனக் காட்டும் (Cucumber அதை எச்சரிக்கையாகக் காட்டும்), மேலும் pending step அல்லது hook கொண்ட scenarios-ஐப் பெயரிட்டு worker ஒரு எச்சரிக்கையைப் பதிவு செய்யும். [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) `true` ஆக இல்லாவிட்டால், வரையறுக்கப்படாத step, `strict` இல்லாமலும் இயக்கத்தைத் தோல்வியடையச் செய்யும்.

</Option>

#### tags {#tags}

<Option type="String" default="">

expression-உடன் பொருந்தும் tags கொண்ட features அல்லது scenarios-ஐ மட்டும் இயக்கு. பொருந்தும் scenario இல்லாத feature கோப்பு skipped என அறிவிக்கப்படும், எந்த browser session-ஐயும் தொடங்காது.
மேலும் விவரங்களுக்கு [Cucumber ஆவணங்களைப்](https://docs.cucumber.io/cucumber/api/#tag-expressions) பார்க்கவும்.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

step definitions-க்கான Timeout (மில்லிவினாடிகளில்).

</Option>

#### retry {#retry}

<Option type="Number" default="0">

தோல்வியடையும் test cases-ஐ மீண்டும் முயற்சிக்கும் எண்ணிக்கையைக் குறிப்பிடவும்.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

tag expression-உடன் பொருந்தும் tags கொண்ட scenarios-ஐ மட்டும் மீண்டும் முயற்சி செய். [`retry`](#retry) தேவை.

</Option>

#### language {#language}

<Option type="String" default="en">

உங்கள் feature கோப்புகளுக்கான இயல்புநிலை மொழி

</Option>

#### order {#order}

<Option type="String" default="defined">

scenarios-ஐ feature கோப்புகளின் வரிசையில் (`'defined'`) அல்லது சீரற்ற வரிசையில் (`'random'`) இயக்கு. `'random:<seed>'` உடன், எடுத்துக்காட்டாக `'random:42'`, சீரற்ற வரிசை ஒவ்வொரு இயக்கத்திலும் ஒரே மாதிரியாக இருக்கும். `'random'` உடன், log அந்த இயக்கத்தின் seed-ஐக் காட்டும் (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

பயன்படுத்த வேண்டிய formatter-இன் பெயர் மற்றும் வெளியீட்டுக் கோப்புப் பாதை.
WebdriverIO முதன்மையாக ஒரு கோப்பில் வெளியீட்டை எழுதும் [Formatters](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md)-ஐ மட்டுமே ஆதரிக்கிறது. Formatters [`parallelMode`](#parallelmode-1) உடன் இயங்காது.

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

formatters-க்கு வழங்கப்பட வேண்டிய விருப்பங்கள்

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

feature அல்லது scenario பெயரில் cucumber tags-ஐச் சேர்

</Option>
***இது @wdio/cucumber-framework-க்கு மட்டுமேயான விருப்பம், cucumber-js தானே இதை அங்கீகரிக்காது என்பதைக் கவனிக்கவும்***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

வரையறுக்கப்படாத step-ஐ, அதன் தலைப்பின் இறுதியில் ` (undefined step)` உடன், pending என அறிவி, அதற்காக இயக்கத்தைத் தோல்வியடையச் செய்யாதே.

</Option>
***இது @wdio/cucumber-framework-க்கு மட்டுமேயான விருப்பம், cucumber-js தானே இதை அங்கீகரிக்காது என்பதைக் கவனிக்கவும்***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

தெளிவற்ற step-ஐ (ஒன்றுக்கு மேற்பட்ட step definition-உடன் பொருந்தும் step), பொருந்தும் step definitions-இன் பட்டியலுடன், தோல்வியடைந்ததாக அறிவி. `false` எனில், அந்த step, பட்டியலை அதன் காரணமாகக் கொண்டு, skipped என அறிவிக்கப்படும். இரண்டு நிலைகளிலும் இயக்கம் தோல்வியடையும். விதிவிலக்கு: `parallelMode` இல்லாமல், `ignoreUndefinedDefinitions: true` மற்றும் `failAmbiguousDefinitions: false` உடன் இயக்கம் தேர்ச்சி பெறும்.

</Option>
***இது @wdio/cucumber-framework-க்கு மட்டுமேயான விருப்பம், cucumber-js தானே இதை அங்கீகரிக்காது என்பதைக் கவனிக்கவும்***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

பயன்படுத்த வேண்டிய Cucumber கட்டமைப்புக் கோப்பின் profiles.

</Option>
Cucumber மதிப்புகளை இந்த வரிசையில் இணைக்கிறது: Cucumber-இன் இயல்புநிலைகள், பின்னர் profiles அல்லது கட்டமைப்புக் கோப்பு ([`file`](#file) இல்லாமல், working folder-இல் உள்ள Cucumber-இன் இயல்புநிலைக் கோப்பு, எடுத்துக்காட்டாக `cucumber.js`), பின்னர் `cucumberOpts`. எனவே `cucumberOpts`-இல் உள்ள மதிப்பு profile-ஐ விட முன்னுரிமை பெறும், profile மதிப்பு Cucumber-இன் இயல்புநிலையை விட முன்னுரிமை பெறும். இரண்டின் `tags` மற்றும் `retryTagFilter`-உம் `and` உடன் இணைக்கப்படும், பட்டியல்கள் (எடுத்துக்காட்டாக `require`, `import`, `name`) ஒன்றாகச் சேர்க்கப்படும். ஒரு profile-இன் `require` அல்லது `import`-இல் உள்ள folder ஏற்றப்படாது (glob-ஐப் பயன்படுத்தவும்). ஒரு profile அல்லது கட்டமைப்புக் கோப்பின் `paths`, `requireModule` மற்றும் `loader` பயன்படுத்தப்படாது: feature கோப்புகள் `specs`-இலிருந்தும், modules `cucumberOpts.requireModule`-இலிருந்தும் வரும், worker ஒரு எச்சரிக்கையைப் பதிவு செய்யும். ஒரு profile-இன் `parallel` மற்றும் `shard`-உம் பயன்படுத்தப்படாது (WebdriverIO workers-ஐ இயக்குகிறது), மேலும் ஒரு profile `publish`-ஐ இயக்காது: அதை `cucumberOpts`-இல் அமைக்கவும்.

#### file {#file}

<Option type="string | false" default="undefined">

ஏற்ற வேண்டிய Cucumber கட்டமைப்புக் கோப்பின் பாதை (absolute, அல்லது working folder-இலிருந்து), அல்லது எதையும் ஏற்றாமல் இருக்க `false`. இது இல்லாமல், Cucumber அதன் இயல்புநிலைக் கட்டமைப்புக் கோப்புகளைத் தேடும்.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

எந்த step-ஐயும் hook-ஐயும் இயக்காதே: Cucumber ஒவ்வொரு step-ஐயும் அதன் step definitions-உடன் மட்டுமே பொருத்தும், எனவே வரையறுக்கப்படாத மற்றும் தெளிவற்ற steps இன்னும் அறிவிக்கப்படும். இயக்கம் தோல்வியடையாது.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

உங்கள் World-க்கான parameters, `this.parameters` ஆக.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

ஒவ்வொரு scenario-வையும் ஒரு டெஸ்டாக அறிவி. அதன் steps மற்றும் hooks அறிவிக்கப்படாது. `BeforeAll` / `AfterAll` இன்னும் feature-இன் hook-ஆக அறிவிக்கப்படும்.

</Option>
***இது @wdio/cucumber-framework-க்கு மட்டுமேயான விருப்பம், cucumber-js தானே இதை அங்கீகரிக்காது என்பதைக் கவனிக்கவும்***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

ஒரு feature கோப்பின் scenarios-ஐ ஒரே நேரத்தில், ஒவ்வொன்றையும் அதன் சொந்த WebDriver BiDi browsing context-இல் இயக்கு. `'contexts'` scenarios-க்கு இடையே cookies மற்றும் storage-ஐப் பகிர்கிறது, `'userContexts'` அவற்றைத் தனிமைப்படுத்துகிறது. `'wdio:experimentalBiDiCommands': true` capability தேவை. [Spec கோப்பில் இணை டெஸ்ட்கள்](./ParallelTests.md) பார்க்கவும்.

</Option>
***இது @wdio/cucumber-framework-க்கு மட்டுமேயான விருப்பம், cucumber-js தானே இதை அங்கீகரிக்காது என்பதைக் கவனிக்கவும்***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

[`parallelMode`](#parallelmode-1) அமைக்கப்படும்போது ஒரே நேரத்தில் இயங்கும் scenarios-இன் எண்ணிக்கை. [Spec கோப்பில் இணை டெஸ்ட்கள்](./ParallelTests.md#options) பார்க்கவும்.

</Option>
***இது @wdio/cucumber-framework-க்கு மட்டுமேயான விருப்பம், cucumber-js தானே இதை அங்கீகரிக்காது என்பதைக் கவனிக்கவும்***<br/>

### Cucumber-இல் டெஸ்ட்களைத் தவிர்த்தல் {#skipping-tests-in-cucumber}

`cucumberOpts`-இல் கிடைக்கும் வழக்கமான cucumber டெஸ்ட் வடிகட்டும் திறன்களைப் பயன்படுத்தி ஒரு டெஸ்டைத் தவிர்க்க விரும்பினால், capabilities-இல் கட்டமைக்கப்பட்ட அனைத்து browsers மற்றும் devices-க்கும் அதைச் செய்வீர்கள் என்பதைக் கவனிக்கவும். தேவையில்லாதபோது session-ஐத் தொடங்காமல், குறிப்பிட்ட capabilities சேர்க்கைகளுக்கு மட்டும் scenarios-ஐத் தவிர்க்க, webdriverio cucumber-க்கான பின்வரும் குறிப்பிட்ட tag தொடரியலை வழங்குகிறது:

`@skip([condition])`

இங்கு condition என்பது capabilities பண்புகள் மற்றும் அவற்றின் மதிப்புகளின் விருப்பச் சேர்க்கை ஆகும், அவை **அனைத்தும்** பொருந்தும்போது tag செய்யப்பட்ட scenario அல்லது feature தவிர்க்கப்படும். நிச்சயமாக, பல்வேறு நிபந்தனைகளின் கீழ் டெஸ்ட்களைத் தவிர்க்க scenarios மற்றும் features-க்கு பல tags-ஐச் சேர்க்கலாம்.

`tags`-ஐ மாற்றாமல் டெஸ்ட்களைத் தவிர்க்க '@skip' annotation-ஐயும் பயன்படுத்தலாம். இந்நிலையில், தவிர்க்கப்பட்ட டெஸ்ட்கள் டெஸ்ட் அறிக்கையில் காட்டப்படும்.

இந்தத் தொடரியலின் சில எடுத்துக்காட்டுகள் இதோ:
- `@skip` அல்லது `@skip()`: tag செய்யப்பட்ட உருப்படியை எப்போதும் தவிர்க்கும்
- `@skip(browserName="chrome")`: chrome browsers-இல் டெஸ்ட் இயக்கப்படாது.
- `@skip(browserName="firefox";platformName="linux")`: linux-இல் firefox இயக்கங்களில் டெஸ்டைத் தவிர்க்கும்.
- `@skip(browserName=["chrome","firefox"])`: tag செய்யப்பட்ட உருப்படிகள் chrome மற்றும் firefox இரண்டு browsers-க்கும் தவிர்க்கப்படும்.
- `@skip(browserName=/i.*explorer/)`: regexp-உடன் பொருந்தும் browsers கொண்ட capabilities தவிர்க்கப்படும் (`iexplorer`, `internet explorer`, `internet-explorer`, ... போன்றவை).

### Step Definition Helper-ஐ Import செய்தல் {#import-step-definition-helper}

`Given`, `When` அல்லது `Then` போன்ற step definition helper அல்லது hooks-ஐப் பயன்படுத்த, அவற்றை `@cucumber/cucumber`-இலிருந்து import செய்ய வேண்டும், எ.கா. இவ்வாறு:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

இப்போது, WebdriverIO-வுடன் தொடர்பில்லாத பிற வகை டெஸ்ட்களுக்கு, ஒரு குறிப்பிட்ட பதிப்பில் நீங்கள் ஏற்கனவே Cucumber-ஐப் பயன்படுத்தினால், உங்கள் e2e டெஸ்ட்களில் இந்த helpers-ஐ WebdriverIO Cucumber பேக்கேஜிலிருந்து import செய்ய வேண்டும், எ.கா.:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

இது WebdriverIO ஃப்ரேம்வொர்க்கிற்குள் சரியான helpers-ஐப் பயன்படுத்துவதை உறுதிசெய்கிறது, மேலும் பிற வகை டெஸ்டிங்கிற்கு தனியான Cucumber பதிப்பைப் பயன்படுத்த அனுமதிக்கிறது.

### அறிக்கையை வெளியிடுதல் {#publishing-report}

உங்கள் டெஸ்ட் இயக்க அறிக்கைகளை `https://reports.cucumber.io/`-இல் வெளியிடும் அம்சத்தை Cucumber வழங்குகிறது, இதை `cucumberOpts`-இல் `publish` flag-ஐ அமைப்பதன் மூலமோ அல்லது `CUCUMBER_PUBLISH_TOKEN` சூழல் மாறியைக் கட்டமைப்பதன் மூலமோ கட்டுப்படுத்தலாம். இருப்பினும், டெஸ்ட் இயக்கத்திற்கு `WebdriverIO`-வைப் பயன்படுத்தும்போது, இந்த அணுகுமுறையில் ஒரு வரம்பு உள்ளது. இது ஒவ்வொரு feature கோப்புக்கும் அறிக்கைகளைத் தனித்தனியாகப் புதுப்பிக்கிறது, இதனால் ஒருங்கிணைந்த அறிக்கையைப் பார்ப்பது கடினமாகிறது.

இந்த வரம்பைச் சமாளிக்க, `@wdio/cucumber-framework`-க்குள் `publishCucumberReport` எனும் promise-அடிப்படையிலான method-ஐ அறிமுகப்படுத்தியுள்ளோம். இந்த method `onComplete` hook-இல் அழைக்கப்பட வேண்டும், அதுவே அதை அழைப்பதற்கான சிறந்த இடம். cucumber message அறிக்கைகள் சேமிக்கப்படும் அறிக்கை directory-ஐ `publishCucumberReport` உள்ளீடாகக் கோருகிறது.

உங்கள் `cucumberOpts`-இல் `format` விருப்பத்தைக் கட்டமைப்பதன் மூலம் `cucumber message` அறிக்கைகளை உருவாக்கலாம். அறிக்கைகள் மேலெழுதப்படுவதைத் தடுக்கவும், ஒவ்வொரு டெஸ்ட் இயக்கமும் துல்லியமாகப் பதிவு செய்யப்படுவதை உறுதிசெய்யவும், `cucumber message` format விருப்பத்தில் ஒரு dynamic கோப்புப் பெயரை வழங்குவது மிகவும் பரிந்துரைக்கப்படுகிறது.

இந்த function-ஐப் பயன்படுத்துவதற்கு முன், பின்வரும் சூழல் மாறிகளை அமைப்பதை உறுதிசெய்யவும்:
- CUCUMBER_PUBLISH_REPORT_URL: Cucumber அறிக்கையை வெளியிட விரும்பும் URL. வழங்கப்படாவிட்டால், இயல்புநிலை URL 'https://messages.cucumber.io/api/reports' பயன்படுத்தப்படும்.
- CUCUMBER_PUBLISH_REPORT_TOKEN: அறிக்கையை வெளியிடத் தேவையான அங்கீகார token. இந்த token அமைக்கப்படாவிட்டால், function அறிக்கையை வெளியிடாமல் வெளியேறும்.

செயல்படுத்துவதற்குத் தேவையான கட்டமைப்புகள் மற்றும் code மாதிரிகளின் எடுத்துக்காட்டு இதோ:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... பிற கட்டமைப்பு விருப்பங்கள்
    cucumberOpts: {
        // ... Cucumber விருப்பங்கள் கட்டமைப்பு
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

`./reports/` என்பது `cucumber message` அறிக்கைகள் சேமிக்கப்படும் directory என்பதைக் கவனிக்கவும்.

## Vitest-ஐப் பயன்படுத்துதல் {#using-vitest}

`@wdio/vitest-framework`, [Vitest](https://vitest.dev/) தொடரியலில் எழுதப்பட்ட specs-ஐ WDIO testrunner வழியாக இயக்குகிறது. Vitest-இன் API, குறிப்பாக [fixtures](pageobjects#page-objects-as-fixtures) மற்றும் `test.concurrent` தேவைப்படும்போது இதைப் பயன்படுத்தவும். இல்லையெனில் Mocha இயல்புநிலைத் தேர்வாகும். [Vitest ஃப்ரேம்வொர்க்](vitest-framework) வழிகாட்டி விருப்பங்கள், globals, hooks, mocking, snapshots, retries மற்றும் வரம்புகளை உள்ளடக்குகிறது.

web அல்லது mobile-க்கான புதிய E2E திட்டத்திற்கு, `npm init wdio@latest . -- --framework vitest`-ஐ இயக்கவும், அல்லது wizard-இல் Vitest-ஐத் தேர்ந்தெடுக்கவும். ஏற்கனவே உள்ள திட்டத்திற்கு, `npx wdio install framework vitest`-ஐ இயக்கவும். இது அடாப்டர் மற்றும் `vitest`-ஐ நிறுவி, `framework: 'vitest'`-ஐ அமைக்கிறது. இது `vitestOpts`-ஐச் சேர்க்காது.

பேக்கேஜ்களை நீங்களே நிறுவ, கீழே உள்ள படிகளைப் பின்பற்றவும்.

NPM-இலிருந்து அடாப்டர் பேக்கேஜ், `@wdio/local-runner` மற்றும் `vitest`-ஐ நிறுவவும்:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

பின்னர் உங்கள் [config கோப்பில்](configurationfile) `framework: 'vitest'`-ஐ அமைக்கவும்:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

`npx wdio run wdio.conf.ts` மூலம் இதை இயக்கவும்.

## Serenity/JS-ஐப் பயன்படுத்துதல் {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) என்பது சிக்கலான மென்பொருள் அமைப்புகளின் acceptance மற்றும் regression டெஸ்டிங்கை வேகமாகவும், அதிக கூட்டுழைப்புடனும், எளிதாக அளவிடக்கூடியதாகவும் மாற்ற வடிவமைக்கப்பட்ட ஒரு ஓப்பன்-சோர்ஸ் ஃப்ரேம்வொர்க் ஆகும்.

WebdriverIO டெஸ்ட் தொகுப்புகளுக்கு, Serenity/JS வழங்குவது:
- [மேம்படுத்தப்பட்ட அறிக்கையிடல்](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - ஆழமான டெஸ்ட் இயக்க அறிக்கைகளையும் உங்கள் திட்டத்தின் living documentation-ஐயும் உருவாக்க,
  எந்தவொரு உள்ளமைந்த WebdriverIO ஃப்ரேம்வொர்க்கிற்கும் நேரடி மாற்றாக Serenity/JS-ஐப் பயன்படுத்தலாம்.
- [Screenplay Pattern APIs](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - உங்கள் டெஸ்ட் code-ஐ திட்டங்கள் மற்றும் குழுக்கள் முழுவதும் கொண்டு செல்லக்கூடியதாகவும் மீண்டும் பயன்படுத்தக்கூடியதாகவும் மாற்ற,
  Serenity/JS, native WebdriverIO APIs-இன் மேல் ஒரு விருப்ப [abstraction layer](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io)-ஐ வழங்குகிறது.
- [ஒருங்கிணைப்பு Libraries](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - Screenplay Pattern-ஐப் பின்பற்றும் டெஸ்ட் தொகுப்புகளுக்கு,
  [API டெஸ்ட்களை](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io) எழுத,
  [local servers-ஐ நிர்வகிக்க](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [assertions செய்ய](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) மற்றும் பலவற்றுக்கு உதவும் விருப்ப ஒருங்கிணைப்பு libraries-ஐயும் Serenity/JS வழங்குகிறது!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Serenity/JS-ஐ நிறுவுதல் {#installing-serenityjs}

[ஏற்கனவே உள்ள WebdriverIO திட்டத்தில்](https://webdriver.io/docs/gettingstarted) Serenity/JS-ஐச் சேர்க்க, NPM-இலிருந்து பின்வரும் Serenity/JS modules-ஐ நிறுவவும்:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Serenity/JS modules பற்றி மேலும் அறிக:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Serenity/JS-ஐக் கட்டமைத்தல் {#configuring-serenityjs}

Serenity/JS-உடன் ஒருங்கிணைப்பை இயக்க, WebdriverIO-வை பின்வருமாறு கட்டமைக்கவும்:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Serenity/JS ஃப்ரேம்வொர்க்கைப் பயன்படுத்த WebdriverIO-க்குச் சொல்லவும்
    framework: '@serenity-js/webdriverio',

    // Serenity/JS கட்டமைப்பு
    serenity: {
        // உங்கள் test runner-க்கு ஏற்ற அடாப்டரைப் பயன்படுத்த Serenity/JS-ஐக் கட்டமைக்கவும்
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Serenity/JS அறிக்கையிடல் சேவைகளைப் பதிவு செய்யவும், அதாவது "stage crew"
        crew: [
            // விருப்பத்தேர்வு, டெஸ்ட் இயக்க முடிவுகளை standard output-இல் அச்சிடு
            '@serenity-js/console-reporter',

            // விருப்பத்தேர்வு, Serenity BDD அறிக்கைகள் மற்றும் living documentation (HTML) உருவாக்கு
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // விருப்பத்தேர்வு, interaction தோல்வியின்போது தானாக screenshots எடு
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // உங்கள் Cucumber runner-ஐக் கட்டமைக்கவும்
    cucumberOpts: {
        // கீழே உள்ள Cucumber கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்
    },

    // ... அல்லது Jasmine runner
    jasmineOpts: {
        // கீழே உள்ள Jasmine கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்
    },

    // ... அல்லது Mocha runner
    mochaOpts: {
        // கீழே உள்ள Mocha கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்
    },

    runner: 'local',

    // பிற WebdriverIO கட்டமைப்புகள்
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Serenity/JS ஃப்ரேம்வொர்க்கைப் பயன்படுத்த WebdriverIO-க்குச் சொல்லவும்
    framework: '@serenity-js/webdriverio',

    // Serenity/JS கட்டமைப்பு
    serenity: {
        // உங்கள் test runner-க்கு ஏற்ற அடாப்டரைப் பயன்படுத்த Serenity/JS-ஐக் கட்டமைக்கவும்
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Serenity/JS அறிக்கையிடல் சேவைகளைப் பதிவு செய்யவும், அதாவது "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // உங்கள் Cucumber runner-ஐக் கட்டமைக்கவும்
    cucumberOpts: {
        // கீழே உள்ள Cucumber கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்
    },

    // ... அல்லது Jasmine runner
    jasmineOpts: {
        // கீழே உள்ள Jasmine கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்
    },

    // ... அல்லது Mocha runner
    mochaOpts: {
        // கீழே உள்ள Mocha கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்
    },

    runner: 'local',

    // பிற WebdriverIO கட்டமைப்புகள்
};
```

</TabItem>
</Tabs>

மேலும் அறிக:
- [Serenity/JS Cucumber கட்டமைப்பு விருப்பங்கள்](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS Jasmine கட்டமைப்பு விருப்பங்கள்](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS Mocha கட்டமைப்பு விருப்பங்கள்](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [WebdriverIO கட்டமைப்புக் கோப்பு](configurationfile)

### Serenity BDD அறிக்கைகள் மற்றும் living documentation-ஐ உருவாக்குதல் {#producing-serenity-bdd-reports-and-living-documentation}

[Serenity BDD அறிக்கைகள் மற்றும் living documentation](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports), [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli) மூலம் உருவாக்கப்படுகின்றன,
இது [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io) module மூலம் பதிவிறக்கம் செய்யப்பட்டு நிர்வகிக்கப்படும் ஒரு Java நிரல் ஆகும்.

Serenity BDD அறிக்கைகளை உருவாக்க, உங்கள் டெஸ்ட் தொகுப்பு கட்டாயம்:
- `serenity-bdd update`-ஐ அழைப்பதன் மூலம் Serenity BDD CLI-ஐப் பதிவிறக்க வேண்டும், இது CLI `jar`-ஐ உள்ளூரில் cache செய்கிறது
- [கட்டமைப்பு வழிமுறைகளின்படி](#configuring-serenityjs) [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)-ஐப் பதிவு செய்வதன் மூலம் இடைநிலை Serenity BDD `.json` அறிக்கைகளை உருவாக்க வேண்டும்
- அறிக்கையை உருவாக்க விரும்பும்போது `serenity-bdd run`-ஐ அழைப்பதன் மூலம் Serenity BDD CLI-ஐ இயக்க வேண்டும்

அனைத்து [Serenity/JS திட்ட வார்ப்புருக்களும்](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) பயன்படுத்தும் pattern
பின்வருவனவற்றைச் சார்ந்துள்ளது:
- Serenity BDD CLI-ஐப் பதிவிறக்க ஒரு [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) NPM script
- டெஸ்ட் தொகுப்பே தோல்வியடைந்தாலும் அறிக்கையிடல் செயல்முறையை இயக்க [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) (அப்போதுதான் உங்களுக்கு டெஸ்ட் அறிக்கைகள் மிகவும் தேவைப்படும்...).
- முந்தைய இயக்கத்திலிருந்து மீதமுள்ள டெஸ்ட் அறிக்கைகளை அகற்ற ஒரு வசதியான வழியாக [`rimraf`](https://www.npmjs.com/package/rimraf)

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

`SerenityBDDReporter` பற்றி மேலும் அறிய, பின்வருவனவற்றைப் பார்க்கவும்:
- [`@serenity-js/serenity-bdd` ஆவணங்களில்](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io) உள்ள நிறுவல் வழிமுறைகள்,
- [`SerenityBDDReporter` API ஆவணங்களில்](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) உள்ள கட்டமைப்பு எடுத்துக்காட்டுகள்,
- [GitHub-இல் உள்ள Serenity/JS எடுத்துக்காட்டுகள்](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Serenity/JS Screenplay Pattern APIs-ஐப் பயன்படுத்துதல் {#using-serenityjs-screenplay-pattern-apis}

[Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) என்பது உயர்தர தானியங்கு acceptance டெஸ்ட்களை எழுதுவதற்கான ஒரு புதுமையான, பயனர்-மையமான அணுகுமுறையாகும். இது abstraction அடுக்குகளைத் திறம்படப் பயன்படுத்த உங்களை வழிநடத்துகிறது,
உங்கள் டெஸ்ட் scenarios உங்கள் domain-இன் வணிகச் சொல்வழக்கைப் பிரதிபலிக்க உதவுகிறது, மேலும் உங்கள் குழுவில் நல்ல டெஸ்டிங் மற்றும் மென்பொருள் பொறியியல் பழக்கங்களை ஊக்குவிக்கிறது.

இயல்பாக, நீங்கள் `@serenity-js/webdriverio`-ஐ உங்கள் WebdriverIO `framework`-ஆகப் பதிவு செய்யும்போது,
Serenity/JS [actors](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io)-இன் இயல்புநிலை [cast](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io)-ஐக் கட்டமைக்கிறது,
இதில் ஒவ்வொரு actor-உம் செய்யக்கூடியவை:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

ஏற்கனவே உள்ள டெஸ்ட் தொகுப்பிலும் கூட, Screenplay Pattern-ஐப் பின்பற்றும் டெஸ்ட் scenarios-ஐ அறிமுகப்படுத்தத் தொடங்க இது போதுமானதாக இருக்கும், எடுத்துக்காட்டாக:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Screenplay Pattern பற்றி மேலும் அறிய, பார்க்கவும்:
- [The Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS உடன் Web டெஸ்டிங்](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)