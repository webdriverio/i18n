---
id: ocr-faq
title: よくある質問
description: "OCRテストが遅い、テキストが見つからない、OCRコマンドと通常のセレクターを組み合わせるといった、よくある質問への回答をご紹介します。"
---

## テストがとても遅い {#my-tests-are-very-slow}

`@wdio/ocr-service` を使用するのは、テストを高速化するためではありません。Web/モバイルアプリ内の要素を特定するのが難しく、より簡単に要素を特定する方法が欲しいから使用するのです。そして、何かを得ようとすれば何かを失うということは、皆さんもご存じのとおりです。**しかし....**、`@wdio/ocr-service` を通常よりも高速に実行する方法があります。詳細については[こちら](./more-test-optimization)をご覧ください。

## このサービスのコマンドを、WebdriverIOのデフォルトのコマンド/セレクターと一緒に使用できますか？ {#can-i-use-the-commands-from-this-service-with-the-default-webdriverio-commandsselectors}

はい、コマンドを組み合わせることで、スクリプトをさらに強力にできます！できる限りWebdriverIOのデフォルトのコマンド/セレクターを使用し、一意のセレクターが見つからない場合や、セレクターが壊れやすくなってしまう場合にのみ、このサービスを使用することをお勧めします。

## テキストが見つからないのですが、なぜですか？ {#my-text-isnt-found-how-is-that-possible}

まず、このモジュールのOCR処理がどのように機能するかを理解することが重要ですので、[こちら](./ocr-testing)のページをお読みください。それでもテキストが見つからない場合は、以下を試してみてください。

### 画像の領域が大きすぎる {#the-image-area-is-too-big}

モジュールがスクリーンショットの広い領域を処理する必要がある場合、テキストが見つからないことがあります。コマンドを使用する際にhaystackを指定することで、より小さな領域を指定できます。どのコマンドがhaystackの指定をサポートしているかについては、[コマンド](./ocr-click-on-text)をご確認ください。

### テキストと背景のコントラストが適切でない {#the-contrast-between-the-text-and-background-is-not-correct}

これは、白い背景に明るいテキストがある場合や、暗い背景に暗いテキストがある場合などを意味します。その結果、テキストが見つからないことがあります。以下の例では、`Why WebdriverIO?` というテキストが白色で、グレーのボタンに囲まれていることがわかります。この場合、`Why WebdriverIO?` というテキストは見つかりません。特定のコマンドでコントラストを上げることで、テキストが見つかり、クリックできるようになります。2番目の画像をご覧ください。

```js
await driver.ocrClickOnText({
    haystack: { height: 44, width: 1108, x: 129, y: 590 },
    text: "WebdriverIO?",
    // // デフォルトのコントラスト0.25では、テキストが見つかりません
    contrast: 1,
});
```

![Contrast issues](/img/ocr/increased-contrast.jpg)

## 要素はクリックされるのに、モバイルデバイスでキーボードが表示されないのはなぜですか？ {#why-is-my-element-getting-clicked-but-the-keyboard-on-my-mobile-devices-never-pops-up}

これは一部のテキストフィールドで、クリックの時間が長すぎると判断され、ロングタップとみなされる場合に発生することがあります。これを軽減するには、[`ocrClickOnText`](./ocr-click-on-text) および [`ocrSetValue`](./ocr-set-value) の `clickDuration` オプションを使用できます。[こちら](./ocr-click-on-text#options)をご覧ください。

## このモジュールは、WebdriverIOが通常行えるように複数の要素を返すことができますか？ {#can-this-module-provide-multiple-elements-back-like-webdriverio-normally-can-do}

いいえ、現時点ではできません。指定されたセレクターに一致する要素が複数見つかった場合、モジュールは自動的にマッチングスコアが最も高い要素を選択します。

## このサービスが提供するOCRコマンドで、アプリを完全に自動化できますか？ {#can-i-fully-automate-my-app-with-the-ocr-commands-provided-by-this-service}

私自身は試したことはありませんが、理論上は可能なはずです。成功した場合はぜひお知らせください ☺️。

## `{languageCode}.traineddata` という追加ファイルが作成されていますが、これは何ですか？ {#i-see-an-extra-file-called-languagecodetraineddata-being-added-what-is-this}

`{languageCode}.traineddata` は、Tesseractが使用する言語データファイルです。選択された言語の学習データが含まれており、Tesseractが英語の文字や単語を効果的に認識するために必要な情報が含まれています。

### `{languageCode}.traineddata` の内容 {#contents-of-languagecodetraineddata}

このファイルには通常、以下が含まれています：

1. **文字セットデータ：** 英語の文字に関する情報。
1. **言語モデル：** 文字がどのように単語を形成し、単語がどのように文を形成するかについての統計モデル。
1. **特徴抽出器：** 文字認識のために画像から特徴を抽出する方法に関するデータ。
1. **学習データ：** 大量の英語テキスト画像でTesseractを学習させて得られたデータ。

### `{languageCode}.traineddata` が重要な理由 {#why-is-the-languagecodetraineddata-important}

1. **言語認識：** Tesseractは、特定の言語のテキストを正確に認識・処理するために、これらの学習済みデータファイルに依存しています。`{languageCode}.traineddata` がなければ、Tesseractは英語のテキストを認識できません。
1. **パフォーマンス：** OCRの品質と精度は、学習データの品質に直接関係しています。正しい学習済みデータファイルを使用することで、OCR処理を可能な限り正確にすることができます。
1. **互換性：** `{languageCode}.traineddata` ファイルをプロジェクトに含めることで、異なるシステムやチームメンバーのマシン間でOCR環境を再現しやすくなります。

### `{languageCode}.traineddata` のバージョン管理 {#versioning-languagecodetraineddata}

以下の理由から、`{languageCode}.traineddata` をバージョン管理システムに含めることをお勧めします：

1. **一貫性：** すべてのチームメンバーやデプロイ環境がまったく同じバージョンの学習データを使用することが保証され、異なる環境間で一貫したOCR結果が得られます。
1. **再現性：** このファイルをバージョン管理に保存しておくことで、後日または別のマシンでOCR処理を実行する際に、結果を再現しやすくなります。
1. **依存関係の管理：** バージョン管理システムに含めることで依存関係の管理に役立ち、セットアップや環境構成にプロジェクトを正しく実行するために必要なファイルが確実に含まれるようになります。

## テストを実行せずに、画面上でどのテキストが検出されるかを簡単に確認する方法はありますか？ {#is-there-an-easy-way-to-see-which-text-is-found-on-my-screen-without-running-a-test}

はい、そのためにCLIウィザードを使用できます。ドキュメントは[こちら](./cli-wizard)にあります。