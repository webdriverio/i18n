---
id: multi-framework-support
title: Suporte a Múltiplos Frameworks
description: "Use o serviço DevTools com Mocha, Jasmine ou Cucumber sem configuração específica de framework."
---

O DevTools funciona automaticamente com Mocha, Jasmine e Cucumber sem exigir nenhuma configuração específica de framework. Basta adicionar o serviço à sua configuração do WebDriverIO e todos os recursos funcionam perfeitamente, independentemente do framework de testes que você estiver usando.

**Frameworks Suportados:**
- **Mocha** - Execução em nível de teste e de suíte com filtragem por grep
- **Jasmine** - Integração completa com filtragem baseada em grep
- **Cucumber** - Execução em nível de cenário e de exemplo com direcionamento por feature:linha

A mesma interface de depuração, reexecução de testes e recursos de visualização funcionam de forma consistente em todos os frameworks.

## Configuração {#configuration}

```js
// wdio.conf.js
export const config = {
    framework: 'mocha', // ou 'jasmine' ou 'cucumber'
    services: ['devtools'],
    // ...
};
```