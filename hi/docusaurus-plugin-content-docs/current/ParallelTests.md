---
id: parallel-tests
title: एक Spec फ़ाइल में समानांतर टेस्ट
description: "mochaOpts.parallelMode या cucumberOpts.parallelMode के साथ एक spec फ़ाइल के Mocha टेस्ट या Cucumber scenarios को एक ही समय पर चलाएँ, जिनमें से हर एक अपने WebDriver BiDi browsing context में चलता है। यह browser pooling का एक रूप है, जो Playwright के fullyParallel जैसा है।"
---

v10 से, WebdriverIO एक spec फ़ाइल के टेस्ट एक ही समय पर चला सकता है। हर Mocha `it()` या Cucumber scenario को एक worker और एक browser session के भीतर अपनी browser window (एक WebDriver BiDi [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context)) मिलती है। इसका उपयोग ऐसी spec फ़ाइलों के लिए करें जिनमें कई स्वतंत्र टेस्ट हों: वे जल्दी पूरे होते हैं, और आपको अधिक worker processes या browser sessions की ज़रूरत नहीं पड़ती, क्योंकि हर टेस्ट को केवल एक window खोलने की लागत चुकानी पड़ती है।

यह browser pooling का एक रूप है: टेस्ट एक browser में windows का एक pool साझा करते हैं, browsers का pool नहीं। अगर आप Playwright से आए हैं, तो `parallelMode: 'userContexts'` [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file) के सबसे करीब है: हर टेस्ट को अपना अलग-थलग context मिलता है। अंतर यह है कि Playwright एक फ़ाइल के टेस्ट को कई worker processes में बाँटता है, जिनमें से हर एक का अपना browser होता है, जबकि WebdriverIO उन्हें एक worker और एक browser में एक ही समय पर चलाता है।

यह [`maxInstances`](./OrganizingTestSuites.md) से अलग है, जो पूरी spec फ़ाइलों को समानांतर चलाता है, हर spec के लिए एक worker और एक session के साथ। आप दोनों को मिला सकते हैं: `maxInstances` तय करता है कि एक ही समय पर कितनी spec फ़ाइलें चलें, और `maxParallelContexts` तय करता है कि उनमें से हर फ़ाइल के भीतर एक ही समय पर कितने टेस्ट चलें।

:::warning प्रायोगिक
Parallel mode के लिए प्रायोगिक `'wdio:experimentalBiDiCommands'` capability ज़रूरी है, जो हर टेस्ट में element commands के implementation को बदल देती है, केवल parallel टेस्ट में नहीं। देखें [BiDi element commands के व्यवहार में बदलाव](#behavior-changes-of-the-bidi-element-commands)।
:::

## Parallel mode सक्षम करें {#enable-parallel-mode}

आपको चाहिए:

- एक WebDriver BiDi session (डिफ़ॉल्ट, जब तक आप `'wdio:enforceWebDriverClassic': true` सेट न करें),
- `'wdio:experimentalBiDiCommands': true` capability,
- `@wdio/mocha-framework` या `@wdio/cucumber-framework`। Jasmine parallel mode को सपोर्ट नहीं करता। Vitest के साथ, `test.concurrent` और [`vitestOpts.parallelMode`](./VitestFramework.md#configuration) का उपयोग करें।

Chrome और Edge 137 से 156 हर बड़े BiDi message के बाद धीमे हो जाते हैं, उदाहरण के लिए एक screenshot ([crbug.com/577213792](https://issues.chromium.org/issues/577213792))। Chrome 157 या Edge 158 और उसके बाद के संस्करणों का उपयोग करें।

अगर session BiDi का उपयोग नहीं करता, या capability मौजूद नहीं है, तो WebdriverIO एक चेतावनी लॉग करता है और टेस्ट को एक के बाद एक चलाता है। `parallelMode` के बिना, कुछ नहीं बदलता।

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

Spec फ़ाइल में किसी बदलाव की ज़रूरत नहीं है:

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

दोनों टेस्ट एक ही समय पर चलते हैं, हर एक अपनी window में। `browser.url()`, `$()` और `expect()` उस टेस्ट की window पर काम करते हैं जो उन्हें कॉल करता है।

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

एक feature फ़ाइल का हर scenario अपनी window में चलता है। Profiles (`cucumberOpts.profiles`, `cucumberOpts.file`), line numbers वाले specs (`--spec ./features/login.feature:5`) और `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` और `retryTagFilter` options वैसे ही काम करते हैं जैसे sequential run में। Features, scenarios, steps और hooks उसी तरह रिपोर्ट होते हैं जैसे sequential run में, `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` और `scenarioLevelReporter` के साथ भी।

## Options {#options}

| Option | मान | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | सेट नहीं (sequential) | Parallel mode चालू करता है और तय करता है कि टेस्ट कितना साझा करते हैं। |
| `maxParallelContexts` | number | `os.cpus().length` | एक ही समय पर कितने टेस्ट चलते हैं। |

दोनों को `mochaOpts` में या `cucumberOpts` में सेट करें।

`maxParallelContexts` slots की संख्या तय करता है। हर slot एक समय में एक टेस्ट चलाता है, मौजूदा टेस्ट चलते समय अपने अगले टेस्ट की window खोलता है, और पिछली window को background में बंद करता है। इसलिए थोड़े समय के लिए 3 × `maxParallelContexts` तक windows, साथ ही session की पहली window, खुली रह सकती हैं: हर slot में एक live, एक prefetched और एक बंद हो रही window हो सकती है। Parallel mode केवल वही windows बंद करता है जो उसने खोली हैं।

## `contexts` और `userContexts` में से चुनें {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| हर टेस्ट के लिए window | हाँ | हाँ |
| Cookies, `localStorage`, service workers | सभी टेस्ट द्वारा साझा | हर टेस्ट के लिए अलग-थलग ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Login | एक बार, अगर टेस्ट session cookie को दोबारा उपयोग करते हैं | हर टेस्ट में |
| Driver सपोर्ट | कोई भी BiDi browser | `browser.createUserContext()` सपोर्ट चाहिए, अन्यथा run विफल होता है |

डिफ़ॉल्ट रूप से `'contexts'` चुनें। `'userContexts'` तब चुनें जब टेस्ट को एक-दूसरे की cookies या storage नहीं देखनी चाहिए, उदाहरण के लिए ऐसे टेस्ट जो अलग-अलग users के रूप में login करते हैं। `'contexts'` की तरह, `'userContexts'` भी चेतावनी के साथ sequential run पर वापस चला जाता है जब session WebDriver BiDi नहीं है या capabilities में `'wdio:experimentalBiDiCommands'` मौजूद नहीं है। अगर driver `browser.createUserContext` को सपोर्ट नहीं करता, तो run वापस जाने के बजाय विफल हो जाता है।

कोई tab या window जो टेस्ट `browser.newWindow(url)` से खोलता है, टेस्ट की window से खुलती है, इसलिए उसमें टेस्ट की cookies और storage होती हैं। टेस्ट के cookie और storage isolation के बाहर window खोलने के लिए, उसे `browser.browsingContextCreate()` से बनाएँ, और उसका browsing context `browser.browsingContexts()` से प्राप्त करें:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## हर टेस्ट के पास क्या होता है {#what-each-test-owns}

एक parallel टेस्ट के भीतर, ये commands टेस्ट की अपनी window पर काम करते हैं:

- navigation: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- element commands: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, `waitFor*` commands, और अन्य
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` टेस्ट की window की cookies का उपयोग करते हैं (`'userContexts'` के साथ उसका user context), जैसा कि [BiDi element commands के व्यवहार में बदलाव](#behavior-changes-of-the-bidi-element-commands) में बताया गया है
- `mock()`: parallel टेस्ट में बनाया गया mock केवल उस टेस्ट की window और उसके frames के requests को intercept और record करता है, इसलिए दो टेस्ट एक ही URL को mock कर सकते हैं। एक टेस्ट उसी URL के उस mock को override कर सकता है जिसे `wdio.conf.ts` में `beforeSuite` ने बनाया था: टेस्ट का mock उसकी window में जवाब देता है, और `beforeSuite` mock बाकी windows में जवाब देता रहता है। `beforeSuite` में एक डिफ़ॉल्ट mock बनाएँ और उसे टेस्ट में, या spec फ़ाइल के `before()` या `beforeEach()` hook में override करें। देखें [कौन सा mock request का जवाब देता है](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: केवल वे mocks जो टेस्ट ने बनाए, उसके `before()` hook में और उसके द्वारा खोले गए tabs पर भी। `wdio.conf.ts` में `beforeSuite` hook में, टेस्ट windows के बाहर बनाए गए mocks बने रहते हैं
- screenshots: `saveScreenshot`, `takeElementScreenshot`

## Parallel mode में throw करने वाले commands {#commands-that-throw-in-parallel-mode}

कुछ commands पूरे browser या पूरे session पर काम करते हैं, इसलिए वे किसी एक टेस्ट की window को target नहीं कर सकते। Parallel टेस्ट के भीतर वे किसी दूसरे टेस्ट को प्रभावित करने के बजाय throw करते हैं:

| Commands | क्यों | इसके बजाय उपयोग करें |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | OS window साझा होती है | किसी टेस्ट के page का आकार तय करने के लिए `browser.setViewport()` का उपयोग करें। Parallel टेस्ट एक OS window साझा करते हैं |
| `throttleNetwork`, `throttleCPU` | वे पूरे browser पर लागू होते हैं | उन टेस्ट को parallel mode के बिना चलाएँ |
| `closeWindow`, `switchToParentFrame` | वे focused window बदलते हैं, जिसे सभी टेस्ट साझा करते हैं | हर टेस्ट को उसकी अपनी window में रखें |
| `reloadSession`, `setTimeout` | वे उस session को बदलते हैं जिसे सभी टेस्ट साझा करते हैं | उन्हें `wdio.conf.ts` में `before` hook में कॉल करें |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | alerts एक browsing context से संबंधित होते हैं | उन्हें उस context पर कॉल करें जो `browser.url()` लौटाता है: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`। `sendAlertText(text)` के बजाय `page.acceptAlert(text)` का उपयोग करें। `dismissAlert()` और `getAlertText()` भी context पर काम करते हैं |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi उन्हें पढ़ नहीं सकता | उन टेस्ट को parallel mode के बिना चलाएँ |

`switchWindow` को v10 में सभी WebDriver BiDi sessions के लिए हटा दिया गया था, केवल parallel mode में नहीं। यह ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` throw करता है। उस पर switch करने के बजाय context object को रखें।

WebdriverIO prompts को अपने आप dismiss कर देता है, जब तक कि कोई `dialog` event को सुन न रहा हो, इसलिए किसी टेस्ट से prompt का जवाब देने से पहले एक listener (`browser.on('dialog', () => {})`) register करें।

बाकी हर WebDriver Classic command भी throw करता है। केवल `status`, `getTimeouts` और `getWindowHandles` की अनुमति है। अगर कोई WebdriverIO command parallel mode में आपके किसी Classic command को कॉल किए बिना WebDriver Classic पर वापस जाता है, तो कृपया [इसकी रिपोर्ट करें](https://github.com/webdriverio/webdriverio/issues/new/choose)।

## Hooks और timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- किसी spec फ़ाइल में `before()` और `after()` **हर टेस्ट के लिए एक बार** चलते हैं, हर `describe` के लिए एक बार नहीं, क्योंकि हर टेस्ट की अपनी window होती है। हर टेस्ट अपनी window में `before`, `beforeEach`, टेस्ट, `afterEach` और `after` चलाता है। जो setup हर spec फ़ाइल के लिए एक बार चलना चाहिए, उसे `wdio.conf.ts` में `beforeSuite` / `afterSuite` hooks में रखें। ये किसी भी टेस्ट window के बाहर एक बार चलते हैं।
- क्योंकि हर टेस्ट अपने hooks चलाता है, एक विफल hook केवल अपने टेस्ट को प्रभावित करता है। एक विफल `before()` या `after()` हर टेस्ट के लिए एक बार रिपोर्ट होता है, `describe` के लिए एक बार नहीं, क्योंकि parallel mode इसे हर टेस्ट के लिए एक बार चलाता है। एक विफल `beforeEach()` या `afterEach()` `describe` के बाकी टेस्ट को नहीं रोकता। Sequential run में, Mocha उन्हें skip कर देता है। `failHookAffectedTests` (डिफ़ॉल्ट) के साथ, जिस टेस्ट को विफल `before()` या `beforeEach()` skip करता है, वह उसी text के साथ विफल होता है जैसे sequential run में। केवल hook का title अलग हो सकता है: एक विफल `beforeEach()` अपनी window के टेस्ट का नाम देता है (`"before each" hook for "t2"`), जबकि sequential run उन सभी के लिए पहले टेस्ट का नाम देता है।
- केवल `mochaOpts.timeout` लागू होता है। किसी टेस्ट या hook में `this.timeout()` throw करता है, और `it(...).timeout()` या किसी `describe` का timeout चेतावनी के साथ अनदेखा कर दिया जाता है। देखें [Mocha timeouts और WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)।
- `mochaOpts.bail` और Mocha retries सपोर्ट नहीं हैं और run को विफल कर देते हैं: `mochaOpts.retries`, किसी `describe` में `this.retries(n)` और `it(...).retries(n)`। किसी टेस्ट या hook में `this.retries()` throw करता है। [WebdriverIO retries](./Retry.md) (`it(title, fn, retries)`) parallel mode में काम करते हैं।
- `.only()`, `this.skip()`, `grep`, `fgrep` और `invert` वैसे ही काम करते हैं जैसे sequential run में।
- एक error जिसे कोई टेस्ट await नहीं करता (उदाहरण के लिए एक timer जो throw करता है) उस window के टेस्ट या hook को विफल करता है जिससे वह आता है, और बाकी टेस्ट चलते रहते हैं। Sequential run की तरह, एक unhandled rejection किसी टेस्ट को विफल नहीं करता, और `mochaOpts.allowUncaught` के साथ error worker को समाप्त कर देता है। एक error जो उसके टेस्ट के समाप्त होने के बाद आता है, जबकि बाकी टेस्ट अभी भी चल रहे हों, run को विफल करता है और लॉग होता है, लेकिन कोई टेस्ट उसे नहीं दिखाता (sequential run इसे उस टेस्ट पर दिखाता है जो उस समय चल रहा हो)। आखिरी window बंद होने के बाद, ऐसा error worker को समाप्त कर देता है, जैसे sequential run में। यही बात उस event emitter से आए error के लिए भी सच है जिसे आपके code ने किसी टेस्ट के बाहर बनाया था, और Node.js 22 पर `queueMicrotask()` से आए error के लिए भी, क्योंकि वहाँ टेस्ट की window ज्ञात नहीं होती।
- `mochaOpts.dryRun`, `forbidPending` और `checkLeaks` अभी parallel mode में लागू नहीं होते: टेस्ट चलते हैं, एक pending टेस्ट विफल नहीं होता, और global leak रिपोर्ट नहीं होता।

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` और `wdio.conf.ts` में `beforeFeature` / `afterFeature` hooks हर worker के लिए एक बार चलते हैं, हर feature के लिए एक बार नहीं। एक `BeforeAll` / `AfterAll` एक बार रिपोर्ट होता है, जब वह शुरू होता है और जब वह समाप्त होता है: एक `BeforeAll` पहले feature के hook के रूप में, एक `AfterAll` आखिरी feature के hook के रूप में, जैसे sequential run में। `beforeFeature` / `afterFeature` केवल पहली feature फ़ाइल का uri और feature प्राप्त करते हैं, जो तब मायने रखता है जब एक worker कई feature फ़ाइलें चलाता है, उदाहरण के लिए grouped specs। वे किसी भी scenario की window के बाहर चलते हैं, इसलिए उन्हें ऐसे commands का उपयोग नहीं करना चाहिए जिन्हें window की ज़रूरत हो।
- `Before` / `After`, `BeforeStep` / `AfterStep` और `wdio.conf.ts` में scenario और step hooks हर scenario के लिए, उस scenario की window में चलते हैं।
- `cucumberOpts.strict` का डिफ़ॉल्ट `true` है, जैसे Cucumber में: एक pending step run को विफल करता है। इसे पास होने देने के लिए `strict: false` सेट करें।
- `failFast` के साथ, जो scenarios पहले से दूसरी windows में चल रहे हैं वे पहली विफलता के बाद पूरे होते हैं। जो scenarios शुरू नहीं हुए वे skipped के रूप में रिपोर्ट होते हैं, जैसे sequential run में।
- `ignoreUndefinedDefinitions: true` के साथ, एक ambiguous step (`failAmbiguousDefinitions: false` के साथ) run को विफल करता है। तब sequential run पास होता है।
- Cucumber formatters (`format`, `formatOptions`, `publish`) नहीं चलते, इसलिए वे कोई फ़ाइल नहीं लिखते।
- एक error जिसे कोई step await नहीं करता (उदाहरण के लिए एक timer जो throw करता है, या एक unhandled rejection) उस window के step या hook को विफल करता है जिससे वह आता है, जैसे sequential run में, और बाकी scenarios चलते रहते हैं। एक error जो उसके scenario के समाप्त होने के बाद आता है, जबकि बाकी scenarios अभी भी चल रहे हों, run को विफल करता है और लॉग होता है, लेकिन कोई step उसे नहीं दिखाता (sequential run इसे उस step पर दिखाता है जो उस समय चल रहा हो)। यही बात उस event emitter से आए error के लिए भी सच है जिसे आपके code ने किसी scenario के बाहर बनाया था, और Node.js 22 पर `queueMicrotask()` से आए error के लिए भी, क्योंकि वहाँ scenario की window ज्ञात नहीं होती। `BeforeAll` / `AfterAll` में एक error उस hook को विफल करता है, जैसे sequential run में।

### दोनों frameworks {#both-frameworks}

किसी टेस्ट की window टेस्ट के पूरा होते ही बंद हो जाती है। ऐसे timers या promises शुरू न करें जो टेस्ट समाप्त होने के बाद भी चलते रहें।

## BiDi element commands के व्यवहार में बदलाव {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` session के हर टेस्ट में, sequential या parallel, कई element commands के implementation को बदल देता है:

- `addValue` और `clearValue` synthetic DOM events dispatch करते हैं, trusted key events नहीं।
- `getAttribute` property और attribute values के लिए WebDriver नियमों का पालन करता है।
- `click` Actions API के माध्यम से भेजा जाता है।
- बिना host वाले page पर, जैसे `about:blank`, `setCookies` बिना `domain` वाली cookie के लिए throw करता है।
- `getCookies`, `setCookies` और `deleteCookies` window के cookie jar (उसके user context का WebDriver BiDi storage partition) का उपयोग करते हैं, जैसे Puppeteer करता है। `getCookies` और `deleteCookies` वे cookies रखते हैं जो page domain और path के आधार पर देखता है, या filter में `domain` होने पर उस domain की cookies, चाहे कोई भी page खुला हो। Secure cookies और partitioned (CHIPS) cookies परिणाम में बनी रहती हैं, page host की वह cookie भी जो किसी दूसरी top-level site के अंतर्गत partitioned है। `setCookies` `domain` को वैसे ही भेजता है जैसे दिया गया है: `example.com` एक host-only cookie है, `.example.com` subdomains पर भी जाती है। `getCookies(filter, sourceOrigin)` उस origin का WebDriver BiDi storage partition पढ़ता है, और `getCookies(filter, null)` window की सभी cookies। परिणाम में `sameSite` lowercase में होता है। BiDi errors को WebDriver Classic के साथ retry नहीं किया जाता।

Classic व्यवहार पर निर्भर टेस्ट खोजने के लिए अपने suite को एक बार capability के साथ और `parallelMode` के बिना चलाएँ।

## Reporters {#reporters}

[`@wdio/reporter`](./CustomReporter.md) को extend करने वाले reporters parallel टेस्ट को सही suite के अंतर्गत रिपोर्ट करते हैं, और किसी command को उस टेस्ट से जोड़ते हैं जिसके browsing context ने उसे भेजा था।

`@wdio/allure-reporter` Mocha और Cucumber के साथ parallel mode को सपोर्ट करता है। Mocha के साथ, यह किसी टेस्ट का परिणाम तब लिखता है जब टेस्ट और उसके `afterEach()` और `after()` hooks समाप्त होते हैं। Parallel mode में `before()` और `after()` hooks हर टेस्ट के लिए एक बार चलते हैं, इसलिए रिपोर्ट उनके fixtures को हर टेस्ट के लिए एक बार दिखाती है। Cucumber के साथ, हर scenario अपना परिणाम, steps और attachments रखता है।

`@wdio/spec-reporter` parallel mode को सपोर्ट करता है: हर Mocha `describe` block और हर Cucumber scenario अपने parent के अंतर्गत दिखाया जाता है, तब भी जब टेस्ट एक ही समय पर चलते हैं।

`@wdio/cucumberjs-json-reporter` parallel mode को सपोर्ट करता है: हर scenario अपने steps, hooks, step lines और attachments रखता है। किसी scenario के बाहर चलने वाले code से आया attachment, जैसे WebdriverIO `after` hook, उस scenario में जाता है जो सबसे आखिर में शुरू हुआ। एक विफल `BeforeAll` या `AfterAll` hook JSON में नहीं होता, क्योंकि उसके पास जुड़ने के लिए कोई scenario नहीं होता।

`@wdio/html-reporter` Mocha और Cucumber के साथ parallel mode को सपोर्ट करता है। यह हर log, screenshot और video को उस टेस्ट के अंतर्गत दिखाता है जिसने उसे भेजा, तब भी जब वह किसी hook से या टेस्ट समाप्त होने के बाद आता है। किसी टेस्ट के बाहर चलने वाले code से आया event, जैसे `AfterAll` hook या `browser.on()` callback (एक listener पूरे session के लिए होता है और सभी टेस्ट windows के events प्राप्त करता है), उस टेस्ट में जाता है जो सबसे आखिर में शुरू हुआ, और reporter एक चेतावनी लॉग करता है। पहले टेस्ट से पहले का event (उदाहरण के लिए configuration का `before` hook) उस पहले टेस्ट में जाता है जो शुरू होता है।

`@wdio/video-reporter` हर parallel टेस्ट को उसके अपने video में record करता है, और उसे Allure में उस टेस्ट से जोड़ता है।

एक custom reporter को यह नहीं मानना चाहिए कि कोई टेस्ट अगले टेस्ट के शुरू होने से पहले समाप्त हो जाता है। देखें [Reporters और parallel टेस्ट](./CustomReporter.md#reporters-and-parallel-tests)।

## Cloud vendors {#cloud-vendors}

Cloud vendors हर browser session के लिए एक video, logs का एक set और एक test status record करते हैं। Parallel mode में, कई टेस्ट वह session साझा करते हैं, इसलिए vendor dashboard video, logs या pass/fail status को टेस्ट के अनुसार अलग नहीं कर सकता। `userContexts` के लिए vendor के grid को `browser.createUserContext` (और Mocha के साथ `browser.removeUserContext`) को सपोर्ट करना भी ज़रूरी है। Parallel mode का अभी तक किसी भी cloud vendor पर परीक्षण नहीं किया गया है।

हम सुझाव देते हैं कि cloud vendor पर चलाते समय आप parallel mode को बंद रखें और spec फ़ाइलों को समानांतर चलाने के लिए [`maxInstances`](./OrganizingTestSuites.md) का उपयोग करें। इसे बंद करने के लिए, framework options से `parallelMode` हटा दें। अगर आप केवल `'wdio:experimentalBiDiCommands'` हटाते हैं, तो टेस्ट एक के बाद एक चलते हैं और हर run एक चेतावनी लॉग करता है।

## समस्या निवारण {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Capability में `'wdio:experimentalBiDiCommands': true` जोड़ें। इसके बिना, टेस्ट एक के बाद एक चलते हैं। Cucumber के साथ, संदेश `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities` होता है।

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Session WebDriver Classic का उपयोग करता है। Capability से `'wdio:enforceWebDriverClassic': true` हटाएँ, या WebDriver BiDi सपोर्ट वाले browser और driver का उपयोग करें। Cucumber के साथ, संदेश `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.` होता है।

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Driver user contexts नहीं बना सकता। `parallelMode: 'contexts'` का उपयोग करें या browser और driver को अपडेट करें। Cucumber के साथ, संदेश `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).` होता है।

### `... is not supported inside parallel mode tests because ...` या `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

टेस्ट ने [Parallel mode में throw करने वाले commands](#commands-that-throw-in-parallel-mode) में से कोई command कॉल किया। तालिका में दिए गए विकल्प का उपयोग करें।

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

`mochaOpts.bail` या `mochaOpts.retries` हटाएँ, या उस टेस्ट का `this.retries(n)` / `.retries(n)` हटाएँ जिसका नाम error में है, या spec फ़ाइल को `parallelMode` के बिना चलाएँ। Parallel mode में किसी टेस्ट को retry करने के लिए, [WebdriverIO retries](./Retry.md) (`it(title, fn, retries)`) का उपयोग करें।

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Spec फ़ाइल में `before()` या `after()` hooks हैं। वे हर टेस्ट के लिए चलते हैं। जो setup केवल एक बार चलना चाहिए, उसे `wdio.conf.ts` में `beforeSuite` / `afterSuite` में ले जाएँ।

## संबंधित पेज {#related-pages}

- [Test Suites व्यवस्थित करना](./OrganizingTestSuites.md): `maxInstances` के साथ spec फ़ाइलों को समानांतर चलाएँ
- [Sharding](./Sharding.md): suite को कई machines में बाँटें
- [Frameworks](./Frameworks.md): सभी Mocha और Cucumber options
- [Automation Protocols](./AutomationProtocols.md): WebDriver BiDi और WebDriver Classic