---
id: coverage
title: 커버리지
description: "Vite를 통해 istanbul로 코드를 계측하는 브라우저 러너를 사용하여 컴포넌트 테스트의 코드 커버리지를 수집합니다."
---

WebdriverIO의 브라우저 러너는 [`istanbul`](https://istanbul.js.org/)을 사용한 코드 커버리지 리포팅을 지원합니다. 테스트러너는 Vite를 사용하여 자동으로 코드를 계측(instrument)하고 코드 커버리지를 수집합니다.

## 작동 방식 {#how-it-works}

`@wdio/browser-runner`는 Vite를 사용하여 애플리케이션을 제공합니다. 커버리지를 활성화하면, 브라우저가 소스 코드를 요청할 때 즉석에서 계측을 시도하는 플러그인이 Vite 서버에 추가됩니다.

:::warning 중요
**테스트 러너에서 다른 페이지로 이동하지 마세요!**

코드 커버리지는 WebdriverIO가 시작한 로컬 Vite 서버에서 파일이 제공되고 계측되는 것에 의존합니다.
`browser.url('http://...')` 또는 `browser.url('file://...')`을 사용하여 다른 페이지로 이동하면 계측된 환경을 벗어나게 됩니다. 코드는 실행되지만 **커버리지는 수집되지 않습니다**.

**올바른 접근 방식 (컴포넌트 테스트):**
테스트 파일에서 컴포넌트를 직접 렌더링하거나 모듈을 직접 import하세요.

```js
import { myFunction } from '../src/utils.js'

it('should cover my function', () => {
    myFunction() // 이 부분은 커버리지에 포함됩니다
})
```

**잘못된 접근 방식 (E2E 스타일):**
```js
it('will not have coverage', async () => {
    // ❌ 다른 페이지로 이동하면 계측이 깨집니다
    await browser.url('http://localhost:3000')
})
```
:::

## 설정 {#setup}

코드 커버리지 리포팅을 활성화하려면 WebdriverIO 브라우저 러너 설정에서 활성화하세요. 예:

```js title=wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: process.env.WDIO_PRESET,
        coverage: {
            enabled: true
        }
    }],
    // ...
}
```

올바르게 설정하는 방법을 알아보려면 모든 [커버리지 옵션](/docs/runner#coverage-options)을 확인하세요.

:::tip 설정 팁
비표준 파일(예: `.html` 내의 인라인 스크립트)을 테스트하거나 파일이 인식되지 않는 경우, `include` 및 `extension` 옵션을 명시적으로 확인해야 할 수 있습니다:

```js
coverage: {
    enabled: true,
    // 기본 해석이 실패하면 소스 파일을 명시적으로 지정하세요
    include: ['src/**/*.js', 'src/**/*.vue'],
    // 인라인 스크립트가 있다면 .html을 추가하세요
    extension: ['.js', '.jsx', '.ts', '.tsx', '.vue', '.html']
}
```
:::

## 코드 무시하기 {#ignoring-code}

코드베이스의 일부 섹션을 의도적으로 커버리지 추적에서 제외하고 싶을 수 있습니다. 이를 위해 다음 파싱 힌트를 사용할 수 있습니다:

- `/* istanbul ignore if */`: 다음 if 문을 무시합니다.
- `/* istanbul ignore else */`: if 문의 else 부분을 무시합니다.
- `/* istanbul ignore next */`: 소스 코드의 다음 요소(함수, if 문, 클래스 등 무엇이든)를 무시합니다.
- `/* istanbul ignore file */`: 전체 소스 파일을 무시합니다(파일 맨 위에 배치해야 합니다).

:::info

테스트 파일은 커버리지 리포팅에서 제외하는 것을 권장합니다. 예를 들어 `execute` 명령을 호출할 때 오류가 발생할 수 있기 때문입니다. 리포트에 테스트 파일을 유지하고 싶다면, 다음과 같이 해당 부분이 계측되지 않도록 제외하세요:

```ts
await browser.execute(/* istanbul ignore next */() => {
    // ...
})
```

:::