---
id: globals
title: グローバル
description: WebdriverIOがテストファイルのグローバル環境に設定するメソッドとオブジェクトについて説明します。
---

テストファイルでは、WebdriverIOがこれらの各メソッドとオブジェクトをグローバル環境に配置します。これらを使用するために何かをインポートする必要はありません。ただし、明示的なインポートを好む場合は、`import { browser, $, $$, expect } from '@wdio/globals'` を実行し、WDIO設定で `injectGlobals: false` を設定できます。

特に設定されていない場合、以下のグローバルオブジェクトが設定されます：

- `browser`: WebdriverIOの[Browserオブジェクト](https://webdriver.io/docs/api/browser)
- `driver`: `browser` のエイリアス（モバイルテストを実行する際に使用）
- `multiRemoteBrowser`: `browser` または `driver` のエイリアスですが、[マルチリモート](/docs/multiremote)セッションでのみ設定されます
- `$`: 要素を取得するためのコマンド（詳細は[APIドキュメント](/docs/api/browser/$)を参照）
- `$$`: 複数の要素を取得するためのコマンド（詳細は[APIドキュメント](/docs/api/browser/$$)を参照）
- `expect`: WebdriverIO用のアサーションフレームワーク（[APIドキュメント](/docs/api/expect-webdriverio)を参照）

__注意:__ WebdriverIOは、使用されるフレームワーク（例：MochaやJasmine）が環境の起動時に設定するグローバル変数を制御することはできません。