---
id: retry
title: நிலையற்ற சோதனைகளை மீண்டும் முயற்சித்தல்
description: "Mocha, Jasmine அல்லது Cucumber-இல் நிலையற்ற (flaky) சோதனைகளை மீண்டும் முயற்சிக்கவும், முழு spec கோப்புகளையும் மீண்டும் இயக்கவும், நிலையற்ற தன்மையைக் கண்டறிய ஒரு குறிப்பிட்ட சோதனையைப் பலமுறை இயக்கவும்."
---

நிலையற்ற நெட்வொர்க் அல்லது race conditions போன்ற காரணங்களால் நிலையற்றவையாக மாறும் குறிப்பிட்ட சோதனைகளை WebdriverIO testrunner மூலம் மீண்டும் இயக்கலாம். (இருப்பினும், சோதனைகள் நிலையற்றதாக மாறினால் மீண்டும் இயக்கும் விகிதத்தை வெறுமனே அதிகரிப்பது பரிந்துரைக்கப்படவில்லை!)

## Mocha-வில் suites-ஐ மீண்டும் இயக்குதல் {#rerun-suites-in-mocha}

Mocha-வின் பதிப்பு 3 முதல், முழு test suites-ஐயும் (ஒரு `describe` block-க்குள் உள்ள அனைத்தையும்) மீண்டும் இயக்கலாம். நீங்கள் Mocha-வைப் பயன்படுத்தினால், குறிப்பிட்ட test blocks-ஐ (ஒரு `it` block-க்குள் உள்ள அனைத்தையும்) மட்டுமே மீண்டும் இயக்க அனுமதிக்கும் WebdriverIO செயல்படுத்தலுக்குப் பதிலாக இந்த retry பொறிமுறையையே விரும்ப வேண்டும். `this.retries()` method-ஐப் பயன்படுத்த, [Mocha docs](https://mochajs.org/#arrow-functions)-இல் விவரிக்கப்பட்டுள்ளபடி, suite block `describe` ஆனது fat arrow function `() => {}`-க்குப் பதிலாக unbound function `function(){}`-ஐப் பயன்படுத்த வேண்டும். Mocha-வைப் பயன்படுத்தி, உங்கள் `wdio.conf.js`-இல் `mochaOpts.retries`-ஐப் பயன்படுத்தி அனைத்து specs-க்கும் ஒரு retry எண்ணிக்கையையும் அமைக்கலாம்.

இதோ ஓர் எடுத்துக்காட்டு:

```js
describe('retries', function () {
    // இந்த suite-இல் உள்ள அனைத்து சோதனைகளையும் 4 முறை வரை மீண்டும் முயற்சிக்கவும்
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // இந்த சோதனையை 2 முறை வரை மட்டுமே மீண்டும் முயற்சிக்கக் குறிப்பிடவும்
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## Jasmine அல்லது Mocha-வில் தனிப்பட்ட சோதனைகளை மீண்டும் இயக்குதல் {#rerun-single-tests-in-jasmine-or-mocha}

ஒரு குறிப்பிட்ட test block-ஐ மீண்டும் இயக்க, test block function-க்குப் பிறகு கடைசி parameter-ஆக மீண்டும் இயக்கும் எண்ணிக்கையைக் கொடுத்தால் போதும்:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * அதிகபட்சம் 4 முறை இயங்கும் spec (1 உண்மையான இயக்கம் + 3 மறு இயக்கங்கள்)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // retries எண்ணிக்கையைத் திருப்பித் தரும்
        // ...
    }, 3)
})
```

இது hooks-க்கும் அதே போல் செயல்படும்:

```js
describe('my flaky app', () => {
    /**
     * அதிகபட்சம் 2 முறை இயங்கும் hook (1 உண்மையான இயக்கம் + 1 மறு இயக்கம்)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * அதிகபட்சம் 4 முறை இயங்கும் spec (1 உண்மையான இயக்கம் + 3 மறு இயக்கங்கள்)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // retries எண்ணிக்கையைத் திருப்பித் தரும்
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

இது hooks-க்கும் அதே போல் செயல்படும்:

```js
describe('my flaky app', () => {
    /**
     * அதிகபட்சம் 2 முறை இயங்கும் hook (1 உண்மையான இயக்கம் + 1 மறு இயக்கம்)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

நீங்கள் Jasmine-ஐப் பயன்படுத்தினால், இரண்டாவது parameter timeout-க்காக ஒதுக்கப்பட்டுள்ளது. ஒரு retry parameter-ஐப் பயன்படுத்த, timeout-ஐ அதன் இயல்புநிலை மதிப்பான `jasmine.DEFAULT_TIMEOUT_INTERVAL`-க்கு அமைத்து, பின்னர் உங்கள் retry எண்ணிக்கையைக் கொடுக்க வேண்டும்.

</TabItem>
</Tabs>

இந்த retry பொறிமுறை தனிப்பட்ட hooks அல்லது test blocks-ஐ மட்டுமே மீண்டும் முயற்சிக்க அனுமதிக்கிறது. உங்கள் சோதனையுடன் உங்கள் application-ஐ அமைக்கும் ஒரு hook இணைந்திருந்தால், அந்த hook இயக்கப்படாது. [Mocha வழங்குகிறது](https://mochajs.org/#retry-tests) இந்த நடத்தையை அளிக்கும் native test retries-ஐ, ஆனால் Jasmine வழங்குவதில்லை. செயல்படுத்தப்பட்ட retries எண்ணிக்கையை `afterTest` hook-இல் அணுகலாம்.

Mocha-வில், ஒரு சோதனை அல்லது hook-இன் அனைத்து முயற்சிகளும் அதன் timeout-ஐப் பகிர்ந்துகொள்கின்றன: Mocha timer-ஐ ஒருமுறை மட்டுமே தொடங்குகிறது, மேலும் அனைத்து முயற்சிகளும் சேர்ந்து timeout-ஐ விட அதிக நேரம் எடுத்தால் சோதனையைத் தோல்வியடையச் செய்கிறது. எனவே இந்தப் பொறிமுறை தோல்வியடையும் (எடுத்துக்காட்டாக, தோல்வியடைந்த assertion அல்லது command) சோதனை அல்லது hook-ஐ மீண்டும் முயற்சிக்கிறது, ஆனால் அதன் timeout-ஐ அடையும் ஒன்றை மீண்டும் முயற்சிப்பதில்லை, ஏனெனில் அடுத்த முயற்சி சரியான நேரத்தில் முடிக்க முடியாது. WebdriverIO retries கொண்ட ஒரு சோதனை அல்லது hook-இன் timeout பிழை, timeout ஆன முயற்சியைக் குறிப்பிடுகிறது, எடுத்துக்காட்டாக `(WDIO attempt 2/3)`. timeout ஆகக்கூடிய சோதனைகளுக்கு, [Mocha-வின் retries](https://mochajs.org/#retry-tests) (`this.retries()`)-ஐப் பயன்படுத்தவும்: Mocha ஒவ்வொரு முயற்சியையும் முழு timeout உடன் மீண்டும் இயக்குகிறது.

## Cucumber-இல் மீண்டும் இயக்குதல் {#rerunning-in-cucumber}

### Cucumber-இல் முழு suites-ஐ மீண்டும் இயக்குதல் {#rerun-full-suites-in-cucumber}

cucumber >=6-க்கு, உங்கள் தோல்வியடைந்த scenarios அனைத்தும் அல்லது சில வெற்றிபெறும் வரை கூடுதல் retries பெற, [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) configuration option-ஐ விருப்பத்தேர்வான `retryTagFilter` parameter உடன் வழங்கலாம்.

### Cucumber-இல் Step Definitions-ஐ மீண்டும் இயக்குதல் {#rerun-step-definitions-in-cucumber}

ஒரு குறிப்பிட்ட step definition-க்கு மீண்டும் இயக்கும் விகிதத்தை வரையறுக்க, அதற்கு ஒரு retry option-ஐப் பயன்படுத்தவும், எடுத்துக்காட்டாக:

```js
export default function () {
    /**
     * அதிகபட்சம் 3 முறை இயங்கும் step definition (1 உண்மையான இயக்கம் + 2 மறு இயக்கங்கள்)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

மறு இயக்கங்களை உங்கள் step definitions கோப்பில் மட்டுமே வரையறுக்க முடியும், ஒருபோதும் உங்கள் feature கோப்பில் அல்ல.

## ஒவ்வொரு specfile அடிப்படையில் retries-ஐச் சேர்த்தல் {#add-retries-on-a-per-specfile-basis}

முன்பு, test மற்றும் suite நிலை retries மட்டுமே கிடைத்தன, அவை பெரும்பாலான சந்தர்ப்பங்களில் போதுமானவை.

ஆனால் state-ஐ உள்ளடக்கிய எந்தச் சோதனைகளிலும் (server அல்லது database போன்றவற்றில்), முதல் சோதனைத் தோல்விக்குப் பிறகு state செல்லாததாக விடப்படலாம். அவை தொடங்கும் செல்லாத state காரணமாக, அடுத்தடுத்த retries வெற்றிபெற வாய்ப்பே இல்லாமல் போகலாம்.

ஒவ்வொரு specfile-க்கும் ஒரு புதிய `browser` instance உருவாக்கப்படுகிறது, இது வேறு எந்த states-ஐயும் (server, databases) hook செய்து அமைக்க இதை ஒரு சிறந்த இடமாக ஆக்குகிறது. இந்த நிலையில் உள்ள retries என்பது, ஒரு புதிய specfile-க்கு நடப்பது போலவே, முழு setup செயல்முறையும் வெறுமனே மீண்டும் செய்யப்படும் என்பதாகும்.

Vitest framework `specFileRetries`-ஐப் புறக்கணிக்கிறது: `vitestOpts.retry`-ஐப் பயன்படுத்தவும்.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * முழு specfile ஒட்டுமொத்தமாகத் தோல்வியடையும் போது அதை மீண்டும் முயற்சிக்க வேண்டிய எண்ணிக்கை
     */
    specFileRetries: 1,
    /**
     * spec கோப்பு retry முயற்சிகளுக்கு இடையிலான தாமதம் (வினாடிகளில்)
     */
    specFileRetriesDelay: 0,
    /**
     * மீண்டும் முயற்சிக்கப்படும் specfiles வரிசையின் தொடக்கத்தில் சேர்க்கப்பட்டு உடனடியாக மீண்டும் முயற்சிக்கப்படும்
     */
    specFileRetriesDeferred: false
}
```

## ஒரு குறிப்பிட்ட சோதனையைப் பலமுறை இயக்குதல் {#run-a-specific-test-multiple-times}

இது ஒரு codebase-இல் நிலையற்ற சோதனைகள் அறிமுகப்படுத்தப்படுவதைத் தடுக்க உதவுவதற்காகும். `--repeat` cli option-ஐச் சேர்ப்பதன் மூலம், குறிப்பிட்ட specs அல்லது suites N முறை இயக்கப்படும். இந்த cli flag-ஐப் பயன்படுத்தும்போது `--spec` அல்லது `--suite` flag-உம் குறிப்பிடப்பட வேண்டும்.

ஒரு codebase-இல் புதிய சோதனைகளைச் சேர்க்கும்போது, குறிப்பாக CI/CD செயல்முறை மூலம், சோதனைகள் வெற்றிபெற்று merge செய்யப்படலாம், ஆனால் பின்னர் நிலையற்றவையாக மாறலாம். இந்த நிலையற்ற தன்மை network சிக்கல்கள், server சுமை, database அளவு போன்ற பல காரணங்களால் வரலாம். உங்கள் CD/CD செயல்முறையில் `--repeat` flag-ஐப் பயன்படுத்துவது, இந்த நிலையற்ற சோதனைகள் main codebase-இல் merge செய்யப்படுவதற்கு முன்பே அவற்றைக் கண்டறிய உதவும்.

பயன்படுத்தக்கூடிய ஒரு உத்தி என்னவென்றால், உங்கள் CI/CD செயல்முறையில் உங்கள் சோதனைகளை வழக்கம் போல் இயக்குவது, ஆனால் நீங்கள் ஒரு புதிய சோதனையை அறிமுகப்படுத்தினால், `--spec`-இல் குறிப்பிடப்பட்ட புதிய spec உடன் `--repeat`-ஐயும் சேர்த்து மற்றொரு தொகுதி சோதனைகளை இயக்கலாம், இதனால் புதிய சோதனை x எண்ணிக்கை முறை இயங்கும். அவற்றில் ஏதேனும் ஒரு முறை சோதனை தோல்வியடைந்தால், அந்தச் சோதனை merge செய்யப்படாது, மேலும் அது ஏன் தோல்வியடைந்தது என்று ஆராயப்பட வேண்டும்.

```sh
# இது example.e2e.js spec-ஐ 5 முறை இயக்கும்
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```