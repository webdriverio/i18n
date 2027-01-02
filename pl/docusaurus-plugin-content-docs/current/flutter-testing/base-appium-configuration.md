---
id: base-appium-configuration
title: Podstawowa konfiguracja Appium
description: "Zainstaluj usługę Appium i pakiet Flutter finder oraz skonfiguruj podstawowe ustawienia Appium do testowania aplikacji Flutter za pomocą WebdriverIO."
---

WebdriverIO wykorzystuje Appium do uruchamiania testów na emulatorach mobilnych, symulatorach i rzeczywistych urządzeniach. `@wdio/appium-service` automatycznie zarządza cyklem życia serwera Appium podczas wykonywania testów.

Ogólne informacje o konfiguracji Appium i opcjach capabilities znajdziesz w [dokumentacji usługi Appium](https://webdriver.io/docs/appium-service/).

## Instalowanie zależności

Aby testować aplikacje Flutter, zainstaluj usługę Appium oraz pakiet Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Instalowanie Appium Flutter Driver

Appium Flutter Driver (`appium-flutter-driver`) możesz zainstalować na jeden z dwóch sposobów:

#### Opcja 1: Jako zależność deweloperska (zalecane dla CI/CD)

Dodanie sterownika bezpośrednio do `devDependencies` gwarantuje, że wszyscy członkowie zespołu oraz potoki CI/CD będą mieli sterownik zainstalowany automatycznie, bez konieczności wykonywania dodatkowych kroków konfiguracyjnych:

```bash
npm install --save-dev appium-flutter-driver
```

> Możesz również zainstalować wszystkie wymagane pakiety jednocześnie za pomocą jednego polecenia:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### Opcja 2: Przez Appium CLI (konfiguracja lokalna)

Alternatywnie możesz zainstalować sterownik lokalnie w swoim środowisku Appium za pomocą Appium CLI:

```bash
npx appium driver install flutter
```

### Przegląd pakietów

Te pakiety zapewniają:
- **`@wdio/appium-service` i `appium`**: Uruchamiają serwer Appium i zarządzają nim podczas wykonywania testów.
- **`appium-flutter-driver`**: Sterownik Appium odpowiedzialny za komunikację z rozszerzeniem testowym Fluttera.
- **`appium-flutter-finder`**: Biblioteka pomocnicza udostępniająca strategie lokalizatorów specyficzne dla Fluttera (`byValueKey`, `byText`, `byTooltip`).