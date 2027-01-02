---
id: runner
title: ரன்னர்
description: "லோக்கல் ரன்னர் மற்றும் பிரவுசர் ரன்னர் ஆகியவற்றுக்கு இடையே தேர்வு செய்யவும், மேலும் presets, Vite config மற்றும் coverage போன்ற பிரவுசர் ரன்னர் விருப்பங்களை உள்ளமைக்கவும்."
---

import CodeBlock from '@theme/CodeBlock';

WebdriverIO-வில் உள்ள ஒரு ரன்னர், testrunner-ஐப் பயன்படுத்தும்போது சோதனைகள் எவ்வாறு மற்றும் எங்கே இயக்கப்படுகின்றன என்பதை ஒருங்கிணைக்கிறது. WebdriverIO தற்போது இரண்டு வகையான ரன்னர்களை ஆதரிக்கிறது: லோக்கல் மற்றும் பிரவுசர் ரன்னர்.

## லோக்கல் ரன்னர் {#local-runner}

[லோக்கல் ரன்னர்](https://www.npmjs.com/package/@wdio/local-runner) உங்கள் ஃப்ரேம்வொர்க்கை (எ.கா. Mocha, Jasmine அல்லது Cucumber) ஒரு worker process-க்குள் தொடங்கி, உங்கள் அனைத்து சோதனைக் கோப்புகளையும் உங்கள் Node.js சூழலுக்குள் இயக்குகிறது. அதிகபட்ச ஒருங்கியக்கத்தை (concurrency) அனுமதிக்கும் வகையில், ஒவ்வொரு சோதனைக் கோப்பும் ஒவ்வொரு capability-க்கும் தனித்தனி worker process-இல் இயக்கப்படுகிறது. ஒவ்வொரு worker process-உம் ஒரே ஒரு பிரவுசர் instance-ஐப் பயன்படுத்துகிறது, எனவே அதிகபட்ச தனிமைப்படுத்தலை அனுமதிக்கும் வகையில் அதன் சொந்த பிரவுசர் session-ஐ இயக்குகிறது.

ஒவ்வொரு சோதனையும் அதன் சொந்த தனிமைப்படுத்தப்பட்ட process-இல் இயக்கப்படுவதால், சோதனைக் கோப்புகளுக்கு இடையே தரவைப் பகிர்வது சாத்தியமில்லை. இதைச் சமாளிக்க இரண்டு வழிகள் உள்ளன:

- அனைத்து workers-களுக்கும் இடையே தரவைப் பகிர [`@wdio/shared-store-service`](https://www.npmjs.com/package/@wdio/shared-store-service)-ஐப் பயன்படுத்தவும்
- spec கோப்புகளைக் குழுவாக்கவும் ([சோதனைத் தொகுப்பை ஒழுங்கமைத்தல்](https://webdriver.io/docs/organizingsuites#grouping-test-specs-to-run-sequentially) பகுதியில் மேலும் படிக்கவும்)

`wdio.conf.js`-இல் வேறு எதுவும் வரையறுக்கப்படவில்லை என்றால், லோக்கல் ரன்னரே WebdriverIO-வின் இயல்புநிலை ரன்னர் ஆகும்.

### நிறுவுதல் {#install}

லோக்கல் ரன்னரைப் பயன்படுத்த, அதை இவ்வாறு நிறுவலாம்:

```sh
npm install --save-dev @wdio/local-runner
```

### அமைத்தல் {#setup}

லோக்கல் ரன்னர் WebdriverIO-வின் இயல்புநிலை ரன்னர் என்பதால், அதை உங்கள் `wdio.conf.js`-க்குள் வரையறுக்க வேண்டிய அவசியமில்லை. நீங்கள் அதை வெளிப்படையாக அமைக்க விரும்பினால், பின்வருமாறு வரையறுக்கலாம்:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'local',
    // ...
}
```

## பிரவுசர் ரன்னர் {#browser-runner}

[லோக்கல் ரன்னருக்கு](https://www.npmjs.com/package/@wdio/local-runner) மாறாக, [பிரவுசர் ரன்னர்](https://www.npmjs.com/package/@wdio/browser-runner) ஃப்ரேம்வொர்க்கை பிரவுசருக்குள் தொடங்கி இயக்குகிறது. இது பல பிற சோதனை ஃப்ரேம்வொர்க்குகளைப் போல JSDOM-இல் இல்லாமல், உண்மையான பிரவுசரில் யூனிட் சோதனைகள் அல்லது காம்போனென்ட் சோதனைகளை இயக்க உங்களை அனுமதிக்கிறது. சோதனைத் தொகுப்பு (test bundle) Chrome 90, Edge 90, Firefox 90 மற்றும் Safari 14.1 அல்லது அதற்குப் புதிய பதிப்புகளில் இயங்குகிறது. [பிரவுசர் ஆதரவு](/docs/component-testing#browser-support) பகுதியைப் பார்க்கவும்.

[JSDOM](https://www.npmjs.com/package/jsdom) சோதனை நோக்கங்களுக்காகப் பரவலாகப் பயன்படுத்தப்பட்டாலும், இறுதியில் அது ஒரு உண்மையான பிரவுசர் அல்ல, மேலும் அதைக் கொண்டு மொபைல் சூழல்களை emulate செய்யவும் முடியாது. இந்த ரன்னர் மூலம், WebdriverIO உங்கள் சோதனைகளை பிரவுசரில் எளிதாக இயக்கவும், பக்கத்தில் render செய்யப்பட்ட elements-உடன் தொடர்புகொள்ள WebDriver கட்டளைகளைப் பயன்படுத்தவும் உதவுகிறது.

JSDOM-க்குள் சோதனைகளை இயக்குவதற்கும் WebdriverIO-வின் பிரவுசர் ரன்னருக்கும் இடையிலான ஒப்பீட்டு மேலோட்டம் இதோ:

| | JSDOM | WebdriverIO பிரவுசர் ரன்னர் |
|-|-------|----------------------------|
|1.| வலைத் தரநிலைகளின், குறிப்பாக WHATWG DOM மற்றும் HTML தரநிலைகளின் மறு-செயலாக்கத்தைப் பயன்படுத்தி உங்கள் சோதனைகளை Node.js-க்குள் இயக்குகிறது | உங்கள் சோதனையை உண்மையான பிரவுசரில் செயல்படுத்துகிறது, மேலும் உங்கள் பயனர்கள் பயன்படுத்தும் சூழலிலேயே குறியீட்டை இயக்குகிறது |
|2.| காம்போனென்ட்களுடனான தொடர்புகளை JavaScript மூலம் மட்டுமே போலியாகச் செய்ய முடியும் | WebDriver protocol மூலம் elements-உடன் தொடர்புகொள்ள [WebdriverIO API](api)-ஐப் பயன்படுத்தலாம் |
|3.| Canvas ஆதரவுக்கு [கூடுதல் dependencies](https://www.npmjs.com/package/canvas) தேவை, மேலும் அதற்கு [வரம்புகள் உள்ளன](https://github.com/Automattic/node-canvas/issues) | உண்மையான [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)-ஐ அணுகலாம் |
|4.| JSDOM-இல் சில [எச்சரிக்கைகள்](https://github.com/jsdom/jsdom#caveats) மற்றும் ஆதரிக்கப்படாத Web APIs உள்ளன | சோதனைகள் உண்மையான பிரவுசரில் இயங்குவதால் அனைத்து Web APIs-உம் ஆதரிக்கப்படுகின்றன |
|5.| பிரவுசர்களுக்கு இடையேயான பிழைகளைக் கண்டறிவது சாத்தியமில்லை | மொபைல் பிரவுசர் உட்பட அனைத்து பிரவுசர்களுக்கும் ஆதரவு |
|6.| element pseudo states-ஐ சோதிக்க __முடியாது__ | `:hover` அல்லது `:active` போன்ற pseudo states-க்கு ஆதரவு |

இந்த ரன்னர் உங்கள் சோதனைக் குறியீட்டைத் தொகுத்து (compile) பிரவுசரில் ஏற்ற [Vite](https://vitejs.dev/)-ஐப் பயன்படுத்துகிறது. இது பின்வரும் காம்போனென்ட் ஃப்ரேம்வொர்க்குகளுக்கான presets-உடன் வருகிறது:

- React
- Preact
- Vue.js
- Svelte
- SolidJS
- Stencil

ஒவ்வொரு சோதனைக் கோப்பும் / சோதனைக் கோப்புக் குழுவும் ஒரே பக்கத்திற்குள் இயங்குகிறது, அதாவது சோதனைகளுக்கு இடையே தனிமைப்படுத்தலை உறுதிசெய்ய ஒவ்வொரு சோதனைக்கும் இடையில் பக்கம் மீண்டும் ஏற்றப்படுகிறது.

### நிறுவுதல் {#install-1}

பிரவுசர் ரன்னரைப் பயன்படுத்த, அதை இவ்வாறு நிறுவலாம்:

```sh
npm install --save-dev @wdio/browser-runner
```

### அமைத்தல் {#setup-1}

பிரவுசர் ரன்னரைப் பயன்படுத்த, உங்கள் `wdio.conf.js` கோப்பிற்குள் ஒரு `runner` property-ஐ வரையறுக்க வேண்டும், எ.கா.:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'browser',
    // ...
}
```

### ரன்னர் விருப்பங்கள் {#runner-options}

பிரவுசர் ரன்னர் பின்வரும் உள்ளமைவுகளை அனுமதிக்கிறது:

#### `preset` {#preset}

மேலே குறிப்பிடப்பட்ட ஃப்ரேம்வொர்க்குகளில் ஒன்றைப் பயன்படுத்தி காம்போனென்ட்களைச் சோதித்தால், எல்லாமே out of the box முறையில் உள்ளமைக்கப்படுவதை உறுதிசெய்யும் ஒரு preset-ஐ நீங்கள் வரையறுக்கலாம். இந்த விருப்பத்தை `viteConfig`-உடன் சேர்த்துப் பயன்படுத்த முடியாது.

__வகை:__ `vue` | `svelte` | `solid` | `react` | `preact` | `stencil`<br />
__எடுத்துக்காட்டு:__

```js title="wdio.conf.js"
export const {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

#### `viteConfig` {#viteconfig}

உங்கள் சொந்த [Vite உள்ளமைவை](https://vitejs.dev/config/) வரையறுக்கவும். நீங்கள் ஒரு தனிப்பயன் object-ஐ அனுப்பலாம், அல்லது மேம்பாட்டிற்காக Vite.js-ஐப் பயன்படுத்தினால் ஏற்கனவே உள்ள `vite.conf.ts` கோப்பை import செய்யலாம். test harness-ஐ அமைக்க WebdriverIO தனிப்பயன் Vite உள்ளமைவுகளைத் தக்கவைத்துக்கொள்கிறது என்பதைக் கவனிக்கவும்.

__வகை:__ `string` அல்லது [`UserConfig`](https://github.com/vitejs/vite/blob/52e64eb43287d241f3fd547c332e16bd9e301e95/packages/vite/src/node/config.ts#L119-L272) அல்லது `(env: ConfigEnv) => UserConfig | Promise<UserConfig>`<br />
__எடுத்துக்காட்டு:__

```js title="wdio.conf.ts"
import viteConfig from '../vite.config.ts'

export const {
    // ...
    runner: ['browser', { viteConfig }],
    // அல்லது வெறுமனே:
    runner: ['browser', { viteConfig: '../vites.config.ts' }],
    // அல்லது உங்கள் vite config-இல் நிறைய plugins இருந்து,
    // மதிப்பு படிக்கப்படும்போது மட்டுமே அவற்றை resolve செய்ய விரும்பினால் ஒரு function-ஐப் பயன்படுத்தவும்
    runner: ['browser', {
        viteConfig: () => ({
            // ...
        })
    }],
    // ...
}
```

#### `headless` {#headless}

`true` என அமைக்கப்பட்டால், சோதனைகளை headless முறையில் இயக்க ரன்னர் capabilities-ஐப் புதுப்பிக்கும். `CI` environment variable `'1'` அல்லது `'true'` என அமைக்கப்பட்டுள்ள CI சூழல்களில் இது இயல்பாகவே இயக்கப்பட்டிருக்கும்.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `false`, `CI` environment variable அமைக்கப்பட்டிருந்தால் `true` என அமைக்கப்படும்

#### `rootDir` {#rootdir}

திட்டத்தின் மூல அடைவு (root directory).

__வகை:__ `string`<br />
__இயல்புநிலை:__ `process.cwd()`

#### `coverage` {#coverage}

WebdriverIO [`istanbul`](https://istanbul.js.org/) மூலம் test coverage அறிக்கையிடலை ஆதரிக்கிறது. மேலும் விவரங்களுக்கு [Coverage விருப்பங்கள்](#coverage-options) பகுதியைப் பார்க்கவும்.

__வகை:__ `object`<br />
__இயல்புநிலை:__ `undefined`

### Coverage விருப்பங்கள் {#coverage-options}

பின்வரும் விருப்பங்கள் coverage அறிக்கையிடலை உள்ளமைக்க அனுமதிக்கின்றன.

#### `enabled` {#enabled}

coverage சேகரிப்பை இயக்குகிறது.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `false`

#### `include` {#include}

coverage-இல் சேர்க்கப்படும் கோப்புகளின் பட்டியல், glob patterns வடிவில்.

__வகை:__ `string[]`<br />
__இயல்புநிலை:__ `[**]`

#### `exclude` {#exclude}

coverage-இலிருந்து விலக்கப்படும் கோப்புகளின் பட்டியல், glob patterns வடிவில்.

__வகை:__ `string[]`<br />
__இயல்புநிலை:__

```
[
  'coverage/**',
  'dist/**',
  'packages/*/test{,s}/**',
  '**/*.d.ts',
  'cypress/**',
  'test{,s}/**',
  'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
  '**/__tests__/**',
  '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
  '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}',
]
```

#### `extension` {#extension}

அறிக்கையில் சேர்க்கப்பட வேண்டிய கோப்பு நீட்டிப்புகளின் (file extensions) பட்டியல்.

__வகை:__ `string | string[]`<br />
__இயல்புநிலை:__ `['.js', '.cjs', '.mjs', '.ts', '.mts', '.cts', '.tsx', '.jsx', '.vue', '.svelte']`

#### `reportsDirectory` {#reportsdirectory}

coverage அறிக்கையை எழுத வேண்டிய அடைவு.

__வகை:__ `string`<br />
__இயல்புநிலை:__ `./coverage`

#### `reporter` {#reporter}

பயன்படுத்த வேண்டிய coverage reporters. அனைத்து reporters-இன் விரிவான பட்டியலுக்கு [istanbul ஆவணங்களைப்](https://istanbul.js.org/docs/advanced/alternative-reporters/) பார்க்கவும்.

__வகை:__ `string[]`<br />
__இயல்புநிலை:__ `['text', 'html', 'clover', 'json-summary']`

#### `perFile` {#perfile}

ஒவ்வொரு கோப்புக்கும் thresholds-ஐச் சரிபார்க்கவும். உண்மையான thresholds-க்கு `lines`, `functions`, `branches` மற்றும் `statements` ஆகியவற்றைப் பார்க்கவும்.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `false`

#### `clean` {#clean}

சோதனைகளை இயக்குவதற்கு முன் coverage முடிவுகளைச் சுத்தம் செய்யவும். `enabled` என்பது `true` ஆக இருக்கும்போது மட்டுமே reports அடைவு சுத்தம் செய்யப்படும், எனவே coverage முடக்கப்பட்டிருக்கும்போது அதில் ஏற்கனவே உள்ள வெளியீடு மாற்றப்படாமல் விடப்படும்.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `true`

#### `lines` {#lines}

lines-க்கான threshold.

__வகை:__ `number`<br />
__இயல்புநிலை:__ `undefined`

#### `functions` {#functions}

functions-க்கான threshold.

__வகை:__ `number`<br />
__இயல்புநிலை:__ `undefined`

#### `branches` {#branches}

branches-க்கான threshold.

__வகை:__ `number`<br />
__இயல்புநிலை:__ `undefined`

#### `statements` {#statements}

statements-க்கான threshold.

__வகை:__ `number`<br />
__இயல்புநிலை:__ `undefined`

### வரம்புகள் {#limitations}

WebdriverIO பிரவுசர் ரன்னரைப் பயன்படுத்தும்போது, `alert` அல்லது `confirm` போன்ற thread-ஐத் தடுக்கும் dialogs-ஐ நேரடியாகப் பயன்படுத்த முடியாது என்பதைக் கவனிக்க வேண்டியது முக்கியம். ஏனெனில் அவை வலைப்பக்கத்தைத் தடுக்கின்றன, அதாவது WebdriverIO பக்கத்துடன் தொடர்ந்து தொடர்புகொள்ள முடியாது, இதனால் செயலாக்கம் நின்றுவிடும் (hang).

இத்தகைய சூழ்நிலைகளில், WebdriverIO இந்த APIs-க்கு இயல்புநிலை திரும்பும் மதிப்புகளுடன் கூடிய இயல்புநிலை mocks-ஐ வழங்குகிறது. பயனர் தவறுதலாக synchronous popup web APIs-ஐப் பயன்படுத்தினாலும் செயலாக்கம் நின்றுவிடாமல் இருப்பதை இது உறுதிசெய்கிறது. இருப்பினும், சிறந்த அனுபவத்திற்காக பயனர் இந்த web APIs-ஐ mock செய்வது இன்னும் பரிந்துரைக்கப்படுகிறது. [Mocking](/docs/component-testing/mocking) பகுதியில் மேலும் படிக்கவும்.

### எடுத்துக்காட்டுகள் {#examples}

[காம்போனென்ட் சோதனை](https://webdriver.io/docs/component-testing) தொடர்பான ஆவணங்களைப் பார்க்கவும், மேலும் இவற்றையும் பல்வேறு பிற ஃப்ரேம்வொர்க்குகளையும் பயன்படுத்தும் எடுத்துக்காட்டுகளுக்கு [எடுத்துக்காட்டு repository](https://github.com/webdriverio/component-testing-examples)-ஐப் பார்க்கவும்.