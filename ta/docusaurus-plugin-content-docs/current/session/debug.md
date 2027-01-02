---
id: debug
title: ஒரு session மூலம் சோதனையை debug செய்தல்
description: தோல்வியடையும் WebdriverIO இயக்கத்தை இடைநிறுத்தி, wdio session மூலம் ஆய்வு செய்து, பின்னர் அதைத் தொடரவும் அல்லது மூடவும்.
---

`wdio run --debug=agent` ஆனது `await browser.debug()` இல் மற்றும் ஒரு சோதனை தோல்வியடைந்த பிறகு worker-ஐ இடைநிறுத்துகிறது, மேலும் framework timeout-ஐ 24 மணிநேரமாக உயர்த்துகிறது. இந்த இடைநிறுத்தம் Mocha சோதனைகள் மற்றும் Cucumber steps இரண்டுக்கும் பொருந்தும். இயக்கம் session பெயரை அச்சிடுகிறது (முதல் worker-க்கு `debug-0-0`):

```sh
npx wdio run wdio.conf.ts --debug=agent
npx wdio session -s debug-0-0 snapshot
npx wdio session -s debug-0-0 exec -e "await browser.getTitle()"
npx wdio session -s debug-0-0 resume
```

அந்த session-இல் `close` செய்தால், இடைநிறுத்தப்பட்ட சோதனை `Session closed from wdio session` என்ற செய்தியுடன் தோல்வியடைகிறது. சோதனை தொடர வேண்டும் என்றால் resume செய்யவும். இடைநிறுத்தத்திலேயே இயக்கம் தோல்வியடைய வேண்டும் என்றால் close செய்யவும்.

`--debug=agent` இல்லாமல் `browser.debug()` இன்னும் சோதனைக்குள் [REPL](/docs/repl)-ஐத் திறக்கிறது. `--debug=agent` என்பது, coding agent உட்பட வேறொரு process, `wdio session` மூலம் இடைநிறுத்தப்பட்ட worker-ஐ இயக்க அனுமதிக்கும் வழியாகும்.

## REPL-ஐ இணைத்தல் {#attach-a-repl}

`wdio repl --session <name>` ஏற்கனவே திறந்திருக்கும் ஒரு session-உடன் இணைகிறது, நீங்கள் வெளியேறும்போது அதை இயங்கியபடியே விட்டுவிடுகிறது:

```sh
npx wdio session open chrome https://webdriver.io
npx wdio repl --session default
```

ஒவ்வொரு REPL வரியும் `wdio session exec` ஆக இயங்குகிறது. `.exit` ஆனது `Detached from "default" (still running)` என அச்சிடுகிறது.

## Doctor {#doctor}

`npx wdio session doctor` நீங்கள் ஒரு session-ஐத் திறப்பதற்கு முன் Node.js, browser, Appium, SDKs மற்றும் cloud credentials ஆகியவற்றைச் சரிபார்க்கிறது. `doctor <target>` அந்த target-க்குத் தேவையானவற்றை மட்டுமே சரிபார்க்கிறது. ஏதேனும் ஒரு சரிபார்ப்பு தோல்வியடைந்தால் process 1 உடன் வெளியேறுகிறது. இன்னும் தொடங்கிக்கொண்டிருக்கும் session அப்படியே விடப்படுகிறது. Process இல்லாமல் போன session அகற்றப்படுகிறது.

## சிக்கல் தீர்த்தல் {#troubleshooting}

| செய்தி | என்ன செய்ய வேண்டும் |
| --- | --- |
| `Session closed from wdio session` | நீங்கள் debug session-ஐ மூடிவிட்டீர்கள். சோதனை தொடர வேண்டும் என்றால் `resume` ஐப் பயன்படுத்தவும். |
| `debug-0-0` session இல்லை | இயக்கம் இன்னும் இடைநிறுத்தப்படவில்லை, அல்லது அது வேறொரு worker id-ஐப் பயன்படுத்தியது. `wdio session list` பெயர்களை அச்சிடுகிறது. |
| இடைநிறுத்தம் ஒருபோதும் நிகழவில்லை | கட்டளை `wdio run --debug=agent` ஆக இருக்க வேண்டும். தேர்ச்சி பெறும் சோதனை `browser.debug()` ஐ அழைக்காவிட்டால் இடைநிறுத்தப்படாது. |

## அடுத்த படிகள் {#next-steps}

- [Debugging](/docs/debugging) — `browser.debug()`, breakpoints மற்றும் flaky சோதனைகள்
- [REPL](/docs/repl) — interactive shell
- [wdio session](/docs/session) — சோதனை இயக்கத்துடன் இணைக்கப்படாத ஒரு session-ஐத் திறத்தல்