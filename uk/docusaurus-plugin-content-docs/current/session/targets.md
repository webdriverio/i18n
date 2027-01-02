---
id: targets
title: Цілі сесії
description: Відкрийте браузер, мобільний застосунок, десктопний застосунок, застосунок Electron або хмарний пристрій за допомогою wdio session.
---

`wdio session open` запускає сесію. Перший аргумент — це ціль. Повторно використовуйте сесію `default`. Передавайте `-s <name>` лише тоді, коли вам потрібні дві сесії одночасно. Спочатку виконайте `npx wdio session doctor <target>`, якщо ціль потребує Appium, десктопного драйвера або облікових даних хмарного сервісу.

Програвачі Chrome, Android та Electron керують тим самим [демо-застосунком WebdriverIO](https://github.com/webdriverio/native-demo-app) (тестовий застосунок на Expo, тег `v2.2.0`). Chrome та Electron використовують локальний вебсервер Expo у звичайному десктопному вікні. Android встановлює [apk релізу v2.2.0](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). iOS встановлює застосунок v2.2.0 для симулятора (`org.wdiodemoapp`) і використовує `touchId`. Кожен програвач вводить команду, після чого у вікні відображається результат. Поставте на паузу або перейдіть до попередньої чи наступної команди, щоб прочитати рядок, який змінив вікно.

Спільний сценарій такий: відкрити застосунок, увійти як `alice@webdriver.io` / `supersecret`, дістатися логотипа-робота («You found me!!!»), а потім завершити пазл із 9 частин. Chrome та Electron також задають розташування та нічний час у поданні Weather, відкривають вбудований WebView головної сторінки WebdriverIO і перетягують карусель. Програвач Android прокручує нативний екран свайпу до цього робота. `export` записує специфікацію Mocha для тієї сесії, якою ви щойно керували.

<a id="postcard"></a>

## Браузери

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome відкривається в headless-режимі. Додайте `--headed`, щоб показати вікно. Chrome, Firefox та Edge завантажуються під час першого використання, якщо їх не встановлено. Safari потребує macOS.

### User agent у headless-режимі

Headless Chrome та Edge ідентифікують себе в user agent як `HeadlessChrome/<version>`. Видиме вікно того самого браузера надсилає `Chrome/<version>`. Багато сайтів відхиляють запити з headless-токеном: Akamai відповідає «Access Denied», а Cloudflare показує «Just a moment...». Вони ухвалюють рішення на основі запиту, ще до виконання будь-якого скрипту сторінки. Агент тоді побачив би сторінку блокування, яку людина, що відкриває той самий сайт, ніколи не отримує.

Тому headless-сесія Chrome або Edge надсилає той user agent, який надіслало б видиме вікно того самого браузера. Це змінює лише токен. Це не приховує автоматизацію:

- `navigator.webdriver` залишається `true`.
- Власні маркери chromedriver усе ще присутні на сторінці.
- Сайти, які перевіряють наявність автоматизації, усе одно її бачать.

Поки user agent перевизначено, Chrome не надсилає user agent client hints, тому `navigator.userAgentData.brands` порожній. Перевизначення потребує WebDriver BiDi, тому сесія, відкрита з `--no-bidi`, зберігає headless user agent.

Щоб надіслати конкретний user agent, передайте його як аргумент браузера. Тоді сесія не змінюватиме user agent:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

Якщо сайт усе одно показує перевірку на бота, спробуйте видиме вікно з `--headed`. Якщо й воно заблоковане, сайт не пускає автоматизовані браузери. Повідомте про це, замість того щоб намагатися обійти перевірку.

Видиме вікно Chrome зберігає панель вкладок та адресний рядок — саме так його можна відрізнити від вікна Electron. `--viewport 1280x800` — це звичайна сторінка браузера. У вебверсії застосунок використовує ліву бічну панель. Логотип WebdriverIO розташований угорі цієї панелі. Пункти: Home, Weather, Web, Login, Forms, Swipe, Drag, Perms та Data. Головний екран перелічує браузер і десктоп поряд з iOS та Android.

Weather зчитує `navigator.geolocation` та `Date`. `geolocation 35.6762 139.6503` — це Токіо. Налаштування застосовується під час наступного завантаження, тому виконайте `reload` перед `click "aria/Weather"`. Після цього віджет показує Токіо, 21° і дощ. `emulate clock 2026-06-21T23:30:00Z` перемикає ту саму картку з денного неба на нічне та встановлює годинник на 11:30 PM. Другий виклик `emulate clock` замінює перший.

Вкладка WebView завантажує `https://webdriver.io/` усередині застосунку. Login чекає близько 1,5 секунди, а потім відкриває діалог із текстом `Success` і `You are logged in!`. Кнопка LOGIN залишається помаранчевим елементом керування 200×50, поки на екрані триває це очікування. `dialog accept` закриває діалог. `swipe` доступна лише на мобільних пристроях. Перетягніть `[data-testid=Carousel]` на `aria/Next card` двічі, щоб гортати карусель. Записана вебзбірка слухає `pointerup` на `document`, тож перетягування може починатися на каруселі, а вказівник можна відпустити на `Next card`, який розташований поза каруселлю. `scroll down --px 560` прокручує до робота WebdriverIO. Підпис під ним — «You found me!!!». Частини пазла — від `aria/drag-l2` до `aria/drag-l3`, їх скидають на відповідну ціль `aria/drop-…`. Порядок у лотку: `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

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

Повторіть `drag` для `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` та `l3`.

<SessionTarget id="browser" />

`--viewport 1280x720` задає початковий розмір. `--arg` додає аргумент браузера і може повторюватися. `--profile <dir>` зберігає профіль між відкриттями.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android та iOS

Android та iOS працюють через Appium 3. `doctor android` повідомляє про відсутній сервер або драйвер і показує команду для встановлення.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Для встановленого пакета Android використовуються `--package` та `--activity`. Для мобільного вебу замість застосунку використовується `--browser chrome` або `--browser safari`. `--appium-url http://127.0.0.1:4723/` підключається до вже запущеного сервера. URL хмарного застосунку, наприклад `bs://…`, передається як `--app` і не вважається локальним файлом.

<a id="native-boarding-pass"></a>

### Нативний демо-застосунок

На емуляторі або пристрої той самий тестовий застосунок — це apk v2.2.0:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` чекає до восьми хвилин. UiAutomator2 встановлює сервер і запускає інструментування, перш ніж застосунком можна буде користуватися, а це повільніше, ніж запуск браузера. Перший запит не повторюється: повтор запустив би другу сесію Appium на тому самому пристрої, поки перша ще встановлюється. `tap "~Login"`, `fill`, а потім `tap "~button-LOGIN"` виконують вхід із тими самими email і паролем. На короткому екрані кнопка LOGIN знаходиться нижче видимої області, тому перед цим натисканням прокрутіть `~Login-screen`. `dialog accept` закриває сповіщення про успіх, і його потрібно виконувати після того, як це сповіщення з'явиться на екрані. Текст сповіщення: `Success` / `You are logged in!`.

Кнопка відбитка пальця — `~button-biometric`. Вона з'являється у формі входу лише після реєстрації відбитка пальця, тому цей програвач її не натискає. `exec -e "await browser.fingerPrint(1)"` відповідає на системний запит (`fingerPrint` доступна лише для Android; для неї немає підкоманди `wdio session`).

`tap "~Webview"` — це вбудований WebView сторінки `https://webdriver.io/`. На програмному емуляторі з одним CPU рендерер WebView аварійно завершується із `SIGTRAP` у `libmonochrome` після напису LOADING, і сторінка так і не відмальовується. Програвач не чіпає цю вкладку.

`tap "~Swipe"` відкриває карусель. `swipe left` її не гортає: карусель — це `react-native-reanimated-carousel`, і свайп UIAutomator повертається до першої картки. Повторюваний `exec` команди `mobile: swipeGesture` на прокручуваному поданні — ось що відкриває робота й підпис «You found me!!!». Повноекранний `swipe up` від нижнього краю натомість відкриває інтерфейс знімків екрана Android. `drag "~drag-l2" "~drop-l2"` (та інші вісім пар у порядку лотка) завершує пазл. Останній кадр — зібраний робот і елемент керування для повтору.

`-s android` зберігає цю сесію поряд із браузерною. Приберіть `-s android`, коли це єдина сесія. `open` використовує пакет і activity, уже встановлені з apk, з `--no-reset`, щоб зареєстрований відбиток пальця зберігся. `"~Login"` — це мітка доступності вкладки. `wait` не застосовується до нативної сесії.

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

Повторіть `drag` для `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` та `l3`.

<SessionTarget id="android" />

### Симулятор iOS

Ті самі екрани є у збірці v2.2.0 для симулятора, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). Розпакуйте її та встановіть `wdiodemoapp.app` на запущений симулятор (`xcrun simctl install booted`). Bundle id — `org.wdiodemoapp`. Цей бінарний файл є застосунком для iPhone Simulator (arm64, iOS 15.1 або новіша). Він потребує macOS і Xcode. На цій сторінці немає програвача для iOS.

Вхід, свайп і перетягування використовують ті самі мітки доступності, що й Android. `swipe left` на симуляторі не запускався. В apk для Android він не гортає цю карусель. Біометричний виклик — `browser.touchId(true)`, а не `fingerPrint`. `touchId` потребує capability `appium:allowTouchIdEnroll` зі значенням `true` (передайте її через `--capabilities`). Зареєструйте Touch ID на симуляторі до відкриття форми входу, інакше біометрична кнопка залишиться прихованою.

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

Повторіть `drag` для інших восьми частин у тому самому порядку лотка, що й для Android.

## Десктопні застосунки

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` потребує macOS. `windows` потребує Windows. `--app Root` підключається до робочого столу. Встановлений застосунок Windows вказується за його ідентифікатором застосунку, наприклад `--app Microsoft.WindowsCalculator`. Шлях або `.exe` розпізнається як файл.

<a id="launch-console"></a>

## Electron, Tauri та Dioxus

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` та `open dioxus ./my-app` потребують, щоб їхній драйвер був у `PATH`, якщо сервісний пакет не запускає сесію самостійно. На Linux без `DISPLAY` або `WAYLAND_DISPLAY` встановіть Xvfb або weston. Electron залишається на класичному протоколі WebDriver. Передайте `--app-arg`, щоб переслати прапорець застосунку, зокрема `--app-arg=--no-sandbox`, коли цього вимагає середовище. Значення, що починається з `-`, потрібно передавати через `=`, бо інакше суворий парсер вважатиме його окремою опцією.

Встановіть `electron` та `@wdio/electron-service` у каталозі, який ви відкриваєте. `main.js` використовує `import`, тому `package.json` цього каталогу має містити `"type": "module"` (або назвіть файл `main.mjs`). Встановіть розмір вікна відповідно до робочої області, щоб на меншому дисплеї рядок заголовка не опинився за межами екрана:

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

Наведена нижче команда відкриття не вимикає пісочницю рендерера. Додавайте `--app-arg=--no-sandbox` лише тоді, коли середовище не може запустити Electron із пісочницею, як-от деякі контейнери Linux. Програвач Electron завантажує той самий URL Expo у вікні 1280×800 без адресного рядка. Логотип, бічна панель, картка погоди, картка входу, карусель і пазл збігаються з браузерною версією. `-s electron` — це назва сесії, що використовується поряд із браузерним демо. Electron залишається на класичному протоколі, тому `geolocation` та `emulate clock` працюють через Chromedriver, а не через BiDi. Команди збігаються з Chrome, включно з `reload` перед Weather, за винятком діалогу успіху. На Linux `dialog accept` приймає нативне сповіщення, а його спливна підказка залишається відмальованою. Ця підказка не є частиною сторінки, тому подальший клік не може до неї дістатися. Запис замінює `window.alert` діалогом усередині сторінки і виконує `click "aria/OK"`. Кнопка LOGIN залишається помаранчевим елементом керування 200×50, поки триває очікування. Карусель, прокручування та пазл використовують ті самі команди, що й Chrome.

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

Повторіть `drag` для `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` та `l3`.

<SessionTarget id="electron" />

## Хмарні пристрої

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` — це `browserstack`, `saucelabs`, `testingbot` або `testmu`. Експортуйте ім'я користувача та ключ доступу провайдера. `doctor <provider>` перевіряє, що їх задано, і не виводить їхніх значень. `--tunnel true` автоматично запускає тунель провайдера, коли тестований застосунок працює на вашій машині: BrowserStack Local, Sauce Connect, TestingBot Tunnel або LambdaTest Tunnel. Кожен із них потребує свого пакета у вашому проєкті (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), а тунель TestingBot також потребує Java. `--tunnel <name>` запускає тунель під цією назвою. `--tunnel external` нічого не запускає: використовуйте його, коли запускаєте тунель самостійно, і передайте `--tunnel-name <name>`, щоб надіслати назву, під якою працює ваш тунель.

`--tunnel true` без назви дає тунелю згенеровану назву (`wdio-session-<id>`), щоб дві сесії випадково не спільно використовували один тунель. Сесії в тому самому процесі, які вказують той самий тунель, використовують його спільно, і він зупиняється після закриття останньої з них. Кожна сесія CLI працює у власному процесі-демоні та запускає власний тунель, тому давайте одночасним сесіям CLI різні назви тунелів. BrowserStack Local запускається без `force` під згенерованою назвою, тож одночасні сесії без назви зберігають кожна свій тунель. Іменований тунель BrowserStack (`--tunnel <name>` або `--tunnel-name <name>`) запускається з `force`, через що BrowserStack перед запуском завершує інші запущені екземпляри Local з тим самим ключем; використовуйте іменований тунель лише тоді, коли ті екземпляри застарілі.

## Конфігурація WebdriverIO

`open` може приймати файл конфігурації та індекс capability замість назви цілі:

```sh
npx wdio session open ./wdio.conf.ts 0
```

Конфігурація TypeScript завантажується через `tsx`, якщо він є у вашому проєкті. `tsx` необов'язковий: без нього конфігурація завантажується через видалення типів у Node або jiti, а конфігурація, яку не вдалося завантажити, повідомляє `MISSING_DEPENDENCY` із рядком для встановлення.

`--hostname`, `--port`, `--path` та `--protocol` спрямовують сесію на вже запущену кінцеву точку WebDriver. Закриття сесії не зупиняє цю кінцеву точку.

## Усунення несправностей

| Повідомлення | Що робити |
| --- | --- |
| `MISSING_DEPENDENCY` | Встановіть пакет, названий у помилці. `doctor <target>` виводить той самий рядок для встановлення. Electron потребує `@wdio/electron-service` та `electron` у каталозі, який ви відкриваєте. |
| `MISSING_APPIUM_DRIVER` | Виконайте рядок `npx appium driver install …` з помилки. |
| `MISSING_BINARY` | Додайте названий драйвер (`tauri-driver` або `wdio-dioxus-driver`) до `PATH`. |
| `MISSING_CREDENTIALS` | Експортуйте змінні, названі в помилці. |
| `NOT_SUPPORTED` | `macos` доступна лише на macOS, а `windows` — лише на Windows. `swipe` доступна лише на мобільних пристроях. У Chrome та Electron перетягніть `[data-testid=Carousel]` на `aria/Next card`. |
| `No dialog open.` | Сповіщення не відкрите. На Android дочекайтеся, поки сповіщення про успіх стане видимим, перед `dialog accept`. В Electron на Linux нативна спливна підказка може залишатися відмальованою після `acceptAlert` і все одно повідомляти, що діалогу немає. Програвач натомість використовує діалог усередині сторінки та `click "aria/OK"`. |
| `The instrumentation process cannot be initialized` | UiAutomator2 не почав прослуховування вчасно. Сесія дає на цей запуск 240 с, після до 180 с на встановлення сервера. На програмному емуляторі один CPU і скін 720×1280 дозволяють apk v2.2.0 дістатися головного екрана. Образ 1080×2400 із двома CPU спричиняє ANR `system_server`, і сервер так і не починає прослуховування. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Клієнт припинив очікування, поки Appium ще створював сесію. Android та iOS чекають на цей перший запит 480 с і не надсилають його повторно. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` призначена для браузерних сесій. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` — це виклик для Android. iOS використовує `browser.touchId`. |
| `App not found:` | Передайте шлях до наявного apk або використайте `--package` та `--activity` для вже встановленого застосунку. |
| `Pass --package <id>.` | `deeplink` на Android потребує `--package`. |

## Наступні кроки

- [Знімки та посилання](/docs/session/snapshots) — зчитування екрана після `open`
- [Команди](/docs/session-commands) — усі прапорці `open`
- [wdio session](/docs/session) — типовий цикл роботи