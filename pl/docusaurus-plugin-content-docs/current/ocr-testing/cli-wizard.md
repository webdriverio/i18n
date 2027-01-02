---
id: cli-wizard
title: Kreator CLI
description: "Sprawdź, jaki tekst usługa OCR może znaleźć na obrazie bez uruchamiania testu, korzystając z kreatora OCR CLI."
---

Możesz sprawdzić, jaki tekst można znaleźć na obrazie bez uruchamiania testu, korzystając z kreatora OCR CLI. Potrzebne są jedynie:

-   zainstalowany pakiet `@wdio/ocr-service` jako zależność, zobacz [Pierwsze kroki](./getting-started)
-   obraz, który chcesz przetworzyć

Następnie uruchom poniższe polecenie, aby uruchomić kreator

```sh
npx ocr-service
```

Uruchomi to kreator, który przeprowadzi Cię przez kolejne kroki wyboru obrazu oraz użycia obszaru wyszukiwania (haystack) i trybu zaawansowanego. Zadawane są następujące pytania

## Jak chcesz wskazać plik?

Można wybrać następujące opcje

-   Użyj „eksploratora plików”
-   Wpisz ścieżkę do pliku ręcznie

### Użyj „eksploratora plików”

Kreator CLI udostępnia opcję użycia „eksploratora plików” do wyszukiwania plików w Twoim systemie. Rozpoczyna on od folderu, z którego wywołujesz polecenie. Po wybraniu obrazu (użyj klawiszy strzałek i klawisza ENTER) przejdziesz do kolejnego pytania

### Wpisz ścieżkę do pliku ręcznie

Jest to bezpośrednia ścieżka do pliku znajdującego się gdzieś na Twoim komputerze

### Czy chcesz użyć obszaru wyszukiwania (haystack)?

Tutaj masz możliwość wybrania obszaru, który ma zostać przetworzony. Może to przyspieszyć proces lub ograniczyć/zawęzić ilość tekstu, który może znaleźć silnik OCR. Musisz podać dane `x`, `y`, `width`, `height` w odpowiedzi na następujące pytania:

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Czy chcesz użyć trybu zaawansowanego?

Tryb zaawansowany będzie zawierał dodatkowe funkcje, takie jak:

-   ustawianie kontrastu
-   więcej w przyszłości

## Demo

Oto demo

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>