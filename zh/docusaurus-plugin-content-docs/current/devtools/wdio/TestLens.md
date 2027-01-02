---
id: testlens
title: TestLens
description: "借助 TestLens，可从 DevTools UI 中的测试或命令直接跳转到其源代码行，无论是在 Source 标签页中还是在 VS Code 中。"
---

TestLens 在 DevTools UI 与测试源文件之间提供智能代码导航。点击 UI 中的任意测试或命令，即可在仪表板的 **Source** 标签页中打开其源代码并定位到确切的行，然后可以从那里在 VS Code 中打开该文件。

**工作原理：**
- **可视化测试层级** - 以树状视图查看测试结构（套件、测试、场景）
- **源代码映射** - 每个测试都链接到其在源文件中的确切位置
- **一键导航** - 点击任意测试或命令，即可在 **Source** 标签页中显示其源代码行
- **编辑器链接** - Source 标签页中的 **Open in editor** 链接会在 VS Code 中打开该文件并定位到对应行（`vscode://file/...`）

UI 与代码之间的这种无缝连接，使你在排查测试失败时无需手动搜索代码，从而加快调试速度。

## 演示 {#demo}

### 🔍︎ TestLens {#︎-testlens}
![TestLens Demo](/img/devtools/testlens.gif)