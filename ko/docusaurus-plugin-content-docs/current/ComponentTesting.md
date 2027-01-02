---
id: component-testing
title: 컴포넌트 테스팅
description: "Vite 기반의 WebdriverIO 브라우저 러너로 실제 브라우저에서 단위 테스트와 컴포넌트 테스트를 실행하는 방법을 설정, 테스트 하네스, 디버깅을 포함하여 설명합니다."
---

WebdriverIO의 [브라우저 러너(Browser Runner)](/docs/runner#browser-runner)를 사용하면 실제 데스크톱 또는 모바일 브라우저 안에서 테스트를 실행하면서, WebdriverIO와 WebDriver 프로토콜을 사용해 페이지에 렌더링된 내용을 자동화하고 상호작용할 수 있습니다. 이 방식은 [JSDOM](https://www.npmjs.com/package/jsdom)에 대해서만 테스트할 수 있는 다른 테스트 프레임워크에 비해 [많은 장점](/docs/runner#browser-runner)이 있습니다.

## 브라우저 지원 {#browser-support}

브라우저 러너는 테스트 번들을 브라우저에서 실행합니다. 이 번들은 Chrome 90, Edge 90, Firefox 90, Safari 14.1 및 해당 브라우저들의 이후 버전에서 실행됩니다.

엔드 투 엔드 테스트는 Node.js에서 실행됩니다. 반면 [`browser.execute`](/docs/api/browser/execute)에 전달된 코드는 자동화된 브라우저에서 실행되며, 이 브라우저는 위의 버전보다 오래된 것일 수 있습니다. 해당 코드는 ES2021 수준으로 유지하세요.

## 어떻게 동작하나요? {#how-does-it-work}

브라우저 러너는 [Vite](https://vitejs.dev/)를 사용하여 테스트 페이지를 렌더링하고, 브라우저에서 테스트를 실행하기 위한 테스트 프레임워크를 초기화합니다. 현재는 Mocha만 지원하지만 Jasmine과 Cucumber는 [로드맵에 포함](https://github.com/orgs/webdriverio/projects/1)되어 있습니다. 이를 통해 Vite를 사용하지 않는 프로젝트에서도 모든 종류의 컴포넌트를 테스트할 수 있습니다.

Vite 서버는 WebdriverIO 테스트러너에 의해 시작되며, 일반적인 e2e 테스트에서 사용하던 것처럼 모든 리포터와 서비스를 사용할 수 있도록 구성됩니다. 또한 페이지의 모든 요소와 상호작용할 수 있도록 [WebdriverIO API](/docs/api)의 일부에 접근할 수 있는 [`browser`](/docs/api/browser) 인스턴스를 초기화합니다. e2e 테스트와 마찬가지로, [`injectGlobals`](/docs/api/globals) 설정에 따라 전역 스코프에 연결된 `browser` 변수를 통해 또는 `@wdio/globals`에서 import하여 해당 인스턴스에 접근할 수 있습니다.

WebdriverIO는 다음 프레임워크에 대한 기본 지원을 제공합니다:

- [__Nuxt__](https://nuxt.com/): WebdriverIO의 테스트러너는 Nuxt 애플리케이션을 감지하여 프로젝트의 컴포저블(composables)을 자동으로 설정하고 Nuxt 백엔드를 모킹하는 데 도움을 줍니다. 자세한 내용은 [Nuxt 문서](/docs/component-testing/vue#testing-vue-components-in-nuxt)를 참고하세요
- [__TailwindCSS__](https://tailwindcss.com/): WebdriverIO의 테스트러너는 TailwindCSS 사용 여부를 감지하고 테스트 페이지에 환경을 올바르게 로드합니다

## 설정 {#setup}

브라우저에서 단위 테스트 또는 컴포넌트 테스트를 위해 WebdriverIO를 설정하려면 다음 명령으로 새 WebdriverIO 프로젝트를 시작하세요:

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

Yarn 2 이상을 사용하는 경우, 먼저 프로젝트의 `.yarnrc.yml` 파일에 `nodeLinker: node-modules`를 추가하세요. Plug'n'Play는 지원되지 않습니다.

구성 마법사가 시작되면 단위 및 컴포넌트 테스트 실행을 위해 `browser`를 선택하고, 원하는 경우 프리셋 중 하나를 선택하세요. 기본적인 단위 테스트만 실행하려면 _"Other"_ 를 선택하면 됩니다. 프로젝트에서 이미 Vite를 사용하고 있다면 사용자 정의 Vite 구성을 설정할 수도 있습니다. 자세한 내용은 모든 [러너 옵션](/docs/runner#runner-options)을 확인하세요.

:::info

__참고:__ WebdriverIO는 기본적으로 CI 환경에서 브라우저 테스트를 헤드리스로 실행합니다. 예를 들어 `CI` 환경 변수가 `'1'` 또는 `'true'`로 설정된 경우입니다. 러너의 [`headless`](/docs/runner#headless) 옵션을 사용하여 이 동작을 수동으로 구성할 수 있습니다.

:::

이 과정이 끝나면 `runner` 속성을 포함한 다양한 WebdriverIO 구성이 담긴 `wdio.conf.js` 파일을 확인할 수 있습니다. 예:

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

서로 다른 [capabilities](/docs/configuration#capabilities)를 정의하면 여러 브라우저에서, 원한다면 병렬로 테스트를 실행할 수 있습니다.

아직 모든 것이 어떻게 동작하는지 확실하지 않다면, WebdriverIO에서 컴포넌트 테스팅을 시작하는 방법에 대한 다음 튜토리얼을 시청하세요:

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## 테스트 하네스 {#test-harness}

테스트에서 무엇을 실행하고 컴포넌트를 어떻게 렌더링할지는 전적으로 여러분에게 달려 있습니다. 다만 React, Preact, Svelte, Vue 등 다양한 컴포넌트 프레임워크용 플러그인을 제공하는 [Testing Library](https://testing-library.com/)를 유틸리티 프레임워크로 사용하는 것을 권장합니다. 이는 컴포넌트를 테스트 페이지에 렌더링하는 데 매우 유용하며, 각 테스트 후에 해당 컴포넌트를 자동으로 정리해 줍니다.

Testing Library의 기본 기능과 WebdriverIO 명령을 원하는 대로 혼합하여 사용할 수 있습니다. 예:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__참고:__ Testing Library의 render 메서드를 사용하면 테스트 사이에 생성된 컴포넌트를 제거하는 데 도움이 됩니다. Testing Library를 사용하지 않는 경우, 테스트 컴포넌트를 테스트 사이에 정리되는 컨테이너에 연결해야 합니다.

## 설정 스크립트 {#setup-scripts}

Node.js 또는 브라우저에서 임의의 스크립트를 실행하여 테스트를 설정할 수 있습니다. 예를 들어 스타일 주입, 브라우저 API 모킹, 서드파티 서비스 연결 등이 있습니다. WebdriverIO [hooks](/docs/configuration#hooks)를 사용하여 Node.js에서 코드를 실행할 수 있으며, [`mochaOpts.require`](/docs/frameworks#require)를 사용하면 테스트가 로드되기 전에 브라우저로 스크립트를 import할 수 있습니다. 예:

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // 브라우저에서 실행할 설정 스크립트 제공
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // Node.js에서 테스트 환경 설정
    }
    // ...
}
```

예를 들어, 다음 설정 스크립트로 테스트의 모든 [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) 호출을 모킹할 수 있습니다:

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// 모든 테스트가 로드되기 전에 코드 실행
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // 테스트 파일이 로드된 후 코드 실행
}

export const mochaGlobalTeardown = () => {
    // spec 파일이 실행된 후 코드 실행
}

```

이제 테스트에서 모든 브라우저 요청에 대해 사용자 정의 응답 값을 제공할 수 있습니다. 전역 픽스처에 대한 자세한 내용은 [Mocha 문서](https://mochajs.org/#global-fixtures)를 참고하세요.

## 테스트 및 애플리케이션 파일 감시 {#watch-test-and-application-files}

브라우저 테스트를 디버깅하는 방법에는 여러 가지가 있습니다. 가장 쉬운 방법은 `--watch` 플래그와 함께 WebdriverIO 테스트러너를 시작하는 것입니다. 예:

```sh
$ npx wdio run ./wdio.conf.js --watch
```

이렇게 하면 처음에 모든 테스트를 실행한 뒤, 모든 테스트가 끝나면 대기 상태가 됩니다. 이후 개별 파일을 변경하면 해당 파일만 개별적으로 다시 실행됩니다. 애플리케이션 파일을 가리키도록 [`filesToWatch`](/docs/configuration#filestowatch)를 설정하면, 앱에 변경 사항이 생길 때 모든 테스트가 다시 실행됩니다.

## 디버깅 {#debugging}

IDE에서 중단점(breakpoint)을 설정하고 원격 브라우저가 이를 인식하도록 하는 것은 (아직) 불가능하지만, [`debug`](/docs/api/browser/debug) 명령을 사용하여 원하는 시점에 테스트를 멈출 수 있습니다. 이를 통해 DevTools를 열고 [sources 탭](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools)에서 중단점을 설정하여 테스트를 디버깅할 수 있습니다.

`debug` 명령이 호출되면 터미널에 다음과 같은 Node.js repl 인터페이스도 표시됩니다:

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

테스트를 계속하려면 `Ctrl` 또는 `Command` + `c`를 누르거나 `.exit`를 입력하세요.

## Selenium Grid를 사용하여 실행 {#run-using-a-selenium-grid}

[Selenium Grid](https://www.selenium.dev/documentation/grid/)를 설정하고 해당 그리드를 통해 브라우저를 실행하는 경우, 브라우저가 테스트 파일이 제공되는 올바른 호스트에 접근할 수 있도록 브라우저 러너의 `host` 옵션을 설정해야 합니다. 예:

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // WebdriverIO 프로세스를 실행하는 머신의 네트워크 IP
        host: 'http://172.168.0.2'
    }]
}
```

이렇게 하면 브라우저가 WebdriverIO 테스트를 실행하는 인스턴스에서 호스팅되는 올바른 서버 인스턴스를 정확하게 열 수 있습니다.

## 예제 {#examples}

인기 있는 컴포넌트 프레임워크를 사용한 다양한 컴포넌트 테스트 예제는 [예제 저장소](https://github.com/webdriverio/component-testing-examples)에서 확인할 수 있습니다.