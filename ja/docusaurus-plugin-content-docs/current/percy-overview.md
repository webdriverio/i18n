---
id: percy-overview
title: Percyを活用する - 概要
description: "PercyおよびApp Percyを使用したウェブサイトとネイティブモバイルアプリのビジュアルテストの概要と、Percyがスナップショットを比較する仕組みについて説明します。"
---

## はじめに {#introduction}

[Percy](https://percy.io/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)は、オールインワンのビジュアルテストおよびレビュープラットフォームです。スクリーンショットをキャプチャしてベースラインと比較し、視覚的な変更をハイライト表示します。ビジュアルカバレッジが向上することで、チームはコミットのたびに自信を持ってコードの変更をデプロイできます。

WebdriverIOは、PercyとApp Percyを使用したクロスブラウザのビジュアルテストをネイティブでサポートしています。Percyは、ウェブサイトおよびネイティブモバイルアプリケーションのビジュアルテストに使用できます。
ビジュアルテストにPercyを利用するメリットは以下の通りです：

- 一貫性：開発プロセスの早い段階で視覚的な不一致を特定することで、一貫したユーザー体験を促進します。
- 効率性：視覚的なリグレッションを手動で見つけるために必要な時間と労力を削減し、効率を向上させます。
- 統合：PercyはGitHub、GitLab、Bitbucketなどの一般的なツールやサービスと統合できます。
- コラボレーション：変更を視覚的に表示することで、開発者、デザイナー、QAチーム間のコラボレーションを向上させます。
- リグレッションの防止：意図しない視覚的なリグレッションの発生を防ぎます。

## Percyの仕組み {#how-does-percy-work}

Percyは、新しいスナップショットを関連するベースラインと比較して、視覚的な変更を検出します。Percyはブランチ間でのベースライン選択を管理するため、テストは常に適切な状態に保たれます。視覚的な変更が検出された場合、Percyは結果として生じた差分をハイライト表示し、グループ化してレビューできるようにします。

## 次のステップ {#next-steps}

- [ウェブアプリケーションでPercyを使用する](https://webdriver.io/docs/visual-testing/integrate-with-percy)
- [モバイルアプリケーションでApp Percyを使用する](https://webdriver.io/docs/visual-testing/integrate-with-app-percy)