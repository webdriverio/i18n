---
id: targets
title: Цілі сесії
description: Відкрийте браузер, мобільний застосунок, десктопний застосунок, застосунок Electron або хмарний пристрій за допомогою wdio session.
---

`wdio session open` запускає сесію. Перший аргумент — це ціль. Повторно використовуйте сесію `default`. Передавайте `-s <name>` лише тоді, коли вам потрібні дві сесії одночасно. Спершу запустіть `npx wdio session doctor <target>`, якщо ціль потребує Appium, десктопного драйвера або облікових даних хмарного сервісу.

Плеєри Chrome, Android та Electron керують тим самим [демонстраційним застосунком WebdriverIO](https://github.com/webdriverio/native-demo-app) (тестовий застосунок Expo, тег `v2.2.0`). Chrome та Electron використовують локальний вебсервер Expo у звичайному десктопному вікні. Android встановлює [apk релізу v2.2.0](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). iOS встановлює застосунок v2.2.0 для симулятора (`org.wdiodemoapp`) і використовує `touchId`. Кожен плеєр вводить команду, після чого вікно показує результат. Призупиніть відтворення або перейдіть до попередньої чи наступної команди, щоб прочитати рядок, який змінив вікно.

Спільний сценарій такий: відкрити застосунок, увійти як `alice@webdriver.io` / `supersecret`, дістатися до логотипа-робота («You found me!!!»), а потім скласти пазл із 9 частин. Chrome та Electron також задають місцезнаходження та нічний час на екрані Weather, відкривають вбудований WebView із головною сторінкою WebdriverIO і перетягують карусель. Плеєр Android прокручує нативний екран свайпів до того самого робота. `export` записує специфікацію Mocha для сесії, якою ви щойно керували.

<a id="postcard"></a>

## Браузери {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome відкривається в headless-режимі. Додайте `--headed`, щоб показати вікно. Chrome, Firefox та Edge завантажуються під час першого використання, якщо їх не встановлено. Локальний Safari потребує macOS. Хмарний або віддалений Safari працює з будь-якого хоста.

### User agent у headless-режимі {#user-agent-in-headless-mode}

Headless Chrome та Edge ідентифікують себе в user agent як `HeadlessChrome/<version>`. Видиме вікно того самого браузера надсилає `Chrome/<version>`. Багато сайтів відхиляють запити з headless-токеном: Akamai відповідає «Access Denied», а Cloudflare показує «Just a moment...». Вони ухвалюють рішення на основі запиту, ще до виконання будь-якого скрипту сторінки. У такому разі агент побачить сторінку блокування, якої людина, що відкриває той самий сайт, ніколи не отримує.

Тому headless-сесія Chrome або Edge надсилає той user agent, який надіслало б видиме вікно того самого браузера. Це змінює лише токен. Автоматизацію це не приховує:

- `navigator.webdriver` залишається `true`.
- Власні маркери chromedriver і далі присутні на сторінці.
- Сайти, які перевіряють наявність автоматизації, усе одно її бачать.

Поки user agent перевизначено, Chrome не надсилає user agent client hints, тому `navigator.userAgentData.brands` порожній. Перевизначення потребує WebDriver BiDi, тому сесія, відкрита з `--no-bidi`, зберігає headless user agent.

Щоб надіслати конкретний user agent, передайте його як аргумент браузера. Тоді сесія не змінює user agent:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

Якщо сайт усе ще показує перевірку на бота, спробуйте видиме вікно з `--headed`. Якщо й воно заблоковане, сайт не пропускає автоматизовані браузери. Повідомте про це, замість того щоб намагатися обійти перевірку.

Вікно Chrome у headed-режимі зберігає панель вкладок і адресний рядок — саме так його можна відрізнити від вікна Electron. `--viewport 1280x800` — це звичайна сторінка браузера. У вебверсії застосунок використовує ліву бічну панель. Логотип WebdriverIO розташований угорі цієї панелі. Пункти меню: Home, Weather, Web, Login, Forms, Swipe, Drag, Perms і Data. Головний екран перелічує браузер і десктоп поряд з iOS та Android.

Weather зчитує `navigator.geolocation` і `Date`. `geolocation 35.6762 139.6503` — це Токіо. Налаштування застосовується під час наступного завантаження, тому виконайте `reload` перед `click "aria/Weather"`. Після цього віджет показує Токіо, 21° і дощ. `emulate clock 2026-06-21T23:30:00Z` перемикає ту саму картку з денного неба на нічне та встановлює годинник на 11:30 PM. Друга команда `emulate clock` замінює першу.

Вкладка WebView завантажує `https://webdriver.io/` усередині застосунку. Login чекає приблизно 1,5 секунди, а потім відкриває діалог із текстом `Success` і `You are logged in!`. Поки триває це очікування, кнопка LOGIN залишається помаранчевим елементом розміром 200×50. `dialog accept` закриває діалог. `swipe` доступний лише на мобільних пристроях. Перетягніть `[data-testid=Carousel]` на `aria/Next card` двічі, щоб гортати карусель. Записана вебзбірка слухає `pointerup` на `document`, тому перетягування може починатися на каруселі, а вказівник можна відпустити на `Next card`, який розташований поза каруселлю. `scroll down --px 560` прокручує до робота WebdriverIO. Підпис під ним — «You found me!!!». Частини пазла — від `aria/drag-l2` до `aria/drag-l3`, їх скидають на відповідну ціль `aria/drop-…`. Порядок у лотку: `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

Повторіть `drag` для `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` і `l3`.

<SessionTarget id="browser" />

`--viewport 1280x720` задає початковий розмір. `--arg` додає аргумент браузера і може повторюватися. `--profile <dir>` зберігає профіль між відкриттями.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android та iOS {#android-and-ios}

Android та iOS працюють через Appium 3. `doctor android` повідомляє про відсутній сервер чи драйвер і наводить команду встановлення.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Для встановленого пакета Android використовуються `--package` і `--activity`. Мобільний веб використовує `--browser chrome` або `--browser safari` замість застосунку. `--appium-url http://127.0.0.1:4723/` під'єднується до вже запущеного сервера. URL хмарного застосунку, як-от `bs://…`, передається як `--app` і не вважається локальним файлом.

<a id="native-boarding-pass"></a>

### Нативний демонстраційний застосунок {#native-demo-app}

На емуляторі чи пристрої той самий тестовий застосунок — це apk v2.2.0:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` чекає до восьми хвилин. UiAutomator2 встановлює сервер і запускає інструментування, перш ніж застосунком можна буде користуватися, а це повільніше, ніж запуск браузера. Перший запит не повторюється: повторна спроба запустила б другу сесію Appium на тому самому пристрої, поки перша ще встановлюється. `tap "~Login"`, `fill`, а потім `tap "~button-LOGIN"` виконує вхід із тими самими email і паролем. На невисокому екрані кнопка LOGIN розташована нижче видимої області, тому прокрутіть `~Login-screen` перед цим натисканням. `dialog accept` закриває сповіщення про успіх, і його потрібно виконувати після того, як сповіщення з'явиться на екрані. Текст сповіщення — `Success` / `You are logged in!`.

Кнопка відбитка пальця — `~button-biometric`. Вона з'являється у формі входу лише після реєстрації відбитка, тому цей плеєр її не натискає. `exec -e "await browser.fingerPrint(1)"` відповідає на системний запит (`fingerPrint` доступний лише для Android; підкоманди `wdio session` для нього немає).

`tap "~Webview"` — це вбудований WebView з `https://webdriver.io/`. На програмному емуляторі з одним CPU рендерер WebView аварійно завершується з `SIGTRAP` у `libmonochrome` після напису LOADING, і сторінка так і не відмальовується. Плеєр цю вкладку не чіпає.

`tap "~Swipe"` відкриває карусель. `swipe left` її не гортає: карусель — це `react-native-reanimated-carousel`, і свайп UIAutomator повертає її до першої картки. Повторюваний `exec` із `mobile: swipeGesture` на scroll view — ось що показує робота та підпис «You found me!!!». Повноекранний `swipe up` від нижнього краю натомість відкриває інтерфейс знімка екрана Android. `drag "~drag-l2" "~drop-l2"` (та інші вісім пар у порядку лотка) завершує пазл. Останній кадр — складений робот і кнопка повтору.

`-s android` зберігає цю сесію поряд із браузерною. Приберіть `-s android`, якщо це єдина сесія. `open` використовує пакет і activity, уже встановлені з apk, з `--no-reset`, щоб зареєстрований відбиток зберігся. `"~Login"` — це accessibility-мітка вкладки. `wait` не застосовується до нативної сесії.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

Повторіть `drag` для `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` і `l3`.

<SessionTarget id="android" />

### Симулятор iOS {#ios-simulator}

Ті самі екрани є у збірці v2.2.0 для симулятора, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). Розпакуйте архів і встановіть `wdiodemoapp.app` на завантажений симулятор (`xcrun simctl install booted`). Bundle id — `org.wdiodemoapp`. Цей бінарний файл — застосунок для iPhone Simulator (arm64, iOS 15.1 або новіша). Він потребує macOS і Xcode. Плеєра для iOS на цій сторінці немає.

Вхід, свайп і перетягування використовують ті самі accessibility-мітки, що й Android. `swipe left` на симуляторі не запускався. На apk для Android він цю карусель не гортає. Біометричний виклик — `browser.touchId(true)`, а не `fingerPrint`. `touchId` потребує capability `appium:allowTouchIdEnroll` зі значенням `true` (передайте її через `--capabilities`). Зареєструйте Touch ID на симуляторі до відкриття форми входу, інакше біометрична кнопка залишиться прихованою.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

Повторіть `drag` для решти восьми частин у тому самому порядку лотка, що й для Android.

## Десктопні застосунки {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` потребує macOS. `windows` потребує Windows. `--app Root` під'єднується до робочого столу. Встановлений застосунок Windows вказується за його application id, наприклад `--app Microsoft.WindowsCalculator`. Шлях або `.exe` розпізнається як файл.

<a id="launch-console"></a>

## Electron, Tauri та Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Без шляху до застосунку `open electron` (або `open electron <dir>`, або `--root-dir <dir>`) дозволяє `@wdio/electron-service` знайти запакований застосунок за конфігурацією Electron Forge або electron-builder у цьому каталозі. Замість шляху також працює `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'`. Для точки входу потрібен пакет `electron`, встановлений у кореневому каталозі.

`open tauri ./my-app` і `open dioxus ./my-app` потребують свого драйвера в `PATH`, якщо сесію не запускає сам сервісний пакет. На Linux без `DISPLAY` або `WAYLAND_DISPLAY` встановіть Xvfb або weston. Electron залишається на класичному протоколі WebDriver. Передайте `--app-arg`, щоб переслати прапорець застосунку, зокрема `--app-arg=--no-sandbox`, коли цього вимагає середовище. Значення, що починається з `-`, має використовувати `=`, бо інакше строгий парсер сприйме його як окрему опцію.

Встановіть `electron` і `@wdio/electron-service` у каталог, який ви відкриваєте, і запустіть `doctor electron` із каталогу цього проєкту, щоб перевірити обидва. `main.js` використовує `import`, тому `package.json` у цьому каталозі потребує `"type": "module"` (або назвіть файл `main.mjs`). Підлаштуйте розмір вікна під робочу область, щоб на меншому дисплеї рядок заголовка не опинився за межами екрана:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

Наведена нижче команда відкриття не вимикає пісочницю рендерера. Додавайте `--app-arg=--no-sandbox` лише тоді, коли середовище не може запустити Electron із пісочницею, як-от деякі контейнери Linux. Плеєр Electron завантажує той самий URL Expo у вікні 1280×800 без адресного рядка. Логотип, бічна панель, картка погоди, картка входу, карусель і пазл збігаються з браузерними. `-s electron` — це назва сесії, що використовується поряд із браузерною демонстрацією. Electron залишається на класичному протоколі, тому `geolocation` і `emulate clock` працюють через Chromedriver, а не через BiDi. Команди збігаються з Chrome, включно з `reload` перед Weather, за винятком діалогу успіху. На Linux `dialog accept` приймає нативне сповіщення, але його бульбашка залишається відмальованою. Ця бульбашка не є частиною сторінки, тому наступний клік не може до неї дістатися. Запис замінює `window.alert` на діалог усередині сторінки і виконує `click "aria/OK"`. Під час очікування кнопка LOGIN залишається помаранчевим елементом розміром 200×50. Карусель, прокручування та пазл використовують ті самі команди, що й Chrome.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

Повторіть `drag` для `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` і `l3`.

<SessionTarget id="electron" />

## Хмарні пристрої {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` — це `browserstack`, `saucelabs`, `testingbot` або `testmu`. Експортуйте ім'я користувача та ключ доступу провайдера. `doctor <provider>` перевіряє, чи їх задано, і не виводить значення. `--tunnel true` автоматично запускає тунель провайдера, коли застосунок, що тестується, працює на вашій машині: BrowserStack Local, Sauce Connect, TestingBot Tunnel або LambdaTest Tunnel. Кожен із них потребує свого пакета у вашому проєкті (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), а тунель TestingBot також потребує Java. `--tunnel <name>` запускає тунель під цією назвою. `--tunnel external` нічого не запускає: використовуйте його, коли запускаєте тунель самостійно, і передайте `--tunnel-name <name>`, щоб надіслати назву, під якою працює ваш тунель.

`--tunnel true` без назви дає тунелю згенеровану назву (`wdio-session-<id>`), щоб дві сесії випадково не використовували спільний тунель. Сесії в одному процесі, які вказують однакову назву тунелю, використовують його спільно, і він зупиняється після закриття останньої з них. Кожна CLI-сесія працює у власному процесі-демоні та запускає власний тунель, тому давайте одночасним CLI-сесіям різні назви тунелів. BrowserStack Local запускається без `force` під згенерованою назвою, тож одночасні сесії без назви зберігають кожна свій тунель. Іменований тунель BrowserStack (`--tunnel <name>` або `--tunnel-name <name>`) запускається з `force`, через що BrowserStack перед запуском завершує інші запущені екземпляри Local з тим самим ключем; використовуйте іменований тунель лише тоді, коли ті екземпляри застарілі.

## Конфігурація WebdriverIO {#a-webdriverio-config}

`open` може приймати файл конфігурації та індекс capability замість назви цілі:

```sh
npx wdio session open ./wdio.conf.ts 0
```

Конфігурація TypeScript завантажується через `tsx`, якщо він є у вашому проєкті. `tsx` необов'язковий: без нього конфігурація завантажується через type stripping у Node або jiti, а конфігурація, яку не вдалося завантажити, повідомляє `MISSING_DEPENDENCY` з рядком встановлення.

`--hostname`, `--port`, `--path` і `--protocol` спрямовують сесію на вже запущену кінцеву точку WebDriver. Закриття сесії не зупиняє цю кінцеву точку.

## Усунення несправностей {#troubleshooting}

| Повідомлення | Що робити |
| --- | --- |
| `MISSING_DEPENDENCY` | Встановіть пакет, названий у помилці. `doctor <target>` виводить той самий рядок встановлення. Electron потребує `@wdio/electron-service` і `electron` у каталозі, який ви відкриваєте. |
| `MISSING_APPIUM_DRIVER` | Виконайте рядок `npx appium driver install …` з помилки. |
| `MISSING_BINARY` | Додайте названий драйвер (`tauri-driver` або `wdio-dioxus-driver`) до `PATH`. |
| `MISSING_CREDENTIALS` | Експортуйте змінні, названі в помилці. |
| `NOT_SUPPORTED` | `macos` працює лише на macOS, а `windows` — лише на Windows. `swipe` доступний лише на мобільних пристроях. У Chrome та Electron перетягуйте `[data-testid=Carousel]` на `aria/Next card`. |
| `No dialog open.` | Сповіщення не відкрите. На Android дочекайтеся, поки сповіщення про успіх стане видимим, перш ніж виконувати `dialog accept`. В Electron на Linux нативна бульбашка може залишатися відмальованою після `acceptAlert` і все одно повідомляти про відсутність діалогу. Натомість плеєр використовує діалог усередині сторінки та `click "aria/OK"`. |
| `The instrumentation process cannot be initialized` | UiAutomator2 не почав слухати вчасно. Сесія дає 240 с на цей запуск після до 180 с на встановлення сервера. На програмному емуляторі з одним CPU і скіном 720×1280 apk v2.2.0 доходить до головного екрана. Образ 1080×2400 із двома CPU спричиняє ANR у `system_server`, і сервер так і не починає слухати. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Клієнт здався, поки Appium ще створював сесію. Android та iOS чекають на перший запит 480 с і не надсилають його повторно. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` призначений для браузерних сесій. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` — це виклик для Android. iOS використовує `browser.touchId`. |
| `App not found:` | Передайте шлях до наявного apk або використовуйте `--package` і `--activity` для вже встановленого застосунку. |
| `Pass --package <id>.` | `deeplink` на Android потребує `--package`. |

## Наступні кроки {#next-steps}

- [Знімки та посилання](/docs/session/snapshots) — прочитайте екран після `open`
- [Команди](/docs/session-commands) — усі прапорці `open`
- [wdio session](/docs/session) — типовий цикл роботи