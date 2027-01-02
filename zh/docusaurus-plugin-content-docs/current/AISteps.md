---
id: ai-steps
title: 测试中的 AI 步骤
description: 借助 @wdio/ai-service，使用 browser.act() 以意图的形式编写测试步骤，使用 browser.extract() 读取类型化数据，然后无需模型即可从已提交的缓存中回放这些步骤，并审查每一次修复。
---

`@wdio/ai-service` 让测试可以描述一个步骤，而不必为其编写脚本：`browser.act('Add a blue shirt to the cart')` 会请求你的模型执行该步骤，记录它所运行的 WebdriverIO 命令，并在之后的每次运行中从缓存文件回放这些命令。只有当页面发生变化、且已记录的步骤无法在不借助模型的情况下修复时，才会再次调用模型。它适用于标记结构经常变化的流程，或在你还不知道选择器时先让测试跑起来。对于你已经知道如何编写脚本的部分，请使用普通的 WebdriverIO 命令。

## 设置服务 {#set-up-the-service}

安装该服务以及你的模型提供商对应的 LangChain 包：

```sh
npm install --save-dev @wdio/ai-service @langchain/anthropic zod
```

将该服务添加到你的配置中，并在环境变量中设置提供商的 API 密钥（此处为 `ANTHROPIC_API_KEY`）：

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

`webSocketUrl: true` 会开启一个 WebDriver BiDi 会话。该服务也可以在 WebDriver Classic 上工作，但 BiDi 能让它检查每个步骤实际做了什么，并读取页面的 API 响应。有关所有选项和提供商（包括通过 Ollama 使用本地模型），请参阅 [AI Service](/docs/ai-service) 页面。

## 编写测试 {#write-a-test}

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

- `act` 执行步骤，但从不进行断言。请使用 `expect` 检查结果。
- `extract` 只读取页面，并根据 schema 校验返回结果。它永远不会被缓存。
- 机密信息放入占位符中。模型只会看到 `{{password}}`，而永远看不到实际值：

```ts
await browser.act('Log in as {{email}} with password {{password}}', {
    values: { email: process.env.SHOP_USER!, password: process.env.SHOP_PASS! }
})
```

- 在元素上调用 `act` 可以将模型的操作限制在该元素内部，也可以在持有的 frame 或标签页上调用：

```ts
await $('form#billing').act('Fill in a valid German address')
```

## 记录一次，无需模型即可回放 {#record-once-replay-without-a-model}

首次运行时，会将每次 `act` 调用的步骤记录到 spec 旁边的 `__act__/<spec file>.json` 中：

```sh
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

请提交 `__act__` 目录。之后的运行会回放已记录的命令，因此一次通过的运行不会调用模型，也不会消耗任何 token。

| `cache` | 适用场景 |
| --- | --- |
| `auto`（默认） | 本地使用 `write`，设置了 `process.env.CI` 时使用 `heal` |
| `write` | 记录和更新缓存文件 |
| `heal` | CI：修复失败的步骤，将修复后的条目写入 `<outputDir>/act-cache/`，不改动缓存文件 |
| `locked` | 不允许调用模型的 CI 运行：仅回放，当某个步骤无法在不借助模型的情况下修复时即失败 |
| `off` | 始终询问模型 |

运行 `npx wdio run wdio.conf.ts -s` 可重新记录每一次 `act` 调用。

## 审查修复 {#review-heals}

当已记录的步骤失败时，服务会先尝试为该元素记录的其他选择器，然后尝试其角色和可访问名称。只有这些都失败时，模型才会从失败的步骤开始继续执行。每个回放或修复的步骤都必须与记录时的行为一致：发送相同的请求、导航到相同的页面、并改变页面的相同部分。修复到一个相似但错误的按钮上会被拒绝。

运行结束时会输出一份摘要：

```
@wdio/ai-service: 42 act calls · 39 from cache · 2 healed without the model · 1 healed by the model · 0 recorded by the model · 3.1k tokens
Healed:
  cart.e2e.ts › cart adds a shirt "Add a blue shirt in size M to the shopping cart": step 2 [data-testid="add"] → role/button[name="Add to cart"] (without the model)
    evidence: ./logs/ai/heals/cart.e2e.ts-cart-adds-a-shirt-1c71c48d
```

证据文件夹中包含步骤失败时的页面截图、每个修复步骤之后的截图，以及在支持录制 WebDriver BiDi 屏幕录像的浏览器中（目前为 Firefox）录制的修复视频。审查修复内容后，再提交更新后的缓存文件。

## 将步骤转换为普通代码 {#turn-steps-into-plain-code}

当某个流程稳定后，可以用已记录的命令替换其中的 `act` 调用：

```sh
npx wdio-ai eject test/specs/cart.e2e.ts
```

```ts
// act: Add a blue shirt in size M to the shopping cart
await $('role/link[name="Blue Shirt"]').click()
await $('role/combobox[name="Size"]').selectByVisibleText('M')
await $('role/button[name="Add to cart"]').click()
```

## 故障排除 {#troubleshooting}

| 错误 | 解决方法 |
| --- | --- |
| `act("…") failed: no model is configured. Set the `model` option of the service or the WDIO_AI_MODEL environment variable.` | 在服务选项中设置 `model`，或导出 `WDIO_AI_MODEL=anthropic:claude-sonnet-5-5`。 |
| `[@wdio/ai-service] The "anthropic" provider needs "@langchain/anthropic". Install it with `npm install --save-dev @langchain/anthropic`.` | 安装提供商对应的包。 |
| `[@wdio/ai-service] No API key for "anthropic". Set ANTHROPIC_API_KEY or pass `apiKey` in the model config.` | 在运行测试的 shell 或 CI secret 中导出该密钥。 |
| `act("…") failed: no cached steps for "…" and the cache is locked` | 在本地使用 `cache: 'write'` 记录该调用，并提交 `__act__` 文件。 |
| `act("…") failed: cached step 1 (…) ran, but the step no longer causes POST /api/cart → 2xx. The app may have changed behavior, not just markup.` | 元素仍然存在，但行为已经不同：这是一个回归问题，而不是标记结构的变化。请检查应用。 |
| `act("…") failed: …` 后跟 `Evidence: <folder>` | 模型无法完成该指令。该文件夹包含它拍摄的所有快照、控制台和网络事件，以及已运行的步骤。 |

## 后续步骤 {#next-steps}

- [AI Service](/docs/ai-service)：所有选项、缓存格式、步骤效果以及工作区
- [选择器](/docs/selectors#role-selector)：已记录步骤所使用的 `role/` 选择器
- [面向编码智能体的 WebdriverIO](/docs/ai-agents)：与编码智能体一起编写测试