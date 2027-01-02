---
id: githubactions
title: Github Actions
description: "Ejecuta tus pruebas de WebdriverIO en GitHub Actions añadiendo un archivo de flujo de trabajo a tu repositorio."
---

Si tu repositorio está alojado en Github, puedes usar [Github Actions](https://docs.github.com/en/actions) para ejecutar tus pruebas en la infraestructura de Github.

1. cada vez que subes cambios
2. en cada creación de pull request
3. en horarios programados
4. mediante activación manual

En la raíz de tu repositorio, crea un directorio `.github/workflows`. Añade un archivo Yaml, por ejemplo `.github/workflows/ci.yaml`. Allí configurarás cómo ejecutar tus pruebas.

Consulta [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) como implementación de referencia, y [ejecuciones de prueba de ejemplo](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Encuentra más información sobre la creación de archivos de flujo de trabajo en la [documentación de Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox en runners de Windows {#firefox-on-windows-runners}

De forma predeterminada, Geckodriver crea cada perfil temporal de Firefox en `%TEMP%`, en el disco del sistema `C:`. En un runner de Windows alojado en GitHub, varias sesiones de Firefox que se inician al mismo tiempo llenan la cola de disco de `C:`. Las sesiones de Firefox en ejecución dejan entonces de responder durante 5 a 20 segundos, y las pruebas exceden el tiempo de espera.

Cuando WebdriverIO inicia Geckodriver en Windows en GitHub Actions (`RUNNER_TEMP` está definido), crea los perfiles de Firefox en `RUNNER_TEMP`, que se encuentra en `D:` en los runners alojados en GitHub. Geckodriver sigue eliminando cada perfil cuando finaliza la sesión. Un `profileRoot` que definas siempre tiene prioridad. Para mantener los perfiles en `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

Medido en `windows-latest` (Windows Server 2025, 2 núcleos, 4 procesadores lógicos), con hasta 4 sesiones de Chrome y Firefox al mismo tiempo, 10 jobs cada uno:

| Perfiles en | Bloqueos de Firefox de 5 s o más | Inicio de sesión (`POST /session`), mediana / máx. |
|---|---|---|
| `%TEMP%` en `C:` | 14, en 7 de 10 jobs | 7.3 s / 36.0 s |
| `RUNNER_TEMP` en `D:` | 0 | 2.3 s / 13.0 s |

Otros sistemas de CI no definen `RUNNER_TEMP`, por lo que los perfiles permanecen en `%TEMP%`. Si observas los mismos bloqueos allí, establece `profileRoot` en una carpeta de un disco que no sea el disco del sistema:

| Sistema de CI | Predeterminado en WebdriverIO | Carpeta temporal del CI |
|---|---|---|
| GitHub Actions, alojado en GitHub | perfiles en `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, autoalojado | perfiles en `RUNNER_TEMP` (comprueba que no esté en el disco del sistema) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (no medido) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Otros sistemas de CI | `%TEMP%` | — |