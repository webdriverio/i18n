---
id: selectors
title: Селектори
description: "Вибирайте селектори для пошуку елементів на вебсторінках і в мобільних застосунках під час автоматизації за допомогою MCP-сервера WebdriverIO."
---

MCP-сервер WebdriverIO підтримує кілька стратегій селекторів для пошуку елементів на вебсторінках і в мобільних застосунках.

:::info

Вичерпну документацію щодо селекторів, включно з усіма стратегіями селекторів WebdriverIO, дивіться в основному посібнику [Селектори](/docs/selectors). Ця сторінка зосереджена на селекторах, які найчастіше використовуються з MCP-сервером.

:::

## Веб-селектори {#web-selectors}

Для автоматизації браузера MCP-сервер підтримує всі стандартні селектори WebdriverIO. Найпоширеніші з них:

| Селектор | Приклад                        | Опис                                   |
| -------- | ------------------------------ | -------------------------------------- |
| CSS      | `#login-button`, `.submit-btn` | Стандартні CSS-селектори               |
| XPath    | `//button[@id='submit']`       | Вирази XPath                           |
| Text     | `button=Submit`, `a*=Click`    | Текстові селектори WebdriverIO         |
| ARIA     | `aria/Submit Button`           | Селектори за доступною назвою          |
| Test ID  | `[data-testid="submit"]`       | Рекомендовано для тестування           |

Детальні приклади та найкращі практики дивіться в документації [Селектори](/docs/selectors).

## Мобільні селектори {#mobile-selectors}

Мобільні селектори працюють як на платформі iOS, так і на Android через Appium.

### Accessibility ID (рекомендовано) {#accessibility-id-recommended}

Accessibility ID — це **найнадійніший кросплатформний селектор**. Вони працюють як на iOS, так і на Android і залишаються стабільними між оновленнями застосунку.

```text
# Синтаксис
~accessibilityId

# Приклади
~loginButton
~submitForm
~usernameField
```

:::tip Найкраща практика
Завжди надавайте перевагу accessibility ID, коли вони доступні. Вони забезпечують:
- Кросплатформну сумісність (iOS + Android)
- Стабільність при змінах інтерфейсу
- Кращу підтримуваність тестів
- Покращену доступність вашого застосунку
:::

### Селектори Android {#android-selectors}

#### UiAutomator {#uiautomator}

Селектори UiAutomator є потужними та швидкими для Android.

```text
# За текстом
android=new UiSelector().text("Login")

# За частковим текстом
android=new UiSelector().textContains("Log")

# За Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# За назвою класу
android=new UiSelector().className("android.widget.Button")

# За описом (Accessibility)
android=new UiSelector().description("Login button")

# Комбіновані умови
android=new UiSelector().className("android.widget.Button").text("Login")

# Прокручуваний контейнер
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID забезпечують стабільну ідентифікацію елементів на Android.

```text
# Повний Resource ID
id=com.example.app:id/login_button

# Частковий ID (пакет застосунку визначається автоматично)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath працює на Android, але повільніше за UiAutomator.

```text
# За класом і текстом
//android.widget.Button[@text='Login']

# За Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# За Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Ієрархічний
//android.widget.LinearLayout/android.widget.Button[1]
```

### Селектори iOS {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate String є швидкими та потужними для автоматизації iOS.

```text
# За міткою
-ios predicate string:label == "Login"

# За частковою міткою
-ios predicate string:label CONTAINS "Log"

# За ім'ям
-ios predicate string:name == "loginButton"

# За типом
-ios predicate string:type == "XCUIElementTypeButton"

# За значенням
-ios predicate string:value == "ON"

# Комбіновані умови
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Видимість
-ios predicate string:label == "Login" AND visible == 1

# Без урахування регістру
-ios predicate string:label ==[c] "login"
```

**Оператори предикатів:**

| Оператор     | Опис                        |
| ------------ | --------------------------- |
| `==`         | Дорівнює                    |
| `!=`         | Не дорівнює                 |
| `CONTAINS`   | Містить підрядок            |
| `BEGINSWITH` | Починається з               |
| `ENDSWITH`   | Закінчується на             |
| `LIKE`       | Збіг за шаблоном (wildcard) |
| `MATCHES`    | Збіг за регулярним виразом  |
| `AND`        | Логічне І                   |
| `OR`         | Логічне АБО                 |

#### Class Chain {#class-chain}

iOS Class Chain забезпечують ієрархічний пошук елементів із гарною продуктивністю.

```text
# Прямий нащадок
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Будь-який нащадок
-ios class chain:**/XCUIElementTypeButton

# За індексом
-ios class chain:**/XCUIElementTypeCell[3]

# У поєднанні з предикатом
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Ієрархічний
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Останній елемент
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath працює на iOS, але повільніше за predicate string.

```text
# За типом і міткою
//XCUIElementTypeButton[@label='Login']

# За ім'ям
//XCUIElementTypeTextField[@name='username']

# За значенням
//XCUIElementTypeSwitch[@value='1']

# Ієрархічний
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Кросплатформна стратегія селекторів {#cross-platform-selector-strategy}

Під час написання тестів, які мають працювати як на iOS, так і на Android, дотримуйтеся такого порядку пріоритетів:

### 1. Accessibility ID (найкраще) {#1-accessibility-id-best}

```text
# Працює на обох платформах
~loginButton
```

### 2. Платформоспецифічні селектори з умовною логікою {#2-platform-specific-with-conditional-logic}

Коли accessibility ID недоступні, використовуйте платформоспецифічні селектори:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (крайній випадок) {#3-xpath-last-resort}

XPath працює на обох платформах, але з різними типами елементів:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Довідник типів елементів {#element-types-reference}

### Типи елементів Android {#android-element-types}

| Тип                           | Опис                      |
| ----------------------------- | ------------------------- |
| `android.widget.Button`       | Кнопка                    |
| `android.widget.EditText`     | Поле введення тексту      |
| `android.widget.TextView`     | Текстова мітка            |
| `android.widget.ImageView`    | Зображення                |
| `android.widget.ImageButton`  | Кнопка-зображення         |
| `android.widget.CheckBox`     | Прапорець                 |
| `android.widget.RadioButton`  | Перемикач (радіокнопка)   |
| `android.widget.Switch`       | Перемикач                 |
| `android.widget.Spinner`      | Випадний список           |
| `android.widget.ListView`     | Список                    |
| `android.widget.RecyclerView` | Recycler view             |
| `android.widget.ScrollView`   | Прокручуваний контейнер   |

### Типи елементів iOS {#ios-element-types}

| Тип                              | Опис                  |
| -------------------------------- | --------------------- |
| `XCUIElementTypeButton`          | Кнопка                |
| `XCUIElementTypeTextField`       | Поле введення тексту  |
| `XCUIElementTypeSecureTextField` | Поле введення пароля  |
| `XCUIElementTypeStaticText`      | Текстова мітка        |
| `XCUIElementTypeImage`           | Зображення            |
| `XCUIElementTypeSwitch`          | Перемикач             |
| `XCUIElementTypeSlider`          | Повзунок              |
| `XCUIElementTypePicker`          | Барабан вибору        |
| `XCUIElementTypeTable`           | Таблиця               |
| `XCUIElementTypeCell`            | Комірка таблиці       |
| `XCUIElementTypeCollectionView`  | Collection view       |
| `XCUIElementTypeScrollView`      | Прокручуване подання  |

## Найкращі практики {#best-practices}

### Варто {#do}

- **Використовуйте accessibility ID** для стабільних кросплатформних селекторів
- **Додавайте атрибути data-testid** до вебелементів для тестування
- **Використовуйте resource ID** на Android, коли accessibility ID недоступні
- **Надавайте перевагу predicate string** над XPath на iOS
- **Робіть селектори простими** та конкретними

### Не варто {#dont}

- **Уникайте довгих виразів XPath** — вони повільні та крихкі
- **Не покладайтеся на індекси** для динамічних списків
- **Уникайте текстових селекторів** для локалізованих застосунків
- **Не використовуйте абсолютний XPath** (що починається від кореня)

### Приклади хороших і поганих селекторів {#examples-of-good-vs-bad-selectors}

```text
# Добре — стабільний accessibility ID
~loginButton

# Погано — крихкий XPath з індексами
//div[3]/form/button[2]

# Добре — конкретний CSS з test ID
[data-testid="submit-button"]

# Погано — клас, який може змінитися
.btn-primary-lg-v2

# Добре — UiAutomator з resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Погано — текст, який може бути локалізовано
android=new UiSelector().text("Submit")
```

## Налагодження селекторів {#debugging-selectors}

### Веб (Chrome DevTools) {#web-chrome-devtools}

1. Відкрийте Chrome DevTools (F12)
2. Використовуйте панель Elements для інспектування елементів
3. Клацніть правою кнопкою миші на елементі → Copy → Copy selector
4. Перевірте селектори в Console: `document.querySelector('your-selector')`

### Мобільні (Appium Inspector) {#mobile-appium-inspector}

1. Запустіть Appium Inspector
2. Підключіться до вашої запущеної сесії
3. Клацайте на елементи, щоб побачити всі доступні атрибути
4. Використовуйте функцію «Search for element» для перевірки селекторів

### Використання `get_elements` {#using-get_elements}

У сесіях iOS, Android та Electron інструмент `get_elements` повертає кілька стратегій селекторів для кожного елемента:

```text
Ask: "Get all visible elements on the screen"
```

Це повертає елементи із заздалегідь згенерованими селекторами, які можна використовувати безпосередньо.

#### Розширені параметри {#advanced-options}

Для більшого контролю над виявленням елементів:

```text
# Отримати елементи з їхніми координатами для налагодження розмітки
Get visible elements with includeBounds enabled

# Отримати наступні 20 елементів (пагінація)
Get visible elements with limit 20 and offset 20

# Включити контейнери розмітки для налагодження
Get visible elements with includeContainers enabled
```

Відповідь розбита на сторінки: це об'єкт із полями `total`, `showing`, `hasMore` та `elements`, закодований у форматі TOON, а не JSON.

### Використання `snapshot` (браузер) {#using-snapshot-browser}

У браузерах `get_elements` недоступний, тому використовуйте `snapshot`. Він повертає сторінку у вигляді дерева доступності з посиланнями (refs), наприклад `button "Save" [ref=e3]`. Передайте ref до `click_element`, `set_value` або `select_option`, або кілька refs до `perform_actions`.

```text
# Інтерактивні елементи (за замовчуванням)
Take a snapshot

# Лише частини сторінки, що містять "Save"
Take a snapshot with find "Save"

# Включити текст, а також інтерактивні елементи
Take a snapshot with full enabled
```

### Використання `get_accessibility_tree` (сесії Electron) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` доступний лише для сесій Electron. Він фільтрує за ARIA-роллю та підтримує пагінацію:

```text
# Отримати всі іменовані вузли дерева доступності
Get accessibility tree

# Відфільтрувати лише кнопки та посилання
Get accessibility tree filtered to button and link roles

# Отримати наступну сторінку результатів
Get accessibility tree with limit 50 and offset 50
```