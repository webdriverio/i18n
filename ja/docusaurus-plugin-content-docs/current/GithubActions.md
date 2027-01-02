---
id: githubactions
title: Github Actions
description: "リポジトリにワークフローファイルを追加して、GitHub Actions 上で WebdriverIO テストを実行します。"
---

リポジトリが Github でホストされている場合、[Github Actions](https://docs.github.com/en/actions) を使用して Github のインフラストラクチャ上でテストを実行できます。

1. 変更をプッシュするたび
2. プルリクエストが作成されるたび
3. スケジュールされた時間に
4. 手動トリガーで

リポジトリのルートに `.github/workflows` ディレクトリを作成します。Yaml ファイル（例：`.github/workflows/ci.yaml`）を追加します。そこでテストの実行方法を設定します。

リファレンス実装については [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) を、また[サンプルのテスト実行](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI)を参照してください。

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

ワークフローファイルの作成に関する詳細は、[Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) を参照してください。

## Windows ランナー上の Firefox {#firefox-on-windows-runners}

デフォルトでは、Geckodriver は各一時 Firefox プロファイルを `C:` システムディスク上の `%TEMP%` に作成します。GitHub ホストの Windows ランナーでは、同時に起動した複数の Firefox セッションが `C:` のディスクキューを埋めてしまいます。その結果、実行中の Firefox セッションが 5～20 秒間応答しなくなり、テストがタイムアウトします。

WebdriverIO が GitHub Actions 上の Windows で Geckodriver を起動する場合（`RUNNER_TEMP` が設定されている場合）、Firefox プロファイルは `RUNNER_TEMP` に作成されます。これは GitHub ホストのランナーでは `D:` 上にあります。Geckodriver はセッション終了時に引き続き各プロファイルを削除します。ユーザーが設定した `profileRoot` が常に優先されます。プロファイルを `%TEMP%` に保持するには：

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

`windows-latest`（Windows Server 2025、2 コア、4 論理プロセッサ）で、最大 4 つの Chrome および Firefox セッションを同時に実行し、それぞれ 10 ジョブで測定した結果：

| プロファイルの場所 | 5 秒以上の Firefox の停止 | セッション開始（`POST /session`）、中央値 / 最大値 |
|---|---|---|
| `C:` 上の `%TEMP%` | 14 回、10 ジョブ中 7 ジョブで発生 | 7.3 秒 / 36.0 秒 |
| `D:` 上の `RUNNER_TEMP` | 0 | 2.3 秒 / 13.0 秒 |

他の CI システムでは `RUNNER_TEMP` が設定されないため、プロファイルは `%TEMP%` に残ります。そこで同様の停止が発生する場合は、`profileRoot` をシステムディスク以外のディスク上のフォルダに設定してください：

| CI システム | WebdriverIO のデフォルト | CI の一時フォルダ |
|---|---|---|
| GitHub Actions、GitHub ホスト | `RUNNER_TEMP`（`D:`）にプロファイルを作成 | `RUNNER_TEMP` |
| GitHub Actions、セルフホスト | `RUNNER_TEMP` にプロファイルを作成（システムディスク上にないことを確認してください） | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%`（未測定） | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| その他の CI システム | `%TEMP%` | — |