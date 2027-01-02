---
id: headless-and-display-servers
title: Headless-режим і сервери дисплея
description: Запуск браузерів у headed-режимі та десктопних застосунків у Linux CI і контейнерах за допомогою віртуального дисплея Weston або Xvfb, який запускає testrunner, зокрема його параметри, рецепти для CI та усунення несправностей.
---

У Linux, коли дисплей недоступний, testrunner запускає віртуальний сервер дисплея на час виконання: [Weston](https://gitlab.freedesktop.org/wayland/weston) у headless-режимі або, як запасний варіант, [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer). На цій сторінці описано, коли це відбувається, як це налаштувати та як воно поводиться в CI і Docker. У більшості конфігурацій достатньо встановити Weston або Xvfb у ваш образ або вказати `displayServerAutoInstall: true` у конфігурації.

## Коли використовувати віртуальний дисплей, а коли нативний headless-режим {#when-to-use-a-virtual-display-vs-native-headless}

Віртуальний дисплей надає браузерам і застосункам екран там, де його немає, наприклад на CI-раннерах і в контейнерах. Залишайте його, якщо:

- Ви тестуєте десктопні застосунки, яким потрібне справжнє вікно.
- Вашим тестам потрібен браузер у headed-режимі, наприклад щоб збігатися з еталонними скриншотами, знятими з видимим браузером.
- Chrome не запускається з помилкою `DevToolsActivePort file doesn't exist` або `user data directory is already in use`, як описано в розділі [Усунення несправностей](#troubleshooting).

Для браузерних тестів, яким не потрібне видиме вікно, нативний headless-режим, наприклад `--headless=new` у Chrome, має менші накладні витрати. Використовуйте разом із ним `displayServerEnabled: false`, інакше testrunner все одно запустить сервер дисплея. Так само робіть, коли всі ваші браузери працюють у хмарному сервісі або на віддаленому гріді, адже локально дисплей нічому не потрібен.

## Як це працює {#how-it-works}

Testrunner запускає один сервер дисплея перед хуком `onPrepare` будь-якого сервісу та встановлює його змінні середовища в `process.env`:

| Змінна | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | не встановлюється |
| `DISPLAY` | не встановлюється | перший вільний дисплей, наприклад `:0` |
| `XDG_RUNTIME_DIR` | приватний каталог у `/tmp` для цього запуску | без змін |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

Ці змінні успадковують воркери, а також драйвери й застосунки, які сервіси запускають в `onPrepare`. Браузери та GUI-тулкіти обирають Wayland або X11 на їх основі. Під Weston приватний `XDG_RUNTIME_DIR` замінює на час запуску будь-яке ваше попереднє значення.

Сервер дисплея працює, доки не завершаться хуки `onComplete`, тож сервіси можуть користуватися ним під час завершення роботи. Потім testrunner зупиняє його та відновлює попередні значення. Якщо процес завершується раніше, зокрема через Ctrl+C, сервер дисплея завершується разом із ним.

Testrunner запускає сервер дисплея лише тоді, коли виконуються всі ці умови:

- Він працює в Linux.
- Не встановлено ані `DISPLAY`, ані `WAYLAND_DISPLAY`.
- `displayServerEnabled` не дорівнює `false`.

Якщо дисплей уже існує, testrunner використовує його та нічого не запускає. Якщо встановлено лише `WAYLAND_DISPLAY`, наприклад Weston, який запускає ваш CI, testrunner однаково встановлює `XDG_SESSION_TYPE`, `GDK_BACKEND` і `ELECTRON_OZONE_PLATFORM_HINT` у значення `wayland` на час запуску. Це гарантує, що браузери використовуватимуть правильний дисплей, перевизначаючи успадковані значення, як-от `XDG_SESSION_TYPE=tty` після входу через SSH, які спрямували б їх до X11, де сервера немає. Так відбувається навіть із `displayServerEnabled: false`, оскільки цей параметр керує лише тим, чи запускається сервер дисплея.

### Який сервер дисплея використовується {#which-display-server-is-used}

Зі значенням за замовчуванням `displayServer: 'auto'` testrunner спершу пробує Weston, а потім Xvfb. Встановлені сервери перевіряються до будь-якого встановлення, тож наявний Xvfb буде використано замість встановлення Weston. Якщо Weston не вдається запустити, testrunner переходить на Xvfb. Якщо не запускається жоден сервер дисплея, testrunner записує попередження в лог, і запуск продовжується без нього. З `displayServer: 'wayland'` або `displayServer: 'xvfb'` testrunner пробує лише відповідний сервер.

Підтримується Weston 10 і новіші. Ubuntu 22.04 і Debian 11 постачаються з Weston 9, а Enterprise Linux 9 з увімкненим EPEL отримує Weston 8, тому там встановіть `displayServer: 'xvfb'`. Weston запускається без Xwayland, тож не надає `DISPLAY`. Якщо вашим тестам або інструментам потрібен X11, наприклад `xdotool`, `xclip` чи Java-застосунок, встановіть `displayServer: 'xvfb'`.

### Фокус вікна {#window-focus}

Усі воркери використовують один і той самий дисплей. У WebdriverIO v9 кожен воркер обгортався в `xvfb-run` і отримував власний дисплей, тому його браузер завжди мав фокус. Тепер браузери на основі Chromium, як-от Chrome і Edge, можуть не мати фокуса: під Weston жодне вікно не отримує фокус, а під Xvfb фокус має лише останнє відкрите вікно. Введення через WebDriver і далі доходить до сторінки, але `document.hasFocus()` повертає `false`, події `focus` не спрацьовують, а стилі `:focus` не застосовуються. Якщо ваші тести залежать від фокуса, увімкніть емуляцію фокуса — експериментальну команду Chrome DevTools Protocol (CDP), яка зберігається між завантаженнями сторінок:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    before: async () => {
        if (browser.isChromium) {
            await browser.sendCommandAndGetResult('Emulation.setFocusEmulationEnabled', { enabled: true })
        }
    }
}
```

Firefox це не стосується, оскільки під WebDriver він вважає свої сторінки сфокусованими.

### Самостійні скрипти {#standalone-scripts}

Testrunner сам запускає сервер дисплея. Самостійний скрипт, який викликає `remote()`, може запустити його за допомогою `startDisplayDaemonFromConfig` з `@wdio/display-server`. Функція приймає ті самі параметри `displayServer*`, встановлює змінні дисплея в `process.env`, щоб браузер їх успадкував, і відновлює їх під час `stop()`:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// null поза Linux, коли дисплей X11 уже існує або коли жоден не запускається. За наявного
// дисплея Wayland повертає дескриптор, чий stop() відновлює встановлені ним змінні сесії.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

Також можна запустити скрипт під `xvfb-run`, як у розділі [Використання наявного дисплея](#using-an-existing-display).

## Налаштування браузерів {#browser-setup}

### Браузери, які запускає WebdriverIO {#browsers-webdriverio-launches}

Ці браузери не потребують налаштування:

- Chrome і Edge 140 і новіші, а також Chrome for Testing 135 і новіші, дотримуються `XDG_SESSION_TYPE=wayland`, яке встановлює сервер дисплея.
- Старіші Chrome і Edge ігнорують `XDG_SESSION_TYPE`. Для них WebdriverIO додає `--ozone-platform=wayland` до аргументів кожного Chrome і Edge, які він запускає, поки працює Wayland без X-сервера, якщо аргументи ще не задають `--ozone-platform` або `--headless`.
- Застосунки Electron: Electron 38 і новіші дотримуються `XDG_SESSION_TYPE`, а Electron з 28 по 37 — `ELECTRON_OZONE_PLATFORM_HINT`, яке також встановлює сервер дисплея. Electron 27 і старіші покладаються на прапорець `--ozone-platform=wayland`, який WebdriverIO додає під час запуску застосунку через Chromedriver.
- Firefox і GTK-застосунки, як-от застосунки Tauri, обирають Wayland на основі `WAYLAND_DISPLAY` і `GDK_BACKEND`. Firefox до версії 120 не тестувався.

### Браузери, які WebdriverIO не запускає {#browsers-webdriverio-doesnt-launch}

Браузери на гріді або в хмарному сервісі не потребують налаштування, оскільки працюють на дисплеї віддаленого хоста.

Локальні браузери, які запускає щось інше, наприклад драйвер, який ви запустили, сервер Appium або власний лаунчер сервісу, не отримують прапорець WebdriverIO `--ozone-platform=wayland`. Chrome і Edge 140 і новіші, а також Electron 28 і новіші, його не потребують, оскільки дотримуються змінних сесії, а от старіші Chrome і Edge — потребують. Що робити, залежить від того, коли запускається браузер:

- **Під час запуску**, наприклад з `onPrepare` сервісу, новішим браузерам нічого не потрібно, оскільки вони успадковують дисплей і змінні сесії. Для старіших Chrome і Edge або:
  - встановіть `displayServer: 'xvfb'`, щоб використовувати Xvfb, або
  - встановіть `displayServer: 'wayland'` і додайте `--ozone-platform=wayland` до їхніх аргументів, щоб використовувати Weston.
- **До WebdriverIO**, наприклад з попереднього кроку CI або з іншої оболонки, вони не можуть використовувати сервер дисплея, який запускає WebdriverIO, оскільки не успадковують його змінні. Запустіть дисплей самостійно, як у розділі [Використання наявного дисплея](#using-an-existing-display), і або:
  - використовуйте Xvfb, якому більше нічого не потрібно, або
  - використовуйте Weston, а потім експортуйте `XDG_SESSION_TYPE=wayland` (Chrome і Edge 140 і новіші, Electron 38 і новіші) або `ELECTRON_OZONE_PLATFORM_HINT=wayland` (Electron з 28 по 37) і додайте `--ozone-platform=wayland` до аргументів старіших Chrome і Edge.

## Конфігурація {#configuration}

Усі параметри наведено в [довіднику з конфігурації](/docs/configuration#displayserverenabled). Наприклад:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Встановити сервер дисплея, якщо жоден не встановлено
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Завжди використовувати Xvfb меншого розміру, встановлений власною командою, яка передбачає контейнер із правами root
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

Власна команда спільна для обох серверів. З `displayServer: 'auto'` вона спершу виконується для Weston, а повторно для Xvfb — лише якщо Weston досі недоступний або не запускається, а Xvfb досі відсутній. Встановіть `displayServer` у той сервер, який встановлює ваша команда, як у цьому прикладі.

Параметри v9 `autoXvfb` і `xvfb*` застаріли й будуть видалені у v11. Їхні заміни наведено в [посібнику з міграції на v10](/docs/v10-migration#virtual-displays-on-linux).

## CI і Docker {#ci-and-docker}

Попередньо встановіть сервер дисплея у ваш образ або встановіть `displayServerAutoInstall: true`, щоб він встановлювався на початку запуску.

### Попереднє встановлення сервера дисплея {#preinstalling-a-display-server}

#### Weston {#weston}

В Ubuntu 24.04 або Debian 12 і новіших:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

У RHEL 10 і Oracle Linux 10 самостійно увімкніть EPEL і CodeReady Builder згідно з [документацією EPEL](https://docs.fedoraproject.org/en-US/epel/getting-started/), а потім встановіть `weston`.

Щоб обгорнути testrunner у власний Weston, як у розділі [Використання наявного дисплея](#using-an-existing-display), також встановіть `xwayland-run`. Він доступний як пакет для Debian 13, Ubuntu 24.04, Fedora і openSUSE Tumbleweed. Без нього вам доведеться запускати Weston у фоні з власними `XDG_RUNTIME_DIR` і `WAYLAND_DISPLAY` та чекати на його сокет перед запуском WebdriverIO. Як альтернатива, використовуйте Xvfb.

#### Xvfb {#xvfb}

В Ubuntu або Debian:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 і Debian 11 постачаються із занадто старим Weston, тому там використовуйте Xvfb. Якщо встановлено лише Xvfb, testrunner використовує його без додаткового налаштування.

Для інших дистрибутивів використовуйте назви пакетів із розділу [Підтримка автоматичного встановлення](#automatic-installation-support).

### Використання наявного дисплея {#using-an-existing-display}

Якщо ваш CI вже надає дисплей, testrunner використовує його та нічого не запускає.

Щоб використовувати Weston, обгорніть testrunner у `wlheadless-run` з пакета `xwayland-run`. Він надає Weston приватний runtime-каталог і чекає на його сокет, а прапорці відповідають Weston, який запускає testrunner:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Щоб використовувати Xvfb, обгорніть testrunner у `xvfb-run`:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## Підтримка автоматичного встановлення {#automatic-installation-support}

`displayServerAutoInstall` працює з наведеними нижче менеджерами пакетів. Встановлення відбувається в неінтерактивному режимі з тайм-аутом 240 секунд. З будь-яким іншим менеджером пакетів встановіть сервер дисплея самостійно.

| Менеджер пакетів | Дистрибутиви | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- В Arch Linux встановлення виконує `pacman -Syu`, тобто повне оновлення системи, оскільки Arch не підтримує часткові оновлення. На застарілому образі це може перевищити ліміт у 240 секунд, тому там встановлюйте сервер дисплея заздалегідь.
- Enterprise Linux 10 не має Xvfb і постачає Weston лише в EPEL, який потребує CRB. У CentOS Stream, AlmaLinux і Rocky Linux встановлення вмикає обидва й залишає їх увімкненими. У RHEL і Oracle Linux налаштуйте їх самостійно, як у розділі [Попереднє встановлення сервера дисплея](#preinstalling-a-display-server).

## Логи {#logs}

Сервер дисплея працює в процесі лаунчера, тому його повідомлення потрапляють у лог лаунчера: `wdio.log` у вашому `outputDir` або в термінал, якщо `outputDir` не задано. Лог показує, який сервер дисплея запустився і які змінні він встановив. Для детальнішої інформації підвищте рівень логування:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## Усунення несправностей {#troubleshooting}

### Chrome завершується з помилкою `DevToolsActivePort file doesn't exist` {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

Повне повідомлення: `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`. Поширена причина — Chrome у headed-режимі без дисплея, на якому можна відкрити вікно. Перевірте в [лозі лаунчера](#logs), який сервер дисплея запустився. Якщо жоден, див. [У лозі лаунчера з'являється `No display server could be started`](#the-launcher-log-shows-no-display-server-could-be-started). Якщо вашим тестам не потрібне видиме вікно, використовуйте натомість нативний headless-режим, як у розділі [Коли використовувати віртуальний дисплей, а коли нативний headless-режим](#when-to-use-a-virtual-display-vs-native-headless).

### Chrome завершується з помилкою `user data directory is already in use` {#chrome-fails-with-user-data-directory-is-already-in-use}

Повне повідомлення починається з `session not created: probably user data directory is already in use`. Воно часто вводить в оману: зазвичай це означає, що браузер аварійно завершився й перезапустився з каталогом профілю попереднього екземпляра. Стабільний дисплей часто це вирішує. Якщо ні, передавайте унікальний `--user-data-dir` для кожної сесії. Без `--user-data-dir` ChromeDriver використовує новий тимчасовий профіль для кожної сесії. WebdriverIO ніколи не змінює й не видаляє встановлений вами `--user-data-dir`, тож задайте його, щоб зберегти профіль.

### У лозі лаунчера з'являється `No display server could be started` {#the-launcher-log-shows-no-display-server-could-be-started}

Повне повідомлення: `No display server could be started; continuing without a virtual display`. Жоден сервер дисплея не встановлено або жоден не запустився. Причину вказують попередні повідомлення:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` або `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: нічого не встановлено, а автоматичне встановлення вимкнене.
- `wayland failed to start: ...` або `xvfb failed to start: ...`: далі йде вивід помилок сервера.
- `Failed to install Weston` або `Failed to install Xvfb`: встановлення не вдалося.
- `wayland still not found after installing` або `xvfb still not found after installing`: встановлення пройшло успішно, але не надало цей сервер, наприклад тому, що власна `displayServerAutoInstallCommand` встановлює лише інший. Встановіть `displayServer` у той сервер, який встановлює ваша команда.

Встановіть Weston або Xvfb у ваш образ або встановіть `displayServerAutoInstall: true`.

### Xvfb завершується з помилкою `Failed to find a socket to listen on` {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb створює свій сокет у `/tmp/.X11-unix`. Якщо цей каталог існує, він має бути доступним для запису користувачу, від імені якого запускаються тести, як це забезпечує режим `1777`.

### Chrome або Electron завершується під Weston з помилкою `Missing X server or $DISPLAY` {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

Браузер спробував використати X11 замість Wayland. Якщо його запустив не WebdriverIO, див. [Браузери, які WebdriverIO не запускає](#browsers-webdriverio-doesnt-launch). В іншому разі видаліть `--ozone-platform=x11` з його аргументів.

### Тести, що залежать від фокуса, не проходять у Chrome або Edge {#focus-dependent-tests-fail-in-chrome-or-edge}

`document.hasFocus()` повертає `false`, оскільки сторінки на спільному дисплеї можуть не мати фокуса. Увімкніть емуляцію фокуса, як у розділі [Фокус вікна](#window-focus).

### Інструмент або застосунок X11 завершується під Weston з помилкою `cannot open display` або `Can't open display` {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston не надає `DISPLAY`. Встановіть `displayServer: 'xvfb'`, щоб testrunner натомість запускав Xvfb. Якщо ви запустили Weston самостійно, обгорніть запуск у `xvfb-run`, оскільки testrunner використовує наявний дисплей, а не запускає новий.

## Наступні кроки {#next-steps}

- Довідник із [конфігурації](/docs/configuration#displayserverenabled) для кожного параметра `displayServer*`.
- [Посібник з міграції на v10](/docs/v10-migration#virtual-displays-on-linux) із замінами для параметрів v9 `autoXvfb` і `xvfb*`.
- [Docker](/docs/docker) і [GitHub Actions](/docs/githubactions) для запуску вашого набору тестів у CI.
- [Десктопні застосунки](/docs/platforms/desktop#linux) для Electron, Tauri і Dioxus у Linux.