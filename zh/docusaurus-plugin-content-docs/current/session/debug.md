---
id: debug
title: 使用会话调试测试
description: 暂停失败的 WebdriverIO 运行，使用 wdio session 进行检查，然后恢复或关闭它。
---

`wdio run --debug=agent` 会在 `await browser.debug()` 处以及测试失败后暂停 worker，并将框架超时时间提高到 24 小时。暂停同时适用于 Mocha 测试和 Cucumber 步骤。运行时会打印会话名称（第一个 worker 为 `debug-0-0`）：

```sh
npx wdio run wdio.conf.ts --debug=agent
npx wdio session -s debug-0-0 snapshot
npx wdio session -s debug-0-0 exec -e "await browser.getTitle()"
npx wdio session -s debug-0-0 resume
```

对该会话执行 `close` 会使暂停的测试失败，并显示 `Session closed from wdio session`。当测试应该继续时，请使用 resume。当你希望运行在暂停处失败时，请使用 close。

在没有 `--debug=agent` 的情况下，`browser.debug()` 仍会在测试内部打开 [REPL](/docs/repl)。`--debug=agent` 则允许其他进程（包括编码代理）通过 `wdio session` 驱动已暂停的 worker。

## 附加 REPL {#attach-a-repl}

`wdio repl --session <name>` 会附加到一个已经打开的会话，并在你退出时让其保持运行：

```sh
npx wdio session open chrome https://webdriver.io
npx wdio repl --session default
```

每一行 REPL 输入都会以 `wdio session exec` 的方式运行。`.exit` 会打印 `Detached from "default" (still running)`。

## Doctor {#doctor}

`npx wdio session doctor` 会在你打开会话之前检查 Node.js、浏览器、Appium、SDK 和云服务凭据。`doctor <target>` 只检查该目标所需的内容。当某项检查失败时，进程以退出码 1 退出。仍在启动中的会话会被保留。进程已不存在的会话会被移除。

## 故障排除 {#troubleshooting}

| 消息 | 处理方法 |
| --- | --- |
| `Session closed from wdio session` | 你关闭了调试会话。当测试应该继续时，请使用 `resume`。 |
| 没有 `debug-0-0` 会话 | 运行尚未暂停，或者使用了不同的 worker id。`wdio session list` 会打印会话名称。 |
| 从未发生暂停 | 命令必须是 `wdio run --debug=agent`。通过的测试不会暂停，除非它调用了 `browser.debug()`。 |

## 后续步骤 {#next-steps}

- [调试](/docs/debugging) — `browser.debug()`、断点和不稳定的测试
- [REPL](/docs/repl) — 交互式 shell
- [wdio session](/docs/session) — 打开一个未附加到测试运行的会话