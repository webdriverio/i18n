---
id: testrunner
title: டெஸ்ட்ரன்னர்
description: "@wdio/cli இலிருந்து WDIO டெஸ்ட்ரன்னரை நிறுவி, அதன் config, run, install, repl மற்றும் session கட்டளைகளைப் பயன்படுத்தி டெஸ்ட் தொகுப்புகளை அமைத்து இயக்கவும்."
---

WebdriverIO டெஸ்ட்ரன்னர் உங்கள் டெஸ்ட் தொகுப்பை ஒரு கட்டமைப்புக் கோப்பிலிருந்து இயக்குகிறது. இது ஒவ்வொரு capability-க்கும் ஒரு worker-ஐத் தொடங்குகிறது, உங்கள் framework, services மற்றும் reporters-ஐ இணைக்கிறது, மேலும் specs-ஐ இணையாக இயக்குகிறது. ஒவ்வொரு டெஸ்ட் திட்டத்திற்கும் இதைப் பயன்படுத்தவும்; WebdriverIO-வை உங்கள் சொந்த கருவிகளில் உட்பொதிக்கும்போது மட்டுமே [standalone mode](/docs/setuptypes)-ஐப் பயன்படுத்தவும்.

டெஸ்ட்ரன்னர் `@wdio/cli` தொகுப்பில் வருகிறது:

```sh npm2yarn
npm install --save-dev @wdio/cli
```

`@wdio/cli` இன்னும் நிறுவப்படாதபோதும் `npx wdio` அதே CLI-ஐ இயக்குகிறது. npm ஆனது scope இல்லாத [`wdio`](https://www.npmjs.com/package/wdio) தொகுப்பை நிறுவுகிறது, அந்தத் தொகுப்பு `@wdio/cli`-ஐத் தொடங்குகிறது.

புதிய திட்டத்தை அமைக்க, கட்டமைப்பு வழிகாட்டியை (wizard) இயக்கவும். அது சில கேள்விகளைக் கேட்டு, தொகுப்புகளை நிறுவி, ஒரு `wdio.conf.ts`-ஐ எழுதுகிறது:

```sh
npx wdio config
```

பின்னர் உங்கள் டெஸ்ட்களை இயக்கவும்:

```sh
npx wdio run wdio.conf.ts
```

`run` என்பது இயல்புநிலை கட்டளை, எனவே `npx wdio wdio.conf.ts` அதையே செய்கிறது. உங்கள் specs-இல், `@wdio/globals`-இலிருந்து session-ஐ import செய்யவும்:

```ts title="test/specs/example.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('has a title', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle(expect.stringContaining('WebdriverIO'))
    })
})
```

`wdio.conf.ts`-இன் ஒவ்வொரு விருப்பத்திற்கும் [Configuration File](/docs/configurationfile)-ஐப் பார்க்கவும்.

## கட்டளைகள் {#commands}

```sh
$ npx wdio --help

wdio [command]

Commands:
  wdio config                           Initialize WebdriverIO and setup
                                        configuration in your current project.
  wdio install <type> <name>            Add a `reporter`, `service`, or
                                        `framework` to your WebdriverIO project.
  wdio repl [option] [capabilities]     Run WebDriver session in command line
  wdio run <configPath>                 Run your WDIO configuration file to
                                        initialize your tests. (default)
  wdio session [action..]               Drive a browser, mobile app or desktop
                                        app from the shell

Options:
  --help     Show help                                                 [boolean]
  --version  Show version number                                       [boolean]
```

ஒவ்வொரு கட்டளையும் `--help` மூலம் அதன் சொந்த விருப்பங்களைக் காட்டுகிறது, எ.கா. `npx wdio run --help`.

### `wdio config` {#wdio-config}

`config` கட்டளை கட்டமைப்பு வழிகாட்டியை இயக்கி, உங்கள் பதில்களின் அடிப்படையில் ஒரு `wdio.conf.ts` (அல்லது `wdio.conf.js`) கோப்பை உருவாக்குகிறது.

```sh
npx wdio config
```

கேள்விகள் கேட்காமல் இயல்புநிலைகளை (Mocha, Chrome மற்றும் page objects) பயன்படுத்த `--yes`-ஐ அனுப்பவும். ஒவ்வொரு வழிகாட்டி கேள்விக்கும் ஒரு flag உள்ளது, எனவே அவற்றில் சிலவற்றுக்கோ அல்லது அனைத்திற்கோ கட்டளை வரியிலேயே பதிலளிக்கலாம்:

```sh
npx wdio config --yes --framework cucumber --no-typescript --reporters spec,junit
```

விருப்பங்கள்:

```
-y, --yes      will fill in all config defaults without prompting
                                                      [boolean] [default: false]
-t, --npmTag   define NPM tag to use for WebdriverIO related packages
                                                    [string] [default: "latest"]
    --help     Show help, including a flag for every wizard question   [boolean]
```

வழிகாட்டி, அதை இயக்கும் package manager மூலம் தொகுப்புகளை நிறுவுகிறது: `pnpm wdio config` pnpm-ஐப் பயன்படுத்துகிறது, `yarn wdio config` Yarn-ஐப் பயன்படுத்துகிறது, `npx` npm-ஐப் பயன்படுத்துகிறது.

`npx wdio config --help` வழிகாட்டி flags-ஐயும் அவை ஏற்கும் மதிப்புகளையும் பட்டியலிடுகிறது. உங்கள் அமைப்பிற்கு வழிகாட்டி கேட்காத கேள்விக்கான flag பிழையாகும், அது வழங்காத மதிப்பும் பிழையாகும். எடுத்துக்காட்டுகளுக்கு [Answer the wizard with flags](/docs/gettingstarted#answer-the-wizard-with-flags)-ஐப் பார்க்கவும்.

### `wdio run` {#wdio-run}

> இது உங்கள் கட்டமைப்பை இயக்குவதற்கான இயல்புநிலை கட்டளை.

`run` கட்டளை உங்கள் கட்டமைப்புக் கோப்பை ஏற்றி உங்கள் டெஸ்ட்களை இயக்குகிறது. கட்டளை வரி விருப்பங்கள் கட்டமைப்புக் கோப்பில் உள்ள பொருந்தும் விருப்பங்களை மேலெழுதுகின்றன.

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

விருப்பங்கள்:

```
    --watch            Run WebdriverIO in watch mode                   [boolean]
-h, --hostname         automation driver host address                   [string]
-p, --port             automation driver port                           [number]
    --path             path to WebDriver endpoints (default "/")        [string]
-u, --user             username if using a cloud service as automation backend
                                                                        [string]
-k, --key              corresponding access key to the user             [string]
-l, --logLevel         level of logging verbosity
                [choices: "trace", "debug", "info", "warn", "error", "silent"]
    --bail             stop test runner after specific amount of tests have
                       failed                                           [number]
    --globalTimeout    stop test runner after the run took this many
                       milliseconds, still running onComplete hooks     [number]
    --baseUrl          shorten url command calls by setting a base url  [string]
-w, --waitforTimeout   timeout for all waitForXXX commands              [number]
-s, --updateSnapshots  update DOM, image or test snapshots              [string]
-f, --framework        defines the framework (Mocha, Jasmine or Cucumber) to
                       run the specs                                    [string]
-r, --reporters        reporters to print out the results on stdout      [array]
    --suite            overwrites the specs attribute and runs the defined
                       suite                                             [array]
    --spec             run only a certain spec file or wildcard - overrides
                       specs piped from stdin                            [array]
    --exclude          exclude certain spec file or wildcard from the test run
                       - overrides exclude piped from stdin              [array]
    --repeat           Repeat specific specs and/or suites N times      [number]
    --mochaOpts        Mocha options
    --jasmineOpts      Jasmine options
    --cucumberOpts     Cucumber options
    --coverage         Enable coverage for browser runner
    --headless         run all browser instances in headless mode, overrides
                       capability settings in wdio.conf.js             [boolean]
    --shard            Shard tests and execute only the selected shard.
                       Specify in the one-based form like `--shard x/y`, where
                       x is the current and y the total shard.
    --cpuProf          Enable Node.js CPU profiling for worker processes
                       (--cpu-prof)                                    [boolean]
    --heapProf         Enable Node.js heap profiling for worker processes
                       (--heap-prof)                                   [boolean]
    --debug            Pause failing tests and browser.debug() in an agent
                       session. Only `agent` is supported
                                                   [string] [choices: "agent"]
    --tsConfigPath     custom path for `tsconfig.json`                  [string]
```

எடுத்துக்காட்டுகள்:

```sh
# ஒரு suite-ஐ இயக்கவும்
npx wdio run wdio.conf.ts --suite login

# நான்கு shards-இல் முதலாவதை இயக்கவும், எ.கா. ஒரு CI matrix-இல்
npx wdio run wdio.conf.ts --shard 1/4

# அனைத்து உலாவிகளையும் headless-ஆக இயக்கவும், அல்லது headed mode-ஐ கட்டாயப்படுத்தவும்
npx wdio run wdio.conf.ts --headless
npx wdio run wdio.conf.ts --headless=false

# dot notation மூலம் framework விருப்பங்களை அமைக்கவும்
npx wdio run wdio.conf.ts --mochaOpts.timeout 60000

# வரி எண் மூலம் ஒரு Cucumber scenario-வை இயக்கவும்
npx wdio run wdio.conf.ts --spec ./features/login.feature:5

# தனிப்பயன் tsconfig.json-ஐப் பயன்படுத்தவும்
npx wdio run wdio.conf.ts --tsConfigPath=./configs/bdd-tsconfig.json

# தோல்வியடையும் டெஸ்ட்களையும் browser.debug()-ஐயும் இடைநிறுத்தி, ஒரு coding agent அவற்றை ஆய்வு செய்ய அனுமதிக்கவும்
npx wdio run wdio.conf.ts --debug=agent
```

`--tsConfigPath` உங்கள் கட்டமைப்பின் [`tsConfigPath`](/docs/configurationfile) அமைப்பை மேலெழுதுகிறது. WebdriverIO உங்கள் specs-ஐ `tsx` மூலம் எவ்வாறு compile செய்கிறது என்பதற்கு [TypeScript](/docs/typescript)-ஐப் பார்க்கவும்.

### `wdio install` {#wdio-install}

`install` கட்டளை ஏற்கனவே உள்ள திட்டத்தில் ஒரு reporter, service, framework, plugin அல்லது runner-ஐச் சேர்க்கிறது. அது தொகுப்பை நிறுவி, உங்கள் `package.json`-இல் சேர்த்து, உங்கள் கட்டமைப்புக் கோப்பைப் புதுப்பிக்கிறது.

```sh
npx wdio install service sauce        # @wdio/sauce-service-ஐ நிறுவுகிறது
npx wdio install reporter dot         # @wdio/dot-reporter-ஐ நிறுவுகிறது
npx wdio install framework mocha      # @wdio/mocha-framework-ஐ நிறுவுகிறது
```

கட்டளையை இயக்கும் package manager மூலம் தொகுப்புகள் நிறுவப்படுகின்றன, எனவே `pnpm wdio install reporter dot` pnpm மூலமும், `yarn wdio install reporter dot` Yarn மூலமும் நிறுவுகிறது. `npx` மற்றும் நேரடி அழைப்புகள் npm-ஐப் பயன்படுத்துகின்றன.

உங்கள் கட்டமைப்புக் கோப்பு தற்போதைய கோப்புறையில் உள்ள `wdio.conf.(js|ts|cjs|mjs)` இல்லையெனில், அதன் இருப்பிடத்தை அனுப்பவும்:

```sh
npx wdio install service sauce --config="./path/to/wdio.conf.ts"
```

`npx wdio install --help` ஆதரிக்கப்படும் ஒவ்வொரு தொகுப்பையும் அதன் npm பெயருடன் காட்டுகிறது.

#### ஆதரிக்கப்படும் services பட்டியல் {#list-of-supported-services}

```
visual, ai, vite, nuxt, firefox-profile, gmail, sauce, testingbot,
browserstack, lighthouse, vscode, electron, tauri, tauri-plugin, dioxus,
appium, camera, eslinter, lambdatest, tvlabs, zafira-listener, reportportal,
docker, ui5, wiremock, ng-apimock, slack, cucumber-viewport-logger, intercept,
novus-visual-regression, rerun, winappdriver, ywinappdriver, performancetotal,
cleanuptotal, aws-device-farm, ms-teams, tesults, azure-devops, google-chat,
qmate-service, robonut, qunit, roku, obsidian, null-driver
```

#### ஆதரிக்கப்படும் reporters பட்டியல் {#list-of-supported-reporters}

```
spec, dot, junit, allure, sumologic, concise, json, reportportal, video,
cucumberjs-json, mochawesome, timeline, html, slack, teamcity, delta,
testrail, light, jsonhtml
```

#### ஆதரிக்கப்படும் frameworks பட்டியல் {#list-of-supported-frameworks}

```
mocha, jasmine, cucumber
```

#### ஆதரிக்கப்படும் plugins மற்றும் runners பட்டியல் {#list-of-supported-plugins-and-runners}

```
plugin: wait-for, harness, testing-library
runner: local, browser
```

### `wdio repl` {#wdio-repl}

`repl` கட்டளை ஒரு WebDriver session-ஐத் தொடங்கி, WebdriverIO கட்டளைகளை இயக்கக்கூடிய ஊடாடும் prompt-ஐத் திறக்கிறது. spec எழுதாமலேயே selectors மற்றும் கட்டளைகளை முயற்சிக்க இதைப் பயன்படுத்தவும். மேலும் அறிய [REPL interface](/docs/repl)-ஐப் பார்க்கவும்.

உள்ளூர் Chrome-ஐத் தொடங்கவும்:

```sh
npx wdio repl chrome
```

Sauce Labs cloud-இல் இயக்கவும்:

```sh
npx wdio repl chrome --user $SAUCE_USERNAME --key $SAUCE_ACCESS_KEY
```

உங்கள் கட்டமைப்புக் கோப்பிலிருந்து ஒரு capability-ஐ, index மூலமோ அல்லது அதன் multi-remote பெயர் மூலமோ பயன்படுத்தவும்:

```sh
npx wdio repl ./wdio.conf.ts 0 -p 9515
```

புதிய உலாவியைத் தொடங்குவதற்குப் பதிலாக, இயங்கிக்கொண்டிருக்கும் [`wdio session`](/docs/session)-உடன் இணைக்கவும்:

```sh
npx wdio repl --session default
```

`repl` ஆனது [run கட்டளை](#wdio-run)-யின் இணைப்பு விருப்பங்களையும் (`--hostname`, `--port`, `--path`, `--user`, `--key`, `--logLevel`, ...) இந்த mobile விருப்பங்களையும் ஏற்கிறது. நீண்ட `--user` மற்றும் `--udid` வடிவங்களைப் பயன்படுத்தவும்: `-u` இரண்டுக்கும் குறுகிய alias ஆகும்.

```
-v, --platformVersion  Version of OS for mobile devices                 [string]
-d, --deviceName       Device name for mobile devices                   [string]
    --udid             UDID of real mobile devices                      [string]
-s, --session          Attach to a running `wdio session` instead of starting a
                       browser                                          [string]
```

### `wdio session` {#wdio-session}

`session` கட்டளை ஒரு உலாவி, mobile app அல்லது desktop app-ஐ shell-இலிருந்து, ஒவ்வொரு அழைப்புக்கும் ஒரு கட்டளையாக இயக்குகிறது. இது coding agents-க்காக உருவாக்கப்பட்டது: அவை ஒரு session-ஐத் திறந்து, snapshots எடுத்து, click செய்து type செய்து, தாங்கள் செய்ததை ஒரு டெஸ்டாக export செய்கின்றன. பணிப்பாய்வுக்கு [wdio session](/docs/session)-ஐயும், ஒவ்வொரு action-க்கும் [wdio session commands](/docs/session-commands)-ஐயும் பார்க்கவும்.

```sh
npx wdio session --help
```

## அடுத்த படிகள் {#next-steps}

- [Configuration File](/docs/configurationfile): `wdio.conf.ts`-இன் ஒவ்வொரு விருப்பமும்
- [Getting Started](/docs/gettingstarted): வழிகாட்டி மூலம் ஒரு திட்டத்தை அமைக்கவும்
- [REPL interface](/docs/repl): கட்டளைகளை ஊடாடும் வகையில் debug செய்யவும்
- [wdio session](/docs/session): shell அல்லது ஒரு agent மூலம் உலாவியை இயக்கவும்