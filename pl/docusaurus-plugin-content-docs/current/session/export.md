---
id: export
title: Eksportowanie sesji jako testu
description: Zamień kroki wykonane w wdio session na specyfikację, obiekty stron i niestandardowe komendy.
---

`export` tworzy specyfikację z nagranych kroków. Refy są zastępowane stabilnymi selektorami. W przypadku strony internetowej używany jest pierwszy z poniższych, który pasuje dokładnie do jednego elementu: identyfikator testowy (`data-testid`, `data-test`, `data-qa`), [selektor roli](/docs/selectors#role-selector), taki jak `role/button[name="Add to cart"]`, nazwa dostępna (`aria/Add to cart`), id, tekst przycisku lub linku, nazwa pola formularza, a na końcu ścieżka CSS.

Selektor roli lub nazwa dostępna są pomijane, gdy nazwa obliczona przez snapshot może różnić się od tej obliczonej przez sterownik, na przykład gdy nazwa znajduje się obok ikony, zawiera twardą spację lub jest rozłożona na kilka elementów blokowych. Dzieje się tak zarówno w WebDriver BiDi, jak i w sesjach klasycznych, a zamiast tego używany jest tekst lub ścieżka CSS. Gdy element nie ma żadnego selektora, na przykład jeden z kilku bezimiennych przycisków wewnątrz shadow roots, akcja nadal jest wykonywana na refie. Krok jest zapisywany jako `ref('e12')` wraz z komentarzem: jest odtwarzany w sesji, ale `export` zatrzymuje się z komunikatem `Step N still contains ref()`, dopóki krok nie zostanie usunięty lub przepisany z użyciem selektora.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` wyświetla kroki przed eksportem. `history clear` je usuwa.

## Obiekty stron {#page-objects}

`--page-objects` tworzy obiekt strony obok specyfikacji. Selektory są grupowane według ścieżki, na której zostały wykonane. Dosłowne `$('…')` w nagranym kroku staje się getterem. `$$`, ciągi znaków, które przypadkiem zawierają `$('…')`, oraz dynamiczne `$(selector)` pozostają bez zmian.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

Komenda odmawia nadpisania obiektu strony, który już istnieje w katalogu wyjściowym. Najpierw zmień `--out` lub usuń ten plik. Sam plik specyfikacji jest zapisywany ponownie.

`import` na początku kroku `exec` jest przenoszony na początek specyfikacji, poza funkcję testu.

## Helpery {#helpers}

Dodaj plik w `.wdio/helpers/`, gdy krok jest zbyt długi dla `exec`. Każdy plik eksportuje domyślnie funkcję, która otrzymuje obiekt browser i rejestruje komendy za pomocą `addCommand`. Importy względne pozostają względne wobec tego pliku. Importy samych nazw pakietów są rozwiązywane z poziomu projektu.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Helpery są ładowane przy otwarciu sesji oraz ponownie za pomocą `npx wdio session helpers --reload`. Jeśli `.wdio/helpers` jeszcze nie istnieje, sesja obserwuje, czy się pojawi. W wyeksportowanym teście helpery stają się niestandardowymi komendami.

## Następne kroki {#next-steps}

- [Uruchamianie kodu](/docs/session/exec) — kroki, które rejestruje `export`
- [Komendy](/docs/session-commands) — flagi `export`, `history` i `helpers`