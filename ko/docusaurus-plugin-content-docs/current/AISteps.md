---
id: ai-steps
title: 테스트의 AI 단계
description: "@wdio/ai-service를 사용해 browser.act()로 테스트 단계를 의도로 작성하고 browser.extract()로 타입이 지정된 데이터를 읽은 다음, 커밋된 캐시에서 모델 없이 재생하고 모든 복구(heal)를 검토하세요."
---

`@wdio/ai-service`를 사용하면 테스트에서 단계를 스크립트로 작성하는 대신 설명할 수 있습니다. `browser.act('Add a blue shirt to the cart')`는 모델에게 해당 단계를 수행하도록 요청하고, 실행된 WebdriverIO 명령을 기록한 뒤, 이후의 모든 실행에서 캐시 파일로부터 이를 재생합니다. 모델은 페이지가 변경되어 기록된 단계를 모델 없이 더 이상 복구할 수 없을 때만 다시 호출됩니다. 마크업이 자주 바뀌는 흐름에 사용하거나, 셀렉터를 알기 전에 테스트를 먼저 실행해 보고 싶을 때 사용하세요. 이미 스크립트로 작성하는 방법을 알고 있는 작업에는 일반 WebdriverIO 명령을 사용하세요.

## 서비스 설정 {#set-up-the-service}

서비스와 사용하는 모델 제공자의 LangChain 패키지를 설치합니다:

```sh
npm install --save-dev @wdio/ai-service @langchain/anthropic zod
```

설정에 서비스를 추가하고, 환경 변수에 제공자의 API 키(여기서는 `ANTHROPIC_API_KEY`)를 설정합니다:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true
    }],
    framework: 'mocha',
    services: [['ai', {
        model: 'anthropic:claude-sonnet-5-5'
    }]]
}
```

`webSocketUrl: true`는 WebDriver BiDi 세션을 엽니다. 서비스는 WebDriver Classic에서도 동작하지만, BiDi를 사용하면 각 단계가 무엇을 했는지 확인하고 페이지의 API 응답을 읽을 수 있습니다. Ollama를 통한 로컬 모델을 포함한 모든 옵션과 제공자는 [AI Service](/docs/ai-service) 페이지를 참고하세요.

## 테스트 작성 {#write-a-test}

```ts title="test/specs/cart.e2e.ts"
import { browser, expect } from '@wdio/globals'
import { z } from 'zod'

describe('cart', () => {
    it('adds a shirt', async () => {
        await browser.url('https://shop.example/')
        await browser.act('Add a blue shirt in size M to the shopping cart')

        const cart = await browser.extract(
            'the line items in the cart',
            z.array(z.object({ name: z.string(), size: z.string(), qty: z.number() }))
        )
        expect(cart).toContainEqual({ name: 'Blue Shirt', size: 'M', qty: 1 })
    })
})
```

- `act`는 단계를 수행할 뿐 절대 검증(assert)하지 않습니다. 결과는 `expect`로 확인하세요.
- `extract`는 페이지를 읽기만 하며 응답을 스키마에 대해 검증합니다. 캐시되지 않습니다.
- 비밀 값은 플레이스홀더에 넣습니다. 모델은 실제 값이 아닌 `{{password}}`만 보게 됩니다:

```ts
await browser.act('Log in as {{email}} with password {{password}}', {
    values: { email: process.env.SHOP_USER!, password: process.env.SHOP_PASS! }
})
```

- 요소에 대해 `act`를 호출하면 모델이 해당 요소 내부에서만 동작하도록 할 수 있으며, 보유 중인 프레임이나 탭에 대해서도 호출할 수 있습니다:

```ts
await $('form#billing').act('Fill in a valid German address')
```

## 한 번 기록하고, 모델 없이 재생하기 {#record-once-replay-without-a-model}

첫 실행에서는 모든 `act` 호출의 단계가 spec 옆의 `__act__/<spec file>.json`에 기록됩니다:

```sh
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`__act__` 디렉터리를 커밋하세요. 이후 실행에서는 기록된 명령을 재생하므로, 통과하는 실행은 모델을 호출하지 않으며 토큰 비용도 들지 않습니다.

| `cache` | 용도 |
| --- | --- |
| `auto` (기본값) | 로컬에서는 `write`, `process.env.CI`가 설정된 경우 `heal` |
| `write` | 캐시 파일 기록 및 업데이트 |
| `heal` | CI: 실패하는 단계를 복구하고, 복구된 항목을 `<outputDir>/act-cache/`에 기록하며 캐시 파일은 그대로 둡니다 |
| `locked` | 모델을 호출하면 안 되는 CI 실행: 재생만 하며, 모델 없이 단계를 복구할 수 없으면 실패합니다 |
| `off` | 항상 모델에게 요청 |

모든 `act` 호출을 다시 기록하려면 `npx wdio run wdio.conf.ts -s`를 실행하세요.

## 복구(heal) 검토 {#review-heals}

기록된 단계가 실패하면, 서비스는 먼저 해당 요소에 대해 기록해 둔 다른 셀렉터를 시도하고, 그다음 요소의 role과 접근 가능한 이름(accessible name)을 시도합니다. 이것마저 실패할 때만 모델이 실패한 단계부터 이어서 진행합니다. 재생되거나 복구된 모든 단계는 기록될 당시와 동일한 동작을 해야 합니다. 즉, 같은 요청을 보내고, 같은 페이지로 이동하며, 페이지의 같은 부분을 변경해야 합니다. 비슷하지만 잘못된 버튼으로 복구되는 경우는 거부됩니다.

실행이 끝나면 요약이 출력됩니다:

```
@wdio/ai-service: 42 act calls · 39 from cache · 2 healed without the model · 1 healed by the model · 0 recorded by the model · 3.1k tokens
Healed:
  cart.e2e.ts › cart adds a shirt "Add a blue shirt in size M to the shopping cart": step 2 [data-testid="add"] → role/button[name="Add to cart"] (without the model)
    evidence: ./logs/ai/heals/cart.e2e.ts-cart-adds-a-shirt-1c71c48d
```

evidence 폴더에는 단계가 실패했을 때의 페이지 스크린샷, 각 복구 단계 이후의 스크린샷, 그리고 WebDriver BiDi 화면 녹화(screencast)를 지원하는 브라우저(현재는 Firefox)에서의 복구 과정 동영상이 들어 있습니다. 복구 내용을 검토한 후 업데이트된 캐시 파일을 커밋하세요.

## 단계를 일반 코드로 변환하기 {#turn-steps-into-plain-code}

흐름이 안정되면 `act` 호출을 기록된 명령으로 대체하세요:

```sh
npx wdio-ai eject test/specs/cart.e2e.ts
```

```ts
// act: Add a blue shirt in size M to the shopping cart
await $('role/link[name="Blue Shirt"]').click()
await $('role/combobox[name="Size"]').selectByVisibleText('M')
await $('role/button[name="Add to cart"]').click()
```

## 문제 해결 {#troubleshooting}

| 오류 | 해결 방법 |
| --- | --- |
| `act("…") failed: no model is configured. Set the `model` option of the service or the WDIO_AI_MODEL environment variable.` | 서비스 옵션에서 `model`을 설정하거나 `WDIO_AI_MODEL=anthropic:claude-sonnet-5-5`를 export하세요. |
| `[@wdio/ai-service] The "anthropic" provider needs "@langchain/anthropic". Install it with `npm install --save-dev @langchain/anthropic`.` | 제공자 패키지를 설치하세요. |
| `[@wdio/ai-service] No API key for "anthropic". Set ANTHROPIC_API_KEY or pass `apiKey` in the model config.` | 테스트를 실행하는 셸 또는 CI 시크릿에서 키를 export하세요. |
| `act("…") failed: no cached steps for "…" and the cache is locked` | 로컬에서 `cache: 'write'`로 호출을 기록하고 `__act__` 파일을 커밋하세요. |
| `act("…") failed: cached step 1 (…) ran, but the step no longer causes POST /api/cart → 2xx. The app may have changed behavior, not just markup.` | 요소는 여전히 존재하지만 다른 동작을 합니다. 마크업 변경이 아니라 회귀(regression)입니다. 앱을 확인하세요. |
| `act("…") failed: …` 다음에 `Evidence: <folder>` | 모델이 지시를 완료하지 못했습니다. 해당 폴더에는 모델이 찍은 모든 스냅샷, 콘솔 및 네트워크 이벤트, 실행된 단계가 들어 있습니다. |

## 다음 단계 {#next-steps}

- [AI Service](/docs/ai-service): 모든 옵션, 캐시 형식, 단계 효과(step effects) 및 워크스페이스
- [Selectors](/docs/selectors#role-selector): 기록된 단계가 사용하는 `role/` 셀렉터
- [WebdriverIO for Coding Agents](/docs/ai-agents): 코딩 에이전트와 함께 테스트 작성하기