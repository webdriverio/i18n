---
id: mobile
title: Polecenia mobilne
---

# Wprowadzenie do niestandardowych i rozszerzonych poleceń mobilnych w WebdriverIO

Testowanie aplikacji mobilnych i mobilnych aplikacji internetowych wiąże się z własnymi wyzwaniami, szczególnie w przypadku różnic specyficznych dla platform Android i iOS. Chociaż Appium zapewnia elastyczność w radzeniu sobie z tymi różnicami, często wymaga zagłębiania się w złożoną, zależną od platformy dokumentację ([Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)) i polecenia. Może to sprawić, że pisanie skryptów testowych staje się bardziej czasochłonne, podatne na błędy i trudne w utrzymaniu.

Aby uprościć ten proces, WebdriverIO wprowadza **niestandardowe i rozszerzone polecenia mobilne** dostosowane specjalnie do testowania mobilnych aplikacji internetowych i natywnych. Polecenia te ukrywają zawiłości bazowych API Appium, umożliwiając pisanie zwięzłych, intuicyjnych i niezależnych od platformy skryptów testowych. Koncentrując się na łatwości użycia, dążymy do zmniejszenia dodatkowego obciążenia podczas tworzenia skryptów Appium i umożliwienia bezproblemowej automatyzacji aplikacji mobilnych.

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## Dlaczego niestandardowe polecenia mobilne? {#why-custom-mobile-commands}

### 1. **Upraszczanie złożonych API** {#1-simplifying-complex-apis}
Niektóre polecenia Appium, takie jak gesty czy interakcje z elementami, wymagają rozwlekłej i skomplikowanej składni. Na przykład wykonanie akcji długiego naciśnięcia za pomocą natywnego API Appium wymaga ręcznego zbudowania łańcucha `action`:

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

Dzięki niestandardowym poleceniom WebdriverIO tę samą akcję można wykonać za pomocą jednej, wyrazistej linii kodu:

```ts
await $('~Contacts').longPress();
```

To drastycznie redukuje ilość powtarzalnego kodu, dzięki czemu skrypty są czystsze i łatwiejsze do zrozumienia.

### 2. **Abstrakcja międzyplatformowa** {#2-cross-platform-abstraction}
Aplikacje mobilne często wymagają obsługi specyficznej dla platformy. Na przykład przewijanie w aplikacjach natywnych znacząco różni się między [Androidem](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture) a [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll). WebdriverIO niweluje tę lukę, udostępniając ujednolicone polecenia, takie jak `scrollIntoView()`, które działają bezproblemowo na różnych platformach, niezależnie od implementacji bazowej.

```ts
await $('~element').scrollIntoView();
```

Ta abstrakcja zapewnia przenośność testów i eliminuje potrzebę ciągłego rozgałęziania lub stosowania logiki warunkowej w celu uwzględnienia różnic między systemami operacyjnymi.

### 3. **Zwiększona produktywność** {#3-increased-productivity}
Zmniejszając potrzebę rozumienia i implementowania niskopoziomowych poleceń Appium, polecenia mobilne WebdriverIO pozwalają skupić się na testowaniu funkcjonalności aplikacji zamiast zmagać się z niuansami specyficznymi dla platform. Jest to szczególnie korzystne dla zespołów z ograniczonym doświadczeniem w automatyzacji mobilnej lub dla tych, które chcą przyspieszyć swój cykl rozwoju.

### 4. **Spójność i łatwość utrzymania** {#4-consistency-and-maintainability}
Niestandardowe polecenia wprowadzają jednolitość do skryptów testowych. Zamiast różnych implementacji podobnych akcji, zespół może polegać na ustandaryzowanych poleceniach wielokrotnego użytku. Nie tylko ułatwia to utrzymanie kodu, ale także obniża próg wejścia dla nowych członków zespołu.

## Dlaczego rozszerzać niektóre polecenia mobilne? {#why-enhance-certain-mobile-commands}

### 1. Zwiększenie elastyczności {#1-adding-flexibility}
Niektóre polecenia mobilne zostały rozszerzone, aby zapewnić dodatkowe opcje i parametry, które nie są dostępne w domyślnych API Appium. Na przykład WebdriverIO dodaje logikę ponawiania, limity czasu oraz możliwość filtrowania widoków webview według określonych kryteriów, co daje większą kontrolę nad złożonymi scenariuszami.

```ts
// Example: Customizing retry intervals and timeouts for webview detection
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // Retry every 1 second
  androidWebviewConnectTimeout: 10000,    // Timeout after 10 seconds
});
```

Te opcje pomagają dostosować skrypty automatyzacji do dynamicznego zachowania aplikacji bez dodatkowego powtarzalnego kodu.

### 2. Poprawa użyteczności {#2-improving-usability}
Rozszerzone polecenia ukrywają złożoność i powtarzalne wzorce występujące w natywnych API. Pozwalają wykonać więcej akcji przy mniejszej liczbie linii kodu, skracając czas nauki dla nowych użytkowników oraz sprawiając, że skrypty są łatwiejsze do czytania i utrzymania.

```ts
// Example: Enhanced command for switching context by title
await driver.switchContext({
  title: 'My Webview Title',
});
```

W porównaniu z domyślnymi metodami Appium, rozszerzone polecenia eliminują potrzebę wykonywania dodatkowych kroków, takich jak ręczne pobieranie dostępnych kontekstów i ich filtrowanie.

### 3. Standaryzacja zachowania {#3-standardizing-behavior}
WebdriverIO zapewnia, że rozszerzone polecenia zachowują się spójnie na różnych platformach, takich jak Android i iOS. Ta abstrakcja międzyplatformowa minimalizuje potrzebę stosowania logiki warunkowej zależnej od systemu operacyjnego, co prowadzi do łatwiejszych w utrzymaniu skryptów testowych.

```ts
// Example: Unified scroll command for both platforms
await $('~element').scrollIntoView();
```

Ta standaryzacja upraszcza bazy kodu, szczególnie w przypadku zespołów automatyzujących testy na wielu platformach.

### 4. Zwiększenie niezawodności {#4-increasing-reliability}
Dzięki wbudowanym mechanizmom ponawiania, inteligentnym wartościom domyślnym i szczegółowym komunikatom o błędach, rozszerzone polecenia zmniejszają prawdopodobieństwo niestabilnych testów. Te usprawnienia sprawiają, że testy są odporne na problemy takie jak opóźnienia w inicjalizacji webview lub przejściowe stany aplikacji.

```ts
// Example: Enhanced webview switching with robust matching logic
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

Dzięki temu wykonywanie testów jest bardziej przewidywalne i mniej podatne na awarie spowodowane czynnikami środowiskowymi.

### 5. Rozszerzenie możliwości debugowania {#5-enhancing-debugging-capabilities}
Rozszerzone polecenia często zwracają bogatsze metadane, ułatwiając debugowanie złożonych scenariuszy, zwłaszcza w aplikacjach hybrydowych. Na przykład polecenia takie jak getContext i getContexts mogą zwracać szczegółowe informacje o widokach webview, w tym tytuł, url i status widoczności.

```ts
// Example: Retrieving detailed metadata for debugging
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

Te metadane pomagają szybciej identyfikować i rozwiązywać problemy, poprawiając ogólne doświadczenie debugowania.


Rozszerzając polecenia mobilne, WebdriverIO nie tylko ułatwia automatyzację, ale także realizuje swoją misję dostarczania programistom narzędzi, które są potężne, niezawodne i intuicyjne w użyciu.

## Aplikacje hybrydowe {#hybrid-apps}

Aplikacje hybrydowe łączą treści internetowe z natywną funkcjonalnością i wymagają specjalnej obsługi podczas automatyzacji. Aplikacje te wykorzystują widoki webview do renderowania treści internetowych w aplikacji natywnej. WebdriverIO udostępnia rozszerzone metody do efektywnej pracy z aplikacjami hybrydowymi.

### Czym są widoki webview {#understanding-webviews}
Webview to komponent podobny do przeglądarki, osadzony w aplikacji natywnej:

- **Android:** Widoki webview bazują na Chrome/System Webview i mogą zawierać wiele stron (podobnie jak karty przeglądarki). Te widoki webview wymagają ChromeDrivera do automatyzacji interakcji. Appium może automatycznie określić wymaganą wersję ChromeDrivera na podstawie wersji System WebView lub Chrome zainstalowanej na urządzeniu i pobrać ją automatycznie, jeśli nie jest jeszcze dostępna. Takie podejście zapewnia bezproblemową kompatybilność i minimalizuje ręczną konfigurację. Zapoznaj się z [dokumentacją Appium UIAutomator2](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery), aby dowiedzieć się, jak Appium automatycznie pobiera właściwą wersję ChromeDrivera.
- **iOS:** Widoki webview są obsługiwane przez Safari (WebKit) i identyfikowane za pomocą ogólnych identyfikatorów, takich jak `WEBVIEW_{id}`.

### Wyzwania związane z aplikacjami hybrydowymi {#challenges-with-hybrid-apps}
1. Identyfikacja właściwego widoku webview spośród wielu opcji.
2. Pobieranie dodatkowych metadanych, takich jak tytuł, URL lub nazwa pakietu, w celu uzyskania lepszego kontekstu.
3. Obsługa różnic specyficznych dla platform Android i iOS.
4. Niezawodne przełączanie na właściwy kontekst w aplikacji hybrydowej.

### Kluczowe polecenia dla aplikacji hybrydowych {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
Pobiera bieżący kontekst sesji. Domyślnie zachowuje się jak metoda getContext z Appium, ale może dostarczać szczegółowe informacje o kontekście, gdy włączona jest opcja `returnDetailedContext`. Więcej informacji znajdziesz w [`getContext`](/docs/api/mobile/getContext)

#### 2. `getContexts` {#2-getcontexts}
Zwraca szczegółową listę dostępnych kontekstów, stanowiąc ulepszenie metody contexts z Appium. Ułatwia to identyfikację właściwego widoku webview do interakcji bez wywoływania dodatkowych poleceń w celu ustalenia tytułu, url lub aktywnego `bundleId|packageName`. Więcej informacji znajdziesz w [`getContexts`](/docs/api/mobile/getContexts)

#### 3. `switchContext` {#3-switchcontext}
Przełącza na określony widok webview na podstawie nazwy, tytułu lub url. Zapewnia dodatkową elastyczność, na przykład możliwość użycia wyrażeń regularnych do dopasowania. Więcej informacji znajdziesz w [`switchContext`](/docs/api/mobile/switchContext)

### Kluczowe funkcje dla aplikacji hybrydowych {#key-features-for-hybrid-apps}
1. Szczegółowe metadane: Pobieranie kompleksowych szczegółów do debugowania i niezawodnego przełączania kontekstów.
2. Spójność międzyplatformowa: Ujednolicone zachowanie dla Androida i iOS, z bezproblemową obsługą osobliwości specyficznych dla platform.
3. Niestandardowa logika ponawiania (Android): Dostosowywanie interwałów ponawiania i limitów czasu wykrywania webview.


:::info Uwagi i ograniczenia
- Android dostarcza dodatkowe metadane, takie jak `packageName` i `webviewPageId`, podczas gdy iOS skupia się na `bundleId`.
- Logikę ponawiania można dostosować dla Androida, ale nie ma ona zastosowania w iOS.
- Istnieje kilka przypadków, w których iOS nie może znaleźć widoku Webview. Appium udostępnia różne dodatkowe capabilities dla `appium-xcuitest-driver`, które pomagają znaleźć Webview. Jeśli uważasz, że Webview nie został znaleziony, możesz spróbować ustawić jedną z następujących capabilities:
    - `appium:includeSafariInWebviews`: Dodaje konteksty internetowe Safari do listy kontekstów dostępnych podczas testu aplikacji natywnej/webview. Jest to przydatne, jeśli test otwiera Safari i musi mieć możliwość interakcji z nim. Domyślnie `false`.
    - `appium:webviewConnectRetries`: Maksymalna liczba ponowień przed zaniechaniem wykrywania stron webview. Opóźnienie między kolejnymi próbami wynosi 500 ms, domyślnie `10` ponowień.
    - `appium:webviewConnectTimeout`: Maksymalny czas w milisekundach oczekiwania na wykrycie strony webview. Domyślnie `5000` ms.

Zaawansowane przykłady i szczegóły znajdziesz w dokumentacji WebdriverIO Mobile API.
:::


---

Nasz rosnący zestaw poleceń odzwierciedla nasze zaangażowanie w to, aby automatyzacja mobilna była dostępna i elegancka. Niezależnie od tego, czy wykonujesz skomplikowane gesty, czy pracujesz z elementami aplikacji natywnej, te polecenia są zgodne z filozofią WebdriverIO polegającą na tworzeniu bezproblemowego doświadczenia automatyzacji. I nie zatrzymujemy się na tym — jeśli jest jakaś funkcja, którą chciałbyś zobaczyć, chętnie przyjmiemy Twoją opinię. Możesz przesłać swoje propozycje za pośrednictwem [tego linku](https://github.com/webdriverio/webdriverio/issues/new/choose).