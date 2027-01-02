---
id: console-logs
title: コンソールログ
description: "テスト実行中に DevTools が記録したブラウザのコンソールメッセージと WebdriverIO フレームワークのログを取得・確認します。"
---

テスト実行中のすべてのブラウザコンソール出力を取得して確認できます。DevTools は、アプリケーションからのコンソールメッセージ（`console.log()`、`console.warn()`、`console.error()`、`console.info()`、`console.debug()`）に加えて、`wdio.conf.ts` で設定した `logLevel` に基づいて WebDriverIO フレームワークのログも記録します。

**機能:**
- テスト実行中のリアルタイムなコンソールメッセージの取得
- ブラウザのコンソールログ（log、warn、error、info、debug）
- 設定した `logLevel`（trace、debug、info、warn、error、silent）でフィルタリングされた WebDriverIO フレームワークのログ
- 各メッセージがいつ記録されたかを正確に示すタイムスタンプ
- コンテキストを把握しやすいよう、テストステップやブラウザのスクリーンショットと並べて表示されるコンソールログ

**設定:**
```js
// wdio.conf.ts
export const config = {
    // ログの詳細レベル: trace | debug | info | warn | error | silent
    logLevel: 'info', // 取得するフレームワークログを制御します
    // ...
};
```

これにより、テスト実行中の JavaScript エラーのデバッグ、アプリケーションの動作の追跡、WebDriverIO の内部処理の確認が容易になります。

## デモ {#demo}

### >_ コンソールログ {#_-console-logs}
![Console Logs](/img/devtools/console-logs.gif)