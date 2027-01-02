---
id: githubactions
title: Github Actions
description: "Запускайте тесты WebdriverIO в GitHub Actions, добавив файл рабочего процесса в свой репозиторий."
---

Если ваш репозиторий размещён на Github, вы можете использовать [Github Actions](https://docs.github.com/en/actions) для запуска тестов на инфраструктуре Github:

1. при каждой отправке изменений
2. при создании каждого pull request
3. по расписанию
4. при ручном запуске

В корне репозитория создайте каталог `.github/workflows`. Добавьте Yaml-файл, например `.github/workflows/ci.yaml`. В нём вы настроите, как запускать тесты.

Эталонную реализацию смотрите в [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml), а также [примеры запусков тестов](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Подробнее о создании файлов рабочих процессов читайте в [документации Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox на раннерах Windows {#firefox-on-windows-runners}

По умолчанию Geckodriver создаёт каждый временный профиль Firefox в `%TEMP%`, на системном диске `C:`. На Windows-раннере, размещённом на GitHub, несколько одновременно запускаемых сессий Firefox переполняют очередь диска `C:`. В результате работающие сессии Firefox перестают отвечать на 5–20 секунд, и тесты завершаются по тайм-ауту.

Когда WebdriverIO запускает Geckodriver в Windows в GitHub Actions (задана переменная `RUNNER_TEMP`), он создаёт профили Firefox в `RUNNER_TEMP`, который на раннерах, размещённых на GitHub, находится на диске `D:`. Geckodriver по-прежнему удаляет каждый профиль по завершении сессии. Заданный вами `profileRoot` всегда имеет приоритет. Чтобы хранить профили в `%TEMP%`:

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

Измерено на `windows-latest` (Windows Server 2025, 2 ядра, 4 логических процессора) при одновременной работе до 4 сессий Chrome и Firefox, по 10 заданий на каждый вариант:

| Расположение профилей | Зависания Firefox на 5 с и более | Запуск сессии (`POST /session`), медиана / максимум |
|---|---|---|
| `%TEMP%` на `C:` | 14, в 7 из 10 заданий | 7,3 с / 36,0 с |
| `RUNNER_TEMP` на `D:` | 0 | 2,3 с / 13,0 с |

Другие CI-системы не задают `RUNNER_TEMP`, поэтому профили остаются в `%TEMP%`. Если вы наблюдаете там такие же зависания, укажите в `profileRoot` папку на диске, который не является системным:

| CI-система | По умолчанию в WebdriverIO | Временная папка CI |
|---|---|---|
| GitHub Actions, размещённые на GitHub | профили в `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | профили в `RUNNER_TEMP` (проверьте, что он не на системном диске) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (не измерялось) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Другие CI-системы | `%TEMP%` | — |