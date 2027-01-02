---
id: typescript
title: TypeScript அமைப்பு
description: "tsx உடன் TypeScript-இல் WebdriverIO சோதனைகளை எழுதுங்கள், tsconfig.json-ஐ அமைத்து, frameworks, services மற்றும் custom commands-க்கான type definitions-ஐச் சேர்க்கவும்."
---

auto-completion மற்றும் type safety பெற [TypeScript](http://www.typescriptlang.org) பயன்படுத்தி நீங்கள் சோதனைகளை எழுதலாம்.

பின்வருமாறு [`tsx`](https://github.com/privatenumber/tsx)-ஐ `devDependencies`-இல் நிறுவ வேண்டும்:

```bash npm2yarn
$ npm install tsx --save-dev
```

இந்த dependencies நிறுவப்பட்டுள்ளனவா என்பதை WebdriverIO தானாகவே கண்டறிந்து, உங்கள் config மற்றும் சோதனைகளை உங்களுக்காக compile செய்யும். உங்கள் WDIO config உள்ள அதே directory-இல் ஒரு `tsconfig.json` இருப்பதை உறுதிசெய்யவும்.

#### Custom TSConfig {#custom-tsconfig}

`tsconfig.json`-க்கு வேறு path-ஐ அமைக்க வேண்டுமெனில், நீங்கள் விரும்பும் path-உடன் TSCONFIG_PATH environment variable-ஐ அமைக்கவும், அல்லது wdio config-இன் [tsConfigPath setting](/docs/configurationfile)-ஐப் பயன்படுத்தவும்.

மாற்றாக, `tsx`-க்கான [environment variable](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path)-ஐயும் பயன்படுத்தலாம்.

#### Custom Export Conditions {#custom-export-conditions}

ஒரு package அதன் `package.json` `exports` அல்லது `imports`-இல் custom condition-ஐப் பயன்படுத்தினால், உதாரணமாக build செய்யப்பட்ட JavaScript-க்குப் பதிலாக TypeScript source-ஐ load செய்ய `development` condition-ஐப் பயன்படுத்தும் ஒரு monorepo, WebdriverIO-வைத் தொடங்கும்போது Node.js-இல் அந்த condition-ஐ நீங்கள் இயக்க வேண்டும். உங்கள் `tsconfig.json`-இல் `compilerOptions.customConditions`-ஐ அமைப்பது மட்டும் போதாது: அது TypeScript-இன் type resolution-ஐ மட்டுமே கட்டமைக்கிறது, மேலும் runtime-இல் [`tsx` அதை எடுத்துக்கொள்வதில்லை](https://github.com/privatenumber/tsx/issues/574).

அதற்குப் பதிலாக condition-ஐ `NODE_OPTIONS` வழியாக அனுப்பவும்:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Windows-இல், command-ஐ இயக்கும் முன் PowerShell-இல் `$env:NODE_OPTIONS = "--conditions=development"` மூலம் variable-ஐ அமைக்கவும், அல்லது [`cross-env`](https://www.npmjs.com/package/cross-env) போன்ற ஒரு tool-ஐப் பயன்படுத்தவும். ஒன்றுக்கு மேற்பட்ட conditions-ஐ இயக்க, flag-ஐ மீண்டும் குறிப்பிடவும், எ.கா. `--conditions=development --conditions=custom`. நீங்கள் ஏற்கனவே `NODE_OPTIONS`-ஐ அமைத்திருந்தால், அதை மாற்றுவதற்குப் பதிலாக ஏற்கனவே உள்ள மதிப்புடன் flag-ஐச் சேர்க்கவும்.

Environment-இல் variable-ஐ அமைப்பது, `wdio.conf.ts` கோப்பு, அது import செய்யும் அனைத்தும், மற்றும் அனைத்து worker processes-க்கும் condition-ஐப் பொருந்தச் செய்கிறது. உங்கள் test கோப்புகளுக்கு மட்டுமே condition தேவைப்பட்டு, நீங்கள் Mocha, Jasmine அல்லது Cucumber-ஐப் பயன்படுத்தினால், அதற்குப் பதிலாக உங்கள் config-இல் `runnerEnv` மூலம் அதை அமைக்கலாம்:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

`runnerEnv` worker processes-ஐ மட்டுமே பாதிக்கும் என்பதைக் கவனிக்கவும். Config கோப்பு அல்லது அதன் imports மீது அதற்கு எந்த விளைவும் இல்லை, ஏனெனில் `runnerEnv`-ஐப் படிக்கும் முன் WebdriverIO config-ஐ load செய்ய வேண்டும். இது [Vitest framework](vitest-framework)-உடனும் வேலை செய்யாது: Vitest அதன் சொந்த workers-ஐத் தொடங்குகிறது, அவை இயங்கத் தொடங்கிய பிறகுதான் `runnerEnv`-ஐப் பெறுகிறது, இது Node.js flag-ஐப் பொருத்துவதற்கு மிகவும் தாமதமானது. இரண்டு நிலைகளிலும், மேலே காட்டியபடி `wdio`-வைத் தொடங்கும்போது `NODE_OPTIONS`-ஐ அமைக்கவும்.

Conditions எவ்வாறு package exports-ஐத் தேர்ந்தெடுக்கின்றன என்பதற்கு, [resolving user conditions](https://nodejs.org/api/packages.html#resolving-user-conditions) குறித்த Node.js ஆவணத்தைப் பார்க்கவும்.

#### Type Checking {#type-checking}

`tsx` type-checking-ஐ ஆதரிக்காது என்பதைக் கவனிக்கவும் - உங்கள் types-ஐச் சரிபார்க்க விரும்பினால், அதை `tsc` மூலம் தனியான ஒரு படியில் செய்ய வேண்டும்.

## Framework அமைப்பு {#framework-setup}

உங்கள் `tsconfig.json`-க்கு பின்வருவன தேவை:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

`webdriverio` அல்லது `@wdio/sync`-ஐ வெளிப்படையாக import செய்வதைத் தவிர்க்கவும்.
`tsconfig.json`-இல் `types`-இல் சேர்க்கப்பட்டவுடன் `WebdriverIO` மற்றும் `WebDriver` types எங்கிருந்தும் அணுகக்கூடியவை. நீங்கள் கூடுதல் WebdriverIO services, plugins அல்லது `devtools` automation package-ஐப் பயன்படுத்தினால், அவற்றில் பல கூடுதல் typings-ஐ வழங்குவதால், அவற்றையும் `types` பட்டியலில் சேர்க்கவும்.

## Framework Types {#framework-types}

நீங்கள் பயன்படுத்தும் framework-ஐப் பொறுத்து, அந்த framework-க்கான types-ஐ உங்கள் `tsconfig.json` types property-இல் சேர்க்க வேண்டும், மேலும் அதன் type definitions-ஐயும் நிறுவ வேண்டும். உள்ளமைக்கப்பட்ட assertion library-ஆன [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio)-க்கு type ஆதரவு வேண்டுமெனில் இது குறிப்பாக முக்கியமானது.

உதாரணமாக, நீங்கள் Mocha framework-ஐப் பயன்படுத்த முடிவு செய்தால், அனைத்து types-ஐயும் global ஆகக் கிடைக்கச் செய்ய `@types/mocha`-ஐ நிறுவி, இதுபோல் சேர்க்க வேண்டும்:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` ஆனது `@types/jasmine`-ஐ load செய்கிறது, இது `jasmine`, `spyOn` மற்றும் `expectAsync`-ஐ வழங்குகிறது. `@wdio/jasmine-framework`-உடன், global `expect` ஆனது Jasmine sync matchers-க்கு `void`-ஐயும், WebdriverIO matchers மற்றும் Jasmine async matchers-க்கு ஒரு `Promise`-ஐயும் திருப்பி அனுப்புகிறது. `expectAsync`-இலும் WebdriverIO matchers உள்ளன. `expect-webdriverio`-இன் `expect` export அதன் Jest matchers-ஐத் தக்கவைத்துக்கொள்கிறது.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Services {#services}

Browser scope-இல் commands-ஐச் சேர்க்கும் services-ஐ நீங்கள் பயன்படுத்தினால், அவற்றையும் உங்கள் `tsconfig.json`-இல் சேர்க்க வேண்டும். உதாரணமாக, நீங்கள் `@wdio/lighthouse-service`-ஐப் பயன்படுத்தினால், அதையும் `types`-இல் சேர்ப்பதை உறுதிசெய்யவும், எ.கா.:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

உங்கள் TypeScript config-இல் services மற்றும் reporters-ஐச் சேர்ப்பது, உங்கள் WebdriverIO config கோப்பின் type safety-ஐயும் வலுப்படுத்துகிறது.

## Type Definitions {#type-definitions}

WebdriverIO commands-ஐ இயக்கும்போது, அனைத்து properties-உம் பொதுவாக typed ஆக இருப்பதால், கூடுதல் types-ஐ import செய்வதைப் பற்றி நீங்கள் கவலைப்பட வேண்டியதில்லை. இருப்பினும், variables-ஐ முன்கூட்டியே வரையறுக்க விரும்பும் சூழல்கள் உள்ளன. இவை type safe ஆக இருப்பதை உறுதிசெய்ய, [`@wdio/types`](https://www.npmjs.com/package/@wdio/types) package-இல் வரையறுக்கப்பட்ட அனைத்து types-ஐயும் பயன்படுத்தலாம். உதாரணமாக, `webdriverio`-க்கான remote option-ஐ வரையறுக்க விரும்பினால், இவ்வாறு செய்யலாம்:

```ts
import type { Options } from '@wdio/types'

// நீங்கள் types-ஐ நேரடியாக import செய்ய விரும்பக்கூடிய ஒரு உதாரணம் இதோ
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// பிற சூழல்களுக்கு, நீங்கள் `WebdriverIO` namespace-ஐப் பயன்படுத்தலாம்
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // பிற config options
}
```

## குறிப்புகள் மற்றும் உதவிக்குறிப்புகள் {#tips-and-hints}

### Compile & Lint {#compile--lint}

முழுமையாகப் பாதுகாப்பாக இருக்க, சிறந்த நடைமுறைகளைப் பின்பற்றுவதைக் கருத்தில் கொள்ளலாம்: உங்கள் code-ஐ TypeScript compiler மூலம் compile செய்யவும் (`tsc` அல்லது `npx tsc`-ஐ இயக்கவும்) மற்றும் [pre-commit hook](https://github.com/typicode/husky)-இல் [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) இயங்கும்படி செய்யவும்.