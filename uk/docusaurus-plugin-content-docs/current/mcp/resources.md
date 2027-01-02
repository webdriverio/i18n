---
id: resources
title: Ресурси
description: "Читайте поточний стан сесії, історію сесій та відомості про налаштування хмарних провайдерів через доступні лише для читання ресурси wdio:// сервера WebdriverIO MCP."
---

Ресурси MCP надають доступ лише для читання до поточного стану сесії. На відміну від інструментів, ресурси запитуються AI-моделлю на її розсуд; вони не виконують дій. Усі ресурси використовують схему URI `wdio://`.

## Коли використовувати ресурси, а коли інструменти {#when-to-use-resources-vs-tools}

- **Ресурси** — фоновий стан, який змінюється під час взаємодії: поточні елементи, знімок екрана, cookies, дерево доступності. Читайте їх перед виконанням дій, щоб зрозуміти, що відображається на екрані.
- **Інструменти** — дії, які змінюють стан: клік, навігація, встановлення значення.

Для пошуку елементів надавайте перевагу `wdio://session/current/elements` замість `get_screenshot`; цей ресурс повертає готові до використання селектори й витрачає значно менше токенів.

## Історія сесій {#session-history}

### `wdio://sessions` {#wdiosessions}

Індекс усіх сесій браузера та застосунків із метаданими та кількістю кроків.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

Журнал кроків у форматі JSON для поточної активної сесії. Містить усі записані кроки автоматизації з назвами інструментів, параметрами та мітками часу.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

Згенерований JavaScript-код WebdriverIO для поточної активної сесії. Автоматично генерується із записаних кроків. Вставте його у файл тесту WebdriverIO, щоб відтворити сесію.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

Журнал кроків для конкретної сесії за ID. Шаблон URI — замініть `{sessionId}` на ID із `wdio://sessions`.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

Згенерований JavaScript-код WebdriverIO для конкретної сесії за ID. Шаблон URI — замініть `{sessionId}` на ID із `wdio://sessions`.

## Поточний стан сторінки (поточна сесія) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

Інтерактивні елементи на поточній сторінці. Повертає готові до використання селектори, текст елементів та інформацію про видимість.

**Це основний ресурс для розуміння того, що відображається на екрані.** Читайте його перед кліком або введенням тексту. Він значно швидший і дешевший за знімок екрана.

Для розширеної фільтрації (лише область перегляду, контейнери, обмежувальні рамки, пагінація) використовуйте натомість інструмент `get_elements`.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

Дерево доступності для поточної сторінки. За замовчуванням повертає всі вузли з атрибутами ролі, імені, селектора та стану. Лише для браузера. На мобільних пристроях використовуйте `wdio://session/current/elements`.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

Для відфільтрованих результатів (за роллю, з пагінацією) використовуйте інструмент `get_accessibility_tree`. Він доступний лише для сесій Electron; у браузерах використовуйте `snapshot`.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

Знімок поточної сторінки або екрана як зображення, закодоване в base64. Автоматично змінює розмір (максимум 2000px) і стискається (максимум 1 МБ).

Використовуйте для візуальної перевірки або налагодження макета. Для пошуку елементів надавайте перевагу `wdio://session/current/elements`.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

Усі cookies для поточної сесії браузера.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

Усі відкриті вкладки браузера в поточній сесії. Лише для браузера.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

Використовуйте перед `switch_tab`, щоб знайти потрібний дескриптор або індекс.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

Доступні контексти автоматизації (NATIVE_APP, WEBVIEW). Лише для мобільних пристроїв.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

Поточний активний контекст автоматизації. Лише для мобільних пристроїв.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

Стан життєвого циклу застосунку для заданого bundle ID. Лише для мобільних пристроїв. Шаблон URI — замініть `{bundleId}` на bundle ID для iOS або назву пакета для Android.

Повертає одне з таких значень:
- `0` — не встановлено
- `1` — не запущено
- `2` — працює у фоновому режимі (призупинено)
- `3` — працює у фоновому режимі
- `4` — працює на передньому плані

Для виводу з назвами станів використовуйте натомість інструмент `get_app_state`.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

Поточне перевизначення геолокації пристрою, встановлене через `set_geolocation`.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

Журнали поточної сесії. Повертає повідомлення консолі браузера та винятки JavaScript (сесії Chromium), вивід logcat (Android) або журнали збоїв/syslog (iOS).

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

Необроблені capabilities, повернуті сервером WebDriver або Appium для поточної сесії. Використовуйте для налагодження; показує фактичні значення, які прийняв драйвер, включно зі значеннями за замовчуванням, застосованими хмарним провайдером або Appium.

## Хмарні провайдери {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

URL для завантаження, специфічний для платформи, та інструкції з налаштування демона для бінарного файлу BrowserStack Local. Прочитайте це перед використанням `tunnel: true` або `tunnel: "external"` з `provider: "browserstack"`; тут містяться точні команди для вашої ОС та архітектури.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

URL для завантаження, специфічний для платформи, та інструкції з налаштування демона для Sauce Connect Proxy. Прочитайте це перед використанням `tunnel: "external"` з `provider: "saucelabs"`; для `tunnel: true` SDK автоматично керує Sauce Connect.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

URL для завантаження, специфічний для платформи, та інструкції з налаштування демона для TestMu Tunnel. Потрібно лише для `tunnel: "external"` з `provider: "testmu"` — для `tunnel: true` SDK автоматично керує тунелем через `@lambdatest/node-tunnel`.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

URL для завантаження та інструкції з налаштування демона для TestingBot Tunnel. Тунель є кросплатформним Java JAR (потребує Java 11+). Потрібно лише для `tunnel: "external"` з `provider: "testingbot"` — для `tunnel: true` SDK автоматично керує тунелем через `testingbot-tunnel-launcher`.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## Документація WebdriverIO {#webdriverio-documentation}

Ресурси документації надають офіційну документацію WebdriverIO. Корпус завантажується з `https://webdriver.io/llms-full.txt` і кешується локально; `WDIO_MCP_CACHE_DIR` змінює розташування кешу. Використовуйте ці ресурси, коли фрагмента з `query_docs` недостатньо.

### `wdio://docs/index` {#wdiodocsindex}

Кожна сторінка документації у вигляді рядків, розділених табуляцією: заголовок, шлях до джерела та slug. Знайдіть тут точний заголовок перед пошуком через `query_docs`, а потім прочитайте сторінку через `wdio://docs/page/{slug}`. Сторінки без шляху на сайті документації пропускаються, оскільки вони є розділами сторінок сторонніх пакетів і не мають slug.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

Шаблон URI: замініть `{slug}` на slug із `wdio://docs/index`. Повертає сторінку у форматі markdown, обрізану до 40 000 символів із відповідною приміткою. Slug — це шлях до сторінки без початкового `/`, у якому кожен наступний `/` замінено на `~`. Наприклад, `/docs/appium.md` перетворюється на `docs~appium.md`. Для невідомого slug повертається повідомлення у вигляді звичайного тексту.