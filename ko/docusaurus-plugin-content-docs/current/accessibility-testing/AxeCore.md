---
id: axe-core
title: Axe Core
description: "Deque의 오픈 소스 Axe 어댑터를 사용하여 독립 실행형 또는 테스트러너 모드에서 테스트 내에 자동화된 접근성 검사를 실행하세요."
---

[Deque의 Axe](https://www.deque.com/axe/)라는 오픈 소스 접근성 도구를 사용하여 WebdriverIO 테스트 스위트 내에 접근성 테스트를 포함할 수 있습니다. 설정은 매우 간단하며, 다음 명령으로 WebdriverIO Axe 어댑터를 설치하기만 하면 됩니다:

```bash npm2yarn
npm install -g @axe-core/webdriverio
```

Axe 어댑터는 [browser 객체](/docs/api/browser)와 함께 가져와서 초기화하기만 하면 [독립 실행형 또는 테스트러너](/docs/setuptypes) 모드에서 사용할 수 있습니다. 예시:

```ts
import { browser } from '@wdio/globals'
import AxeBuilder from '@axe-core/webdriverio'

describe('Accessibility Test', () => {
    it('should get the accessibility results from a page', async () => {
        const builder = new AxeBuilder({ client: browser })

        await browser.url('https://testingbot.com')
        const result = await builder.analyze()
        console.log('Acessibility Results:', result)
    })
})
```

Axe WebdriverIO 어댑터에 대한 자세한 문서는 [GitHub](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/webdriverio#usage)에서 확인할 수 있습니다.