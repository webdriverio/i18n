---
id: session-commands
title: Команды wdio session
description: Все действия и флаги wdio session, от open до doctor и skill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

Все действия `wdio session`. Глобальные флаги действуют для каждого из них. Тот же текст выводит `npx wdio session <action> --help`. Остальные страницы раздела [WebdriverIO Session](/docs/session) описывают [цели](/docs/session/targets), [снимки](/docs/session/snapshots), [`exec`](/docs/session/exec), [экспорт](/docs/session/export) и [отладку](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## Глобальные флаги {#global-flags}

| Флаг | Описание |
| --- | --- |
| `-s, --session` | Имя сессии (переменная окружения WDIO_SESSION, по умолчанию "default") |
| `--json` | Вывести один JSON-объект (переменная окружения WDIO_SESSION_JSON=1) |
| `--timeout` | Тайм-аут запроса в мс (не более 60000, кроме wait) |
| `-q, --quiet` | При успехе не выводить ничего, кроме запрошенных данных |
| `--color` | Используйте --no-color, чтобы отключить цвета |

Коды выхода: 0 — успех, 1 — действие или ваш код завершились ошибкой, 2 — ошибка использования, 3 — отсутствует зависимость или учётные данные, 4 — сессии с таким именем нет.

## `open` {#open}

Запускает сессию: браузер, android, ios, macos, windows, electron, tauri, dioxus или файл конфигурации wdio.

Запускает фоновый демон, который поддерживает сессию до вызова `close` или до простоя в течение --idle-timeout (по умолчанию 30m). Браузеры работают в headless-режиме, если не передан --headed. Выводит имя сессии, цель, каталог артефактов, куда сохраняются снимки, скриншоты и экспорты, а для браузера, открытого по URL, — интерактивный снимок этой страницы.

Одна сессия на одно имя. Открытие имени, которое уже запущено, завершается ошибкой; используйте эту сессию, закройте её или передайте --replace. Передавайте `-s <name>`, только если вам нужны две сессии одновременно.

```sh
npx wdio session open <target> [url]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | нет | URL для открытия (браузеры), путь к приложению или каталог проекта (десктопные приложения) или capability (конфигурация) |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--replace` | Сначала закрыть запущенную сессию с тем же именем |
| `--launch-timeout <n>` | Сколько миллисекунд ждать готовности сессии |
| `--idle-timeout <value>` | Завершить работу после такого времени без запросов (например, 30m; 0 отключает) |
| `--capabilities <value>` | Дополнительные capabilities в виде JSON или путь к JSON-файлу |
| `--hostname <value>` | Хост удалённого WebDriver |
| `--port <n>` | Порт удалённого WebDriver |
| `--path <value>` | Путь удалённого WebDriver |
| `--protocol <value>` | Протокол удалённого WebDriver |
| `--log-level <value>` | Уровень логирования WebdriverIO, записываемый в daemon.log |
| `--bidi` | Запросить WebDriver BiDi (используйте --no-bidi, чтобы отключить) |
| `--headed` | Показывать окно браузера |
| `--headless` | Работать без окна (по умолчанию для браузеров; переопределяет --headed) |
| `--snapshot` | Вывести интерактивный снимок открытой страницы (используйте --no-snapshot, чтобы пропустить) |
| `--selector-provider <value>` | Модуль, экспортирующий провайдер селекторов для снимков (можно повторять) |
| `--viewport <value>` | Начальный viewport, например 1280x720 |
| `--browser-version <value>` | Версия браузера |
| `--binary <value>` | Исполняемый файл браузера |
| `--arg <value>` | Дополнительный аргумент браузера. Значению, начинающемуся с `-`, нужен `=`, например `--arg=--disable-gpu` (можно повторять) |
| `--profile <value>` | Каталог постоянного профиля |
| `--attach <value>` | Подключиться к запущенному Chrome/Edge (порт отладки или URL) |
| `--app <value>` | Файл приложения или URL приложения в облаке |
| `--package <value>` | Пакет Android-приложения |
| `--activity <value>` | Activity Android-приложения |
| `--bundle-id <value>` | Bundle id для iOS/macOS |
| `--browser <value>` | Мобильный веб-браузер (chrome, safari) |
| `--device <value>` | Имя устройства |
| `--platform-version <value>` | Версия платформы |
| `--udid <value>` | UDID устройства |
| `--reset` | Используйте --no-reset, чтобы сохранить состояние приложения (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | Начальная ориентация |
| `--appium-url <value>` | Использовать запущенный сервер Appium |
| `--app-arg <value>` | Аргумент, передаваемый десктопному приложению. Значению, начинающемуся с `-`, нужен `=`, например `--app-arg=--no-sandbox` (можно повторять) |
| `--chromedriver <value>` | Electron: исполняемый файл Chromedriver |
| `--electron-version <value>` | Electron: переопределить определение версии |
| `--root-dir <value>` | Electron: корень проекта, где @wdio/electron-service читает package.json и конфигурацию Forge или electron-builder (по умолчанию: рабочий каталог) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | Облачный провайдер |
| `--os <value>` | Облако: десктопная ОС |
| `--os-version <value>` | Облако: версия десктопной ОС |
| `--region <value>` | Облако: регион Sauce Labs |
| `--tunnel <value>` | Облако: запустить туннель провайдера (или "external") |
| `--tunnel-name <value>` | Облако: идентификатор туннеля |
| `--project <value>` | Облако: метка проекта |
| `--build <value>` | Облако: метка сборки |
| `--name <value>` | Облако: метка имени сессии |

**Примеры**

```sh
# Открыть headless Chrome на локальном приложении
npx wdio session open chrome http://localhost:3000

# Открыть Firefox с видимым окном
npx wdio session open firefox http://localhost:3000 --headed

# Открыть Android-приложение через Appium
npx wdio session open android --app ./app.apk

# Открыть установленное iOS-приложение
npx wdio session open ios --bundle-id com.example.shop

# Открыть Electron-приложение
npx wdio session open electron ./main.js

# Открыть приложение Forge или electron-builder, собранное из этого проекта
npx wdio session open electron .

# Открыть первую capability из конфигурации
npx wdio session open ./wdio.conf.ts 0

# Открыть Chrome в облачном гриде
npx wdio session open chrome https://example.com --provider browserstack
```

См. также: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

Завершает сессию и останавливает её демон.

Для сессии, открытой через `wdio run --debug=agent`, это приводит к падению приостановленного теста; используйте `resume`, чтобы он продолжил выполнение.

```sh
npx wdio session close
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--all` | Закрыть все сессии |
| `--clean` | Также удалить каталог артефактов |

**Примеры**

```sh
# Закрыть сессию по умолчанию
npx wdio session close

# Закрыть все сессии и удалить их артефакты
npx wdio session close --all --clean
```

См. также: [`open`](#open), [`list`](#list).

## `list` {#list}

Выводит список запущенных сессий.

Выводит по одной строке на сессию: имя, цель, URL и возраст. Удаляет состояние, оставшееся от аварийно завершившихся сессий.

```sh
npx wdio session list
```

**Примеры**

```sh
# Показать все запущенные сессии
npx wdio session list
```

См. также: [`info`](#info), [`status`](#status).

## `info` {#info}

Показывает сведения о сессии.

Выводит цель, браузер и его версию, поддержку BiDi, каталог артефактов, а также текущие URL, заголовок, размер окна и фрейм (веб) или контекст и activity (мобильные).

```sh
npx wdio session info
```

**Примеры**

```sh
# Показать, где находится сессия и что в ней запущено
npx wdio session info
```

См. также: [`list`](#list), [`get`](#get).

## `restart` {#restart}

Закрывает и заново открывает сессию с той же целью и флагами.

Сохраняет записанную историю, поэтому `export` по-прежнему включает шаги, сделанные до перезапуска.

```sh
npx wdio session restart
```

**Примеры**

```sh
# Начать заново со свежим браузером
npx wdio session restart
```

См. также: [`open`](#open), [`close`](#close).

## `status` {#status}

Завершается с кодом 0, если сессия запущена, и с кодом 4, если нет.

```sh
npx wdio session status
```

**Примеры**

```sh
# Открыть сессию, только если ни одна не запущена
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

См. также: [`list`](#list), [`open`](#open).

## `exec` {#exec}

Выполняет код WebdriverIO из stdin, -e или файла.

Выполняется как асинхронная функция, в области видимости которой доступны `browser`, `$`, `$$`, `expect` и `ref('e3')`. Переменные верхнего уровня сохраняются между вызовами. `wdio session` без действия выполняет `exec`, если код передан через stdin.

Всегда используйте `await` для команд. `$` возвращает ровно один элемент и выбрасывает StrictSelectorError, если совпадений больше одного. Предпочитайте одиночное действие (click, fill, …), если его достаточно; используйте `exec` для циклов, условий и проверок.

С аргументами `args` — это массив JSON-значений; в записанном коде значения подставлены напрямую.

```sh
npx wdio session exec [file]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `file` | нет | Файл скрипта (.js, .ts, .mjs) |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `-e, --eval <value>` | Код для выполнения |
| `--history` | Записать код в историю (используйте --no-history, чтобы пропустить) |
| `--args <value>` | JSON-массив, доступный коду как args, например --args '["a@b.c", 3]' |

**Примеры**

```sh
# Выполнить однострочник
npx wdio session exec -e "await browser.getTitle()"

# Проверка на странице (одинарные кавычки защищают $ от оболочки)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# Передать несколько шагов через stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# Передать значения в args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# Выполнить файл скрипта
npx wdio session exec ./scripts/login.ts
```

См. также: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

Выводит список хелперов проекта из .wdio/helpers.

Каждый файл в .wdio/helpers экспортирует по умолчанию функцию, которая получает browser и регистрирует пользовательские команды через addCommand. Хелперы загружаются при открытии сессии и становятся пользовательскими командами в экспортированном тесте.

```sh
npx wdio session helpers
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--reload` | Повторно импортировать хелперы |

**Примеры**

```sh
# Вывести хелперы и добавляемые ими команды
npx wdio session helpers

# Подхватить изменения в хелпере
npx wdio session helpers --reload
```

См. также: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

Снимок дерева доступности с ref. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Выводит дерево доступности, по одному узлу на строку, например `button "Add to cart" [ref=e3]`. Передавайте ref в click, fill, get и другие действия. Ref остаются действительными, пока существует элемент; действие над удалённым элементом завершается ошибкой REF_STALE.

Каждый снимок записывается в каталог артефактов. Вывод длиннее --max-chars печатается частями: сначала первая часть, затем `--offset <line>` для следующей. `find` ищет по всему снимку.

Текстовый формат и структура --json экспериментальны и могут измениться в минорном релизе. Синтаксис ref и действия, принимающие ref, остаются стабильными.

`--diff` выводит unified diff относительно предыдущего снимка (той же базы, которую использует `diff`) вместо всего дерева. Для этого нужны те же --scope, -i, --all и --urls, что и у того снимка, иначе выводится всё дерево. --offset больше 1 и веб-вариант --viewport считаются ошибками использования. Diff длиннее --max-chars обрезается по границе строки с указанием файла снимка. Без предыдущего снимка выводится всё дерево. В файл в любом случае записывается полный снимок.

```sh
npx wdio session snapshot
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--depth <n>` | Максимальная глубина |
| `--scope <value>` | Снимок только ниже этого ref или селектора |
| `-i, --interactive` | Только интерактивные элементы |
| `--all` | Включать скрытые элементы |
| `--boxes` | Добавлять ограничивающие рамки |
| `--viewport` | Только то, что находится во viewport (веб: не обновляет базу для diff) |
| `--selectors` | Завершать каждую строку с ref её лучшим селектором |
| `--diff` | Выводить только изменения с предыдущего снимка в виде unified diff |
| `--compact` | Отбрасывать безымянные узлы без содержимого |
| `-u, --urls` | Включать href ссылок |
| `--file-only` | Только записать файл |
| `--max-chars <n>` | Выводить не более стольких символов за раз (по умолчанию 8000) |
| `--offset <n>` | Выводить начиная с этой строки — для следующей части длинного снимка |

**Примеры**

```sh
# Только интерактивные элементы — обычный первый взгляд
npx wdio session snapshot -i

# Вся страница с адресами ссылок
npx wdio session snapshot --compact --urls

# Только часть страницы
npx wdio session snapshot --scope "#checkout" --depth 4

# Что сейчас на экране
npx wdio session snapshot --viewport -i

# Каждый ref с селектором для теста
npx wdio session snapshot --selectors -i

# Выполнить действие, затем посмотреть снова
npx wdio session click e3 && npx wdio session snapshot -i

# Выполнить действие, затем увидеть только изменения
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

См. также: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

Читает текст страницы в виде Markdown. Применимо к вебу.

Заголовки, абзацы, элементы списков, строки таблиц и ссылки с их URL — из основного содержимого, если страница его размечает (main, article), иначе со всей страницы; навигация, подвалы и скрытый текст не включаются. Обрезается по --max-chars (по умолчанию 6000); в месте обрезки указано, с каким --offset читать следующую часть. С --scope раздел прокручивается в область видимости. Используйте, чтобы ответить на вопрос «что написано на странице»; для получения ref для действий используйте snapshot или find.

```sh
npx wdio session read
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--scope <value>` | Читать только ниже этого ref или селектора |
| `--max-chars <n>` | Выводить не более стольких символов (по умолчанию 6000) |
| `--offset <n>` | Начать с этого символа текста — для следующей части длинной страницы |

**Примеры**

```sh
# Прочитать основное содержимое
npx wdio session read

# Прочитать один раздел
npx wdio session read --scope e12
```

См. также: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

Ищет текст в свежем снимке. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Делает новый снимок и выводит каждое совпадение вместе с окружающим узлом (например, весь элемент списка, чтобы значение рядом с совпадением тоже попало в вывод), с номерами строк и ref, и прокручивает первое совпадение в область видимости. Сопоставление игнорирует регистр, затем пробелы ("SO2" находит "SO 2"), затем ищет все слова и похожие на них слова. Текст, который есть только в скрытых частях страницы (закрытые меню, вкладки, «Показать больше»), помечается соответствующим образом. Дешевле, чем читать целый снимок большой страницы. -A/-B/-C вместо этого выводят простой построчный контекст, как grep.

```sh
npx wdio session find <text>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `text` | да | Текст для поиска |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--regex` | Рассматривать текст как регулярное выражение |
| `--scope <value>` | Искать только ниже этого ref или селектора |
| `-C, --context <n>` | Строки контекста до и после вместо окружающего узла |
| `-A, --after-context <n>` | Строки контекста после каждого совпадения |
| `-B, --before-context <n>` | Строки контекста перед каждым совпадением |
| `--offset <n>` | Пропустить столько совпадений — для следующих, когда вывод обрезан |

**Примеры**

```sh
# Найти ref кнопки
npx wdio session find "Add to cart"

# Вывести все ссылки
npx wdio session find "^\s*link" --regex --context 0
```

См. также: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

Сравнивает свежий снимок с предыдущим. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Выводит unified diff изменений с последнего снимка или "No changes". Первый вызов сохраняет базу. Используйте после действия, чтобы увидеть, что оно изменило, не читая заново всю страницу. В вебе базой служит последний снимок, сделанный без `--viewport`.

```sh
npx wdio session diff
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--baseline <value>` | Файл снимка для сравнения |
| `--scope <value>` | Снимок только внутри этого ref или селектора, как `snapshot --scope` |
| `--interactive` | Только интерактивные элементы, как `snapshot -i` |

**Примеры**

```sh
# Посмотреть, что изменил клик
npx wdio session click e7 && npx wdio session diff

# Сравнить с сохранённым снимком
npx wdio session diff --baseline before.yml
```

См. также: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

Сохраняет PNG viewport, элемента или всей страницы. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Выводит путь к файлу и размер изображения. Делайте скриншот, когда вопрос касается вёрстки или внешнего вида; текст и состояние читайте через `snapshot` и `get`.

```sh
npx wdio session screenshot [target]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | нет | Ref или селектор элемента для захвата |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--full` | Вся страница (веб) |
| `--path <value>` | Выходной файл |

**Примеры**

```sh
# Захватить viewport
npx wdio session screenshot

# Захватить один элемент
npx wdio session screenshot e5 --path card.png

# Захватить всю страницу
npx wdio session screenshot --full
```

См. также: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

Сохраняет текущую страницу в PDF. Применимо к вебу.

Вызывает `browser.savePDF`. Сессия BiDi печатает через `browsingContext.print` в режиме headed или headless в Chrome, Edge и Firefox. Сессия Classic использует `printPage`, который старые версии Chrome поддерживают только в headless-режиме.

```sh
npx wdio session pdf [file]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `file` | нет | Выходной файл (должен оканчиваться на .pdf) |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--path <value>` | Выходной файл (должен оканчиваться на .pdf) |

**Примеры**

```sh
# Записать report.pdf в текущий каталог
npx wdio session pdf report.pdf
```

См. также: [`screenshot`](#screenshot).

## `source` {#source}

Сохраняет HTML страницы или XML приложения. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Записывает файл и выводит его путь и размер. Используйте, когда снимок скрывает то, что вам нужно, например атрибуты для селектора.

```sh
npx wdio session source
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--path <value>` | Выходной файл |

**Примеры**

```sh
# Сохранить HTML в текущий каталог
npx wdio session source --path page.html
```

См. также: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

Читает текст, html, значение, атрибут, заголовок, URL, количество или рамку. Применимо к вебу.

Выводит значение, а затем выполненный код WebdriverIO (`→ …`). Передайте -q, чтобы вывести только значение, например для сохранения в переменную оболочки. Прочитайте значение, прежде чем писать для него проверку.

```sh
npx wdio session get <sub> [target] [name]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | нет | Ref или селектор (не используется для title и url) |
| `name` | нет | Имя атрибута (только для attr) |

**Примеры**

```sh
# Текст ref
npx wdio session get text e1

# Текущий URL
npx wdio session get url

# Только значение, для переменной оболочки
url=$(npx wdio session get url -q)

# href ссылки
npx wdio session get attr e3 href

# Сколько элементов совпадает
npx wdio session get count "aria/Remove"
```

См. также: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

Проверяет, является ли элемент видимым, активным или отмеченным. Применимо к вебу.

Выводит true или false, а затем выполненный код WebdriverIO; передайте -q, чтобы вывести только значение. Код выхода в обоих случаях 0.

```sh
npx wdio session is <sub> <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | visible \| enabled \| checked |
| `target` | да | Ref или селектор |

**Примеры**

```sh
# Вывести true или false
npx wdio session is visible e1

# Проверить кнопку по её метке
npx wdio session is enabled "aria/Place order"
```

См. также: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

Выводит логи консоли, ошибок страницы, сети и устройства с момента последнего вызова. Применимо к вебу и нативным мобильным приложениям.

Каждый вызов сдвигает курсор чтения, поэтому следующий вызов показывает только новые записи. Запускайте после действия, чтобы увидеть вызванные им ошибки.

```sh
npx wdio session logs
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--errors` | Только ошибки |
| `--network` | Только сетевые записи |
| `--since <value>` | Только записи новее указанного интервала (например, 30s) |
| `--peek` | Не сдвигать курсор чтения |
| `--source <browser\|driver\|logcat\|syslog\|main>` | Источник логов |

**Примеры**

```sh
# Ошибки, вызванные кликом
npx wdio session click e4 && npx wdio session logs --errors

# Недавние записи, сохранив их для следующего вызова
npx wdio session logs --since 30s --peek
```

См. также: [`requests`](#requests).

## `navigate` {#navigate}

Открывает URL. Применимо к вебу.

Принимает `example.com`, полные URL и пути относительно baseUrl. Сначала выходит из любого фрейма. Выводит новый URL и заголовок.

```sh
npx wdio session navigate <url>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `url` | да | URL (относительные URL используют baseUrl) |

**Примеры**

```sh
# Перейти на страницу и посмотреть на неё
npx wdio session navigate /cart && npx wdio session snapshot -i

# Открыть другой сайт
npx wdio session navigate example.com
```

См. также: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

Переходит назад. Применимо к вебу.

```sh
npx wdio session back
```

**Примеры**

```sh
# Вернуться на одну страницу назад
npx wdio session back
```

См. также: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

Переходит вперёд. Применимо к вебу.

```sh
npx wdio session forward
```

**Примеры**

```sh
# Перейти на одну страницу вперёд
npx wdio session forward
```

См. также: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

Перезагружает страницу. Применимо к вебу.

```sh
npx wdio session reload
```

**Примеры**

```sh
# Перезагрузить и дождаться затишья в сети
npx wdio session reload && npx wdio session wait --load networkidle
```

См. также: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

Ожидает элемент, текст, URL, состояние загрузки, условие или несколько миллисекунд. Применимо к вебу.

Передайте ровно одно из: ref или селектор, --text, --url, --load, --fn или количество миллисекунд. Завершается с кодом выхода 1 по истечении --limit.

Предпочитайте условие паузе — как здесь, так и вместо `sleep` в цепочке. Пауза длиннее 30 секунд отклоняется.

```sh
npx wdio session wait [target]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | нет | Ref, селектор или миллисекунды |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--text <value>` | Ждать, пока страница не будет содержать этот текст |
| `--url <value>` | Ждать, пока URL не совпадёт (подстрока или glob-шаблоны * и **) |
| `--load <value>` | domcontentloaded, load или networkidle |
| `--fn <value>` | Ждать, пока это выражение JavaScript не станет истинным |
| `--state <value>` | С целью: visible (по умолчанию), hidden, enabled или disabled |
| `--limit <n>` | Сколько миллисекунд ждать (по умолчанию 10000) |

**Примеры**

```sh
# Ждать, пока ref не станет видимым
npx wdio session wait e1

# Ждать, пока не исчезнет спиннер
npx wdio session wait "aria/Loading" --state hidden

# Выполнить действие, дождаться результата, посмотреть снова
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# Ждать URL
npx wdio session wait --url "**/dashboard"

# Ждать, пока не останется незавершённых запросов
npx wdio session wait --load networkidle

# Пауза 500 мс
npx wdio session wait 500
```

См. также: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

Кликает по элементу. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Выводит, по чему был сделан клик, и, если клик привёл к переходу, новый URL. Сделайте новый снимок, прежде чем использовать ref на следующей странице. Для скрытого или перекрытого элемента действие сразу завершается ошибкой с указанием, что мешает. `x,y` кликает по точке viewport (в пикселях от левого верхнего угла, как на скриншоте) — для того, у чего нет ref, например canvas или карты.

```sh
npx wdio session click <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12), селектор WebdriverIO или координаты viewport x,y |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--double` | Двойной клик |
| `--right` | Правый клик |
| `--new-tab` | Открыть ссылку в новой вкладке и переключиться на неё |

**Примеры**

```sh
# Кликнуть по ref из последнего снимка
npx wdio session click e3

# Кликнуть по доступному имени
npx wdio session click "aria/Add to cart"

# Кликнуть, подождать, посмотреть снова
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# Открыть ссылку в новой вкладке
npx wdio session click e8 --new-tab

# Кликнуть по точке viewport, например на карте
npx wdio session click 320,480
```

См. также: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

Тапает по элементу (мобильные). Применимо к нативным мобильным приложениям.

```sh
npx wdio session tap <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |

**Примеры**

```sh
# Тапнуть по ref из последнего снимка
npx wdio session tap e2
```

См. также: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

Заменяет значение поля ввода. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Сначала очищает поле. Чтобы ввести текст в элемент с фокусом, используйте `type`; чтобы отправить клавиши вроде Enter, используйте `press`.

```sh
npx wdio session fill <target> <text..>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |
| `text` | да | Текст (слова после цели объединяются через пробелы) |

**Примеры**

```sh
# Заполнить поле
npx wdio session fill e2 ada@example.com

# Заполнить форму и отправить её
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

См. также: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

Вводит текст в элемент или в элемент с фокусом. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

Отправляет текст как нажатия клавиш, ничего не очищая: `type e2 Ada` вводит текст в e2, `type Ada` — в элемент с фокусом. Чтобы заменить значение, используйте `fill`.

```sh
npx wdio session type <text..>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `text` | да | Текст (слова объединяются через пробелы). Начните с ref, например `type e2 Ada`, чтобы вводить в этот элемент, а не в элемент с фокусом |

**Примеры**

```sh
# Ввести текст в поле
npx wdio session type e5 hello

# Ввести текст в элемент с фокусом
npx wdio session focus e5 && npx wdio session type "hello"
```

См. также: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

Нажимает клавиши, например Enter, Control+a. Применимо к вебу и нативным десктопным приложениям.

Комбинируйте клавиши через +. Регистр имён не важен; ctrl, cmd, esc, up, down, left и right принимаются как сокращения.

```sh
npx wdio session press <keys>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `keys` | да | Сочетание клавиш |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--times <n>` | Нажать столько раз (до 100), например чтобы сдвинуть слайдер |

**Примеры**

```sh
# Отправить форму
npx wdio session press Enter

# Сдвинуть слайдер с фокусом на пять шагов
npx wdio session press ArrowRight --times 5

# Выделить всё
npx wdio session press Control+a

# Вернуть фокус назад
npx wdio session press Shift+Tab
```

См. также: [`type`](#type), [`fill`](#fill).

## `select` {#select}

Выбирает вариант в `<select>`. Применимо к вебу.

```sh
npx wdio session select <target> <value>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |
| `value` | да | Текст, значение или индекс варианта |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--by <text\|value\|index>` | Как сопоставлять вариант (по умолчанию text) |

**Примеры**

```sh
# Выбрать по видимому тексту
npx wdio session select e6 Germany

# Выбрать по значению
npx wdio session select e6 de --by value
```

См. также: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

Задаёт файл в поле загрузки файла. Применимо к вебу.

Путь указывается относительно рабочего каталога. Указывайте сам `<input type="file">`, а не кнопку, открывающую диалог выбора.

```sh
npx wdio session upload <target> <file>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |
| `file` | да | Файл для загрузки |

**Примеры**

```sh
# Прикрепить файл
npx wdio session upload e9 ./fixtures/avatar.png
```

См. также: [`fill`](#fill).

## `hover` {#hover}

Наводит указатель на элемент. Применимо к вебу и нативным десктопным приложениям.

```sh
npx wdio session hover <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |

**Примеры**

```sh
# Открыть меню по наведению и посмотреть на него
npx wdio session hover e4 && npx wdio session snapshot -i
```

См. также: [`click`](#click).

## `focus` {#focus}

Устанавливает фокус на элемент. Применимо к вебу.

```sh
npx wdio session focus <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |

**Примеры**

```sh
# Установить фокус на поле перед `type`
npx wdio session focus e5
```

См. также: [`type`](#type), [`press`](#press).

## `check` {#check}

Отмечает чекбокс или радиокнопку. Применимо к вебу.

Ничего не делает, если элемент уже отмечен, и завершается ошибкой, если в итоге он не отмечен.

```sh
npx wdio session check <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |

**Примеры**

```sh
# Принять условия
npx wdio session check e7
```

См. также: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

Снимает отметку с чекбокса. Применимо к вебу.

Ничего не делает, если отметка уже снята. С выбранной радиокнопки снять отметку нельзя.

```sh
npx wdio session uncheck <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |

**Примеры**

```sh
# Отказаться от рассылки
npx wdio session uncheck e7
```

См. также: [`check`](#check), [`is`](#is).

## `drag` {#drag}

Перетаскивает элемент на другой элемент. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

```sh
npx wdio session drag <from> <to>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `from` | да | Ref или селектор перетаскиваемого элемента |
| `to` | да | Ref или селектор элемента, на который нужно бросить |

**Примеры**

```sh
# Переместить карточку в другую колонку
npx wdio session drag e3 e9
```

См. также: [`scroll`](#scroll).

## `scroll` {#scroll}

Прокручивает элемент в область видимости или прокручивает страницу. Применимо к вебу.

Без цели прокручивает вниз на 600px. Лениво загружаемое содержимое появится в следующем снимке.

```sh
npx wdio session scroll [target]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | нет | Ref, селектор, up, down, top или bottom |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--px <n>` | Пиксели для up/down (по умолчанию 600) |

**Примеры**

```sh
# Показать элемент в области видимости
npx wdio session scroll e40

# Подгрузить больше результатов и посмотреть на них
npx wdio session scroll bottom && npx wdio session snapshot -i

# Прокрутить на два экрана
npx wdio session scroll down --px 1200
```

См. также: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

Выполняет свайп по экрану (мобильные). Применимо к нативным мобильным приложениям.

```sh
npx wdio session swipe <direction>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `direction` | да | up \| down \| left \| right |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--percent <n>` | Длина свайпа 0..1 |

**Примеры**

```sh
# Прокрутить список и посмотреть на него
npx wdio session swipe up && npx wdio session snapshot
```

См. также: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

Выполняет долгое нажатие на элемент (мобильные). Применимо к нативным мобильным приложениям.

```sh
npx wdio session long-press <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref (e12) или селектор WebdriverIO |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--duration <n>` | Миллисекунды |

**Примеры**

```sh
# Открыть контекстное меню
npx wdio session long-press e4 --duration 1500
```

См. также: [`tap`](#tap).

## `tabs` {#tabs}

Выводит список, открывает, переключает или закрывает вкладки. Применимо к вебу.

Без подкоманды выводит вкладки с их индексами; текущая помечена. `new` открывает вкладку и переключается на неё. `switch` и `close` принимают индекс или handle.

```sh
npx wdio session tabs [sub] [arg]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | нет | switch \| new \| close |
| `arg` | нет | Индекс, handle или URL |

**Примеры**

```sh
# Вывести список вкладок
npx wdio session tabs

# Открыть вкладку
npx wdio session tabs new http://localhost:3000/help

# Вернуться на первую вкладку
npx wdio session tabs switch 0

# Закрыть вторую вкладку
npx wdio session tabs close 1
```

См. также: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

Выводит список окон или переключает их. Применимо к вебу и нативным десктопным приложениям.

```sh
npx wdio session windows [sub] [arg]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | нет | switch |
| `arg` | нет | Индекс или handle |

**Примеры**

```sh
# Вывести список окон
npx wdio session windows

# Переключиться на второе окно
npx wdio session windows switch 1
```

См. также: [`tabs`](#tabs).

## `frame` {#frame}

Переключается в iframe, в родительский фрейм или на верхний уровень. Применимо к вебу.

Снимок страницы уже показывает содержимое её iframe с ref, которые действия используют напрямую, поэтому `frame` нужен, только чтобы какое-то время работать внутри одного фрейма или увидеть фрейм, который снимок обрезал. Снимки и действия применяются к текущему фрейму, пока вы не переключитесь обратно. `navigate` возвращает к документу верхнего уровня.

```sh
npx wdio session frame <target>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | да | Ref, селектор, parent или top |

**Примеры**

```sh
# Войти в iframe и посмотреть внутрь
npx wdio session frame e12 && npx wdio session snapshot -i

# Вернуться к странице
npx wdio session frame top
```

См. также: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

Выводит список контекстов native/webview или переключает их. Применимо к нативным мобильным приложениям.

```sh
npx wdio session contexts [sub] [name]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | нет | switch |
| `name` | нет | Имя контекста |

**Примеры**

```sh
# Вывести контексты NATIVE_APP и WEBVIEW
npx wdio session contexts

# Управлять webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

См. также: [`snapshot`](#snapshot).

## `dialog` {#dialog}

Принимает, отклоняет открытый диалог или сообщает о нём. Применимо к вебу и нативным мобильным приложениям.

Открытый alert, confirm или prompt блокирует другие действия — они завершаются ошибкой с подсказкой выполнить эту команду.

```sh
npx wdio session dialog <sub>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | accept \| dismiss \| status |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--text <value>` | Текст для prompt (только accept) |

**Примеры**

```sh
# Показать открытый диалог
npx wdio session dialog status

# Подтвердить
npx wdio session dialog accept

# Ответить на prompt
npx wdio session dialog accept --text "Ada"
```

См. также: [`click`](#click).

## `app` {#app}

Запускает, завершает, устанавливает приложение или запрашивает его состояние. Применимо к нативным мобильным и десктопным приложениям.

```sh
npx wdio session app <sub> <id>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | launch \| terminate \| install \| state |
| `id` | да | Id приложения, bundle id или файл |

**Примеры**

```sh
# Перезапустить приложение
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# Запущено ли оно?
npx wdio session app state com.example.shop
```

См. также: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

Открывает deep link. Применимо к нативным мобильным приложениям.

```sh
npx wdio session deeplink <url>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `url` | да | URL |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--package <value>` | Пакет Android или bundle id iOS |

**Примеры**

```sh
# Открыть экран товара
npx wdio session deeplink shop://product/42 --package com.example.shop
```

См. также: [`app`](#app).

## `rotate` {#rotate}

Поворачивает устройство. Применимо к нативным мобильным приложениям.

```sh
npx wdio session rotate <orientation>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `orientation` | да | portrait \| landscape |

**Примеры**

```sh
# Повернуть устройство набок
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

Скрывает экранную клавиатуру. Применимо к нативным мобильным приложениям.

```sh
npx wdio session keyboard <sub>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | hide |

**Примеры**

```sh
# Открыть элементы, скрытые под клавиатурой
npx wdio session keyboard hide
```

## `background` {#background}

Отправляет приложение в фон. Применимо к нативным мобильным приложениям.

```sh
npx wdio session background <seconds>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `seconds` | да | Секунды (-1 оставляет его в фоне) |

**Примеры**

```sh
# Отправить приложение в фон на 3 секунды
npx wdio session background 3
```

См. также: [`app`](#app).

## `lock` {#lock}

Блокирует устройство. Применимо к нативным мобильным приложениям.

```sh
npx wdio session lock
```

**Примеры**

```sh
# Заблокировать экран
npx wdio session lock
```

См. также: [`unlock`](#unlock).

## `unlock` {#unlock}

Разблокирует устройство. Применимо к нативным мобильным приложениям.

```sh
npx wdio session unlock
```

**Примеры**

```sh
# Разблокировать экран
npx wdio session unlock
```

См. также: [`lock`](#lock).

## `geolocation` {#geolocation}

Задаёт геолокацию. Применимо к вебу и нативным мобильным приложениям.

```sh
npx wdio session geolocation <lat> <lon>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `lat` | да | Широта |
| `lon` | да | Долгота |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--accuracy <n>` | Точность в метрах |

**Примеры**

```sh
# Притвориться, что вы в Берлине
npx wdio session geolocation 52.52 13.405
```

См. также: [`emulate`](#emulate).

## `emulate` {#emulate}

Эмулирует устройство, viewport, сеть, CPU, часы или область эмуляции BiDi. Применимо к вебу.

Эмуляция действует до `emulate reset` или до конца сессии; повторная установка того же вида заменяет её. `emulate device` без значения выводит список имён устройств. Сетевые пресеты и замедление CPU требуют браузера на базе Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | нет | Значение для эмуляции |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--dpr <n>` | Device pixel ratio (viewport) |
| `--tick <n>` | Продвинуть эмулируемые часы на указанное число мс (clock) |

**Примеры**

```sh
# Эмулировать телефон
npx wdio session emulate device "iPhone 15"

# Задать viewport
npx wdio session emulate viewport 375x812 --dpr 3

# Перейти в офлайн
npx wdio session emulate network offline

# Тёмная тема
npx wdio session emulate color-scheme dark

# Зафиксировать дату
npx wdio session emulate clock 2030-01-01T00:00:00Z

# Уменьшить анимацию
npx wdio session emulate media prefersReducedMotion=reduce

# Отменить все эмуляции
npx wdio session emulate reset
```

См. также: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

Выводит список перехваченных сетевых запросов (BiDi). Применимо к вебу.

```sh
npx wdio session requests
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--filter <value>` | Подстрока или glob-шаблон |
| `--failed` | Только неудачные запросы |
| `--since <value>` | Только запросы новее указанного интервала |
| `--limit <n>` | Максимальное число строк (по умолчанию 50) |

**Примеры**

```sh
# Только вызовы API
npx wdio session requests --filter "**/api/**"

# Запросы, которые сломал клик
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

См. также: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

Подменяет ответы для шаблона URL (BiDi). Применимо к вебу.

Выводит id мока (m1, m2, …). Повторный мок того же шаблона заменяет предыдущий.

```sh
npx wdio session mock <pattern>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `pattern` | да | Шаблон URL |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--status <n>` | Код статуса |
| `--body <value>` | Тело в виде JSON/текста или путь к файлу |
| `--header <value>` | Заголовок k:v (можно повторять) |
| `--abort` | Прерывать совпадающие запросы |
| `--method <value>` | Только этот метод |
| `--once` | Только следующий запрос |

**Примеры**

```sh
# Вернуть фиксированный JSON
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# Сделать следующий запрос неудачным
npx wdio session mock "**/api/cart" --status 500 --once

# Блокировать изображения
npx wdio session mock "**/*.png" --abort
```

См. также: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

Удаляет моки. Применимо к вебу.

```sh
npx wdio session unmock [pattern]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `pattern` | нет | Шаблон или id мока |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--all` | Удалить все моки |

**Примеры**

```sh
# Удалить один мок
npx wdio session unmock m1

# Удалить все моки
npx wdio session unmock --all
```

См. также: [`mock`](#mock).

## `cookies` {#cookies}

Получает, устанавливает или очищает cookies. Применимо к вебу.

Без подкоманды выводит все cookies в виде name=value. `clear` без имени удаляет все cookies.

```sh
npx wdio session cookies [sub] [name] [value]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | нет | get \| set \| clear |
| `name` | нет | Имя cookie |
| `value` | нет | Значение cookie |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--domain <value>` | Домен cookie (set) |
| `--path <value>` | Путь cookie (set) |
| `--http-only` | Cookie HttpOnly (set) |
| `--secure` | Cookie Secure (set) |
| `--same-site <value>` | lax, strict, none или default (set) |
| `--expiry <n>` | Срок действия в виде Unix-времени в секундах (set) |

**Примеры**

```sh
# Вывести список cookies
npx wdio session cookies

# Значение одной cookie
npx wdio session cookies get session

# Установить cookie и перезагрузить
npx wdio session cookies set session abc && npx wdio session reload

# Удалить все cookies
npx wdio session cookies clear
```

См. также: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

Получает, устанавливает или очищает localStorage (или sessionStorage). Применимо к вебу.

Без подкоманды выводит все записи. `clear` без ключа очищает хранилище.

```sh
npx wdio session storage [sub] [key] [value]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | нет | get \| set \| clear |
| `key` | нет | Ключ |
| `value` | нет | Значение |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--session-storage` | Использовать sessionStorage |

**Примеры**

```sh
# Вывести содержимое localStorage
npx wdio session storage

# Установить ключ
npx wdio session storage set token abc

# Очистить sessionStorage
npx wdio session storage clear --session-storage
```

См. также: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

Сохраняет или загружает cookies и хранилище. Применимо к вебу.

`save` записывает cookies, localStorage и sessionStorage текущего origin в JSON-файл. `load` открывает этот origin и восстанавливает их, например чтобы пропустить вход в систему.

```sh
npx wdio session state <sub> <file>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | save \| load |
| `file` | да | Файл состояния |

**Примеры**

```sh
# Сохранить состояние после входа в систему
npx wdio session state save .wdio/logged-in.json

# Начать уже авторизованным
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

См. также: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

Визуальные снимки через @wdio/visual-service. Применимо к вебу, нативным мобильным и нативным десктопным приложениям.

`save` сохраняет эталон в .wdio/visual/baseline, `check` сравнивает с ним и выводит расхождение, `accept` превращает последнее фактическое изображение в эталон, `list` показывает теги. Требует @wdio/visual-service в проекте.

```sh
npx wdio session visual <sub> [tag]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | save \| check \| accept \| list |
| `tag` | нет | Тег изображения |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--element <value>` | Только этот элемент |
| `--full` | Вся страница |
| `--tabbable` | Страница с навигацией по Tab |
| `--threshold <n>` | Допустимое расхождение в процентах (по умолчанию 0) |
| `--all` | accept: все теги |

**Примеры**

```sh
# Сохранить эталон
npx wdio session visual save cart

# Сравнить с ним
npx wdio session visual check cart --threshold 0.5

# Принять намеренное изменение
npx wdio session visual accept cart
```

См. также: [`screenshot`](#screenshot).

## `trace` {#trace}

Записывает каждый шаг со скриншотами и снимками.

`stop` выводит каталог трассировки и расшифровку шагов.

```sh
npx wdio session trace <sub>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | start \| stop |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--screenshots` | Скриншот после каждого шага (используйте --no-screenshots, чтобы пропустить) |
| `--snapshots` | Снимок после каждого шага (используйте --no-snapshots, чтобы пропустить) |

**Примеры**

```sh
# Начать трассировку
npx wdio session trace start

# Остановить и вывести расшифровку
npx wdio session trace stop
```

См. также: [`record`](#record), [`history`](#history).

## `record` {#record}

Записывает видео. Применимо к вебу и нативным мобильным приложениям.

```sh
npx wdio session record <sub>
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `sub` | да | start \| stop |

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--fps <n>` | Кадров в секунду (по умолчанию 5) |
| `--path <value>` | Выходной файл |

**Примеры**

```sh
# Начать запись
npx wdio session record start

# Остановить и сохранить видео
npx wdio session record stop --path checkout.mp4
```

См. также: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

Выводит записанные шаги.

Каждое действие, изменяющее страницу, записывает выполненный код WebdriverIO. `export` превращает эту историю в спецификацию.

```sh
npx wdio session history
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--clear` | Очистить историю |

**Примеры**

```sh
# Показать шаги на данный момент
npx wdio session history

# Начать запись заново перед шагами, которые нужно сохранить
npx wdio session history --clear
```

См. также: [`export`](#export), [`exec`](#exec).

## `export` {#export}

Генерирует спецификацию из истории.

Записывает спецификацию describe/it с записанными шагами. Ref превращаются в стабильные селекторы, а хелперы — в пользовательские команды. Без --out файл сохраняется в каталог артефактов. Запустите его через `wdio run`, чтобы убедиться, что он проходит.

```sh
npx wdio session export
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--out <value>` | Выходной файл |
| `--title <value>` | Название набора тестов |
| `--page-objects` | Генерировать page objects |
| `--framework <mocha\|jasmine>` | Фреймворк (по умолчанию mocha) |

**Примеры**

```sh
# Записать спецификацию
npx wdio session export --out test/specs/cart.e2e.ts

# Записать спецификацию и запустить её
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

См. также: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

Продолжает тест, приостановленный через wdio run --debug=agent.

`wdio run --debug=agent` приостанавливает падающий тест и делает его доступным как сессию debug-`<worker>`. Исследуйте его любым действием, затем продолжите выполнение. `close` для этой сессии вместо этого приводит к падению теста.

```sh
npx wdio session resume
```

**Примеры**

```sh
# Посмотреть на приостановленный тест, затем продолжить его
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

См. также: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

Проверяет ваше окружение.

Выводит по одной строке на проверку с исправлением для каждой неудачной. Завершается с кодом 1, если какая-либо проверка не пройдена.

```sh
npx wdio session doctor [target]
```

**Аргументы**

| Имя | Обязательный | Описание |
| --- | --- | --- |
| `target` | нет | Проверить только то, что нужно этой цели |

**Примеры**

```sh
# Проверить всё
npx wdio session doctor

# Проверить, что нужно для сессии Android
npx wdio session doctor android
```

См. также: [`open`](#open).

## `skill` {#skill}

Выводит навык (skill) для агента.

```sh
npx wdio session skill
```

**Флаги**

| Флаг | Описание |
| --- | --- |
| `--install <value>` | Записать его в .agents/skills/wdio-session/SKILL.md (или в указанный каталог) |

**Примеры**

```sh
# Вывести навык
npx wdio session skill

# Добавить его в этот проект
npx wdio session skill --install .
```