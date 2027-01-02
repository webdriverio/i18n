---
id: emulation
title: Эмуляция
description: "Эмулируйте геолокацию, медиафункции, user agent, сеть, локаль, часовой пояс, экран и устройства с помощью команды emulate."
---

С помощью WebdriverIO вы можете эмулировать поведение браузера, используя команду [`emulate`](/docs/api/browser/emulate). Команда управляет [модулем эмуляции WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-emulation) для текущего контекста просмотра верхнего уровня. Переопределение применяется сразу. Перезагружать страницу не нужно. Исключение составляет `clock`: в BiDi нет команды для часов, поэтому эта область по-прежнему устанавливает фейковые таймеры.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

Эта функция требует поддержки WebDriver Bidi в браузере. Хотя последние версии Chrome, Edge и Firefox её поддерживают, Safari __не поддерживает__. Следите за обновлениями на [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned). Кроме того, если вы используете облачного провайдера для запуска браузеров, убедитесь, что он также поддерживает WebDriver Bidi.

Чтобы включить WebDriver Bidi для вашего теста, убедитесь, что в ваших capabilities задано `webSocketUrl: true`.

Браузер, который не реализует команду, отклоняет вызов собственной ошибкой: `unknown command` или `unsupported operation`. WebdriverIO возвращает эту ошибку. Он не переключается на preload-скрипт или на CDP.

:::

`emulate` возвращает функцию, которая сбрасывает эту область. [`browser.restore()`](/docs/api/browser/restore) сбрасывает все активные области или только перечисленные вами.

## Геолокация {#geolocation}

Измените геолокацию браузера на определённую область, например:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // выводит: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

При этом используется стек геолокации браузера, включая `getCurrentPosition` и `watchPosition`. Странице всё равно может потребоваться выданное разрешение на геолокацию, как в примере. Необязательные поля: `accuracy`, `altitude`, `altitudeAccuracy`, `heading` и `speed`.

Чтобы страница не смогла получить местоположение:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Цветовая схема и другие медиафункции {#color-scheme-and-other-media-features}

Измените медиафункцию `prefers-color-scheme`:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // выводит: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // выводит: "#000000"
```

Это обновляет CSS `@media (prefers-color-scheme)`, а также [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia). Перезагрузка не требуется.

`media` задаёт остальную часть карты медиафункций, например уменьшение анимации:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` и `media` используют одну общую карту. Команда BiDi заменяет карту целиком, поэтому побеждает более поздний вызов. Восстановление любой из этих областей очищает карту.

`forcedColors` — это другая команда. Она задаёт тему принудительных цветов (`'light'` или `'dark'`), а не медиафункцию `forced-colors`. Эта медиафункция остаётся в `media` как `forcedColors: 'none' | 'active'`.

## User Agent {#user-agent}

Измените user agent браузера с помощью:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

Это переопределение user agent на уровне браузера. Это не подменённое свойство `navigator.userAgent`. Производители браузеров постепенно отказываются от User Agent.

## Состояние сети {#online-state}

Переведите контекст просмотра в офлайн:

```ts
await browser.emulate('onLine', false)
```

`false` отправляет `emulation.setNetworkConditions` с `{ type: 'offline' }`. Fetch, WebSocket и WebTransport завершаются ошибкой, а [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) меняется соответственно. `true`, как и восстановление области, сбрасывает это условие. Пропускная способность и задержка по-прежнему задаются через [`throttleNetwork`](/docs/api/browser/throttleNetwork). Сетевые условия BiDi поддерживают только режим офлайн.

## Локаль, часовой пояс и сенсорный ввод {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` — это тег BCP 47. `timezone` — это имя IANA или смещение, например `+02:00`. `touch` — это `maxTouchPoints`, и значение должно быть целым числом `>= 1`. Восстановление `touch` сбрасывает переопределение. Установить `0` нельзя.

## Экран, ориентация и макет {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` — это доступная веб-странице область экрана, а не область просмотра (viewport). `orientation.natural` — это `'portrait'` или `'landscape'`. `orientation.type` — это `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` или `'landscape-secondary'`.

`viewportMeta` принимает только `true`. В спецификации значение — `true | null`, поэтому `false` не существует. Восстановление сбрасывает его. `textLayout` принимает только `'mobile'`. `scripting` можно только отключить. Спецификация не позволяет принудительно включить выполнение скриптов. `scrollbar` — это `'classic'` или `'overlay'`.

## Часы {#clock}

Вы можете изменить системные часы браузера с помощью команды [`emulate`](/docs/emulation). Она переопределяет нативные глобальные функции, связанные со временем, позволяя управлять ими синхронно через `clock.tick()` или возвращаемый объект часов. Это включает управление:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

Часы начинают отсчёт с начала эпохи unix (временная метка 0). Это означает, что при создании нового объекта Date в вашем приложении он будет иметь время 1 января 1970 года, если вы не передадите другие параметры в команду `emulate`.

##### Пример {#example}

При вызове `browser.emulate('clock', { ... })` глобальные функции будут немедленно перезаписаны для текущей страницы, а также для всех последующих страниц, например:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// возвращает "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// возвращает "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// возвращает "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// возвращает "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

Вы можете изменить системное время, вызвав [`setSystemTime`](/docs/api/clock/setSystemTime) или [`tick`](/docs/api/clock/tick).

Объект `FakeTimerInstallOpts` может иметь следующие свойства:

 ```ts
interface FakeTimerInstallOpts {
    // Устанавливает фейковые таймеры с указанным временем unix epoch
    // @default: 0
    now?: number | Date | undefined;

    // Массив с именами глобальных методов и API для подмены. По умолчанию WebdriverIO
    // не заменяет `nextTick()` и `queueMicrotask()`. Например,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` подменит только
    // `setTimeout()` и `nextTick()`
    toFake?: FakeMethod[] | undefined;

    // Максимальное количество таймеров, которые будут запущены при вызове runAll() (по умолчанию: 1000)
    loopLimit?: number | undefined;

    // Указывает WebdriverIO автоматически увеличивать подменённое время на основе
    // смещения реального системного времени (например, подменённое время будет увеличено
    // на 20 мс при каждом изменении реального системного времени на 20 мс)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // Актуально только при использовании с shouldAdvanceTime: true. Увеличивает подменённое
    // время на advanceTimeDelta мс при каждом изменении реального системного времени на advanceTimeDelta мс
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // Указывает FakeTimers очищать «нативные» (т.е. не фейковые) таймеры, делегируя это
    // их соответствующим обработчикам. По умолчанию они не очищаются, что может привести
    // к неожиданному поведению, если таймеры существовали до установки FakeTimers.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Устройство {#device}

Команда `emulate` также поддерживает эмуляцию определённого мобильного или настольного устройства. Ни в коем случае не следует использовать это для мобильного тестирования, поскольку движки настольных браузеров отличаются от мобильных. Это следует использовать только в том случае, если ваше приложение имеет особое поведение для меньших размеров области просмотра.

Для устройства WebdriverIO:

- устанавливает user agent из дескриптора
- устанавливает область просмотра и коэффициент масштабирования устройства
- устанавливает `maxTouchPoints` в `1`, если дескриптор поддерживает сенсорный ввод, и сбрасывает сенсорный ввод в противном случае
- устанавливает мобильный макет текста и мета-тег viewport, если дескриптор мобильный, и сбрасывает их в противном случае

В Chrome и Edge мобильное устройство не устанавливает мета-тег viewport. С этим переопределением Chromium размещает элементы с `position: fixed` в области, в четыре раза превышающей область просмотра. Если вашей странице нужен её мета-тег viewport, например `width=1024`, дополнительно вызовите `browser.emulate('viewportMeta', true)`. В этом случае фиксированные элементы снова окажутся слишком большими.

Команда не придумывает размер экрана или ориентацию по имени устройства. Область просмотра — это не `screen.width`. Для них используйте области `screen` и `orientation`.

Изменение области просмотра отправляется в контекст верхнего уровня, который был текущим в момент вызова `emulate`. Восстановление устройства изменяет размер именно этого контекста, в том числе после переключения на другое окно.

Если браузер отклоняет одну из этих команд, предыдущие user agent, область просмотра, сенсорный ввод, макет текста и мета-тег viewport возвращаются обратно, а ошибка возвращается. Пользовательский user agent или размер, заданный через `setViewport`, не заменяется значением по умолчанию.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// тестируйте ваше приложение ...

// сброс user agent, области просмотра, сенсорного ввода, макета текста и мета-тега viewport
await restore()
```

WebdriverIO поддерживает фиксированный список [всех определённых устройств](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts).