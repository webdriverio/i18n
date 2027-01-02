---
id: debug-nightwatch-tests
title: Nightwatch சோதனைகளை டீபக் செய்தல்
description: "Nightwatch.js சோதனைகளை மாற்றாமலேயே, ஒவ்வொரு கட்டளையின் பக்கம், ஸ்கிரீன்ஷாட், நெட்வொர்க் கோரிக்கைகள் மற்றும் கன்சோல் வெளியீட்டை உங்கள் கணினியிலும் CI-யிலும் மீண்டும் இயக்கிப் பார்த்து டீபக் செய்யுங்கள்."
---

தோல்வியடையும் ஒரு Nightwatch சோதனை, எந்தக் கட்டளை அல்லது assertion உடைந்தது என்பதைச் சொல்கிறது; ஆனால் அந்தக் கணத்தில் பக்கம் எப்படித் தோன்றியது, எந்தக் கோரிக்கை தோல்வியடைந்தது அல்லது உலாவி கன்சோல் என்ன சொன்னது என்பதைச் சொல்வதில்லை. [WebdriverIO DevTools](/docs/devtools) ஒவ்வொரு Nightwatch கட்டளைக்கும் இவை அனைத்தையும் பதிவு செய்கிறது; இதற்கு உங்கள் Nightwatch config-இல் ஒரு பதிவு மட்டுமே போதும், உங்கள் சோதனைக் கோப்புகளில் எந்த மாற்றமும் தேவையில்லை. தோல்வியடையும் சோதனையைக் கவனிக்கவும், ஒவ்வொரு படியையும் ஆய்வு செய்யவும், அதை உங்கள் கணினியில் மீண்டும் இயக்கவும் **live mode**-ஐப் பயன்படுத்துங்கள்; CI-யில் தோல்விகளின் மீண்டும் இயக்கக்கூடிய கோப்பைச் சேமிக்க **trace mode**-ஐப் பயன்படுத்துங்கள். இது Nightwatch-இன் `describe`/`it` மற்றும் exports-object இடைமுகங்களுடனும் Cucumber-உடனும், டெஸ்க்டாப் மற்றும் மொபைல் உலாவிகளிலும் Appium பயன்பாடுகளிலும் செயல்படுகிறது. ஒரு native பயன்பாட்டில் பக்கமோ உலாவி கன்சோலோ இல்லை, எனவே அங்கு DevTools ஒவ்வொரு படியின் ஸ்கிரீன்ஷாட்டையும் element tree-ஐயும் பதிவு செய்கிறது; [Mobile Testing](/docs/devtools/mobile) பார்க்கவும்.

## DevTools-ஐ அமைத்தல் {#set-up-devtools}

adapter-ஐ நிறுவுங்கள்:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

அதை உங்கள் config-இல் `globals` ஆகச் சேர்க்கவும்:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` மூலம் adapter, Chrome-இலிருந்து நெட்வொர்க் கோரிக்கைகளைப் படிக்க முடிகிறது. `webSocketUrl: true` மூலம், ஒவ்வொரு பக்கத்தின் சொந்த scripts இயங்குவதற்கு முன்பே அது தனது page recorder-ஐ ஏற்ற முடிகிறது; இதனால் navigation நடந்த உடனேயே மீண்டும் இயக்கப்படும் பக்கம் துல்லியமாக இருக்கும். adapter-க்கு Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ மற்றும் Nightwatch 3 அல்லது அதற்குப் பிந்தைய பதிப்பு தேவை. Cucumber-க்கு, [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) பக்கத்தில் காட்டியுள்ளபடி அதன் hooks-ஐயும் பதிவு செய்யுங்கள்.

உங்கள் சோதனைகள் அப்படியே இருக்கும். இது ஒரு சாதாரண Nightwatch சோதனை:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## உங்கள் கணினியில் தோல்வியடையும் சோதனையை டீபக் செய்தல் {#debug-a-failing-test-on-your-machine}

தோல்வியடையும் சோதனையை இயக்குங்கள்:

```sh
npx nightwatch tests/login.js
```

DevTools dashboard ஒரு புதிய உலாவி சாளரத்தில் திறந்து, சோதனை இயங்கும்போது நிரம்புகிறது. முடிவுகளை நீங்கள் பார்க்கும் வகையில், சோதனைகள் முடிந்த பிறகும் run திறந்தே இருக்கும்; அதை முடிக்க dashboard சாளரத்தை மூடுங்கள். பிறகு:

1. பக்கப்பட்டியில் தோல்வியடைந்த சோதனையைத் தேர்ந்தெடுக்கவும். **Actions** பட்டியல் அதன் கட்டளைகளை அவை இயங்கிய வரிசையில் காட்டுகிறது, தோல்வியடைந்தது குறிக்கப்பட்டிருக்கும்.
2. ஒரு கட்டளையைத் தேர்ந்தெடுக்கவும். அந்தக் கட்டளைக்குப் பிறகு பக்கம் எப்படி இருந்ததோ அதை browser pane காட்டுகிறது; இதனால் நீங்கள் எதிர்பார்த்த element அங்கு இருந்ததா, மறைக்கப்பட்டிருந்ததா அல்லது மூடப்பட்டிருந்ததா என்பதைப் பார்க்கலாம்.
3. காரணத்தைக் கண்டறிய கீழ் tabs-ஐப் பயன்படுத்துங்கள்:

| நீங்கள் அறிய விரும்புவது | பார்க்க வேண்டியது |
| --- | --- |
| பிழையும் அதை எழுப்பிய வரியும் | **Errors**, பிறகு சோதனைக் குறியீட்டைப் பார்க்க **Source** |
| தேர்ந்தெடுத்த கட்டளை எந்த மதிப்புகளுடன் அழைக்கப்பட்டது, அது எதைத் திருப்பியது | **Log** |
| ஒரு API அழைப்பு தோல்வியடைந்ததா அல்லது எதிர்பாராத ஒன்றைத் திருப்பியதா | **Network**, பிறகு ஒரு கோரிக்கையின் headers, status மற்றும் timing-க்கு அதைத் தேர்ந்தெடுக்கவும் |
| பயன்பாடு ஒரு பிழையைப் பதிவு செய்ததா அல்லது exception-ஐ எறிந்ததா | **Console** |

4. சோதனையையோ பயன்பாட்டையோ சரிசெய்து, அந்தச் சோதனையை மட்டும் மீண்டும் இயக்க அதன் வரிசையில் உள்ள ▶-ஐக் கிளிக் செய்யுங்கள். மறு இயக்கம் உங்கள் config-உடன் Nightwatch-ஐ மீண்டும் தொடங்குகிறது, எனவே அது நீங்கள் திருத்திய குறியீட்டை இயக்கி, அதே சாளரத்தில் முடிவுகளைத் தெரிவிக்கிறது.

`.not` உள்ளவை உட்பட `browser.assert` மற்றும் `browser.verify` சரிபார்ப்புகள், எதிர்பார்த்த மற்றும் உண்மையான மதிப்புகளுடன் தனித்தனி வரிசைகளாகக் காட்டப்படும்.

## உள்ளூரில் வெற்றிபெற்று CI-யில் தோல்வியடையும் சோதனையை டீபக் செய்தல் {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI-யில் dashboard-ஐத் திறக்கத் திரை இல்லை, எனவே அதற்குப் பதிலாக ஒரு trace-ஐப் பதிவு செய்யுங்கள். CI-யில் மட்டும் trace mode-க்கு மாறுங்கள்:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

இது ஒவ்வொரு உலாவி session-க்கும் ஒரு trace-ஐ உங்கள் சோதனைகளுக்கு அருகிலுள்ள `test-results/` கோப்புறையில் எழுதுகிறது. Cucumber scenarios மற்றும் exports-object இடைமுகத்திற்கு, ஒவ்வொரு சோதனைக்கும் ஒரு trace எழுதி, தோல்வியடைந்தவற்றை மட்டும் வைத்துக்கொள்ளலாம்:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

`describe`/`it` இடைமுகத்தில், Nightwatch ஒரு கோப்புக்கு ஒருமுறை மட்டுமே சோதனையின் தொடக்கத்தைக் குறிப்பிடுகிறது; எனவே ஒரு சோதனைக்கான trace முழுக் கோப்பையும் உள்ளடக்கி, அதன் முதல் சோதனையின் பெயரைப் பெறுகிறது. அங்கு இயல்புநிலையான session-க்கு ஒரு trace என்பதையே வைத்துக்கொள்ளுங்கள்.

கோப்புறைகளை build artifact ஆகப் பதிவேற்றுங்கள். GitHub Actions-இல்:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

traces-ஐத் திறக்க, artifact-ஐப் பதிவிறக்கி, unzip செய்து, இயக்குங்கள்:

```sh
npx show-trace test-results/
```

[trace player](/docs/devtools/trace-player) ஒவ்வொரு trace-ஐயும் அதன் முடிவுடன் பட்டியலிடுகிறது, தோல்விகள் முதலில் வரும். இதில் dashboard-இல் உள்ள அதே tabs உள்ளன; அத்துடன் DOM time-travel, **A11y** tab மற்றும் element overlay (இவை Nightwatch கட்டளையில் ஒட்டக்கூடிய CSS locator-ஐ நகலெடுக்கின்றன), மேலும் run-இன் scrub செய்யக்கூடிய filmstrip ஆகியவையும் உள்ளன. எதையும் நிறுவாமல் ஒரு trace-ஐத் திறக்க, கோப்புறையை [trace.webdriver.io](https://trace.webdriver.io)-இல் இழுத்துப் போடுங்கள்; கோப்பு உங்கள் உலாவி tab-இலேயே படிக்கப்படுகிறது, எங்கும் பதிவேற்றப்படுவதில்லை.

Traces இயல்பாகவே password புலங்களையும் `Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-ஐயும் மறைக்கின்றன. ஒரு trace-ஐப் பகிர்வதற்கு முன், API tokens போன்ற பிற மதிப்புகளுக்கு [`secrets`](/docs/devtools/dashboard#secret-redaction) விருப்பத்தைச் சேர்க்கவும்.

## நிலையற்ற (flaky) சோதனையை டீபக் செய்தல் {#debug-a-flaky-test}

flaky சோதனை ஒரு இயக்கத்தில் தோல்வியடைந்து அடுத்ததில் வெற்றிபெறுகிறது. இரண்டு logs-ஐ அருகருகே படிப்பதற்குப் பதிலாக இரண்டு இயக்கங்களையும் ஒப்பிடுங்கள்.

உங்கள் கணினியில், தோல்வியடைந்த சோதனையின் வரிசையின் மேல் cursor-ஐ வைத்து, ▶-க்கு அருகிலுள்ள bug-and-play ஐகானைக் கிளிக் செய்யுங்கள். [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) தோல்வியடைந்த இயக்கத்தை வைத்துக்கொண்டு, சோதனையை மீண்டும் இயக்கி, இரண்டு இயக்கங்களையும் கட்டளைக்குக் கட்டளை சீரமைத்த **Compare** tab-ஐத் திறக்கிறது. அவை வேறுபடும் முதல் கட்டளை, assertion-இன் எதிர்பார்த்த மற்றும் பெறப்பட்ட மதிப்புகளுடன் முன்னிலைப்படுத்தப்படுகிறது.

CI-யில், Nightwatch-இன் `--retries` adapter-க்குத் தெரிவிக்காமலேயே அதே இயக்கத்திற்குள் சோதனையை மீண்டும் இயக்குகிறது; எனவே ஒரு சோதனைக்கு retry தேவைப்பட்டது என்பதற்காக மட்டும் trace-ஐ வைத்துக்கொள்ள முடியாது: தோல்வியடைந்து பின்னர் வெற்றிபெற்ற சோதனை வெற்றிபெற்றதாகவே கணக்கிடப்படுகிறது. CI-யில் ஒரு flake-ஐப் பிடிக்க, அதைத் தேடும் இயக்கங்களில் ஒவ்வொரு trace-ஐயும் வைத்துக்கொள்ளுங்கள்: மேலே உள்ள முதல் CI config-இல் உள்ளது போல `tracePolicy`-ஐ விட்டுவிடுங்கள், அப்போது trace mode அனைத்தையும் வைத்துக்கொள்ளும்.

## தோல்வியை ஒரு coding agent-இடம் ஒப்படைத்தல் {#hand-a-failure-to-a-coding-agent}

ஒவ்வொரு trace-இலும் `transcript.md` உள்ளது; இது சோதனையின் கட்டளைகளை அவற்றின் selectors, மதிப்புகள் மற்றும் பிழைகளுடன் சுருக்கும் ஒரு Markdown சுருக்கம். தோல்வியடைந்த சோதனையின் trace-ஐ உங்கள் agent-க்குச் சுட்டிக்காட்டி, முதலில் `transcript.md`-ஐப் படிக்கச் சொல்லுங்கள்; அல்லது transcript-ஐயும் தோல்வியடையும் பிழைகளையும் ஒரு chat-இல் ஒட்ட, player-இன் **Transcript** tab-இல் **Copy**-ஐக் கிளிக் செய்யுங்கள்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

**Network tab காலியாக உள்ளது.** அமைப்பில் காட்டியுள்ளபடி `desiredCapabilities`-இல் `'goog:loggingPrefs': { performance: 'ALL' }`-ஐச் சேர்க்கவும். console செய்திகளையும் நெட்வொர்க் கோரிக்கைகளையும் அவை நிகழும்போதே பெற, capabilities-இல் `webSocketUrl: true` உடன் `nightwatchDevtools()`-க்கு `bidi: true`-ஐயும் அனுப்புங்கள்.

**log-இல் `Could not find nightwatch config` மற்றும் `test rerun will be unavailable` என்று வருகிறது.** ▶ மற்றும் Preserve & Rerun பொத்தான்கள் உங்கள் config கோப்புடன் Nightwatch-ஐ மீண்டும் தொடங்குகின்றன, எனவே adapter அதைக் கண்டுபிடிக்க வேண்டும். அது `--config` (அல்லது `-c`) மூலம் அனுப்பப்பட்ட கோப்பைப் பயன்படுத்துகிறது; இல்லையெனில் தற்போதைய கோப்புறையிலோ அதற்கு மேலுள்ள கோப்புறையிலோ உள்ள முதல் `nightwatch.conf.*`-ஐப் பயன்படுத்துகிறது. `--config`-ஐ அனுப்புங்கள் அல்லது config கோப்பு உள்ள கோப்புறையிலிருந்தோ அதற்குக் கீழுள்ள கோப்புறையிலிருந்தோ Nightwatch-ஐ இயக்குங்கள்.

**சோதனைகள் முடிந்த பிறகும் run முடிவடையவில்லை.** live mode-இல், நீங்கள் dashboard சாளரத்தை மூடும் வரை run காத்திருக்கிறது. சாளரத்தைத் திறந்த நிலையில் வைத்துக்கொண்டு run-ஐ முடிக்க Ctrl+C அழுத்துங்கள், அல்லது CI-யில் trace mode-ஐப் பயன்படுத்துங்கள்.

## அடுத்த படிகள் {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): அனைத்து விருப்பங்கள், Cucumber அமைப்பு, screencasts மற்றும் BiDi capture.
- [Trace Mode](/docs/devtools/wdio/trace-mode): ஒரு trace-இல் என்ன உள்ளது, granularity மற்றும் retention எவ்வாறு செயல்படுகின்றன.
- [Trace Player](/docs/devtools/trace-player): player-இன் tabs, keyboard shortcuts மற்றும் பகிரக்கூடிய இணைப்புகள்.
- [Mobile Testing](/docs/devtools/mobile): Android மற்றும் iOS-இல் Appium சோதனைகளை டீபக் செய்தல்.