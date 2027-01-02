---
id: compare-options
title: Opcje porównywania
description: "Dostosuj sposób porównywania zrzutów ekranu za pomocą opcji czułości wizualnej, pixelmatch, zasłaniania elementów na urządzeniach mobilnych oraz raportowania w usłudze visual."
---

Opcje porównywania to opcje, które wpływają na sposób wykonywania porównania.

:::info UWAGA
Wszystkie opcje porównywania mogą być używane podczas tworzenia instancji usługi lub dla każdego pojedynczego wywołania `checkElement`, `checkScreen` i `checkFullPageScreen`. Jeśli opcja metody ma ten sam klucz co opcja ustawiona podczas tworzenia instancji usługi, to opcja porównywania metody nadpisze wartość opcji porównywania usługi.
:::

## Czułość wizualna {#visual-sensitivity}

---

:::info Historia wersji opcji `ignore*`
Presety `ignore*` zmieniły swoje zachowanie jeden raz, jako zmiana niekompatybilna wstecz (breaking change), gdy silnik porównywania został zmieniony z ResembleJS na Pixelmatch:

| Wersja | Silnik | Uwagi |
| --- | --- | --- |
| v9 i niższe | ResembleJS | Oryginalna semantyka `ignore*` (oparta na RGB/jasności, własna kolejność presetów resemble). |
| v10 i wyższe | Pixelmatch | Presety `ignore*` są mapowane na ustawienia progu/AA w pixelmatch. Aktualne wartości domyślne i zachowanie są udokumentowane przy każdej opcji poniżej; nowe funkcje/poprawki wprowadzone później są oznaczone notatką „Od wersji” przy odpowiedniej opcji. |
| v11 i wyższe | Pixelmatch 8 | Kolory są porównywane w przestrzeni barw OKLab z użyciem odległości HyAB (wcześniej: YIQ). Skala progu i presety `ignore*` nie zmieniły się, ale procenty niezgodności mogą się nieco różnić od v10. |

:::

**Kolejność „ostatni wygrywa”:** gdy jednocześnie włączona jest więcej niż jedna flaga `ignore*`, faktycznie stosowany jest tylko jeden preset, zgodnie z następującą kolejnością (późniejszy wygrywa): `ignoreAlpha` → `ignoreAntialiasing` → `ignoreColors` → `ignoreLess` → `ignoreNothing`. Logowane jest ostrzeżenie wskazujące, który preset wygrał.

### `ignoreColors` {#ignorecolors}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_
-   **Od wersji:** `v10.1.0`: porównywanie wyłącznie jasności z użyciem wag luminancji resemble (`0.3/0.59/0.11`).

Porównuje wyłącznie jasność, ignorując różnice odcienia/koloru. Preset: ścisły próg (~16/255), antyaliasing nie jest wybaczany.

**Używaj tego, gdy** sam kolor może się zmieniać w oczekiwany sposób (np. UI z motywami, obrazy zmieniające kolor w zależności od środowiska), ale nadal chcesz wychwytywać zmiany układu lub jasności.

</Option>
### `ignoreAlpha` {#ignorealpha}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_
-   **Od wersji:** `v10.1.0`: stosuje własną regułę progu/AA niezależnie od innych flag `ignore*`.

Porównuje obrazy, pomijając różnice w kanale alfa. Preset: ścisły próg (~16/255), antyaliasing nie jest wybaczany.

**Używaj tego, gdy** renderowanie przezroczystości/krycia jest niestabilne (np. nakładki, półprzezroczyste elementy), ale rzeczywiste kolory pikseli pod spodem mają znaczenie.

</Option>
### `ignoreAntialiasing` {#ignoreantialiasing}

<Option type="boolean" default="true" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_
-   **Od wersji:** `v10`: wartość domyślna zmieniona na `true` (w v9 i niższych było `false`).

Wybacza piksele z antyaliasingiem podczas porównywania (złagodzony próg ~32/255). To jedyny preset, który wybacza antyaliasing, i jest domyślnie włączony, aby szum renderowania subpikselowego nie powodował niepowodzenia porównań od razu po instalacji. Ustaw na `false`, aby uzyskać ścisłe porównanie, w którym piksele z antyaliasingiem są liczone jako niezgodności.

**Używaj tego, aby** rozwiązać najczęstsze źródło niestabilności testów wizualnych: krawędzie tekstu i kształtów renderowane z nieco innym antyaliasingiem na różnych maszynach/przeglądarkach, mimo że nic się faktycznie nie zmieniło.

</Option>
### `ignoreLess` {#ignoreless}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_
-   **Od wersji:** `v10.1.0`: stosuje własną regułę progu/AA niezależnie od innych flag `ignore*`.

Porównuje obrazy z użyciem złagodzonej tolerancji RGB (~16/255 na kanał w przestrzeni YIQ). Preset: ścisły próg, antyaliasing nie jest wybaczany.

**Używaj tego, gdy** chcesz mieć niewielki margines na drobny szum renderowania (artefakty kompresji w stylu JPEG, niewielkie zaokrąglenia kolorów) bez wybaczania antyaliasingu.

</Option>
### `ignoreNothing` {#ignorenothing}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_
-   **Od wersji:** `v10.1.0`: stosuje własną regułę progu/AA niezależnie od innych flag `ignore*`.

Używa zerowej tolerancji: każda różnica pikseli jest liczona jako niezgodność, włącznie z antyaliasingiem.

**Używaj tego, gdy** potrzebujesz dowodu z dokładnością do piksela, że nic się nie zmieniło, np. przy weryfikacji, czy poprawka nie wprowadziła żadnej regresji, nawet najmniejszej.

</Option>
### `scaleImagesToSameSize` {#scaleimagestosamesize}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_

Skaluje 2 obrazy do tego samego rozmiaru przed wykonaniem porównania. Zdecydowanie zaleca się włączenie `ignoreAntialiasing` i `ignoreAlpha`

</Option>
## Bezpośrednia kontrola pixelmatch {#direct-pixelmatch-control}

---

:::info Dodano w v10.1.0
`compareOptions.pixelmatch` nie ma odpowiednika w v9 (ResembleJS). To całkowicie nowy sposób bezpośredniego sterowania silnikiem porównywania zamiast używania presetu `ignore*`.
:::

### `compareOptions.pixelmatch` {#compareoptionspixelmatch}

<Option type="object" default="undefined" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu dla tej konkretnej użytej metody_
-   **Dodano w:** `v10.1.0`

Przekazuje ustawienia bezpośrednio do [pixelmatch](https://github.com/mapbox/pixelmatch) zamiast używać presetu `ignore*`. **Używaj tego, gdy pięć presetów `ignore*` jest zbyt mało precyzyjnych:** potrzebujesz konkretnej wartości progu, której presety nie oferują, lub obrazu różnic, który będzie faktycznie czytelny w Twoich raportach/wynikach CI zamiast domyślnego podświetlenia w kolorze magenta.

:::warning Wzajemnie wykluczające się w obrębie tego samego obiektu opcji
Umieszczenie dowolnego klucza `ignore*` i `pixelmatch` w **tym samym** obiekcie opcji powoduje zgłoszenie `CompareOptionsConflictError`, nawet gdy wartość `ignore*` wynosi `false` (zobacz nieprawidłowy przykład poniżej). Wybierz jeden tryb na obiekt: presety `ignore*` lub `pixelmatch`, nigdy oba.

Dotyczy to tylko jednego obiektu. Konfiguracja usługi i opcje wywołania metody to oddzielne obiekty, więc wywołanie `check*` **może** używać innego trybu niż konfiguracja usługi, na przykład usługa używa presetów `ignore*`, ale jedno wywołanie przekazuje zamiast tego `pixelmatch` (lub odwrotnie). W takim przypadku nie ma błędu, jedynie logowane jest ostrzeżenie o zmianie trybu porównywania.
:::

| Pole | Typ | Domyślnie | Do czego służy |
| --- | --- | --- | --- |
| `threshold` | `number` | `0.1` | Czułość od 0 (każda różnica pikseli powoduje niepowodzenie) do 1 (prawie nic nie powoduje niepowodzenia). Użyj tego, aby ustawić jedną dokładną wartość czułości zamiast wybierać najbliższy preset `ignore*`. |
| `includeAA` | `boolean` | `false` | `true` liczy piksele krawędzi z antyaliasingiem jako niezgodności; `false` je wybacza. Wyłącz to, jeśli różnice w renderowaniu krawędzi czcionek/kształtów powodują niestabilne niepowodzenia. |
| `diffColor` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Kolor RGB niezgodnych pikseli na obrazie różnic. Zmień go, jeśli magenta zlewa się z Twoim UI (np. różowy/fioletowy motyw) i niezgodności są trudne do zauważenia. |
| `aaColor` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Kolor RGB pikseli z antyaliasingiem, wizualnie oddzielony od rzeczywistych niezgodności, aby można było na pierwszy rzut oka odróżnić „szum renderowania” od „prawdziwego błędu”. |
| `diffColorAlt` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Kolor RGB pikseli, które zostały dodane lub usunięte (a nie tylko zmieniły kolor), przydatny do odróżniania przesunięć układu od zmian kolorów. |
| `alpha` | `number` | `0.1` | Krycie nakładki różnic na rzeczywistym zrzucie ekranu. Zwiększ, aby różnice były bardziej widoczne w raportach; zmniejsz, aby nadal wyraźnie widzieć UI pod spodem. Niezwiązane z presetem `ignoreAlpha`. |
| `diffMask` | `boolean` | `false` | Ustaw `true`, aby wygenerować tylko surowe różnice (przezroczyste tło) zamiast różnic narysowanych na zrzucie ekranu, przydatne do budowania własnej przeglądarki/raportu różnic. |
| `checkerboard` | `boolean` | `true` | Kontroluje sposób renderowania półprzezroczystych pikseli na obrazie różnic. Wyłącz, jeśli wzór szachownicy łatwo pomylić z rzeczywistą zawartością zrzutów ekranu. |

**Konfiguracja usługi:**

```js
// wdio.conf.js
export const config = {
    // ...
    services: [
        ['visual', {
            compareOptions: {
                pixelmatch: {
                    threshold: 0.063,
                    includeAA: true,
                },
            },
        }],
    ],
}
```

**Nadpisanie w metodzie, gdy usługa używa presetów `ignore*`:**

```js
await browser.checkScreen('homepage', {
    pixelmatch: { threshold: 0.05 },
})
```

**Nadpisanie w metodzie, gdy usługa używa `pixelmatch`:**

```js
await browser.checkScreen('homepage', {
    ignoreLess: true,
})
```

**Nieprawidłowe: zgłasza `CompareOptionsConflictError`**

```js
compareOptions: {
    ignoreLess: false,
    pixelmatch: { threshold: 0.063 },
}
```

Pełną semantykę opcji znajdziesz w [dokumentacji pixelmatch](https://github.com/mapbox/pixelmatch).

</Option>
## Zasłanianie elementów na urządzeniach mobilnych {#mobile-block-outs}

---

### `blockOutStatusBar` {#blockoutstatusbar}

<Option type="boolean" default="true" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu. Dotyczy **tylko urządzeń mobilnych**_

Automatycznie zasłania pasek stanu i pasek adresu podczas porównań. Zapobiega to niepowodzeniom z powodu godziny, stanu Wi-Fi lub baterii.

</Option>
### `blockOutToolBar` {#blockouttoolbar}

<Option type="boolean" default="true" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu. Dotyczy **tylko urządzeń mobilnych**_

Automatycznie zasłania pasek narzędzi.

</Option>
### `blockOutSideBar` {#blockoutsidebar}

<Option type="boolean" default="true" required="no">

-   **Uwaga:** _Może być używane tylko dla `checkScreen()`. Nadpisze ustawienie pluginu. Dotyczy **tylko iPadów**_

Automatycznie zasłania pasek boczny na iPadach w trybie poziomym podczas porównań. Zapobiega to niepowodzeniom związanym z natywnym komponentem kart/trybu prywatnego/zakładek.

</Option>
## Wyniki i raportowanie {#results--reporting}

---

### `rawMisMatchPercentage` {#rawmismatchpercentage}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_

Jeśli ustawione na true, zwracany procent będzie miał postać `0.12345678`, domyślnie jest to `0.12`

</Option>
### `returnAllCompareData` {#returnallcomparedata}

<Option type="boolean" default="false" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_

Zwraca wszystkie dane porównania, a nie tylko procent niezgodności

</Option>
### `saveAboveTolerance` {#saveabovetolerance}

<Option type="number" default="0" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Nadpisze ustawienie pluginu_

Dopuszczalna wartość `misMatchPercentage`, która zapobiega zapisywaniu obrazów z różnicami

</Option>
### `diffPixelBoundingBoxProximity` {#diffpixelboundingboxproximity}

<Option type="number" default="5" required="no">

-   **Uwaga:** _Może być również używane dla `checkElement`, `checkScreen()` i `checkFullPageScreen()`. Ma znaczenie tylko wtedy, gdy włączona jest opcja [`createJsonReportFiles`](/docs/visual-testing/service-options#createjsonreportfiles)._

Odległość w pikselach używana do grupowania pikseli różnic w raportach JSON. Wyższe wartości grupują więcej pikseli w mniejszą liczbę ramek ograniczających; niższe wartości dają dokładniejsze, ale liczniejsze ramki.

</Option>