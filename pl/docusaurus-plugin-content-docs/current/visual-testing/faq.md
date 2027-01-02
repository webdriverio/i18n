---
id: faq
title: FAQ
description: "Znajdź odpowiedzi na często zadawane pytania dotyczące testów wizualnych, takie jak aktualizacja obrazów bazowych, naprawianie błędów instalacji canvas oraz aktualizacja do v10."
---

### Czy muszę używać metod `save(Screen/Element/FullPageScreen)`, gdy chcę uruchomić `check(Screen/Element/FullPageScreen)`? {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

Nie, nie musisz tego robić. `check(Screen/Element/FullPageScreen)` zrobi to automatycznie za Ciebie.

### Moje testy wizualne kończą się niepowodzeniem z powodu różnic, jak mogę zaktualizować obraz bazowy? {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

Możesz zaktualizować obrazy bazowe z poziomu wiersza poleceń, dodając argument `--update-visual-baseline`. Spowoduje to, że:

-   faktycznie wykonany zrzut ekranu zostanie automatycznie skopiowany i umieszczony w folderze z obrazami bazowymi
-   jeśli wystąpią różnice, test zakończy się powodzeniem, ponieważ obraz bazowy został zaktualizowany

**Użycie:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Podczas uruchamiania w trybie logowania info/debug zobaczysz dodane następujące logi

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

Może się zdarzyć, że zostanie zgłoszony błąd `Width and height cannot be negative`. W 9 na 10 przypadków jest to związane z tworzeniem obrazu elementu, który nie znajduje się w widoku. Zawsze upewnij się, że element jest widoczny w widoku, zanim spróbujesz wykonać jego obraz.

### Instalacja Canvas na Windows zakończyła się niepowodzeniem z logami Node-Gyp {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

Jeśli napotkasz problemy z instalacją Canvas na Windows z powodu błędów Node-Gyp, pamiętaj, że dotyczy to tylko wersji 4 i starszych. Aby uniknąć tych problemów, rozważ aktualizację do wersji 5 lub nowszej, która nie ma tych zależności. Wersje od 5 do 9 używały [Jimp](https://github.com/jimp-dev/jimp) do przetwarzania obrazów; wersja 10 i nowsze używają [fast-png](https://github.com/image-js/fast-png) oraz [Pixelmatch](https://github.com/mapbox/pixelmatch) bez natywnych zależności.

Jeśli nadal musisz rozwiązać problemy z wersją 4, sprawdź:

-   sekcję Node Canvas w przewodniku [Pierwsze kroki](/docs/visual-testing#system-requirements)
-   [ten wpis](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) dotyczący naprawiania problemów z Node-Gyp na Windows. (Podziękowania dla [IgorSasovets](https://github.com/IgorSasovets))

### Zaktualizowałem do v11, dlaczego zmienił się procent niezgodności? {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

W v11 silnikiem porównującym jest pixelmatch 8, który mierzy różnice kolorów w przestrzeni barw OKLab przy użyciu odległości HyAB zamiast YIQ. Skala progu (`0` do `1`) oraz ustawienia `ignore*` nie uległy zmianie, ale liczba różniących się pikseli może się nieznacznie zmienić dla tych samych obrazów (około −3% do +3% na rzeczywistych zrzutach ekranu). Jeśli sprawdzenie zależy od dokładnego procentu niezgodności lub wąskiej tolerancji, zweryfikuj je ponownie i zaktualizuj obraz bazowy za pomocą `--update-visual-baseline` tylko wtedy, gdy nowy wynik jest poprawny. Niektóre poprawki mogą również jednorazowo zmienić obraz bazowy, na przykład zrzuty ekranu elementów na iOS dla elementów większych niż viewport, które nie mają już czarnego obszaru. Zobacz [przewodnik migracji do v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

### Zaktualizowałem do v10, dlaczego moje testy wizualne kończą się niepowodzeniem? {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

W v10 silnik porównujący zmienił się z ResembleJS na [Pixelmatch](https://github.com/mapbox/pixelmatch). Pixelmatch używa percepcyjnego modelu kolorów (YIQ) zamiast surowego RGB, więc procenty niezgodności różnią się od tych z v9. Twoje testy nie są zepsute; obrazy bazowe trzeba po prostu jednorazowo wygenerować ponownie. Uruchom testy z `--update-visual-baseline`, aby zaakceptować nowe wartości, lub usuń folder z obrazami bazowymi i pozwól, aby `autoSaveBaseline` odtworzył go na nowo.