---
id: ocr-testing
title: Testowanie OCR
description: "Lokalizuj elementy i wchodź z nimi w interakcję na podstawie widocznego tekstu w aplikacjach webowych i mobilnych za pomocą usługi OCR, gdy zwykłe selektory nie wystarczają."
---

Automatyczne testowanie natywnych aplikacji mobilnych i stron na komputery stacjonarne może być szczególnie trudne w przypadku elementów, które nie mają unikalnych identyfikatorów. Standardowe [selektory WebdriverIO](https://webdriver.io/docs/selectors) nie zawsze mogą Ci pomóc. Poznaj `@wdio/ocr-service` – potężną usługę, która wykorzystuje OCR ([optyczne rozpoznawanie znaków](https://en.wikipedia.org/wiki/Optical_character_recognition)) do wyszukiwania elementów na ekranie, oczekiwania na nie i interakcji z nimi na podstawie ich **widocznego tekstu**.

Poniższe niestandardowe komendy zostaną udostępnione i dodane do obiektu `browser/driver`, dzięki czemu otrzymasz odpowiedni zestaw narzędzi do wykonania swojej pracy.

-   [`await browser.ocrGetText`](./ocr-get-text.md)
-   [`await browser.ocrGetElementPositionByText`](./ocr-get-element-position-by-text.md)
-   [`await browser.ocrWaitForTextDisplayed`](./ocr-wait-for-text-displayed.md)
-   [`await browser.ocrClickOnText`](./ocr-click-on-text.md)
-   [`await browser.ocrSetValue`](./ocr-set-value.md)

### Jak to działa {#how-does-it-work}

Ta usługa:

1. tworzy zrzut ekranu Twojego ekranu/urządzenia. (W razie potrzeby możesz podać haystack, którym może być element lub obiekt prostokąta, aby wskazać określony obszar. Zobacz dokumentację każdej komendy.)
1. optymalizuje wynik pod kątem OCR, przekształcając zrzut ekranu w czarno-biały obraz o wysokim kontraście (wysoki kontrast jest potrzebny, aby zapobiec dużej ilości szumu w tle obrazu. Można to dostosować dla każdej komendy.)
1. wykorzystuje [optyczne rozpoznawanie znaków](https://en.wikipedia.org/wiki/Optical_character_recognition) z [Tesseract.js](https://github.com/naptha/tesseract.js)/[Tesseract](https://github.com/tesseract-ocr/tesseract), aby pobrać cały tekst z ekranu i zaznaczyć cały znaleziony tekst na obrazie. Obsługuje wiele języków, których listę można znaleźć [tutaj.](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html)
1. wykorzystuje logikę rozmytą (Fuzzy Logic) z [Fuse.js](https://fusejs.io/), aby znaleźć ciągi znaków, które są _w przybliżeniu równe_ danemu wzorcowi (a nie dokładnie równe). Oznacza to na przykład, że wyszukiwana wartość `Username` może również znaleźć tekst `Usename` lub odwrotnie.
1. udostępnia kreator CLI (`npx ocr-service`) do weryfikacji obrazów i pobierania tekstu za pomocą terminala

Przykład kroków 1, 2 i 3 można zobaczyć na tym obrazie

![Process steps](/img/ocr/processing-steps.jpg)

Działa **BEZ ŻADNYCH** zależności systemowych (poza tymi, których używa WebdriverIO), ale w razie potrzeby może również współpracować z lokalną instalacją [Tesseract](https://tesseract-ocr.github.io/tessdoc/), co drastycznie skróci czas wykonania! (Zobacz także sekcję [Optymalizacja wykonywania testów](#test-execution-optimization), aby dowiedzieć się, jak przyspieszyć swoje testy.)

Zainteresowany? Zacznij korzystać z niej już dziś, postępując zgodnie z przewodnikiem [Pierwsze kroki](./getting-started).

:::caution Ważne
Istnieje wiele powodów, dla których możesz nie uzyskać dobrej jakości wyników z Tesseract. Jednym z najważniejszych powodów, który może być związany z Twoją aplikacją i tym modułem, może być brak odpowiedniego rozróżnienia kolorystycznego między tekstem, który ma zostać znaleziony, a tłem. Na przykład biały tekst na ciemnym tle można _łatwo_ znaleźć, ale jasny tekst na białym tle lub ciemny tekst na ciemnym tle jest bardzo trudny do znalezienia.

Zobacz także [tę stronę](https://tesseract-ocr.github.io/tessdoc/ImproveQuality), aby uzyskać więcej informacji od Tesseract.

Nie zapomnij również przeczytać [FAQ](./ocr-faq).
:::