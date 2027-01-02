---
id: introduction
title: Wprowadzenie
description: "Poznaj podstawy testowania end-to-end aplikacji Flutter na Androidzie i iOS z użyciem WebdriverIO, Appium oraz Appium Flutter Driver."
---

Ten przewodnik opisuje konfigurowanie, strukturyzowanie i uruchamianie testów End-to-End (E2E) dla aplikacji **Flutter** z użyciem **WebdriverIO** i **Appium**.

WebdriverIO to oparty na Node.js framework testowy z natywnym wsparciem dla protokołów WebDriver i Appium, który pozwala automatyzować aplikacje Flutter zarówno na Androidzie, jak i na iOS.

---

### Wyzwanie architektoniczne: dlaczego Flutter jest inny {#the-architectural-challenge-why-flutter-is-different}

Podczas automatyzacji standardowych natywnych aplikacji mobilnych (Kotlin/Java na Androidzie lub Swift/Objective-C na iOS) sterowniki Appium (`UiAutomator2` dla Androida, `XCUITest` dla iOS) pełnią rolę punktu dostępu do inspekcji aplikacji i interakcji z nią, odpytując natywne drzewo dostępności (accessibility tree) systemu operacyjnego. Sterowniki te odczytują komponenty UI na poziomie systemu (przyciski, pola wejściowe, etykiety) i udostępniają je narzędziom inspekcyjnym oraz skryptom testowym za pomocą standardowych strategii lokalizowania, takich jak ID, Accessibility ID czy XPath.

Flutter działa inaczej:

Flutter nie korzysta z natywnych komponentów UI systemu operacyjnego. Zamiast tego renderuje swój interfejs bezpośrednio na płótnie (canvas) za pomocą wewnętrznego silnika graficznego. Framework rysuje własne widżety piksel po pikselu.

#### Wpływ na tradycyjną automatyzację {#impact-on-traditional-automation}
Dla standardowych natywnych sterowników i inspektorów aplikacja Flutter często wygląda jak pojedyncza powierzchnia graficzna. Wewnętrzne widżety (takie jak przyciski czy pola tekstowe) domyślnie nie istnieją w drzewie dostępności systemu. W rezultacie standardowe natywne strategie lokalizowania nie mogą bezpośrednio wchodzić w interakcję z wewnętrznymi widżetami Fluttera.

---

### Jak WebdriverIO i Appium obsługują Fluttera {#how-webdriverio-and-appium-handle-flutter}

WebdriverIO i Appium dostarczają narzędzia potrzebne do interakcji z wewnętrznym drzewem widżetów Fluttera, jednak musisz zainstalować i skonfigurować odpowiedni sterownik oraz rozszerzenia lokatorów w swoim projekcie.

Dzięki [Appium Flutter Driver](https://github.com/appium/appium-flutter-driver) Appium łączy się z rozszerzeniem testowym Fluttera (`flutter_driver`). Daje to dostęp do strategii lokalizowania specyficznych dla Fluttera (Finders), w tym:

* `byValueKey`: lokalizuje widżety na podstawie ich jawnie zdefiniowanego `Key` w kodzie Fluttera.
* `byText`: lokalizuje widżety na podstawie widocznej treści tekstowej.
* `byTooltip`: lokalizuje widżety na podstawie tekstu ich podpowiedzi (tooltip).

Kolejne sekcje omawiają wymagania wstępne, konfigurację środowiska oraz pisanie pierwszego zestawu testów.