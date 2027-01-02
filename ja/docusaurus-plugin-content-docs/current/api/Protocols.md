---
id: protocols
title: プロトコルコマンド
description: WebdriverIOがリモートエージェントを制御するために使用するWebDriver、WebDriver Bidi、Appium、Chromium、Firefox、Sauce Labs、Selenium Standaloneなどの各種自動化プロトコルについて説明します。
---

WebdriverIOは、ブラウザ、モバイルデバイス、テレビなどのリモートエージェントを制御するために、さまざまな自動化プロトコルに依存する自動化フレームワークです。リモートデバイスに応じて、異なるプロトコルが使用されます。これらのコマンドは、リモートサーバー（例：ブラウザドライバー）のセッション情報に応じて、[Browser](/docs/api/browser)オブジェクトまたは[Element](/docs/api/element)オブジェクトに割り当てられます。

内部的には、WebdriverIOはリモートエージェントとのほぼすべてのやり取りにプロトコルコマンドを使用しています。しかし、[Browser](/docs/api/browser)オブジェクトや[Element](/docs/api/element)オブジェクトに割り当てられた追加のコマンドにより、WebdriverIOの使用が簡単になります。例えば、プロトコルコマンドを使用して要素のテキストを取得する場合は次のようになります：

```js
const searchInput = await browser.findElement('css selector', '#lst-ib')
await client.getElementText(searchInput['element-6066-11e4-a52e-4f735466cecf'])
```

[Browser](/docs/api/browser)オブジェクトや[Element](/docs/api/element)オブジェクトの便利なコマンドを使用すると、これを次のように短縮できます：

```js
$('#lst-ib').getText()
```

以下のセクションでは、各プロトコルについて個別に説明します。

## WebDriver Protocol {#webdriver-protocol}

[WebDriver](https://w3c.github.io/webdriver/#elements)プロトコルは、ブラウザを自動化するためのWeb標準です。他の一部のE2Eツールとは異なり、大きく異なるブラウザエンジン（例：WebKit）だけでなく、ユーザーが実際に使用しているブラウザ（例：Firefox、Safari、Chrome、およびEdgeのようなChromiumベースのブラウザ）で自動化を行えることを保証します。

[Chrome DevTools](https://w3c.github.io/webdriver/#elements)のようなデバッグプロトコルと比較してWebDriverプロトコルを使用する利点は、すべてのブラウザで同じ方法でブラウザを操作できる特定のコマンドセットがあるため、不安定なテスト（flakiness）の発生可能性が減ることです。さらに、このプロトコルは[Sauce Labs](https://saucelabs.com/)、[BrowserStack](https://www.browserstack.com/)、[その他](https://github.com/christian-bromann/awesome-selenium#cloud-services)のクラウドベンダーを使用することで、大規模なスケーラビリティを実現できます。

## WebDriver Bidi Protocol {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/)プロトコルは、このプロトコルの第2世代であり、現在ほとんどのブラウザベンダーによって開発が進められています。前身と比較して、このプロトコルはフレームワークとリモートデバイス間の双方向通信（bi-directional、それゆえ「Bidi」）をサポートしています。さらに、ブラウザ内の最新のWebアプリケーションをより適切に自動化するため、ブラウザの内部状態をより詳細に調べるための追加のプリミティブを導入しています。

このプロトコルは現在開発中であるため、今後さらに多くの機能が追加され、ブラウザでサポートされていきます。WebdriverIOの便利なコマンドを使用している場合、何も変わりません。WebdriverIOは、これらの新しいプロトコル機能がブラウザで利用可能になりサポートされ次第、それらを活用します。

## Appium {#appium}

[Appium](https://appium.io/)プロジェクトは、モバイル、デスクトップ、その他あらゆる種類のIoTデバイスを自動化する機能を提供します。WebDriverがブラウザとWebに焦点を当てているのに対し、Appiumのビジョンは同じアプローチを任意のデバイスに適用することです。WebDriverが定義するコマンドに加えて、自動化対象のリモートデバイスに固有であることが多い特別なコマンドを備えています。モバイルテストのシナリオでは、AndroidとiOSの両方のアプリケーションに対して同じテストを作成・実行したい場合に最適です。

Appiumの[ドキュメント](https://appium.github.io/appium.io/docs/en/about-appium/intro/?lang=en)によると、Appiumは次の4つの原則で示される理念に従って、モバイル自動化のニーズを満たすように設計されています：

- アプリを自動化するために、アプリを再コンパイルしたり、何らかの方法で変更したりする必要があってはならない。
- テストを作成・実行するために、特定の言語やフレームワークに縛られるべきではない。
- モバイル自動化フレームワークは、自動化APIに関して車輪の再発明をするべきではない。
- モバイル自動化フレームワークは、名前だけでなく、精神的にも実践的にもオープンソースであるべきだ！

## Chromium {#chromium}

Chromiumプロトコルは、WebDriverプロトコルの上位セットとなるコマンドを提供しており、[Chromedriver](https://chromedriver.chromium.org/chromedriver-canary)または[Edgedriver](https://developer.microsoft.com/fr-fr/microsoft-edge/tools/webdriver)を介して自動化セッションを実行する場合にのみサポートされます。

## Firefox {#firefox}

Firefoxプロトコルは、WebDriverプロトコルの上位セットとなるコマンドを提供しており、[Geckodriver](https://github.com/mozilla/geckodriver)を介して自動化セッションを実行する場合にのみサポートされます。

## Sauce Labs {#sauce-labs}

[Sauce Labs](https://saucelabs.com/)プロトコルは、WebDriverプロトコルの上位セットとなるコマンドを提供しており、Sauce Labsクラウドを使用して自動化セッションを実行する場合にのみサポートされます。

## Selenium Standalone {#selenium-standalone}

[Selenium Standalone](https://www.selenium.dev/documentation/grid/advanced_features/endpoints/)プロトコルは、WebDriverプロトコルの上位セットとなるコマンドを提供しており、Selenium Gridを使用して自動化セッションを実行する場合にのみサポートされます。