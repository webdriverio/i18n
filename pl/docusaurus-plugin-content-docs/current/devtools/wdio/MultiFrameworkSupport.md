---
id: multi-framework-support
title: Obsługa wielu frameworków
description: "Korzystaj z usługi DevTools z Mocha, Jasmine lub Cucumber bez konfiguracji specyficznej dla frameworka."
---

DevTools automatycznie współpracuje z Mocha, Jasmine i Cucumber bez konieczności konfiguracji specyficznej dla frameworka. Wystarczy dodać usługę do konfiguracji WebDriverIO, a wszystkie funkcje będą działać bezproblemowo niezależnie od używanego frameworka testowego.

**Obsługiwane frameworki:**
- **Mocha** - Wykonywanie na poziomie testów i zestawów z filtrowaniem grep
- **Jasmine** - Pełna integracja z filtrowaniem opartym na grep
- **Cucumber** - Wykonywanie na poziomie scenariuszy i przykładów z targetowaniem feature:line

Ten sam interfejs debugowania, ponowne uruchamianie testów i funkcje wizualizacji działają spójnie we wszystkich frameworkach.

## Konfiguracja {#configuration}

```js
// wdio.conf.js
export const config = {
    framework: 'mocha', // lub 'jasmine' albo 'cucumber'
    services: ['devtools'],
    // ...
};
```