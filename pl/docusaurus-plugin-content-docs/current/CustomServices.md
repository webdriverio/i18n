---
id: customservices
title: Własne usługi
description: "Napisz własną usługę launchera lub workera dla testrunnera WDIO, korzystając z hooków testrunnera, obsługuj błędy usług i opublikuj ją w NPM."
---

Możesz napisać własną usługę dla test runnera WDIO, dopasowaną do Twoich potrzeb.

Usługi to dodatki tworzone w celu wielokrotnego wykorzystania logiki, upraszczania testów, zarządzania zestawem testów i integrowania wyników. Usługi mają dostęp do tych samych [hooków](/docs/configurationfile), które są dostępne w `wdio.conf.js`.

Można zdefiniować dwa rodzaje usług: usługę launchera, która ma dostęp tylko do hooków `onPrepare`, `onWorkerStart`, `onWorkerEnd` i `onComplete`, wykonywanych tylko raz na przebieg testów, oraz usługę workera, która ma dostęp do wszystkich pozostałych hooków i jest wykonywana dla każdego workera. Pamiętaj, że nie możesz współdzielić (globalnych) zmiennych między tymi dwoma rodzajami usług, ponieważ usługi workera działają w innym procesie (procesie workera).

Usługę launchera można zdefiniować w następujący sposób:

```js
export default class CustomLauncherService {
    // Jeśli hook zwraca promise, WebdriverIO poczeka, aż ten promise zostanie rozwiązany, zanim będzie kontynuować.
    async onPrepare(config, capabilities) {
        // TODO: coś przed uruchomieniem wszystkich workerów
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: coś po zamknięciu workerów
    }

    // własne metody usługi ...
}
```

Natomiast usługa workera powinna wyglądać tak:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` zawiera wszystkie opcje specyficzne dla usługi,
     * np. jeśli zdefiniowano następująco:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * parametr `serviceOptions` będzie miał wartość: `{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * obiekt browser jest tutaj przekazywany po raz pierwszy
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: coś przed uruchomieniem wszystkich testów, np.:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: coś po uruchomieniu wszystkich testów
    }

    beforeTest(test, context) {
        // TODO: coś przed każdym uruchomieniem testu Mocha/Jasmine
    }

    beforeScenario(test, context) {
        // TODO: coś przed każdym uruchomieniem scenariusza Cucumber
    }

    // inne hooki lub własne metody usługi ...
}
```

Zaleca się przechowywanie obiektu browser za pomocą parametru przekazanego w konstruktorze. Na koniec wyeksportuj oba rodzaje workerów w następujący sposób:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Jeśli używasz TypeScriptu i chcesz mieć pewność, że parametry metod hooków są bezpieczne pod względem typów, możesz zdefiniować klasę usługi w następujący sposób:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## Warunkowe usługi workera {#conditional-worker-services}

Usługa może zdecydować, czy jej kod workera jest potrzebny dla danego przebiegu testów lub dla konkretnego workera. Dostępne są dwa opcjonalne sprawdzenia:

| Sprawdzenie | Gdzie jest wykonywane | Argumenty | Efekt zwrócenia `false` |
| --- | --- | --- | --- |
| Nazwany eksport modułu `shouldLoad` | Proces launchera, po zaimportowaniu modułu usługi | Konfiguracja, wszystkie skonfigurowane capabilities | Moduł usługi nie jest importowany w żadnym workerze. Jego usługa launchera nadal działa. |
| Statyczna metoda usługi workera `shouldRun` | Proces workera, przed utworzeniem usługi | Opcje usługi, capabilities danego workera, konfiguracja | Usługa workera nie jest tworzona, więc żaden z jej hooków nie jest wykonywany w tym workerze. |

Używaj `shouldLoad(config, capabilities)` dla modułów usług skonfigurowanych za pomocą nazwy lub ścieżki. Jest to decyzja obejmująca cały pakiet: jeśli ta sama usługa występuje więcej niż raz z różnymi opcjami, wynik dotyczy wszystkich tych wpisów. Na przykład własna usługa wymagająca zdalnych danych uwierzytelniających mogłaby eksportować:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Używaj `static shouldRun(options, capabilities, config)`, aby podejmować decyzję osobno dla każdego wpisu usługi i każdego workera. Działa to również z własnymi klasami usług przekazywanymi bezpośrednio w `services`. Na przykład ta usługa może ograniczyć swoje hooki do skonfigurowanej przeglądarki:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // Wykonywane tylko w workerach, które przeszły shouldRun.
    }
}
```

Przy `services: [['custom', { browserName: 'chrome' }]]` ta usługa workera jest tworzona tylko dla capabilities Chrome, pod warunkiem że sprawdzenie `shouldLoad` pakietu również na to pozwala. Worker musi zaimportować moduł usługi, aby wywołać `shouldRun`; zwrócenie `false` z tej metody nie zapobiega temu importowi ani nie wpływa na usługę launchera.

Oba sprawdzenia mogą zwracać wartość logiczną lub promise wartości logicznej. WebdriverIO oczekuje na każdy wynik i tylko `false` wyłącza ładowanie lub tworzenie usługi. Usługi bez tych sprawdzeń zachowują swoje dotychczasowe działanie. Już utworzone obiekty usług zawierające hooki pozostają bez zmian.

Jeśli którekolwiek ze sprawdzeń zgłosi wyjątek lub zostanie odrzucone, inicjalizacja usługi kończy się błędem identyfikującym usługę. Różni się to od błędów zgłaszanych przez hooki usług, opisanych poniżej.

## Obsługa błędów usług {#service-error-handling}

Błąd zgłoszony podczas hooka usługi zostanie zalogowany, a runner będzie kontynuował działanie. Jeśli hook w Twojej usłudze jest kluczowy dla przygotowania lub zamknięcia test runnera, można użyć `SevereServiceError` udostępnianego przez pakiet `webdriverio`, aby zatrzymać runner.

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: coś kluczowego dla przygotowania przed uruchomieniem wszystkich workerów

        throw new SevereServiceError('Something went wrong.')
    }

    // własne metody usługi ...
}
```

W hookach `beforeTest` i `afterTest` błąd `SevereServiceError` powoduje niepowodzenie bieżącego testu zamiast runnera, który kontynuuje z kolejnym testem. Dotyczy to testów Mocha i Jasmine uruchamianych w Node.js; w przypadku [browser runnera](./Runner.md#browser-runner) błąd jest jedynie logowany.

## Import usługi z modułu {#import-service-from-module}

Jedyne, co trzeba teraz zrobić, aby użyć tej usługi, to przypisać ją do właściwości `services`.

Zmodyfikuj plik `wdio.conf.js`, aby wyglądał następująco:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * użyj zaimportowanej klasy usługi
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * użyj bezwzględnej ścieżki do usługi
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## Publikowanie usługi w NPM {#publish-service-on-npm}

Aby usługi były łatwiejsze w użyciu i odnajdywaniu przez społeczność WebdriverIO, postępuj zgodnie z poniższymi zaleceniami:

* Usługi powinny używać konwencji nazewnictwa: `wdio-*-service`
* Używaj słów kluczowych NPM: `wdio-plugin`, `wdio-service`
* Wpis `main` powinien eksportować (`export`) instancję usługi
* Przykładowe usługi: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

Stosowanie zalecanego wzorca nazewnictwa pozwala dodawać usługi po nazwie:

```js
// Dodaj wdio-custom-service
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### Dodawanie opublikowanej usługi do WDIO CLI i dokumentacji {#add-published-service-to-wdio-cli-and-docs}

Bardzo doceniamy każdą nową wtyczkę, która może pomóc innym uruchamiać lepsze testy! Jeśli stworzyłeś taką wtyczkę, rozważ dodanie jej do naszego CLI i dokumentacji, aby łatwiej było ją znaleźć.

Utwórz pull request z następującymi zmianami:

- dodaj swoją usługę do listy [obsługiwanych usług](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) w module CLI
- rozszerz [listę usług](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json), aby dodać swoją dokumentację do oficjalnej strony Webdriver.io