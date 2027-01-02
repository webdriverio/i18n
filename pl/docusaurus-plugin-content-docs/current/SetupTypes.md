---
id: setuptypes
title: Typy konfiguracji
description: "Porównaj sposoby korzystania z WebdriverIO, od surowych powiązań protokołu, przez tryb samodzielny, aż po testrunner WDIO, i wybierz właściwy."
---

WebdriverIO może być używany do różnych celów. Implementuje API protokołu WebDriver i może uruchamiać przeglądarkę w sposób zautomatyzowany. Framework został zaprojektowany do pracy w dowolnym środowisku i do wykonywania dowolnego rodzaju zadań. Jest niezależny od jakichkolwiek frameworków zewnętrznych i do działania wymaga jedynie Node.js.

## Powiązania protokołu {#protocol-bindings}

Do podstawowych interakcji z protokołem WebDriver WebdriverIO używa własnych powiązań protokołu opartych na pakiecie NPM [`webdriver`](https://www.npmjs.com/package/webdriver):

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/webdriver.js#L5-L20
```

Wszystkie [komendy protokołu](api/webdriver) zwracają surową odpowiedź ze sterownika automatyzacji. Pakiet jest bardzo lekki i __nie__ zawiera żadnej inteligentnej logiki, takiej jak automatyczne oczekiwanie, która upraszczałaby interakcję z protokołem.

Komendy protokołu przypisane do instancji zależą od początkowej odpowiedzi sesji sterownika. Na przykład, jeśli odpowiedź wskazuje, że uruchomiono sesję mobilną, pakiet dodaje komendy Appium do prototypu instancji.

Więcej informacji na temat interfejsu pakietu `webdriver` znajdziesz w [Modules API](/docs/api/modules).

[WebdriverIO DevTools](/docs/devtools) nie jest protokołem automatyzacji. Jest to interfejs debugowania, który pozwala obserwować przebieg testów na żywo i odtwarzać ślady (traces) po ich zakończeniu.

## Tryb samodzielny {#standalone-mode}

Aby uprościć interakcję z protokołem WebDriver, pakiet `webdriverio` implementuje szereg komend zbudowanych na bazie protokołu (np. komendę [`dragAndDrop`](api/element/dragAndDrop)) oraz kluczowe koncepcje, takie jak [inteligentne selektory](selectors) czy [automatyczne oczekiwanie](autowait). Powyższy przykład można uprościć w następujący sposób:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/standalone.js#L2-L19
```

Korzystanie z WebdriverIO w trybie samodzielnym nadal daje dostęp do wszystkich komend protokołu, ale dostarcza również nadzbiór dodatkowych komend, które umożliwiają interakcję z przeglądarką na wyższym poziomie. Pozwala to zintegrować to narzędzie automatyzacji z własnym projektem (testowym) w celu stworzenia nowej biblioteki automatyzacji. Popularne przykłady to [Oxygen](https://github.com/oxygenhq/oxygen) czy [CodeceptJS](http://codecept.io). Możesz także pisać zwykłe skrypty Node do pozyskiwania treści z sieci (lub do czegokolwiek innego, co wymaga działającej przeglądarki).

Jeśli nie ustawiono żadnych konkretnych opcji, WebdriverIO zawsze spróbuje pobrać i skonfigurować sterownik przeglądarki odpowiadający właściwości `browserName` w Twoich capabilities. W przypadku Chrome i Firefoxa może je również zainstalować, w zależności od tego, czy znajdzie odpowiednią przeglądarkę na komputerze.

Więcej informacji na temat interfejsów pakietu `webdriverio` znajdziesz w [Modules API](/docs/api/modules).

## Testrunner WDIO {#the-wdio-testrunner}

Głównym celem WebdriverIO są jednak testy end-to-end na dużą skalę. Dlatego zaimplementowaliśmy test runner, który pomaga zbudować niezawodny zestaw testów, łatwy do czytania i utrzymania.

Test runner rozwiązuje wiele problemów typowych dla pracy ze zwykłymi bibliotekami automatyzacji. Po pierwsze, organizuje uruchomienia testów i dzieli specyfikacje testów tak, aby testy mogły być wykonywane z maksymalną współbieżnością. Obsługuje również zarządzanie sesjami i oferuje wiele funkcji pomagających debugować problemy i znajdować błędy w testach.

Oto ten sam przykład co powyżej, napisany jako specyfikacja testu i wykonany przez WDIO:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/testrunner.js
```

Test runner stanowi abstrakcję popularnych frameworków testowych, takich jak Mocha, Jasmine czy Cucumber. Aby uruchomić testy za pomocą test runnera WDIO, zajrzyj do sekcji [Pierwsze kroki](gettingstarted), gdzie znajdziesz więcej informacji.

Więcej informacji na temat interfejsu pakietu testrunnera `@wdio/cli` znajdziesz w [Modules API](/docs/api/modules).