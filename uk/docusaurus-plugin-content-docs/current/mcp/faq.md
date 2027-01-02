---
id: faq
title: Часті запитання
description: "Відповіді на поширені запитання щодо встановлення, використання та усунення несправностей MCP-сервера WebdriverIO для автоматизації браузерів і мобільних пристроїв."
---

Часті запитання про WebdriverIO MCP.

## Загальне {#general}

### Що таке MCP? {#what-is-mcp}

MCP (Model Context Protocol) — це відкритий протокол, який дає змогу AI-асистентам, таким як Claude, взаємодіяти із зовнішніми інструментами та сервісами. WebdriverIO MCP реалізує цей протокол, щоб надати Claude Desktop і Claude Code можливості автоматизації браузерів і мобільних пристроїв.

### Що можна автоматизувати за допомогою WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Ви можете автоматизувати:
-   **Десктопні браузери** (Chrome, Firefox, Edge, Safari) — навігація, кліки, введення тексту, знімки екрана
-   **iOS-застосунки** — на симуляторах або реальних пристроях
-   **Android-застосунки** — на емуляторах або реальних пристроях
-   **Гібридні застосунки** — перемикання між нативним і вебконтекстом
-   **Хмарні пристрої** — через хмари пристроїв BrowserStack, Sauce Labs, TestMu, TestingBot і Digital.ai

### Чи потрібно писати код? {#do-i-need-to-write-code}

Ні! Це головна перевага MCP. Ви можете описати, що хочете зробити, природною мовою, а Claude використає відповідні інструменти для виконання завдання.

**Приклади запитів:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## Встановлення та налаштування {#installation--setup}

### Як встановити WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Окремо встановлювати його не потрібно. MCP-сервер запускається автоматично через npx, коли ви налаштовуєте його у своєму середовищі. Додайте це до конфігурації:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

### Де знаходиться конфігураційний файл Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Чи потрібен Appium для автоматизації браузера? {#do-i-need-appium-for-browser-automation}

Ні. Для автоматизації браузера потрібен лише встановлений цільовий браузер. WebdriverIO автоматично керує драйверами.

### Чи потрібен Appium для мобільної автоматизації? {#do-i-need-appium-for-mobile-automation}

Так. Для мобільної автоматизації потрібно:
1. Запущений сервер Appium (`npm install -g appium && appium`)
2. Встановлені драйвери платформ (`appium driver install xcuitest` для iOS, `appium driver install uiautomator2` для Android)
3. Відповідні інструменти розробки (Xcode для iOS, Android SDK для Android)

## Автоматизація браузера {#browser-automation}

### Які браузери підтримуються? {#which-browsers-are-supported}

Підтримуються Chrome, Firefox, Edge і Safari. Використовуйте параметр `browser` у `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Чи можна запустити браузер у режимі headless? {#can-i-run-the-browser-in-headless-mode}

Так. Режим headless використовується за замовчуванням (`headless: true`). Попросіть Claude запустити браузер у звичайному режимі, якщо хочете бачити його:

"Start Chrome in headed mode (not headless)"

### Чи можна задати розмір вікна браузера? {#can-i-set-the-browser-window-size}

Так. Ви можете вказати розміри під час запуску браузера:

"Start Chrome with a window size of 1920x1080"

Підтримувані розміри: ширина 400–3840 пікселів, висота 400–2160 пікселів. За замовчуванням — 1280×800.

### Чи можна запустити браузер і перейти на сторінку за один крок? {#can-i-start-the-browser-and-navigate-in-one-step}

Так! Використовуйте параметр `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

Це ефективніше, ніж окремо запускати браузер і потім переходити на сторінку.

### Як зробити знімок екрана? {#how-do-i-take-screenshots}

Просто попросіть:

"Take a screenshot of the current page"

Знімки екрана оптимізуються автоматично:
- Масштабуються до максимального розміру 2000px
- Стискаються до максимального розміру файлу 1MB
- Формат: PNG або JPEG (вибирається автоматично для оптимальної якості)

### Чи можна взаємодіяти з iframe? {#can-i-interact-with-iframes}

Так. Використовуйте інструмент `switch_frame`, щоб перейти в iframe за CSS- або XPath-селектором. Подальші інструменти діють усередині вибраного фрейму, доки ви не повернетеся назад. Не вказуйте селектор, щоб повернутися до фрейму верхнього рівня. Iframe мають бути з того самого джерела (origin), що й основна сторінка.

### Чи можна виконувати власний JavaScript? {#can-i-execute-custom-javascript}

Так! Використовуйте інструмент `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### Чи можна під'єднатися до наявної сесії Chrome? {#can-i-attach-to-an-existing-chrome-session}

Так. Спочатку використайте `launch_chrome` (відкриває Chrome із віддаленим налагодженням), а потім `start_session` з `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### Чи можна працювати з кількома вкладками? {#can-i-work-with-multiple-tabs}

Так. Використовуйте `get_tabs`, щоб отримати список відкритих вкладок, і `switch_tab`, щоб перейти до певної:

"Get all open tabs"
"Switch to the tab at index 1"

## Мобільна автоматизація {#mobile-automation}

### Як запустити сесію iOS або Android? {#how-do-i-start-an-ios-or-android-session}

Використовуйте `start_session` з відповідною платформою:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

Або для вже встановленого застосунку:

"Start the app with noReset enabled on the iPhone 15 simulator"

### Чи можна тестувати на реальних пристроях? {#can-i-test-on-real-devices}

Так! Для реальних пристроїв вам знадобиться UDID пристрою:

-   **iOS:** Під'єднайте пристрій, відкрийте Finder, клацніть на пристрій, клацніть на серійний номер, щоб побачити UDID
-   **Android:** Виконайте `adb devices` у терміналі

Потім попросіть:

"Start my iOS app on the real device with UDID abc123..."

### Як обробляти діалоги дозволів? {#how-do-i-handle-permission-dialogs}

За замовчуванням дозволи надаються автоматично (`autoGrantPermissions: true`). Якщо потрібно протестувати сценарії з дозволами, це можна вимкнути:

"Start my app without automatically granting permissions"

### Які жести підтримуються? {#what-gestures-are-supported}

-   **Tap:** Дотик до елементів або координат (`tap_element`)
-   **Swipe:** Свайп угору, вниз, ліворуч або праворуч (`swipe`)
-   **Drag and Drop:** Перетягування від одного елемента до іншого або до координат (`drag_and_drop`)

`long_press` не є інструментом. Виконайте команду Appium `mobile:` для довгого натискання через `execute_script`.

### Як прокручувати в мобільних застосунках? {#how-do-i-scroll-in-mobile-apps}

Використовуйте жести свайпу:

"Swipe up to scroll down"
"Swipe down to scroll up"

### Чи можна повертати пристрій? {#can-i-rotate-the-device}

Так:

"Rotate the device to landscape"
"Rotate the device to portrait"

### Як працювати з гібридними застосунками? {#how-do-i-handle-hybrid-apps}

Для застосунків із webview можна перемикати контексти:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Чи можна виконувати мобільні команди Appium? {#can-i-execute-appium-mobile-commands}

Так! Використовуйте інструмент `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Натиснути BACK на Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Вибір елементів {#element-selection}

### Як AI-асистент знає, з яким елементом взаємодіяти? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Він використовує ресурс `wdio://session/current/elements` або, на мобільних пристроях і в Electron, інструмент `get_elements` для визначення інтерактивних елементів на сторінці/екрані. Кожен елемент має готові до використання селектори. У браузерах `snapshot` надає те саме представлення у вигляді дерева доступності з посиланнями (refs).

### Що робити, якщо на сторінці забагато елементів? {#what-if-there-are-too-many-elements-on-the-page}

Використовуйте пагінацію для роботи з великими списками елементів:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

Відповідь містить `total`, `showing` і `hasMore`, що допомагає переміщатися між елементами.

### Що робити, якщо Claude клацає не на той елемент? {#what-if-claude-clicks-the-wrong-element}

Можна бути конкретнішим:

-   Вкажіть точний текст: "Click the button that says 'Submit Order'"
-   Вкажіть селектор: "Click the element with selector #submit-btn"
-   Вкажіть accessibility ID: "Click the element with accessibility ID loginButton"

### Яка найкраща стратегія вибору селекторів для мобільних пристроїв? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (найкраще) — `~loginButton`
2. **Resource ID** (Android) — `id=login_button`
3. **Predicate String** (iOS) — `-ios predicate string:label == "Login"`
4. **XPath** (крайній випадок) — повільніше, але працює всюди

### Що таке дерево доступності і коли його використовувати? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Дерево доступності надає семантичну інформацію про елементи сторінки (ролі, імена, стани). У браузерах `snapshot` повертає його з посиланнями (refs). Використовуйте його, коли:
- Потрібно знайти елементи за текстом або за роллю доступності (button, link, textbox тощо)
- Потрібна детальна семантична інформація про елементи

`get_accessibility_tree` доступний лише для сесій Electron. Використовуйте його там для фільтрації за роллю:

"Get accessibility tree filtered to button and link roles"

## Керування сесіями {#session-management}

### Чи можна мати кілька сесій одночасно? {#can-i-have-multiple-sessions-at-once}

Так. Дайте кожній сесії ім'я (`name`) і запускайте додаткові сесії з `onExisting: "keep"`, щоб сесія за замовчуванням продовжувала працювати. Вказуйте цільову сесію за допомогою `session: "<name>"` у будь-якому інструменті. Результати з іменованої сесії починаються з `[session: <name> (<id8>)]`, коли ви звертаєтеся до неї або коли активних сесій більше однієї.

"Start a Firefox session named admin and keep the Chrome session running"

### Що відбувається після закриття сесії? {#what-happens-when-i-close-a-session}

Це залежить від типу сесії та налаштувань:

-   **Браузер:** Браузер повністю закривається
-   **Мобільний пристрій з `noReset: false`:** Застосунок завершує роботу
-   **Мобільний пристрій з `noReset: true` або без `appPath`:** Застосунок залишається відкритим (сесія від'єднується автоматично)

### Чи можна зберігати стан застосунку між сесіями? {#can-i-preserve-app-state-between-sessions}

Так! Використовуйте параметр `noReset`:

"Start my app with noReset enabled"

Це зберігає стан входу, налаштування та інші дані застосунку.

### У чому різниця між закриттям і від'єднанням? {#whats-the-difference-between-close-and-detach}

-   **Закриття:** Повністю завершує роботу браузера/застосунку
-   **Від'єднання:** Відключає автоматизацію, але браузер/застосунок продовжує працювати

Від'єднання корисне, коли ви хочете вручну перевірити стан після автоматизації.

### Моя сесія постійно завершується за тайм-аутом під час налагодження {#my-session-keeps-timing-out-during-debugging}

Збільште тайм-аут команд:

"Start my app with newCommandTimeout of 300 seconds"

За замовчуванням — 300 секунд. Для дуже тривалих сесій налагодження спробуйте 600 секунд.

## Усунення несправностей {#troubleshooting}

### Помилка "Session not found" {#session-not-found-error}

Це означає, що активної сесії немає. Спочатку запустіть сесію браузера або застосунку:

"Start Chrome and navigate to google.com"

### Помилка "Element not found" {#element-not-found-error}

Елемент може бути невидимим або мати інший селектор. Спробуйте:

1. Попросити Claude спочатку отримати всі видимі елементи
2. Вказати конкретніший селектор
3. Дочекатися повного завантаження сторінки/застосунку
4. Пошукати елементи за межами екрана: на мобільних пристроях або в Electron використовуйте `get_elements` з `inViewportOnly: false`. У браузерах `snapshot` не обмежується видимою областю, якщо ви не передасте `viewport: true`.

### Браузер не запускається {#browser-wont-start}

1. Переконайтеся, що цільовий браузер встановлено
2. Перевірте, чи не використовує інший процес порт налагодження (9222)
3. Спробуйте режим headless

### Не вдалося під'єднатися до Appium {#appium-connection-failed}

Це найпоширеніша проблема під час запуску мобільної автоматизації.

1. **Перевірте, чи запущено Appium**: `curl http://localhost:4723/status`
2. За потреби запустіть Appium: `appium`
3. Переконайтеся, що параметри під'єднання до Appium відповідають серверу (використовуйте `appiumConfig` у `start_session`)
4. Переконайтеся, що драйвери встановлено: `appium driver list --installed`

:::tip
MCP-сервер вимагає, щоб Appium був запущений перед стартом мобільних сесій. Обов'язково спочатку запустіть Appium:
```sh
appium
```
Майбутні версії можуть містити автоматичне керування сервісом Appium.
:::

### Симулятор iOS не запускається {#ios-simulator-wont-start}

1. Переконайтеся, що Xcode встановлено: `xcode-select --install`
2. Перегляньте доступні симулятори: `xcrun simctl list devices`
3. Перевірте наявність помилок конкретного симулятора в Console.app

### Емулятор Android не запускається {#android-emulator-wont-start}

1. Встановіть `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Перевірте емулятори: `emulator -list-avds`
3. Запустіть емулятор вручну: `emulator -avd <avd-name>`
4. Переконайтеся, що пристрій під'єднано: `adb devices`

### Знімки екрана не працюють {#screenshots-arent-working}

1. Для мобільних пристроїв переконайтеся, що сесія активна
2. Для браузера спробуйте іншу сторінку (деякі сторінки блокують знімки екрана)
3. Перевірте журнали Claude Desktop на наявність помилок

Знімки екрана автоматично стискаються до максимуму 1MB, тому великі знімки працюватимуть, але можуть мати нижчу якість.

## Продуктивність {#performance}

### Чому мобільна автоматизація повільна? {#why-is-mobile-automation-slow}

Мобільна автоматизація включає:
1. Мережеву взаємодію із сервером Appium
2. Взаємодію Appium з пристроєм/симулятором
3. Рендеринг і відповідь пристрою

Поради для швидшої автоматизації:
-   Використовуйте емулятори/симулятори замість реальних пристроїв під час розробки
-   Використовуйте accessibility ID замість XPath
-   Увімкніть `inViewportOnly: true` для виявлення елементів
-   Використовуйте пагінацію (`limit`), щоб зменшити використання токенів

### Як пришвидшити виявлення елементів? {#how-can-i-speed-up-element-detection}

MCP-сервер уже оптимізує виявлення елементів за допомогою парсингу XML-коду сторінки (2 HTTP-виклики проти 600+ для традиційних запитів елементів). Додаткові поради:

-   Встановіть `inViewportOnly: true`, щоб відфільтрувати елементи за межами екрана
-   Встановіть `includeContainers: false` (за замовчуванням)
-   Використовуйте `limit` і `offset` для пагінації на великих екранах
-   Використовуйте конкретні селектори замість пошуку всіх елементів

### Знімки екрана повільні або не вдаються {#screenshots-are-slow-or-failing}

Знімки екрана оптимізуються автоматично:
- Зменшуються, якщо більші за 2000px
- Стискаються, щоб не перевищувати 1MB
- Конвертуються в JPEG, якщо PNG завеликий

Ця оптимізація скорочує час обробки та гарантує, що Claude зможе обробити зображення.

## Обмеження {#limitations}

### Які поточні обмеження? {#what-are-the-current-limitations}

-   **Імена сесій:** Іменовані сесії існують лише під час роботи процесу сервера
-   **Підтримка iframe:** Iframe з того самого джерела підтримуються через `switch_frame`; iframe з інших джерел недоступні через обмеження безпеки браузера
-   **Завантаження файлів:** Безпосередньо через інструменти не підтримується
-   **Аудіо/відео:** Неможливо взаємодіяти з відтворенням медіа
-   **Розширення браузера:** Не підтримуються

### Чи можна використовувати це для продакшн-тестування? {#can-i-use-this-for-production-testing}

WebdriverIO MCP призначений для інтерактивної автоматизації за допомогою AI. Для продакшн-тестування в CI/CD розгляньте використання традиційного тест-раннера WebdriverIO з повним програмним контролем.

## Безпека {#security}

### Чи захищені мої дані? {#is-my-data-secure}

MCP-сервер працює локально на вашому комп'ютері. Уся автоматизація відбувається через локальні з'єднання з браузером/Appium. Жодні дані не надсилаються на зовнішні сервери, окрім тих, на які ви явно переходите.

Під час використання режиму HTTP-транспорту (`--http`) сервер за замовчуванням приймає з'єднання лише від `localhost`; використовуйте `--allowedHosts` і `--allowedOrigins` для керування доступом. Докладніше див. у розділі [Transport](./transport).

### Чи може Claude отримати доступ до моїх паролів? {#can-claude-access-my-passwords}

Claude може бачити вміст сторінки та взаємодіяти з елементами, але:
-   Паролі в полях `<input type="password">` приховані
-   Слід уникати автоматизації з конфіденційними обліковими даними
-   Використовуйте тестові облікові записи для автоматизації

## Участь у розробці {#contributing}

### Як я можу долучитися? {#how-can-i-contribute}

Відвідайте [репозиторій GitHub](https://github.com/webdriverio/mcp), щоб:
-   Повідомляти про помилки
-   Запитувати нові функції
-   Надсилати pull request-и

### Де можна отримати допомогу? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Документація WebdriverIO](https://webdriver.io/)