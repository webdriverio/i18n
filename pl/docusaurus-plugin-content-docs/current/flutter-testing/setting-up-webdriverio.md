---
id: setting-up-webdriverio
title: Konfiguracja WebdriverIO w Twoim środowisku
description: "Skonfiguruj wdio.conf.ts i capabilities Appium, aby uruchomić aplikację Flutter za pomocą Appium Flutter Driver na Androidzie i iOS."
---

Plik `wdio.conf.ts` to główny plik konfiguracyjny każdego projektu WebdriverIO. To tutaj definiujesz, gdzie uruchamiane są testy, jakich frameworków testowych używać, a także niezbędne `capabilities`, dzięki którym Appium może poprawnie zainicjalizować aplikację Flutter.

:::warning
`appium-flutter-driver` działa inaczej niż tradycyjne natywne sterowniki (takie jak `UiAutomator2` czy `XCUITest`). Komunikuje się z rozszerzeniem testowym Fluttera (`flutter_driver`) za pomocą niestandardowego protokołu. Z tego powodu standardowe natywne polecenia automatyzacji mogą działać inaczej lub bezwzględnie wymagać użycia `appium-flutter-finder`.

Aby w pełni zrozumieć ograniczenia, obsługiwane polecenia i rozszerzenia protokołu, zapoznaj się z oficjalnym repozytorium narzędzia: [Appium Flutter Driver na GitHubie](https://github.com/appium/appium-flutter-driver).
:::

### Konfiguracja capabilities (Android i iOS) {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... pozostałe konfiguracje wdio.conf.ts (runner, specs itp.)
    

    services: [
        ['appium', {
            // WebdriverIO zarządza cyklem życia serwera Appium
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // KONFIGURACJA ANDROID
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // Wymusza użycie sterownika Flutter
            'appium:deviceName': 'Android_Emulator', // Nazwa skonfigurowanego emulatora lub rzeczywistego urządzenia
            // UWAGA DOTYCZĄCA ŚCIEŻKI (zobacz poniższą notatkę o systemach operacyjnych)
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // KONFIGURACJA IOS (wymaga macOS)
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // Wymusza użycie sterownika Flutter
            'appium:deviceName': 'iPhone Simulator', // Nazwa symulatora iOS lub rzeczywistego urządzenia
            'appium:platformVersion': '17.2', // Zmień na docelową wersję systemu
            // UWAGA DOTYCZĄCA ŚCIEŻKI (zobacz poniższą notatkę o systemach operacyjnych)
            // Użyj .app dla symulatora iOS lub .ipa dla rzeczywistych urządzeń iOS
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... reszta konfiguracji
};
```

### Ważne uwagi dotyczące ścieżek plików (appium:app) {#important-observations-on-file-paths-appium}

Definiowanie ścieżki do binarnego pliku aplikacji (`.apk` dla Androida, `.app` lub `.ipa` dla iOS) we właściwości `appium:app` wymaga szczególnej uwagi w zależności od systemu operacyjnego i środowiska docelowego:

- **W systemie Windows**: System operacyjny używa ukośników wstecznych (`\`) w ścieżkach katalogów. Podając ścieżkę do pliku `.apk` w systemie Windows, pamiętaj o zmianie znaczenia (escape) ukośników wstecznych w pliku konfiguracyjnym (np. `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`) lub konsekwentnie używaj ukośników (`/`), które są poprawnie interpretowane przez Node.js.
- **W systemach macOS / Linux**: Używane są standardowe ścieżki z ukośnikami (`/`). Pamiętaj, że kompilacje iOS (`.app` dla symulatora lub `.ipa` dla rzeczywistych urządzeń) można budować wyłącznie w środowisku macOS.
- **Symulator iOS a rzeczywiste urządzenia**: Używaj pakietów `.app` podczas uruchamiania testów na symulatorze iOS oraz podpisanych pakietów `.ipa` podczas uruchamiania testów na fizycznych urządzeniach iOS.
- **Ścieżki bezwzględne a względne**: Zdecydowanie zaleca się używanie ścieżek względnych rozpoczynających się od katalogu głównego projektu (z użyciem `./`), aby zagwarantować przenośność między różnymi maszynami deweloperskimi i środowiskami ciągłej integracji (CI).