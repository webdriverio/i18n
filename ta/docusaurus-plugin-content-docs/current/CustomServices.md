---
id: customservices
title: தனிப்பயன் சேவைகள்
description: "testrunner hooks-ஐப் பயன்படுத்தி WDIO testrunner-க்கான தனிப்பயன் launcher அல்லது worker சேவையை எழுதுங்கள், சேவைப் பிழைகளைக் கையாளுங்கள் மற்றும் அதை NPM-இல் வெளியிடுங்கள்."
---

உங்கள் தேவைகளுக்கு ஏற்றவாறு WDIO test runner-க்கான உங்கள் சொந்த தனிப்பயன் சேவையை நீங்கள் எழுதலாம்.

சேவைகள் என்பவை சோதனைகளை எளிமைப்படுத்தவும், உங்கள் test suite-ஐ நிர்வகிக்கவும், முடிவுகளை ஒருங்கிணைக்கவும் மீண்டும் பயன்படுத்தக்கூடிய தர்க்கத்திற்காக உருவாக்கப்பட்ட add-ons ஆகும். `wdio.conf.js`-இல் கிடைக்கும் அதே [hooks](/docs/configurationfile) அனைத்தையும் சேவைகள் அணுக முடியும்.

இரண்டு வகையான சேவைகளை வரையறுக்கலாம்: ஒன்று launcher சேவை, இது `onPrepare`, `onWorkerStart`, `onWorkerEnd` மற்றும் `onComplete` hook-களை மட்டுமே அணுக முடியும்; இவை ஒவ்வொரு test run-க்கும் ஒரு முறை மட்டுமே இயக்கப்படும். மற்றொன்று worker சேவை, இது மற்ற அனைத்து hooks-ஐயும் அணுக முடியும் மற்றும் ஒவ்வொரு worker-க்கும் இயக்கப்படுகிறது. worker சேவைகள் வேறொரு (worker) process-இல் இயங்குவதால், இரண்டு வகை சேவைகளுக்கும் இடையே (global) மாறிகளைப் பகிர முடியாது என்பதைக் கவனத்தில் கொள்ளவும்.

ஒரு launcher சேவையை பின்வருமாறு வரையறுக்கலாம்:

```js
export default class CustomLauncherService {
    // ஒரு hook ஒரு promise-ஐத் திருப்பினால், அந்த promise தீர்க்கப்படும் வரை WebdriverIO காத்திருந்து பின்னர் தொடரும்.
    async onPrepare(config, capabilities) {
        // TODO: அனைத்து workers தொடங்குவதற்கு முன் செய்ய வேண்டியவை
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: workers நிறுத்தப்பட்ட பிறகு செய்ய வேண்டியவை
    }

    // தனிப்பயன் சேவை methods ...
}
```

அதேசமயம் ஒரு worker சேவை இப்படி இருக்க வேண்டும்:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` சேவைக்குரிய அனைத்து options-ஐயும் கொண்டுள்ளது
     * எ.கா. பின்வருமாறு வரையறுக்கப்பட்டால்:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * `serviceOptions` parameter இவ்வாறு இருக்கும்: `{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * இந்த browser object முதன்முறையாக இங்கே அனுப்பப்படுகிறது
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: அனைத்து சோதனைகளும் இயங்குவதற்கு முன் செய்ய வேண்டியவை, எ.கா.:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: அனைத்து சோதனைகளும் இயங்கிய பிறகு செய்ய வேண்டியவை
    }

    beforeTest(test, context) {
        // TODO: ஒவ்வொரு Mocha/Jasmine சோதனையும் இயங்குவதற்கு முன் செய்ய வேண்டியவை
    }

    beforeScenario(test, context) {
        // TODO: ஒவ்வொரு Cucumber scenario-வும் இயங்குவதற்கு முன் செய்ய வேண்டியவை
    }

    // பிற hooks அல்லது தனிப்பயன் சேவை methods ...
}
```

constructor-இல் அனுப்பப்பட்ட parameter மூலம் browser object-ஐச் சேமித்து வைப்பது பரிந்துரைக்கப்படுகிறது. இறுதியாக, இரண்டு வகை workers-ஐயும் பின்வருமாறு expose செய்யவும்:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

நீங்கள் TypeScript பயன்படுத்துகிறீர்கள் மற்றும் hook methods-இன் parameters type safe ஆக இருப்பதை உறுதிசெய்ய விரும்பினால், உங்கள் சேவை class-ஐ பின்வருமாறு வரையறுக்கலாம்:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## நிபந்தனைக்குட்பட்ட Worker சேவைகள் {#conditional-worker-services}

ஒரு test run-க்கோ அல்லது ஒரு குறிப்பிட்ட worker-க்கோ அதன் worker code தேவையா என்பதை ஒரு சேவை தீர்மானிக்க முடியும். இரண்டு விருப்பத்தேர்வு சோதனைகள் உள்ளன:

| சோதனை | எங்கு இயங்குகிறது | Arguments | `false` திருப்புவதன் விளைவு |
| --- | --- | --- | --- |
| பெயரிடப்பட்ட module export `shouldLoad` | Launcher process, சேவை module-ஐ import செய்த பிறகு | Configuration, கட்டமைக்கப்பட்ட அனைத்து capabilities | சேவை module எந்த worker-இலும் import செய்யப்படாது. அதன் launcher சேவை தொடர்ந்து இயங்கும். |
| Static worker சேவை method `shouldRun` | Worker process, சேவையை உருவாக்குவதற்கு முன் | சேவை options, அந்த worker-இன் capabilities, configuration | Worker சேவை உருவாக்கப்படாது, எனவே அதன் hooks எதுவும் அந்த worker-இல் இயங்காது. |

பெயர் அல்லது path மூலம் கட்டமைக்கப்பட்ட சேவை modules-க்கு `shouldLoad(config, capabilities)`-ஐப் பயன்படுத்தவும். இது package முழுவதற்குமான முடிவு: ஒரே சேவை வெவ்வேறு options-உடன் ஒன்றுக்கு மேற்பட்ட முறை தோன்றினால், முடிவு அந்த அனைத்து entries-க்கும் பொருந்தும். எடுத்துக்காட்டாக, remote credentials தேவைப்படும் ஒரு தனிப்பயன் சேவை இவ்வாறு export செய்யலாம்:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

ஒவ்வொரு சேவை entry மற்றும் worker-க்கும் தனித்தனியாக முடிவெடுக்க `static shouldRun(options, capabilities, config)`-ஐப் பயன்படுத்தவும். இது `services`-இல் நேரடியாக அனுப்பப்படும் தனிப்பயன் சேவை classes-உடனும் செயல்படும். எடுத்துக்காட்டாக, இந்தச் சேவை அதன் hooks-ஐ ஒரு கட்டமைக்கப்பட்ட browser-க்கு மட்டுமே கட்டுப்படுத்த முடியும்:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // shouldRun-ஐக் கடந்த workers-இல் மட்டுமே இயங்கும்.
    }
}
```

`services: [['custom', { browserName: 'chrome' }]]` உடன், package-இன் `shouldLoad` சோதனையும் அனுமதித்தால், இந்த worker சேவை Chrome capabilities-க்கு மட்டுமே உருவாக்கப்படும். `shouldRun`-ஐ அழைக்க worker சேவை module-ஐ import செய்ய வேண்டும்; இந்த method-இலிருந்து `false` திருப்புவது அந்த import-ஐத் தடுக்காது அல்லது launcher சேவையைப் பாதிக்காது.

இரண்டு சோதனைகளும் ஒரு boolean அல்லது boolean-இன் promise-ஐத் திருப்பலாம். WebdriverIO ஒவ்வொரு முடிவுக்கும் காத்திருக்கிறது, மேலும் `false` மட்டுமே loading அல்லது construction-ஐ முடக்குகிறது. இந்தச் சோதனைகள் இல்லாத சேவைகள் அவற்றின் தற்போதைய நடத்தையைத் தக்கவைத்துக்கொள்ளும். ஏற்கனவே உருவாக்கப்பட்ட hooks கொண்ட சேவை objects மாற்றமின்றி இருக்கும்.

ஏதேனும் ஒரு சோதனை throw செய்தாலோ reject செய்தாலோ, சேவையை அடையாளம் காட்டும் பிழையுடன் சேவை initialization தோல்வியடையும். இது கீழே விவரிக்கப்பட்டுள்ள சேவை hooks மூலம் throw செய்யப்படும் பிழைகளிலிருந்து வேறுபட்டது.

## சேவைப் பிழை கையாளுதல் {#service-error-handling}

ஒரு சேவை hook-இன் போது throw செய்யப்படும் Error பதிவு செய்யப்படும், runner தொடர்ந்து இயங்கும். உங்கள் சேவையில் உள்ள ஒரு hook, test runner-இன் setup அல்லது teardown-க்கு முக்கியமானதாக இருந்தால், runner-ஐ நிறுத்த `webdriverio` package-இலிருந்து expose செய்யப்படும் `SevereServiceError`-ஐப் பயன்படுத்தலாம்.

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: அனைத்து workers தொடங்குவதற்கு முன் setup-க்கு முக்கியமான ஏதாவது

        throw new SevereServiceError('Something went wrong.')
    }

    // தனிப்பயன் சேவை methods ...
}
```

`beforeTest` மற்றும் `afterTest` hooks-இல், ஒரு `SevereServiceError` runner-ஐ அல்லாமல் தற்போதைய சோதனையைத் தோல்வியடையச் செய்கிறது, runner அடுத்த சோதனையுடன் தொடர்கிறது. இது Node.js-இல் இயங்கும் Mocha மற்றும் Jasmine சோதனைகளுக்குப் பொருந்தும்; [browser runner](./Runner.md#browser-runner) உடன் பிழை பதிவு மட்டுமே செய்யப்படும்.

## Module-இலிருந்து சேவையை Import செய்தல் {#import-service-from-module}

இந்தச் சேவையைப் பயன்படுத்த இப்போது செய்ய வேண்டிய ஒரே விஷயம், அதை `services` property-க்கு ஒதுக்குவதுதான்.

உங்கள் `wdio.conf.js` கோப்பை இவ்வாறு மாற்றவும்:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * import செய்யப்பட்ட சேவை class-ஐப் பயன்படுத்தவும்
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * சேவைக்கான முழுமையான path-ஐப் பயன்படுத்தவும்
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## சேவையை NPM-இல் வெளியிடுதல் {#publish-service-on-npm}

WebdriverIO சமூகம் சேவைகளை எளிதாகப் பயன்படுத்தவும் கண்டறியவும், பின்வரும் பரிந்துரைகளைப் பின்பற்றவும்:

* சேவைகள் இந்தப் பெயரிடல் மரபைப் பயன்படுத்த வேண்டும்: `wdio-*-service`
* NPM keywords-ஐப் பயன்படுத்தவும்: `wdio-plugin`, `wdio-service`
* `main` entry சேவையின் ஒரு instance-ஐ `export` செய்ய வேண்டும்
* எடுத்துக்காட்டு சேவைகள்: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

பரிந்துரைக்கப்பட்ட பெயரிடல் முறையைப் பின்பற்றுவது சேவைகளைப் பெயரால் சேர்க்க அனுமதிக்கிறது:

```js
// wdio-custom-service-ஐச் சேர்க்கவும்
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### வெளியிடப்பட்ட சேவையை WDIO CLI மற்றும் Docs-இல் சேர்த்தல் {#add-published-service-to-wdio-cli-and-docs}

மற்றவர்கள் சிறந்த சோதனைகளை இயக்க உதவக்கூடிய ஒவ்வொரு புதிய plugin-ஐயும் நாங்கள் மிகவும் பாராட்டுகிறோம்! நீங்கள் அத்தகைய plugin-ஐ உருவாக்கியிருந்தால், அதை எளிதாகக் கண்டறிய எங்கள் CLI மற்றும் docs-இல் சேர்ப்பதைக் கருத்தில் கொள்ளவும்.

பின்வரும் மாற்றங்களுடன் ஒரு pull request-ஐ உருவாக்கவும்:

- CLI module-இல் உள்ள [ஆதரிக்கப்படும் சேவைகள்](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) பட்டியலில் உங்கள் சேவையைச் சேர்க்கவும்
- அதிகாரப்பூர்வ Webdriver.io பக்கத்தில் உங்கள் docs-ஐச் சேர்க்க [சேவைப் பட்டியலை](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json) மேம்படுத்தவும்