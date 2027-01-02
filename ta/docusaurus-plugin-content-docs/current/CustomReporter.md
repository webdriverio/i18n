---
id: customreporter
title: தனிப்பயன் ரிப்போர்ட்டர்
description: "@wdio/reporter-ஐ அடிப்படையாகக் கொண்டு WDIO testrunner-க்கான தனிப்பயன் ரிப்போர்ட்டரை உருவாக்கி, runner நிகழ்வுகளைக் கையாண்டு, அதை NPM-இல் வெளியிடுங்கள்."
---

WDIO test runner-க்கு உங்கள் தேவைகளுக்கு ஏற்ற தனிப்பயன் ரிப்போர்ட்டரை நீங்களே எழுதலாம். அது எளிதும் கூட!

`@wdio/reporter` package-இலிருந்து inherit செய்யும் ஒரு node module-ஐ உருவாக்கினால் போதும். அப்போது அது சோதனையிலிருந்து செய்திகளைப் பெறும்.

அடிப்படை அமைப்பு இப்படி இருக்க வேண்டும்:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * இயல்பாக ரிப்போர்ட்டர் output stream-இல் எழுதும்படி செய்யவும்
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

இந்த ரிப்போர்ட்டரைப் பயன்படுத்த, உங்கள் கட்டமைப்பில் உள்ள `reporter` property-க்கு அதை ஒதுக்கினால் போதும்.


உங்கள் `wdio.conf.js` கோப்பு இப்படி இருக்க வேண்டும்:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * import செய்யப்பட்ட reporter class-ஐப் பயன்படுத்தவும்
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * reporter-க்கான absolute path-ஐப் பயன்படுத்தவும்
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

அனைவரும் பயன்படுத்தும்படி ரிப்போர்ட்டரை NPM-இலும் வெளியிடலாம். மற்ற ரிப்போர்ட்டர்களைப் போலவே package-க்கு `wdio-<reportername>-reporter` என்று பெயரிட்டு, `wdio` அல்லது `wdio-reporter` போன்ற keywords-உடன் tag செய்யுங்கள்.

## Event Handler {#event-handler}

சோதனையின் போது தூண்டப்படும் பல நிகழ்வுகளுக்கு event handler-ஐப் பதிவு செய்யலாம். பின்வரும் அனைத்து handler-களும் தற்போதைய நிலை மற்றும் முன்னேற்றம் பற்றிய பயனுள்ள தகவல்களுடன் payload-களைப் பெறும்.

இந்த payload objects-இன் அமைப்பு நிகழ்வைப் பொறுத்தது, மேலும் அது frameworks (Mocha, Jasmine, Cucumber மற்றும் Vitest) அனைத்திலும் ஒரே மாதிரியானது. ஒரு தனிப்பயன் ரிப்போர்ட்டரை நீங்கள் செயல்படுத்தியதும், அது அனைத்து frameworks-க்கும் வேலை செய்ய வேண்டும்.

உங்கள் reporter class-இல் சேர்க்கக்கூடிய அனைத்து methods-உம் பின்வரும் பட்டியலில் உள்ளன:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // சோதனை நிலை, "Reporters மற்றும் இணை சோதனைகள்" பகுதியைப் பார்க்கவும்
    onSuiteRetry() {}
    onUnitStart() {} // சோதனை நிலை, unit API-ஐப் பார்க்கவும்
    onUnitRetry() {} // சோதனை நிலை, unit API-ஐப் பார்க்கவும்
    onUnitEnd() {} // சோதனை நிலை, unit API-ஐப் பார்க்கவும்
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Method பெயர்களே அவற்றின் பொருளைத் தெளிவாக விளக்குகின்றன.

`onTestPass`, `onTestFail`, `onTestSkip` அல்லது `onTestPending`-க்குப் பிறகு, ஒவ்வொரு framework-உம் அதே சோதனைக்கு `onTestEnd`-ஐ அழைக்கிறது: Cucumber-உம் ஒவ்வொரு step-க்கும் (அல்லது `scenarioLevelReporter`-உடன் ஒவ்வொரு scenario-க்கும்) அழைக்கிறது. ஒரு சோதனை மீண்டும் முயற்சிக்கப்படும் போது (retry), அதன் தோல்வியடைந்த முயற்சி `onTestRetry`-உடன் முடிகிறது, அதற்கு `onTestEnd` கிடைக்காது. Step நிலையில் Cucumber-இல், scenario மீண்டும் முயற்சிக்கப்படுகிறது: தோல்வியடையும் step-க்கு `onTestFail`-க்குப் பதிலாக `onTestRetry` கிடைக்கிறது, தோல்வியடைந்த முயற்சியின் ஒவ்வொரு step-உம் வழக்கம்போல் `onTestEnd`-உடன் முடிகிறது, மேலும் `onSuiteRetry` அடுத்த முயற்சியைத் தொடங்கி, தோல்வியடைந்த முயற்சியின் steps-ஐ `this.counts`-இலிருந்து நீக்குகிறது (Mocha retry-யைப் போலவே, `this.counts.hooks` ஒவ்வொரு முயற்சியின் hooks-ஐயும் வைத்திருக்கிறது). `onSuiteRetry` புதிய `suite.retries`-ஐயும், தோல்வியடைந்த முயற்சியின் tests மற்றும் hooks-ஐயும் பார்க்கிறது; அதன் பிறகு base அவற்றை அழிக்கிறது. ஒரு சோதனைக்கான உங்கள் வேலையை result methods-இல் அல்லாமல் `onTestEnd`-இல் முடியுங்கள். Cucumber `BeforeAll` அல்லது `AfterAll` எந்த scenario-க்கும் வெளியே ஒருமுறை இயங்குகிறது: அது தொடங்கும் போது `onHookStart` ஆகவும், முடியும் போது `onHookEnd` ஆகவும் (தோல்வியடைந்தால் `error`-உடன்) feature suite-இன் கீழ் வருகிறது, `hookKind` `beforeAll` / `afterAll` ஆகவும், `hookSuiteUid` feature-இன் uid ஆகவும் அமைக்கப்படுகிறது. வெற்றிபெற்ற ஒன்றும் வருகிறது, எனவே அதன் body-யின் commands மற்றும் logs அதற்கே சொந்தமானவை. WebdriverIO-வின் சொந்த `beforeFeature` / `afterFeature` hooks எந்த hook நிகழ்வையும் அனுப்புவதில்லை.

ஒரு குறிப்பிட்ட நிகழ்வில் எதையாவது அச்சிட, parent `WDIOReporter` class வழங்கும் `this.write(...)` method-ஐப் பயன்படுத்துங்கள். அது (ரிப்போர்ட்டரின் options-ஐப் பொறுத்து) உள்ளடக்கத்தை `stdout`-க்கோ அல்லது ஒரு log கோப்புக்கோ stream செய்கிறது.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

சோதனை இயக்கத்தை எந்த வகையிலும் தாமதப்படுத்த முடியாது என்பதைக் கவனியுங்கள்.

அனைத்து event handler-களும் synchronous routines-ஐ இயக்க வேண்டும் (இல்லையெனில் race conditions ஏற்படும்).

ஒவ்வொரு நிகழ்வுக்கும் நிகழ்வின் பெயரை அச்சிடும் ஒரு தனிப்பயன் ரிப்போர்ட்டர் உதாரணத்தைக் காணக்கூடிய [உதாரணப் பகுதியை](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) கட்டாயம் பாருங்கள்.

சமூகத்திற்குப் பயனுள்ளதாக இருக்கக்கூடிய தனிப்பயன் ரிப்போர்ட்டரை நீங்கள் செயல்படுத்தியிருந்தால், தயங்காமல் ஒரு Pull Request அனுப்புங்கள், அப்போது அந்த ரிப்போர்ட்டரை பொதுமக்களுக்குக் கிடைக்கச் செய்யலாம்!

மேலும், WDIO testrunner-ஐ `Launcher` interface வழியாக இயக்கினால், பின்வருமாறு ஒரு தனிப்பயன் ரிப்போர்ட்டரை function ஆகப் பயன்படுத்த முடியாது:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // இது வேலை செய்யாது, ஏனெனில் CustomReporter serializable அல்ல
    reporters: ['dot', CustomReporter]
})
```

## Reporters மற்றும் இணை சோதனைகள் {#reporters-and-parallel-tests}

[ஒரு spec கோப்பில் இணை சோதனைகள்](./ParallelTests.md) இருக்கும் போது, ஒரு spec கோப்பின் சோதனைகள் ஒன்றோடொன்று மேற்பொருந்துகின்றன: ஒரு சோதனையின் `onTestStart` மற்றொரு சோதனையின் `onTestEnd`-க்கு முன் வரலாம், மேலும் வெவ்வேறு சோதனைகளின் commands கலந்து வரும். `WDIOReporter` இதை உங்களுக்காகக் கையாளுகிறது. இணை முறையில் framework நிகழ்வுகள் இரண்டு கூடுதல் fields-ஐக் கொண்டுள்ளன:

- `suite:start`, `hook:start` மற்றும் `test:start`-இல் `parentUid`: சொந்தமான suite-இன் uid (மேல்நிலை suite-க்கு `null`). ரிப்போர்ட்டர் அந்த suite, hook அல்லது test-ஐ கடைசியாகத் தொடங்கிய suite-இல் அல்லாமல் இந்த suite-இல் சேர்க்கிறது.
- test மற்றும் command நிகழ்வுகளில் `contextId`: சோதனையின் browsing context. அந்த context-இல் இயங்கிய சோதனைக்கு ரிப்போர்ட்டர் command output-ஐச் சேர்க்கிறது. Vitest-இல், ஒரு concurrent சோதனையைக் கொண்ட (`test.concurrent`, `describe.concurrent`) spec கோப்பின் அனைத்து சோதனைகளுக்கும் `contextId` உள்ளது: இது browsing context அல்ல, Vitest சோதனையின் id ஆகும்.

நிகழ்வில் இந்த fields இருக்கும் போது test, hook மற்றும் suite stats அவற்றை வைத்திருக்கின்றன: `onTestEnd(test)`-இல், `test.contextId` என்பது சோதனையின் browsing context, `test.parentUid` என்பது அதன் suite-இன் uid. இணை முறை இல்லாமல், stats-இல் இத்தகைய properties இருக்காது.

எனவே ரிப்போர்ட்டரின் `suites`, `tests` மற்றும் `hooks` trees சரியானவை. உங்கள் ரிப்போர்ட்டர் தனக்கென state-ஐ வைத்திருந்தால், ஒரே ஒரு தற்போதைய சோதனையைக் கண்காணிப்பதற்குப் பதிலாக, test அல்லது suite-இன் `uid`-ஐ key ஆகப் பயன்படுத்துங்கள்.

Console output அல்லது தனிப்பயன் `process.emit` நிகழ்வு போன்ற நிகழ்வு இல்லாமல் வரும் output-க்கு `uid` இல்லை. அதை எழுதிய browsing context-இன் சோதனையைப் பெற `this.getContextTest()`-ஐ அழையுங்கள். இணை முறையில், அது அந்த context-இல் கடைசியாகத் தொடங்கிய சோதனையைத் திருப்பித் தருகிறது, அதன் `test:end`-க்குப் பிறகு அதன் `afterEach` மற்றும் `after` hooks இயங்கும் போதும் கூட; அந்த context-இல் எந்தச் சோதனையும் தொடங்காத போதோ அல்லது அதன் `context:end`-க்குப் பிறகோ `undefined`-ஐத் தருகிறது; இணை முறை இல்லாமல், அது கடைசியாகத் தொடங்கிய சோதனையைத் தருகிறது. இணை சோதனையின் `before()` hooks அதன் `test:start`-க்கு முன் இயங்குவதால், அப்போது எந்தச் சோதனையும் context-ஐச் சொந்தமாகக் கொண்டிருக்காது; `this.getContextId()` மூல context id-ஐத் தருகிறது, அது முழுச் சோதனைக்கும் ஒரே மாதிரியாக இருக்கும்.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

சில frameworks தோல்வியடைந்த hook-இன் பிழையை ஒரு சோதனையின் தோல்வியாக ஒருமுறை கணக்கிடுகின்றன. Vitest இதை `beforeEach` மற்றும் `afterEach`-க்குச் செய்கிறது: hook-இன் பிழையுடன் சோதனை தோல்வியடைகிறது. அத்தகைய hook-க்கு `hook.failedTestUid` (அந்தச் சோதனையின் uid) உள்ளது, மேலும் சோதனையிலும் அந்தப் பிழை உள்ளது (`test.errors`-இல், சோதனையின் body-யும் தோல்வியடைந்திருந்தால் அதன் சொந்தப் பிழைக்கு அருகில்). Hook-ஐத் தோல்வியடைந்ததாகக் காட்டுங்கள், ஆனால் அதை இன்னொரு தோல்வியாகக் கணக்கிடாதீர்கள். Vitest மீண்டும் இயக்கும் (`retry`) முயற்சியின் hooks-க்கும் `hook.retried === true` உள்ளது; அந்த முயற்சியின் பிழை அதன் `test:retry` (`onTestRetry`)-இல் உள்ளது, மேலும் அதன் test stats-இல் `test.retried === true` உள்ளது (அனைத்து frameworks-இலும்). தோல்விகளைக் கணக்கிட, `@wdio/reporter`-இலிருந்து `hookCountsAsFailure(hook)` helper-ஐப் பயன்படுத்தி, `test.retried` உள்ள சோதனைகளைத் தவிர்த்துவிடுங்கள், அப்போது உங்கள் ரிப்போர்ட்டர் WebdriverIO reporters பின்பற்றும் அதே விதியைப் பின்பற்றும்:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // மீண்டும் முயற்சிக்கப்பட்ட முயற்சி கணக்கில் வராது: test:fail-க்குப் பதிலாக அதன் test:retry வருகிறது
    }
}
```

`failedTestUid`, `retried` மற்றும் `hookCountsAsFailure` சோதனை நிலையில் உள்ளன.

இணை சோதனையின் `afterEach` மற்றும் `after` hooks அதன் `test:end`-க்குப் பிறகு இயங்குகின்றன. ஒரு context எப்போது முடிந்தது என்பதை அறிய `onContextEnd(payload)`-ஐப் பயன்படுத்துங்கள். அது சோதனையின் கடைசி hook-க்குப் பிறகு அழைக்கப்படுகிறது (Cucumber-இல்: scenario-வின் கடைசி முயற்சியின் `After` hooks-க்குப் பிறகு), அதன் பிறகு context வேறு எந்த நிகழ்வையும் அனுப்பாது. Payload-இல் `cid`, `specs`, `uid` (context-இன் கடைசிச் சோதனை; step இல்லாத Cucumber scenario-க்கு, அந்த scenario) மற்றும் `contextId` உள்ளன. அந்த context-க்காக உங்கள் ரிப்போர்ட்டர் வைத்திருப்பவற்றை அங்கே மூடுங்கள் அல்லது எழுதுங்கள்.

:::warning சோதனை நிலை

`context:end` மற்றும் `onContextEnd` சோதனை நிலையில் உள்ளன: தற்போதைக்கு Mocha மற்றும் Cucumber `parallelMode`, Vitest concurrent சோதனைகள் மட்டுமே அவற்றை அனுப்புகின்றன, மேலும் பெயரும் payload-உம் மாறலாம்.

:::

### Units {#units}

ஒரு unit என்பது அதன் அனைத்து முயற்சிகளுடன் கூடிய ஒரு சோதனை அல்லது scenario ஆகும். இணை முறையில், ஒரு unit என்பது ஒரு browsing context, அதன் முதல் நிகழ்விலிருந்து `context:end` வரை. வரிசைமுறை ஓட்டத்தில், ஒரு unit என்பது ஒரு சோதனை, அல்லது ஒரு Cucumber scenario (step நிலையில், scenario-வின் suite). இரண்டு முறைகளிலும், ரிப்போர்ட்டரின் ஒவ்வொரு சோதனைக்குமான state-க்குப் பயன்படுத்த வேண்டிய key இந்த unit ஆகும்.

ஒரு `ReporterUnit`-இல் இந்த fields உள்ளன:

| Field | விளக்கம் |
|-------|-------------|
| `contextId` | இணை unit-இன் browsing context. வரிசைமுறை ஓட்டத்தில் `undefined`. |
| `stats` | Scenario (Cucumber step நிலை) அல்லது சோதனை. அது தொடங்குவதற்கு முன் `undefined`, உதாரணமாக Mocha `parallelMode` `before all` hook-இல் (அதன் unit `hook:start`-இல் திறக்கிறது). |
| `test` | Unit-இல் கடைசியாகத் தொடங்கிய test அல்லது step. |
| `attempt` | முதல் முயற்சிக்கு `0`. அடுத்த முயற்சியின் தொடக்கத்தில் மாறுகிறது: அடுத்த `test:start`-இல், அல்லது step நிலையில் Cucumber scenario-க்கு `suite:retry`-இல். |
| `ended` | `onUnitEnd` முதல் `true`. |

ரிப்போர்ட்டர் இந்த methods-ஐ அழைக்கிறது. அவற்றில், `getContextUnit()`, `unitState()` மற்றும் `attemptState()` நிகழ்வின் unit-ஐப் பயன்படுத்துகின்றன:

- `onUnitStart(unit)`: இணை context-இன் முதல் நிகழ்வில் (முடிந்த context-இல் வரும் `test:start`, `test:pending` அல்லது scenario `suite:start` ஒரு புதிய unit-ஐத் தொடங்குகிறது), அல்லது வரிசைமுறைச் சோதனை அல்லது scenario-வில்.
- `onUnitRetry(unit)`: ஒரு முயற்சி தோல்வியடைந்து மீண்டும் இயங்குகிறது (`test:retry`, `suite:retry`). Base அந்த முயற்சியின் stats-ஐ அழிப்பதற்கு முன் இது வருகிறது.
- `onUnitEnd(unit)`: `context:end`-இல். வரிசைமுறை ஓட்டத்தில், சோதனையின் `afterEach` hooks-க்குப் பிறகு (அடுத்த hook, test அல்லது suite நிகழ்வில்), அல்லது scenario-வின் `suite:end`-இல். `test:end` இல்லாத சோதனை, அடுத்த unit தொடங்கும் போதோ அல்லது அதன் suite-இன் முடிவிலோ முடிகிறது. இல்லையெனில் unit `runner:end`-இல் முடிகிறது. `onUnitEnd` ஆனது `onContextEnd`-க்குப் பிறகும் scenario-வின் `onSuiteEnd`-க்குப் பிறகும் வருகிறது, எனவே இந்த methods இன்னும் திறந்த unit-ஐப் பார்க்கின்றன. Unit-ஐ முடிக்கும் வேறு எந்த நிகழ்விலும் (அடுத்த hook, test அல்லது suite, `runner:end`), அது அந்த நிகழ்வின் `on*` method-க்கு முன் வருகிறது.

Unit-ஐக் கண்டறியவும் அதற்கான state-ஐ வைத்திருக்கவும் இந்த methods-ஐப் பயன்படுத்துங்கள்:

- `this.getContextUnit(contextId?)`: அழைப்பவரின் unit. ஒரு `on*` method-இல், இது நிகழ்வின் unit. இல்லையெனில் இது அழைப்பவரின் இணை context-இன் unit, அல்லது வரிசைமுறை unit. `contextId`-உடன், இது அந்த context-இன் கடைசி unit. Units மற்றும் அவற்றின் state ரிப்போர்ட்டரின் வாழ்நாள் முழுவதும், `runner:end`-க்குப் பிறகும் கூட, இருக்கும். Runner நிகழ்வுகள், suite நிகழ்வுகள் (Cucumber scenario தவிர), `hookKind` உள்ள மற்றும் context இல்லாத `beforeAll` / `afterAll` hook, மற்றும் முதல் இணை context-க்குப் பிறகு எந்த context-க்கும் வெளியே உள்ள code ஆகியவற்றுக்கு இது `undefined`-ஐத் தருகிறது.
- `this.unitOf(stats)`: ஒரு suite, hook அல்லது test stats-இன் unit.
- `this.unitState(key, init, target?)`: Unit-க்கான உங்கள் ரிப்போர்ட்டரின் state. `init(unit)` முதல் அழைப்பில் இயங்குகிறது, அதன் பிறகு அதே மதிப்பு திரும்ப வருகிறது. Unit இல்லாத போது `undefined`-ஐத் தருகிறது. `target` என்பது ஒரு context id அல்லது ஒரு unit.
- `this.attemptState(key, init, target?)`: `unitState` போன்றதே, ஆனால் unit-இன் ஒவ்வொரு முயற்சிக்கும் புதியது.

Async `on*` method-இல், நிகழ்வின் unit முதல் `await`-க்கு முன் மட்டுமே தெரியும். அதைச் சேமித்து (`const unit = this.unitOf(test)`), `await`-க்குப் பிறகு `unitState()` / `attemptState()`-க்கு அனுப்புங்கள்:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

இந்த ரிப்போர்ட்டர் ஒவ்வொரு சோதனையின் வரிகளையும் `unitState`-இல் வைத்து, சோதனைகள் ஒரே நேரத்தில் இயங்கும் போதும் `onUnitEnd`-இல் அவற்றை அச்சிடுகிறது:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Tree helpers {#tree-helpers}

ரிப்போர்ட்டர் ஒவ்வொரு stats object-இன் suite-ஐயும் வைத்திருக்கிறது. உங்கள் சொந்தக் கணக்கு வைப்பு இல்லாமல் tree-ஐப் படிக்க இந்த methods-ஐப் பயன்படுத்துங்கள்:

- `this.parentOf(stats)`: Suite, hook அல்லது test stats-ஐக் கொண்டிருக்கும் suite. Root suite-இன் கீழ் உள்ள stats object-க்கு `undefined`.
- `this.pathOf(stats)`: Stats-க்கு மேலே உள்ள suites, வெளிப்புறமானது முதலில், root suite இல்லாமல்.
- `this.depthOf(stats)`: இந்த suites-இன் எண்ணிக்கை.

### Log மற்றும் command-இன் உரிமையாளர் {#owner-of-a-log-and-a-command}

நிகழ்வு இல்லாத log-க்கு, `getContextTest()` எப்போதும் அதன் உரிமையாளரைத் தருவதில்லை. ஒரு hook-இல், அது `undefined` அல்லது கடைசியாகத் தொடங்கிய சோதனையைத் தரலாம். அழைப்பவரின் output-ஐச் சொந்தமாகக் கொண்ட stats-ஐப் பெற `this.getContextOwner()`-ஐ அழையுங்கள்: அதன் இணை context-இன் சோதனை, இல்லையெனில் அந்த context-இன் திறந்த hook (அதன் சோதனைக்கு முன், மேலும் `suite:retry`-க்குப் பிறகு அடுத்த முயற்சி ஒரு step-ஐத் தொடங்கும் வரை), இல்லையெனில் `hookKind` உள்ள மற்றும் context இல்லாத திறந்த `beforeAll` / `afterAll` hook, இல்லையெனில் வரிசைமுறை Cucumber scenario-வில் அதன் முதல் step-க்கு முன் அந்த scenario-வின் திறந்த hook (`hookKind`-உடன்). இணை ஓட்டத்தில் context இல்லாமலும் எந்த இணை சோதனையும் இயங்காமலும் இருந்தால், உரிமையாளர் என்பது கடைசியாகத் தொடங்கிய சோதனை அல்ல, கடைசியாகத் திறந்த unit-இன் கடைசிச் சோதனை ஆகும். மற்ற எல்லா நிலைகளிலும், இது `getContextTest()` போன்றதே. `getContextTest()` மற்றும் `getContextId()`-இன் நடத்தை மாறாது.

### Hooks {#hooks}

Frameworks ஒரு hook-இல் இந்த fields-ஐ அனுப்பலாம். `hookKind`-ஐ அனுப்பாத framework, hook-இன் தலைப்பைப் பயன்படுத்தும் ரிப்போர்ட்டரின் பழைய உரிமையாளர் விதிகளையே வைத்திருக்கிறது. நீங்கள் ஒரு framework-க்கு adapter எழுதினால், புதிய விதிகளைப் பெற `hookKind`-ஐ அனுப்புங்கள்.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` அல்லது `'afterStep'`.
- `hook.hookSuiteUid`: `beforeAll` / `afterAll` hook-ஐ அறிவிக்கும் suite-இன் uid.
- `this.hookOwner(hook)`: ஒரு hook-இன் உரிமையாளர் (`ReporterUnit | SuiteStats | undefined`). இது அதன் unit, அல்லது hook-க்கு unit இல்லாத போது `undefined`. `hookKind` உள்ள மற்றும் context இல்லாத `beforeAll` / `afterAll` hook-க்கு, இது suite (`hookSuiteUid`, இல்லையெனில் `parentOf(hook)`). அந்த hook root suite-இன் hook ஆக இருக்கும் போது (உதாரணமாக root Mocha `before`), இதுவும் `undefined`.
- `isContextlessAllHook(hook)` (`@wdio/reporter`-இன் ஒரு export): `hookKind` உள்ள மற்றும் context இல்லாத `beforeAll` / `afterAll` hook-க்கு `true`. அத்தகைய hook ஒரு unit-க்கு அல்ல, அதன் suite-க்கே சொந்தமானது.
- `this.isFeatureHook(hook)`: Cucumber feature-இன் hook-க்கு (`BeforeAll` / `AfterAll`) `true`: hook-இன் suite ஒரு `feature` ஆகும்.
- `hook.output`: `hookKind` உள்ள மற்றும் context இல்லாத `beforeAll` / `afterAll` hook-இன் commands, அதன் சோதனைக்கு முன் இயங்கும் இணை context-இன் hook-இன் commands, மற்றும் வரிசைமுறை Cucumber scenario-வில் அதன் முதல் step-க்கு முன் உள்ள `hookKind` கொண்ட hook-இன் (ஒரு `Before`) commands. முதல் command-க்குப் பிறகு array உருவாகிறது.
- `suite.isRoot`: ரிப்போர்ட்டரின் root suite-க்கு (`this.currentSuites[0]`) மட்டும் `true`. எந்த suite-இலும் இல்லாத tests மற்றும் hooks இதில் உள்ளன, உதாரணமாக `describe()` இல்லாத Mocha `it()` அல்லது `before()`. இதற்கு `suite:start` கிடைக்காது. இதைக் கண்டறிய `(root)` என்ற தலைப்பை அல்லாமல் இந்த field-ஐப் பயன்படுத்துங்கள்.
- `test.file`: Framework அனுப்பும் போது (Mocha, Jasmine, Cucumber மற்றும் Vitest அனுப்புகின்றன), சோதனையின் spec கோப்பின் path (Cucumber-க்கு feature கோப்பு). Grouped spec கோப்புகளில், எந்த `describe()`-க்கும் வெளியே உள்ள ஒவ்வொரு Mocha சோதனைக்கும் அதன் சொந்த spec கோப்பு உள்ளது. எந்த `describe()`-க்கும் வெளியே உள்ள Jasmine சோதனைக்கு கோப்பு இல்லை.
- `hookStats.state`: Hook தோல்வியடைந்தால் base reporter `'failed'` என அமைக்கிறது, அல்லது framework hook-ஐத் தவிர்த்தால் (Mocha `this.skip()`, Cucumber hook result `SKIPPED`) `'skipped'` என அமைக்கிறது. வெற்றிபெற்ற hook `undefined`-ஆகவே இருக்கும். ஒரு ரிப்போர்ட்டர் தனது சொந்த stats-இல் `'passed'` என அமைக்கலாம் (`AllureReporter` அப்படிச் செய்கிறது). ஒவ்வொரு ரிப்போர்ட்டருக்கும் அதன் சொந்த `HookStats` உள்ளது.

### Browser பெயர் {#browser-name}

`runner.capabilities` என்பவை session-இன் capabilities (multi-remote ஓட்டத்தில், instance பெயர்களிலிருந்து அவற்றின் capabilities-க்கான map). இயங்கிய browser-ஐக் காட்ட, `getBrowserNames(runner.capabilities, runner.isMultiRemote)`-ஐப் பயன்படுத்துங்கள் (`@wdio/reporter`-இன் ஒரு export). இது multi-remote instances-இன் வரிசையில், ஒவ்வொரு session-க்கும் ஒரு பெயரைத் தருகிறது: `getBrowserName(caps)`-இன் முடிவு (browser, இல்லையெனில் Appium app), இல்லையெனில் Appium device பெயர். இவற்றில் எதுவும் இல்லாத session-க்கு entry இல்லை. உங்கள் ரிப்போர்ட்டரில் browser பெயருக்கான option இருந்தால், பயனர் அதை அமைக்கும் போது அந்த option-ஐக் காட்டுங்கள், இல்லையெனில் இந்தப் பெயர்களைக் காட்டுங்கள். Capabilities-ஐ ஒரு கோப்புப் பெயரிலோ package பெயரிலோ வைக்க, `sanitizeCaps(caps)`-ஐப் பயன்படுத்துங்கள்: இது ஒரு capability string-ஐத் தருகிறது. ஒவ்வொரு session-இன் capabilities-ஐயும் அதன் multi-remote instance பெயருடன் பெற, `getSessions(runner.capabilities, runner.isMultiRemote)`-ஐப் பயன்படுத்துங்கள்: இது `{ name?, capabilities }[]`-ஐத் தருகிறது (`name` multi-remote ஓட்டத்தில் மட்டுமே அமைக்கப்படுகிறது), `alwaysMatch`-ஐ unwrap செய்கிறது, மேலும் capabilities இல்லாத multi-remote instance-ஐ அதன் பெயருடனும் வெற்று capabilities-உடனும் வைத்திருக்கிறது. ஒரு mobile session-ஐ அதன் device மற்றும் platform-உடன் காட்ட, `getSessionNames(runner.capabilities, runner.isMultiRemote)`-ஐப் பயன்படுத்துங்கள்: இது பெயருடன் ` on <device> (<platform> <version>)`-ஐச் சேர்க்கிறது, உதாரணமாக `MyApp.app on iPhone 17 (iOS 18.2)`, மேலும் desktop browser-ஐ அப்படியே விட்டுவிடுகிறது.

`runner.specFileAttempt` என்பது `specFileRetries`-உடன் spec கோப்பின் முயற்சி: முதல் முயற்சிக்கு `0`. `process`-இல் listen செய்யும் ரிப்போர்ட்டர் protected `this.onProcess(event, handler)`-ஐப் பயன்படுத்த வேண்டும்: ஒரு process ஒவ்வொரு job-க்கும் ஒரு ரிப்போர்ட்டரை உருவாக்கலாம், உதாரணமாக Vitest-இல், மேலும் ரிப்போர்ட்டரின் runner முடியும் போது listener நீக்கப்படுகிறது. `@wdio/reporter` மேலும் `knownFramework(name)` (runner config-இன் framework), `specFilePath(file)` (`file://` இல்லாமல் spec கோப்பின் path) மற்றும் `relativeSpecFile(file)` (working folder-இலிருந்து அதன் path) ஆகியவற்றையும் export செய்கிறது.

:::warning சோதனை நிலை

Unit API, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` மற்றும் `relativeSpecFile` சோதனை நிலையில் உள்ளன: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` மற்றும் hook-இன் `'skipped'` நிலை. பெயர்களும் முடிவுகளும் மாறலாம்.

:::

## `isSynchronised` ஆகும் வரை காத்திருத்தல் {#wait-until-issynchronised}

தரவை அறிக்கையிட உங்கள் ரிப்போர்ட்டர் async செயல்பாடுகளை இயக்க வேண்டியிருந்தால் (எ.கா. log கோப்புகள் அல்லது பிற assets-ஐ upload செய்தல்), நீங்கள் அனைத்தையும் கணக்கிட்டு முடிக்கும் வரை WebdriverIO runner காத்திருக்கும்படி, உங்கள் தனிப்பயன் ரிப்போர்ட்டரில் `isSynchronised` method-ஐ overwrite செய்யலாம். இதற்கான ஒரு உதாரணத்தை [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts)-இல் காணலாம்:

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * isSynchronised method-ஐ overwrite செய்யவும்
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * log கோப்புகளை sync செய்யவும்
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * மாற்றப்பட்ட logs-ஐ log bucket-இலிருந்து நீக்கவும்
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

இவ்வாறு, அனைத்து log தகவல்களும் upload செய்யப்படும் வரை runner காத்திருக்கும்.

## ரிப்போர்ட்டரை NPM-இல் வெளியிடுதல் {#publish-reporter-on-npm}

WebdriverIO சமூகம் ரிப்போர்ட்டரை எளிதாகப் பயன்படுத்தவும் கண்டறியவும், தயவுசெய்து இந்தப் பரிந்துரைகளைப் பின்பற்றுங்கள்:

* Services இந்தப் பெயரிடல் மரபைப் பயன்படுத்த வேண்டும்: `wdio-*-reporter`
* NPM keywords-ஐப் பயன்படுத்துங்கள்: `wdio-plugin`, `wdio-reporter`
* `main` entry ரிப்போர்ட்டரின் ஒரு instance-ஐ `export` செய்ய வேண்டும்
* உதாரண ரிப்போர்ட்டர்: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

பரிந்துரைக்கப்பட்ட பெயரிடல் முறையைப் பின்பற்றுவதால், services-ஐப் பெயரால் சேர்க்க முடியும்:

```js
// wdio-custom-reporter-ஐச் சேர்க்கவும்
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### வெளியிடப்பட்ட Service-ஐ WDIO CLI மற்றும் Docs-இல் சேர்த்தல் {#add-published-service-to-wdio-cli-and-docs}

மற்றவர்கள் சிறந்த சோதனைகளை இயக்க உதவக்கூடிய ஒவ்வொரு புதிய plugin-ஐயும் நாங்கள் மிகவும் பாராட்டுகிறோம்! அத்தகைய plugin-ஐ நீங்கள் உருவாக்கியிருந்தால், அதை எளிதாகக் கண்டறியும்படி எங்கள் CLI மற்றும் docs-இல் சேர்ப்பதைப் பரிசீலியுங்கள்.

தயவுசெய்து பின்வரும் மாற்றங்களுடன் ஒரு pull request-ஐ உருவாக்குங்கள்:

- CLI module-இல் உள்ள [ஆதரிக்கப்படும் reporters](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) பட்டியலில் உங்கள் service-ஐச் சேர்க்கவும்
- அதிகாரப்பூர்வ Webdriver.io பக்கத்தில் உங்கள் docs-ஐச் சேர்க்க [reporter பட்டியலை](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) மேம்படுத்தவும்