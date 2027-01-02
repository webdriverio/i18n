---
id: export
title: Exportar una sesión como test
description: Convierte los pasos que ejecutaste en wdio session en un spec, page objects y comandos personalizados.
---

`export` escribe un spec a partir de los pasos grabados. Las refs se sustituyen por selectores estables. Para una página web, se utiliza el primero de los siguientes que coincida exactamente con un elemento: un test id (`data-testid`, `data-test`, `data-qa`), un [selector de rol](/docs/selectors#role-selector) como `role/button[name="Add to cart"]`, un nombre accesible (`aria/Add to cart`), un id, el texto de un botón o enlace, el nombre de un campo de formulario y, por último, una ruta CSS.

Un selector de rol o un nombre accesible se omite cuando el nombre calculado por el snapshot puede no coincidir con el que calcula el driver, por ejemplo, un nombre junto a un icono, con un espacio de no separación o repartido entre elementos de bloque. Esto ocurre tanto en WebDriver BiDi como en sesiones clásicas, y en su lugar se usa el texto o la ruta CSS. Cuando el elemento no tiene ningún selector, como uno de varios botones sin nombre dentro de shadow roots, la acción se sigue ejecutando sobre la ref. El paso se graba como `ref('e12')` con un comentario: se reproduce en la sesión, pero `export` se detiene con `Step N still contains ref()` hasta que el paso se elimine o se reescriba con un selector.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` muestra los pasos antes de exportar. `history clear` los descarta.

## Page objects {#page-objects}

`--page-objects` escribe un page object junto al spec. Los selectores se agrupan según la ruta en la que se ejecutaron. Un `$('…')` literal en un paso grabado se convierte en un getter. `$$`, las cadenas que casualmente contienen `$('…')` y un `$(selector)` dinámico se mantienen tal cual.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

El comando se niega a sobrescribir un page object que ya exista en el directorio de salida. Cambia `--out` o elimina primero ese archivo. El archivo del spec sí se vuelve a escribir.

Un `import` al principio de un paso `exec` se eleva al principio del spec, fuera de la función de test.

## Helpers {#helpers}

Añade un archivo en `.wdio/helpers/` cuando un paso sea demasiado largo para `exec`. Cada archivo exporta por defecto una función que recibe el navegador y registra comandos con `addCommand`. Los imports relativos se resuelven de forma relativa a ese archivo. Los imports de paquetes sin ruta se resuelven desde el proyecto.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Los helpers se cargan al abrir la sesión y de nuevo con `npx wdio session helpers --reload`. Si `.wdio/helpers` todavía no existe, la sesión vigila su creación. Los helpers se convierten en comandos personalizados en el test exportado.

## Próximos pasos {#next-steps}

- [Ejecutar código](/docs/session/exec) — los pasos que graba `export`
- [Comandos](/docs/session-commands) — flags de `export`, `history` y `helpers`