---
id: parallel-tests
title: ஒரு Spec கோப்பில் இணையான சோதனைகள்
description: "ஒரு spec கோப்பின் Mocha சோதனைகள் அல்லது Cucumber scenario-களை ஒரே நேரத்தில் இயக்குங்கள். ஒவ்வொன்றும் அதன் சொந்த WebDriver BiDi browsing context-இல் mochaOpts.parallelMode அல்லது cucumberOpts.parallelMode மூலம் இயங்கும். இது Playwright-இன் fullyParallel போன்ற ஒரு வகை browser pooling ஆகும்."
---

v10 முதல், WebdriverIO ஒரு spec கோப்பின் சோதனைகளை ஒரே நேரத்தில் இயக்க முடியும். ஒவ்வொரு Mocha `it()` அல்லது Cucumber scenario-வுக்கும் ஒரு worker மற்றும் ஒரு browser session-க்குள் அதன் சொந்த browser சாளரம் (ஒரு WebDriver BiDi [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context)) கிடைக்கும். பல சுயாதீன சோதனைகள் உள்ள spec கோப்புகளுக்கு இதைப் பயன்படுத்துங்கள்: அவை விரைவாக முடிவடையும். மேலும் கூடுதல் worker process-கள் அல்லது browser session-கள் தேவையில்லை, ஏனெனில் ஒவ்வொரு சோதனைக்கும் ஒரு சாளரத்தைத் திறக்கும் செலவு மட்டுமே உள்ளது.

இது ஒரு வகை browser pooling ஆகும்: சோதனைகள் browser-களின் தொகுப்பைப் பகிர்வதில்லை. மாறாக, ஒரே browser-இல் உள்ள சாளரங்களின் தொகுப்பைப் பகிர்கின்றன. நீங்கள் Playwright-இலிருந்து வந்தால், [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file)-க்கு மிக நெருக்கமான இணை `parallelMode: 'userContexts'` ஆகும்: ஒவ்வொரு சோதனைக்கும் அதன் சொந்த தனிமைப்படுத்தப்பட்ட context கிடைக்கும். வேறுபாடு என்னவென்றால், Playwright ஒரு கோப்பின் சோதனைகளை worker process-களுக்கு இடையே பரப்புகிறது, ஒவ்வொன்றுக்கும் அதன் சொந்த browser உண்டு. ஆனால் WebdriverIO அவற்றை ஒரே worker மற்றும் ஒரே browser-இல் ஒரே நேரத்தில் இயக்குகிறது.

இது [`maxInstances`](./OrganizingTestSuites.md)-இலிருந்து வேறுபட்டது. அது முழு spec கோப்புகளை இணையாக இயக்குகிறது, ஒவ்வொரு spec-க்கும் ஒரு worker மற்றும் ஒரு session. இவ்விரண்டையும் இணைத்துப் பயன்படுத்தலாம்: எத்தனை spec கோப்புகள் ஒரே நேரத்தில் இயங்க வேண்டும் என்பதை `maxInstances` அமைக்கிறது. அந்த ஒவ்வொரு கோப்பிற்குள்ளும் எத்தனை சோதனைகள் ஒரே நேரத்தில் இயங்க வேண்டும் என்பதை `maxParallelContexts` அமைக்கிறது.

:::warning சோதனை நிலை
Parallel mode-க்கு சோதனை நிலையில் உள்ள `'wdio:experimentalBiDiCommands'` capability தேவை. இது parallel சோதனைகளில் மட்டுமல்லாமல், எல்லா சோதனைகளிலும் element கட்டளைகள் செயல்படுத்தப்படும் முறையை மாற்றுகிறது. [BiDi element கட்டளைகளின் நடத்தை மாற்றங்கள்](#behavior-changes-of-the-bidi-element-commands) பகுதியைப் பார்க்கவும்.
:::

## Parallel mode-ஐ இயக்குதல் {#enable-parallel-mode}

உங்களுக்குத் தேவையானவை:

- ஒரு WebDriver BiDi session (நீங்கள் `'wdio:enforceWebDriverClassic': true` அமைக்காவிட்டால் இதுவே இயல்புநிலை),
- `'wdio:experimentalBiDiCommands': true` capability,
- `@wdio/mocha-framework` அல்லது `@wdio/cucumber-framework`. Jasmine parallel mode-ஐ ஆதரிக்காது. Vitest உடன், `test.concurrent` மற்றும் [`vitestOpts.parallelMode`](./VitestFramework.md#configuration)-ஐப் பயன்படுத்துங்கள்.

Chrome மற்றும் Edge 137 முதல் 156 வரையிலான பதிப்புகள், ஒவ்வொரு பெரிய BiDi செய்திக்குப் பிறகும் மெதுவாகின்றன. எடுத்துக்காட்டாக, ஒரு screenshot ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Chrome 157 அல்லது Edge 158 மற்றும் அதற்குப் பிந்தைய பதிப்புகளைப் பயன்படுத்துங்கள்.

Session BiDi-ஐப் பயன்படுத்தவில்லை என்றாலோ, capability இல்லை என்றாலோ, WebdriverIO ஒரு எச்சரிக்கையைப் பதிவுசெய்து, சோதனைகளை ஒன்றன்பின் ஒன்றாக இயக்கும். `parallelMode` இல்லாமல் எதுவும் மாறாது.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Spec கோப்பில் எந்த மாற்றமும் தேவையில்லை:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

இரண்டு சோதனைகளும் ஒரே நேரத்தில், ஒவ்வொன்றும் அதன் சொந்த சாளரத்தில் இயங்குகின்றன. `browser.url()`, `$()` மற்றும் `expect()` ஆகியவை தங்களை அழைக்கும் சோதனையின் சாளரத்தில் செயல்படுகின்றன.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

ஒரு feature கோப்பின் ஒவ்வொரு scenario-வும் அதன் சொந்த சாளரத்தில் இயங்குகிறது. பின்வருபவை வரிசைமுறை இயக்கத்தில் செயல்படுவது போலவே செயல்படுகின்றன:

- Profiles (`cucumberOpts.profiles`, `cucumberOpts.file`),
- வரி எண்களுடன் கூடிய specs (`--spec ./features/login.feature:5`),
- `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` மற்றும் `retryTagFilter` விருப்பங்கள்.

Features, scenarios, steps மற்றும் hooks ஆகியவை வரிசைமுறை இயக்கத்தில் உள்ளது போலவே அறிக்கையிடப்படுகின்றன. `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` மற்றும் `scenarioLevelReporter` பயன்படுத்தும்போதும் இது பொருந்தும்.

## விருப்பங்கள் {#options}

| விருப்பம் | மதிப்புகள் | இயல்புநிலை | விளக்கம் |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | அமைக்கப்படவில்லை (வரிசைமுறை) | Parallel mode-ஐ இயக்குகிறது. சோதனைகள் எவ்வளவு பகிர்ந்துகொள்ள வேண்டும் என்பதைத் தேர்ந்தெடுக்கிறது. |
| `maxParallelContexts` | எண் | `os.cpus().length` | எத்தனை சோதனைகள் ஒரே நேரத்தில் இயங்க வேண்டும். |

இரண்டையும் `mochaOpts` அல்லது `cucumberOpts`-இல் அமைக்கவும்.

`maxParallelContexts` slot-களின் எண்ணிக்கையை அமைக்கிறது. ஒவ்வொரு slot-உம்:

- ஒரு நேரத்தில் ஒரு சோதனையை இயக்குகிறது,
- தற்போதைய சோதனை இயங்கும்போதே அடுத்த சோதனைக்கான சாளரத்தைத் திறக்கிறது,
- முந்தைய சாளரத்தைப் பின்னணியில் மூடுகிறது.

எனவே, குறுகிய நேரத்திற்கு 3 × `maxParallelContexts` சாளரங்கள் வரை, session-இன் முதல் சாளரத்துடன் சேர்த்து, திறந்திருக்கலாம். ஏனெனில் ஒவ்வொரு slot-உம் ஒரு இயங்கும் சாளரம், முன்கூட்டியே திறக்கப்பட்ட ஒரு சாளரம் மற்றும் மூடப்படும் ஒரு சாளரத்தை வைத்திருக்க முடியும். Parallel mode தான் திறந்த சாளரங்களை மட்டுமே மூடும்.

## `contexts` மற்றும் `userContexts` இடையே தேர்வு செய்தல் {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| ஒவ்வொரு சோதனைக்கும் சாளரம் | ஆம் | ஆம் |
| Cookies, `localStorage`, service workers | எல்லா சோதனைகளாலும் பகிரப்படுகின்றன | ஒவ்வொரு சோதனைக்கும் தனிமைப்படுத்தப்படுகின்றன ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Login | சோதனைகள் session cookie-ஐ மீண்டும் பயன்படுத்தினால், ஒருமுறை மட்டும் | ஒவ்வொரு சோதனையிலும் |
| Driver ஆதரவு | எந்த BiDi browser-உம் | `browser.createUserContext()` ஆதரவு தேவை, இல்லையெனில் இயக்கம் தோல்வியடையும் |

இயல்பாக `'contexts'`-ஐத் தேர்ந்தெடுங்கள். சோதனைகள் ஒன்றுக்கொன்று cookies அல்லது storage-ஐப் பார்க்கக் கூடாது என்றால் `'userContexts'`-ஐத் தேர்ந்தெடுங்கள். எடுத்துக்காட்டாக, வெவ்வேறு பயனர்களாக login செய்யும் சோதனைகள்.

`'contexts'` போலவே, session WebDriver BiDi இல்லையென்றாலோ, capabilities-இல் `'wdio:experimentalBiDiCommands'` இல்லையென்றாலோ, `'userContexts'` ஒரு எச்சரிக்கையுடன் வரிசைமுறை இயக்கத்திற்குத் திரும்பும். ஆனால் driver `browser.createUserContext`-ஐ ஆதரிக்கவில்லை என்றால், வரிசைமுறை இயக்கத்திற்குத் திரும்பாமல் இயக்கம் தோல்வியடையும்.

ஒரு சோதனை `browser.newWindow(url)` மூலம் திறக்கும் tab அல்லது சாளரம், அந்தச் சோதனையின் சாளரத்திலிருந்து திறக்கிறது. எனவே அதற்கு அந்தச் சோதனையின் cookies மற்றும் storage இருக்கும். சோதனையின் cookie மற்றும் storage தனிமைப்படுத்தலுக்கு வெளியே ஒரு சாளரத்தைத் திறக்க, அதை `browser.browsingContextCreate()` மூலம் உருவாக்குங்கள். பின்னர் அதன் browsing context-ஐ `browser.browsingContexts()`-இலிருந்து பெறுங்கள்:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## ஒவ்வொரு சோதனைக்கும் சொந்தமானவை {#what-each-test-owns}

ஒரு parallel சோதனைக்குள், இந்தக் கட்டளைகள் அந்தச் சோதனையின் சொந்த சாளரத்தில் செயல்படுகின்றன:

- navigation: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- element கட்டளைகள்: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, `waitFor*` கட்டளைகள் மற்றும் பிற
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` ஆகியவை சோதனையின் சாளரத்தின் cookies-ஐப் பயன்படுத்துகின்றன (`'userContexts'` உடன் அதன் user context). இது [BiDi element கட்டளைகளின் நடத்தை மாற்றங்கள்](#behavior-changes-of-the-bidi-element-commands) பகுதியில் விவரிக்கப்பட்டுள்ளது.
- `mock()`: ஒரு parallel சோதனையில் உருவாக்கப்பட்ட mock, அந்தச் சோதனையின் சாளரம் மற்றும் அதன் frames-இன் requests-ஐ மட்டுமே இடைமறித்துப் பதிவுசெய்கிறது. எனவே இரண்டு சோதனைகள் ஒரே URL-ஐ mock செய்யலாம்.
  - `wdio.conf.ts`-இல் உள்ள `beforeSuite` உருவாக்கிய அதே URL-இன் mock-ஐ ஒரு சோதனை மேலெழுதலாம். அப்போது சோதனையின் mock அதன் சாளரத்தில் பதிலளிக்கும், `beforeSuite` mock மற்ற சாளரங்களில் தொடர்ந்து பதிலளிக்கும்.
  - `beforeSuite`-இல் ஒரு இயல்புநிலை mock-ஐ உருவாக்கி, அதைச் சோதனையில் அல்லது spec கோப்பின் `before()` அல்லது `beforeEach()` hook-இல் மேலெழுதுங்கள்.
  - [எந்த mock ஒரு request-க்குப் பதிலளிக்கிறது](/docs/api/mock#which-mock-answers-a-request) பகுதியைப் பார்க்கவும்.
- `mockClearAll()`, `mockRestoreAll()`: சோதனை உருவாக்கிய mocks-ஐ மட்டுமே பாதிக்கின்றன. இதில் அதன் `before()` hook-இலும் அது திறந்த tabs-இலும் உருவாக்கப்பட்டவையும் அடங்கும். `wdio.conf.ts`-இல் உள்ள `beforeSuite` hook-இல், சோதனைச் சாளரங்களுக்கு வெளியே உருவாக்கப்பட்ட mocks அப்படியே இருக்கும்.
- screenshots: `saveScreenshot`, `takeElementScreenshot`

## Parallel mode-இல் பிழை எழுப்பும் கட்டளைகள் {#commands-that-throw-in-parallel-mode}

சில கட்டளைகள் முழு browser அல்லது முழு session மீதும் செயல்படுகின்றன. எனவே அவை ஒரு தனிச் சோதனையின் சாளரத்தை மட்டும் இலக்காகக் கொள்ள முடியாது. ஒரு parallel சோதனைக்குள், வேறொரு சோதனையைப் பாதிப்பதற்குப் பதிலாக அவை பிழை எழுப்புகின்றன:

| கட்டளைகள் | ஏன் | இதற்குப் பதிலாக |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | OS சாளரம் பகிரப்படுகிறது | ஒரு சோதனையின் பக்கத்தின் அளவை அமைக்க `browser.setViewport()`-ஐப் பயன்படுத்துங்கள். Parallel சோதனைகள் ஒரே OS சாளரத்தைப் பகிர்கின்றன |
| `throttleNetwork`, `throttleCPU` | அவை முழு browser-க்கும் பொருந்தும் | அந்தச் சோதனைகளை parallel mode இல்லாமல் இயக்குங்கள் |
| `closeWindow`, `switchToParentFrame` | எல்லா சோதனைகளும் பகிரும், focus-இல் உள்ள சாளரத்தை அவை மாற்றுகின்றன | ஒவ்வொரு சோதனையையும் அதன் சொந்த சாளரத்தில் வைத்திருங்கள் |
| `reloadSession`, `setTimeout` | எல்லா சோதனைகளும் பகிரும் session-ஐ அவை மாற்றுகின்றன | அவற்றை `wdio.conf.ts`-இல் உள்ள `before` hook-இல் அழையுங்கள் |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | Alerts ஒரு browsing context-க்குச் சொந்தமானவை | `browser.url()` திருப்பியளிக்கும் context-இல் அவற்றை அழையுங்கள்: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. `sendAlertText(text)`-க்குப் பதிலாக `page.acceptAlert(text)`-ஐப் பயன்படுத்துங்கள். `dismissAlert()` மற்றும் `getAlertText()` ஆகியவையும் context-இல் செயல்படும் |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi அவற்றைப் படிக்க முடியாது | அந்தச் சோதனைகளை parallel mode இல்லாமல் இயக்குங்கள் |

v10-இல், parallel mode-இல் மட்டுமல்லாமல் எல்லா WebDriver BiDi session-களுக்கும் `switchWindow` நீக்கப்பட்டது. அது ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` என்ற பிழையை எழுப்பும். Context-க்கு மாறுவதற்குப் பதிலாக context object-ஐ வைத்திருங்கள்.

`dialog` event-க்கு ஏதேனும் listener இல்லாவிட்டால், WebdriverIO prompts-ஐத் தானாகவே நிராகரிக்கிறது. எனவே ஒரு சோதனையிலிருந்து prompt-க்குப் பதிலளிப்பதற்கு முன் ஒரு listener-ஐப் பதிவுசெய்யுங்கள் (`browser.on('dialog', () => {})`).

மற்ற எல்லா WebDriver Classic கட்டளைகளும் பிழை எழுப்புகின்றன. `status`, `getTimeouts` மற்றும் `getWindowHandles` மட்டுமே அனுமதிக்கப்படுகின்றன. நீங்கள் Classic கட்டளையை அழைக்காமலேயே, parallel mode-இல் ஒரு WebdriverIO கட்டளை WebDriver Classic-க்குத் திரும்பினால், தயவுசெய்து [அதைப் புகாரளியுங்கள்](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooks மற்றும் timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- ஒரு spec கோப்பில் உள்ள `before()` மற்றும் `after()` ஒவ்வொரு `describe`-க்கும் ஒருமுறை அல்ல, **ஒவ்வொரு சோதனைக்கும் ஒருமுறை** இயங்குகின்றன. ஏனெனில் ஒவ்வொரு சோதனைக்கும் அதன் சொந்த சாளரம் உள்ளது.
  - ஒவ்வொரு சோதனையும் `before`, `beforeEach`, சோதனை, `afterEach` மற்றும் `after` ஆகியவற்றைத் தனது சாளரத்தில் இயக்குகிறது.
  - ஒரு spec கோப்பிற்கு ஒருமுறை மட்டும் இயங்க வேண்டிய அமைப்பை `wdio.conf.ts`-இல் உள்ள `beforeSuite` / `afterSuite` hooks-இல் வையுங்கள். இவை எந்தச் சோதனைச் சாளரத்திற்கும் வெளியே ஒருமுறை மட்டும் இயங்குகின்றன.
- ஒவ்வொரு சோதனையும் அதன் சொந்த hooks-ஐ இயக்குவதால், தோல்வியடையும் hook அதன் சொந்தச் சோதனையை மட்டுமே பாதிக்கிறது.
  - தோல்வியடைந்த `before()` அல்லது `after()`, `describe`-க்கு ஒருமுறை அல்லாமல் ஒவ்வொரு சோதனைக்கும் ஒருமுறை அறிக்கையிடப்படுகிறது. ஏனெனில் parallel mode அதை ஒவ்வொரு சோதனைக்கும் ஒருமுறை இயக்குகிறது.
  - தோல்வியடைந்த `beforeEach()` அல்லது `afterEach()`, `describe`-இன் மற்ற சோதனைகளை நிறுத்தாது. வரிசைமுறை இயக்கத்தில், Mocha அவற்றைத் தவிர்க்கிறது.
  - `failHookAffectedTests` (இயல்புநிலை) உடன், தோல்வியடைந்த `before()` அல்லது `beforeEach()` தவிர்க்கும் சோதனை, வரிசைமுறை இயக்கத்தில் உள்ள அதே உரையுடன் தோல்வியடைகிறது. Hook தலைப்பு மட்டுமே வேறுபடலாம்: தோல்வியடைந்த `beforeEach()` அதன் சொந்த சாளரத்தின் சோதனையைப் பெயரிடுகிறது (`"before each" hook for "t2"`). ஆனால் வரிசைமுறை இயக்கம் அவை அனைத்திற்கும் முதல் சோதனையைப் பெயரிடுகிறது.
- `mochaOpts.timeout` மட்டுமே பொருந்தும்.
  - ஒரு சோதனை அல்லது hook-இல் உள்ள `this.timeout()` பிழை எழுப்புகிறது.
  - `it(...).timeout()` அல்லது ஒரு `describe` timeout ஒரு எச்சரிக்கையுடன் புறக்கணிக்கப்படுகிறது.
  - [Mocha timeouts மற்றும் WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks) பகுதியைப் பார்க்கவும்.
- `mochaOpts.bail` மற்றும் Mocha retries ஆதரிக்கப்படவில்லை, அவை இயக்கத்தைத் தோல்வியடையச் செய்கின்றன: `mochaOpts.retries`, ஒரு `describe`-இல் உள்ள `this.retries(n)` மற்றும் `it(...).retries(n)`. ஒரு சோதனை அல்லது hook-இல் உள்ள `this.retries()` பிழை எழுப்புகிறது. [WebdriverIO retries](./Retry.md) (`it(title, fn, retries)`) parallel mode-இல் செயல்படுகின்றன.
- `.only()`, `this.skip()`, `grep`, `fgrep` மற்றும் `invert` வரிசைமுறை இயக்கத்தில் உள்ளது போலவே செயல்படுகின்றன.
- எந்தச் சோதனையும் await செய்யாத பிழை (எடுத்துக்காட்டாக, பிழை எழுப்பும் ஒரு timer), அது வரும் சாளரத்தின் சோதனை அல்லது hook-ஐத் தோல்வியடையச் செய்கிறது. மற்ற சோதனைகள் தொடர்கின்றன.
  - வரிசைமுறை இயக்கத்தில் உள்ளது போலவே, கையாளப்படாத rejection ஒரு சோதனையைத் தோல்வியடையச் செய்யாது. `mochaOpts.allowUncaught` உடன், அந்தப் பிழை worker-ஐ முடிக்கிறது.
  - மற்ற சோதனைகள் இன்னும் இயங்கும்போது, அதன் சோதனை முடிந்த பிறகு வரும் பிழை இயக்கத்தைத் தோல்வியடையச் செய்து பதிவுசெய்யப்படுகிறது. ஆனால் எந்தச் சோதனையும் அதைக் காட்டாது (வரிசைமுறை இயக்கம் அந்த நேரத்தில் இயங்கும் சோதனையில் அதைக் காட்டும்).
  - கடைசிச் சாளரம் மூடப்பட்ட பிறகு, அத்தகைய பிழை வரிசைமுறை இயக்கத்தில் உள்ளது போலவே worker-ஐ முடிக்கிறது.
  - உங்கள் code ஒரு சோதனைக்கு வெளியே உருவாக்கிய event emitter-இலிருந்து வரும் பிழைக்கும் இதுவே பொருந்தும். Node.js 22-இல் `queueMicrotask()`-இலிருந்து வரும் பிழைக்கும் பொருந்தும், ஏனெனில் அங்கு சோதனையின் சாளரம் தெரியாது.
- `mochaOpts.dryRun`, `forbidPending` மற்றும் `checkLeaks` இன்னும் parallel mode-இல் பொருந்தவில்லை: சோதனைகள் இயங்குகின்றன, நிலுவையில் உள்ள சோதனை தோல்வியடையாது, global leak அறிக்கையிடப்படாது.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` மற்றும் `wdio.conf.ts`-இல் உள்ள `beforeFeature` / `afterFeature` hooks, ஒவ்வொரு feature-க்கும் ஒருமுறை அல்லாமல் ஒவ்வொரு worker-க்கும் ஒருமுறை இயங்குகின்றன.
  - ஒரு `BeforeAll` / `AfterAll` தொடங்கும்போதும் முடியும்போதும் ஒருமுறை அறிக்கையிடப்படுகிறது: வரிசைமுறை இயக்கத்தில் உள்ளது போலவே, `BeforeAll` முதல் feature-இன் hook ஆகவும், `AfterAll` கடைசி feature-இன் hook ஆகவும் அறிக்கையிடப்படுகின்றன.
  - `beforeFeature` / `afterFeature` முதல் feature கோப்பின் uri மற்றும் feature-ஐ மட்டுமே பெறுகின்றன. ஒரு worker பல feature கோப்புகளை இயக்கும்போது, எடுத்துக்காட்டாக குழுவாக்கப்பட்ட specs, இது முக்கியமானது.
  - அவை எந்த scenario-வின் சாளரத்திற்கும் வெளியே இயங்குகின்றன. எனவே சாளரம் தேவைப்படும் கட்டளைகளை அவை பயன்படுத்தக் கூடாது.
- `Before` / `After`, `BeforeStep` / `AfterStep` மற்றும் `wdio.conf.ts`-இல் உள்ள scenario மற்றும் step hooks ஒவ்வொரு scenario-வுக்கும், அந்த scenario-வின் சாளரத்தில் இயங்குகின்றன.
- Cucumber-இல் உள்ளது போலவே, `cucumberOpts.strict` இயல்பாக `true` ஆகும்: நிலுவையில் உள்ள step இயக்கத்தைத் தோல்வியடையச் செய்கிறது. அதைத் தேர்ச்சி பெற அனுமதிக்க `strict: false`-ஐ அமைக்கவும்.
- `failFast` உடன், மற்ற சாளரங்களில் ஏற்கனவே இயங்கும் scenarios முதல் தோல்விக்குப் பிறகு முடிவடைகின்றன. தொடங்காத scenarios, வரிசைமுறை இயக்கத்தில் உள்ளது போலவே, தவிர்க்கப்பட்டவையாக அறிக்கையிடப்படுகின்றன.
- `ignoreUndefinedDefinitions: true` உடன், தெளிவற்ற step (`failAmbiguousDefinitions: false` உடன்) இயக்கத்தைத் தோல்வியடையச் செய்கிறது. அதே நிலையில் வரிசைமுறை இயக்கம் தேர்ச்சி பெறும்.
- Cucumber formatters (`format`, `formatOptions`, `publish`) இயங்குவதில்லை. எனவே அவை எந்தக் கோப்பையும் எழுதுவதில்லை.
- எந்த step-உம் await செய்யாத பிழை (எடுத்துக்காட்டாக, பிழை எழுப்பும் ஒரு timer அல்லது கையாளப்படாத rejection), வரிசைமுறை இயக்கத்தில் உள்ளது போலவே, அது வரும் சாளரத்தின் step அல்லது hook-ஐத் தோல்வியடையச் செய்கிறது. மற்ற scenarios தொடர்கின்றன.
  - மற்ற scenarios இன்னும் இயங்கும்போது, அதன் scenario முடிந்த பிறகு வரும் பிழை இயக்கத்தைத் தோல்வியடையச் செய்து பதிவுசெய்யப்படுகிறது. ஆனால் எந்த step-உம் அதைக் காட்டாது (வரிசைமுறை இயக்கம் அந்த நேரத்தில் இயங்கும் step-இல் அதைக் காட்டும்).
  - உங்கள் code ஒரு scenario-வுக்கு வெளியே உருவாக்கிய event emitter-இலிருந்து வரும் பிழைக்கும் இதுவே பொருந்தும். Node.js 22-இல் `queueMicrotask()`-இலிருந்து வரும் பிழைக்கும் பொருந்தும், ஏனெனில் அங்கு scenario-வின் சாளரம் தெரியாது.
  - `BeforeAll` / `AfterAll`-இல் உள்ள பிழை, வரிசைமுறை இயக்கத்தில் உள்ளது போலவே, அந்த hook-ஐத் தோல்வியடையச் செய்கிறது.

### இரண்டு frameworks-க்கும் {#both-frameworks}

ஒரு சோதனை முடிந்தவுடனேயே அதன் சாளரம் மூடப்படுகிறது. சோதனை முடிந்த பிறகும் தொடர்ந்து இயங்கும் timers அல்லது promises-ஐத் தொடங்காதீர்கள்.

## BiDi element கட்டளைகளின் நடத்தை மாற்றங்கள் {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true`, session-இன் ஒவ்வொரு சோதனையிலும் (வரிசைமுறை அல்லது parallel), பல element கட்டளைகளின் செயல்படுத்தலை மாற்றுகிறது:

- `addValue` மற்றும் `clearValue` நம்பகமான key events-ஐ அல்லாமல், செயற்கை DOM events-ஐ அனுப்புகின்றன.
- `getAttribute`, property மற்றும் attribute மதிப்புகளுக்கான WebDriver விதிகளைப் பின்பற்றுகிறது.
- `click`, Actions API மூலம் அனுப்பப்படுகிறது.
- `about:blank` போன்ற host இல்லாத பக்கத்தில், `domain` இல்லாத cookie-க்கு `setCookies` பிழை எழுப்புகிறது.
- `getCookies`, `setCookies` மற்றும் `deleteCookies`, Puppeteer செய்வது போலவே, சாளரத்தின் cookie jar-ஐப் (அதன் user context-இன் WebDriver BiDi storage partition) பயன்படுத்துகின்றன.
  - `getCookies` மற்றும் `deleteCookies`, எந்தப் பக்கம் திறந்திருந்தாலும், domain மற்றும் path மூலம் பக்கம் பார்க்கும் cookies-ஐ வைத்திருக்கின்றன. Filter-இல் ஒரு `domain` இருந்தால், அந்த domain-இன் cookies-ஐ வைத்திருக்கின்றன.
  - Secure cookies மற்றும் partitioned (CHIPS) cookies முடிவில் இருக்கும். வேறொரு top-level site-இன் கீழ் partition செய்யப்பட்ட, பக்க host-இன் cookie-உம் இதில் அடங்கும்.
  - `setCookies`, `domain`-ஐக் கொடுக்கப்பட்டபடியே அனுப்புகிறது: `example.com` ஒரு host-only cookie ஆகும், `.example.com` subdomains-க்கும் செல்லும்.
  - `getCookies(filter, sourceOrigin)` அந்த origin-இன் WebDriver BiDi storage partition-ஐப் படிக்கிறது. `getCookies(filter, null)` சாளரத்தின் எல்லா cookies-ஐயும் படிக்கிறது.
  - முடிவில் `sameSite` சிறிய எழுத்துகளில் இருக்கும்.
  - BiDi பிழைகள் WebDriver Classic மூலம் மீண்டும் முயற்சிக்கப்படுவதில்லை.

Classic நடத்தையைச் சார்ந்திருக்கும் சோதனைகளைக் கண்டறிய, உங்கள் suite-ஐ capability உடன் மற்றும் `parallelMode` இல்லாமல் ஒருமுறை இயக்குங்கள்.

## Reporters {#reporters}

[`@wdio/reporter`](./CustomReporter.md)-ஐ நீட்டிக்கும் reporters, parallel சோதனைகளைச் சரியான suite-இன் கீழ் அறிக்கையிடுகின்றன. ஒரு கட்டளையை, அதை அனுப்பிய browsing context-இன் சோதனையுடன் இணைக்கின்றன.

`@wdio/allure-reporter`, Mocha மற்றும் Cucumber உடன் parallel mode-ஐ ஆதரிக்கிறது.

- Mocha உடன், ஒரு சோதனையும் அதன் `afterEach()` மற்றும் `after()` hooks-உம் முடிவடையும்போது, அது அந்தச் சோதனையின் முடிவை எழுதுகிறது. Parallel mode-இல் `before()` மற்றும் `after()` hooks ஒவ்வொரு சோதனைக்கும் ஒருமுறை இயங்குகின்றன. எனவே அறிக்கை அவற்றின் fixtures-ஐ ஒவ்வொரு சோதனைக்கும் ஒருமுறை காட்டுகிறது.
- Cucumber உடன், ஒவ்வொரு scenario-வும் அதன் சொந்த முடிவு, steps மற்றும் attachments-ஐ வைத்திருக்கிறது.

`@wdio/spec-reporter` parallel mode-ஐ ஆதரிக்கிறது: சோதனைகள் ஒரே நேரத்தில் இயங்கும்போதும், ஒவ்வொரு Mocha `describe` block-உம் ஒவ்வொரு Cucumber scenario-வும் அதன் சொந்த parent-இன் கீழ் காட்டப்படுகின்றன.

`@wdio/cucumberjs-json-reporter` parallel mode-ஐ ஆதரிக்கிறது: ஒவ்வொரு scenario-வும் அதன் சொந்த steps, hooks, step வரிகள் மற்றும் attachments-ஐ வைத்திருக்கிறது.

- WebdriverIO `after` hook போன்ற, scenario-வுக்கு வெளியே இயங்கும் code-இலிருந்து வரும் attachment, கடைசியாகத் தொடங்கிய scenario-வுக்குச் செல்கிறது.
- தோல்வியடைந்த `BeforeAll` அல்லது `AfterAll` hook JSON-இல் இருக்காது, ஏனெனில் அதை இணைக்க scenario எதுவும் இல்லை.

`@wdio/html-reporter`, Mocha மற்றும் Cucumber உடன் parallel mode-ஐ ஆதரிக்கிறது. ஒவ்வொரு log, screenshot மற்றும் video-வையும், அவற்றை அனுப்பிய சோதனையின் கீழ் காட்டுகிறது. அவை ஒரு hook-இலிருந்தோ, சோதனை முடிந்த பிறகோ வந்தாலும் இது பொருந்தும்.

- ஒரு சோதனைக்கு வெளியே இயங்கும் code-இலிருந்து வரும் event, கடைசியாகத் தொடங்கிய சோதனைக்குச் செல்கிறது, reporter ஒரு எச்சரிக்கையைப் பதிவுசெய்கிறது. எடுத்துக்காட்டாக, `AfterAll` hook அல்லது `browser.on()` callback (ஒரு listener முழு session-க்குமானது, எல்லாச் சோதனைச் சாளரங்களின் events-ஐயும் பெறுகிறது).
- முதல் சோதனைக்கு முன் வரும் event (எடுத்துக்காட்டாக, configuration-இன் `before` hook), தொடங்கும் முதல் சோதனைக்குச் செல்கிறது.

`@wdio/video-reporter` ஒவ்வொரு parallel சோதனையையும் அதன் சொந்த video-வில் பதிவுசெய்து, Allure-இல் அந்தச் சோதனையுடன் இணைக்கிறது.

ஒரு custom reporter, அடுத்த சோதனை தொடங்கும் முன் ஒரு சோதனை முடிவடையும் என்று கருதக் கூடாது. [Reporters மற்றும் parallel சோதனைகள்](./CustomReporter.md#reporters-and-parallel-tests) பகுதியைப் பார்க்கவும்.

## Cloud vendors {#cloud-vendors}

Cloud vendors ஒவ்வொரு browser session-க்கும் ஒரு video, ஒரு தொகுப்பு logs மற்றும் ஒரு சோதனை நிலையைப் பதிவுசெய்கின்றனர். Parallel mode-இல், பல சோதனைகள் அந்த session-ஐப் பகிர்கின்றன. எனவே vendor dashboard-ஆல் video, logs அல்லது தேர்ச்சி/தோல்வி நிலையைச் சோதனை வாரியாகப் பிரிக்க முடியாது. `userContexts`-க்கு vendor-இன் grid `browser.createUserContext`-ஐ (Mocha உடன் `browser.removeUserContext`-ஐயும்) ஆதரிக்க வேண்டும். Parallel mode இன்னும் எந்த cloud vendor-இலும் சோதிக்கப்படவில்லை.

Cloud vendor-இல் இயக்கும்போது parallel mode-ஐ அணைத்து வைக்கவும், spec கோப்புகளை இணையாக இயக்க [`maxInstances`](./OrganizingTestSuites.md)-ஐப் பயன்படுத்தவும் பரிந்துரைக்கிறோம். அதை அணைக்க, framework விருப்பங்களிலிருந்து `parallelMode`-ஐ நீக்குங்கள். நீங்கள் `'wdio:experimentalBiDiCommands'`-ஐ மட்டும் நீக்கினால், சோதனைகள் ஒன்றன்பின் ஒன்றாக இயங்கும், ஒவ்வொரு இயக்கமும் ஒரு எச்சரிக்கையைப் பதிவுசெய்யும்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Capability-இல் `'wdio:experimentalBiDiCommands': true`-ஐச் சேர்க்கவும். அது இல்லாமல், சோதனைகள் ஒன்றன்பின் ஒன்றாக இயங்கும். Cucumber உடன், செய்தி `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities` என்று இருக்கும்.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Session WebDriver Classic-ஐப் பயன்படுத்துகிறது. Capability-இலிருந்து `'wdio:enforceWebDriverClassic': true`-ஐ நீக்குங்கள், அல்லது WebDriver BiDi ஆதரவு உள்ள browser மற்றும் driver-ஐப் பயன்படுத்துங்கள். Cucumber உடன், செய்தி `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.` என்று இருக்கும்.

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Driver-ஆல் user contexts-ஐ உருவாக்க முடியாது. `parallelMode: 'contexts'`-ஐப் பயன்படுத்துங்கள் அல்லது browser மற்றும் driver-ஐப் புதுப்பியுங்கள். Cucumber உடன், செய்தி `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).` என்று இருக்கும்.

### `... is not supported inside parallel mode tests because ...` அல்லது `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

சோதனை [Parallel mode-இல் பிழை எழுப்பும் கட்டளைகள்](#commands-that-throw-in-parallel-mode) பட்டியலிலிருந்து ஒரு கட்டளையை அழைத்தது. அட்டவணையில் உள்ள மாற்றைப் பயன்படுத்துங்கள்.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

பின்வருவனவற்றில் ஒன்றைச் செய்யுங்கள்:

- `mochaOpts.bail` அல்லது `mochaOpts.retries`-ஐ நீக்குங்கள்,
- பிழை பெயரிடும் சோதனையின் `this.retries(n)` / `.retries(n)`-ஐ நீக்குங்கள்,
- அல்லது spec கோப்பை `parallelMode` இல்லாமல் இயக்குங்கள்.

Parallel mode-இல் ஒரு சோதனையை மீண்டும் முயற்சிக்க, [WebdriverIO retries](./Retry.md) (`it(title, fn, retries)`)-ஐப் பயன்படுத்துங்கள்.

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Spec கோப்பில் `before()` அல்லது `after()` hooks உள்ளன. அவை ஒவ்வொரு சோதனைக்கும் இயங்குகின்றன. ஒருமுறை மட்டும் இயங்க வேண்டிய அமைப்பை `wdio.conf.ts`-இல் உள்ள `beforeSuite` / `afterSuite`-க்கு நகர்த்துங்கள்.

## தொடர்புடைய பக்கங்கள் {#related-pages}

- [Test Suites-ஐ ஒழுங்கமைத்தல்](./OrganizingTestSuites.md): `maxInstances` மூலம் spec கோப்புகளை இணையாக இயக்குதல்
- [Sharding](./Sharding.md): suite-ஐ இயந்திரங்களுக்கு இடையே பிரித்தல்
- [Frameworks](./Frameworks.md): எல்லா Mocha மற்றும் Cucumber விருப்பங்களும்
- [Automation Protocols](./AutomationProtocols.md): WebDriver BiDi மற்றும் WebDriver Classic