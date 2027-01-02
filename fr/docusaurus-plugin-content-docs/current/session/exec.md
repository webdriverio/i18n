---
id: exec
title: Exécuter du code dans une session
description: Exécutez du code et des assertions WebdriverIO dans une session wdio active avec exec.
---

`exec` exécute du code WebdriverIO dans la session ouverte. Utilisez-le lorsqu'une étape va au-delà d'un simple `click` ou `fill`, ainsi que pour chaque assertion.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Utilisez toujours `await` avec les commandes. `$` renvoie un seul élément et lève une exception lorsqu'il est absent. `$$` renvoie une liste. Il n'existe pas de mode synchrone ni de `browser.element`.

Les noms que vous déclarez restent disponibles dans l'`exec` suivant. Un `import` de premier niveau est chargé depuis le répertoire du projet.

## Arguments {#arguments}

`--args` transmet un tableau JSON que le code lit sous le nom `args`. Le code enregistré et exporté contient les valeurs écrites en dur, de sorte que chaque étape s'exécute sans elles :

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

Le code qui déclare ou assigne `args` est rejeté lorsque des args sont transmis. Chaque utilisation de `args` est remplacée en ligne par une nouvelle valeur ; ainsi, une comparaison d'identité et une mutation via une méthode, comme `args.push(1)`, ne sont pas conservées dans le code enregistré et exporté.

## Assertions {#assertions}

Placez les assertions dans `exec` avec `expect-webdriverio`. Installez-le dans votre projet. Sans lui, `expect(...)` échoue avec une indication d'installation.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

Utilisez `visual check <tag>` lorsque la question porte sur l'apparence de l'écran. Cette commande nécessite `@wdio/visual-service` :

```sh
npx wdio session visual check cart
```

`visual accept cart` copie la dernière image réelle pour ce tag par-dessus l'image de référence. Elle ne copie pas les images plus anciennes qui partagent le même préfixe de tag.

## Quand utiliser un raccourci à la place {#when-to-use-a-shortcut-instead}

`click`, `fill`, `type`, `press` et `tap` sont plus courts que `exec` pour une seule interaction, et ils affichent la ligne WebdriverIO qu'ils ont exécutée. Privilégiez-les avec une référence issue du dernier [snapshot](/docs/session/snapshots). Utilisez `exec` pour les attentes, les assertions et tout ce qui nécessite plus d'une commande.

## Étapes suivantes {#next-steps}

- [Exporter un test](/docs/session/export) — enregistrez les étapes, y compris `exec`
- [Commandes](/docs/session-commands) — options de `exec` et `visual`