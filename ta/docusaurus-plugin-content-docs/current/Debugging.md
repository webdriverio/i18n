---
id: debugging
title: பிழைத்திருத்தம்
description: "browser.debug, தோல்வியடைந்த ஓட்டங்களின் DevTools மறுஇயக்கம், VS Code அல்லது WebStorm breakpoints, flaky tests-க்கான உத்திகள், மற்றும் CPU மற்றும் heap profiling மூலம் WebdriverIO சோதனைகளைப் பிழைத்திருத்தம் செய்யுங்கள்."
---

பல processes பல உலாவிகளில் டஜன் கணக்கான சோதனைகளைத் தொடங்கும்போது பிழைத்திருத்தம் செய்வது கணிசமாகக் கடினமாகிறது.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

தொடக்கமாக, `maxInstances`-ஐ `1` ஆக அமைப்பதன் மூலம் parallelism-ஐக் கட்டுப்படுத்துவதும், பிழைத்திருத்தம் செய்ய வேண்டிய specs மற்றும் உலாவிகளை மட்டுமே இலக்காகக் கொள்வதும் மிகவும் உதவியாக இருக்கும்.

`wdio.conf`-இல்:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Debug கட்டளை {#the-debug-command}

பல சந்தர்ப்பங்களில், உங்கள் சோதனையை இடைநிறுத்தி உலாவியை ஆய்வு செய்ய [`browser.debug()`](/docs/api/browser/debug)-ஐப் பயன்படுத்தலாம்.

உங்கள் command line interface-உம் REPL பயன்முறைக்கு மாறும். இந்தப் பயன்முறை பக்கத்தில் உள்ள கட்டளைகள் மற்றும் elements-உடன் பரிசோதித்துப் பார்க்க உங்களை அனுமதிக்கிறது. REPL பயன்முறையில், உங்கள் சோதனைகளில் செய்வது போலவே `browser` object&mdash;அல்லது `$` மற்றும் `$$` functions&mdash;ஐ அணுகலாம்.

`browser.debug()`-ஐப் பயன்படுத்தும்போது, சோதனை அதிக நேரம் எடுப்பதால் test runner அதைத் தோல்வியடையச் செய்வதைத் தடுக்க, test runner-இன் timeout-ஐ அதிகரிக்க வேண்டியிருக்கும். உதாரணமாக:

`wdio.conf`-இல்:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

பிற frameworks-ஐப் பயன்படுத்தி இதை எவ்வாறு செய்வது என்பது பற்றிய கூடுதல் தகவலுக்கு [timeouts](timeouts)-ஐப் பார்க்கவும்.

பிழைத்திருத்தத்திற்குப் பிறகு சோதனைகளைத் தொடர, shell-இல் `^C` shortcut அல்லது `.exit` கட்டளையைப் பயன்படுத்தவும்.

### ஒரு coding agent-க்காக இடைநிறுத்துதல் (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` framework timeout-ஐ 24 மணி நேரமாக உயர்த்துகிறது, மேலும் ஒரு spec `await browser.debug()`-ஐ அழைக்கும்போது அல்லது ஒரு சோதனை தோல்வியடையும்போது worker-ஐ இடைநிறுத்துகிறது. ஓட்டம் பின்வருவது போன்ற ஒரு வரியை அச்சிடும்:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

இடைநிறுத்தப்பட்ட உலாவியை [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …) மூலம் ஆய்வு செய்யுங்கள், பின்னர் தொடர `wdio session -s debug-0-0 resume`-ஐப் பயன்படுத்துங்கள். `wdio session -s debug-0-0 close` இடைநிறுத்தப்பட்ட சோதனையை `Session closed from wdio session` உடன் தோல்வியடையச் செய்கிறது. Session பெயர் `debug-<cid>` ஆகும் (முதல் worker-க்கு `debug-0-0`). அந்த workflow-இன் மீதமுள்ள பகுதி [WebdriverIO Session](/docs/session) பிரிவில் உள்ளது.

## தோல்வியடைந்த சோதனையை DevTools மூலம் மறுஇயக்குதல் {#replay-a-failed-test-with-devtools}

`browser.debug()` இன்னும் இயங்கிக்கொண்டிருக்கும் ஒரு சோதனையை இடைநிறுத்துகிறது. ஏற்கனவே தோல்வியடைந்த ஒரு சோதனை ஏன் தோல்வியடைந்தது என்பதைக் கண்டறிய, CI-இல் மட்டுமே தோல்வியடையும் சோதனை உட்பட, [WebdriverIO DevTools](/docs/devtools) ஒவ்வொரு கட்டளையின் பக்கம், screenshot, network requests மற்றும் console output ஆகியவற்றைப் பதிவு செய்கிறது, எனவே பின்னர் ஓட்டத்தைப் படிப்படியாகப் பார்க்கலாம். `@wdio/devtools-service`-ஐ நிறுவி, `wdio.conf`-இல் `services`-இல் `'devtools'`-ஐச் சேர்த்து, தோல்வியடையும் spec-ஐ இயக்கி, dashboard-இல் தோல்வியடைந்த கட்டளையைத் தேர்ந்தெடுக்கவும். CI-இல், trace mode ஒவ்வொரு தோல்வியடைந்த சோதனையின் மறுஇயக்கக்கூடிய கோப்பை வைத்திருக்கும்.

[Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) வழிகாட்டி உங்கள் கணினியில் தோல்வியடையும் சோதனை, CI-இல் மட்டுமே தோல்வியடையும் சோதனை, மற்றும் ஒரு flaky சோதனை ஆகியவற்றை விளக்குகிறது. இதே முறை [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript மற்றும் Python) மற்றும் [Nightwatch](/docs/devtools/debug-nightwatch-tests) சோதனைகளுக்கும் வேலை செய்யும்.

## Dynamic configuration {#dynamic-configuration}

`wdio.conf.js` Javascript-ஐக் கொண்டிருக்கலாம் என்பதைக் கவனிக்கவும். உங்கள் timeout மதிப்பை நிரந்தரமாக 1 நாளாக மாற்ற நீங்கள் விரும்பமாட்டீர்கள் என்பதால், environment variable-ஐப் பயன்படுத்தி command line-இலிருந்து இந்த அமைப்புகளை மாற்றுவது பெரும்பாலும் உதவியாக இருக்கும்.

இந்த நுட்பத்தைப் பயன்படுத்தி, configuration-ஐ dynamic ஆக மாற்றலாம்:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

பின்னர் `wdio` கட்டளைக்கு முன் `debug` flag-ஐச் சேர்க்கலாம்:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...மேலும் உங்கள் spec கோப்பை DevTools மூலம் பிழைத்திருத்தம் செய்யுங்கள்!

## Visual Studio Code (VSCode) மூலம் பிழைத்திருத்தம் {#debugging-with-visual-studio-code-vscode}

சமீபத்திய VSCode-இல் breakpoints மூலம் உங்கள் சோதனைகளைப் பிழைத்திருத்தம் செய்ய விரும்பினால், debugger-ஐத் தொடங்க உங்களுக்கு இரண்டு விருப்பங்கள் உள்ளன, அவற்றில் விருப்பம் 1 எளிதான முறையாகும்:
 1. debugger-ஐ தானாக இணைத்தல்
 2. configuration கோப்பைப் பயன்படுத்தி debugger-ஐ இணைத்தல்

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

VSCode-இல் பின்வரும் படிகளைப் பின்பற்றுவதன் மூலம் debugger-ஐ தானாக இணைக்கலாம்:
 - CMD + Shift + P (Linux மற்றும் Macos) அல்லது CTRL + Shift + P (Windows) அழுத்தவும்
 - input field-இல் "attach" என தட்டச்சு செய்யவும்
 - "Debug: Toggle Auto Attach"-ஐத் தேர்ந்தெடுக்கவும்
 - "Only With Flag"-ஐத் தேர்ந்தெடுக்கவும்

 அவ்வளவுதான்! இப்போது உங்கள் சோதனைகளை இயக்கும்போது (முன்பு காட்டியபடி உங்கள் config-இல் --inspect flag அமைக்கப்பட்டிருக்க வேண்டும் என்பதை நினைவில் கொள்ளுங்கள்) அது தானாகவே debugger-ஐத் தொடங்கி, அது அடையும் முதல் breakpoint-இல் நிறுத்தும்.

### VSCode Configuration கோப்பு {#vscode-configuration-file}

அனைத்து அல்லது தேர்ந்தெடுக்கப்பட்ட spec கோப்பு(களை) இயக்க முடியும். Debug configuration(கள்) `.vscode/launch.json`-இல் சேர்க்கப்பட வேண்டும், தேர்ந்தெடுக்கப்பட்ட spec-ஐப் பிழைத்திருத்தம் செய்ய பின்வரும் config-ஐச் சேர்க்கவும்:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

அனைத்து spec கோப்புகளையும் இயக்க `"args"`-இலிருந்து `"--spec", "${file}"`-ஐ நீக்கவும்

உதாரணம்: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

கூடுதல் தகவல்: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Atom உடன் Dynamic Repl {#dynamic-repl-with-atom}

நீங்கள் ஒரு [Atom](https://atom.io/) hacker என்றால், [@kurtharriger](https://github.com/kurtharriger) உருவாக்கிய [`wdio-repl`](https://github.com/kurtharriger/wdio-repl)-ஐ முயற்சிக்கலாம், இது Atom-இல் தனித்தனி code வரிகளை இயக்க உங்களை அனுமதிக்கும் ஒரு dynamic repl ஆகும். ஒரு demo-வைப் பார்க்க [இந்த](https://www.youtube.com/watch?v=kdM05ChhLQE) YouTube வீடியோவைப் பாருங்கள்.

## WebStorm / Intellij மூலம் பிழைத்திருத்தம் {#debugging-with-webstorm--intellij}
இது போன்ற ஒரு node.js debug configuration-ஐ உருவாக்கலாம்:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Configuration-ஐ எவ்வாறு உருவாக்குவது என்பது பற்றிய கூடுதல் தகவலுக்கு இந்த [YouTube வீடியோவைப்](https://www.youtube.com/watch?v=Qcqnmle6Wu8) பாருங்கள்.

## Flaky சோதனைகளைப் பிழைத்திருத்தம் செய்தல் {#debugging-flaky-tests}

Flaky சோதனைகளைப் பிழைத்திருத்தம் செய்வது மிகவும் கடினமாக இருக்கலாம், எனவே உங்கள் CI-இல் கிடைத்த அந்த flaky முடிவை உள்ளூரில் மீண்டும் உருவாக்க முயற்சிப்பதற்கான சில உதவிக்குறிப்புகள் இங்கே உள்ளன.

### தோல்வியடைந்த ஓட்டத்தை வெற்றிகரமான ஓட்டத்துடன் ஒப்பிடுதல் {#compare-a-failed-run-with-a-passing-one}
DevTools [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) தோல்வியடைந்த ஓட்டத்தை வைத்திருந்து, சோதனையை மீண்டும் இயக்கி, இரண்டு ஓட்டங்களையும் அவற்றின் network மற்றும் console உடன் கட்டளைக்குக் கட்டளை வரிசைப்படுத்துகிறது, இதனால் அவை முதலில் வேறுபடும் இடம் முன்னிலைப்படுத்தப்படுகிறது. [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test)-ஐப் பார்க்கவும்.

### Network {#network}
Network தொடர்பான flakiness-ஐப் பிழைத்திருத்தம் செய்ய [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork) கட்டளையைப் பயன்படுத்தவும்.
```js
await browser.throttleNetwork('Regular3G')
```

### Rendering வேகம் {#rendering-speed}
சாதன வேகம் தொடர்பான flakiness-ஐப் பிழைத்திருத்தம் செய்ய [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU) கட்டளையைப் பயன்படுத்தவும்.
இது உங்கள் பக்கங்களை மெதுவாக render செய்ய வைக்கும், இது உங்கள் CI-இல் பல processes-ஐ இயக்குவது போன்ற பல காரணங்களால் ஏற்படலாம், அவை உங்கள் சோதனைகளை மெதுவாக்கக்கூடும்.
```js
await browser.throttleCPU(4)
```

### சோதனை இயக்க வேகம் {#test-execution-speed}

உங்கள் சோதனைகள் பாதிக்கப்பட்டதாகத் தெரியவில்லை என்றால், frontend framework / உலாவியின் புதுப்பிப்பை விட WebdriverIO வேகமாக இருக்க வாய்ப்புள்ளது. Synchronous assertions-ஐப் பயன்படுத்தும்போது இது நிகழ்கிறது, ஏனெனில் WebdriverIO-க்கு இந்த assertions-ஐ மீண்டும் முயற்சிக்க வாய்ப்பு இல்லை. இதன் காரணமாக உடையக்கூடிய code-இன் சில உதாரணங்கள்:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
இந்தச் சிக்கலைத் தீர்க்க, அதற்குப் பதிலாக asynchronous assertions பயன்படுத்தப்பட வேண்டும். மேலே உள்ள உதாரணங்கள் இவ்வாறு இருக்கும்:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
இந்த assertions-ஐப் பயன்படுத்தும்போது, நிபந்தனை பொருந்தும் வரை WebdriverIO தானாகவே காத்திருக்கும். Text-ஐ assert செய்யும்போது, element இருக்க வேண்டும் மற்றும் text எதிர்பார்க்கப்பட்ட மதிப்புக்குச் சமமாக இருக்க வேண்டும் என்று இதற்குப் பொருள்.
இதைப் பற்றி எங்கள் [Best Practices வழிகாட்டியில்](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions) மேலும் பேசுகிறோம்.

## Performance Profiling {#performance-profiling}

உங்கள் சோதனை இயக்கத்தில் உள்ள bottlenecks அல்லது memory leaks-ஐக் கண்டறிய உங்கள் சோதனைகளின் performance profiles-ஐப் பிடிக்க WebdriverIO உங்களை அனுமதிக்கிறது. இது Node.js-இன் native profiling திறன்களைப் பயன்படுத்துகிறது.

### CPU Profiling {#cpu-profiling}

CPU profile-ஐப் பிடிக்க, `--cpu-prof` CLI flag-ஐப் பயன்படுத்தலாம் அல்லது உங்கள் configuration-இல் `cpuProf: true` என அமைக்கலாம்.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

இது ஒவ்வொரு worker process-க்கும் `./profiles` கோப்பகத்தில் (இயல்புநிலை) ஒரு `.cpuprofile` கோப்பை உருவாக்கும். இயக்கத்தைப் பகுப்பாய்வு செய்ய இந்தக் கோப்பை **Chrome DevTools > Performance > Load Profile**-இல் ஏற்றலாம்.

### Heap Profiling {#heap-profiling}

Heap profile-ஐப் பிடிக்க, `--heap-prof` CLI flag-ஐப் பயன்படுத்தவும் அல்லது உங்கள் configuration-இல் `heapProf: true` என அமைக்கவும்.

```bash
npx wdio run wdio.conf.js --heap-prof
```

இது `./profiles` கோப்பகத்தில் ஒரு `.heapprofile` கோப்பை உருவாக்குகிறது (sampling heap profiler-ஐப் பயன்படுத்துகிறது). Memory பயன்பாட்டைப் பகுப்பாய்வு செய்ய இதை **Chrome DevTools > Memory > Load**-இல் ஏற்றலாம்.

### Timing Metrics {#timing-metrics}

Profiling இயக்கப்பட்டிருக்கும்போது, WebdriverIO உங்கள் சோதனையின் setup, execution மற்றும் teardown கட்டங்களுக்கான timing metrics-ஐயும் தானாகவே பதிவு செய்கிறது, இது நேரம் எங்கே செலவிடப்படுகிறது என்பதைப் புரிந்துகொள்ள உதவுகிறது.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```