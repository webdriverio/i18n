---
id: protractor-migration
title: Z Protractora
description: "Przeprowadź krok po kroku migrację zestawu testów Protractora do WebdriverIO, w tym zależności, pliku konfiguracyjnego i plików testowych, z pomocą codemoda."
---

Ten samouczek jest przeznaczony dla osób, które używają Protractora i chcą przenieść swój framework do WebdriverIO. Powstał po tym, jak zespół Angulara [ogłosił](https://github.com/angular/protractor/issues/5502), że Protractor nie będzie już wspierany. Na WebdriverIO wpłynęło wiele decyzji projektowych Protractora, dlatego jest to prawdopodobnie najbliższy framework, na który można migrować. Zespół WebdriverIO docenia pracę każdego kontrybutora Protractora i ma nadzieję, że ten samouczek sprawi, że przejście na WebdriverIO będzie łatwe i bezproblemowe.

Chociaż chcielibyśmy mieć w pełni zautomatyzowany proces, rzeczywistość wygląda inaczej. Każdy ma inną konfigurację i używa Protractora na różne sposoby. Każdy krok należy traktować raczej jako wskazówkę, a nie jako instrukcję krok po kroku. Jeśli masz problemy z migracją, nie wahaj się [skontaktować z nami](https://github.com/webdriverio/codemod/discussions/new).

## Konfiguracja {#setup}

API Protractora i WebdriverIO jest w rzeczywistości bardzo podobne, do tego stopnia, że większość poleceń można przepisać w sposób zautomatyzowany za pomocą [codemoda](https://github.com/webdriverio/codemod).

Aby zainstalować codemod, uruchom:

```sh
npm install jscodeshift @wdio/codemod
```

## Strategia {#strategy}

Istnieje wiele strategii migracji. W zależności od wielkości zespołu, liczby plików testowych i pilności migracji możesz spróbować przekształcić wszystkie testy naraz lub plik po pliku. Biorąc pod uwagę, że Protractor będzie nadal utrzymywany do wersji 15 Angulara (koniec 2022 roku), wciąż masz wystarczająco dużo czasu. Możesz jednocześnie uruchamiać testy Protractora i WebdriverIO oraz zacząć pisać nowe testy w WebdriverIO. W zależności od budżetu czasowego możesz następnie zacząć od migracji najważniejszych przypadków testowych i stopniowo przechodzić do testów, które być może nawet możesz usunąć.

## Najpierw plik konfiguracyjny {#first-the-config-file}

Po zainstalowaniu codemoda możemy zacząć przekształcać pierwszy plik. Najpierw zapoznaj się z [opcjami konfiguracyjnymi WebdriverIO](configuration). Pliki konfiguracyjne mogą stać się bardzo złożone i warto przenieść tylko najważniejsze części, a resztę dodawać w miarę migracji testów, które wymagają określonych opcji.

W ramach pierwszej migracji przekształcamy tylko plik konfiguracyjny i uruchamiamy:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./conf.ts
```

:::info

 Twój plik konfiguracyjny może mieć inną nazwę, jednak zasada powinna być taka sama: zacznij migrację od pliku konfiguracyjnego.

:::

## Instalacja zależności WebdriverIO {#install-webdriverio-dependencies}

Kolejnym krokiem jest skonfigurowanie minimalnej konfiguracji WebdriverIO, którą będziemy rozbudowywać w miarę migracji z jednego frameworka do drugiego. Najpierw instalujemy WebdriverIO CLI za pomocą:

```sh
npm install --save-dev @wdio/cli
```

Następnie uruchamiamy kreator konfiguracji:

```sh
npx wdio config
```

Przeprowadzi cię on przez kilka pytań. W tym scenariuszu migracji:
- wybierz domyślne opcje
- zalecamy, aby nie generować automatycznie przykładowych plików
- wybierz inny folder dla plików WebdriverIO
- oraz wybierz Mocha zamiast Jasmine.

:::info Dlaczego Mocha?
Nawet jeśli wcześniej używałeś Protractora z Jasmine, Mocha zapewnia lepsze mechanizmy ponawiania. Wybór należy do ciebie!
:::

Po krótkim kwestionariuszu kreator zainstaluje wszystkie niezbędne pakiety i zapisze je w twoim pliku `package.json`.

## Migracja pliku konfiguracyjnego {#migrate-configuration-file}

Gdy mamy już przekształcony plik `conf.ts` i nowy plik `wdio.conf.ts`, nadszedł czas na przeniesienie konfiguracji z jednego pliku do drugiego. Upewnij się, że przenosisz tylko kod niezbędny do uruchomienia wszystkich testów. W naszym przypadku przenosimy funkcję hooka i timeout frameworka.

Od teraz będziemy kontynuować wyłącznie z plikiem `wdio.conf.ts`, dlatego nie będą już potrzebne żadne zmiany w oryginalnej konfiguracji Protractora. Możemy je cofnąć, aby oba frameworki mogły działać obok siebie, a my mogli przenosić jeden plik na raz.

## Migracja pliku testowego {#migrate-test-file}

Jesteśmy gotowi do przeniesienia pierwszego pliku testowego. Aby zacząć od czegoś prostego, wybierzmy plik, który nie ma wielu zależności od pakietów zewnętrznych ani innych plików, takich jak PageObjects. W naszym przykładzie pierwszym plikiem do migracji jest `first-test.spec.ts`. Najpierw utwórz katalog, w którym nowa konfiguracja WebdriverIO oczekuje plików, a następnie przenieś go tam:

```sh
mv mkdir -p ./test/specs/
mv test-suites/first-test.spec.ts ./test/specs
```

Teraz przekształćmy ten plik:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./test/specs/first-test.spec.ts
```

To wszystko! Ten plik jest na tyle prosty, że nie potrzebujemy już żadnych dodatkowych zmian i możemy od razu spróbować uruchomić WebdriverIO za pomocą:

```sh
npx wdio run wdio.conf.ts
```

Gratulacje 🥳 właśnie przeprowadziłeś migrację pierwszego pliku!

## Kolejne kroki {#next-steps}

Od tego momentu kontynuujesz przekształcanie test po teście i page object po page object. Istnieje możliwość, że codemod nie poradzi sobie z niektórymi plikami i zwróci błąd taki jak:

```
ERR /path/to/project/test/testdata/failing_submit.js Transformation error (Error transforming /test/testdata/failing_submit.js:2)
Error transforming /test/testdata/failing_submit.js:2

> login_form.submit()
  ^

The command "submit" is not supported in WebdriverIO. We advise to use the click command to click on the submit button instead. For more information on this configuration, see https://webdriver.io/docs/api/element/click.
  at /path/to/project/test/testdata/failing_submit.js:132:0
```

Dla niektórych poleceń Protractora po prostu nie ma zamienników w WebdriverIO. W takim przypadku codemod podpowie ci, jak przeprowadzić refaktoryzację. Jeśli zbyt często napotykasz takie komunikaty o błędach, śmiało [zgłoś problem](https://github.com/webdriverio/codemod/issues/new) i poproś o dodanie określonej transformacji. Chociaż codemod przekształca już większość API Protractora, wciąż jest wiele miejsca na ulepszenia.

## Podsumowanie {#conclusion}

Mamy nadzieję, że ten samouczek choć trochę przeprowadzi cię przez proces migracji do WebdriverIO. Społeczność nieustannie ulepsza codemod, testując go z różnymi zespołami w różnych organizacjach. Nie wahaj się [zgłosić problemu](https://github.com/webdriverio/codemod/issues/new), jeśli masz uwagi, lub [rozpocząć dyskusję](https://github.com/webdriverio/codemod/discussions/new), jeśli napotkasz trudności podczas procesu migracji.