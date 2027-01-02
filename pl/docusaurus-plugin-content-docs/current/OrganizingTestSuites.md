---
id: organizingsuites
title: Organizacja zestawu testów
description: "Organizuj rosnący zestaw testów: współdziel pliki konfiguracyjne, grupuj specyfikacje w zestawy, uruchamiaj je sekwencyjnie oraz uwzględniaj lub wykluczaj testy."
---

Wraz z rozwojem projektów nieuchronnie dodawanych jest coraz więcej testów integracyjnych. Wydłuża to czas budowania i obniża produktywność.

Aby temu zapobiec, należy uruchamiać testy równolegle. WebdriverIO już testuje każdy plik spec (lub _plik feature_ w Cucumber) równolegle w ramach jednej sesji. Ogólnie staraj się testować tylko jedną funkcjonalność na plik spec. Staraj się nie mieć ani zbyt wielu, ani zbyt mało testów w jednym pliku. (Nie ma tu jednak złotej zasady).

Gdy Twoje testy obejmują kilka plików spec, warto zacząć uruchamiać je współbieżnie. W tym celu dostosuj właściwość `maxInstances` w pliku konfiguracyjnym. WebdriverIO pozwala uruchamiać testy z maksymalną współbieżnością — co oznacza, że niezależnie od liczby plików i testów, wszystkie mogą działać równolegle. (Nadal obowiązują pewne ograniczenia, takie jak procesor komputera, limity współbieżności itp.)

> Załóżmy, że masz 3 różne capabilities (Chrome, Firefox i Safari) i ustawiłeś `maxInstances` na `1`. Test runner WDIO uruchomi 3 procesy. Zatem jeśli masz 10 plików spec i ustawisz `maxInstances` na `10`, _wszystkie_ pliki spec zostaną przetestowane jednocześnie i zostanie uruchomionych 30 procesów.

Możesz zdefiniować właściwość `maxInstances` globalnie, aby ustawić ten atrybut dla wszystkich przeglądarek.

Jeśli prowadzisz własny grid WebDriver, możesz (na przykład) mieć większą przepustowość dla jednej przeglądarki niż dla innej. W takim przypadku możesz _ograniczyć_ `maxInstances` w obiekcie capability:

```js
// wdio.conf.js
export const config = {
    // ...
    // ustaw maxInstance dla wszystkich przeglądarek
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstances można nadpisać dla każdej capability. Jeśli więc masz własny grid
        // WebDriver z dostępnymi tylko 5 instancjami firefox, możesz upewnić się, że
        // jednocześnie nie zostanie uruchomionych więcej niż 5 instancji.
        browserName: 'chrome'
    }],
    // ...
}
```

Aby jednocześnie uruchamiać również testy *wewnątrz* jednego pliku spec, każdy w osobnym oknie przeglądarki, zobacz [Testy równoległe w pliku spec](./ParallelTests.md).

## Dziedziczenie z głównego pliku konfiguracyjnego {#inherit-from-main-config-file}

Jeśli uruchamiasz zestaw testów w wielu środowiskach (np. dev i integration), pomocne może być użycie wielu plików konfiguracyjnych, aby zachować porządek.

Podobnie jak w przypadku [koncepcji page object](pageobjects), pierwszą rzeczą, której potrzebujesz, jest główny plik konfiguracyjny. Zawiera on wszystkie ustawienia współdzielone między środowiskami.

Następnie utwórz osobny plik konfiguracyjny dla każdego środowiska i uzupełnij główną konfigurację ustawieniami specyficznymi dla danego środowiska:

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// użyj głównego pliku konfiguracyjnego jako domyślnego, ale nadpisz informacje specyficzne dla środowiska
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // tutaj zdefiniowano więcej capabilities
        // ...
    ],

    // uruchom testy w Sauce zamiast lokalnie
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// dodaj dodatkowy reporter
config.reporters.push('allure')
```

## Grupowanie specyfikacji testów w zestawy {#grouping-test-specs-in-suites}

Możesz grupować specyfikacje testów w zestawy (suites) i uruchamiać pojedyncze, konkretne zestawy zamiast wszystkich.

Najpierw zdefiniuj zestawy w konfiguracji WDIO:

```js
// wdio.conf.js
export const config = {
    // zdefiniuj wszystkie testy
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // zdefiniuj konkretne zestawy
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

Teraz, jeśli chcesz uruchomić tylko jeden zestaw, możesz przekazać jego nazwę jako argument CLI:

```sh
wdio wdio.conf.js --suite login
```

Lub uruchomić kilka zestawów jednocześnie:

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## Grupowanie specyfikacji testów do uruchomienia sekwencyjnego {#grouping-test-specs-to-run-sequentially}

Jak opisano powyżej, współbieżne uruchamianie testów ma swoje zalety. Istnieją jednak przypadki, w których korzystne byłoby zgrupowanie testów tak, aby uruchamiały się sekwencyjnie w jednej instancji. Przykładami są głównie sytuacje z dużym kosztem przygotowania, np. transpilacja kodu lub tworzenie instancji w chmurze, ale istnieją też zaawansowane modele użycia, które korzystają z tej możliwości.

Aby zgrupować testy do uruchomienia w jednej instancji, zdefiniuj je jako tablicę w definicji specs.

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
W powyższym przykładzie testy 'test_login.js', 'test_product_order.js' i 'test_checkout.js' zostaną uruchomione sekwencyjnie w jednej instancji, a każdy z testów "test_b*" zostanie uruchomiony współbieżnie w osobnych instancjach.

Możliwe jest również grupowanie specyfikacji zdefiniowanych w zestawach, więc możesz teraz definiować zestawy także w ten sposób:
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
i w tym przypadku wszystkie testy z zestawu "end2end" zostaną uruchomione w jednej instancji.

Przy sekwencyjnym uruchamianiu testów z użyciem wzorca pliki spec zostaną uruchomione w kolejności alfabetycznej

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

Spowoduje to uruchomienie plików pasujących do powyższego wzorca w następującej kolejności:

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## Uruchamianie wybranych testów {#run-selected-tests}

W niektórych przypadkach możesz chcieć wykonać tylko jeden test (lub podzbiór testów) ze swoich zestawów.

Za pomocą parametru `--spec` możesz określić, który _suite_ (Mocha, Jasmine) lub _feature_ (Cucumber) ma zostać uruchomiony. Ścieżka jest rozwiązywana względem bieżącego katalogu roboczego.

Na przykład, aby uruchomić tylko test logowania:

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

Lub uruchomić kilka specyfikacji jednocześnie:

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

Jeśli wartość `--spec` nie wskazuje na konkretny plik spec, jest ona zamiast tego używana do filtrowania nazw plików spec zdefiniowanych w konfiguracji.

Aby uruchomić wszystkie specyfikacje zawierające słowo „dialog” w nazwie pliku, możesz użyć:

```sh
wdio wdio.conf.js --spec dialog
```

Zauważ, że każdy plik testowy działa w osobnym procesie test runnera. Ponieważ nie skanujemy plików z wyprzedzeniem (informacje o przekazywaniu nazw plików do `wdio` przez potok znajdziesz w następnej sekcji), _nie możesz_ użyć (na przykład) `describe.only` na początku pliku spec, aby poinstruować Mochę, by uruchomiła tylko ten zestaw.

Ta funkcja pomoże Ci osiągnąć ten sam cel.

Gdy podana jest opcja `--spec`, nadpisze ona wszelkie wzorce zdefiniowane w `specs` w konfiguracji lub w `wdio:specs` w capability.

## Wykluczanie wybranych testów {#exclude-selected-tests}

Jeśli musisz wykluczyć konkretne pliki spec z uruchomienia, możesz użyć parametru `--exclude` (Mocha, Jasmine) lub feature (Cucumber).

Na przykład, aby wykluczyć test logowania z uruchomienia:

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

Lub wykluczyć kilka plików spec:

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

Lub wykluczyć plik spec podczas filtrowania z użyciem zestawu:

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

Każda wartość `--exclude` jest samodzielnie ścieżką lub słowem kluczowym, więc możesz je łączyć. Wartość zawierająca `/`, `\` lub `*` jest ścieżką. Jest ona rozwiązywana względem folderu roboczego, a następnie względem folderu pliku konfiguracyjnego. Ścieżka, która nie pasuje do żadnego pliku, powoduje błąd lub ostrzeżenie, jeśli przekażesz również słowo kluczowe.

Każda inna wartość, taka jak `dialog` lub `login.js`, jest słowem kluczowym: filtruje nazwy plików spec zdefiniowanych w konfiguracji.

Aby wykluczyć wszystkie specyfikacje zawierające słowo „dialog” w nazwie pliku, możesz użyć:

```sh
wdio wdio.conf.js --exclude dialog
```

### Wykluczanie całego zestawu {#exclude-an-entire-suite}

Możesz również wykluczyć cały zestaw po nazwie. Jeśli wartość wykluczenia pasuje do nazwy zestawu zdefiniowanego w konfiguracji i nie wygląda na ścieżkę pliku, cały zestaw zostanie pominięty:

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

Spowoduje to uruchomienie tylko zestawu `checkout`, całkowicie pomijając zestaw `login`.

Mieszane wykluczenia (zestawy i wzorce spec) działają zgodnie z oczekiwaniami:

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

W tym przykładzie, jeśli `signup` jest nazwą zdefiniowanego zestawu, ten zestaw zostanie wykluczony. Wzorzec `dialog` odfiltruje wszystkie pliki spec zawierające "dialog" w nazwie.

:::note
Jeśli podasz jednocześnie `--suite X` i `--exclude X`, wykluczenie ma pierwszeństwo i zestaw `X` nie zostanie uruchomiony.
:::

Gdy podana jest opcja `--exclude`, zastępuje ona wzorce z `exclude` w konfiguracji. `wdio:exclude` w capability nadal obowiązuje.

## Uruchamianie zestawów i specyfikacji testów {#run-suites-and-test-specs}

Uruchom cały zestaw wraz z pojedynczymi specyfikacjami.

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## Uruchamianie wielu konkretnych specyfikacji testów {#run-multiple-specific-test-specs}

Czasami konieczne jest — w kontekście ciągłej integracji i nie tylko — określenie wielu zestawów specyfikacji do uruchomienia. Narzędzie wiersza poleceń `wdio` w WebdriverIO akceptuje nazwy plików przekazane przez potok (z `find`, `grep` lub innych).

Nazwy plików przekazane przez potok nadpisują listę globów lub nazw plików określonych w liście `spec` w konfiguracji.

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**Uwaga:** To_ nie _nadpisze flagi `--spec` służącej do uruchamiania pojedynczej specyfikacji._

## Uruchamianie konkretnych testów za pomocą MochaOpts {#running-specific-tests-with-mochaopts}

Możesz również filtrować, które konkretne `suite|describe` i/lub `it|test` chcesz uruchomić, przekazując argument specyficzny dla Mocha: `--mochaOpts.grep` do CLI wdio.

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**Uwaga:** Mocha przefiltruje testy po utworzeniu instancji przez test runner WDIO, więc możesz zobaczyć uruchamianie kilku instancji, które w rzeczywistości nie zostaną wykonane._

## Wykluczanie konkretnych testów za pomocą MochaOpts {#exclude-specific-tests-with-mochaopts}

Możesz również filtrować, które konkretne `suite|describe` i/lub `it|test` chcesz wykluczyć, przekazując argument specyficzny dla Mocha: `--mochaOpts.invert` do CLI wdio. `--mochaOpts.invert` działa odwrotnie do `--mochaOpts.grep`

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**Uwaga:** Mocha przefiltruje testy po utworzeniu instancji przez test runner WDIO, więc możesz zobaczyć uruchamianie kilku instancji, które w rzeczywistości nie zostaną wykonane._

## Zatrzymanie testowania po niepowodzeniu {#stop-testing-after-failure}

Za pomocą opcji `bail` możesz nakazać WebdriverIO zatrzymanie testowania po niepowodzeniu dowolnego testu.

Jest to pomocne przy dużych zestawach testów, gdy już wiesz, że build się nie powiedzie, ale chcesz uniknąć długiego oczekiwania na pełne uruchomienie testów.

Opcja `bail` oczekuje liczby, która określa, ile niepowodzeń testów może wystąpić, zanim WebDriver zatrzyma całe uruchomienie testów. Domyślna wartość to `0`, co oznacza, że zawsze uruchamiane są wszystkie znalezione specyfikacje testów.

Więcej informacji o konfiguracji bail znajdziesz na [stronie opcji](configuration).
## Hierarchia opcji uruchamiania {#run-options-hierarchy}

Przy deklarowaniu, które specyfikacje mają zostać uruchomione, istnieje pewna hierarchia określająca, który wzorzec ma pierwszeństwo. Obecnie działa to następująco, od najwyższego do najniższego priorytetu:

> argument CLI `--spec` > `wdio:specs` w capability > `specs` w konfiguracji
> argument CLI `--exclude` > `exclude` w konfiguracji. `wdio:exclude` w capability jest zawsze dodawane.

Jeśli podany jest tylko parametr konfiguracji, zostanie on użyty dla wszystkich capabilities. Jeśli jednak wzorzec zostanie zdefiniowany na poziomie capability, zostanie użyty zamiast wzorca z konfiguracji. Wreszcie, każdy wzorzec spec zdefiniowany w wierszu poleceń nadpisze wszystkie inne podane wzorce.

### Używanie wzorców spec zdefiniowanych w capability {#using-capability-defined-spec-patterns}

Gdy zdefiniujesz wzorzec spec na poziomie capability, nadpisze on wszelkie wzorce zdefiniowane na poziomie konfiguracji. Jest to przydatne, gdy trzeba rozdzielić testy na podstawie różnych capabilities urządzeń. W takich przypadkach bardziej przydatne jest użycie ogólnego wzorca spec na poziomie konfiguracji i bardziej szczegółowych wzorców na poziomie capability.

Na przykład załóżmy, że masz dwa katalogi: jeden z testami dla Androida i jeden z testami dla iOS.

Twój plik konfiguracyjny może definiować wzorzec w ten sposób, dla testów niezwiązanych z konkretnym urządzeniem:

```js
{
    specs: ['tests/general/**/*.js']
}
```

ale następnie będziesz mieć różne capabilities dla urządzeń Android i iOS, gdzie wzorce mogłyby wyglądać tak:

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

Jeśli potrzebujesz obu tych capabilities w pliku konfiguracyjnym, urządzenie Android uruchomi tylko testy z przestrzeni nazw "android", a urządzenie iOS uruchomi tylko testy z przestrzeni nazw "ios"!

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //zostaną użyte specyfikacje z poziomu konfiguracji
        }
    ]
}
```