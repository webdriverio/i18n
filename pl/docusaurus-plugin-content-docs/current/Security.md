---
id: security
title: Bezpieczeństwo
description: "Chroń wrażliwe dane testowe, stosując najlepsze praktyki bezpieczeństwa oraz maskując hasła i klucze w logach i raportach."
---

WebdriverIO uwzględnia aspekt bezpieczeństwa przy dostarczaniu rozwiązań. Poniżej przedstawiono kilka sposobów na lepsze zabezpieczenie testów.

## Najlepsze praktyki {#best-practice}

- Nigdy nie umieszczaj na stałe w kodzie wrażliwych danych, które mogłyby zaszkodzić Twojej organizacji, gdyby zostały ujawnione w postaci jawnego tekstu.
- Używaj mechanizmu (takiego jak sejf, ang. vault) do bezpiecznego przechowywania kluczy i haseł oraz pobieraj je przy uruchamianiu testów end-to-end.
- Sprawdzaj, czy żadne wrażliwe dane nie są ujawniane w logach ani przez dostawcę chmury, np. tokeny uwierzytelniające w logach sieciowych.

:::info

Nawet w przypadku danych testowych należy zadać sobie pytanie, czy osoba o złych zamiarach, która weszłaby w ich posiadanie, mogłaby pozyskać informacje lub wykorzystać te zasoby w szkodliwym celu.

:::

## Maskowanie wrażliwych danych {#masking-sensitive-data}

Jeśli podczas testów używasz wrażliwych danych, należy upewnić się, że nie są one widoczne dla wszystkich, np. w logach. Ponadto przy korzystaniu z dostawcy chmury często w grę wchodzą klucze prywatne. Te informacje muszą być maskowane w logach, reporterach i innych punktach styku. Poniżej przedstawiono kilka rozwiązań maskujących, które pozwalają uruchamiać testy bez ujawniania tych wartości.

### WebDriverIO {#webdriverio}

#### Maskowanie wartości tekstowej komend {#mask-commands-text-value}

Komendy `addValue` i `setValue` obsługują logiczną wartość mask, która pozwala maskować dane w logach oraz reporterach. Co więcej, inne narzędzia, takie jak narzędzia do pomiaru wydajności i narzędzia firm trzecich, również otrzymają zamaskowaną wersję, co zwiększa bezpieczeństwo.

Na przykład, jeśli używasz prawdziwego użytkownika produkcyjnego i musisz wprowadzić hasło, które chcesz zamaskować, jest to teraz możliwe w następujący sposób:

```ts
  async enterPassword(userPassword) {
    const passwordInputElement = $('Password');

    // Get focus
    await passwordInputElement.click();

    await passwordInputElement.setValue(userPassword, { mask: true });
  }
```

Powyższy kod ukryje wartość tekstową w logach WDIO w następujący sposób:

Przykład logów:
```text
INFO webdriver: DATA { text: "**MASKED**" }
```

Reportery, takie jak reportery Allure, oraz narzędzia firm trzecich, takie jak Percy od BrowserStack, również będą obsługiwać zamaskowaną wersję.
W połączeniu z odpowiednią wersją Appium, logi Appium również nie będą zawierać Twoich wrażliwych danych.

:::info

Ograniczenia:
  - W Appium dodatkowe wtyczki mogą ujawniać informacje, mimo że prosimy o ich maskowanie.
  - Dostawcy chmury mogą używać proxy do logowania HTTP, co omija zastosowany mechanizm maskowania.
  - Komenda `getValue` nie jest obsługiwana. Co więcej, jeśli zostanie użyta na tym samym elemencie, może ujawnić wartość, która miała być zamaskowana przy użyciu `addValue` lub `setValue`.

Minimalna wymagana wersja:
 - WDIO v9.15.0
 - Appium v3.0.0

:::

#### Maskowanie w logach WDIO {#mask-in-wdio-logs}

Korzystając z konfiguracji `maskingPatterns`, możemy maskować wrażliwe informacje w logach WDIO. Nie obejmuje to jednak logów Appium.

Na przykład, jeśli korzystasz z dostawcy chmury i używasz poziomu info, to niemal na pewno „ujawnisz” klucz użytkownika, jak pokazano poniżej:

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=myCloudSecretExposedKey --spec myTest.test.ts
```

Aby temu zapobiec, możemy przekazać wyrażenie regularne `'--key=([^ ]*)'`, a wtedy w logach zobaczysz

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=**MASKED** --spec myTest.test.ts
```

Możesz to osiągnąć, podając wyrażenie regularne w polu `maskingPatterns` konfiguracji.
  - W przypadku wielu wyrażeń regularnych użyj jednego ciągu znaków, ale z wartościami oddzielonymi przecinkami.
  - Więcej szczegółów na temat wzorców maskowania znajdziesz w [sekcji Masking Patterns w README WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

```ts
export const config: WebdriverIO.Config = {
    specs: [...],
    capabilities: [{...}],
    services: ['lighthouse'],

    /**
     * konfiguracje testów
     */
    logLevel: 'info',
    maskingPatterns: '/--key=([^ ]*)/',
    framework: 'mocha',
    outputDir: __dirname,

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

:::info
Minimalna wymagana wersja:
 - WDIO v9.15.0
:::

:::warning
W przypadku sekretów przekazywanych przez wiersz poleceń maskowanie może nie zadziałać, ponieważ plik wdio.conf.ts jest parsowany później w cyklu wykonania. W takich przypadkach zdecydowanie zaleca się używanie zmiennych środowiskowych, co jest znacznie bezpieczniejsze.
:::

#### Wyłączanie loggerów WDIO {#disable-wdio-loggers}

Innym sposobem zablokowania logowania wrażliwych danych jest obniżenie lub wyciszenie poziomu logowania albo wyłączenie loggera.
Można to osiągnąć w następujący sposób:

```ts
import logger from '@wdio/logger';

/**
  * Ustawia poziom loggera WDIO na 'silent' przed *uruchomieniem promise, co pomaga ukryć wrażliwe informacje w logach.
 */
export const withSilentLogger = async <T>(promise: () => Promise<T>): Promise<T> => {
  const webdriverLogLevel = driver.options.logLevel ?? 'error';

  try {
    logger.setLevel('webdriver', 'silent');
    return await promise();
  } finally {
    logger.setLevel('webdriver', webdriverLogLevel);
  }
};
```

### Rozwiązania firm trzecich {#thirds-party-solutions}

#### Appium {#appium}
Appium oferuje własne rozwiązanie do maskowania; zobacz [Log filter](https://appium.io/docs/en/latest/guides/log-filters/)
 - Korzystanie z ich rozwiązania może być kłopotliwe. Jednym ze sposobów, jeśli to możliwe, jest przekazanie w ciągu znaków tokena, np. `@mask@`, i użycie go jako wyrażenia regularnego
 - W niektórych wersjach Appium wartości są również logowane z każdym znakiem oddzielonym przecinkiem, więc trzeba zachować ostrożność.
 - Niestety BrowserStack nie obsługuje tego rozwiązania, ale nadal jest ono przydatne lokalnie

Korzystając z wcześniej wspomnianego przykładu `@mask@`, możemy użyć następującego pliku JSON o nazwie `appiumMaskLogFilters.json`
```json
[
  {
    "pattern": "@mask@(.*)",
    "flags": "s",
    "replacer": "**MASKED**"
  },
  {
    "pattern": "\\[(\\\"@\\\",\\\"m\\\",\\\"a\\\",\\\"s\\\",\\\"k\\\",\\\"@\\\",\\S+)\\]",
    "flags": "s",
    "replacer": "[*,*,M,A,S,K,E,D,*,*]"
  }
]
```

Następnie przekaż nazwę pliku JSON do pola `logFilters` w konfiguracji usługi appium:
```ts
import { AppiumServerArguments, AppiumServiceConfig } from '@wdio/appium-service';
import { ServiceEntry } from '@wdio/types/build/Services';

const appium = [
  'appium',
  {
    args: {
      log: './logs/appium.log',
      logFilters: './appiumMaskLogFilters.json',
    } satisfies AppiumServerArguments,
  } satisfies AppiumServiceConfig,
] satisfies ServiceEntry;
```

#### BrowserStack {#browserstack}

BrowserStack również oferuje pewien poziom maskowania pozwalający ukryć niektóre dane; zobacz [hide sensitive data](https://www.browserstack.com/docs/automate/selenium/hide-sensitive-data)
 - Niestety jest to rozwiązanie typu „wszystko albo nic”, więc wszystkie wartości tekstowe podanych komend zostaną zamaskowane.