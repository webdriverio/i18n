---
id: session-commands
title: Команди wdio session
description: Усі дії та прапорці wdio session, від open до doctor і skill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

Усі дії `wdio session`. Глобальні прапорці застосовуються до кожної з них. Той самий текст виводить `npx wdio session <action> --help`. Решта розділу [WebdriverIO Session](/docs/session) описує [цілі](/docs/session/targets), [знімки](/docs/session/snapshots), [`exec`](/docs/session/exec), [експорт](/docs/session/export) і [налагодження](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## Глобальні прапорці {#global-flags}

| Прапорець | Опис |
| --- | --- |
| `-s, --session` | Назва сесії (змінна оточення WDIO_SESSION, за замовчуванням "default") |
| `--json` | Вивести один JSON-об'єкт (змінна оточення WDIO_SESSION_JSON=1) |
| `--timeout` | Тайм-аут запиту в мс (не більше 60000, крім wait) |
| `-q, --quiet` | У разі успіху нічого не виводити, крім запитаних даних |
| `--color` | Використовуйте --no-color, щоб вимкнути кольори |

Коди виходу: 0 — успіх, 1 — дія або ваш код завершилися з помилкою, 2 — помилка використання, 3 — відсутня залежність або облікові дані, 4 — немає сесії з такою назвою.

## `open` {#open}

Запустити сесію: browser, android, ios, macos, windows, electron, tauri, dioxus або конфігураційний файл wdio.

Запускає фоновий демон, який підтримує сесію до виклику `close` або доки вона не простоюватиме протягом --idle-timeout (за замовчуванням 30m). Браузери працюють у headless-режимі, якщо не передано --headed. Виводить назву сесії, ціль, каталог артефактів, куди потрапляють знімки, скриншоти та експорти, а для браузера, відкритого за URL, — інтерактивний знімок цієї сторінки.

Одна сесія на одну назву. Відкриття назви, яка вже запущена, завершується помилкою; скористайтеся нею, закрийте її або передайте --replace. Передавайте `-s <name>` лише тоді, коли вам потрібні дві сесії одночасно.

```sh
npx wdio session open <target> [url]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | ні | URL для відкриття (браузери), шлях до застосунку або каталог проєкту (десктопні застосунки) чи capability (конфігурація) |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--replace` | Спочатку закрити запущену сесію з тією самою назвою |
| `--launch-timeout <n>` | Скільки мілісекунд чекати, доки сесія стане готовою |
| `--idle-timeout <value>` | Завершити роботу після такого часу без запитів (напр. 30m, 0 вимикає) |
| `--capabilities <value>` | Додаткові capabilities у форматі JSON або шлях до JSON-файлу |
| `--hostname <value>` | Віддалений хост WebDriver |
| `--port <n>` | Віддалений порт WebDriver |
| `--path <value>` | Віддалений шлях WebDriver |
| `--protocol <value>` | Віддалений протокол WebDriver |
| `--log-level <value>` | Рівень журналювання WebdriverIO, що записується в daemon.log |
| `--bidi` | Запитати WebDriver BiDi (використовуйте --no-bidi, щоб вимкнути) |
| `--headed` | Показувати вікно браузера |
| `--headless` | Працювати без вікна (за замовчуванням для браузерів; має пріоритет над --headed) |
| `--snapshot` | Вивести інтерактивний знімок відкритої сторінки (використовуйте --no-snapshot, щоб пропустити) |
| `--selector-provider <value>` | Модуль, що експортує провайдер селекторів для знімків (можна повторювати) |
| `--viewport <value>` | Початковий viewport, напр. 1280x720 |
| `--browser-version <value>` | Версія браузера |
| `--binary <value>` | Бінарний файл браузера |
| `--arg <value>` | Додатковий аргумент браузера. Значення, що починається з `-`, потребує `=`, напр. `--arg=--disable-gpu` (можна повторювати) |
| `--profile <value>` | Каталог постійного профілю |
| `--attach <value>` | Під'єднатися до запущеного Chrome/Edge (порт налагодження або URL) |
| `--app <value>` | Файл застосунку або хмарний URL застосунку |
| `--package <value>` | Пакет Android-застосунку |
| `--activity <value>` | Activity Android-застосунку |
| `--bundle-id <value>` | Bundle id для iOS/macOS |
| `--browser <value>` | Мобільний веббраузер (chrome, safari) |
| `--device <value>` | Назва пристрою |
| `--platform-version <value>` | Версія платформи |
| `--udid <value>` | UDID пристрою |
| `--reset` | Використовуйте --no-reset, щоб зберегти стан застосунку (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | Початкова орієнтація |
| `--appium-url <value>` | Використати запущений сервер Appium |
| `--app-arg <value>` | Аргумент, що передається десктопному застосунку. Значення, що починається з `-`, потребує `=`, напр. `--app-arg=--no-sandbox` (можна повторювати) |
| `--chromedriver <value>` | Electron: бінарний файл Chromedriver |
| `--electron-version <value>` | Electron: перевизначити визначення версії |
| `--root-dir <value>` | Electron: корінь проєкту, де @wdio/electron-service читає package.json і конфігурацію Forge або electron-builder (за замовчуванням: робочий каталог) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | Хмарний провайдер |
| `--os <value>` | Хмара: десктопна ОС |
| `--os-version <value>` | Хмара: версія десктопної ОС |
| `--region <value>` | Хмара: регіон Sauce Labs |
| `--tunnel <value>` | Хмара: запустити тунель провайдера (або "external") |
| `--tunnel-name <value>` | Хмара: ідентифікатор тунелю |
| `--project <value>` | Хмара: мітка проєкту |
| `--build <value>` | Хмара: мітка збірки |
| `--name <value>` | Хмара: мітка назви сесії |

**Приклади**

```sh
# Відкрити headless Chrome на локальному застосунку
npx wdio session open chrome http://localhost:3000

# Відкрити Firefox з видимим вікном
npx wdio session open firefox http://localhost:3000 --headed

# Відкрити Android-застосунок через Appium
npx wdio session open android --app ./app.apk

# Відкрити встановлений iOS-застосунок
npx wdio session open ios --bundle-id com.example.shop

# Відкрити Electron-застосунок
npx wdio session open electron ./main.js

# Відкрити застосунок Forge або electron-builder, зібраний із цього проєкту
npx wdio session open electron .

# Відкрити першу capability конфігурації
npx wdio session open ./wdio.conf.ts 0

# Відкрити Chrome у хмарному гріді
npx wdio session open chrome https://example.com --provider browserstack
```

Див. також: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

Завершити сесію та зупинити її демон.

Для сесії, відкритої через `wdio run --debug=agent`, це призводить до провалу призупиненого тесту; використовуйте `resume`, щоб дозволити йому продовжитися.

```sh
npx wdio session close
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--all` | Закрити всі сесії |
| `--clean` | Також видалити каталог артефактів |

**Приклади**

```sh
# Закрити сесію за замовчуванням
npx wdio session close

# Закрити всі сесії та видалити їхні артефакти
npx wdio session close --all --clean
```

Див. також: [`open`](#open), [`list`](#list).

## `list` {#list}

Перелічити запущені сесії.

Виводить по одному рядку на сесію: назву, ціль, URL і вік. Видаляє стан, що залишився після сесій, які завершилися аварійно.

```sh
npx wdio session list
```

**Приклади**

```sh
# Показати всі запущені сесії
npx wdio session list
```

Див. також: [`info`](#info), [`status`](#status).

## `info` {#info}

Показати деталі сесії.

Виводить ціль, браузер і версію, підтримку BiDi, каталог артефактів, а також поточні URL, заголовок, розмір вікна та фрейм (веб) або контекст і activity (мобільні).

```sh
npx wdio session info
```

**Приклади**

```sh
# Показати, де перебуває сесія і що в ній запущено
npx wdio session info
```

Див. також: [`list`](#list), [`get`](#get).

## `restart` {#restart}

Закрити й знову відкрити з тією самою ціллю та прапорцями.

Зберігає записану історію, тож `export` і далі охоплює кроки, виконані до перезапуску.

```sh
npx wdio session restart
```

**Приклади**

```sh
# Почати спочатку зі свіжим браузером
npx wdio session restart
```

Див. також: [`open`](#open), [`close`](#close).

## `status` {#status}

Вихід з кодом 0, якщо сесія запущена, і 4, якщо ні.

```sh
npx wdio session status
```

**Приклади**

```sh
# Відкрити сесію, лише якщо жодна не запущена
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

Див. також: [`list`](#list), [`open`](#open).

## `exec` {#exec}

Виконати код WebdriverIO зі stdin, -e або файлу.

Виконується як асинхронна функція, в області видимості якої доступні `browser`, `$`, `$$`, `expect` і `ref('e3')`. Змінні верхнього рівня зберігаються між викликами. `wdio session` без дії виконує `exec`, коли код передається через stdin.

Завжди використовуйте `await` для команд. `$` повертає рівно один елемент і кидає StrictSelectorError, якщо збігається більше одного. Надавайте перевагу окремій дії (click, fill, …), коли вона справляється із завданням; використовуйте `exec` для циклів, умов і перевірок.

З аргументами `args` — це масив JSON-значень; у записаному коді значення підставлено безпосередньо.

```sh
npx wdio session exec [file]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `file` | ні | Файл скрипту (.js, .ts, .mjs) |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `-e, --eval <value>` | Код для виконання |
| `--history` | Записати код в історію (використовуйте --no-history, щоб пропустити) |
| `--args <value>` | JSON-масив, який код читає як args, напр. --args '["a@b.c", 3]' |

**Приклади**

```sh
# Виконати однорядковий код
npx wdio session exec -e "await browser.getTitle()"

# Перевірка на сторінці (одинарні лапки захищають $ від оболонки)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# Передати кілька кроків через stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# Передати значення через args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# Виконати файл скрипту
npx wdio session exec ./scripts/login.ts
```

Див. також: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

Перелічити хелпери проєкту з .wdio/helpers.

Кожен файл у .wdio/helpers за замовчуванням експортує функцію, яка отримує browser і реєструє власні команди через addCommand. Хелпери завантажуються під час відкриття сесії та стають власними командами в експортованому тесті.

```sh
npx wdio session helpers
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--reload` | Повторно імпортувати хелпери |

**Приклади**

```sh
# Перелічити хелпери та команди, які вони додають
npx wdio session helpers

# Підхопити зміни в хелпері
npx wdio session helpers --reload
```

Див. також: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

Знімок доступності з refs. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Виводить дерево доступності, по одному вузлу на рядок, напр. `button "Add to cart" [ref=e3]`. Передавайте ref до click, fill, get та інших дій. Refs залишаються дійсними, доки існує елемент; дія над видаленим елементом завершується помилкою REF_STALE.

Кожен знімок записується до каталогу артефактів. Вивід, довший за --max-chars, друкується частинами: спочатку перша частина, потім `--offset <line>` для наступної. `find` шукає по всьому знімку.

Текстовий формат і структура --json є експериментальними та можуть змінитися в мінорному релізі. Синтаксис ref і дії, що приймають ref, залишаються стабільними.

`--diff` виводить unified diff відносно попереднього знімка (базового, який використовує `diff`) замість усього дерева. Для цього потрібні ті самі --scope, -i, --all і --urls, що й у того знімка, інакше виводиться все дерево. --offset більше 1 та веб-режим --viewport є помилками використання. Diff, довший за --max-chars, обрізається по рядку та вказує файл знімка. Без попереднього знімка виводиться все дерево. У файл усе одно записується повний знімок.

```sh
npx wdio session snapshot
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--depth <n>` | Максимальна глибина |
| `--scope <value>` | Робити знімок лише нижче цього ref або селектора |
| `-i, --interactive` | Лише інтерактивні елементи |
| `--all` | Включити приховані елементи |
| `--boxes` | Додати обмежувальні рамки |
| `--viewport` | Лише те, що в межах viewport (веб: не оновлює базовий знімок для diff) |
| `--selectors` | Завершувати кожен рядок із ref найкращим селектором |
| `--diff` | Вивести лише зміни з часу попереднього знімка у форматі unified diff |
| `--compact` | Відкинути безіменні вузли без вмісту |
| `-u, --urls` | Включити href посилань |
| `--file-only` | Лише записати файл |
| `--max-chars <n>` | Виводити за раз не більше такої кількості символів (за замовчуванням 8000) |
| `--offset <n>` | Виводити починаючи з цього рядка, для наступної частини довгого знімка |

**Приклади**

```sh
# Лише інтерактивні елементи — звичний перший погляд
npx wdio session snapshot -i

# Уся сторінка з цілями посилань
npx wdio session snapshot --compact --urls

# Лише частина сторінки
npx wdio session snapshot --scope "#checkout" --depth 4

# Що зараз на екрані
npx wdio session snapshot --viewport -i

# Кожен ref із селектором для використання в тесті
npx wdio session snapshot --selectors -i

# Виконати дію, потім подивитися знову
npx wdio session click e3 && npx wdio session snapshot -i

# Виконати дію, потім побачити лише зміни
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

Див. також: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

Прочитати текст сторінки у форматі Markdown. Застосовується до вебу.

Заголовки, абзаци, елементи списків, рядки таблиць і посилання з їхніми URL — з основного вмісту, якщо сторінка його позначає (main, article), інакше з усієї сторінки; навігація, футери та прихований текст пропускаються. Обрізається за --max-chars (за замовчуванням 6000); у місці обрізання вказано, який --offset читає наступну частину. З --scope розділ прокручується в поле зору. Використовуйте це, щоб відповісти на питання «що написано на сторінці»; для refs, з якими потрібно взаємодіяти, використовуйте snapshot або find.

```sh
npx wdio session read
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--scope <value>` | Читати лише нижче цього ref або селектора |
| `--max-chars <n>` | Виводити не більше такої кількості символів (за замовчуванням 6000) |
| `--offset <n>` | Почати з цього символу тексту, для наступної частини довгої сторінки |

**Приклади**

```sh
# Прочитати основний вміст
npx wdio session read

# Прочитати один розділ
npx wdio session read --scope e12
```

Див. також: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

Шукати текст у свіжому знімку. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Робить новий знімок і виводить кожен збіг разом із вузлом навколо нього (напр. увесь елемент списку, щоб значення поруч зі збігом також потрапило у вивід), з номерами рядків і refs, та прокручує перший збіг у поле зору. Пошук ігнорує регістр, потім пробіли ("SO2" знаходить "SO 2"), потім шукає всі слова та схожі на них слова. Текст, який є лише в прихованих частинах сторінки (закриті меню, вкладки, "Show more"), позначається відповідно. Дешевше, ніж читати весь знімок великої сторінки. -A/-B/-C натомість виводять звичайний контекст рядків, як grep.

```sh
npx wdio session find <text>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `text` | так | Текст для пошуку |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--regex` | Розглядати текст як регулярний вираз |
| `--scope <value>` | Шукати лише нижче цього ref або селектора |
| `-C, --context <n>` | Рядки контексту до і після замість навколишнього вузла |
| `-A, --after-context <n>` | Рядки контексту після кожного збігу |
| `-B, --before-context <n>` | Рядки контексту перед кожним збігом |
| `--offset <n>` | Пропустити таку кількість збігів, щоб отримати наступні, коли вивід обрізано |

**Приклади**

```sh
# Знайти ref кнопки
npx wdio session find "Add to cart"

# Перелічити всі посилання
npx wdio session find "^\s*link" --regex --context 0
```

Див. також: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

Порівняти свіжий знімок із попереднім. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Виводить unified diff змін з часу останнього знімка або "No changes". Перший виклик зберігає базовий знімок. Використовуйте після дії, щоб побачити, що вона змінила, не читаючи всю сторінку знову. У вебі базовим є останній знімок, зроблений без `--viewport`.

```sh
npx wdio session diff
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--baseline <value>` | Файл знімка для порівняння |
| `--scope <value>` | Робити знімок лише в межах цього ref або селектора, як `snapshot --scope` |
| `--interactive` | Лише інтерактивні елементи, як `snapshot -i` |

**Приклади**

```sh
# Побачити, що змінив клік
npx wdio session click e7 && npx wdio session diff

# Порівняти зі збереженим знімком
npx wdio session diff --baseline before.yml
```

Див. також: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

Зберегти PNG viewport, елемента або всієї сторінки. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Виводить шлях до файлу та розмір зображення. Робіть скриншот, коли питання стосується макета чи зовнішнього вигляду; текст і стан читайте за допомогою `snapshot` і `get`.

```sh
npx wdio session screenshot [target]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | ні | Ref або селектор елемента для захоплення |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--full` | Уся сторінка (веб) |
| `--path <value>` | Вихідний файл |

**Приклади**

```sh
# Захопити viewport
npx wdio session screenshot

# Захопити один елемент
npx wdio session screenshot e5 --path card.png

# Захопити всю сторінку
npx wdio session screenshot --full
```

Див. також: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

Зберегти поточну сторінку як PDF. Застосовується до вебу.

Викликає `browser.savePDF`. Сесія BiDi друкує за допомогою `browsingContext.print` у режимі headed або headless у Chrome, Edge і Firefox. Класична сесія використовує `printPage`, який старіші версії Chrome підтримують лише в headless-режимі.

```sh
npx wdio session pdf [file]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `file` | ні | Вихідний файл (має закінчуватися на .pdf) |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--path <value>` | Вихідний файл (має закінчуватися на .pdf) |

**Приклади**

```sh
# Записати report.pdf у поточний каталог
npx wdio session pdf report.pdf
```

Див. також: [`screenshot`](#screenshot).

## `source` {#source}

Зберегти HTML сторінки або XML застосунку. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Записує файл і виводить його шлях і розмір. Використовуйте, коли знімок приховує потрібне вам, наприклад атрибути для селектора.

```sh
npx wdio session source
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--path <value>` | Вихідний файл |

**Приклади**

```sh
# Зберегти HTML у поточний каталог
npx wdio session source --path page.html
```

Див. також: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

Прочитати text, html, value, атрибут, заголовок, URL, кількість або рамку. Застосовується до вебу.

Виводить значення, а потім код WebdriverIO, який було виконано (`→ …`). Передайте -q, щоб вивести лише значення, напр. щоб зберегти його у змінну оболонки. Прочитайте значення, перш ніж писати для нього перевірку.

```sh
npx wdio session get <sub> [target] [name]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | ні | Ref або селектор (не використовується для title і url) |
| `name` | ні | Назва атрибута (лише для attr) |

**Приклади**

```sh
# Текст ref
npx wdio session get text e1

# Поточний URL
npx wdio session get url

# Лише значення, для змінної оболонки
url=$(npx wdio session get url -q)

# href посилання
npx wdio session get attr e3 href

# Скільки елементів збігається
npx wdio session get count "aria/Remove"
```

Див. також: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

Перевірити, чи елемент видимий, увімкнений або позначений. Застосовується до вебу.

Виводить true або false, а потім виконаний код WebdriverIO; передайте -q, щоб вивести лише значення. Код виходу в будь-якому разі 0.

```sh
npx wdio session is <sub> <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | visible \| enabled \| checked |
| `target` | так | Ref або селектор |

**Приклади**

```sh
# Вивести true або false
npx wdio session is visible e1

# Перевірити кнопку за її підписом
npx wdio session is enabled "aria/Place order"
```

Див. також: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

Вивести журнали консолі, помилок сторінки, мережі та пристрою з часу останнього виклику. Застосовується до вебу та нативних мобільних застосунків.

Кожен виклик пересуває курсор читання, тож наступний виклик показує лише нові записи. Запускайте після дії, щоб побачити помилки, які вона спричинила.

```sh
npx wdio session logs
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--errors` | Лише помилки |
| `--network` | Лише мережеві записи |
| `--since <value>` | Лише записи, новіші за цей проміжок часу (напр. 30s) |
| `--peek` | Не пересувати курсор читання |
| `--source <browser\|driver\|logcat\|syslog\|main>` | Джерело журналу |

**Приклади**

```sh
# Помилки, спричинені кліком
npx wdio session click e4 && npx wdio session logs --errors

# Нещодавні записи, зберегти їх для наступного виклику
npx wdio session logs --since 30s --peek
```

Див. також: [`requests`](#requests).

## `navigate` {#navigate}

Відкрити URL. Застосовується до вебу.

Приймає `example.com`, повні URL і шляхи відносно baseUrl. Спочатку виходить із будь-якого фрейму. Виводить новий URL і заголовок.

```sh
npx wdio session navigate <url>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `url` | так | URL (відносні URL використовують baseUrl) |

**Приклади**

```sh
# Перейти на сторінку та подивитися на неї
npx wdio session navigate /cart && npx wdio session snapshot -i

# Відкрити інший сайт
npx wdio session navigate example.com
```

Див. також: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

Повернутися назад. Застосовується до вебу.

```sh
npx wdio session back
```

**Приклади**

```sh
# Повернутися на одну сторінку назад
npx wdio session back
```

Див. також: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

Перейти вперед. Застосовується до вебу.

```sh
npx wdio session forward
```

**Приклади**

```sh
# Перейти на одну сторінку вперед
npx wdio session forward
```

Див. також: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

Перезавантажити сторінку. Застосовується до вебу.

```sh
npx wdio session reload
```

**Приклади**

```sh
# Перезавантажити та дочекатися затишшя в мережі
npx wdio session reload && npx wdio session wait --load networkidle
```

Див. також: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

Чекати на елемент, текст, URL, стан завантаження, умову або кілька мілісекунд. Застосовується до вебу.

Передайте рівно одне з: ref або селектор, --text, --url, --load, --fn або мілісекунди. Завершується з кодом виходу 1 після --limit.

Надавайте перевагу умові над паузою — як тут, так і замість `sleep` у ланцюжку. Паузу, довшу за 30 секунд, буде відхилено.

```sh
npx wdio session wait [target]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | ні | Ref, селектор або мілісекунди |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--text <value>` | Чекати, доки сторінка міститиме цей текст |
| `--url <value>` | Чекати, доки URL збігатиметься (підрядок або glob-шаблони * і **) |
| `--load <value>` | domcontentloaded, load або networkidle |
| `--fn <value>` | Чекати, доки цей JavaScript-вираз стане істинним |
| `--state <value>` | З ціллю: visible (за замовчуванням), hidden, enabled або disabled |
| `--limit <n>` | Скільки мілісекунд чекати (за замовчуванням 10000) |

**Приклади**

```sh
# Чекати, доки ref стане видимим
npx wdio session wait e1

# Чекати, доки зникне спінер
npx wdio session wait "aria/Loading" --state hidden

# Виконати дію, дочекатися результату, подивитися знову
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# Чекати на URL
npx wdio session wait --url "**/dashboard"

# Чекати, доки не залишиться активних запитів
npx wdio session wait --load networkidle

# Пауза 500 мс
npx wdio session wait 500
```

Див. також: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

Клікнути по елементу. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Виводить, по чому було клікнуто, а якщо клік спричинив навігацію — новий URL. Зробіть новий знімок, перш ніж використовувати refs на наступній сторінці. Для прихованого або перекритого елемента дія одразу завершується помилкою із зазначенням того, що заважає. `x,y` клікає по точці viewport (у пікселях від верхнього лівого кута, як на скриншоті) для того, що не має ref, як-от canvas або карта.

```sh
npx wdio session click <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12), селектор WebdriverIO або координати viewport x,y |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--double` | Подвійний клік |
| `--right` | Клік правою кнопкою |
| `--new-tab` | Відкрити посилання в новій вкладці та перейти до неї |

**Приклади**

```sh
# Клікнути по ref з останнього знімка
npx wdio session click e3

# Клікнути за доступною назвою
npx wdio session click "aria/Add to cart"

# Клікнути, зачекати, подивитися знову
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# Відкрити посилання в новій вкладці
npx wdio session click e8 --new-tab

# Клікнути по точці viewport, напр. на карті
npx wdio session click 320,480
```

Див. також: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

Торкнутися елемента (мобільні). Застосовується до нативних мобільних застосунків.

```sh
npx wdio session tap <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |

**Приклади**

```sh
# Торкнутися ref з останнього знімка
npx wdio session tap e2
```

Див. також: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

Замінити значення поля введення. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Спочатку очищає поле. Щоб вводити текст у те, що має фокус, використовуйте `type`; щоб надіслати клавіші на кшталт Enter, використовуйте `press`.

```sh
npx wdio session fill <target> <text..>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |
| `text` | так | Текст (слова після цілі об'єднуються пробілами) |

**Приклади**

```sh
# Заповнити поле
npx wdio session fill e2 ada@example.com

# Заповнити форму та надіслати її
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

Див. також: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

Ввести текст в елемент або в елемент у фокусі. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

Надсилає текст як натискання клавіш, нічого не очищаючи: `type e2 Ada` вводить в e2, `type Ada` — у те, що має фокус. Щоб замінити значення, використовуйте `fill`.

```sh
npx wdio session type <text..>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `text` | так | Текст (слова об'єднуються пробілами). Почніть із ref, напр. `type e2 Ada`, щоб вводити в цей елемент, а не в той, що у фокусі |

**Приклади**

```sh
# Ввести текст у поле
npx wdio session type e5 hello

# Ввести текст у те, що має фокус
npx wdio session focus e5 && npx wdio session type "hello"
```

Див. також: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

Натиснути клавіші, напр. Enter, Control+a. Застосовується до вебу та нативних десктопних застосунків.

Комбінуйте клавіші за допомогою +. Назви нечутливі до регістру; ctrl, cmd, esc, up, down, left і right приймаються як скорочення.

```sh
npx wdio session press <keys>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `keys` | так | Комбінація клавіш |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--times <n>` | Натиснути стільки разів (до 100), напр. щоб пересунути повзунок |

**Приклади**

```sh
# Надіслати форму
npx wdio session press Enter

# Пересунути повзунок у фокусі на п'ять кроків
npx wdio session press ArrowRight --times 5

# Виділити все
npx wdio session press Control+a

# Повернути фокус назад
npx wdio session press Shift+Tab
```

Див. також: [`type`](#type), [`fill`](#fill).

## `select` {#select}

Вибрати опцію в `<select>`. Застосовується до вебу.

```sh
npx wdio session select <target> <value>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |
| `value` | так | Текст, значення або індекс опції |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--by <text\|value\|index>` | Як зіставляти опцію (за замовчуванням text) |

**Приклади**

```sh
# Вибрати за видимим текстом
npx wdio session select e6 Germany

# Вибрати за значенням
npx wdio session select e6 de --by value
```

Див. також: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

Задати файл у полі введення файлу. Застосовується до вебу.

Шлях відносний до вашого робочого каталогу. Цільтеся саме в `<input type="file">`, а не в кнопку, що відкриває вікно вибору.

```sh
npx wdio session upload <target> <file>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |
| `file` | так | Файл для завантаження |

**Приклади**

```sh
# Прикріпити файл
npx wdio session upload e9 ./fixtures/avatar.png
```

Див. також: [`fill`](#fill).

## `hover` {#hover}

Навести вказівник на елемент. Застосовується до вебу та нативних десктопних застосунків.

```sh
npx wdio session hover <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |

**Приклади**

```sh
# Відкрити меню при наведенні та подивитися на нього
npx wdio session hover e4 && npx wdio session snapshot -i
```

Див. також: [`click`](#click).

## `focus` {#focus}

Встановити фокус на елемент. Застосовується до вебу.

```sh
npx wdio session focus <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |

**Приклади**

```sh
# Встановити фокус на поле перед `type`
npx wdio session focus e5
```

Див. також: [`type`](#type), [`press`](#press).

## `check` {#check}

Позначити чекбокс або радіокнопку. Застосовується до вебу.

Нічого не робить, якщо елемент уже позначений, і завершується помилкою, якщо в результаті він не став позначеним.

```sh
npx wdio session check <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |

**Приклади**

```sh
# Прийняти умови
npx wdio session check e7
```

Див. також: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

Зняти позначку з чекбокса. Застосовується до вебу.

Нічого не робить, якщо позначку вже знято. Із вибраної радіокнопки зняти позначку не можна.

```sh
npx wdio session uncheck <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |

**Приклади**

```sh
# Відмовитися від розсилки
npx wdio session uncheck e7
```

Див. також: [`check`](#check), [`is`](#is).

## `drag` {#drag}

Перетягнути елемент на інший. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

```sh
npx wdio session drag <from> <to>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `from` | так | Ref або селектор елемента, який перетягується |
| `to` | так | Ref або селектор, на який відпускається елемент |

**Приклади**

```sh
# Перемістити картку в іншу колонку
npx wdio session drag e3 e9
```

Див. також: [`scroll`](#scroll).

## `scroll` {#scroll}

Прокрутити елемент у поле зору або прокрутити сторінку. Застосовується до вебу.

Без цілі прокручує вниз на 600px. Ліниво завантажений вміст з'являється в наступному знімку.

```sh
npx wdio session scroll [target]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | ні | Ref, селектор, up, down, top або bottom |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--px <n>` | Пікселі для up/down (за замовчуванням 600) |

**Приклади**

```sh
# Показати елемент у полі зору
npx wdio session scroll e40

# Завантажити більше результатів і подивитися на них
npx wdio session scroll bottom && npx wdio session snapshot -i

# Прокрутити на два екрани
npx wdio session scroll down --px 1200
```

Див. також: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

Провести по екрану (мобільні). Застосовується до нативних мобільних застосунків.

```sh
npx wdio session swipe <direction>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `direction` | так | up \| down \| left \| right |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--percent <n>` | Довжина свайпу 0..1 |

**Приклади**

```sh
# Прокрутити список і подивитися на нього
npx wdio session swipe up && npx wdio session snapshot
```

Див. також: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

Довге натискання на елемент (мобільні). Застосовується до нативних мобільних застосунків.

```sh
npx wdio session long-press <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref (e12) або селектор WebdriverIO |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--duration <n>` | Мілісекунди |

**Приклади**

```sh
# Відкрити контекстне меню
npx wdio session long-press e4 --duration 1500
```

Див. також: [`tap`](#tap).

## `tabs` {#tabs}

Перелічити, відкрити, перемкнути або закрити вкладки. Застосовується до вебу.

Без підкоманди перелічує вкладки з їхніми індексами; поточну позначено. `new` відкриває вкладку та перемикається на неї. `switch` і `close` приймають індекс або handle.

```sh
npx wdio session tabs [sub] [arg]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | ні | switch \| new \| close |
| `arg` | ні | Індекс, handle або URL |

**Приклади**

```sh
# Перелічити вкладки
npx wdio session tabs

# Відкрити вкладку
npx wdio session tabs new http://localhost:3000/help

# Повернутися до першої вкладки
npx wdio session tabs switch 0

# Закрити другу вкладку
npx wdio session tabs close 1
```

Див. також: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

Перелічити або перемкнути вікна. Застосовується до вебу та нативних десктопних застосунків.

```sh
npx wdio session windows [sub] [arg]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | ні | switch |
| `arg` | ні | Індекс або handle |

**Приклади**

```sh
# Перелічити вікна
npx wdio session windows

# Перемкнутися на друге вікно
npx wdio session windows switch 1
```

Див. також: [`tabs`](#tabs).

## `frame` {#frame}

Перейти в iframe, до батьківського фрейму або на верхній рівень. Застосовується до вебу.

Знімок сторінки вже показує вміст її iframe з refs, які дії використовують безпосередньо, тож `frame` потрібен лише для тривалої роботи всередині одного фрейму або щоб побачити фрейм, який знімок обрізав. Знімки та дії застосовуються до поточного фрейму, доки ви не перемкнетеся назад. `navigate` повертає до документа верхнього рівня.

```sh
npx wdio session frame <target>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | так | Ref, селектор, parent або top |

**Приклади**

```sh
# Увійти в iframe і подивитися всередину
npx wdio session frame e12 && npx wdio session snapshot -i

# Повернутися до сторінки
npx wdio session frame top
```

Див. також: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

Перелічити або перемкнути нативні/webview контексти. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session contexts [sub] [name]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | ні | switch |
| `name` | ні | Назва контексту |

**Приклади**

```sh
# Перелічити контексти NATIVE_APP і WEBVIEW
npx wdio session contexts

# Керувати webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

Див. також: [`snapshot`](#snapshot).

## `dialog` {#dialog}

Прийняти, відхилити або повідомити про відкритий діалог. Застосовується до вебу та нативних мобільних застосунків.

Відкритий alert, confirm або prompt блокує інші дії, які завершуються помилкою з підказкою виконати цю команду.

```sh
npx wdio session dialog <sub>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | accept \| dismiss \| status |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--text <value>` | Текст для prompt (лише accept) |

**Приклади**

```sh
# Показати відкритий діалог
npx wdio session dialog status

# Підтвердити
npx wdio session dialog accept

# Відповісти на prompt
npx wdio session dialog accept --text "Ada"
```

Див. також: [`click`](#click).

## `app` {#app}

Запустити, завершити, встановити застосунок або запитати його стан. Застосовується до нативних мобільних і нативних десктопних застосунків.

```sh
npx wdio session app <sub> <id>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | launch \| terminate \| install \| state |
| `id` | так | Id застосунку, bundle id або файл |

**Приклади**

```sh
# Перезапустити застосунок
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# Чи він запущений?
npx wdio session app state com.example.shop
```

Див. також: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

Відкрити deep link. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session deeplink <url>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `url` | так | URL |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--package <value>` | Пакет Android або bundle id iOS |

**Приклади**

```sh
# Відкрити екран товару
npx wdio session deeplink shop://product/42 --package com.example.shop
```

Див. також: [`app`](#app).

## `rotate` {#rotate}

Повернути пристрій. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session rotate <orientation>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `orientation` | так | portrait \| landscape |

**Приклади**

```sh
# Повернути пристрій горизонтально
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

Сховати екранну клавіатуру. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session keyboard <sub>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | hide |

**Приклади**

```sh
# Відкрити елементи під клавіатурою
npx wdio session keyboard hide
```

## `background` {#background}

Перевести застосунок у фоновий режим. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session background <seconds>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `seconds` | так | Секунди (-1 залишає його у фоні) |

**Приклади**

```sh
# Перевести застосунок у фон на 3 секунди
npx wdio session background 3
```

Див. також: [`app`](#app).

## `lock` {#lock}

Заблокувати пристрій. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session lock
```

**Приклади**

```sh
# Заблокувати екран
npx wdio session lock
```

Див. також: [`unlock`](#unlock).

## `unlock` {#unlock}

Розблокувати пристрій. Застосовується до нативних мобільних застосунків.

```sh
npx wdio session unlock
```

**Приклади**

```sh
# Розблокувати екран
npx wdio session unlock
```

Див. також: [`lock`](#lock).

## `geolocation` {#geolocation}

Встановити геолокацію. Застосовується до вебу та нативних мобільних застосунків.

```sh
npx wdio session geolocation <lat> <lon>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `lat` | так | Широта |
| `lon` | так | Довгота |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--accuracy <n>` | Точність у метрах |

**Приклади**

```sh
# Удавати, що ви в Берліні
npx wdio session geolocation 52.52 13.405
```

Див. також: [`emulate`](#emulate).

## `emulate` {#emulate}

Емулювати пристрій, viewport, мережу, cpu, годинник або область емуляції BiDi. Застосовується до вебу.

Емуляція діє до `emulate reset` або завершення сесії; повторне встановлення того самого типу замінює її. `emulate device` без значення перелічує назви пристроїв. Мережеві пресети та обмеження cpu потребують браузера на базі Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | ні | Значення для емуляції |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--dpr <n>` | Device pixel ratio (viewport) |
| `--tick <n>` | Пересунути емульований годинник на вказану кількість мс (clock) |

**Приклади**

```sh
# Емулювати телефон
npx wdio session emulate device "iPhone 15"

# Встановити viewport
npx wdio session emulate viewport 375x812 --dpr 3

# Перейти в офлайн
npx wdio session emulate network offline

# Темна тема
npx wdio session emulate color-scheme dark

# Зафіксувати дату
npx wdio session emulate clock 2030-01-01T00:00:00Z

# Зменшити анімацію
npx wdio session emulate media prefersReducedMotion=reduce

# Скасувати всі емуляції
npx wdio session emulate reset
```

Див. також: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

Перелічити перехоплені мережеві запити (BiDi). Застосовується до вебу.

```sh
npx wdio session requests
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--filter <value>` | Підрядок або glob-шаблон |
| `--failed` | Лише невдалі запити |
| `--since <value>` | Лише запити, новіші за цей проміжок часу |
| `--limit <n>` | Максимальна кількість рядків (за замовчуванням 50) |

**Приклади**

```sh
# Лише виклики API
npx wdio session requests --filter "**/api/**"

# Запити, які зламав клік
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

Див. також: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

Підмінити відповіді для шаблону URL (BiDi). Застосовується до вебу.

Виводить id мока (m1, m2, …). Повторний мок того самого шаблону замінює попередній.

```sh
npx wdio session mock <pattern>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `pattern` | так | Шаблон URL |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--status <n>` | Код статусу |
| `--body <value>` | Тіло як JSON/текст або шлях до файлу |
| `--header <value>` | Заголовок k:v (можна повторювати) |
| `--abort` | Переривати відповідні запити |
| `--method <value>` | Лише цей метод |
| `--once` | Лише наступний запит |

**Приклади**

```sh
# Повертати фіксований JSON
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# Провалити наступний запит
npx wdio session mock "**/api/cart" --status 500 --once

# Блокувати зображення
npx wdio session mock "**/*.png" --abort
```

Див. також: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

Видалити моки. Застосовується до вебу.

```sh
npx wdio session unmock [pattern]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `pattern` | ні | Шаблон або id мока |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--all` | Видалити всі моки |

**Приклади**

```sh
# Видалити один мок
npx wdio session unmock m1

# Видалити всі моки
npx wdio session unmock --all
```

Див. також: [`mock`](#mock).

## `cookies` {#cookies}

Отримати, встановити або очистити cookies. Застосовується до вебу.

Без підкоманди виводить кожен cookie у вигляді name=value. `clear` без назви видаляє всі cookies.

```sh
npx wdio session cookies [sub] [name] [value]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | ні | get \| set \| clear |
| `name` | ні | Назва cookie |
| `value` | ні | Значення cookie |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--domain <value>` | Домен cookie (set) |
| `--path <value>` | Шлях cookie (set) |
| `--http-only` | Cookie HttpOnly (set) |
| `--secure` | Cookie Secure (set) |
| `--same-site <value>` | lax, strict, none або default (set) |
| `--expiry <n>` | Термін дії як Unix timestamp у секундах (set) |

**Приклади**

```sh
# Перелічити cookies
npx wdio session cookies

# Значення одного cookie
npx wdio session cookies get session

# Встановити cookie та перезавантажити
npx wdio session cookies set session abc && npx wdio session reload

# Видалити всі cookies
npx wdio session cookies clear
```

Див. також: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

Отримати, встановити або очистити localStorage (або sessionStorage). Застосовується до вебу.

Без підкоманди виводить усі записи. `clear` без ключа очищує сховище.

```sh
npx wdio session storage [sub] [key] [value]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | ні | get \| set \| clear |
| `key` | ні | Ключ |
| `value` | ні | Значення |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--session-storage` | Використовувати sessionStorage |

**Приклади**

```sh
# Перелічити localStorage
npx wdio session storage

# Встановити ключ
npx wdio session storage set token abc

# Очистити sessionStorage
npx wdio session storage clear --session-storage
```

Див. також: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

Зберегти або завантажити cookies і сховище. Застосовується до вебу.

`save` записує cookies, localStorage і sessionStorage поточного origin у JSON-файл. `load` відкриває цей origin і відновлює їх, напр. щоб пропустити вхід.

```sh
npx wdio session state <sub> <file>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | save \| load |
| `file` | так | Файл стану |

**Приклади**

```sh
# Зберегти стан після входу
npx wdio session state save .wdio/logged-in.json

# Почати вже авторизованим
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

Див. також: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

Візуальні знімки через @wdio/visual-service. Застосовується до вебу, нативних мобільних і нативних десктопних застосунків.

`save` зберігає базове зображення в .wdio/visual/baseline, `check` порівнює з ним і виводить розбіжність, `accept` робить останнє фактичне зображення базовим, `list` показує теги. Потребує @wdio/visual-service у проєкті.

```sh
npx wdio session visual <sub> [tag]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | save \| check \| accept \| list |
| `tag` | ні | Тег зображення |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--element <value>` | Лише цей елемент |
| `--full` | Уся сторінка |
| `--tabbable` | Сторінка з tabbable-елементами |
| `--threshold <n>` | Допустима розбіжність у відсотках (за замовчуванням 0) |
| `--all` | accept: усі теги |

**Приклади**

```sh
# Зберегти базове зображення
npx wdio session visual save cart

# Порівняти з ним
npx wdio session visual check cart --threshold 0.5

# Прийняти навмисну зміну
npx wdio session visual accept cart
```

Див. також: [`screenshot`](#screenshot).

## `trace` {#trace}

Записувати кожен крок зі скриншотами та знімками.

`stop` виводить каталог трасування та стенограму кроків.

```sh
npx wdio session trace <sub>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | start \| stop |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--screenshots` | Скриншот після кожного кроку (використовуйте --no-screenshots, щоб пропустити) |
| `--snapshots` | Знімок після кожного кроку (використовуйте --no-snapshots, щоб пропустити) |

**Приклади**

```sh
# Почати трасування
npx wdio session trace start

# Зупинити та вивести стенограму
npx wdio session trace stop
```

Див. також: [`record`](#record), [`history`](#history).

## `record` {#record}

Записати відео. Застосовується до вебу та нативних мобільних застосунків.

```sh
npx wdio session record <sub>
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `sub` | так | start \| stop |

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--fps <n>` | Кадрів на секунду (за замовчуванням 5) |
| `--path <value>` | Вихідний файл |

**Приклади**

```sh
# Почати запис
npx wdio session record start

# Зупинити та зберегти відео
npx wdio session record stop --path checkout.mp4
```

Див. також: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

Вивести записані кроки.

Кожна дія, що змінює сторінку, записує виконаний нею код WebdriverIO. `export` перетворює цю історію на спеку.

```sh
npx wdio session history
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--clear` | Очистити історію |

**Приклади**

```sh
# Показати кроки на цей момент
npx wdio session history

# Почати запис заново перед кроками, які ви хочете зберегти
npx wdio session history --clear
```

Див. також: [`export`](#export), [`exec`](#exec).

## `export` {#export}

Згенерувати спеку з історії.

Записує спеку describe/it із записаними кроками. Refs перетворюються на стабільні селектори, а хелпери — на власні команди. Без --out файл потрапляє до каталогу артефактів. Запустіть її за допомогою `wdio run`, щоб переконатися, що вона проходить.

```sh
npx wdio session export
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--out <value>` | Вихідний файл |
| `--title <value>` | Назва набору тестів |
| `--page-objects` | Генерувати page objects |
| `--framework <mocha\|jasmine>` | Фреймворк (за замовчуванням mocha) |

**Приклади**

```sh
# Записати спеку
npx wdio session export --out test/specs/cart.e2e.ts

# Записати спеку та запустити її
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

Див. також: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

Продовжити тест, призупинений через wdio run --debug=agent.

`wdio run --debug=agent` призупиняє тест, що падає, і надає до нього доступ як до сесії debug-`<worker>`. Дослідіть її будь-якою дією, а потім продовжте виконання. `close` для цієї сесії натомість провалює тест.

```sh
npx wdio session resume
```

**Приклади**

```sh
# Подивитися на призупинений тест, а потім дозволити йому продовжитися
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

Див. також: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

Перевірити ваше середовище.

Виводить по одному рядку на перевірку з виправленням для кожної невдачі. Завершується з кодом 1, якщо перевірка не пройшла.

```sh
npx wdio session doctor [target]
```

**Аргументи**

| Назва | Обов'язковий | Опис |
| --- | --- | --- |
| `target` | ні | Перевіряти лише те, що потрібно цій цілі |

**Приклади**

```sh
# Перевірити все
npx wdio session doctor

# Перевірити, що потрібно для сесії Android
npx wdio session doctor android
```

Див. також: [`open`](#open).

## `skill` {#skill}

Вивести skill для агента.

```sh
npx wdio session skill
```

**Прапорці**

| Прапорець | Опис |
| --- | --- |
| `--install <value>` | Записати його до .agents/skills/wdio-session/SKILL.md (або в цей каталог) |

**Приклади**

```sh
# Вивести skill
npx wdio session skill

# Додати його до цього проєкту
npx wdio session skill --install .
```