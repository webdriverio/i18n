---
id: githubactions
title: Github Actions
description: "Запускайте тести WebdriverIO на GitHub Actions, додавши файл робочого процесу до свого репозиторію."
---

Якщо ваш репозиторій розміщено на Github, ви можете використовувати [Github Actions](https://docs.github.com/en/actions) для запуску тестів на інфраструктурі Github:

1. щоразу, коли ви надсилаєте зміни (push)
2. при кожному створенні pull request
3. за розкладом
4. за ручним запуском

У корені вашого репозиторію створіть директорію `.github/workflows`. Додайте Yaml-файл, наприклад `.github/workflows/ci.yaml`. У ньому ви налаштуєте, як запускати ваші тести.

Дивіться [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) як приклад реалізації, а також [приклади запусків тестів](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Більше інформації про створення файлів робочих процесів можна знайти в [документації Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox на Windows-раннерах {#firefox-on-windows-runners}

За замовчуванням Geckodriver створює кожен тимчасовий профіль Firefox у `%TEMP%`, на системному диску `C:`. На Windows-раннері, розміщеному GitHub, кілька сесій Firefox, що запускаються одночасно, переповнюють чергу диска `C:`. Після цього запущені сесії Firefox перестають відповідати на 5–20 секунд, і тести завершуються за тайм-аутом.

Коли WebdriverIO запускає Geckodriver на Windows у GitHub Actions (встановлено `RUNNER_TEMP`), він створює профілі Firefox у `RUNNER_TEMP`, що на раннерах, розміщених GitHub, знаходиться на диску `D:`. Geckodriver, як і раніше, видаляє кожен профіль після завершення сесії. Заданий вами `profileRoot` завжди має пріоритет. Щоб зберігати профілі в `%TEMP%`:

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

Виміряно на `windows-latest` (Windows Server 2025, 2 ядра, 4 логічні процесори), до 4 одночасних сесій Chrome і Firefox, по 10 завдань (jobs) для кожного варіанту:

| Розташування профілів | Зависання Firefox на 5 с або більше | Запуск сесії (`POST /session`), медіана / максимум |
|---|---|---|
| `%TEMP%` на `C:` | 14, у 7 з 10 завдань | 7,3 с / 36,0 с |
| `RUNNER_TEMP` на `D:` | 0 | 2,3 с / 13,0 с |

Інші CI-системи не встановлюють `RUNNER_TEMP`, тому профілі залишаються в `%TEMP%`. Якщо ви бачите там такі самі зависання, встановіть `profileRoot` на папку на диску, який не є системним:

| CI-система | За замовчуванням у WebdriverIO | Тимчасова папка CI |
|---|---|---|
| GitHub Actions, розміщені GitHub | профілі в `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | профілі в `RUNNER_TEMP` (перевірте, що він не на системному диску) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (не вимірювалося) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Інші CI-системи | `%TEMP%` | — |