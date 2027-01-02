---
id: stencil
title: Stencil
description: "Configure o browser runner do WebdriverIO para componentes Stencil, renderize-os com o helper render e aguarde as atualizações dos elementos."
---

[Stencil](https://stenciljs.com/) é uma biblioteca para construir bibliotecas de componentes reutilizáveis e escaláveis. Você pode testar componentes Stencil diretamente em um navegador real usando o WebdriverIO e seu [browser runner](/docs/runner#browser-runner).

## Configuração {#setup}

Para configurar o WebdriverIO em seu projeto Stencil, siga as [instruções](/docs/component-testing#set-up) em nossa documentação de testes de componentes. Certifique-se de selecionar `stencil` como preset nas opções do seu runner, por exemplo:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'stencil'
    }],
    // ...
}
```

:::info

Caso você use o Stencil com um framework como React ou Vue, você deve manter o preset desses frameworks.

:::

Você pode então iniciar os testes executando:

```sh
npx wdio run ./wdio.conf.ts
```

## Escrevendo Testes {#writing-tests}

Considerando que você tenha os seguintes componentes Stencil:

```tsx title="./components/Component.tsx"
import { Component, Prop, h } from '@stencil/core'

@Component({
    tag: 'my-name',
    shadow: true
})
export class MyName {
    @Prop() name: string

    normalize(name: string): string {
        if (name) {
            return name.slice(0, 1).toUpperCase() + name.slice(1).toLowerCase()
        }
        return ''
    }

    render() {
        return (
            <div class="text">
                <p>Hello! My name is {this.normalize(this.name)}.</p>
            </div>
        )
    }
}
```

### `render` {#render}

No seu teste, use o método `render` de `@wdio/browser-runner/stencil` para anexar o componente à página de teste. Para interagir com o componente, recomendamos usar os comandos do WebdriverIO, pois eles se comportam de forma mais próxima às interações reais do usuário, por exemplo:

```tsx title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from '@wdio/browser-runner/stencil'

import MyNameComponent from './components/Component.tsx'

describe('Stencil Component Testing', () => {
    it('should render component correctly', async () => {
        await render({
            components: [MyNameComponent],
            template: () => (
                <my-name name={'stencil'}></my-name>
            )
        })
        await expect($('.text')).toHaveText('Hello! My name is Stencil.')
    })
})
```

#### Opções de Renderização {#render-options}

O método `render` fornece as seguintes opções:

##### `components` {#components}

Um array de componentes a serem testados. As classes de componentes podem ser importadas no arquivo de spec e, em seguida, sua referência deve ser adicionada ao array `component` para ser usada ao longo do teste.

__Tipo:__ `CustomElementConstructor[]`<br />
__Padrão:__ `[]`

##### `flushQueue` {#flushqueue}

Se `false`, não esvazia a fila de renderização na configuração inicial do teste.

__Tipo:__ `boolean`<br />
__Padrão:__ `true`

##### `template` {#template}

O JSX inicial que é usado para gerar o teste. Use `template` quando quiser inicializar um componente usando suas propriedades, em vez de seus atributos HTML. Ele renderizará o template especificado (JSX) em `document.body`.

__Tipo:__ `JSX.Template`

##### `html` {#html}

O HTML inicial usado para gerar o teste. Isso pode ser útil para construir uma coleção de componentes que funcionam em conjunto e atribuir atributos HTML.

__Tipo:__ `string`

##### `language` {#language}

Define o atributo `lang` simulado em `<html>`.

__Tipo:__ `string`

##### `autoApplyChanges` {#autoapplychanges}

Por padrão, quaisquer alterações nas propriedades e atributos do componente exigem `env.waitForChanges()` para testar as atualizações. Como opção, `autoApplyChanges` esvazia continuamente a fila em segundo plano.

__Tipo:__ `boolean`<br />
__Padrão:__ `false`

##### `attachStyles` {#attachstyles}

Por padrão, os estilos não são anexados ao DOM e não são refletidos no HTML serializado. Definir esta opção como `true` incluirá os estilos do componente na saída serializável.

__Tipo:__ `boolean`<br />
__Padrão:__ `false`

#### Ambiente de Renderização {#render-environment}

O método `render` retorna um objeto de ambiente que fornece certos helpers utilitários para gerenciar o ambiente do componente.

##### `flushAll` {#flushall}

Após alterações serem feitas em um componente, como uma atualização de uma propriedade ou atributo, a página de teste não aplica as alterações automaticamente. Para aguardar e aplicar a atualização, chame `await flushAll()`

__Tipo:__ `() => void`

##### `unmount` {#unmount}

Remove o elemento contêiner do DOM.

__Tipo:__ `() => void`

##### `styles` {#styles}

Todos os estilos definidos pelos componentes.

__Tipo:__ `Record<string, string>`

##### `container` {#container}

Elemento contêiner no qual o template está sendo renderizado.

__Tipo:__ `HTMLElement`

##### `$container` {#container-1}

O elemento contêiner como um elemento WebdriverIO.

__Tipo:__ `WebdriverIO.Element`

##### `root` {#root}

O componente raiz do template.

__Tipo:__ `HTMLElement`

##### `$root` {#root-1}

O componente raiz como um elemento WebdriverIO.

__Tipo:__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

Método auxiliar para aguardar até que o componente esteja pronto.

```ts
import { render, waitForChanges } from '@wdio/browser-runner/stencil'
import { MyComponent } from './component.tsx'

const page = render({
    components: [MyComponent],
    html: '<my-component></my-component>'
})

expect(page.root.querySelector('div')).not.toBeDefined()
await waitForChanges()
expect(page.root.querySelector('div')).toBeDefined()
```

## Atualizações de Elementos {#element-updates}

Se você definir propriedades ou estados em seu componente Stencil, precisará gerenciar quando essas alterações devem ser aplicadas ao componente para que ele seja renderizado novamente.


## Exemplos {#examples}

Você pode encontrar um exemplo completo de uma suíte de testes de componentes WebdriverIO para Stencil em nosso [repositório de exemplos](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter).