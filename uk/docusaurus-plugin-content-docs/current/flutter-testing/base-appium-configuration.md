---
id: base-appium-configuration
title: Базова конфігурація Appium
description: "Встановіть сервіс Appium і пакет Flutter finder та налаштуйте базову конфігурацію Appium для тестування Flutter-застосунків за допомогою WebdriverIO."
---

WebdriverIO використовує Appium для запуску тестів на мобільних емуляторах, симуляторах і реальних пристроях. `@wdio/appium-service` автоматично керує життєвим циклом сервера Appium під час виконання тестів.

Загальні відомості про налаштування Appium та параметри capabilities див. у [документації Appium Service](https://webdriver.io/docs/appium-service/).

## Встановлення залежностей {#installing-dependencies}

Щоб тестувати Flutter-застосунки, встановіть сервіс Appium і пакет Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Встановлення Appium Flutter Driver {#installing-the-appium-flutter-driver}

Встановити Appium Flutter Driver (`appium-flutter-driver`) можна одним із двох способів:

#### Варіант 1: як dev-залежність (рекомендовано для CI/CD) {#option-1-as-a-dev-dependency-recommended-for-cicd}

Додавання драйвера безпосередньо до `devDependencies` гарантує, що всі учасники команди та CI/CD-пайплайни матимуть встановлений драйвер автоматично, без додаткових кроків налаштування:

```bash
npm install --save-dev appium-flutter-driver
```

> Ви також можете встановити всі необхідні пакети разом однією командою:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### Варіант 2: через Appium CLI (локальне налаштування) {#option-2-via-appium-cli-local-setup}

Як альтернативу, ви можете встановити драйвер локально у своє середовище Appium за допомогою Appium CLI:

```bash
npx appium driver install flutter
```

### Огляд пакетів {#package-overview}

Ці пакети забезпечують:
- **`@wdio/appium-service` і `appium`**: запускають сервер Appium і керують ним під час виконання тестів.
- **`appium-flutter-driver`**: драйвер Appium, який відповідає за взаємодію з тестовим розширенням Flutter.
- **`appium-flutter-finder`**: допоміжна бібліотека, що надає специфічні для Flutter стратегії пошуку елементів (`byValueKey`, `byText`, `byTooltip`).