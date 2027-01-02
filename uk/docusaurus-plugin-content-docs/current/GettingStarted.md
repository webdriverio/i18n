---
id: gettingstarted
title: Початок роботи
description: Створіть проєкт WebdriverIO за допомогою npm init wdio@latest, запустіть свій перший тест і знайдіть наступний посібник для вашої платформи.
---

Налаштуйте WebdriverIO в наявному або новому проєкті однією командою, а потім запустіть свій перший тест. Майстер конфігурації запитує, що саме ви хочете тестувати (веб, мобільні застосунки, десктопні застосунки чи розширення VS Code), який фреймворк і які репортери використовувати, і встановлює все за вас.

:::info
Це документація для WebdriverIO __v10__. Досі використовуєте v9? Скористайтеся [документацією v9](https://v9.webdriver.io) або дотримуйтесь [посібника з міграції на v10](/docs/v10-migration).
:::

:::tip Використовуєте агента для програмування?
Вкажіть йому [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) або підключіть MCP-сервер документації за адресою `https://webdriver.io/mcp`. Дивіться [WebdriverIO для агентів програмування](/docs/ai-agents).
:::

## Ініціалізація налаштування WebdriverIO {#initiate-a-webdriverio-setup}

[WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) додає повне налаштування WebdriverIO до наявного або нового проєкту. У кореневому каталозі наявного проєкту виконайте:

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

або, якщо ви хочете створити новий проєкт:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

У Yarn 2 або новіших версіях Plug'n'Play не підтримується. Перед запуском майстра додайте `nodeLinker: node-modules` до файлу `.yarnrc.yml` проєкту:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1 не підтримується.

:::

```sh
yarn create wdio .
```

або, якщо ви хочете створити новий проєкт:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

або, якщо ви хочете створити новий проєкт:

```sh
pnpm create wdio@latest ./path/to/new/project
```

У pnpm 11 або новіших версіях майстер зберігає `strictDepBuilds: false` у файлі `pnpm-workspace.yaml` проєкту: тоді pnpm пропускає скрипти збирання встановлених пакетів замість того, щоб завершуватися з помилкою через них. WebdriverIO не потребує цих скриптів. Якщо файл `pnpm-workspace.yaml` є лише в батьківській теці, майстер не змінює жодного файлу і повідомляє, куди додати це налаштування.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

або, якщо ви хочете створити новий проєкт:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

Ця єдина команда завантажує CLI-інструмент WebdriverIO і запускає майстер конфігурації, який допомагає налаштувати ваш набір тестів.

<CreateProjectAnimation />

Майстер поставить низку запитань, які проведуть вас через налаштування. Ви можете передати параметр `--yes`, щоб вибрати налаштування за замовчуванням, яке використовуватиме Mocha з Chrome і шаблон [Page Object](https://martinfowler.com/bliki/PageObject.html).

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

У Yarn 2 або новіших версіях спочатку додайте `nodeLinker: node-modules` до файлу `.yarnrc.yml` проєкту: Plug'n'Play не підтримується.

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

### Відповіді на запитання майстра за допомогою прапорців {#answer-the-wizard-with-flags}

Кожне запитання майстра має відповідний прапорець командного рядка. Прапорець відповідає на своє запитання, і майстер ставить лише решту. Разом із `--yes` майстер використовує значення за замовчуванням для решти і ніколи нічого не запитує — саме це потрібно агенту програмування або CI-завданню:

```sh
# Cucumber у JavaScript, з репортерами spec і JUnit
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox і Edge замість Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# Android-застосунок з Appium
npm init wdio@latest . -- --yes --mobile-environment android

# Тести компонентів React
npm init wdio@latest . -- --yes --runner component --preset react

# Записати конфігурацію, але встановити залежності самостійно
npm init wdio@latest . -- --yes --no-npm-install
```

У Yarn, pnpm і bun передавайте прапорці без роздільника `--`, наприклад `pnpm create wdio@latest . --yes --framework cucumber`.

Найпоширеніші прапорці:

| Прапорець | Значення |
| --- | --- |
| `--runner` | `e2e` (за замовчуванням), `component`, `desktop`, `vscode`, `roku` |
| `--framework` | `mocha` (за замовчуванням), `jasmine`, `cucumber`, `vitest`, `serenity-mocha`, `serenity-jasmine`, `serenity-cucumber` |
| `--typescript` / `--no-typescript` | TypeScript використовується за замовчуванням, якщо проєкт має `tsconfig.json` |
| `--browsers` | Список через кому з `chrome` (за замовчуванням), `firefox`, `safari`, `edge` |
| `--mobile-environment` | `android`, `ios` |
| `--backend` | `local` (за замовчуванням), `saucelabs`, `browserstack`, `experitest`, `grid`, `other` |
| `--preset` | `lit`, `vue`, `svelte`, `solid`, `stencil`, `react`, `preact`, `other`, разом із `--runner component` |
| `--desktop-framework` | `electron`, `tauri`, `dioxus`, `macos`, разом із `--runner desktop` |
| `--reporters`, `--services`, `--plugins` | Короткі назви через кому, наприклад `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | Записати розділ `AGENTS.md` і навичку `wdio-session` (увімкнено за замовчуванням) |
| `--npm-install` / `--no-npm-install` | Встановити залежності (увімкнено за замовчуванням) |

`npm init wdio@latest -- --help` виводить усі прапорці, значення, які вони приймають, і запитання, на які вони відповідають. Логічні прапорці приймають префікс `--no-`. Ті самі прапорці працюють із `npx wdio config`.

Майстер перевіряє кожен прапорець щодо вашого налаштування. Невідоме значення, прапорець для запитання, яке майстер не поставив би, або значення, яке він не запропонував би для вашого налаштування, зупиняє його з кодом виходу 2 ще до запису будь-якого файлу:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## Встановлення CLI вручну {#install-cli-manually}

Ви також можете додати пакет CLI до свого проєкту вручну за допомогою:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # виводить, наприклад, `8.13.10`

# запустити майстер конфігурації
npx wdio config
```

pnpm 11 зупиняє встановлення з помилкою `ERR_PNPM_IGNORED_BUILDS` для скриптів встановлення `edgedriver` і `geckodriver`. Ці скрипти лише попередньо завантажують драйвери, а WebdriverIO завантажує відсутній драйвер під час запуску сесії. Щоб пропустити їх, додайте їх до `allowBuilds` у вашому `pnpm-workspace.yaml`. Натомість встановіть для запису значення `true`, щоб зберегти попереднє завантаження:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## Запуск тесту {#run-test}

Ви можете запустити свій набір тестів за допомогою команди `run`, вказавши щойно створену конфігурацію WebdriverIO:

```sh
npx wdio run ./wdio.conf.js
```

Якщо ви хочете запустити окремі тестові файли, можете додати параметр `--spec`:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

або визначте набори (suites) у файлі конфігурації та запускайте лише тестові файли, визначені в наборі:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## Запуск у скрипті {#run-in-a-script}

Якщо ви хочете використовувати WebdriverIO як рушій автоматизації в [автономному режимі](/docs/setuptypes#standalone-mode) у скрипті Node.JS, ви також можете безпосередньо встановити WebdriverIO і використовувати його як пакет, наприклад, щоб створити знімок екрана вебсайту:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__Примітка:__ усі команди WebdriverIO є асинхронними, і їх потрібно належним чином обробляти за допомогою [`async/await`](https://javascript.info/async-await).

## Запис тестів {#record-tests}

WebdriverIO надає інструменти, які допоможуть вам розпочати: вони записують ваші тестові дії на екрані та автоматично генерують тестові скрипти WebdriverIO. Докладніше дивіться в розділі [Запис тестів за допомогою Chrome DevTools Recorder](/docs/record).

## Системні вимоги {#system-requirements}

Вам потрібно встановити [Node.js](http://nodejs.org).

- Встановіть щонайменше v22.23.4, v24.22.1 або v26.12.1 (або новіший реліз цих гілок). Це перші релізи з [оновленим сховищем CA](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) після компрометації проміжного CA eMudhra
- Офіційно підтримуються лише релізи, які є або стануть LTS-релізами

Якщо Node наразі не встановлено у вашій системі, радимо скористатися інструментом на кшталт [NVM](https://github.com/creationix/nvm) або [Volta](https://volta.sh/) для керування кількома активними версіями Node.js. NVM — популярний вибір, а Volta також є гарною альтернативою.

## Перегляньте вступне відео {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

Більше відео на [офіційному каналі YouTube](https://youtube.com/@webdriverio).

## Наступні кроки {#next-steps}

- Виберіть свою платформу: [Веббраузери](/docs/platforms/web), [Мобільні застосунки](/docs/platforms/mobile), [Десктопні застосунки](/docs/platforms/desktop) або [Розширення та редактори](/docs/platforms/apps-and-extensions)
- Дізнайтеся, як [вибирати елементи](/docs/selectors) і писати [перевірки (assertions)](/docs/assertion)
- Налаштуйте тестовий раннер у [`wdio.conf.ts`](/docs/configurationfile)
- Отримайте допомогу в [Discord](https://discord.webdriver.io)