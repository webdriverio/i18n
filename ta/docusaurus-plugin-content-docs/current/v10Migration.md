---
id: v10-migration
title: v9-இலிருந்து v10-க்கு
description: ஒரு WebdriverIO v9 திட்டத்தை v10-க்கு மேம்படுத்துங்கள். இதில் அனைத்து breaking changes-உம், இந்த வழிகாட்டியைப் பயன்படுத்தும் ஒரு coding-agent skill-உம் அடங்கும்.
---

இந்த வழிகாட்டி WebdriverIO `v10`-இன் breaking changes-ஐயும், அவற்றுக்காக நீங்கள் என்ன செய்ய வேண்டும் என்பதையும் தொகுத்து வழங்குகிறது.

முந்தைய major பதிப்புகளைப் போலல்லாமல், இந்த மாற்றங்களில் பெரும்பாலானவற்றை WebdriverIO [codemod](https://github.com/webdriverio/codemod) மூலம் பயன்படுத்த முடியாது, ஏனெனில் அவை உங்கள் tests உண்மையில் என்ன பொருள் தருகின்றன என்பதைப் பொறுத்தது. கீழே உள்ள [legacy command signatures](#legacy-command-signatures) இயந்திரத்தனமான மாற்றீடுகள் மட்டுமே. மற்ற ஒவ்வொரு பகுதியும் உங்கள் suite-இல் பாதிக்கப்பட்ட இடங்களை எப்படிக் கண்டறிவது என்பதை விவரிக்கிறது.

## Coding agent மூலம் migrate செய்தல் {#migrate-with-a-coding-agent}

உங்கள் agent-க்கு v10 migration skill-ஐக் கொடுத்து, இந்தப் பக்கத்தைப் பின்பற்றி suite-ஐ WebdriverIO v10-க்கு migrate செய்யுமாறு கேளுங்கள். Skill என்பது நடைமுறை: எதைத் தேட வேண்டும், எந்த codemod-ஐ இயக்க வேண்டும், எப்போது நிறுத்த வேண்டும். ஒவ்வொரு break-க்கும் இந்தப் பக்கமே உண்மையின் மூலம் (source of truth).

நீங்கள் மேம்படுத்தும் திட்டத்திலிருந்தே இதை நிறுவுங்கள். [skills CLI](https://skills.sh) இந்த repository-இலிருந்து [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md)-ஐப் படித்து, நீங்கள் தேர்ந்தெடுக்கும் agents-இன் skill directory-இல் எழுதுகிறது:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` இந்த skill-ஐ நிறுவுகிறது. WebdriverIO repository-இல் வேலை செய்வதற்கான skills internal எனக் குறிக்கப்பட்டுள்ளன, அவை வழங்கப்படுவதில்லை. எந்த agents-க்கு நிறுவ வேண்டும் என்று CLI கேட்டு, ஒவ்வொரு agent-இன் project directory-இலும் skill-ஐ எழுதுகிறது. அந்தக் கோப்பை chat-இலும் இணைக்கலாம்.

Strict selectors மற்றும் capability-இல் உள்ள வெறும் `specs` / `exclude` பட்டியல்கள் suite இயங்கும்போது மட்டுமே தெரியவரும். Source-ஐ மட்டும் வைத்து skill அவற்றைத் தீர்மானிக்க முடியாது.

## Node.js {#nodejs}

WebdriverIO v10-க்கு Node.js 22.23.4, 24.22.1 அல்லது 26.12.1, அல்லது இந்த வரிசைகளின் பிந்தைய வெளியீடு தேவை. eMudhra intermediate CA compromise-க்கான [updated CA store](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) கொண்ட முதல் வெளியீடுகள் இவை. Node.js 18 மற்றும் 20 இனி ஆதரிக்கப்படுவதில்லை, Node.js 23 மற்றும் 25 ஆதரிக்கப்படவில்லை. CI, Node.js 22, 24, 26 ஆகியவற்றை உள்ளடக்குகிறது.

## Component tests {#component-tests}

Browser runner இன்னும் Chrome 90, Edge 90, Firefox 90 மற்றும் Safari 14.1 அல்லது அதற்குப் புதியவற்றில் இயங்குகிறது. [Browser support](/docs/component-testing#browser-support)-ஐப் பார்க்கவும்.

`browser.execute`-க்கு அனுப்பப்படும் code ES2021-இலேயே இருக்கிறது, அதனால் test செய்யப்படும் பழைய browsers-இலும் இயங்க முடியும். அந்த அடித்தளம் மாறவில்லை.

## Mocha {#mocha}

`@wdio/mocha-framework` மற்றும் `@wdio/browser-runner` ஆகியவை [Mocha 12](https://mochajs.org/blog/mocha-12-stable/)-ஐச் சார்ந்துள்ளன. Mocha 12-க்கு Node.js `^20.19.0 || >=22.12.0` தேவை, இது v10-இன் Node.js 22.23.4 அடித்தளத்தால் உள்ளடக்கப்படுகிறது.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` நீக்கப்பட்டது. நீண்ட காலமாக deprecated ஆக இருந்த `--compilers` flag-ஐ Mocha நீக்கியது, எனவே மீதமுள்ள compiler mappings புறக்கணிக்கப்படுகின்றன. Transpilers அல்லது பிற setup கோப்புகளை `mochaOpts.require` மூலம் load செய்யுங்கள்.

WebdriverIO Mocha timeout-ஐப் பின்பற்றுகிறது: ஒரு test அல்லது hook-இல் `this.timeout()`, மற்றும் timeout-ஐ அணைக்கும் `mochaOpts.timeout: 0`. v9-இல், WebdriverIO ஒரு test-இல் உள்ள `this.timeout()`-ஐப் புறக்கணித்தது, மேலும் 9.22 முதல் `mochaOpts.timeout: 0` ஒவ்வொரு test-ஐயும் தோல்வியடையச் செய்தது ("Timeout after -3ms"). WebdriverIO-வின் `retry` argument, timeout-க்குப் பிறகு ஒரு test-ஐ மீண்டும் இயக்குவதில்லை. [Mocha timeouts and the WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)-ஐப் பார்க்கவும், `mochaOpts.parallelMode`-க்கும் அதுவே. v10-இல் புதியவை: `mochaOpts.parallelMode` அல்லது `cucumberOpts.parallelMode` மூலம் [ஒரு spec கோப்பில் parallel tests](./ParallelTests.md), மற்றும் `framework: 'vitest'` மூலம் Vitest specs-ஐ இயக்க [`@wdio/vitest-framework`](./VitestFramework.md).

`failHookAffectedTests`-இன் இயல்புநிலை `true`. தோல்வியடையும் `before` அல்லது `beforeEach` hook, அந்த hook தவிர்த்த tests-ஐத் தோல்வியடையச் செய்கிறது. Hook-ஐ மட்டும் report செய்ய `mochaOpts.failHookAffectedTests`-ஐ `false` என அமைக்கவும்.

ஒரு hook தலைப்பில், Mocha-வில் உள்ளது போல, hook function-இன் விளக்கம் அல்லது பெயர் இருக்கும்: `beforeEach('login', fn)` அல்லது `beforeEach(function login () {})`-க்கு `"before each" hook: login for "my test"`, அல்லது அநாமதேய hook-க்குப் பெயர் இல்லாமல்: `"before each" hook for "my test"`. v9-இல் அதில் WebdriverIO wrapper-இன் பெயரான `wrappedHook` இருந்தது. தோல்வியடைந்த hook தவிர்த்த ஒரு test-இன் error-இலும், root-level hooks-இன் பெயர்களிலும் (எடுத்துக்காட்டாக Allure-இல்) இந்தத் தலைப்பைக் காண்பீர்கள்.

`expect-webdriverio` 8-ஐப் பயன்படுத்தவும், [expect-webdriverio 8](#expect-webdriverio-8)-ஐப் பார்க்கவும். Mocha ஒரே process-இல் அந்த package-ஐ இருமுறை load செய்யக்கூடும்; அது அந்த நகல்களுக்கிடையே assertion state-ஐப் பகிர்கிறது ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

`mochaOpts` வழியாகக் கசியக்கூடிய Mocha 12 மாற்றங்கள்:

- `grep` நவீன RegExp flags-ஐ ஏற்றுக்கொள்கிறது.
- `ui` இன்னும் `bdd`, `tdd`, `qunit`, அல்லது `exports`. Custom interfaces `*-bdd`, `*-tdd`, அல்லது `*-qunit` suffix-ஐ வைத்திருக்க வேண்டும்.
- `parallel` இன்னும் ஆதரிக்கப்படவில்லை. Spec parallelism WDIO-வுக்குச் சொந்தமானது; நீங்கள் அதை இயக்கினால் Mocha-வின் worker pool error தரும்.

Mocha 12 ESM-first (`"type": "module"`). Programmatic `require('mocha')` Node 22-இல் `require(esm)` வழியாக இன்னும் வேலை செய்கிறது. WDIO Mocha CLI (`wdio run … --mochaOpts.*`) மாறவில்லை; Mocha-வின் சொந்த CLI இப்போது yargs-க்குப் பதிலாக `util.parseArgs`-ஐப் பயன்படுத்துகிறது.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300)-ஐச் சார்ந்துள்ளது.

Cucumber 13-க்கு Node.js 22, 24, அல்லது 26 அல்லது அதற்குப் பிந்தையது தேவை. இது Node.js 20, 23, அல்லது 25-இல் இயங்காது. Framework package v10 வரம்பை அறிவிக்கிறது, அது Node.js 23 மற்றும் 25-ஐயும் விலக்குகிறது.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression`-க்கு alias இல்லை. அதை அமைத்தால் error எறியப்படும், அதனால் மீதமுள்ள ஒரு filter ஒவ்வொரு scenario-வையும் அமைதியாக இயக்க முடியாது.

Cucumber 13 இனி `Cli`-ஐ export செய்வதில்லை. Programmatic runs `@cucumber/cucumber/api`-இலிருந்து `runCucumber` வழியாகச் செல்கின்றன, adapter ஏற்கனவே அதைத்தான் பயன்படுத்துகிறது.

பிற Cucumber 13 breaks (ambiguous formatter paths, parallel workers, `BeforeAll` / `AfterAll`) [Cucumber-இன் upgrade வழிகாட்டியில்](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300) விவரிக்கப்பட்டுள்ளன.

### `strict` மற்றும் profiles {#strict-and-profiles}

Cucumber-இல் உள்ளது போல, `cucumberOpts.strict`-இன் இயல்புநிலை `true`: ஒரு pending step run-ஐத் தோல்வியடையச் செய்கிறது, reporters அந்த step-ஐ இன்னும் pending எனக் காட்டுகின்றன. v9 நடத்தையை வைத்திருக்க `strict: false` என அமைக்கவும்.

Cucumber profile அல்லது configuration கோப்பில் உள்ள மதிப்புகள் பயன்படுத்தப்படுகின்றன: `cucumberOpts.file`-இல் உள்ள கோப்பு, அல்லது அது இல்லாவிட்டால், working folder-இல் உள்ள Cucumber-இன் இயல்புநிலைக் கோப்பு (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` அல்லது `.yml`). `cucumberOpts`-இல் உள்ள மதிப்பு profile-ஐ விட முன்னுரிமை பெறுகிறது; முன்பு, WebdriverIO இயல்புநிலைகளும் (எடுத்துக்காட்டாக `retry: 0`) முன்னுரிமை பெற்றன, அதனால் ஒரு profile சில options-ஐ மட்டுமே அமைக்க முடிந்தது. Profile-இன் `require` மற்றும் `import` பட்டியல்களும், `cucumberOpts`-இல் உள்ளவற்றுடன் சேர்த்து load செய்யப்படுகின்றன. Profile-இன் `paths`, `requireModule` மற்றும் `loader` பயன்படுத்தப்படுவதில்லை, worker ஒரு எச்சரிக்கையை log செய்கிறது: `specs` மற்றும் `cucumberOpts.requireModule`-ஐப் பயன்படுத்தவும் (WebdriverIO-வுக்குச் சொந்த TypeScript loader உள்ளது). Profile-இன் `require` அல்லது `import`-இல் உள்ள ஒரு folder-உம் எச்சரிக்கையுடன் load செய்யப்படுவதில்லை: `features/support/**/*.js` போன்ற glob-ஐப் பயன்படுத்தவும். நீங்கள் பயன்படுத்தாத Cucumber configuration கோப்பை நீக்குங்கள், அல்லது `cucumberOpts.file: false` என அமைக்கவும்.

### `BeforeAll` மற்றும் `AfterAll` hooks {#beforeall-and-afterall-hooks}

ஒரு Cucumber `BeforeAll` / `AfterAll` இப்போது feature-இன் hook ஆக, வெற்றியோ தோல்வியோ, report செய்யப்படுகிறது (முன்பு, தோல்வியடைந்த ஒன்று எந்த report-இலும் இல்லை). அதன் உடலில் உள்ள browser commands மற்றும் console logs அந்த hook-க்கு உரியவை: ஒரு `AfterAll`-இன் அவை முன்பு கடைசி scenario-வின் கடைசி step-இல் இருந்தன. Allure ஒவ்வொன்றையும் feature-இன் fixture ஆகக் காட்டுகிறது (வெற்றியடைந்தவற்றை மறைக்க `disableMochaHooks: true` என அமைக்கவும்), `@wdio/json-reporter` அதை feature-இன் `hooks`-இல் பட்டியலிடுகிறது. WebdriverIO-வின் சொந்த `beforeFeature` / `afterFeature` hooks report செய்யப்படுவதில்லை.

### Feature uid {#feature-uid}

ஒரு Cucumber feature-இன் uid, கோப்பின் பெயர் அல்ல, `rootDir`-இலிருந்து feature கோப்பின் path: `login.feature:1:1`-க்குப் பதிலாக `features/admin/login.feature:1:1`. வெவ்வேறு folders-இல் ஒரே பெயருள்ள இரண்டு feature கோப்புகள் இனி ஒரே uid-ஐப் பகிர்வதில்லை. ஒரு scenario-வின் `parent` மற்றும் `fullTitle` இந்த uid-ஐப் பயன்படுத்துகின்றன. Path-இல் உள்ள `%`, `:` மற்றும் `#` முறையே `%25`, `%3A` மற்றும் `%23` என encode செய்யப்படுகின்றன, அதனால் `uid.split(':')[1]` இன்னும் வரியாகவே இருக்கிறது, `#` ஒரு part number-ஐ மட்டுமே தொடங்குகிறது. Random order கொண்ட grouped specs-இல், மீண்டும் தொடங்கும் ஒரு feature-க்கு suite uid `<uid>#2` ஆகும்.

`scenarioLevelReporter: true` உடன், Allure `historyId` `fullTitle`-இலிருந்து வருகிறது, அதனால் இந்த மாற்றத்துடன் ஒவ்வொரு scenario-வின் Allure history-யும் மீண்டும் தொடங்குகிறது. `rootDir` அல்லது feature கோப்பின் path மாறும்போதும் அது மீண்டும் தொடங்குகிறது. வெவ்வேறு folders-இல் உள்ள config கோப்புகளுக்கு ஒரே history-ஐ வைத்திருக்க, ஒவ்வொன்றிலும் ஒரே `rootDir`-ஐ அமைக்கவும்.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0)-ஐச் சார்ந்துள்ளது. Jasmine 6, Node.js 20, 22, மற்றும் 24-இல் test செய்யப்படுகிறது. v10-இன் Node.js 22.23.4 அடித்தளம் ஏற்கனவே அந்த வரம்பை உள்ளடக்குகிறது.

`jasmineNodeOpts` நீக்கப்பட்டது. Jasmine-ஐ `jasmineOpts` மூலம் configure செய்யவும். `jasmineNodeOpts`-ஐ அமைத்தால் error எறியப்படும்:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` இனி படிக்கப்படுவதில்லை. `jasmineOpts.stopOnSpecFailure`-ஐப் பயன்படுத்தவும். மீதமுள்ள `failFast` suite-ஐ நிறுத்தாது. Cucumber-இன் `failFast` வேறு ஒரு option, அது இன்னும் வேலை செய்கிறது.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` நீக்கப்பட்டது. `jasmineOpts.oneFailurePerSpec`-ஐப் பயன்படுத்தவும். பழைய key-ஐ அமைத்தால் error எறியப்படும்:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Jasmine-இன் sync matchers மீண்டும் synchronous ஆகிவிட்டன. v9-இல், global `expect` என்பது Jasmine-இன் `expectAsync` ஆக இருந்தது, அதனால் `expect(1).toBe(1)` ஒரு promise-ஐத் திருப்பியது. v10-இல், Jasmine-இன் built-in matchers மற்றும் `jasmine.addMatchers` மூலம் நீங்கள் சேர்க்கும் matchers `undefined`-ஐத் திருப்புகின்றன. WebdriverIO matchers, Jasmine-இன் async matchers மற்றும் `jasmine.addAsyncMatchers` matchers இன்னும் promise-ஐத் திருப்புகின்றன, எனவே அவற்றைத் தொடர்ந்து `await` செய்யுங்கள். `await expect($('#logo')).toBeDisplayed()`-ஐ `expectAsync()`-ஆக மாற்ற வேண்டியதில்லை: global `expect` WebdriverIO matchers-ஐ உங்களுக்காக `expectAsync`-க்கு அனுப்புகிறது. `await expect(1).toBe(1)` தொடர்ந்து வேலை செய்கிறது.

`await` இல்லாமல் தோல்வியடைந்த sync assertion இப்போது spec-ஐத் தோல்வியடையச் செய்கிறது. v9-இல், அது ஒரு rejected promise: எதுவும் அதை await செய்யாவிட்டால், log-இல் ஒரு unhandled rejection மட்டுமே இருக்க, spec வெற்றியடையக்கூடும். Upgrade-க்குப் பிறகு, தோல்வியடையத் தொடங்கும் specs-ஐப் பாருங்கள். v9-இல் அவற்றில் மறைந்த தோல்வி இருந்தது, சரிசெய்தல் `expect` call-இல் அல்ல, test-இலோ application-இலோ உள்ளது:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: `onSave` அழைக்கப்படாதபோதும் வெற்றியடைந்தது
    // v10: `onSave` அழைக்கப்படாதபோது தோல்வியடைகிறது
    expect(onSave).toHaveBeenCalled()
})
```

ஒரு sync matcher-இன் முடிவு இப்போது `undefined`, அதனால் அதன் மீது `.then()` அல்லது `.catch()` ஒரு `TypeError`-ஐ எறிகிறது:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

இந்த மாற்றத்தின் பிற விளைவுகள்:

- `oneFailurePerSpec` இப்போது spec-ஐ அதன் முதல் தோல்வியடைந்த assertion-இல் நிறுத்துகிறது: sync matcher-க்கு உடனடியாக, await செய்யப்பட்ட async matcher-க்கு promise settle ஆகும்போது.
- Jasmine-இன் spy matchers `await` இல்லாமல் வேலை செய்கின்றன. v9-இல், `toHaveBeenCalled`, `toHaveSpyInteractions` மற்றும் `toHaveNoOtherSpyInteractions` "Does not take arguments" என்று தோல்வியடைந்தன, அழைக்கப்படாத spy `await` இல்லாமல் வெற்றியடைந்தது.
- `jasmine.addMatchers` இனி மாற்றப்படுவதில்லை, அதனால் Jasmine இனி அதன் "Monkey patching detected" எச்சரிக்கையைக் காட்டுவதில்லை.

தோல்வியடையும் `afterAll` இப்போது run-ஐத் தோல்வியடையச் செய்கிறது. v9-இல், reporter தோல்வியடைந்த hook-ஐக் காட்டியது, ஆனால் run இன்னும் வெற்றியடைந்தது. இவ்வாறு தோல்வியடையத் தொடங்கும் spec கோப்பில் v9-இல் மறைந்த தோல்வி இருந்தது: hook-ஐச் சரிசெய்யுங்கள்.

`toHaveSize`-க்கு இரண்டு அர்த்தங்கள் உள்ளன. ஒரு WebdriverIO மதிப்பின் மீது, அது WebdriverIO matcher, element-இன் அளவைச் சரிபார்க்கிறது: ஒரு element, ஒரு element array (`$$().filter()`-இன் முடிவு உட்பட), ஒரு `Element[]`, ஒரு multi-remote element, ஒரு browser, ஒரு browsing context, ஒரு mock, `some()` wrapper, அல்லது chainable `$()` போன்ற ஒரு promise. வேறு எந்த மதிப்பின் மீதும், அது Jasmine-இன் matcher, நீளத்தைச் சரிபார்க்கிறது. v9-இல், Jasmine-இன் matcher எப்போதும் இயங்கியது.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, sync
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, async
```

Types அதே விதிகளைப் பின்பற்றுகின்றன. `@wdio/jasmine-framework` இப்போது global `expect`-ஐ Jasmine-இன் matchers, மேலும் promise-ஐத் திருப்பும் WebdriverIO matchers மற்றும் Jasmine async matchers கொண்டு type செய்கிறது. உங்கள் `tsconfig.json`-இல் உள்ள `types`-இலிருந்து `expect-webdriverio/jasmine-wdio-expect-async`-ஐ நீக்குங்கள், ஏனெனில் அது ஒவ்வொரு matcher-ஐயும் async ஆக type செய்கிறது. `jasmine` இல்லையென்றால் அதைச் சேர்க்கவும்:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` மற்றும் `expect.multiRemote()` இப்போது Jasmine specs-இலும் வேலை செய்கின்றன. முன்பு, runtime-இல் அவை Jasmine `expect`-இல் இல்லை.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` மற்றும் `@wdio/browser-runner` ஆகியவற்றுக்கு peer dependency ஆக `expect-webdriverio` 8 தேவை. v9-இல், அது `expect-webdriverio` 5, 6 அல்லது 7 ஆக இருந்தது. உங்கள் `package.json` `expect-webdriverio`-ஐப் பட்டியலிட்டால், `@wdio/*` packages உள்ள அதே மாற்றத்தில் அதை பதிப்பு 8-க்குப் புதுப்பிக்கவும்.

`expect-webdriverio` 8-க்குச் சொந்த breaking changes உள்ளன. அதன் [v7 to v8 migration guide](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) ஒவ்வொரு மாற்றத்தையும் அதன் மாற்றீட்டையும் பட்டியலிடுகிறது. `expect-webdriverio` 5 அல்லது 6-இலிருந்து வந்தால், அதன் [v5 to v6 migration guide](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6)-ஐயும் படியுங்கள்: 5.6.9 முதல் 6.0.0 வரை deprecated செய்யப்பட்ட APIs-ஐ பதிப்பு 8 நீக்குகிறது. பதிப்பு 7-க்கு migration guide இல்லை. அது multi-remote ஆதரவைச் சேர்க்கிறது, மேலும் `$$()`-இல் உள்ள `toMatchSnapshot()` மற்றும் `toMatchInlineSnapshot()` இப்போது ஒவ்வொரு element-இன் `outerHTML`-ஐச் சேமிக்கின்றன: அந்த snapshots-ஐப் புதுப்பிக்கவும். இந்த மாற்றங்களே ஒரு test suite-ஐப் பாதிக்க அதிக வாய்ப்புள்ளவை:

- `$$()`-இல் `toHaveText` elements-ஐ index வாரியாக ஒப்பிடுகிறது. பக்கத்தின் வரிசையிலிருந்து வேறுபட்ட வரிசையில் உள்ள எதிர்பார்க்கப்பட்ட array தோல்வியடைகிறது. பக்கத்தின் வரிசை, `expect.oneOf()` அல்லது `expect.arrayContaining()`-ஐப் பயன்படுத்தவும்.
- ஒரு தனி element-இல் எதிர்பார்க்கப்பட்ட மதிப்புகளின் array, `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` மற்றும் `toHaveElementClass`-ஐத் தோல்வியடையச் செய்கிறது. `expect.oneOf()`-ஐப் பயன்படுத்தவும். `toHaveElementClass`-க்கு, ஒரு array "இந்த classes-இல் ஏதேனும் ஒன்று உள்ளது" என்று பொருள்பட்டது: `expect.oneOf()`-ஐப் பயன்படுத்தவும், அல்லது element-இல் அனைத்தும் இருக்க வேண்டுமெனில் ஒவ்வொரு class-க்கும் ஒரு assertion.
- ஒரு தனி element-இல், அல்லது `some()` உடன், ஒரு list matcher (`expect.arrayContaining()`, `expect.arrayOf()`) error எறிகிறது. `$$()`-இல், அது அனைத்து elements-இன் மதிப்புகளையும் ஒரே நேரத்தில் ஒப்பிடுகிறது.
- காணாமல் போன attribute அல்லது property ஒருபோதும் பொருந்தாது, `expect.not.stringContaining()` போன்ற மதிப்பு இல்லாததை ஏற்கும் matcher-உம் கூட.
- `URL`, `Set`, `Map` மற்றும் binary மதிப்புகள் அவற்றின் உள்ளடக்கத்தால் ஒப்பிடப்படுகின்றன. தவறுதலாக வெற்றியடைந்த ஒரு assertion இப்போது தோல்வியடையக்கூடும்.
- Helper types இனி global அல்ல. Import இல்லாமல் `Test`, `TestResult`, `Scenario` அல்லது `WdioCustomMatchers`-ஐப் பயன்படுத்தும் கோப்பு `Cannot find name` என்று தோல்வியடைகிறது: `@wdio/types`-இலிருந்து `Frameworks.Test`, `Frameworks.TestResult` மற்றும் `Frameworks.Scenario`, மற்றும் `ExpectWebdriverIO.Matchers`-ஐப் பயன்படுத்தவும்.
- `setFeatureFlags()` மற்றும் `featureFlags` option நீக்கப்பட்டன.
- இந்த deprecated APIs நீக்கப்பட்டன: `setOptions` (`setDefaultOptions`-ஐப் பயன்படுத்தவும்), `getConfig` (`getDefaultOptions`-ஐப் பயன்படுத்தவும்), `matchers` (`wdioCustomMatchers`-ஐப் பயன்படுத்தவும்), `toHaveAttr` (`toHaveAttribute`-ஐப் பயன்படுத்தவும்), `toHaveClass` (`toHaveElementClass`-ஐப் பயன்படுத்தவும்), `toBeRequestedWithResponse()` (`toBeRequestedWith({ response })`-ஐப் பயன்படுத்தவும்), மற்றும் `expect-webdriverio/types` (`expect-webdriverio/expect-global`-ஐப் பயன்படுத்தவும்).
- `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` மற்றும் `toBeRequested`-க்கு, `beforeAssertion` மற்றும் `afterAssertion` hooks, test அழைத்த alias-இன் பெயரைப் பெறுகின்றன. v9-இல், அவை alias-க்குப் பின்னால் உள்ள matcher-இன் பெயரைப் பெற்றன, எடுத்துக்காட்டாக `toBeExisting`-க்கு `toExist`.
- ஒரு multi-remote browser-இல், `$$()`-இன் முடிவை `expect`-க்குக் கொடுங்கள். `[...elements]` அல்லது `Array.from(elements)` போன்ற ஒரு சாதாரண array elements ஆக அங்கீகரிக்கப்படுவதில்லை, assertion தோல்வியடைகிறது.

ஒரு multi-remote browser-இல், ஒரு assertion ஒவ்வொரு instance-ஐயும் சரிபார்க்கிறது, `expect.multiRemote()` ஒவ்வொரு instance-க்கும் ஒரு எதிர்பார்க்கப்பட்ட மதிப்பைத் தருகிறது. [Multiremote assertions](/docs/multiremote#assertions)-ஐப் பார்க்கவும்.

`autoAssertOnTestEnd: false` இப்போது நடைமுறைக்கு வருகிறது. v9 அதைப் புறக்கணித்தது, அதனால் soft assertion தோல்விகள் எப்போதும் test-ஐத் தோல்வியடையச் செய்தன. நீங்கள் அதை அமைத்தால், உங்கள் tests-இல் `expect.assertSoftFailures()`-ஐ அழையுங்கள், அல்லது option-ஐ நீக்குங்கள்: இல்லையெனில் soft assertion தோல்வி இனி test-ஐத் தோல்வியடையச் செய்யாது.

## Driver packages {#driver-packages}

WebdriverIO v10, Firefox, Edge மற்றும் Safari-ஐ `geckodriver` 8, `edgedriver` 8 மற்றும் `safaridriver` 3 கொண்டு தொடங்குகிறது. v9-இல், அது `geckodriver` மற்றும் `edgedriver` 6 அல்லது 7, மற்றும் `safaridriver` 1 அல்லது 2-ஐப் பயன்படுத்தியது. WebdriverIO அவற்றை நிறுவுகிறது, அதனால் நீங்களே அவற்றைப் பட்டியலிட வேண்டியதில்லை. உங்கள் `package.json` அவற்றில் ஒன்றைப் பட்டியலிட்டால், `@wdio/*` packages உள்ள அதே மாற்றத்தில் அதைப் புதுப்பிக்கவும்.

`geckodriver` மற்றும் `edgedriver` `@wdio/logger`-ஐ peer dependency ஆக எடுக்கின்றன, அதனால் அவை உங்கள் WebdriverIO install-இன் logger வழியாக log செய்கின்றன. v9-இல், `geckodriver` மற்றும் `edgedriver` `@wdio/logger`-இன் சொந்த நகலைக் கொண்டு வந்தன, அந்த இரண்டாவது நகல் `outputDir`-இல் உள்ள log கோப்பைக் காலி செய்தது. `npm ls @wdio/logger`-ஐ இயக்குங்கள்: ஒவ்வொரு நகலும் பதிப்பு 10 ஆக இருக்க வேண்டும். இன்னும் பதிப்பு 9-ஐச் சார்ந்திருக்கும் plugin அல்லது service அதே விளைவைக் கொண்டுள்ளது.

[Driver upgrade notes](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) ஒவ்வொரு மாற்றத்தையும் பட்டியலிடுகின்றன. இந்த மாற்றங்கள் ஒரு WebdriverIO திட்டத்தைப் பாதிக்கலாம்:

- Driver downloads `HTTPS_PROXY` மற்றும் `HTTP_PROXY`-ஐப் பயன்படுத்துகின்றன. v9-இல், `geckodriver` மற்றும் `edgedriver` downloads அவற்றைப் புறக்கணித்தன. உங்கள் சூழலில் proxy அமைக்கப்பட்டிருந்தும் driver CDN-ஐ நேரடியாக அடைய வேண்டுமெனில், அதன் host-ஐ `NO_PROXY`-இல் சேர்க்கவும்.
- `geckodriver` இனி `GECKODRIVER_FILEPATH`-ஐப் படிப்பதில்லை. `GECKODRIVER_PATH`-ஐப் பயன்படுத்தவும்.
- `wdio:chromedriverOptions` செய்வது போல, `wdio:edgedriverOptions` மற்றும் `wdio:safaridriverOptions` `spawnOpts`-ஐ ஏற்றுக்கொள்கின்றன.

## Browser downloads {#browser-downloads}

v9-இல், WebdriverIO Chrome, Chromium மற்றும் Chromedriver zip கோப்புகளைத் தானே extract செய்தது. v10-இல் அது Linux மற்றும் macOS-இல் system `unzip` command-ஐப் பயன்படுத்துகிறது (Windows-இல் `tar.exe` அல்லது PowerShell). `node:24-slim` போன்ற slim Docker images-இல் அது இல்லை: அதை நிறுவுங்கள், [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser)-ஐப் பார்க்கவும்.

v9-இல், Chrome, Chromium, Firefox மற்றும் Chromedriver downloads `HTTPS_PROXY` மற்றும் `HTTP_PROXY`-ஐப் பயன்படுத்தின. v10-இல், உங்கள் திட்டத்தில் `proxy-agent` நிறுவப்பட்டிருக்கும்போது, அல்லது Node.js `NODE_USE_ENV_PROXY=1` உடன் இயங்கும்போது மட்டுமே அவை அவற்றைப் பயன்படுத்துகின்றன. ஒரு proxy variable அமைக்கப்பட்டிருந்தும் download அதைப் புறக்கணிக்கும்போது WebdriverIO ஒரு எச்சரிக்கையை log செய்கிறது. [Proxy For Browser And Driver Downloads](/docs/proxy#proxy-for-browser-and-driver-downloads)-ஐப் பார்க்கவும்.

## `setGlobalDispatcher` உடன் Proxy {#proxy-with-setglobaldispatcher}

WebdriverIO v10 `undici` 8-ஐப் பயன்படுத்துகிறது. v9-இல், அது `undici` 6-ஐப் பயன்படுத்தியது. உங்கள் config உங்கள் சொந்த `undici`-இலிருந்து `setGlobalDispatcher`-ஐ அழைத்தால், அந்த package-ஐ பதிப்பு 8-க்குப் புதுப்பிக்கவும். `undici` 6, அல்லது 7.27-ஐ விடப் பழைய `undici` 7 அமைக்கும் dispatcher-ஐ WebdriverIO பார்ப்பதில்லை: அதன் requests பின்னர் அந்த proxy-ஐ எந்த error-உம் இல்லாமல் தவிர்க்கின்றன.

## Windows-இல் Chrome profile {#chrome-profile-on-windows}

v9-இல், உங்கள் capabilities எந்த `--user-data-dir`-ஐயும் அமைக்காதபோது, Windows-இல் உள்ள testrunner worker Chrome-க்கு `outputDir`-இல் (அல்லது தற்காலிக folder-இல்) `wdio-chrome-<worker id>-<time>` என்ற profile folder-ஐக் கொடுத்தது. Run-க்குப் பிறகு folder disk-இல் இருந்தது, ஒரு worker-இன் இரண்டு sessions, எடுத்துக்காட்டாக ஒரு multi-remote worker-இன் instances, ஒரே folder-ஐப் பெறக்கூடும்.

v10-இல், WebdriverIO எந்த profile folder-ஐயும் சேர்ப்பதில்லை. Linux மற்றும் macOS-இல் உள்ளது போல, ChromeDriver ஒவ்வொரு session-க்கும் system தற்காலிக folder-இல் அதன் சொந்த தற்காலிக profile-ஐக் கொடுக்கிறது, `reloadSession()`-க்குப் பிறகும் கூட. ஒரு profile-ஐ வைத்திருக்க, எடுத்துக்காட்டாக அதன் `Crashpad` crash dumps-ஐ, உங்கள் சொந்த `--user-data-dir`-ஐ அமைக்கவும். WebdriverIO அதை ஒருபோதும் மாற்றுவதோ நீக்குவதோ இல்லை. ஒவ்வொரு session-க்கும் அதன் சொந்த folder-ஐக் கொடுங்கள்: config கோப்பில் உள்ள capabilities launcher-ஆல் ஒருமுறை படிக்கப்படுகின்றன, எனவே ஒவ்வொரு worker-இலும் இயங்கும் `beforeSession`-இல் folder-ஐ அமைக்கவும்:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

இந்த folders run-க்குப் பிறகு disk-இல் இருக்கும்: உங்களுக்கு இனி தேவையில்லாதபோது அவற்றை நீக்குங்கள்.

ஒரு multi-remote config-இல், `capabilities`-இல் ஒவ்வொரு instance-க்கும் ஒரு entry உள்ளது: ஒவ்வொரு `capabilities[name].capabilities`-க்கும் இதையே செய்யுங்கள். W3C capabilities உடன், `capabilities.alwaysMatch`-ஐப் பயன்படுத்தவும்.

## Multi-remote Global {#multi-remote-global}

சிறிய எழுத்து `multiremotebrowser` global, `@wdio/globals`-இலிருந்தும் `eslint-plugin-wdio`-இன் globals-இலிருந்தும் நீக்கப்பட்டது. `multiRemoteBrowser`-ஐப் பயன்படுத்தவும்.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

Capabilities-இல் உள்ள `specs` மற்றும் `exclude` இனி படிக்கப்படுவதில்லை. `wdio:specs` மற்றும் `wdio:exclude`-ஐப் பயன்படுத்தவும்.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Top-level config keys `specs` மற்றும் `exclude` ஆகவே இருக்கின்றன. ஒரு capability-இல் மீதமுள்ள வெறும் பட்டியல் அந்த capability-க்கான கோப்புகளைத் தேர்ந்தெடுப்பதில்லை. அப்போது அந்த capability top-level `specs` மற்றும் `exclude`-ஐப் பயன்படுத்துகிறது.

Sauce Labs options types-இலிருந்து `tunnelIdentifier` மற்றும் `parentTunnel` aliases நீக்கப்பட்டன. `tunnelName` மற்றும் `tunnelOwner`-ஐப் பயன்படுத்தவும்.

## `--shard` {#--shard}

`--shard` ஒன்றிலிருந்து தொடங்குகிறது (one-based). v9-இல், `--shard 0/4` எந்த spec-ஐயும் இயக்காமல் வெற்றியடைந்தது, `--shard 0/1` அனைத்து specs-ஐயும் இயக்கியது. இரண்டும் இப்போது `the "shard.current" value has to be an integer between 1 and "shard.total"` என்று தோல்வியடைகின்றன. 0-based index கொண்ட CI matrix 1 முதல் 4 வரை பயன்படுத்த வேண்டும்.

## TypeScript {#typescript}

`webdriverio` export செய்த `Element`, `MultiRemoteBrowser` மற்றும் `MultiRemoteElement` types நீக்கப்பட்டன. Global `WebdriverIO` namespace-ஐப் பயன்படுத்தவும்.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` இப்போது `then`-ஐ அறிவிக்கிறது, `ChainablePromiseArray` `then`, `catch` மற்றும் `finally`-ஐ அறிவிக்கிறது. Chainable types `await`-க்கு முந்தைய மதிப்பை விவரிக்கின்றன. அவை இனி await செய்யப்பட்ட மதிப்புக்குப் பொருந்துவதில்லை:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Await செய்யப்பட்ட மதிப்பை `WebdriverIO.Element` அல்லது `WebdriverIO.ElementArray` என type செய்யவும்:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

இரண்டு chainable types-உம் இப்போது `T extends PromiseLike<unknown>`-உடன் பொருந்துகின்றன. `PromiseLike`-ஐச் சரிபார்க்கும் ஒரு conditional type, `$()` மற்றும் `$$()`-க்கு v9-இல் இருந்ததை விட வேறொரு branch-ஐ எடுக்கிறது. எடுத்துக்காட்டாக, `Awaited<ChainablePromiseElement>` இப்போது `WebdriverIO.Element`, மற்றும் `Awaited<ChainablePromiseArray>` என்பது `WebdriverIO.ElementArray`.

Await செய்யப்படாத `$$()`-இன் properties type மாறியுள்ளன. Query resolve ஆவதற்கு முன்பே அவை உடனடியாகக் கிடைக்கின்றன, எனவே அவற்றை `await` அல்லது `.then()` இல்லாமல் படியுங்கள்:

| Property | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | parent, promise அல்ல (கீழே பார்க்கவும்) |
| `foundWith` | இல்லை | பட்டியலைக் கண்டறிந்த command, எ.கா. `$$` அல்லது `custom$$` |
| `props` | இல்லை | அந்த command-இன் கூடுதல் arguments |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

`$('form').$$('input')` போன்ற ஒரு chained query-இல், பட்டியல் resolve ஆகும் வரை `parent` என்பது chainable `$('form')`, அதன் பிறகு resolve ஆன element. `parent`-ஐ ஒரு element ஆகப் பயன்படுத்துவதற்கு முன் பட்டியலை await செய்யுங்கள்.

Runtime-இல், `$$()` பட்டியலில் உள்ள `filter()`, `filterSeries()` மற்றும் `slice()` ஒரு சாதாரண array அல்ல, ஒரு element list-ஐத் திருப்புகின்றன. முடிவு மூலப் பட்டியலின் `selector`, `foundWith`, `parent` மற்றும் `props`-ஐ வைத்திருக்கிறது. v9-இல், `filter()` இந்த properties இல்லாத ஒரு சாதாரண array-ஐத் திருப்பியது. Types இதை இன்னும் காட்டவில்லை: `filter()` மற்றும் `filterSeries()` `Promise<WebdriverIO.Element[]>`-ஐத் திருப்புவதாக அறிவிக்கப்பட்டுள்ளன, `slice()` `WebdriverIO.Element[]`-ஐத் திருப்புகிறது, எனவே முடிவில் இந்த properties-ஐப் படிக்கும்போது TypeScript ஒரு error-ஐ report செய்கிறது.

பெறப்பட்ட பட்டியலுக்காக WebdriverIO query-ஐ மீண்டும் இயக்குவதில்லை: அதன் முடிவைத் தாண்டிய ஒரு index மேலும் பொருத்தங்களுக்காகக் காத்திருப்பதில்லை, filter விலக்கிய element-ஐ அது ஒருபோதும் திருப்புவதில்லை. அதன் உறுப்பினர்கள் இன்னும் மூல query-இன் elements, அவற்றின் அசல் `selector` மற்றும் `index` உடன். ஒரு உறுப்பினர் stale ஆனால், WebdriverIO அதை மூல query-இலிருந்து அந்த index-இல் மீண்டும் பெறுகிறது, பக்கம் மாறியிருந்தால் அது வேறொரு element ஆக இருக்கலாம். பட்டியலின் properties-இலிருந்து அதன் query-ஐ மீண்டும் இயக்கும் code, எடுத்துக்காட்டாக `parent[foundWith](selector, ...props)`, filter செய்யப்பட்டதை அல்ல, முழுப் பட்டியலையும் பெறுகிறது.

வெளியிடப்பட்ட packages `typeScriptVersion`-ஐ 6.0.3 என அமைக்கின்றன, இது இந்த repository compile செய்யும் TypeScript பதிப்புடன் பொருந்துகிறது.

`browser.mock()` `urlpattern-polyfill`-இன் `URLPattern`-ஐயும் native `URLPattern`-ஐயும் ஏற்றுக்கொள்கிறது (Node.js 24-இல் global, TypeScript 6-இன் `dom` library-ஆல் type செய்யப்பட்டது).

TypeScript 6 `"moduleResolution": "node"` மற்றும் `"baseUrl"`-ஐ deprecate செய்கிறது, `strict`-ஐ இயல்புநிலையாக்குகிறது. `create-wdio` இப்போது ESM திட்டங்களுக்கு `"moduleResolution": "bundler"`-ஐயும் CommonJS திட்டங்களுக்கு `"NodeNext"`-ஐயும் உருவாக்குகிறது. ஏற்கனவே உள்ள திட்டத்தில் TypeScript-ஐப் புதுப்பித்தால், உங்கள் `tsconfig.json`-இல் இந்த options-ஐ மாற்றவும்.

ஒரு ESM திட்டத்திற்கு:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

ஒரு CommonJS திட்டத்திற்கு, `create-wdio` செய்வது போல, இரண்டு options-க்கும் `NodeNext`-ஐப் பயன்படுத்தவும்:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 `types`-இன் இயல்புநிலையையும் `[]` என மாற்றுகிறது, அதனால் அது இனி நிறுவப்பட்ட ஒவ்வொரு `@types/*` package-ஐயும் load செய்வதில்லை. உங்கள் `tsconfig.json`-இல் `types` பட்டியல் இல்லையென்றால், Mocha-வின் `describe` மற்றும் `it` போன்ற globals `Cannot find name` என்று தோல்வியடைகின்றன. `create-wdio` செய்வது போல, உங்கள் tests பயன்படுத்தும் type packages-ஐப் பட்டியலிடுங்கள். எடுத்துக்காட்டாக, Mocha உடன்:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` `compilerOptions.target` மற்றும் `compilerOptions.lib`-ஐ `es2024` என எழுதுகிறது. அந்தக் கோப்பை type-check செய்ய TypeScript 5.7 அல்லது புதியது தேவை. Config மற்றும் tests-ஐ இயக்கும் `tsx` type-check செய்வதில்லை, எனவே நீங்களே `tsc`-ஐ இயக்கும்போது மட்டுமே பழைய compiler முக்கியமாகிறது.

ஏற்கனவே உள்ள `tsconfig.json` மீண்டும் எழுதப்படுவதில்லை. மற்றொரு config-ஐ extend செய்யும் உருவாக்கப்பட்ட config, parent-இன் `target` மற்றும் `lib`-ஐ வைத்திருக்கிறது.

`afterAssertion` hook-இல், matchers அதைத் தருவது போல, `params.result`-இன் type இப்போது `{ pass, message }`. v9-இல், type `{ result, message }` ஆக இருந்தது, ஆனால் runtime-இல் `params.result.result` எப்போதும் `undefined` ஆக இருந்தது. `params.result.pass`-ஐப் படியுங்கள்:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

மதிப்பு எதிர்பார்க்கப்பட்ட மதிப்புடன் பொருந்தும்போது `pass` என்பது `true`, `.not` உடனும் கூட. ஆகவே `.not` உடன், `pass` `false` ஆக இருக்கும்போது assertion வெற்றியடைகிறது. Test `.not`-ஐப் பயன்படுத்தியதா என்பதை hook சொல்வதில்லை.

## Command hooks {#command-hooks}

ஒரு element command, command-இன் arguments உடன், `beforeCommand` மற்றும் `afterCommand` hooks-ஐ ஒருமுறை இயக்குகிறது. v9-இல், அது அவற்றை 2 அல்லது 3 முறை இயக்கியது, முதல் அழைப்பு `args` ஆக `[]`-ஐப் பெற்றது. மற்றொன்றுக்குள் இயங்கும் command (எடுத்துக்காட்டாக `getText`-இல் உள்ள `getElementText`) இன்னும் அதன் சொந்த ஜோடியைக் கொண்டுள்ளது. `emit` event function-க்கு hooks இயங்குவதில்லை. Commands-ஐ எண்ணும் அல்லது அவற்றின் நேரத்தை அளவிடும் hook ஒவ்வொரு command-ஐயும் ஒருமுறை பார்க்கிறது.

ஒரு element command-க்கு, WebdriverIO element-க்காகக் காத்திருப்பதற்கு முன் `beforeCommand` இயங்குகிறது, அதனால் அங்கு element இன்னும் இல்லாமல் இருக்கலாம். `afterCommand` காத்திருப்பு மற்றும் எந்த retry-க்கும் பிறகு, கடைசி முயற்சியின் முடிவு அல்லது error உடன் இயங்குகிறது. கண்டறியப்பட்ட element தேவைப்படும் hook `afterCommand`-ஐப் பயன்படுத்துகிறது.

`overwriteCommand()` மூலம் மாற்றப்பட்ட command, மற்றும் ஒரு promise மீதான chained query (`$('a').$('b')`), hooks-ஐ இன்னும் ஒன்றுக்கு மேற்பட்ட முறை இயக்கக்கூடும்.

## Reporters {#reporters}

Browser `result` event reporters-க்கு `client:afterCommand` ஆக அனுப்பப்படுகிறது. அந்த payload-இலும் `AfterCommandArgs` type-இலும் இனி `name` property இல்லை. அதற்குப் பதிலாக `command`-ஐப் படியுங்கள். Custom commands ஏற்கனவே `command`-ஐ அனுப்பின.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Cucumber உடன் Custom reporters {#custom-reporters-with-cucumber}

ஒரு sequential run-இல், Cucumber இப்போது ஒவ்வொரு step-க்குப் பிறகும் (அல்லது `scenarioLevelReporter` உடன் ஒவ்வொரு scenario-க்குப் பிறகும்) `test:end`-ஐ அனுப்புகிறது, அதனால் Mocha மற்றும் Jasmine-இல் உள்ளது போல `onTestEnd` இயங்குகிறது. `scenarioLevelReporter` உடன் Cucumber மீண்டும் இயக்கும் ஒரு scenario முயற்சி `onTestRetry` உடன் முடிவடைகிறது, `onTestEnd`-ஐப் பெறுவதில்லை. ஒரு test-க்கான உங்கள் வேலையை `onTestEnd`-இலும், அத்தகைய முயற்சிக்கு `onTestRetry`-இலும் முடியுங்கள். Cucumber `onTestEnd`-ஐ அனுப்பாததால், இந்த வேலையை `onTestEnd`-இலும் `onTestPass` அல்லது `onTestFail`-இலும் செய்யும் reporter, இப்போது அதை 2 முறை செய்கிறது.

Cucumber மீண்டும் இயக்கும் முயற்சியில் தோல்வியடையும் step இப்போது `onTestFail`-ஐ அல்ல, `onTestRetry`-ஐ அழைக்கிறது. `onSuiteRetry`-ஐ அழைப்பதற்கு முன் WebdriverIO அந்த முயற்சியை `this.counts`-இலிருந்து நீக்குகிறது. [Custom Reporter](/docs/customreporter)-ஐப் பார்க்கவும்.

### Allure {#allure}

`@wdio/allure-reporter`-இல் உள்ள `addEnvironment(name, value)` நீக்கப்பட்டது. அதற்கு எந்த விளைவும் இல்லை. Allure reporter options-இல் [`reportedEnvironmentVars`](/docs/allure-reporter) மூலம் environment rows-ஐ அமைக்கவும்.

### JSON reporter {#json-reporter}

`state.failed` மீண்டும் முயற்சிக்கப்பட்ட test-இன் கடைசி முயற்சியை மட்டுமே எண்ணுகிறது. v9-இல், அது ஒவ்வொரு தோல்வியடைந்த முயற்சியையும் எண்ணியது. Mocha `retries`, `scenarioLevelReporter` உடன் Cucumber `retry` மற்றும் Vitest `retry` உடன், முந்தைய முயற்சிகள் `state: 'failed'` மற்றும் `retried: true` உடன் `suites[].tests`-இல் இருக்கின்றன: உங்கள் script tests-ஐ எண்ணும்போது அவற்றைத் தவிர்க்கவும். Step level-இல் Cucumber `retry` உடன், முந்தைய முயற்சிகள் கோப்பில் இல்லை. Vitest உடன், மீண்டும் முயற்சிக்கப்பட்ட முயற்சியின் hook, மற்றும் அதன் error அதன் test-இன் தோல்வியாக இருக்கும் hook, `state.failed`-இல் எண்ணப்படுவதில்லை.

### JUnit reporter {#junit-reporter}

ஒரு multi-remote run-இல், ஒரு test case-இன் `classname` மற்றும் `capabilities` property ஒவ்வொரு instance-ஐயும் அதன் browser-ஐயும் பெயரிடுகின்றன, எடுத்துக்காட்டாக `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. v9-இல், இந்தப் பகுதி காலியாக இருந்தது (`.a_test_case`). இந்த மதிப்புகள் மீதான filters-ஐப் புதுப்பிக்கவும். உங்கள் CI tool-இல் இந்த tests-இன் test history ஒருமுறை மீண்டும் தொடங்குகிறது.

### Cucumber JSON reporter {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` WebdriverIO repository-க்குள் [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter) ஆக மாற்றப்பட்டது. Community package v9-க்கு மட்டுமே: அது `@wdio/reporter` 9 மற்றும் `@wdio/logger` 9-ஐ நிறுவுகிறது.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` அப்படியே இருக்கிறது: அந்தப் பெயருக்கு WebdriverIO `@wdio/cucumberjs-json-reporter`-ஐ load செய்கிறது. உங்கள் step கோப்புகளில் imports-ஐ மாற்றவும்:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Options அப்படியே உள்ளன. JSON கோப்புகள் Cucumber JSON format-ஐ இன்னும் நெருக்கமாகப் பின்பற்றுகின்றன. அவற்றைப் படிக்கும் tools மற்றும் scripts-ஐச் சரிபாருங்கள்:

- Cucumber JSON format-இல் உள்ளது போல, scenario `id` என்பது `<feature id>;<scenario id>`, `Rule:`-இல் உள்ள scenario-க்கு `<feature id>;<rule id>;<scenario id>`. முன்பு, பகுதிகளுக்கு separator இல்லை.
- Cucumber JSON format-இல் உள்ளது போல, feature `id` `:` மற்றும் `/` போன்ற எழுத்துகளை வைத்திருக்கிறது (spaces மட்டுமே `-` ஆகின்றன). JSON கோப்புகளின் பெயர்கள் மாறுவதில்லை, ஆனால் 200 bytes-க்கு மேற்பட்ட feature பகுதி (எடுத்துக்காட்டாக பல non-ASCII எழுத்துகள்) வெட்டப்பட்டு ஒரு hash உடன் முடிகிறது (Linux ஒரு கோப்புப் பெயரில் 255 bytes-ஐ அனுமதிக்கிறது), `con` போன்ற Windows device பெயர் `_` உடன் தொடங்குகிறது.
- Cucumber JSON format-இல் உள்ளது போல, feature மற்றும் scenario `keyword` கோப்பின் keywords, எடுத்துக்காட்டாக `Scenario Outline` அல்லது `Fonctionnalité`. முன்பு, அவை எப்போதும் `Feature` மற்றும் `Scenario` ஆக இருந்தன.
- Scenarios மற்றும் steps-க்கு ஒரு `line` உள்ளது.
- Cucumber JSON format-இல் உள்ளது போல, tags `{ name, line }`; ஒரு scenario-வின் tags feature கோப்பின் வரியைப் பெறுகின்றன. முன்பு, அவை `location`, `id` அல்லது `astNodeId` (ஒவ்வொரு run-இலும் random) கொண்ட உள் Cucumber objects ஆக இருந்தன, ஒரு scenario-வின் tags-க்கு வரி இல்லை.
- Hooks என்பவை `hidden: true` கொண்ட, `name` இல்லாத steps. முன்பு, ஒரு hook-க்கு காலியான `name` இருந்தது.
- ஒரு doc string argument `{ content, line }`. முன்பு, அது doc string-இன் உரையாக இருந்தது.
- Cucumber தவிர்க்கும் hook (தோல்வியடைந்த hook-க்குப் பிறகு, அல்லது `'skipped'`-ஐத் திருப்பும் hook) `skipped` நிலையைக் கொண்டுள்ளது, `'pending'`-ஐத் திருப்பும் hook `pending`-ஐக் கொண்டுள்ளது, Cucumber JSON format-இல் உள்ளது போல. முன்பு, அவை `passed` ஆக இருந்தன.
- Cucumber JSON format-இல் உள்ளது போல, ambiguous step-இன் நிலை `ambiguous`, அதன் `error_message` பொருந்தும் step definitions-ஐப் பட்டியலிடுகிறது. முன்பு, அது காரணமின்றி `skipped`, அல்லது `cucumberOpts.failAmbiguousDefinitions` உடன் `failed` ஆக இருந்தது.
- Undefined step-இன் நிலை `undefined`. முன்பு, அது `failed`, அல்லது `cucumberOpts.ignoreUndefinedDefinitions` உடன் `pending` ஆக இருந்தது.
- Cucumber மீண்டும் இயக்கும் scenario (`cucumberOpts.retry`) அதன் கடைசி முயற்சியின் steps-ஐ மட்டுமே கொண்டுள்ளது. முன்பு, அது அனைத்து முயற்சிகளின் steps-ஐயும் கொண்டிருந்தது.
- `cucumberOpts.tagsInTitle` உடன், feature மற்றும் scenario பெயர்கள், ids மற்றும் கோப்புப் பெயர்களில் tags இல்லை.
- ஒரு worker பல feature கோப்புகளை இயக்கும்போது (grouped specs), reporter ஒவ்வொரு feature-க்கும் ஒரு கோப்பை எழுதுகிறது. முன்பு, அனைத்து scenarios-உம் முதல் feature-இன் கோப்பில் சென்றன.
- ஒரு multi-remote session-இல், metadata முதல் instance-இலிருந்து வருகிறது.

இவை முன்பு காணாமல் அல்லது தவறாக இருந்தன: `*` steps, `But` steps-இன் keyword, WebdriverIO `before` hook-இலிருந்து வரும் attachments, `text/plain` ஆக இணைக்கப்பட்ட object (அது `[object Object]` அல்ல, JSON உரை), மற்றும் `application/json` ஆக இணைக்கப்பட்ட JSON string (அது அப்படியே இருக்கிறது, இரண்டாவது முறை encode செய்யப்படுவதில்லை). Step keywords feature கோப்பின் `# language:` header-ஐப் பின்பற்றுகின்றன, பின்னர் `cucumberOpts.language` (`cucumberOpts.language` அமைக்கப்படாதபோது மட்டுமே reporter-இன் `language` option). `cucumberOpts.scenarioLevelReporter: true` உடன், reporter எந்தக் கோப்பையும் எழுதுவதில்லை, ஒரு எச்சரிக்கையை log செய்கிறது: format-க்கு steps தேவை.

### Video reporter {#video-reporter}

`wdio-video-reporter` WebdriverIO repository-க்குள் [`@wdio/video-reporter`](/docs/video-reporter) ஆக மாற்றப்பட்டது. Community package v9-க்கு மட்டுமே: அது `@wdio/reporter` 9 மற்றும் `@wdio/logger` 9-ஐ நிறுவுகிறது.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Community package ffmpeg-ஐத் தானே நிறுவியது. `@wdio/video-reporter` அவ்வாறு செய்வதில்லை: tests-ஐ இயக்கும் ஒவ்வொரு machine-இலும், CI மற்றும் Docker images-இலும் [ffmpeg-ஐ நிறுவுங்கள்](/docs/video-reporter#install-ffmpeg), அல்லது `ffmpegPath` option அல்லது `FFMPEG_PATH` environment variable-ஐ அமைக்கவும். ffmpeg இல்லாமல், reporter ஒரு எச்சரிக்கையை log செய்து எந்த video-வையும் உருவாக்குவதில்லை.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` அப்படியே இருக்கிறது: அந்தப் பெயருக்கு WebdriverIO `@wdio/video-reporter`-ஐ load செய்கிறது. `wdio-video-reporter`-இலிருந்து வரும் imports-ஐ `@wdio/video-reporter` என மாற்றவும். Options அப்படியே உள்ளன, இந்த மாற்றங்களுடன்:

- `snapshotCommands` W3C WebDriver endpoints-இன் கடைசிப் பகுதியைப் பயன்படுத்துகிறது. பழைய இயல்புநிலை `buttonup`, `moveto`, `keys` அல்லது `accept_alert` போன்ற JSON Wire Protocol பெயர்களையும் பட்டியலிட்டது. இந்தப் பெயர்கள் எந்த v10 command-உடனும் ஒருபோதும் பொருந்துவதில்லை. [இயல்புநிலைப் பட்டியலின்](/docs/video-reporter#snapshotcommands) பெயர்களைப் பயன்படுத்தவும், எடுத்துக்காட்டாக `actions`, `value` அல்லது `accept`.
- ஒரு WebDriver BiDi session-இல், reporter `url`, `back`, `forward`, `refresh` மற்றும் `actions`-க்குப் பிறகும் ஒரு frame-ஐ எடுக்கிறது.
- ஒரு WebDriver BiDi session-இல், reporter WebDriver BiDi மூலம் frames-ஐ எடுக்கிறது, அடுத்த command அதற்கு முந்தைய command-இன் frame-க்காகக் காத்திருக்கிறது (Chrome-இல் சுமார் 50 முதல் 70 ms), அதனால் ஒவ்வொரு frame-உம் அதன் command-இன் பக்கத்தைக் காட்டுகிறது. முன்பு, Chrome-இல், WebDriver BiDi navigation-இன் தொடக்கத்தில் எடுக்கப்பட்ட screenshot test-ஐ 10 விநாடிகள் காத்திருக்கச் செய்யக்கூடும்.
- ஒரு multi-remote session-இல், முதல் instance-இன் commands மட்டுமே ஒரு frame-ஐ எடுக்கின்றன. முன்பு, ஒவ்வொரு instance-இன் commands-உம் முதல் instance-இன் frame-ஐ எடுத்தன.
- ஒரு `GET` command பக்கத்தை மட்டுமே படிக்கிறது, அதனால் `recordAllActions` தவிர, அது எந்த frame-ஐயும் தருவதில்லை. முன்பு, `getUrl`, `getSize` அல்லது `getValue` ஒரு frame-ஐத் தந்தன, ஏனெனில் அவற்றின் endpoint-இன் கடைசிப் பகுதி (`url`, `rect`, `value`) `snapshotCommands`-இல் உள்ளது.
- Video கோப்புப் பெயர்களில் உள்ள தேதி ஒவ்வொரு machine-இலும் `YYYY-MM-DD--HH-MM-SS-mmm`. முன்பு, அது machine-இன் locale-ஐப் பயன்படுத்தியது.
- `videoFormat` `webm` (இயல்புநிலை) மற்றும் `mp4`-ஐ ஏற்றுக்கொள்கிறது. முன்பு, `videoFormat: 'default'` mp4 videos-ஐ உருவாக்கியது; இப்போது அது ஒரு எச்சரிக்கையை log செய்து webm videos-ஐ உருவாக்குகிறது. `videoFormat: 'mp4'`-ஐப் பயன்படுத்தவும்.
- Allure reporter உடன், video இல்லாத test இனி காலியான video attachment-ஐப் பெறுவதில்லை.

### HTML reporter {#html-reporter}

`wdio-html-nice-reporter` WebdriverIO repository-க்குள் [`@wdio/html-reporter`](/docs/html-reporter) ஆக மாற்றப்பட்டது. பழைய package v9-க்கு மட்டுமே.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Reporter பெயர் `html`. `reporters`-இல் உள்ள பெயரையும் imports-ஐயும் மாற்றவும்:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Options அப்படியே உள்ளன. இவற்றையும் மாற்றவும்:

- `ReportEvents` `@wdio/html-reporter`-இலிருந்து வருகிறது. இன்னும் `@rpii/wdio-report-events`-ஐப் பயன்படுத்தும் tests வேலை செய்கின்றன, ஏனெனில் இரண்டும் ஒரே events-ஐ அனுப்புகின்றன.
- Command line script `node_modules/@wdio/html-reporter/build/makeReport.js`. அது `node_modules/wdio-html-nice-reporter/lib/makeReport.js` ஆக இருந்தது.
- Cucumber உடன், report steps-ஐ அல்ல, scenarios-ஐ எண்ணுகிறது, மீண்டும் முயற்சிக்கப்பட்ட scenario-வின் கடைசி முயற்சியை மட்டுமே எண்ணுகிறது.
- `makeReport.js` script முழுமையான report-ஐ உருவாக்காதபோது exit code 1 உடன் முடிகிறது, அதனால் ஒரு CI step இப்போது தோல்வியடையக்கூடும். முன்பு, அது எப்போதும் 0 உடன் முடிந்தது. அது இப்போது அதன் folder argument-ஐப் பயன்படுத்துகிறது, report தலைப்பை மூன்றாவது argument ஆக எடுக்கிறது, `CI` அமைக்கப்பட்டிருக்கும்போது எந்த browser-ஐயும் திறப்பதில்லை.
- JSON கோப்புகளில் credentials இல்லை. `info` report பயன்படுத்தும் fields-ஐ மட்டுமே வைத்திருக்கிறது, `info.capabilities` browser, platform மற்றும் device-இன் பெயர்களை மட்டுமே வைத்திருக்கிறது. Suites-க்கு `hooksAndTests` இல்லை, `info.retry` என்பது spec கோப்பின் முயற்சி. இந்தக் கோப்புகளைப் படிக்கும் scripts-ஐச் சரிபாருங்கள்.

## `$` strict ஆனது {#-is-strict}

`$` இப்போது __சரியாக ஒரே__ element-ஐக் குறிக்கிறது. Selector ஒன்றுக்கு மேற்பட்ட elements-க்கு resolve ஆனால், முதல் பொருத்தத்தை அமைதியாகப் பயன்படுத்துவதற்குப் பதிலாக command ஒரு `StrictSelectorError`-ஐ எறிகிறது:

```js
// v9 — 12 buttons இருந்தாலும், முதல் button-ஐ click செய்கிறது
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

இது [Playwright locators](https://playwright.dev/docs/locators#strictness)-உடன் பொருந்துகிறது. Cypress வேறுபடுகிறது: அதன் queries பல elements-க்கு resolve ஆகலாம், இயல்பாக multi-element subject-ஐ நிராகரிப்பது [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) போன்ற action commands. அமைதியாகப் பல elements-க்கு resolve ஆகும் selector கிட்டத்தட்ட எப்போதும் ஒரு மறைந்த bug: அது இன்று வெற்றியடைகிறது, யாராவது பக்கத்தில் இரண்டாவது button-ஐச் சேர்த்தவுடன் தவறான element-உடன் தொடர்புகொள்கிறது.

இந்த விதி ஒரு chain-இன் ஒவ்வொரு படிக்கும் (`$('form').$('input')`) மற்றும் `$` ஏற்கும் ஒவ்வொரு selector வகைக்கும் பொருந்துகிறது — string selectors (shadow DOM-ஐ ஊடுருவுபவை உட்பட), JS functions, mobile selectors மற்றும் custom strategy references.

### என்ன மாறவில்லை {#what-did-not-change}

- `$$` இன்னும் பூஜ்ஜியம் அல்லது பல elements-ஐத் திருப்புகிறது.
- பிரத்யேக helper commands `custom$`, `shadow$` மற்றும் `react$` strict அல்ல — அவை இன்னும் அவற்றின் முதல் பொருத்தத்தைத் திருப்புகின்றன, அவற்றின் `$$` இணைகளும் அவ்வாறே.
- எதனுடனும் பொருந்தாத selector இன்னும் lazily-resolved element-ஐத் திருப்புகிறது, அதனால் `waitForExist` மற்றும் [auto-waiting](/docs/autowait) முன்பு போலவே நடந்துகொள்கின்றன.
- ஒரு element reference-ஐ அனுப்புவது, எ.கா. `$(await browser.getActiveElement())`, எப்போதும் ஒரே node-ஐக் குறிக்கிறது, ஒருபோதும் சரிபார்க்கப்படுவதில்லை.

### உங்கள் suite-ஐ எப்படி audit செய்வது {#how-to-audit-your-suite}

இதற்கு codemod இல்லை: இரண்டாவது பொருத்தம் bug-ஆ அல்லது வேண்டுமென்றேவா என்பதை நீங்கள் மட்டுமே சொல்ல முடியும். இரண்டு நடைமுறை அணுகுமுறைகள்:

1. __உங்கள் suite-ஐ இயக்குங்கள்.__ ஒவ்வொரு மீறலும் selector மற்றும் பொருத்தங்களின் எண்ணிக்கையுடன் error எறிகிறது, இது பொதுவாக அதை உடனே சரிசெய்யப் போதுமானது.
2. __பரந்த selectors-ஐ முன்கூட்டியே சரிபாருங்கள்.__ உங்கள் page objects-இல் உள்ள ஒவ்வொரு பொதுவான `$(...)`-க்கும், அது உண்மையில் எத்தனை elements-உடன் பொருந்துகிறது என்பதை print செய்யுங்கள்:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` மிகவும் பரந்தது
   ```

பின்னர் selector-ஐக் குறுக்குங்கள் — `$('button=Submit')` அல்லது `$('aria/Submit')` போன்ற user-facing query-ஐ நோக்கி இருப்பது சிறந்தது, [Selectors](/docs/selectors)-ஐப் பார்க்கவும் — அல்லது முதல் பொருத்தம் வேண்டும் என்பதை வெளிப்படையாகக் குறிப்பிடுங்கள்:

```js
await $('button[type="submit"]').click()
// ...அல்லது, முதலாவதே உண்மையில் நீங்கள் குறிப்பிடுவது என்றால்
await $$('button')[0].click()
```

### விலகுதல் (Opting out) {#opting-out}

ஒரு தனி query-க்கு:

```js
await $('button', { strict: false }).click()
```

முழுத் திட்டத்திற்கும், v9 நடத்தையை மீட்டெடுக்க:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

ஒரு element அது எப்படி query செய்யப்பட்டது என்பதை நினைவில் வைத்திருக்கிறது, அதனால் அதை மீண்டும் பெறுவது — stale element reference-க்குப் பிறகு, அல்லது `waitForExist` வழியாக — அசல் அழைப்பின் strictness-ஐ வைத்திருக்கிறது.

:::info

உள்ளே, ஒரு strict `$` `findElement`-க்குப் பதிலாக `findElements` request-ஐ அனுப்புகிறது, ஏனெனில் பொருத்தங்களை எண்ணுவதே விதியைச் செயல்படுத்த ஒரே வழி. இது எப்படியும் ஒரே round trip, ஆனால் `findElement` command-ஐ அடிப்படையாகக் கொண்ட custom services மற்றும் WebDriver mocks-க்கு இது தெரியும்.

:::

## Link text selectors {#link-text-selectors}

ஒரு WebDriver BiDi session-இல், WebDriver Classic-இல் உள்ளது போல, `=text` மற்றும் `*=text` இப்போது links-உடன் மட்டுமே பொருந்துகின்றன. v9-இல், ஒரு BiDi session-இல், அவை பிற elements-உடனும் பொருந்தின, எடுத்துக்காட்டாக அந்த உரை கொண்ட `<button>`. அத்தகைய selector இப்போது எந்த element-ஐயும் கண்டறிவதில்லை. வேறொரு element-க்கு, அதன் tag-ஐப் பெயரிடுங்கள் அல்லது அதன் accessible name-ஐப் பயன்படுத்துங்கள்:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save`-உம் வேலை செய்கிறது. [Selectors](/docs/selectors)-ஐப் பார்க்கவும்.

## `await`-க்கு முன் Element lists {#element-lists-before-await}

v10 முதல், `$$()` ஒரு [`ElementArray`](/docs/api/browser/$$)-ஐத் திருப்புகிறது: நீங்கள் `await` செய்யக்கூடிய ஒரு உண்மையான array. v9-இல், நீங்கள் await செய்யாத `$$()` ஒரு promise ஆக இருந்தது.

| `await`-க்கு முன் `$$('li')` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | functions | பட்டியல் load ஆகும் வரை functions |

பட்டியல் load ஆகும் வரை, `length` ஒரு promise, `[...list]`, `Array.from(list)` மற்றும் `for...of` `Cannot synchronously iterate over an element list that has not resolved yet` என்று error எறிகின்றன.

`custom$$`, `shadow$$` மற்றும் `react$$`-க்கும், ஒரு multi-remote browser-இல் உள்ள `$$()`-க்கும் இதுவே உண்மை. நீங்கள் await செய்யாத `$()` இன்னும் ஒரு promise.

`await` அதே பட்டியலை, load ஆனதாகவும் `then` இல்லாமலும் தருகிறது. அப்போது `length` ஒரு எண், `for...of`, `[...list]` மற்றும் `Array.from()` வேலை செய்கின்றன. `await`-க்கு முன், நீங்கள் `for await`, ஒரு index (`$$('li')[0]`), `at()`, `slice()` மற்றும் async iteration methods (`map`, `filter`, `forEach`, ...)-ஐப் பயன்படுத்தலாம். இந்த methods ஒரு promise-ஐத் தருகின்றன: ஒரு index-ஐப் படிப்பதற்கு முன் `filter()`-இன் முடிவை `await` செய்யுங்கள்.

`$$(selector)` பட்டியலின் முடிவைத் தாண்டிய index `undefined` அல்ல, `await`-க்குப் பிறகும் கூட. அது பட்டியல் அந்த index-ஐ அடையும் வரை காத்திருக்கும் ஒரு element, `await`-க்கு முன் `$$('li')[5]` செய்வது போல: `waitforTimeout`-க்குப் பிறகு, `isExisting()` `false`-ஐத் தருகிறது, `getText()` போன்ற command `Index out of bounds` என்று error எறிகிறது. v9-இல், `(await $$('li'))[5]` `undefined` ஆக இருந்தது. எனவே `if (list[5])` எப்போதும் true, `list.at(5)` ஒருபோதும் `undefined` அல்ல. காத்திருக்காத `length` உடன் index-ஐ ஒப்பிடுங்கள்:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

`await`-க்குப் பிறகு, ஒரு எதிர்மறை index, மற்றும் `slice()` அல்லது `filter()`-இலிருந்து வரும் பட்டியல், முடிவைத் தாண்டி `undefined`-ஐத் தருகின்றன. `await`-க்கு முன், 0 அல்லது அதற்கு மேற்பட்ட integer index கொண்ட `list[i]`, மற்றும் `at()`, ஒரு promise-ஐத் தருகின்றன, அது எப்போதும் truthy.

ஒரு மதிப்பு `Promise` ஆக இருக்கும்போது மட்டுமே அதை await செய்யும், அல்லது `await` இல்லாமல் `length`-ஐப் படிக்கும் code error எறிவதில்லை. அது ஒரு promise-ஐ நீளமாகப் படிக்கிறது: `list.length > 0` மற்றும் `for (let i = 0; i < list.length; i++)` போன்ற loop `false`-ஐப் பார்க்கின்றன, ஆனால் `if (list.length)` மற்றும் `list.length !== 0` `true`-ஐப் பார்க்கின்றன. எப்போதும் மதிப்பை `await` செய்யுங்கள். ஏற்கனவே load ஆன மதிப்பின் மீது `await` அந்த மதிப்பையே தருகிறது:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Legacy command signatures {#legacy-command-signatures}

v9 இன்னும் பழைய positional வடிவங்களை ஏற்றுக்கொண்டு எச்சரித்தது. v10 options object-ஐ மட்டுமே ஏற்றுக்கொள்கிறது.

v10 [codemod](https://github.com/webdriverio/codemod), மூன்றாவது argument ஒரு boolean ஆக இருக்கும்போது `addCommand` மற்றும் `overwriteCommand`-ஐயும், `getHTML(true)` மற்றும் `getHTML(false)`-ஐயும், filter ஒரு string அல்லது ஒரு-element array ஆக இருக்கும்போது `getCookies`-ஐயும் மீண்டும் எழுதுகிறது. ஒன்றுக்கு மேற்பட்ட பெயர்கள் கொண்ட `getCookies` அழைப்பு மாற்றமின்றி விடப்படுகிறது, ஏனெனில் ஒரு filter ஒரு பெயருடன் பொருந்துகிறது.

முதலில் codemod-ஐ நிறுவுங்கள். WebdriverIO அதைச் சார்ந்திருப்பதில்லை.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

TypeScript கோப்புகளுக்கு `--parser=tsx`-ஐப் பயன்படுத்தவும்.

### `addCommand` மற்றும் `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Boolean மூன்றாவது argument ஒரு TypeScript error. Runtime-இல் அது எறிகிறது:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` மற்றும் `instances` அதே options object-இல் இருக்க வேண்டும். ஒரு command-ஐ browser-உடன் இணைக்க மூன்றாவது argument-ஐ விடுங்கள்.

### `getCookies` {#getcookies}

String மற்றும் string-array filters நிராகரிக்கப்படுகின்றன. ஒரு [cookie filter object](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter)-ஐ அனுப்புங்கள். ஒரு அழைப்பு ஒரு பெயரை filter செய்கிறது; மற்றொரு பெயருக்கு மீண்டும் அழையுங்கள்.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

Arguments இல்லாத `getCookies()` இன்னும் பக்கத்திற்குத் தெரியும் ஒவ்வொரு cookie-ஐயும் திருப்புகிறது.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

Arguments இல்லாத `getHTML()` இன்னும் element-இன் சொந்த tag-ஐ உள்ளடக்குகிறது.

### `newWindow` {#newwindow}

`windowName` மற்றும் `windowFeatures` நீக்கப்பட்டன. அவை WebDriver Classic-க்கு மட்டுமே பொருந்தின. Command இன்னும் `type`-ஐ ஏற்றுக்கொள்கிறது:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

ஒரு tab-ஐத் திறக்க `type: 'tab'`-ஐப் பயன்படுத்தவும்.

ஒரு WebDriver BiDi session-இல், `newWindow()` புதிய [browsing context](/docs/api/browsingContext)-ஐத் திருப்புகிறது, அதற்கு மாறுவதில்லை. v9-இல் அது மாறியது. ஆகவே `newWindow()`-க்குப் பிறகு `browser.closeWindow()` இப்போது புதியதை அல்ல, முதல் tab-ஐ மூடுகிறது. புதிய tab-க்கான commands-ஐ `newWindow()` திருப்பும் context-இல் இயக்குங்கள், அந்த context-இல் `closeWindow()` மூலம் அதை மூடுங்கள்:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

TypeScript-இல், result type `WebdriverIO.BrowsingContext | { handle, type }`, ஏனெனில் ஒரு WebDriver Classic session window handle-ஐத் திருப்புகிறது. ஒரு BiDi session-இல், அதைக் குறுக்குங்கள்: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Browser முதல் tab-இலேயே இருக்கிறது. அதற்குத் திரும்பிச் சென்ற `switchWindow()` அழைப்பை நீக்குங்கள்: ஒரு BiDi session-இல் `switchWindow` error எறிகிறது. Browsing context மாதிரிக்கு [`switchToFrame`](#switchtoframe)-ஐப் பார்க்கவும்.

### `startActivity` {#startactivity}

Options object மட்டுமே ஏற்றுக்கொள்ளப்படுகிறது. `appWaitPackage`, `appWaitActivity`, மற்றும் `optionalIntentArguments` நீக்கப்பட்டன. அவை நீக்கப்பட்ட Appium HTTP endpoint-க்கு மட்டுமே பொருந்தின. `mobile: startActivity` அவற்றை ஏற்றுக்கொள்வதில்லை, அவற்றை அனுப்பினால் error எறியப்படும்.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## நீக்கப்பட்ட commands {#removed-commands}

`browser.throttle` மற்றும் deprecated `touchAction` commands நீக்கப்பட்டுள்ளன.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | Touch pointer உடன் [Actions API](/docs/api/browser/action), அல்லது mobile commands [`tap`](/docs/api/mobile/tap) மற்றும் [`swipe`](/docs/api/mobile/swipe) |

Actions API மூலம் ஒரு touch gesture:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## date, time, range மற்றும் color inputs-இல் `setValue` {#setvalue-on-date-time-range-and-color-inputs}

`range`, `date`, `datetime-local`, `month`, `week`, `time` அல்லது `color` வகை input-இல், `setValue` இப்போது மதிப்பை நேரடியாக அமைத்து `input` மற்றும் `change` events-ஐ மட்டுமே fire செய்கிறது. v9-இல், அது input-ஐ அழித்து keys-ஐ type செய்தது, அதனால் ஒரு தேதியின் format browser-இன் locale-ஐப் பின்பற்றியது.

Input-இன் format-இல் மதிப்பை அனுப்புங்கள். Browser parse செய்ய முடியாத மதிப்பு `The browser rejected the value "<value>" for this input, which keeps its previous value.` என்று error எறிகிறது, range input-இல் காலியான மதிப்பும் அவ்வாறே:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

தேதிக்கு `2026-10-04`, நேரத்திற்கு `14:30`, color-க்கு `#rrggbb` மற்றும் range-க்கு ஒரு எண்ணைப் பயன்படுத்தவும். இந்த inputs-இல் key events-க்காகக் காத்திருக்கும் app அல்லது test எதையும் பெறாது.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` நீக்கப்பட்டது. அது ஒரு local கோப்பை zip செய்து, WebDriver அல்லது WebDriver BiDi-இன் பகுதியல்லாத Selenium `file` endpoint-க்கு post செய்தது. [`element.setFiles()`](/docs/api/element/setFiles) மூலம் file input-ஐ அமைக்கவும்.

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles`-க்கு ஒரு BiDi session தேவை. Paths browser-ஆல் திறக்கப்படுகின்றன. Relative path `process.cwd()`-க்கு எதிராக resolve செய்யப்படுகிறது. Selenium Grid file staging v10-இன் பகுதியல்ல. ஒரு node-க்கு bytes-ஐ அனுப்ப `uploadFile`-ஐச் சார்ந்திருந்த suite, browser படிக்கக்கூடிய இடத்தில் கோப்பை வைத்து, பின்னர் `setFiles`-ஐ அழைக்க வேண்டும்.

ஒரு classic local session-இல், `element.setValue('/local/path')` local browser ஏற்கனவே பார்க்கக்கூடிய path-ஐ இன்னும் type செய்கிறது. நேரடியாக அழைக்கும் Grid பயனர்களுக்கு raw Selenium endpoint `browser.file()` ஆகவே இருக்கிறது.

## `executeAsync` {#executeasync}

`browser.executeAsync` மற்றும் `element.executeAsync` நீக்கப்பட்டன. [`execute`](/docs/api/browser/execute)-க்கு ஒரு `async` function-ஐ அனுப்புங்கள். Function-இன் return மதிப்பு, திருப்பப்பட்ட promise உட்பட, command result ஆகும். `script` timeout இன்னும் பொருந்துகிறது, WebDriver BiDi session-இலும் கூட: நீண்ட நேரம் இயங்கும் script `script timeout` error உடன் தோல்வியடைகிறது. [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout)-ஐ விட (இயல்பாக 180 விநாடிகள்) நீண்ட `script` timeout-க்கு, இரண்டையும் அதிகரிக்கவும்.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

WebDriver `done` callback-ஐ விடுங்கள். அந்த callback-ஐ அதன் கடைசி argument ஆக எதிர்பார்த்த string script அதற்குப் பதிலாக ஒரு promise-ஐத் திருப்ப வேண்டும். Runtime-இல், `executeAsync` ஒரு function அல்ல.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` இனி ஒரு public command அல்ல.

ஒரு WebDriver BiDi session-இல், `switchFrame` மற்றும் `switchWindow` error எறிகின்றன. ஒரு tab, ஒரு window, மற்றும் ஒரு frame என்பவை நீங்கள் வைத்திருக்கும் `WebdriverIO.BrowsingContext`. `browser.url()` session-இன் ஆரம்ப top-level context-ஐ navigate செய்து அதைத் திருப்புகிறது. `browser.newWindow()` புதிய context-ஐத் திருப்புகிறது, அதற்கு மாறுவதில்லை. `context.frame()` ஒரு child frame-ஐத் திருப்புகிறது. `context.parent` என்பது நீங்கள் அதைத் திறந்த frame.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` என்பது document URL string. வைத்திருக்கும் context-ஐ `context.navigate(url)` மூலம் navigate செய்யுங்கள். `browser.url()`-இலிருந்து வரும் load metadata `context.request`.

ஒரு Classic session-இல், element உடன், அல்லது top frame-க்கு `null` உடன், `switchFrame`-ஐத் தொடர்ந்து அழையுங்கள். அங்கு string அல்லது function நிராகரிக்கப்படுகிறது.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

JSON Wire Protocol key `page load` நிராகரிக்கப்படுகிறது. `pageLoad`-ஐப் பயன்படுத்தவும்.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` மற்றும் `script` மாறவில்லை.

## Multi-remote instance அணுகல் {#multi-remote-instance-access}

ஒரு multi-remote browser இனி ஒவ்வொரு session-ஐயும் அதன் சொந்த property ஆகச் சேமிப்பதில்லை. ஒரு multi-remote element-க்கும் இதுவே உண்மை. ஒரு session-ஐ அணுக `getInstance` மற்றும் `select` பயன்படுகின்றன.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteBrowser`-க்கு `myChromeBrowser: WebdriverIO.Browser`-ஐச் சேர்க்கும் TypeScript augmentation இனி ஒரு runtime property-உடன் பொருந்துவதில்லை. அந்த augmentation-ஐ நீக்கி `getInstance`-ஐ அழையுங்கள்.

Testrunner மற்றும் `injectGlobals` இயக்கத்தில் இருக்கும்போது, instance பெயர் இன்னும் ஒரு global (`myChromeBrowser.url(...)`). அந்த global தனி session. அது `browser.myChromeBrowser` அல்ல.

Command results capability வரிசையிலேயே இருக்கின்றன: முதல் entry capabilities object-இல் உள்ள முதல் key-க்கு உரியது.

ஒரு multi-remote browser-இல் `browser.$$()` ஒரு சாதாரண `MultiRemoteElement[]` அல்ல, `WebdriverIO.MultiRemoteElementArray`-ஐத் திருப்புகிறது. அது இன்னும் ஒரு array, அதனால் `elements[0]` போன்ற index read தொடர்ந்து வேலை செய்கிறது.

அதன் `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` மற்றும் `reduce` methods, `WebdriverIO.ElementArray`-இல் உள்ளது போல async, `await`-க்குப் பிறகும் ஒரு promise-ஐத் திருப்புகின்றன. `custom$$()`, `react$$()` மற்றும் `shadow$$()` திருப்பும் பட்டியல்களுக்கும் இதுவே உண்மை. v9-இல் இவை ஒரு சாதாரண array-இன் sync methods:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` மற்றும், ஒரு element-இல், `shadow$()`, `nextElement()`, `previousElement()` மற்றும் `parentElement()`, `$()` செய்வது போல ஒரு `WebdriverIO.MultiRemoteElement`-ஐத் திருப்புகின்றன. v9-இல் அவை ஒரு சாதாரண array-இல் ஒவ்வொரு instance-க்கும் ஒரு element-ஐத் திருப்பின. ஒரு browser-இன் element-ஐ `getInstance` மூலம் படியுங்கள்:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` மற்றும், ஒரு element-இல், `shadow$$()`, `$$()` செய்வது போல ஒரு `WebdriverIO.MultiRemoteElementArray`-ஐத் திருப்புகின்றன. v9-இல் அவை ஒரு சாதாரண array-இல் ஒவ்வொரு instance-க்கும் ஒரு பட்டியலைத் திருப்பின. ஒவ்வொரு entry-உம் ஒவ்வொரு instance-ஐயும் அணுகுகிறது. குறைவான elements-ஐக் கண்டறியும் instance-க்கு அந்த index-இல் element இல்லை:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.Element['selector']` போல, `WebdriverIO.MultiRemoteElement['selector']` `Selector` type-ஐக் கொண்டுள்ளது. v9-இல் அது `string` type-ஐக் கொண்டிருந்தது, ஆனால் மதிப்பு ஒரு function அல்லது custom strategy reference ஆகவும் இருக்கலாம். அதை string ஆகப் பயன்படுத்தும் TypeScript code, எடுத்துக்காட்டாக `element.selector.includes('…')`, முதலில் type-ஐச் சரிபார்க்க வேண்டும்.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` மற்றும் `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` நீக்கப்பட்டுள்ளன. `select()` எப்போதும் கிடைக்கிறது, `$$()` எப்போதும் மேலே உள்ள element array-ஐத் திருப்புகிறது. இரண்டு variables-ஐயும் நீக்குங்கள்.

## Binary mock responses {#binary-mock-responses}

`mock.respond()` மற்றும் `mock.respondOnce()` `Uint8Array` மற்றும் `ArrayBuffer` payloads-ஐ ஏற்றுக்கொள்கின்றன, global `Buffer` இல்லாத component tests-இல் polyfill செய்யப்பட்ட `Buffer` உட்பட.

`mock.getBinaryResponse()` இப்போது `Uint8Array | null` என type செய்யப்பட்டுள்ளது. அது Node.js-இல் இன்னும் `Buffer`-ஐத் திருப்புகிறது, ஆனால் browser-இல் `Uint8Array`-ஐத் திருப்புகிறது. Node.js-இல் Buffer-குறிப்பிட்ட methods-ஐப் பயன்படுத்த, முதலில் non-null முடிவை மாற்றுங்கள்:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Multi-remote network mocks {#multi-remote-network-mocks}

ஒரு multi-remote browser-இல் `browser.mock()` mocks-இன் array-ஐ அல்ல, ஒரு `WebdriverIO.MultiRemoteMock`-ஐத் திருப்புகிறது. `respond`, `restore`, மற்றும் பிற mock methods ஒவ்வொரு instance-இலும் இயங்குகின்றன. ஒரு browser-க்கான mock-இலிருந்து பிடிக்கப்பட்ட requests-ஐப் படியுங்கள். Global `WebdriverIO` namespace-இலிருந்து `WebdriverIO.MultiRemoteMock` type-ஐப் பயன்படுத்தவும்.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

பெயர் `instances`-இல் ஒன்றாக இல்லாதபோது `getInstance` `Multi-remote object has no instance named "<name>"` என்று error எறிகிறது. `browser.select('myFirefoxBrowser', 'myChromeBrowser')`-இலிருந்து வரும் mock அந்த instances-ஐ அந்த வரிசையில் பட்டியலிடுகிறது, இது `browser.instances`-இலிருந்து வேறுபடலாம். `mocks[0]` ஒரு குறிப்பிட்ட browser என்று கருதாதீர்கள்.

## Backend-ஐத் தவிர்க்கும் Mock responses {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` backend-ஐ அழைப்பதில்லை. v9-இல், `statusCode` அல்லது `responseHeaders`-இலும் filter செய்த mock அந்த filter-ஐப் புறக்கணித்து ஒவ்வொரு பொருந்தும் request-க்கும் பதிலளித்தது. v10-இல், `respond()` மற்றும் `respondOnce()` error எறிகின்றன, ஏனெனில் அந்த filters-ஐ backend response-இலிருந்து மட்டுமே தீர்மானிக்க முடியும்.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Filter-ஐ வைத்திருக்க, `fetchResponse`-ஐ விடுங்கள், அப்போது mock response-ஐப் பெற்று, status அல்லது headers-ஐச் சரிபார்த்து, பின்னர் body-ஐ மாற்றுகிறது.

## Mocks மற்றும் `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` பழைய session-இன் mocks-ஐ restore செய்கிறது. அவை requests-க்குப் பதிலளிப்பதை நிறுத்துகின்றன, அவற்றின் `calls` அழிக்கப்படுகின்றன, அவற்றின் மீது `respond()`, `abort()` அல்லது `request()` `This can't be done on restored mock` என்று error எறிகின்றன. v9-இல், reload-க்குப் பிறகும் `calls` படிக்கக்கூடியதாக இருந்தது. Reload-க்கு முன் `calls`-ஐப் படியுங்கள், அதன் பிறகு mocks-ஐ மீண்டும் உருவாக்குங்கள்.

## Element references {#element-references}

Element ids W3C WebDriver key `element-6066-11e4-a52e-4f735466cecf`-ஐயும் `elementId` property-ஐயும் பயன்படுத்துகின்றன. JSON Wire Protocol field `ELEMENT` இனி element contract-இன் பகுதியல்ல.

`WebdriverIO.Element` இனி `ELEMENT`-ஐ அறிவிப்பதில்லை. Element instances ஏற்கனவே வெளிப்படுத்தும் `element.elementId`-ஐப் படியுங்கள்.

`browser.execute`, மற்றும் ஒரு element-ஐப் பக்கத்திற்குள் அனுப்பும் built-in scripts (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView`, மற்றும் பிறவை), W3C reference-ஐ மட்டுமே அனுப்புகின்றன:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

`{ ELEMENT: '...' }`-ஐ மட்டுமே கொண்ட find-element body ஒரு element அல்ல. W3C key-ஐச் சேர்க்கவும். இரண்டு keys-உம் இருந்தால், WebdriverIO W3C id-ஐப் பயன்படுத்துகிறது.

Jasmine ஒரு chained `$()` முடிவை `toJSON` வழியாக print செய்கிறது. அந்த மதிப்பு அதே W3C reference, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

WebDriver BiDi உடன், ஒரு `NodeList`-ஐ (எடுத்துக்காட்டாக `querySelectorAll`-இலிருந்து) அல்லது ஒரு `HTMLCollection`-ஐ (எடுத்துக்காட்டாக `element.children`) திருப்பும் script, WebDriver Classic செய்வது போல, இப்போது element references-இன் பட்டியலைத் தருகிறது. v9-இல் அது raw BiDi மதிப்புகளைத் தந்தது, அதனால் `browser.execute` elements அல்லாத objects-ஐத் திருப்பியது, `querySelectorAll(...)`-ஐத் திருப்பிய `custom$` அல்லது `custom$$` strategy எந்த element-ஐயும் கண்டறியவில்லை. `Array.from(document.querySelectorAll(...))` போன்ற workaround இன்னும் வேலை செய்கிறது, நீங்கள் அதை நீக்கலாம்:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## React selectors {#react-selectors}

`react$` மற்றும் `react$$` இப்போது `createRoot` அல்லது `ReactDOM.render` உடன் தொடங்கும் app-க்கு, React 16 முதல் 19 வரை வேலை செய்கின்றன. முன்பு, `browser.react$` மற்றும் `browser.react$$` React 18 மற்றும் அதற்குப் பிந்தையவற்றில் தோல்வியடைந்தன (`Could not find the root element of your application`), ஒவ்வொரு பதிப்பிலும் ஒரு முடிவு கடைசி update-க்கு முந்தைய render-இலிருந்து வரக்கூடும், அதனால் state மாற்றம் சேர்த்த component கண்டறியப்படவில்லை.

React இன்னும் root-ஐ render செய்யாத பக்கத்தில், commands தோல்வியடைவதற்கு முன் அதற்காக 5 விநாடிகள் வரை இப்போது காத்திருக்கின்றன. முன்பு, அவை உடனடியாகத் தோல்வியடைந்தன, அதனால் தாமதமாகத் தொடங்கிய app கண்டறியப்படவில்லை.

Commands இனி [resq](https://github.com/baruchvlz/resq) library-ஐப் பயன்படுத்துவதில்லை, WebdriverIO இனி அதை நிறுவுவதில்லை. Selector விதிகள் மாறவில்லை ([React Selectors](/docs/selectors#react-selectors)-ஐப் பார்க்கவும்), இந்த விதிவிலக்குகளுடன்:

- `props` மற்றும் `state` இரண்டும் கொண்ட `react$` இரண்டுடனும் பொருந்தும் component-ஐக் கண்டறிகிறது. முன்பு, `state`-உம் கொடுக்கப்பட்டபோது அது `props`-ஐப் புறக்கணித்தது.
- `react$$` ஒவ்வொரு DOM node-ஐயும் ஒருமுறை தருகிறது. முன்பு, சில browsers-இல் ஒரு higher-order component மற்றும் அதன் child ஒரே element-ஐ இருமுறை தந்தன.
- ஒரு fragment-ஐக் கொண்ட fragment ஒரு தட்டையான nodes பட்டியலைத் தருகிறது. முன்பு, `react$` ஒரு பட்டியலைத் திருப்பக்கூடும்.
- `null` மதிப்பு கொண்ட filter வேலை செய்கிறது. முன்பு, அது `Cannot convert undefined or null to object` என்று தோல்வியடைந்தது.
- Element scope இல்லாமல், commands பக்கத்தின் அனைத்து React roots-ஐயும், document வரிசையில், பிற roots-க்குள் உள்ள roots மற்றும் open shadow roots-இல் உள்ள roots உட்பட, தேடுகின்றன. `react$` முதல் பொருத்தத்தைத் தருகிறது. முன்பு, அவை முதல் root-ஐ மட்டுமே தேடின, React இன்னும் render செய்யாத அல்லது unmount செய்த ஒன்றையும் கூட, shadow roots-ஐத் தேடவில்லை. ஒன்றுக்கு மேற்பட்ட root கொண்ட பக்கத்தில், `react$$` இப்போது அதிக elements-ஐத் தரக்கூடும்: ஒரு root-ஐ மட்டும் தேட, அதன் container-இல் command-ஐ அழையுங்கள், எடுத்துக்காட்டாக `$('#root').react$$('MyComponent')`.
- மற்றொரு root-க்குள் உள்ள root-இன் container-இல், commands உள் root-ஐத் தேடுகின்றன. முன்பு, அவை வெளி root-ஐத் தேடின.
- ஒரு frame-இன் browsing context-இலும், ஒரு frame-இன் element-இலும், commands வேலை செய்கின்றன. முன்பு, context command `this.executeScript is not a function` என்றும், element command `Could not find instance of React in given element` என்றும் தோல்வியடைந்தன.

உள் script `webdriverio/scripts/resq` நீக்கப்பட்டது.

## Component testing {#component-testing}

`@wdio/browser-runner` `@vitest/spy` 5-இலிருந்து (முன்பு 3) `fn`, `spyOn` மற்றும் mock types-ஐ re-export செய்கிறது. உங்கள் code `new` உடன் அழைக்கும் mock-க்கு `function` அல்லது `class` implementation தேவை. Arrow function `is not a constructor` என்று error எறிகிறது, mock `new` உடன் அழைக்கப்படும்போது `mockReturnValue` error எறிகிறது.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

பிற spy மாற்றங்களுக்கு, [Vitest migration guide](https://vitest.dev/guide/migration)-ஐப் பார்க்கவும்.

## Puppeteer {#puppeteer}

`webdriverio` Puppeteer 25 உட்பட `puppeteer-core` `>=24 <26`-ஐ ஏற்றுக்கொள்கிறது. `getPuppeteer()` மற்றும் `@wdio/lighthouse-service` அந்த வரிசைக்கு எதிராக test செய்யப்படுகின்றன.

## ESLint {#eslint}

`eslint-plugin-wdio`-க்கு ESLint 10 தேவை. ESLint 9 2026-08-06 அன்று [end of life](https://eslint.org/version-support/)-ஐ அடைந்தது, இனி ஆதரிக்கப்படுவதில்லை. TypeScript உடன், `typescript-eslint` 8.56.0 அல்லது அதற்குப் பிந்தையதைப் பயன்படுத்தவும்.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` flat config `flat/recommended`-ஐ மட்டுமே export செய்கிறது. eslintrc பெயர் `plugin:wdio/recommended` நீக்கப்பட்டது.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

`typescript-eslint` package நிறுவப்பட்டிருக்கும்போது, recommended config `wdio/await-expect`-க்குப் பதிலாக type-aware `wdio/no-floating-promise` rule-க்கு மாறுகிறது. `@typescript-eslint/eslint-plugin`-ஐ மட்டும் நிறுவுவது போதாது.

```sh
npm install --save-dev typescript typescript-eslint
```

அந்த mode-இல், config அது பொருந்தும் ஒவ்வொரு கோப்பையும் TypeScript project service மூலம் parse செய்கிறது. அதை TypeScript கோப்புகளுக்கு வரம்பிடுங்கள், அவை ஒரு `tsconfig.json`-இன் பகுதியாக இருப்பதை உறுதிசெய்யுங்கள்:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

TypeScript project-இல் இல்லாத, பொருந்திய JavaScript கோப்பு, `wdio.conf.js` போன்றது, "was not found by the project service" என்று தோல்வியடைகிறது. JavaScript கோப்புகளையும் lint செய்ய, `"allowJs": true` என அமைத்து, `tsconfig.json`-இல் `include`-இல் அவற்றைச் சேர்த்து, pattern-ஐ `**/*.{js,mjs,cjs,ts,mts,cts,tsx}` என விரிவுபடுத்துங்கள்.

## Custom frameworks {#custom-frameworks}

Custom framework adapter-இல் உள்ள `setupExpect` இனி matchers-இன் `Map`-ஐ ஏற்றுக்கொள்வதில்லை, runner இனி matchers object-க்கு `entries` method-ஐச் சேர்ப்பதில்லை. `Object.entries(wdioMatchers)` மூலம் iterate செய்யுங்கள்.

## Firefox profile {#firefox-profile}

`@wdio/firefox-profile-service` இனி `legacy`-ஐ ஒரு service option ஆகக் கருதுவதில்லை. அந்த flag Firefox 55 மற்றும் அதற்கு முந்தையவற்றுக்கு மட்டுமே பொருந்தியது. அதை நீக்குங்கள். மீதமுள்ள `legacy: true` profile-இல் `legacy` என்ற பெயருள்ள preference ஆக எழுதப்படுகிறது.

## Shared store service {#shared-store-service}

`@wdio/shared-store-service`-இன் `get`, `getValue` மற்றும் `getValueFromPool` சேமிக்கப்பட்ட `null`-ஐ `null` ஆகத் திருப்புகின்றன. v9-இல், அவை `undefined`-ஐத் திருப்பின. இல்லாத key-க்கு `get` மற்றும் `getValue` இன்னும் `undefined`-ஐத் திருப்புகின்றன. `set(key, null)` மூலம் ஒரு மதிப்பை அழித்தால், `null`-ஐயும் சரிபாருங்கள்.

## WebDriver protocol {#webdriver-protocol}

ஒவ்வொரு session-உம் ஒரு [W3C WebDriver](https://w3c.github.io/webdriver/) session. WebdriverIO JSON Wire Protocol அல்லது Mobile JSON Wire Protocol-ஐப் பேசுவதில்லை. v9 அந்த commands-ஐ நீக்கியது. அந்த protocols பயன்படுத்திய response envelope-ஐயும் v10 கைவிடுகிறது, அதனால் இன்னும் அதைத் திருப்பும் server ஒரு session-ஐத் தொடங்க முடியாது.

`browser.isW3C` நீக்கப்பட்டது, worker `sessionStarted` message-இல் முன்பு அனுப்பப்பட்ட மதிப்பு உட்பட. `attach`-க்கு `isW3C`-ஐ அனுப்புவது புறக்கணிக்கப்படுகிறது. BiDi command set client-இலேயே இருக்கிறது. ஒரு live BiDi இணைப்பு இன்னும் `webSocketUrl`-ஐச் சார்ந்துள்ளது.

### BiDi-இல் `browser.back()` மற்றும் `browser.forward()` {#browserback-and-browserforward-on-bidi}

அழைப்பு இடங்கள் `await browser.back()` மற்றும் `await browser.forward()` ஆகவே இருக்கின்றன. எந்த command-உம் argument எடுப்பதோ மதிப்பைத் திருப்புவதோ இல்லை.

ஒரு BiDi session-இல் இந்த commands top-level browsing context-இல் `delta` `-1` அல்லது `1` உடன் `browsingContext.traverseHistory`-ஐ அழைக்கின்றன, பின்னர் `pageLoadStrategy` map செய்யும் document readiness-க்காகக் காத்திருக்கின்றன. `none` traversal command ஏற்றுக்கொள்ளப்படும்போது திரும்புகிறது. `eager` `browsingContext.domContentLoaded`-க்காகக் காத்திருக்கிறது. இயல்புநிலையான `normal`, `browsingContext.load`-க்காகக் காத்திருக்கிறது. Back-forward cache restore அந்த events-ஐ வெளியிடுவதில்லை; committed document-இன் `readyState` ஏற்கனவே strategy-உடன் பொருந்தும்போது command திரும்புகிறது. காத்திருப்பு session page-load timeout-ஐப் பயன்படுத்துகிறது (`timeouts.pageLoad`, அமைக்கப்படாதபோது 300000 ms). Classic sessions இன்னும் `POST /session/:sessionId/back` மற்றும் `POST /session/:sessionId/forward`-க்கு post செய்கின்றன.

காணாமல் போன history entry இன்னும் reject செய்கிறது. BiDi-இல் message `browsingContext.traverseHistory`-இலிருந்து வருகிறது, classic WebDriver error உரைக்குப் பதிலாக `no such history entry`-ஐக் கொண்டுள்ளது. எதிர்பார்க்கப்பட்ட readiness-ஐ ஒருபோதும் அடையாத traversal `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` அல்லது `browsingContext.load` உடன் reject செய்கிறது.

### New session response {#new-session-response}

Create Session W3C body-ஐத் திருப்ப வேண்டும். WebdriverIO `value.sessionId` மற்றும் `value.capabilities`-ஐப் படிக்கிறது:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

JSON Wire Protocol body நிராகரிக்கப்படுகிறது. அந்த body `sessionId` மற்றும் `status`-ஐ `value`-க்கு அடுத்து வைக்கிறது, capabilities-ஐ `value`-க்குள்ளேயே வைக்கிறது:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

அப்போது session உருவாக்கம் `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` என்று error எறிகிறது. `value.sessionId` இருந்தாலும், `value.capabilities` காணாமல் போனால் அதே error எழுப்பப்படுகிறது.

உங்கள் config-இல் உள்ள தட்டையான capability object இன்னும் செல்லுபடியானது. Request-ஐ அனுப்புவதற்கு முன் WebdriverIO `{ browserName: 'chrome' }`-ஐ `alwaysMatch`-க்குள் wrap செய்கிறது. W3C capability set-க்கு வெளியே உள்ள keys உடன் கலந்த vendor-prefixed keys இன்னும் நிராகரிக்கப்படுகின்றன. Vendor settings-ஐ `sauce:options`, `bstack:options`, `appium:options`, அல்லது மற்றொரு prefixed key-இல் வையுங்கள்.

### Command responses {#command-responses}

ஒரு command result `{ "value": … }`. `value`-இல் `error` இல்லாத HTTP 200 வெற்றி. காணாமல் போன element என்பது `value.error` `"no such element"` என அமைக்கப்பட்ட HTTP 404, இது இன்னும் lazy element lookup-ஐ அனுமதிக்கிறது. Body-இல் உள்ள numeric `status` புறக்கணிக்கப்படுகிறது, `status: 0` மற்றும் பழைய `status: 7` ("no such element") code உட்பட. அதற்குப் பதிலாக W3C error object-ஐ அனுப்புங்கள்.

`session not created`, `timeout`, `script timeout`, `javascript error` அல்லது `unknown command` போன்ற பெரும்பாலான சரியான W3C errors மீண்டும் முயற்சிக்கப்படுவதில்லை. v9-இல், WebdriverIO இந்த requests-ஐ [`connectionRetryCount`](/docs/configuration#connectionretrycount) முறை வரை மீண்டும் அனுப்பியது. அந்த option இன்னும் network தோல்விகள், retryable HTTP status codes மற்றும் `unknown error`-க்குப் பொருந்துகிறது. ஒரு Grid அல்லது cloud service குறுகிய நேரத்திற்கு session-ஐ மறுக்க முடிந்தால், [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis)-ஐப் பயன்படுத்தவும்.

Export செய்யப்பட்ட error type `JSONWPCommandError` இப்போது `SessionRequestError`.

### Servers {#servers}

WebdriverIO இயங்கும் drivers ஏற்கனவே client இணைப்பில் W3C-ஐப் பேசுகின்றன:

- Chrome 75 முதல் ChromeDriver இயல்பாக W3C. Chromium-based Edge அதனுடன் பொருந்துகிறது. தற்போதைய ChromeDriver இன்னும் `goog:chromeOptions.w3c: false`-ஐ ஏற்றுக்கொள்கிறது, இது அந்த ஒரு session-ஐ legacy protocol-க்கு மாற்றுகிறது. WebdriverIO அந்த மாற்றத்தை ஆதரிப்பதில்லை.
- geckodriver மற்றும் Apple-இன் safaridriver W3C-only. `platformName` அல்லது `browserVersion`-ஐ விடும் Safari response இன்னும் W3C.
- Selenium 4 மற்றும் Grid 4 W3C-ஐப் பேசுகின்றன. Grid 4.9-இல் JSON Wire Protocol-ஐ மொழிபெயர்ப்பதை நிறுத்தியது.
- Appium 2 JSON Wire Protocol மற்றும் Mobile JSON Wire Protocol-ஐக் கைவிட்டது. Appium 3 மீதமுள்ள parameter வடிவங்களையும் கைவிட்டது. v10-க்கு Appium 3 தேவை, கீழே விவரிக்கப்பட்டுள்ளது. `setWindowRect`-ஐ விடும் mobile session இன்னும் W3C; அந்த capability என்பது device ஒரு window-ஐ resize செய்ய முடியாது என்று பொருள்.

இந்த servers இன்னும் JSON Wire Protocol-ஐப் பேசுகின்றன, ஆதரிக்கப்படவில்லை: Selenium 3, PhantomJS, EdgeHTML (`--jwp`), மற்றும் நேரடியாக இணைக்கப்பட்ட WinAppDriver. Appium Windows driver W3C client ஆக ஆதரிக்கப்படுகிறது. அது commands-ஐ WinAppDriver-க்கு மொழிபெயர்க்கிறது, Get Element Property-ஐ attribute endpoint-க்கு உட்பட. WebdriverIO-வை WinAppDriver-இன் port-க்கு அல்ல, Appium-க்குச் சுட்டுங்கள்.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) அந்த servers-ஐ v10 உடன் வேலை செய்ய வைப்பதில்லை. Session startup-க்கு இன்னும் மேலே உள்ள W3C body தேவை, command results இன்னும் numeric `status`-ஐப் புறக்கணிக்கின்றன. அந்த server இன்னும் தேவைப்பட்டால் WebdriverIO 9-இலேயே இருங்கள்.

`webdriver.remote.sessionid` இனி Selenium standalone session-ஐக் குறிப்பதில்லை. Selenium Grid 4 இன்னும் `se:cdp`-இலிருந்து கண்டறியப்படுகிறது.

`page load` timeout key [`setTimeout`](#settimeout)-இன் கீழ் விவரிக்கப்பட்டுள்ளது. Element ids [Element references](#element-references)-இன் கீழ் விவரிக்கப்பட்டுள்ளன. Desktop-இல், `[name="..."]` ஒரு CSS selector. `name` locator strategy mobile sessions-க்கு இருக்கிறது.

## Appium {#appium}

WebdriverIO 10-க்கு **Appium 3** மற்றும் தற்போதைய அதிகாரப்பூர்வ drivers (UiAutomator2, XCUITest, Espresso, Windows, Mac2, மற்றும் பல) தேவை. Appium 1.x மற்றும் 2.x ஆதரிக்கப்படவில்லை. Server-ஐ upgrade செய்ய முடியாவிட்டால் WebdriverIO 9-இலேயே இருங்கள்.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` `>=3` கொண்ட optional `appium` peer-ஐ அறிவிக்கிறது, பழைய server-ஐத் தொடங்க மறுக்கிறது. Appium காணாமல் இருக்கும்போது அல்லது 3-ஐ விடப் பழையதாக இருக்கும்போது `create-wdio` `appium@^3`-ஐ நிறுவுகிறது.

இன்னும் Appium 2-ஐ வெளிப்படுத்தும் cloud vendors-க்கு Appium 3 image தேவை, அல்லது நீங்கள் WebdriverIO 9-இலேயே இருக்க வேண்டும்.

### Mobile commands இனி HTTP-க்கு fall back செய்வதில்லை {#mobile-commands-no-longer-fall-back-to-http}

v9-இல், பல mobile helpers `browser.execute('mobile: …')`-ஐ முயற்சித்து, unknown-method error-இல், நீக்கப்பட்ட Appium HTTP endpoint-க்கு fall back செய்தன. v10-இல் அந்த fallback நீக்கப்பட்டது: அதே error Appium 3-க்கு upgrade செய்யச் சொல்கிறது. WebdriverIO mobile commands (`browser.lock()`, `browser.shake()`, …) அல்லது நேரடியாக `browser.execute('mobile: …')`-ஐ விரும்புங்கள்.

### நீக்கப்பட்ட protocol commands {#removed-protocol-commands}

Appium 3 [பல deprecated base-driver endpoints-ஐ நீக்கியது](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). அந்த routes-இல் பெரும்பாலானவற்றுக்கு WebdriverIO இனி client methods-ஐ வெளிப்படுத்துவதில்லை (எடுத்துக்காட்டாக `appiumLock`, `touchPerform`, மற்றும் Mobile JSON Wire Protocol map). அதற்குப் பதிலாக W3C Actions, தொடர்புடைய mobile command, அல்லது driver `mobile:` execute method-ஐப் பயன்படுத்தவும்.

### Appium `--allow-insecure` scope {#appium---allow-insecure-scope}

Appium 3-க்கு `--allow-insecure` features-இல் driver அல்லது `*` scope prefix தேவை, எடுத்துக்காட்டாக `uiautomator2:adb_shell` அல்லது `*:adb_shell`.

### Prefix இல்லாத Appium capabilities இனி Appium session-ஐத் தேர்ந்தெடுப்பதில்லை {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`appium:` prefix இல்லாத `automationName`, `deviceName`, மற்றும் `appiumVersion` இனி browser driver-ஐத் தவிர்த்து Appium service-ஐ இணைக்குமாறு WebdriverIO-க்குச் சொல்வதில்லை. Prefixed capability-ஐப் பயன்படுத்தவும், அல்லது அதை `appium:options`-இன் கீழ் nest செய்யவும்:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` இப்போது அந்த prefixed keys-ஐ வெளியிடுகிறது, `appium:app`, `appium:platformVersion`, மற்றும் `appium:udid` உட்பட.

### Mobile-இல் `getValue` element property-ஐப் படிக்கிறது {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` Appium 3 உட்பட ஒவ்வொரு session-இலும் Get Element Property-ஐ அழைக்கிறது. ஒரு mobile session-இல் அது முன்பு Get Element Attribute-ஐ அழைத்தது.

### `stopRecordingScreen` signature `startRecordingScreen`-உடன் சீரமைக்கப்பட்டது {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.startRecordingScreen`-உடன் சீரமைத்து, `driver.stopRecordingScreen` இப்போது முந்தைய 4 arguments-க்குப் பதிலாக ஒரே `options` argument-ஐ மட்டுமே ஏற்றுக்கொள்கிறது. தனித்தனி arguments-ஐ ஒரு object-க்குள் நகர்த்துங்கள்:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Multi-remote பெயரிடல் {#multi-remote-naming}

`multiremote` அல்லது `Multiremote` என எழுதப்பட்ட APIs இப்போது `multiRemote` / `MultiRemote` என camelCase / PascalCase ஆக உள்ளன. பழைய பெயர்களுக்கு alias இல்லை.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| browser, `$` மற்றும் `$$` முடிவுகளில் `isMultiremote` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reporters) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) மற்றும் `SpecReporter#getTestLink()`-இல் `isMultiremote` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

`multiremote` மற்றும் `Multiremote`-ஐத் (case-sensitive) தேடி ஒவ்வொரு பொருத்தத்தையும் மாற்றுங்கள். Allure reports-உம் multi-remote tests-ஐ `isMultiremote`-க்குப் பதிலாக `isMultiRemote` என label செய்கின்றன.

## Linux-இல் Virtual displays {#virtual-displays-on-linux}

`@wdio/xvfb` `@wdio/display-server`-ஆல் மாற்றப்பட்டது. ஒவ்வொரு worker-ஐயும் `xvfb-run`-இல் wrap செய்வதற்குப் பதிலாக, testrunner முழு run-க்கும் ஒரு display server-ஐ, எந்த service-இன் `onPrepare` hook-க்கும் முன் தொடங்குகிறது. அது headless mode-இல் Weston-ஐ விரும்புகிறது, Xvfb-க்கு fall back செய்கிறது. விவரங்களுக்கு [Headless & Display Servers](/docs/headless-and-display-servers)-ஐப் பார்க்கவும்.

Options மறுபெயரிடப்பட்டுள்ளன. பழைய பெயர்கள் v10-இல் இன்னும் வேலை செய்கின்றன ஆனால் deprecation எச்சரிக்கையை log செய்கின்றன, v11-இல் நீக்கப்படும். இரண்டு பெயர்களையும் அமைத்தால், புதியது முன்னுரிமை பெறுகிறது:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` மற்றும் `xvfbRetryDelay`-க்கு எந்த விளைவும் இல்லை, அவையும் v11-இல் நீக்கப்படும். Startup இனி மீண்டும் முயற்சிக்கப்படுவதில்லை: Weston தொடங்கத் தவறினால், testrunner Xvfb-ஐ முயற்சிக்கிறது, இரண்டும் தொடங்காவிட்டால், run display இல்லாமல் தொடர்கிறது.

மறுபெயரிடப்பட்ட நான்கு options-இல் ஒன்றை அதன் மாற்றீடு இல்லாமல் அமைத்து, `displayServer`-ஐ அமைக்காத config, v9 செய்தது போல Xvfb-ஐத் தொடர்ந்து பயன்படுத்துகிறது. அது display server-ஐ அணைக்காவிட்டால், அது `Preferring Xvfb, as v9 did, because the config sets v9 display keys` என்றும் log செய்கிறது. Options-ஐ மறுபெயரிட்டவுடன், Xvfb-ஐ வைத்திருக்க `displayServer: 'xvfb'`-ஐச் சேர்க்கவும், அல்லது Weston-ஐ விரும்ப அதை விடுங்கள். Auto mode-இல் ஒரு custom install command முதலில் Weston-க்கு இயங்குகிறது, Weston இன்னும் கிடைக்காவிட்டால் அல்லது தொடங்கத் தவறினால் மற்றும் Xvfb இன்னும் காணாமல் இருந்தால் மட்டுமே Xvfb-க்கு மீண்டும் இயங்குகிறது, எனவே மற்ற server-இன் முயற்சியைத் தவிர்க்க அது நிறுவும் server-க்கு `displayServer`-ஐ அமைக்கவும்.

Auto-install இனி `yum`-ஐ ஆதரிப்பதில்லை, v9 அதை `dnf` இல்லாத hosts-இல் பயன்படுத்தியது. v10 `apt-get`, `dnf`, `zypper`, `pacman`, `apk` மற்றும் `xbps-install`-ஐ மட்டுமே கண்டறிகிறது, எனவே `yum`-only host-இல் Xvfb-ஐ நீங்களே நிறுவுங்கள்.

v9-இல் ஒரு `xvfbAutoInstallCommand` array ஒரு shell வழியாக இயங்கியது, அதனால் `&&` அல்லது `VAR=value` போன்ற elements வேலை செய்தன. Arrays இப்போது எந்த option பெயரின் கீழும் shell இல்லாமல் இயங்குகின்றன, எனவே shell syntax-க்கு ஒரு string-ஐப் பயன்படுத்தவும்.

நீங்கள் கவனிக்கக்கூடிய பிற மாற்றங்கள்:

- அனைத்து workers-உம் ஒரே display-ஐப் பகிர்கின்றன. v9-இல், ஒவ்வொரு worker-க்கும் அதன் சொந்த display இருந்தது. Chrome மற்றும் Edge பக்கங்களுக்கு இப்போது focus இல்லாமல் போகலாம், [Window focus](/docs/headless-and-display-servers#window-focus)-ஐப் பார்க்கவும்.
- Xvfb display number நிலையானது அல்ல. `:99` என்று கருதுவதற்குப் பதிலாக `DISPLAY`-இலிருந்து அதைப் படியுங்கள்.
- `WAYLAND_DISPLAY` மட்டுமே அமைக்கப்பட்ட host இப்போது display உள்ளதாகக் கணக்கிடப்படுகிறது. `DISPLAY` அமைக்கப்படாததால், v9 அங்கு workers-ஐ Xvfb-இன் கீழ் இயக்கியது. v10 எதையும் தொடங்குவதில்லை, உங்கள் compositor-இல் browser windows-ஐத் திறக்கிறது, run-க்கு `XDG_SESSION_TYPE`, `GDK_BACKEND` மற்றும் `ELECTRON_OZONE_PLATFORM_HINT`-ஐ `wayland` என அமைக்கிறது. முன்பு போல அவற்றை Xvfb-இன் கீழ் இயக்க, `WAYLAND_DISPLAY`-ஐ unset செய்து `displayServer: 'xvfb'` என அமைக்கவும்.
- இயல்புநிலைத் திரை 1920x1080. v9 `xvfb-run`-இன் இயல்புநிலையைப் பயன்படுத்தியது, அது Debian மற்றும் Ubuntu-வில் 1280x1024, Fedora, RHEL மற்றும் Arch-இல் 640x480. உங்கள் baselines பயன்படுத்தும் அளவை வைத்திருக்க, `displayServerWidth` மற்றும் `displayServerHeight`-ஐ அதற்கு அமைக்கவும்.
- Display server அமைக்கும் `XDG_SESSION_TYPE`-இலிருந்து browsers Wayland அல்லது X11-ஐத் தேர்ந்தெடுக்கின்றன. Weston-இன் கீழ், WebdriverIO அது launch செய்யும் Chrome மற்றும் Edge-க்கு `--ozone-platform=wayland`-ஐயும் சேர்க்கிறது, ஏனெனில் 140-க்கு முந்தைய Chrome மற்றும் Edge (135-க்கு முந்தைய Chrome for Testing) `XDG_SESSION_TYPE`-ஐப் புறக்கணிக்கின்றன. Weston எந்த `DISPLAY`-ஐயும் வழங்குவதில்லை, எனவே உங்கள் tests அல்லது tools-க்கு X11 தேவைப்பட்டால், `displayServer: 'xvfb'` என அமைக்கவும்.
- `@wdio/xvfb`-இலிருந்து `XvfbManager` அல்லது `xvfb` instance-ஐ நேரடியாகப் பயன்படுத்தியிருந்தால், அதற்குப் பதிலாக `@wdio/display-server`-இலிருந்து `DisplayServerManager`-ஐப் பயன்படுத்தவும். நீங்கள் `xvfb.init()`-ஐ இயக்கி commands-ஐ `xvfb-run`-இல் wrap செய்த இடங்களில், அல்லது `ProcessFactory` வழியாக processes-ஐ spawn செய்த இடங்களில், ஒரு display-ஐத் தொடங்கி அதன் environment-ஐ அது தேவைப்படும் processes-க்கு அனுப்புங்கள். எடுத்துக்காட்டு, v9 Debian மற்றும் Ubuntu-வில் செய்தது போல, 1280x1024-இல் Xvfb-ஐப் பயன்படுத்துகிறது. `WAYLAND_DISPLAY` மட்டுமே அமைக்கப்பட்ட host-இல், முதலில் அதை unset செய்யுங்கள், இல்லையெனில் `startDaemon()` எதையும் தொடங்காது:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // ஒரு display ஏற்கனவே இருக்கும்போதும் startDaemon() null-ஐத் திருப்புகிறது
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Emulation {#emulation}

`browser.emulate()` தற்போதைய top-level browsing context-க்கு WebDriver BiDi emulation module-ஐ இயக்குகிறது. v9 `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` மற்றும் `navigator.onLine`-ஐ patch செய்த ஒரு preload script-ஐ inject செய்தது. அந்த scripts நீக்கப்பட்டன. `browser.emulate('clock', …)` இன்னும் தற்போதைய பக்கத்திலும் பின்னர் திறக்கப்படும் பக்கங்களிலும் fake timers-ஐ நிறுவுகிறது.

BiDi scopes-க்கு இனி reload தேவையில்லை.

```diff
  await browser.emulate('onLine', false)
- // `navigator.onLine` மட்டுமே மாறியது; traffic இன்னும் பாய்ந்தது
+ // fetch, WebSocket மற்றும் WebTransport உட்பட, browsing context offline ஆக உள்ளது
```

- `onLine: false` `{ type: 'offline' }` உடன் `emulation.setNetworkConditions`-ஐ அழைக்கிறது. `true` மற்றும் scope-ஐ restore செய்வது அதை அழிக்கின்றன. Throughput மற்றும் latency `browser.throttleNetwork()`-இலேயே இருக்கின்றன.
- `colorScheme` `prefers-color-scheme` media feature-ஐ அமைக்கிறது, அதனால் CSS `@media (prefers-color-scheme)` `matchMedia`-ஐப் பின்பற்றுகிறது.
- `userAgent` என்பது browser user-agent override, patch செய்யப்பட்ட `navigator.userAgent` property அல்ல.
- `geolocation` browser geolocation stack-ஐப் பயன்படுத்துகிறது. ஒரு பக்கத்திற்கு இன்னும் `browser.setPermissions({ name: 'geolocation' }, 'granted')` தேவைப்படலாம். `{ error: 'positionUnavailable' }` coordinates-க்குப் பதிலாக அந்த error-ஐ report செய்கிறது.
- `colorScheme` மற்றும் `media` ஒரே media-feature map-ஐப் பகிர்கின்றன. பிந்தைய அழைப்பு முழு map-ஐயும் மாற்றுகிறது, எந்த scope-ஐ restore செய்தாலும் அது அழிக்கப்படுகிறது.
- `device` device descriptor-இலிருந்து user agent, viewport, touch, mobile text layout மற்றும் viewport meta-ஐ அமைக்கிறது. Chrome மற்றும் Edge viewport meta-ஐப் பெறுவதில்லை, [Device](/docs/emulation#device)-ஐப் பார்க்கவும். அது `screen` அல்லது `orientation`-ஐ மாற்றுவதில்லை.

புதிய scopes: `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` மற்றும் `forcedColors`. ஒரு command-ஐச் செயல்படுத்தாத browser அதன் சொந்த error உடன் (`unknown command` அல்லது `unsupported operation`) அழைப்பை reject செய்கிறது. WebdriverIO ஒரு preload script-க்கோ CDP-க்கோ fall back செய்வதில்லை. `device` பாதியில் reject செய்யப்பட்டால், முந்தைய user agent, viewport, touch, text layout மற்றும் viewport meta மீட்டெடுக்கப்படுகின்றன.

`wdio session emulate` அதே scopes-ஐ ஏற்றுக்கொள்கிறது. உடனடியாகப் பொருந்தும் override-க்கு அது இனி reload செய்யுமாறு சொல்வதில்லை. `emulate network` presets மற்றும் `emulate cpu` மாறவில்லை, Chromium-only ஆகவே இருக்கின்றன. [Emulation](/docs/emulation)-ஐப் பார்க்கவும்.

## அடுத்த படிகள் {#next-steps}

- [Migration skill](#migrate-with-a-coding-agent)-ஐத் திட்டத்திற்குள் நகலெடுத்து, அதைப் பயன்படுத்துமாறு ஒரு agent-இடம் கேளுங்கள்.
- புதிய v10 tests எழுத [WebdriverIO for Coding Agents](/docs/ai-agents).
- Suite Linux-இல் இயங்கும்போது [Headless and Display Servers](/docs/headless-and-display-servers).