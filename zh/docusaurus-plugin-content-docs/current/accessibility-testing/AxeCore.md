---
id: axe-core
title: Axe Core
description: "使用 Deque 开源的 Axe 适配器在测试中运行自动化无障碍检查，支持独立模式或测试运行器模式。"
---

你可以使用 [Deque 开源的无障碍工具 Axe](https://www.deque.com/axe/)，在 WebdriverIO 测试套件中加入无障碍测试。设置非常简单，只需通过以下命令安装 WebdriverIO Axe 适配器：

```bash npm2yarn
npm install -g @axe-core/webdriverio
```

Axe 适配器既可以在[独立模式或测试运行器模式](/docs/setuptypes)下使用，只需导入它并使用 [browser 对象](/docs/api/browser)进行初始化即可，例如：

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

你可以[在 GitHub 上](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/webdriverio#usage)找到更多关于 Axe WebdriverIO 适配器的文档。