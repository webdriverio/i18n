---
id: export
title: Exportar uma sessão como teste
description: Transforme os passos que você executou no wdio session em uma spec, page objects e comandos personalizados.
---

`export` gera uma spec a partir dos passos gravados. As refs são substituídas por seletores estáveis. Para uma página web, é usado o primeiro dos seguintes que corresponda a exatamente um elemento: um test id (`data-testid`, `data-test`, `data-qa`), um [role selector](/docs/selectors#role-selector) como `role/button[name="Add to cart"]`, um nome acessível (`aria/Add to cart`), um id, o texto de um botão ou link, o nome de um campo de formulário e, por fim, um caminho CSS.

Um role selector ou nome acessível é ignorado quando o nome calculado pelo snapshot pode não ser o mesmo calculado pelo driver, por exemplo, um nome ao lado de um ícone, com um espaço não separável ou distribuído por elementos de bloco. Isso acontece no WebDriver BiDi e em sessões clássicas, e o texto ou caminho CSS é usado em seu lugar. Quando o elemento não tem nenhum seletor, como um dentre vários botões sem nome dentro de shadow roots, a ação ainda é executada na ref. O passo é gravado como `ref('e12')` com um comentário: ele é reproduzido na sessão, mas `export` para com `Step N still contains ref()` até que o passo seja removido ou reescrito com um seletor.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` exibe os passos antes de você exportar. `history clear` os descarta.

## Page objects {#page-objects}

`--page-objects` gera um page object ao lado da spec. Os seletores são agrupados pelo caminho em que foram executados. Um `$('…')` literal em um passo gravado se torna um getter. `$$`, strings que por acaso contêm `$('…')` e um `$(selector)` dinâmico permanecem como estão.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

O comando se recusa a sobrescrever um page object que já esteja no diretório de saída. Altere o `--out` ou remova esse arquivo primeiro. O próprio arquivo da spec é gravado novamente.

Um `import` no topo de um passo `exec` é movido para o topo da spec, fora da função de teste.

## Helpers {#helpers}

Adicione um arquivo em `.wdio/helpers/` quando um passo for longo demais para `exec`. Cada arquivo exporta por padrão uma função que recebe o browser e registra comandos com `addCommand`. Imports relativos permanecem relativos a esse arquivo. Imports de pacotes simples são resolvidos a partir do projeto.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Os helpers são carregados quando a sessão é aberta e novamente com `npx wdio session helpers --reload`. Se `.wdio/helpers` ainda não existir, a sessão fica observando até que ele seja criado. Os helpers se tornam comandos personalizados no teste exportado.

## Próximos passos {#next-steps}

- [Executar código](/docs/session/exec) — os passos que o `export` grava
- [Comandos](/docs/session-commands) — flags de `export`, `history` e `helpers`