---
id: gettingstarted
title: Начало работы
description: Создайте проект WebdriverIO с помощью npm init wdio@latest, запустите свой первый тест и найдите следующее руководство для вашей платформы.
---

Настройте WebdriverIO в существующем или новом проекте одной командой, а затем запустите свой первый тест. Мастер настройки спросит, что вы хотите тестировать (веб, мобильные, десктопные приложения или расширения VS Code), какой фреймворк и какие репортеры использовать, и установит всё за вас.

:::info
Это документация для WebdriverIO __v10__. Всё ещё используете v9? Воспользуйтесь [документацией v9](https://v9.webdriver.io) или следуйте [руководству по миграции на v10](/docs/v10-migration).
:::

:::tip Используете ИИ-агента для программирования?
Укажите ему [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) или подключите MCP-сервер документации по адресу `https://webdriver.io/mcp`. См. [WebdriverIO для ИИ-агентов](/docs/ai-agents).
:::

## Инициализация настройки WebdriverIO {#initiate-a-webdriverio-setup}

[WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) добавляет полную настройку WebdriverIO в существующий или новый проект. В корневой директории существующего проекта выполните:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

или, если вы хотите создать новый проект:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

В Yarn 2 и более поздних версиях Plug'n'Play не поддерживается. Перед запуском мастера добавьте `nodeLinker: node-modules` в файл `.yarnrc.yml` проекта:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1 не поддерживается.

:::

```sh
yarn create wdio .
```

или, если вы хотите создать новый проект:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

или, если вы хотите создать новый проект:

```sh
pnpm create wdio@latest ./path/to/new/project
```

В pnpm 11 и более поздних версиях мастер сохраняет `strictDepBuilds: false` в файле `pnpm-workspace.yaml` проекта: тогда pnpm пропускает скрипты сборки установленных пакетов вместо того, чтобы завершаться с ошибкой. WebdriverIO эти скрипты не нужны. Если файл `pnpm-workspace.yaml` есть только в родительской папке, мастер не изменяет никаких файлов и сообщает, куда добавить эту настройку.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

или, если вы хотите создать новый проект:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

Эта единственная команда загружает CLI-инструмент WebdriverIO и запускает мастер настройки, который помогает сконфигурировать ваш набор тестов.

<CreateProjectAnimation />

Мастер задаст ряд вопросов, которые проведут вас через процесс настройки. Вы можете передать параметр `--yes`, чтобы выбрать настройку по умолчанию, которая использует Mocha с Chrome и паттерн [Page Object](https://martinfowler.com/bliki/PageObject.html).

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

В Yarn 2 и более поздних версиях сначала добавьте `nodeLinker: node-modules` в файл `.yarnrc.yml` проекта: Plug'n'Play не поддерживается.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### Ответы на вопросы мастера с помощью флагов {#answer-the-wizard-with-flags}

Для каждого вопроса мастера существует флаг командной строки. Флаг отвечает на свой вопрос, и мастер задаёт только оставшиеся. В сочетании с `--yes` мастер использует значения по умолчанию для остальных вопросов и ничего не спрашивает — именно это нужно ИИ-агенту или CI-задаче:

```sh
# Cucumber на JavaScript с репортерами spec и JUnit
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox и Edge вместо Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# Android-приложение с Appium
npm init wdio@latest . -- --yes --mobile-environment android

# Компонентные тесты React
npm init wdio@latest . -- --yes --runner component --preset react

# Записать конфигурацию, но установить зависимости самостоятельно
npm init wdio@latest . -- --yes --no-npm-install
```

В Yarn, pnpm и bun передавайте флаги без разделителя `--`, например `pnpm create wdio@latest . --yes --framework cucumber`.

Наиболее распространённые флаги:

| Флаг | Значения |
| --- | --- |
| `--runner` | `e2e` (по умолчанию), `component`, `desktop`, `vscode`, `roku` |
| `--framework` | `mocha` (по умолчанию), `jasmine`, `cucumber`, `vitest`, `serenity-mocha`, `serenity-jasmine`, `serenity-cucumber` |
| `--typescript` / `--no-typescript` | TypeScript используется по умолчанию, если в проекте есть `tsconfig.json` |
| `--browsers` | Список через запятую из `chrome` (по умолчанию), `firefox`, `safari`, `edge` |
| `--mobile-environment` | `android`, `ios` |
| `--backend` | `local` (по умолчанию), `saucelabs`, `browserstack`, `experitest`, `grid`, `other` |
| `--preset` | `lit`, `vue`, `svelte`, `solid`, `stencil`, `react`, `preact`, `other`, вместе с `--runner component` |
| `--desktop-framework` | `electron`, `tauri`, `dioxus`, `macos`, вместе с `--runner desktop` |
| `--reporters`, `--services`, `--plugins` | Короткие имена через запятую, например `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | Записать раздел `AGENTS.md` и навык `wdio-session` (включено по умолчанию) |
| `--npm-install` / `--no-npm-install` | Установить зависимости (включено по умолчанию) |

`npm init wdio@latest -- --help` выводит список всех флагов, допустимых для них значений и вопросов, на которые они отвечают. Булевы флаги принимают префикс `--no-`. Те же флаги работают с `npx wdio config`.

Мастер проверяет каждый флаг на соответствие вашей настройке. Неизвестное значение, флаг для вопроса, который мастер не задал бы, или значение, которое он не предложил бы для вашей настройки, останавливают его с кодом выхода 2 до записи каких-либо файлов:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## Ручная установка CLI {#install-cli-manually}

Вы также можете добавить пакет CLI в свой проект вручную:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # выводит, например, `8.13.10`

# запустить мастер настройки
npx wdio config
```

pnpm 11 останавливает установку с ошибкой `ERR_PNPM_IGNORED_BUILDS` из-за установочных скриптов `edgedriver` и `geckodriver`. Эти скрипты лишь заранее загружают драйверы, а WebdriverIO загружает недостающий драйвер при запуске сессии. Чтобы пропустить их, добавьте их в `allowBuilds` в вашем `pnpm-workspace.yaml`. Чтобы сохранить предварительную загрузку, установите значение записи в `true`:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## Запуск тестов {#run-test}

Вы можете запустить свой набор тестов с помощью команды `run`, указав только что созданный конфигурационный файл WebdriverIO:

```sh
npx wdio run ./wdio.conf.js
```

Если вы хотите запустить определённые тестовые файлы, добавьте параметр `--spec`:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

или определите наборы (suites) в конфигурационном файле и запустите только тестовые файлы, определённые в наборе:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## Запуск в скрипте {#run-in-a-script}

Если вы хотите использовать WebdriverIO как движок автоматизации в [автономном режиме](/docs/setuptypes#standalone-mode) внутри скрипта Node.JS, вы также можете установить WebdriverIO напрямую и использовать его как пакет, например, чтобы сделать скриншот веб-сайта:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__Примечание:__ все команды WebdriverIO асинхронны и должны корректно обрабатываться с помощью [`async/await`](https://javascript.info/async-await).

## Запись тестов {#record-tests}

WebdriverIO предоставляет инструменты, которые помогут вам начать работу, записывая ваши действия на экране и автоматически генерируя тестовые скрипты WebdriverIO. Подробнее см. [Запись тестов с помощью Chrome DevTools Recorder](/docs/record).

## Системные требования {#system-requirements}

Вам потребуется установленный [Node.js](http://nodejs.org).

- Установите как минимум v22.23.4, v24.22.1 или v26.12.1 (или более поздний выпуск этих линеек). Это первые выпуски с [обновлённым хранилищем CA](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) в связи с компрометацией промежуточного CA eMudhra
- Официально поддерживаются только выпуски, которые являются или станут LTS-выпусками

Если Node в данный момент не установлен в вашей системе, рекомендуем использовать такие инструменты, как [NVM](https://github.com/creationix/nvm) или [Volta](https://volta.sh/), для управления несколькими активными версиями Node.js. NVM — популярный выбор, но Volta также является хорошей альтернативой.

## Смотрите вводное видео {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

Больше видео на [официальном YouTube-канале](https://youtube.com/@webdriverio).

## Следующие шаги {#next-steps}

- Выберите свою платформу: [веб-браузеры](/docs/platforms/web), [мобильные приложения](/docs/platforms/mobile), [десктопные приложения](/docs/platforms/desktop) или [расширения и редакторы](/docs/platforms/apps-and-extensions)
- Узнайте, как [выбирать элементы](/docs/selectors) и писать [утверждения](/docs/assertion)
- Настройте тестовый раннер в [`wdio.conf.ts`](/docs/configurationfile)
- Получите помощь в [Discord](https://discord.webdriver.io)