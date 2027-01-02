---
id: faq
title: Часто задаваемые вопросы
description: "Ответы на распространённые вопросы об установке, использовании и устранении неполадок MCP-сервера WebdriverIO для автоматизации браузеров и мобильных приложений."
---

Часто задаваемые вопросы о WebdriverIO MCP.

## Общие вопросы {#general}

### Что такое MCP? {#what-is-mcp}

MCP (Model Context Protocol) — это открытый протокол, который позволяет ИИ-ассистентам, таким как Claude, взаимодействовать с внешними инструментами и сервисами. WebdriverIO MCP реализует этот протокол, предоставляя возможности автоматизации браузеров и мобильных приложений для Claude Desktop и Claude Code.

### Что можно автоматизировать с помощью WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Вы можете автоматизировать:
-   **Десктопные браузеры** (Chrome, Firefox, Edge, Safari) — навигация, клики, ввод текста, скриншоты
-   **iOS-приложения** — на симуляторах или реальных устройствах
-   **Android-приложения** — на эмуляторах или реальных устройствах
-   **Гибридные приложения** — переключение между нативным и веб-контекстами
-   **Облачные устройства** — через облачные сервисы устройств BrowserStack, Sauce Labs, TestMu, TestingBot и Digital.ai

### Нужно ли мне писать код? {#do-i-need-to-write-code}

Нет! В этом и заключается главное преимущество MCP. Вы можете описать, что хотите сделать, на естественном языке, а Claude использует подходящие инструменты для выполнения задачи.

**Примеры запросов:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## Установка и настройка {#installation--setup}

### Как установить WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Устанавливать его отдельно не нужно. MCP-сервер запускается автоматически через npx, когда вы настраиваете его в своей среде. Добавьте это в конфигурацию:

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

### Где находится файл конфигурации Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Нужен ли Appium для автоматизации браузера? {#do-i-need-appium-for-browser-automation}

Нет. Для автоматизации браузера требуется только установленный целевой браузер. WebdriverIO автоматически управляет драйверами.

### Нужен ли Appium для мобильной автоматизации? {#do-i-need-appium-for-mobile-automation}

Да. Для мобильной автоматизации требуется:
1. Запущенный сервер Appium (`npm install -g appium && appium`)
2. Установленные драйверы платформ (`appium driver install xcuitest` для iOS, `appium driver install uiautomator2` для Android)
3. Соответствующие инструменты разработки (Xcode для iOS, Android SDK для Android)

## Автоматизация браузера {#browser-automation}

### Какие браузеры поддерживаются? {#which-browsers-are-supported}

Поддерживаются Chrome, Firefox, Edge и Safari. Используйте параметр `browser` в `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Можно ли запустить браузер в headless-режиме? {#can-i-run-the-browser-in-headless-mode}

Да. Headless-режим используется по умолчанию (`headless: true`). Попросите Claude запустить браузер в режиме с интерфейсом, если хотите его видеть:

"Start Chrome in headed mode (not headless)"

### Можно ли задать размер окна браузера? {#can-i-set-the-browser-window-size}

Да. Вы можете указать размеры при запуске браузера:

"Start Chrome with a window size of 1920x1080"

Поддерживаемые размеры: ширина 400–3840 пикселей, высота 400–2160 пикселей. По умолчанию — 1280×800.

### Можно ли запустить браузер и перейти на страницу за один шаг? {#can-i-start-the-browser-and-navigate-in-one-step}

Да! Используйте параметр `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

Это эффективнее, чем запускать браузер и затем выполнять переход отдельно.

### Как делать скриншоты? {#how-do-i-take-screenshots}

Просто попросите:

"Take a screenshot of the current page"

Скриншоты автоматически оптимизируются:
- Масштабируются до максимального размера 2000px
- Сжимаются до максимального размера файла 1 МБ
- Формат: PNG или JPEG (выбирается автоматически для оптимального качества)

### Можно ли взаимодействовать с iframe? {#can-i-interact-with-iframes}

Да. Используйте инструмент `switch_frame`, чтобы переключиться в iframe по CSS- или XPath-селектору. Последующие инструменты работают внутри выбранного фрейма, пока вы не переключитесь обратно. Не указывайте селектор, чтобы вернуться к фрейму верхнего уровня. Iframe должны иметь тот же источник (origin), что и основная страница.

### Можно ли выполнять собственный JavaScript? {#can-i-execute-custom-javascript}

Да! Используйте инструмент `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### Можно ли подключиться к существующей сессии Chrome? {#can-i-attach-to-an-existing-chrome-session}

Да. Сначала используйте `launch_chrome` (открывает Chrome с удалённой отладкой), затем `start_session` с `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### Можно ли работать с несколькими вкладками? {#can-i-work-with-multiple-tabs}

Да. Используйте `get_tabs`, чтобы получить список открытых вкладок, и `switch_tab`, чтобы переключиться на нужную:

"Get all open tabs"
"Switch to the tab at index 1"

## Мобильная автоматизация {#mobile-automation}

### Как запустить сессию iOS или Android? {#how-do-i-start-an-ios-or-android-session}

Используйте `start_session` с соответствующей платформой:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

Или для уже установленного приложения:

"Start the app with noReset enabled on the iPhone 15 simulator"

### Можно ли тестировать на реальных устройствах? {#can-i-test-on-real-devices}

Да! Для реальных устройств понадобится UDID устройства:

-   **iOS:** Подключите устройство, откройте Finder, нажмите на устройство, затем нажмите на серийный номер, чтобы увидеть UDID
-   **Android:** Выполните `adb devices` в терминале

Затем попросите:

"Start my iOS app on the real device with UDID abc123..."

### Как обрабатывать диалоги разрешений? {#how-do-i-handle-permission-dialogs}

По умолчанию разрешения предоставляются автоматически (`autoGrantPermissions: true`). Если нужно протестировать сценарии с запросом разрешений, это можно отключить:

"Start my app without automatically granting permissions"

### Какие жесты поддерживаются? {#what-gestures-are-supported}

-   **Тап:** Нажатие на элементы или координаты (`tap_element`)
-   **Свайп:** Свайп вверх, вниз, влево или вправо (`swipe`)
-   **Перетаскивание:** Перетаскивание от одного элемента к другому или к координатам (`drag_and_drop`)

`long_press` не является инструментом. Выполните команду Appium `mobile:` для долгого нажатия через `execute_script`.

### Как прокручивать в мобильных приложениях? {#how-do-i-scroll-in-mobile-apps}

Используйте жесты свайпа:

"Swipe up to scroll down"
"Swipe down to scroll up"

### Можно ли поворачивать устройство? {#can-i-rotate-the-device}

Да:

"Rotate the device to landscape"
"Rotate the device to portrait"

### Как работать с гибридными приложениями? {#how-do-i-handle-hybrid-apps}

Для приложений с webview можно переключать контексты:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Можно ли выполнять мобильные команды Appium? {#can-i-execute-appium-mobile-commands}

Да! Используйте инструмент `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Нажать BACK на Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Выбор элементов {#element-selection}

### Как ИИ-ассистент понимает, с каким элементом взаимодействовать? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Он использует ресурс `wdio://session/current/elements` или, на мобильных платформах и в Electron, инструмент `get_elements` для определения интерактивных элементов на странице/экране. Каждый элемент поставляется с готовыми к использованию селекторами. В браузерах `snapshot` предоставляет то же представление в виде дерева доступности со ссылками (refs).

### Что делать, если на странице слишком много элементов? {#what-if-there-are-too-many-elements-on-the-page}

Используйте пагинацию для работы с большими списками элементов:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

Ответ содержит `total`, `showing` и `hasMore`, что помогает перемещаться по элементам.

### Что делать, если Claude нажимает не на тот элемент? {#what-if-claude-clicks-the-wrong-element}

Можно указать точнее:

-   Укажите точный текст: "Click the button that says 'Submit Order'"
-   Укажите селектор: "Click the element with selector #submit-btn"
-   Укажите accessibility ID: "Click the element with accessibility ID loginButton"

### Какая стратегия выбора селекторов лучше всего подходит для мобильных приложений? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (лучший вариант) — `~loginButton`
2. **Resource ID** (Android) — `id=login_button`
3. **Predicate String** (iOS) — `-ios predicate string:label == "Login"`
4. **XPath** (крайний случай) — медленнее, но работает везде

### Что такое дерево доступности и когда его использовать? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Дерево доступности предоставляет семантическую информацию об элементах страницы (роли, имена, состояния). В браузерах `snapshot` возвращает его со ссылками (refs). Используйте его, когда:
- Нужно найти элементы по тексту или по роли доступности (button, link, textbox и т. д.)
- Нужна подробная семантическая информация об элементах

`get_accessibility_tree` доступен только для сессий Electron. Используйте его там для фильтрации по ролям:

"Get accessibility tree filtered to button and link roles"

## Управление сессиями {#session-management}

### Можно ли иметь несколько сессий одновременно? {#can-i-have-multiple-sessions-at-once}

Да. Задайте каждой сессии имя через `name` и запускайте дополнительные сессии с `onExisting: "keep"`, чтобы сессия по умолчанию продолжала работать. Чтобы обратиться к конкретной сессии, укажите `session: "<name>"` в любом инструменте. Результаты из именованной сессии начинаются с `[session: <name> (<id8>)]`, когда вы обращаетесь к ней или когда активно более одной сессии.

"Start a Firefox session named admin and keep the Chrome session running"

### Что происходит при закрытии сессии? {#what-happens-when-i-close-a-session}

Это зависит от типа сессии и настроек:

-   **Браузер:** Браузер полностью закрывается
-   **Мобильное приложение с `noReset: false`:** Приложение завершается
-   **Мобильное приложение с `noReset: true` или без `appPath`:** Приложение остаётся открытым (сессия автоматически отключается)

### Можно ли сохранять состояние приложения между сессиями? {#can-i-preserve-app-state-between-sessions}

Да! Используйте параметр `noReset`:

"Start my app with noReset enabled"

Это сохраняет состояние входа, настройки и другие данные приложения.

### В чём разница между закрытием и отключением? {#whats-the-difference-between-close-and-detach}

-   **Закрытие (close):** Полностью завершает работу браузера/приложения
-   **Отключение (detach):** Прекращает автоматизацию, но оставляет браузер/приложение запущенным

Отключение полезно, если вы хотите вручную изучить состояние после автоматизации.

### Моя сессия постоянно завершается по тайм-ауту во время отладки {#my-session-keeps-timing-out-during-debugging}

Увеличьте тайм-аут команд:

"Start my app with newCommandTimeout of 300 seconds"

По умолчанию — 300 секунд. Для очень долгих сессий отладки попробуйте 600 секунд.

## Устранение неполадок {#troubleshooting}

### Ошибка "Session not found" {#session-not-found-error}

Это означает, что активной сессии нет. Сначала запустите сессию браузера или приложения:

"Start Chrome and navigate to google.com"

### Ошибка "Element not found" {#element-not-found-error}

Элемент может быть невидимым или иметь другой селектор. Попробуйте:

1. Попросить Claude сначала получить все видимые элементы
2. Указать более конкретный селектор
3. Дождаться полной загрузки страницы/приложения
4. Поискать элементы за пределами экрана: на мобильных платформах или в Electron используйте `get_elements` с `inViewportOnly: false`. В браузерах `snapshot` не ограничивается областью просмотра, если вы не передаёте `viewport: true`.

### Браузер не запускается {#browser-wont-start}

1. Убедитесь, что целевой браузер установлен
2. Проверьте, не использует ли другой процесс порт отладки (9222)
3. Попробуйте headless-режим

### Не удалось подключиться к Appium {#appium-connection-failed}

Это самая распространённая проблема при запуске мобильной автоматизации.

1. **Убедитесь, что Appium запущен**: `curl http://localhost:4723/status`
2. При необходимости запустите Appium: `appium`
3. Проверьте, что параметры подключения к Appium соответствуют серверу (используйте `appiumConfig` в `start_session`)
4. Убедитесь, что драйверы установлены: `appium driver list --installed`

:::tip
MCP-серверу требуется запущенный Appium перед началом мобильных сессий. Обязательно сначала запустите Appium:
```sh
appium
```
В будущих версиях может появиться автоматическое управление сервисом Appium.
:::

### Симулятор iOS не запускается {#ios-simulator-wont-start}

1. Убедитесь, что Xcode установлен: `xcode-select --install`
2. Выведите список доступных симуляторов: `xcrun simctl list devices`
3. Проверьте наличие ошибок конкретного симулятора в Console.app

### Эмулятор Android не запускается {#android-emulator-wont-start}

1. Задайте `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Проверьте эмуляторы: `emulator -list-avds`
3. Запустите эмулятор вручную: `emulator -avd <avd-name>`
4. Убедитесь, что устройство подключено: `adb devices`

### Скриншоты не работают {#screenshots-arent-working}

1. Для мобильных платформ убедитесь, что сессия активна
2. Для браузера попробуйте другую страницу (некоторые страницы блокируют скриншоты)
3. Проверьте логи Claude Desktop на наличие ошибок

Скриншоты автоматически сжимаются до максимум 1 МБ, поэтому большие скриншоты будут работать, но могут иметь более низкое качество.

## Производительность {#performance}

### Почему мобильная автоматизация работает медленно? {#why-is-mobile-automation-slow}

Мобильная автоматизация включает:
1. Сетевое взаимодействие с сервером Appium
2. Взаимодействие Appium с устройством/симулятором
3. Отрисовку и отклик устройства

Советы для ускорения автоматизации:
-   Используйте эмуляторы/симуляторы вместо реальных устройств при разработке
-   Используйте accessibility ID вместо XPath
-   Включите `inViewportOnly: true` для обнаружения элементов
-   Используйте пагинацию (`limit`), чтобы сократить расход токенов

### Как ускорить обнаружение элементов? {#how-can-i-speed-up-element-detection}

MCP-сервер уже оптимизирует обнаружение элементов с помощью разбора XML-исходника страницы (2 HTTP-запроса против 600+ при традиционных запросах элементов). Дополнительные советы:

-   Установите `inViewportOnly: true`, чтобы отфильтровать элементы за пределами экрана
-   Установите `includeContainers: false` (по умолчанию)
-   Используйте `limit` и `offset` для пагинации на больших экранах
-   Используйте конкретные селекторы вместо поиска всех элементов

### Скриншоты создаются медленно или с ошибками {#screenshots-are-slow-or-failing}

Скриншоты автоматически оптимизируются:
- Уменьшаются, если их размер превышает 2000px
- Сжимаются, чтобы не превышать 1 МБ
- Конвертируются в JPEG, если PNG слишком большой

Такая оптимизация сокращает время обработки и гарантирует, что Claude сможет обработать изображение.

## Ограничения {#limitations}

### Каковы текущие ограничения? {#what-are-the-current-limitations}

-   **Имена сессий:** Именованные сессии существуют только пока работает процесс сервера
-   **Поддержка iframe:** Iframe с тем же источником поддерживаются через `switch_frame`; iframe с другим источником недоступны из-за ограничений безопасности браузера
-   **Загрузка файлов:** Не поддерживается напрямую через инструменты
-   **Аудио/видео:** Невозможно взаимодействовать с воспроизведением медиа
-   **Расширения браузера:** Не поддерживаются

### Можно ли использовать это для продакшн-тестирования? {#can-i-use-this-for-production-testing}

WebdriverIO MCP предназначен для интерактивной автоматизации с помощью ИИ. Для продакшн-тестирования в CI/CD рассмотрите использование традиционного тест-раннера WebdriverIO с полным программным управлением.

## Безопасность {#security}

### Защищены ли мои данные? {#is-my-data-secure}

MCP-сервер работает локально на вашем компьютере. Вся автоматизация выполняется через локальные подключения к браузеру/Appium. Никакие данные не отправляются на внешние серверы, кроме тех, на которые вы явно переходите.

При использовании режима HTTP-транспорта (`--http`) сервер по умолчанию принимает подключения только с `localhost`; используйте `--allowedHosts` и `--allowedOrigins` для управления доступом. Подробнее см. [Transport](./transport).

### Может ли Claude получить доступ к моим паролям? {#can-claude-access-my-passwords}

Claude может видеть содержимое страницы и взаимодействовать с элементами, однако:
-   Пароли в полях `<input type="password">` скрыты
-   Следует избегать автоматизации с использованием конфиденциальных учётных данных
-   Используйте тестовые учётные записи для автоматизации

## Участие в разработке {#contributing}

### Как я могу внести вклад? {#how-can-i-contribute}

Посетите [репозиторий на GitHub](https://github.com/webdriverio/mcp), чтобы:
-   Сообщать об ошибках
-   Предлагать новые функции
-   Отправлять pull request'ы

### Где получить помощь? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Документация WebdriverIO](https://webdriver.io/)