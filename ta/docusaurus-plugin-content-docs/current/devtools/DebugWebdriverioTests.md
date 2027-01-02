---
id: debug-webdriverio-tests
title: WebdriverIO சோதனைகளை பிழைத்திருத்துதல்
description: "ஒரு WebdriverIO சோதனை உங்கள் கணினியில் அல்லது CI-இல் மட்டும் ஏன் தோல்வியடைகிறது என்பதை, DevTools மூலம் ஒவ்வொரு படியின் பக்கம், ஸ்கிரீன்ஷாட், network கோரிக்கைகள் மற்றும் console வெளியீட்டை மீண்டும் இயக்கிப் பார்த்துக் கண்டறியுங்கள்."
---

தோல்வியடையும் ஒரு WebdriverIO சோதனை எந்த command அல்லது assertion உடைந்தது என்பதைச் சொல்கிறது, ஆனால் அந்தத் தருணத்தில் பக்கம் எப்படி இருந்தது, எந்தக் கோரிக்கை தோல்வியடைந்தது அல்லது browser console என்ன சொன்னது என்பதைச் சொல்வதில்லை. [WebdriverIO DevTools](/docs/devtools) ஒவ்வொரு command-க்கும் இவை அனைத்தையும் பதிவு செய்கிறது. தோல்வியடையும் சோதனையைக் கண்காணிக்கவும், ஒவ்வொரு படியையும் ஆய்வு செய்யவும், உங்கள் கணினியில் அதை மீண்டும் இயக்கவும் **live mode**-ஐப் பயன்படுத்துங்கள்; CI-இல் ஒவ்வொரு தோல்விக்கும் மீண்டும் இயக்கக்கூடிய ஒரு கோப்பை வைத்திருக்க **trace mode**-ஐப் பயன்படுத்துங்கள். இது Mocha, Jasmine மற்றும் Cucumber உடன், desktop மற்றும் mobile browsers-இலும் Appium apps-இலும் வேலை செய்கிறது. ஒரு native app-இல் பக்கமோ browser console-ஓ இல்லை, எனவே அங்கு DevTools ஒவ்வொரு படியின் ஸ்கிரீன்ஷாட்டையும் element tree-ஐயும் பதிவு செய்கிறது; [Mobile Testing](/docs/devtools/mobile) பார்க்கவும்.

## DevTools-ஐ அமைத்தல் {#set-up-devtools}

service-ஐ நிறுவுங்கள்:

```sh
npm install @wdio/devtools-service --save-dev
```

அதை உங்கள் config-இல் சேர்க்கவும்:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

இந்த service-க்கு Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ மற்றும் WebDriver BiDi கொண்ட ஒரு browser session (Chrome 114+, Firefox 130+) தேவை, இதை WebdriverIO தானாகவே இயக்குகிறது. அனைத்து விருப்பங்களும் [WebdriverIO DevTools](/docs/devtools/wdio) பக்கத்தில் உள்ளன.

## உங்கள் கணினியில் தோல்வியடையும் சோதனையைப் பிழைத்திருத்துதல் {#debug-a-failing-test-on-your-machine}

தோல்வியடையும் spec-ஐ இயக்குங்கள்:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

DevTools dashboard ஒரு புதிய browser சாளரத்தில் திறந்து, சோதனை இயங்கும்போது நிரம்புகிறது. இயக்கம் முடிந்ததும்:

1. sidebar-இல் தோல்வியடைந்த சோதனையைத் தேர்ந்தெடுங்கள். **Actions** பட்டியல் அதன் commands-ஐ அவை இயங்கிய வரிசையில் காட்டுகிறது, தோல்வியடைந்தது குறிக்கப்பட்டிருக்கும்.
2. ஒரு command-ஐத் தேர்ந்தெடுங்கள். அந்த command-க்குப் பிறகு பக்கம் எப்படி இருந்ததோ அதை browser pane காட்டுகிறது, எனவே நீங்கள் எதிர்பார்த்த element அங்கு இருந்ததா, மறைக்கப்பட்டிருந்ததா அல்லது மூடப்பட்டிருந்ததா என்பதைப் பார்க்கலாம்.
3. காரணத்தைக் கண்டறிய கீழே உள்ள tabs-ஐப் பயன்படுத்துங்கள்:

| நீங்கள் அறிய விரும்புவது | பார்க்க வேண்டியது |
| --- | --- |
| பிழையும் அதை எழுப்பிய வரியும் | **Errors**, பின்னர் சோதனைக் குறியீட்டைப் பார்க்க **Source** |
| தேர்ந்தெடுக்கப்பட்ட command எதனுடன் அழைக்கப்பட்டது, அது என்ன திருப்பியது | **Log** |
| ஒரு API அழைப்பு தோல்வியடைந்ததா அல்லது எதிர்பாராத ஒன்றைத் திருப்பியதா | **Network**, பின்னர் ஒரு கோரிக்கையின் headers, status மற்றும் timing-க்கு அதைத் தேர்ந்தெடுங்கள் |
| app ஒரு பிழையைப் பதிவு செய்ததா அல்லது exception-ஐ எறிந்ததா | **Console** |

4. சோதனையையோ app-ஐயோ சரிசெய்து, அந்தச் சோதனையை மட்டும் மீண்டும் இயக்க அதன் வரிசையில் உள்ள ▶-ஐக் கிளிக் செய்யுங்கள். மறு இயக்கம் ஒரு புதிய test process-ஐத் தொடங்குவதால், அது நீங்கள் திருத்திய குறியீட்டை இயக்கி, அதே சாளரத்தில் stream செய்கிறது.

அதற்குப் பதிலாக சோதனையில் ஒரு இடத்தில் நிறுத்தி commands-ஐக் கைமுறையாக முயற்சிக்க, [`browser.debug()`](/docs/debugging#the-debug-command)-ஐப் பயன்படுத்துங்கள்.

## உள்ளூரில் தேர்ச்சி பெற்று CI-இல் தோல்வியடையும் சோதனையைப் பிழைத்திருத்துதல் {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI-இல் dashboard-ஐத் திறக்க திரை இல்லை, எனவே அதற்குப் பதிலாக ஒரு trace-ஐப் பதிவு செய்யுங்கள். CI-இல் மட்டும் trace mode-க்கு மாறி, தோல்வியடைந்த சோதனைகளை மட்டும் வைத்திருங்கள்:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

ஒவ்வொரு worker-இன் முடிவிலும், service தான் வைத்திருந்த ஒவ்வொரு trace-இன் பாதையையும் அச்சிடுகிறது:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Traces உங்கள் WebdriverIO config-க்கு அருகிலுள்ள `test-results/` கோப்புறையில், அல்லது நீங்கள் `outputDir` அமைத்திருந்தால் அதற்குள் எழுதப்படுகின்றன. தேர்ச்சி பெறும் சோதனை எதையும் எழுதாது, எனவே ஒரு பச்சை இயக்கம் பதிவேற்ற எதையும் விட்டுச் செல்லாது. கோப்புறையை ஒரு build artifact ஆகப் பதிவேற்றுங்கள். GitHub Actions-இல்:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

traces-ஐத் திறக்க, artifact-ஐப் பதிவிறக்கி, unzip செய்து, இதை இயக்குங்கள்:

```sh
npx show-trace test-results/
```

[trace player](/docs/devtools/trace-player) ஒவ்வொரு சோதனையையும் அதன் விளைவுடன், தோல்விகளை முதலில் வைத்துப் பட்டியலிடுகிறது. இதில் dashboard-இல் உள்ள அதே tabs உள்ளன, கூடுதலாக DOM time-travel, வேலை செய்யும் selector-ஐ நகலெடுக்க **A11y** tab மற்றும் இயக்கத்தின் scrub செய்யக்கூடிய filmstrip உள்ளன. எதையும் நிறுவாமல் ஒரு trace-ஐத் திறக்க, கோப்புறையை [trace.webdriver.io](https://trace.webdriver.io)-இல் இழுத்துவிடுங்கள்; கோப்பு உங்கள் browser tab-இலேயே படிக்கப்படுகிறது, எங்கும் பதிவேற்றப்படுவதில்லை.

Traces இயல்பாகவே password புலங்களையும் `Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-ஐயும் மறைக்கின்றன. ஒரு trace-ஐப் பகிர்வதற்கு முன், API tokens போன்ற பிற மதிப்புகளுக்கு [`secrets`](/docs/devtools/dashboard#secret-redaction) விருப்பத்தைச் சேர்க்கவும்.

## நிலையற்ற (flaky) சோதனையைப் பிழைத்திருத்துதல் {#debug-a-flaky-test}

ஒரு flaky சோதனை ஒரு இயக்கத்தில் தோல்வியடைந்து அடுத்ததில் தேர்ச்சி பெறுகிறது. இரண்டு logs-ஐ அருகருகே படிப்பதற்குப் பதிலாக இரண்டு இயக்கங்களையும் ஒப்பிடுங்கள்.

உங்கள் கணினியில், தோல்வியடைந்த சோதனையின் வரிசையின் மீது hover செய்து ▶-க்கு அருகிலுள்ள bug-and-play ஐகானைக் கிளிக் செய்யுங்கள். [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) தோல்வியடைந்த இயக்கத்தை வைத்துக்கொண்டு, சோதனையை மீண்டும் இயக்கி, இரண்டு இயக்கங்களும் command வாரியாக சீரமைக்கப்பட்ட **Compare** tab-ஐத் திறக்கிறது. அவை வேறுபடும் முதல் command, assertion-இன் எதிர்பார்க்கப்பட்ட மற்றும் பெறப்பட்ட மதிப்புகளுடன் முன்னிலைப்படுத்தப்படுகிறது.

CI-இல், தோல்வியடைந்த சோதனைகளை ஒருமுறை மீண்டும் முயற்சிக்கவும், மேலும் retry தேவைப்பட்ட ஒவ்வொரு சோதனையையும் வைத்திருக்கும்படி முந்தைய பிரிவின் policy-ஐ மாற்றவும்:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

ஒவ்வொரு முயற்சியும் தனக்கென ஒரு கோப்புறையை எழுதுகிறது, எடுத்துக்காட்டாக முதல் முயற்சிக்கு `test-results/login_e2e-logs-in-chrome/trace.zip` மற்றும் retry-க்கு `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`, எனவே தோல்வியடைந்த முயற்சியைத் தேர்ச்சி பெற்றதற்கு அருகில் திறக்கலாம். `specFileRetries` மூலம் அமைக்கப்பட்ட retries ஒரு புதிய worker-இல் இயங்குவதால் அவை retries ஆகக் கண்காணிக்கப்படுவதில்லை; framework-இன் சொந்த retries-ஐப் பயன்படுத்துங்கள் (`mochaOpts.retries` அல்லது `cucumberOpts.retry`). பிற policies [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy)-இன் கீழ் பட்டியலிடப்பட்டுள்ளன.

## ஒரு தோல்வியை coding agent-இடம் ஒப்படைத்தல் {#hand-a-failure-to-a-coding-agent}

ஒவ்வொரு trace-இலும் `transcript.md` உள்ளது, இது சோதனையின் commands-ஐ அவற்றின் selectors, மதிப்புகள் மற்றும் பிழைகளுடன் கொண்ட ஒரு Markdown சுருக்கம். உங்கள் agent-ஐ தோல்வியடைந்த சோதனையின் கோப்புறைக்குச் சுட்டிக்காட்டி, முதலில் `transcript.md`-ஐப் படிக்கச் சொல்லுங்கள், அல்லது transcript-ஐயும் தோல்வியடையும் பிழைகளையும் ஒரு chat-இல் ஒட்ட player-இன் **Transcript** tab-இல் உள்ள **Copy**-ஐக் கிளிக் செய்யுங்கள். agent unzip செய்யாமல் படிக்கக்கூடிய சாதாரண கோப்புகளாக trace-ஐ எழுத `traceFormat: 'ndjson-directory'` அமைக்கவும். அந்த அமைப்பின் மீதியை [AI Agents](/docs/ai-agents) விவரிக்கிறது.

## சிக்கல் தீர்த்தல் {#troubleshooting}

**தோல்வியடைந்த இயக்கத்திற்குப் பிறகு `test-results/` காலியாக உள்ளது.** மேலே உள்ள config trace mode-ஐத் தேர்ந்தெடுக்கும்படி job `CI` அமைக்கப்பட்டு இயங்குகிறதா என்பதைச் சரிபார்த்து, வெளியீட்டில் `DevTools trace saved to` வரியைத் தேடுங்கள். `tracePolicy: 'retain-on-failure'` உடன், தோல்வியடைந்து பின்னர் retry-இல் தேர்ச்சி பெற்ற சோதனை தேர்ச்சி பெற்றதாகக் கணக்கிடப்பட்டு வைக்கப்படுவதில்லை; அதை வைத்திருக்க `'retain-on-failure-and-retries'`-ஐப் பயன்படுத்துங்கள்.

**native app-க்கு Network tab காலியாக உள்ளது.** ஒரு native app-இல் கோரிக்கைகளைப் படிக்க பக்கம் இல்லை, மேலும் Appium WebDriver BiDi-ஐ வழங்குவதில்லை. [Native app network](/docs/devtools/mobile#native-app-network)-இல் விவரிக்கப்பட்டுள்ளபடி, Appium 3 உடன் Android-இல் வேலை செய்யும் appium-interceptor plugin மூலம் app-இன் traffic-ஐப் பிடியுங்கள். Appium sessions-க்கு, capability block-இல் `'wdio:enforceWebDriverClassic': true`-ஐயும் அமைக்கவும்.

## அடுத்த படிகள் {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): granularity, retention, screenshots மற்றும் video உட்பட ஒவ்வொரு trace விருப்பமும்.
- [Trace Player](/docs/devtools/trace-player): player-இன் tabs, keyboard shortcuts மற்றும் பகிரக்கூடிய links.
- [Mobile Testing](/docs/devtools/mobile): Android மற்றும் iOS-இல் Appium சோதனைகளைப் பிழைத்திருத்துதல்.
- [Allure Integration](/docs/devtools/allure): Allure அறிக்கையுடன் traces-ஐ இணைத்தல்.
- [Debugging](/docs/debugging): `browser.debug()`, IDE breakpoints மற்றும் profiling.