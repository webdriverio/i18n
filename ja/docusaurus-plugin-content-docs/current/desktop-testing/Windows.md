---
id: windows
title: Windows
description: "WebdriverIOを使用したネイティブWindowsアプリケーションの自動化の現状と、安定したドライバーがまだ存在しない理由を確認します。"
---

残念ながら、現時点ではWindowsアプリケーションを自動化するための安定したドライバーは存在しません。AppiumはMicrosoftの[WinAppDriver server](https://github.com/microsoft/WinAppDriver)をベースにした[Windows Driver](https://github.com/appium/appium-windows-driver)をメンテナンスしていますが、Microsoftがこのサーバーのメンテナンスを停止しており、多くの[既知のバグ](https://github.com/search?q=repo%3Amicrosoft%2FWinAppDriver+webdriverio&type=issues)が存在するため、使用はお勧めしません。

Windowsアプリケーションを自動化する方法をご存知の方は、[Discord](https://discord.webdriver.io)でお知らせください。