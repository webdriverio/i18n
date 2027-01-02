---
id: typescript
title: TypeScript 설정
description: "tsx로 TypeScript를 사용해 WebdriverIO 테스트를 작성하고, tsconfig.json을 설정하며 프레임워크, 서비스 및 커스텀 명령어에 대한 타입 정의를 추가합니다."
---

[TypeScript](http://www.typescriptlang.org)를 사용하여 테스트를 작성하면 자동 완성과 타입 안전성을 얻을 수 있습니다.

다음 명령어를 통해 `devDependencies`에 [`tsx`](https://github.com/privatenumber/tsx)를 설치해야 합니다:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO는 이러한 의존성이 설치되어 있는지 자동으로 감지하고 설정 파일과 테스트를 컴파일합니다. WDIO 설정 파일과 같은 디렉터리에 `tsconfig.json`이 있는지 확인하세요.

#### 커스텀 TSConfig {#custom-tsconfig}

`tsconfig.json`에 다른 경로를 설정해야 하는 경우, 원하는 경로로 TSCONFIG_PATH 환경 변수를 설정하거나 wdio 설정의 [tsConfigPath 설정](/docs/configurationfile)을 사용하세요.

또는 `tsx`용 [환경 변수](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path)를 사용할 수도 있습니다.

#### 커스텀 Export 조건 {#custom-export-conditions}

패키지가 `package.json`의 `exports` 또는 `imports`에서 커스텀 조건을 사용하는 경우(예: 빌드된 JavaScript 대신 TypeScript 소스를 로드하기 위해 `development` 조건을 사용하는 모노레포), WebdriverIO를 시작할 때 Node.js에서 해당 조건을 활성화해야 합니다. `tsconfig.json`에서 `compilerOptions.customConditions`를 설정하는 것만으로는 충분하지 않습니다. 이 설정은 TypeScript의 타입 해석만 구성하며, 런타임에서 [`tsx`는 이를 인식하지 않습니다](https://github.com/privatenumber/tsx/issues/574).

대신 `NODE_OPTIONS`를 통해 조건을 전달하세요:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Windows에서는 명령어를 실행하기 전에 PowerShell에서 `$env:NODE_OPTIONS = "--conditions=development"`로 변수를 설정하거나, [`cross-env`](https://www.npmjs.com/package/cross-env)와 같은 도구를 사용하세요. 둘 이상의 조건을 활성화하려면 플래그를 반복하세요(예: `--conditions=development --conditions=custom`). 이미 `NODE_OPTIONS`를 설정한 경우, 기존 값을 대체하지 말고 플래그를 기존 값에 추가하세요.

환경에서 변수를 설정하면 `wdio.conf.ts` 파일, 그 파일이 import하는 모든 항목, 그리고 모든 워커 프로세스에 조건이 적용됩니다. 테스트 파일에만 조건이 필요하고 Mocha, Jasmine 또는 Cucumber를 사용하는 경우, 대신 설정 파일의 `runnerEnv`를 통해 설정할 수 있습니다:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

`runnerEnv`는 워커 프로세스에만 영향을 미친다는 점에 유의하세요. WebdriverIO는 `runnerEnv`를 읽기 전에 설정 파일을 먼저 로드해야 하므로, 설정 파일이나 그 파일의 import에는 아무런 영향을 주지 않습니다. 또한 [Vitest 프레임워크](vitest-framework)에서는 작동하지 않습니다. Vitest는 자체 워커를 시작하고 워커가 실행된 후에야 `runnerEnv`를 전달받기 때문에, Node.js가 플래그를 적용하기에는 너무 늦습니다. 두 경우 모두 위와 같이 `wdio`를 시작할 때 `NODE_OPTIONS`를 설정하세요.

조건이 패키지 export를 선택하는 방식에 대해서는 Node.js 문서의 [사용자 조건 해석](https://nodejs.org/api/packages.html#resolving-user-conditions)을 참조하세요.

#### 타입 검사 {#type-checking}

`tsx`는 타입 검사를 지원하지 않는다는 점에 유의하세요. 타입을 검사하려면 `tsc`를 사용하여 별도의 단계에서 수행해야 합니다.

## 프레임워크 설정 {#framework-setup}

`tsconfig.json`에는 다음이 필요합니다:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

`webdriverio` 또는 `@wdio/sync`를 명시적으로 import하지 마세요.
`WebdriverIO` 및 `WebDriver` 타입은 `tsconfig.json`의 `types`에 추가하면 어디서든 접근할 수 있습니다. 추가적인 WebdriverIO 서비스, 플러그인 또는 `devtools` 자동화 패키지를 사용하는 경우, 많은 패키지가 추가 타입을 제공하므로 이들도 `types` 목록에 추가하세요.

## 프레임워크 타입 {#framework-types}

사용하는 프레임워크에 따라 해당 프레임워크의 타입을 `tsconfig.json`의 types 속성에 추가하고, 타입 정의도 설치해야 합니다. 이는 내장 assertion 라이브러리인 [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio)에 대한 타입 지원을 원하는 경우 특히 중요합니다.

예를 들어 Mocha 프레임워크를 사용하기로 결정했다면, `@types/mocha`를 설치하고 다음과 같이 추가하여 모든 타입을 전역적으로 사용할 수 있도록 해야 합니다:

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

`jasmine`은 `@types/jasmine`을 로드하며, 이를 통해 `jasmine`, `spyOn`, `expectAsync`를 사용할 수 있습니다. `@wdio/jasmine-framework`를 사용하면, 전역 `expect`는 Jasmine 동기 matcher에 대해서는 `void`를 반환하고, WebdriverIO matcher 및 Jasmine 비동기 matcher에 대해서는 `Promise`를 반환합니다. `expectAsync`에도 WebdriverIO matcher가 포함되어 있습니다. `expect-webdriverio`의 `expect` export는 Jest matcher를 그대로 유지합니다.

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

## 서비스 {#services}

browser 스코프에 명령어를 추가하는 서비스를 사용하는 경우, 이러한 서비스도 `tsconfig.json`에 포함해야 합니다. 예를 들어 `@wdio/lighthouse-service`를 사용하는 경우 다음과 같이 `types`에도 추가하세요:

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

TypeScript 설정에 서비스와 리포터를 추가하면 WebdriverIO 설정 파일의 타입 안전성도 강화됩니다.

## 타입 정의 {#type-definitions}

WebdriverIO 명령어를 실행할 때 모든 속성은 일반적으로 타입이 지정되어 있으므로 추가 타입을 import할 필요가 없습니다. 그러나 변수를 미리 정의하고 싶은 경우도 있습니다. 이러한 변수의 타입 안전성을 보장하기 위해 [`@wdio/types`](https://www.npmjs.com/package/@wdio/types) 패키지에 정의된 모든 타입을 사용할 수 있습니다. 예를 들어 `webdriverio`의 remote 옵션을 정의하려면 다음과 같이 할 수 있습니다:

```ts
import type { Options } from '@wdio/types'

// 타입을 직접 import하고 싶을 수 있는 경우의 예시입니다
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // 오류: 'string' 타입은 'number' 타입에 할당할 수 없습니다.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// 다른 경우에는 `WebdriverIO` 네임스페이스를 사용할 수 있습니다
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // 기타 설정 옵션
}
```

## 팁과 힌트 {#tips-and-hints}

### 컴파일 & 린트 {#compile--lint}

완벽한 안전성을 위해 다음 모범 사례를 따르는 것을 고려해 볼 수 있습니다: TypeScript 컴파일러로 코드를 컴파일하고(`tsc` 또는 `npx tsc` 실행), [pre-commit hook](https://github.com/typicode/husky)에서 [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin)가 실행되도록 설정하세요.