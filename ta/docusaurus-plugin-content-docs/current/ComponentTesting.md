---
id: component-testing
title: கூறு சோதனை
description: "Vite மூலம் இயக்கப்படும் WebdriverIO browser runner உடன் உண்மையான உலாவிகளில் unit மற்றும் கூறு சோதனைகளை இயக்குங்கள், இதில் அமைப்பு, test harness மற்றும் பிழைத்திருத்தம் ஆகியவை அடங்கும்."
---

WebdriverIO-வின் [Browser Runner](/docs/runner#browser-runner) மூலம், பக்கத்தில் ரெண்டர் செய்யப்படுவதை தானியக்கமாக்கவும் அதனுடன் ஊடாடவும் WebdriverIO மற்றும் WebDriver நெறிமுறையைப் பயன்படுத்தும் அதே நேரத்தில், உண்மையான டெஸ்க்டாப் அல்லது மொபைல் உலாவியில் சோதனைகளை இயக்கலாம். [JSDOM](https://www.npmjs.com/package/jsdom)-க்கு எதிராக மட்டுமே சோதிக்க அனுமதிக்கும் பிற சோதனை கட்டமைப்புகளுடன் ஒப்பிடும்போது இந்த அணுகுமுறைக்கு [பல நன்மைகள்](/docs/runner#browser-runner) உள்ளன.

## உலாவி ஆதரவு {#browser-support}

Browser runner சோதனை bundle-ஐ உலாவியில் இயக்குகிறது. அந்த bundle Chrome 90, Edge 90, Firefox 90 மற்றும் Safari 14.1 ஆகியவற்றிலும், அந்த உலாவிகளின் பிந்தைய பதிப்புகளிலும் இயங்குகிறது.

End-to-end சோதனைகள் Node.js-இல் இயங்குகின்றன. [`browser.execute`](/docs/api/browser/execute)-க்கு அனுப்பப்படும் குறியீடு அதற்குப் பதிலாக தானியக்கப்படுத்தப்பட்ட உலாவியில் இயங்குகிறது, அது மேலே குறிப்பிட்ட பதிப்புகளை விடப் பழையதாக இருக்கலாம். அந்தக் குறியீட்டை ES2021 நிலையில் வைத்திருங்கள்.

## இது எப்படி வேலை செய்கிறது? {#how-does-it-work}

Browser Runner ஒரு சோதனைப் பக்கத்தை ரெண்டர் செய்யவும், உலாவியில் உங்கள் சோதனைகளை இயக்க ஒரு சோதனை கட்டமைப்பைத் தொடங்கவும் [Vite](https://vitejs.dev/)-ஐப் பயன்படுத்துகிறது. தற்போது இது Mocha-வை மட்டுமே ஆதரிக்கிறது, ஆனால் Jasmine மற்றும் Cucumber [திட்டவரைவில்](https://github.com/orgs/webdriverio/projects/1) உள்ளன. இது Vite-ஐப் பயன்படுத்தாத திட்டங்களுக்கும் கூட எந்த வகையான கூறுகளையும் சோதிக்க அனுமதிக்கிறது.

Vite சேவையகம் WebdriverIO testrunner மூலம் தொடங்கப்பட்டு, சாதாரண e2e சோதனைகளுக்கு நீங்கள் பயன்படுத்தியது போலவே அனைத்து reporter மற்றும் services-ஐயும் பயன்படுத்தும் வகையில் கட்டமைக்கப்படுகிறது. மேலும், பக்கத்தில் உள்ள எந்த உறுப்புகளுடனும் ஊடாட [WebdriverIO API](/docs/api)-இன் ஒரு துணைத்தொகுப்பை அணுக உங்களை அனுமதிக்கும் ஒரு [`browser`](/docs/api/browser) நிகழ்வை இது தொடங்குகிறது. e2e சோதனைகளைப் போலவே, [`injectGlobals`](/docs/api/globals) எவ்வாறு அமைக்கப்பட்டுள்ளது என்பதைப் பொறுத்து, global scope-இல் இணைக்கப்பட்டுள்ள `browser` மாறி மூலமாகவோ அல்லது `@wdio/globals`-இலிருந்து இறக்குமதி செய்வதன் மூலமாகவோ அந்த நிகழ்வை அணுகலாம்.

WebdriverIO பின்வரும் கட்டமைப்புகளுக்கு உள்ளமைந்த ஆதரவைக் கொண்டுள்ளது:

- [__Nuxt__](https://nuxt.com/): WebdriverIO-வின் testrunner ஒரு Nuxt பயன்பாட்டைக் கண்டறிந்து, உங்கள் திட்டத்தின் composables-ஐ தானாகவே அமைக்கிறது மற்றும் Nuxt backend-ஐ mock செய்ய உதவுகிறது, மேலும் அறிய [Nuxt ஆவணங்களைப்](/docs/component-testing/vue#testing-vue-components-in-nuxt) படிக்கவும்
- [__TailwindCSS__](https://tailwindcss.com/): நீங்கள் TailwindCSS-ஐப் பயன்படுத்துகிறீர்களா என்பதை WebdriverIO-வின் testrunner கண்டறிந்து, சூழலைச் சோதனைப் பக்கத்தில் சரியாக ஏற்றுகிறது

## அமைப்பு {#setup}

உலாவியில் unit அல்லது கூறு சோதனைக்காக WebdriverIO-வை அமைக்க, பின்வருமாறு ஒரு புதிய WebdriverIO திட்டத்தைத் தொடங்கவும்:

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

Yarn 2 அல்லது அதற்குப் பிந்தைய பதிப்புகளில், முதலில் திட்டத்தின் `.yarnrc.yml` கோப்பில் `nodeLinker: node-modules`-ஐச் சேர்க்கவும்: Plug'n'Play ஆதரிக்கப்படவில்லை.

கட்டமைப்பு வழிகாட்டி தொடங்கியதும், unit மற்றும் கூறு சோதனைகளை இயக்க `browser`-ஐத் தேர்ந்தெடுத்து, விரும்பினால் preset-களில் ஒன்றைத் தேர்வு செய்யவும், இல்லையெனில் அடிப்படை unit சோதனைகளை மட்டுமே இயக்க விரும்பினால் _"Other"_ என்பதைத் தேர்ந்தெடுக்கவும். உங்கள் திட்டத்தில் ஏற்கனவே Vite-ஐப் பயன்படுத்தினால், தனிப்பயன் Vite கட்டமைப்பையும் அமைக்கலாம். மேலும் தகவலுக்கு அனைத்து [runner விருப்பங்களையும்](/docs/runner#runner-options) பார்க்கவும்.

:::info

__குறிப்பு:__ WebdriverIO இயல்பாகவே CI-இல் உலாவி சோதனைகளை headless முறையில் இயக்கும், எ.கா. `CI` சூழல் மாறி `'1'` அல்லது `'true'` என அமைக்கப்பட்டிருக்கும்போது. runner-க்கான [`headless`](/docs/runner#headless) விருப்பத்தைப் பயன்படுத்தி இந்த நடத்தையை கைமுறையாக கட்டமைக்கலாம்.

:::

இந்த செயல்முறையின் முடிவில், `runner` பண்பு உட்பட பல்வேறு WebdriverIO கட்டமைப்புகளைக் கொண்ட ஒரு `wdio.conf.js` கோப்பைக் காண்பீர்கள், எ.கா.:

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

வெவ்வேறு [capabilities](/docs/configuration#capabilities)-ஐ வரையறுப்பதன் மூலம், விரும்பினால் இணையாக, வெவ்வேறு உலாவிகளில் உங்கள் சோதனைகளை இயக்கலாம்.

எல்லாம் எப்படி வேலை செய்கிறது என்பதில் உங்களுக்கு இன்னும் உறுதியில்லை என்றால், WebdriverIO-வில் கூறு சோதனையுடன் எவ்வாறு தொடங்குவது என்பது பற்றிய பின்வரும் பயிற்சியைப் பாருங்கள்:

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## Test Harness {#test-harness}

உங்கள் சோதனைகளில் எதை இயக்க விரும்புகிறீர்கள், கூறுகளை எவ்வாறு ரெண்டர் செய்ய விரும்புகிறீர்கள் என்பது முற்றிலும் உங்களைப் பொறுத்தது. இருப்பினும், React, Preact, Svelte மற்றும் Vue போன்ற பல்வேறு கூறு கட்டமைப்புகளுக்கு plugin-களை வழங்குவதால், [Testing Library](https://testing-library.com/)-ஐ utility கட்டமைப்பாகப் பயன்படுத்த பரிந்துரைக்கிறோம். கூறுகளைச் சோதனைப் பக்கத்தில் ரெண்டர் செய்வதற்கு இது மிகவும் பயனுள்ளதாக இருக்கும், மேலும் ஒவ்வொரு சோதனைக்குப் பிறகும் இந்தக் கூறுகளைத் தானாகவே சுத்தம் செய்கிறது.

Testing Library primitives-ஐ WebdriverIO கட்டளைகளுடன் நீங்கள் விரும்பியபடி கலக்கலாம், எ.கா.:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__குறிப்பு:__ Testing Library-இலிருந்து render முறைகளைப் பயன்படுத்துவது, சோதனைகளுக்கு இடையில் உருவாக்கப்பட்ட கூறுகளை அகற்ற உதவுகிறது. நீங்கள் Testing Library-ஐப் பயன்படுத்தவில்லை என்றால், சோதனைகளுக்கு இடையில் சுத்தம் செய்யப்படும் ஒரு container-இல் உங்கள் சோதனைக் கூறுகளை இணைப்பதை உறுதிசெய்யவும்.

## அமைப்பு ஸ்கிரிப்டுகள் {#setup-scripts}

Node.js-இல் அல்லது உலாவியில் தன்னிச்சையான ஸ்கிரிப்டுகளை இயக்குவதன் மூலம் உங்கள் சோதனைகளை அமைக்கலாம், எ.கா. styles-ஐ உட்செலுத்துதல், உலாவி API-களை mock செய்தல் அல்லது மூன்றாம் தரப்பு சேவையுடன் இணைத்தல். Node.js-இல் குறியீட்டை இயக்க WebdriverIO [hooks](/docs/configuration#hooks)-ஐப் பயன்படுத்தலாம், அதே நேரத்தில் [`mochaOpts.require`](/docs/frameworks#require) சோதனைகள் ஏற்றப்படுவதற்கு முன் ஸ்கிரிப்டுகளை உலாவியில் இறக்குமதி செய்ய உங்களை அனுமதிக்கிறது, எ.கா.:

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // உலாவியில் இயக்க ஒரு அமைப்பு ஸ்கிரிப்டை வழங்கவும்
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // Node.js-இல் சோதனைச் சூழலை அமைக்கவும்
    }
    // ...
}
```

எடுத்துக்காட்டாக, பின்வரும் அமைப்பு ஸ்கிரிப்ட் மூலம் உங்கள் சோதனையில் உள்ள அனைத்து [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) அழைப்புகளையும் mock செய்ய விரும்பினால்:

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// அனைத்து சோதனைகளும் ஏற்றப்படுவதற்கு முன் குறியீட்டை இயக்கவும்
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // சோதனைக் கோப்பு ஏற்றப்பட்ட பிறகு குறியீட்டை இயக்கவும்
}

export const mochaGlobalTeardown = () => {
    // spec கோப்பு இயக்கப்பட்ட பிறகு குறியீட்டை இயக்கவும்
}

```

இப்போது உங்கள் சோதனைகளில் அனைத்து உலாவி கோரிக்கைகளுக்கும் தனிப்பயன் பதில் மதிப்புகளை வழங்கலாம். global fixtures பற்றி மேலும் அறிய [Mocha ஆவணங்களைப்](https://mochajs.org/#global-fixtures) படிக்கவும்.

## சோதனை மற்றும் பயன்பாட்டுக் கோப்புகளைக் கண்காணித்தல் {#watch-test-and-application-files}

உங்கள் உலாவி சோதனைகளைப் பிழைத்திருத்த பல வழிகள் உள்ளன. எளிதான வழி, `--watch` கொடியுடன் WebdriverIO testrunner-ஐத் தொடங்குவதாகும், எ.கா.:

```sh
$ npx wdio run ./wdio.conf.js --watch
```

இது ஆரம்பத்தில் அனைத்து சோதனைகளையும் இயக்கி, அனைத்தும் இயக்கப்பட்டவுடன் நிறுத்தும். பின்னர் நீங்கள் தனிப்பட்ட கோப்புகளில் மாற்றங்களைச் செய்யலாம், அவை தனித்தனியாக மீண்டும் இயக்கப்படும். உங்கள் பயன்பாட்டுக் கோப்புகளைச் சுட்டும் [`filesToWatch`](/docs/configuration#filestowatch)-ஐ அமைத்தால், உங்கள் பயன்பாட்டில் மாற்றங்கள் செய்யப்படும்போது அது அனைத்து சோதனைகளையும் மீண்டும் இயக்கும்.

## பிழைத்திருத்தம் {#debugging}

உங்கள் IDE-இல் breakpoints-ஐ அமைத்து அவற்றை தொலைநிலை உலாவி அங்கீகரிக்கும்படி செய்வது (இன்னும்) சாத்தியமில்லை என்றாலும், எந்த நேரத்திலும் சோதனையை நிறுத்த [`debug`](/docs/api/browser/debug) கட்டளையைப் பயன்படுத்தலாம். இது DevTools-ஐத் திறந்து, [sources tab](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools)-இல் breakpoints-ஐ அமைப்பதன் மூலம் சோதனையைப் பிழைத்திருத்த உங்களை அனுமதிக்கிறது.

`debug` கட்டளை அழைக்கப்படும்போது, உங்கள் terminal-இல் பின்வருமாறு கூறும் ஒரு Node.js repl இடைமுகத்தையும் பெறுவீர்கள்:

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

சோதனையைத் தொடர `Ctrl` அல்லது `Command` + `c` அழுத்தவும் அல்லது `.exit` என உள்ளிடவும்.

## Selenium Grid பயன்படுத்தி இயக்குதல் {#run-using-a-selenium-grid}

நீங்கள் ஒரு [Selenium Grid](https://www.selenium.dev/documentation/grid/)-ஐ அமைத்து, அந்த grid மூலம் உங்கள் உலாவியை இயக்கினால், சோதனைக் கோப்புகள் வழங்கப்படும் சரியான host-ஐ உலாவி அணுக அனுமதிக்க, `host` browser runner விருப்பத்தை அமைக்க வேண்டும், எ.கா.:

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // WebdriverIO செயல்முறையை இயக்கும் இயந்திரத்தின் நெட்வொர்க் IP
        host: 'http://172.168.0.2'
    }]
}
```

WebdriverIO சோதனைகளை இயக்கும் நிகழ்வில் hosting செய்யப்பட்ட சரியான சேவையக நிகழ்வை உலாவி சரியாகத் திறப்பதை இது உறுதி செய்யும்.

## எடுத்துக்காட்டுகள் {#examples}

பிரபலமான கூறு கட்டமைப்புகளைப் பயன்படுத்தி கூறுகளைச் சோதிப்பதற்கான பல்வேறு எடுத்துக்காட்டுகளை எங்கள் [எடுத்துக்காட்டு repository](https://github.com/webdriverio/component-testing-examples)-இல் காணலாம்.