---
id: export
title: Exporter une session sous forme de test
description: Transformez les étapes exécutées dans wdio session en spec, page objects et commandes personnalisées.
---

`export` écrit une spec à partir des étapes enregistrées. Les refs sont remplacées par des sélecteurs stables. Pour une page web, le premier des sélecteurs suivants qui correspond à exactement un élément est utilisé : un identifiant de test (`data-testid`, `data-test`, `data-qa`), un [sélecteur de rôle](/docs/selectors#role-selector) tel que `role/button[name="Add to cart"]`, un nom accessible (`aria/Add to cart`), un id, le texte d'un bouton ou d'un lien, le nom d'un champ de formulaire, et enfin un chemin CSS.

Un sélecteur de rôle ou un nom accessible est ignoré lorsque le nom calculé par le snapshot risque de ne pas être celui calculé par le driver, par exemple un nom à côté d'une icône, avec une espace insécable ou réparti sur plusieurs éléments de type bloc. Cela se produit en WebDriver BiDi et dans les sessions classiques, et le texte ou le chemin CSS est alors utilisé. Lorsque l'élément n'a aucun sélecteur, comme l'un de plusieurs boutons sans nom à l'intérieur de shadow roots, l'action s'exécute quand même sur la ref. L'étape est enregistrée sous la forme `ref('e12')` avec un commentaire : elle est rejouée dans la session, mais `export` s'arrête avec `Step N still contains ref()` jusqu'à ce que l'étape soit supprimée ou réécrite avec un sélecteur.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` affiche les étapes avant l'export. `history clear` les supprime.

## Page objects {#page-objects}

`--page-objects` écrit un page object à côté de la spec. Les sélecteurs sont regroupés selon le chemin sur lequel ils ont été exécutés. Un `$('…')` littéral dans une étape enregistrée devient un getter. `$$`, les chaînes qui contiennent par hasard `$('…')` et un `$(selector)` dynamique restent inchangés.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

La commande refuse d'écraser un page object déjà présent dans le répertoire de sortie. Changez `--out` ou supprimez d'abord ce fichier. Le fichier de spec lui-même est réécrit.

Un `import` en haut d'une étape `exec` est remonté en haut de la spec, en dehors de la fonction de test.

## Helpers {#helpers}

Ajoutez un fichier sous `.wdio/helpers/` lorsqu'une étape est trop longue pour `exec`. Chaque fichier exporte par défaut une fonction qui reçoit le navigateur et enregistre des commandes avec `addCommand`. Les imports relatifs restent relatifs à ce fichier. Les imports de paquets nus sont résolus depuis le projet.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Les helpers sont chargés à l'ouverture de la session, puis à nouveau avec `npx wdio session helpers --reload`. Si `.wdio/helpers` n'existe pas encore, la session le surveille. Les helpers deviennent des commandes personnalisées dans le test exporté.

## Étapes suivantes {#next-steps}

- [Exécuter du code](/docs/session/exec) — les étapes que `export` enregistre
- [Commandes](/docs/session-commands) — les options de `export`, `history` et `helpers`